#!/usr/bin/env bash
set -euo pipefail

umask 077
work="$(mktemp -d -- "$RUNNER_TEMP/cresum-postgres.XXXXXXXX")"
data="$work/data"
pgbin="$work/pg/usr/lib/postgresql/17/bin"
cleanup() {
  local status=$?
  trap - EXIT INT TERM
  if [[ -f "$data/postmaster.pid" ]] &&
    ! "$pgbin/pg_ctl" -D "$data" -w -t 20 -m fast stop; then
    printf 'PostgreSQL shutdown failed. Runner cleanup will stop the remaining process.\n' >&2
    exit 1
  fi
  if (( status != 0 )) && [[ -f "$work/postgres.log" ]]; then
    tail -n 40 "$work/postgres.log" >&2
  fi
  rm -rf -- "$work" || status=1
  exit "$status"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

architecture="$(dpkg --print-architecture)"
case "$architecture" in
  arm64) ubuntu_archive=https://ports.ubuntu.com/ubuntu-ports ;;
  amd64) ubuntu_archive=https://archive.ubuntu.com/ubuntu ;;
  *) printf 'Unsupported PostgreSQL CI architecture: %s\n' "$architecture" >&2; exit 1 ;;
esac

# Download authenticated packages and extract them to the job directory.
# Package install scripts and system PostgreSQL services are never run.
mkdir -p "$work"/{apt-conf.d,lists,cache,pg,socket}
: > "$work/status"
curl --fail --silent --show-error --location --max-time 30 \
  https://www.postgresql.org/media/keys/ACCC4CF8.asc --output "$work/pgdg.asc"
printf '%s  %s\n' 0144068502a1eddd2a0280ede10ef607d1ec592ce819940991203941564e8e76 "$work/pgdg.asc" |
  sha256sum --check
cat > "$work/apt.conf" <<APT
Dir::Etc::main "/dev/null";
Dir::Etc::parts "$work/apt-conf.d";
Dir::Etc::sourcelist "$work/sources.list";
Dir::Etc::sourceparts "$work/apt-conf.d";
Dir::State::lists "$work/lists";
Dir::State::status "$work/status";
Dir::Cache "$work/cache";
Acquire::Languages "none";
APT::Update::Error-Mode "any";
APT::Get::AllowUnauthenticated "false";
APT
cat > "$work/sources.list" <<APT
deb [arch=$architecture signed-by=$work/pgdg.asc] https://apt.postgresql.org/pub/repos/apt noble-pgdg main
deb [arch=$architecture signed-by=/usr/share/keyrings/ubuntu-archive-keyring.gpg] $ubuntu_archive noble main
deb [arch=$architecture signed-by=/usr/share/keyrings/ubuntu-archive-keyring.gpg] $ubuntu_archive noble-updates main
deb [arch=$architecture signed-by=/usr/share/keyrings/ubuntu-archive-keyring.gpg] $ubuntu_archive noble-security main
APT
(
  cd "$work"
  export APT_CONFIG="$work/apt.conf"
  apt-get update
  apt-get download postgresql-17 postgresql-client-17 libpq5 libicu74 libldap2 libsasl2-2 \
    libxml2 liblz4-1 libxslt1.1 libreadline8t64 libuuid1
  for package in ./*.deb; do
    dpkg-deb -x "$package" pg
  done
)

export LD_LIBRARY_PATH="$work/pg/usr/lib/$(uname -m)-linux-gnu"
export PGCONNECT_TIMEOUT=5
"$pgbin/initdb" -D "$data" --username=postgres --encoding=UTF8 --locale=C.UTF-8 \
  --auth-local=peer --auth-host=scram-sha-256
printf 'local all postgres peer map=cresum_ci\n' > "$data/pg_hba.conf"
printf 'cresum_ci %s postgres\n' "$(id -un)" > "$data/pg_ident.conf"

# This instance only accepts peer-authenticated connections over the job's socket.
cat >> "$data/postgresql.conf" <<POSTGRES
listen_addresses = ''
unix_socket_directories = '$work/socket'
unix_socket_permissions = 0700
jit = off
POSTGRES
"$pgbin/pg_ctl" -D "$data" -l "$work/postgres.log" -w -t 30 start
psql=("$pgbin/psql" -X --no-password --host="$work/socket" --port=5432
  --username=postgres --dbname=postgres --set=ON_ERROR_STOP=on)
"${psql[@]}" --command='SELECT version(), inet_server_addr() IS NULL AS unix_socket;'
{
  cat supabase/tests/bootstrap.sql
  for migration in supabase/migrations/*.sql; do
    cat "$migration"
    case "$migration" in
      *_cloud_sync_foundation.sql) cat supabase/tests/cloud-foundation.sql ;;
      *_history_sync_protocol.sql) cat supabase/tests/history-sync.sql ;;
      *_history_conflict_resolution.sql) cat supabase/tests/history-conflicts.sql ;;
    esac
  done
  cat supabase/tests/workout-sharing.sql
  cat supabase/tests/exercise-attachment-groups.sql
  cat supabase/tests/exercise-group-protocol.sql
  cat supabase/tests/history-set-types.sql
  cat supabase/tests/history-time-context.sql
  cat supabase/tests/history-set-extensions.sql
  cat supabase/tests/history-supersets.sql
  cat supabase/tests/account-deletion.sql
} | "${psql[@]}"
