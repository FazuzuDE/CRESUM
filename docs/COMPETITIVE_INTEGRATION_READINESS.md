# Integration and beta readiness

Decision checkpoint for C20-05, C20-06, C20-07 and C22-07 in the
[approved acceptance checklist](COMPETITIVE_ACCEPTANCE_DEC22.md).
Research and test preparation only; no native integration, account access,
store enrollment, physical-device acceptance or public release is implied.
Provider documentation reviewed on 2026-12-25.

## Local health integration

The current app has no HealthKit or Health Connect adapter. The first
implementation should export an explicitly opted-in finished workout summary
to the local platform health store. Save the workout and history first. Keep
the export independent of authentication, network failure and local workout
completion. The native status must be accurate: unavailable, permission
needed, denied write, pending, last successful export or failure with retry.
Do not infer iOS read permission from an empty result.

- iOS: use HealthKit capability and usage descriptions, check availability,
  and recheck write authorization. Use a stable sync identifier and version
  for eligible records. Confirm workout save and retry on a physical device.
- Android: use Health Connect, not legacy Google Fit. Recheck permissions
  before each operation. Use stable client record IDs and versions with
  idempotent inserts. Handle missing providers and revocation without blocking
  local logging.
- Minimize fields: actual start/end and supported workout type only in the
  initial slice. Do not invent energy, pulse, distance, set intervals or
  repetitions. Do not upload existing history automatically, expose private
  notes or photos, or infer per-hand/total load.
- Keep local export status separate from cloud sync, scoped to the current
  owner and platform. Retry must not duplicate records after error, restart
  or a previously committed write with a lost reply. Use a signed native
  build and test explicit consent, denied/revoked access, device availability,
  retry, logout, account switching, and offline history on both platforms.
  Native dependency and entitlement changes require a reviewed build.

Cloud Google Health is a separate OAuth service. Its scopes, consent,
verification, supported data and cost must be assessed for an actual
multi-device use case. Defer it; it is not required for local Health Connect.

Official references:

