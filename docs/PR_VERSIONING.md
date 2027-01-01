# Application versions from pull requests

The user-approved visible version follows the actual PR number. Encode that
number in base-100 fields: major = floor(PR / 10000), minor = floor(PR / 100)
modulo 100, patch = PR modulo 100. Only the visible patch is padded to two digits.

| PR  | App display | Package / Expo version |
| --- | ----------- | ---------------------- |
| 98  | 0.0.98      | 0.0.98                 |
| 99  | 0.0.99      | 0.0.99                 |
| 100 | 0.1.00      | 0.1.0                  |
| 105 | 0.1.05      | 0.1.5                  |
| 200 | 0.2.00      | 0.2.0                  |

The normalized form keeps npm/Expo metadata valid SemVer. Profile shows the
requested padded form, including in Expo Go. This numbering tracks development
PRs; it does not describe API compatibility. It does not change workout/backup
schema versions, native installation IDs, EAS configuration or native build
counters. Release/store publication remains a separate workflow.

## PR workflow

1. Prepare the change on an isolated branch using the current version snapshot.
2. After `npm ci` on a fresh `develop` checkout, run `npm run deps:check` online
   before opening a PR. If the unchanged base fails, fix the SDK compatibility
   mismatch in a separate maintenance PR before publishing feature work. Limit
   upgrades to versions Expo expects for the installed SDK; do not install
   unrelated updates or bypass the gate. For the public-develop CI optimization
   and subsequent localization PRs, the owner also permits fast targeted local
   checks followed by the full online Expo check in GitHub draft CI. Document
   any unavailable local network/dependency checks in the draft; do not mark it
   ready or merge until the actual versioned head passes every required check,
   including the fresh online Expo check. A successful prior run or an offline
   check is not a substitute. Keep the one-active-PR queue and exact successful
   previous develop CI requirement.
3. Open a draft PR and obtain its actual number. Do not predict the next number:
   GitHub shares the issue/PR number sequence.
4. Run `npm run version:pr -- <actual-number>`. Commit package.json,
   package-lock.json, app.json and the generated [current handoff page](handoff/CURRENT.md).
5. Run checks and make the PR ready after validation. Repeat for every PR,
   including documentation-only changes. A version-stamp commit uses the same
   PR number; commits do not independently increment the version.

`npm run version:check` is the first stage of `npm run check`. In pull-request
CI it reads `GITHUB_EVENT_PATH` and validates against `pull_request.number`;
missing/malformed PR metadata fails closed. Locally and on non-PR events it
checks the declared version's encoding and all four synchronized fields:
package version, lock root version, lock root package version, and Expo version.
The check also verifies the generated handoff page; a missing or stale page fails the same existing gate. Checks never write files or query GitHub. Generation preserves dependency versions and native identities.

In every PR, refresh the generated handoff page with the version stamp. The
locale counts are taken from the actual app registry and checked by the
existing version guard. This page links to live CI and does not infer a merge
SHA, CI conclusion, physical-device acceptance, or store release.

Update changed decisions, visual references, and the next step for any affected
workstream in its owning docs in the same PR. After every merge, verify the
actual `develop` revision, generated version and counts, and the CI conclusion
for its exact merge SHA. If CI has not finished, record it as pending. Do not
create a follow-up commit solely to report an already visible CI result. If
substantive context is missing, correct the owning docs in the next scoped PR.
When refreshing a cross-account snapshot, preserve the old Markdown/JSON pair,
pin an already observed base and CI, and link the new pair from START_HERE.
In the same relevant PR, maintain the affected criteria, evidence, remaining
gates and derived totals in [the delivery register](COMPETITIVE_DELIVERY_STATUS.md).
Separate implemented, partial and pending work; do not treat an approved
requirement or existing adjacent foundation as a delivered capability.

`npm run check:preflight` runs the version guard and Expo's dependency check
before TypeScript, lint and the full test suite, both locally and in CI. This
still uses the online compatibility check; the early order avoids waiting for
the full test suite to learn that Expo's SDK recommendations have changed.

References:
[SemVer format](https://semver.org/),
[Expo app version fields](https://docs.expo.dev/build-reference/app-versions/).
