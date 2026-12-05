#!/usr/bin/env bash
set -euo pipefail

work="$(mktemp -d -- "$RUNNER_TEMP/cresum-oracle-hermes.XXXXXXXX")"
trap 'rm -rf -- "$work"' EXIT

# Fetch Ubuntu's authenticated ARM64 package into the job directory.
# Extract the single emulator binary. No package is installed on the VM.
mkdir -p "$work"/{apt-conf.d,lists,cache,build/bin}
cat > "$work/apt.conf" <<APT
Dir::Etc::main "/dev/null";
Dir::Etc::parts "$work/apt-conf.d";
Dir::Etc::sourcelist "$work/sources.list";
Dir::Etc::sourceparts "$work/apt-conf.d";
Dir::State::lists "$work/lists";
Dir::Cache "$work/cache";
Acquire::Languages "none";
APT::Update::Error-Mode "any";
APT::Get::AllowUnauthenticated "false";
APT
cat > "$work/sources.list" <<'APT'
deb [arch=arm64 signed-by=/usr/share/keyrings/ubuntu-archive-keyring.gpg] https://ports.ubuntu.com/ubuntu-ports noble-updates universe
deb [arch=arm64 signed-by=/usr/share/keyrings/ubuntu-archive-keyring.gpg] https://ports.ubuntu.com/ubuntu-ports noble-security universe
APT
(
  cd "$work"
  export APT_CONFIG="$work/apt.conf"
  apt-get update
  apt-get download qemu-user-static:arm64
  package=(qemu-user-static_*_arm64.deb)
  dpkg-deb -f "${package[0]}" Package Version Architecture
  dpkg-deb --fsys-tarfile "${package[0]}" |
    tar -xf - ./usr/bin/qemu-x86_64-static
)

# Expo's override runs the exact hermesc from package-lock.json via QEMU.
export CRESUM_QEMU_X64="$work/usr/bin/qemu-x86_64-static"
export CRESUM_HERMESC_X64="$(node <<'NODE'
const path = require('node:path');
const reactNative = path.dirname(require.resolve('react-native/package.json'));
const compiler = require.resolve('hermes-compiler/package.json', { paths: [reactNative] });
process.stdout.write(path.join(path.dirname(compiler), 'hermesc/linux64-bin/hermesc'));
NODE
)"
test -x "$CRESUM_HERMESC_X64"
export REACT_NATIVE_OVERRIDE_HERMES_DIR="$work"
cat > "$work/build/bin/hermesc" <<'SH'
#!/usr/bin/env bash
exec "$CRESUM_QEMU_X64" "$CRESUM_HERMESC_X64" "$@"
SH
chmod 700 "$work/build/bin/hermesc"
"$CRESUM_QEMU_X64" --version
"$work/build/bin/hermesc" -version
npm run export:check

for platform in ios android; do
  bundles=(dist/_expo/static/js/"$platform"/*.hbc)
  test -s "${bundles[0]}"
  printf 'Verified %s Hermes bytecode output: %s\n' "$platform" "${bundles[0]}"
done