- [HealthKit authorization](https://developer.apple.com/documentation/healthkit/authorizing-access-to-health-data)
- [HealthKit sync identifiers](https://developer.apple.com/documentation/healthkit/hkmetadatakeysyncidentifier)
- [Health Connect workouts](https://developer.android.com/health-and-fitness/health-connect/experiences/workouts)
- [Health Connect writes](https://developer.android.com/health-and-fitness/health-connect/write-data)
- [Google Health API overview](https://developers.google.com/health/about)
- [Google Health verification](https://developers.google.com/health/app-verification)

## Garmin feasibility

Decision: defer direct pairing, cloud integration and a dedicated watch app.
The bounded next investigation is explicit offline FIT activity preview/import
if the actual use case warrants it. FIT can represent strength workouts and
recorded sets, but device output varies. Import only recorded values with
clear origin, verify exercise mapping and validate unknown or absent fields;
never infer a missing load, repetition count or per-hand/combined basis.
Keep the existing preview, confirmation and deduplication pattern.

A user can export an original activity through Garmin Connect. Validate
representative real strength files, duplicate imports, unmapped movements,
missing fields, malformed and oversized inputs, and exact Expo/Hermes
compatibility before any release. The official SDK uses a specific FIT
protocol license; review its use and distribution terms before adding a
dependency or distributing it. Do not copy SDK code into this repository.
The official JavaScript SDK advertises Node and browser support; that is not
evidence of React Native compatibility.

The business Activity API can retrieve recorded strength activities after
consent and device sync. Training API can send structured plans through Garmin
Connect to compatible devices; exact strength payload and device support
require approved portal access. No access, commercial terms or real data
validation is established. Personal API is for personal non-commercial use,
not customer integration. Direct Garmin Health SDK access has commercial
license or device-order requirements; Connect IQ is a separate watch program.
Neither is necessary for initial file exchange. No external access request
or deployment is included.

Official references:

- [FIT SDK](https://developer.garmin.com/fit/)
- [Garmin Activity API](https://developer.garmin.com/gc-developer-program/enterprise/activity-api/)
- [Garmin Training API](https://developer.garmin.com/gc-developer-program/enterprise/training-api/)
- [Garmin business FAQ](https://developer.garmin.com/gc-developer-program/enterprise/program-faq/)
- [Garmin Personal API FAQ](https://developer.garmin.com/gc-developer-program/personal/personal-faq/)
- [FIT SDK license](https://github.com/garmin/fit-javascript-sdk/blob/main/LICENSE.txt)
- [Garmin export original activity](https://support.garmin.com/en-SG/?faq=W1TvTPW8JZ6LfJSfK512Q8)
- [Garmin Health SDK](https://developer.garmin.com/health-sdk/overview/)

## Public beta release gate

Follow [device build preparation](DEVICE_BUILDS.md) rather than treating an
Expo JS export as a signed installable binary. Current checked-in EAS profiles
target internal offline preview and simulator only. Check actual ownership,
project, signing, environment, build runtime and privacy declarations before
any upload; do not infer live store or account status from this document.

Use synthetic data and separate test owners. The automated large-history
fixture exercises 240 workouts with varied loads, bilateral sets, skipped
exercises and failure flags; check verified restore, identical history/volume
and deduplicated repeat import. The existing suites also cover older archive
versions, recovery journals, mutations during restore and local-data reset.
Run all mandatory checks against the exact candidate and merged revision.

Before inviting testers, require evidence of each gate on both actual
platforms:

1. Fresh offline install plus native update from the preceding supported
   build with realistic history; no data loss, wrong owner, lost notes or
   altered records. Verify onboarding, large history, plans and programs.
2. Export a validated backup, restore to a separate synthetic test instance,
   and verify exact saved history, measurements and program state. Interrupt
   before/after commit, confirm recovery or actionable retry with old data
   retained. Test legacy and current versions without downgrading an
   incompatible schema.
3. Verify all available themes, locale picker and representative long/RTL
   content, keyboard and screen-reader access; complete the
   [physical timer and account gates](COMPETITIVE_ACCEPTANCE_DEC22.md#physical-device-p0-gate).
4. Confirm signed build ID, source SHA, device/OS and environment for every
   outcome. Record expected vs observed behavior and retain sanitized feedback.
   Stop the rollout on data loss, wrong-account access, privacy leakage or
   critical logging/startup failures. Use a tested compatible fallback;
   never assume a previous binary can read a migrated database.
5. The owner separately approves distribution, tester audience and public
   enrollment. Use TestFlight external beta review and the applicable Google
   Play testing track. Google currently requires at least 12 continuous
   opted-in testers for 14 days for personal developer accounts created
   after November 13, 2023; verify the account type/date before applying
   this rule. Keep production access and store release separate.

All physical and enrollment rows remain pending until supported by a specific
build and actual observations. CI and synthetic fixture results are not device
acceptance, real account verification or store approval.

- [TestFlight external testing](https://developer.apple.com/help/app-store-connect/test-a-beta-version/invite-external-testers/)
- [Google Play testing requirements](https://support.google.com/googleplay/android-developer/answer/14151465)
- [Google Play testing tracks](https://support.google.com/googleplay/android-developer/answer/9845334)
- [Google Play health apps declaration](https://support.google.com/googleplay/android-developer/answer/14738291)

### Equipment setup and favorites

A complete portable backup must preserve the user's saved plate templates,
selected scale and exercise favorites. Earlier archive formats omitted
these two local libraries even though restore cleared their storage keys.
Version six explicitly includes both, including an explicit null when absent.
Restore legacy files without erasing any existing plate scales or favorites;
use the same validated readers and wait for pending library writes first.
History-only import does not modify either library. Physical restore and
fallback acceptance on both platforms remains required.
