# Private progress photo diary

Engineering specification for the approved
[P2 photo diary](COMPETITIVE_ROADMAP.md#p2--private-progress-photo-diary).
The [iOS import prototype](../prototypes/progress-photos-ios) exercises the
system item-provider callback, Image I/O normalization, authenticated storage,
and recovery using synthetic images. The Swift package is isolated from the
production app. The prototype accepts single-image JPEG, PNG and HEIC input
up to 24 MiB, 64 million pixels and 32,768 pixels per side.

Run `xcodebuild test -scheme ProgressPhotos -destination 'platform=iOS Simulator,name=<installed iPhone>'`
from the package directory on a Mac. The tests use CryptoKit with a test key.
Simulator tests substitute the hardware protection-class readback and cover
failed readback at staging. They apply and read back the backup exclusion flag.
The live initializer uses Keychain. Verify Keychain access across lock/unlock,
file protection on physical hardware, OS backup/restore and device transfer
in a signed build. Android implementation and product UI are pending.

## Entry and ownership

Open the diary from the measurement area in Progress. List photos by calendar
date, allow the user to select two for comparison, and offer explicit actions
to export or delete a selected photo. The user picks one image at a time and
confirms its date, which defaults to the current local day. Store the date as
a calendar value so travel and time zone changes preserve it. Date grouping
uses the current app locale.

The diary belongs to the active local profile. Keep the date and photo
independent from weight records so edits and restores of measurements cannot
retarget a photo. When the local-data gate closes or the account context
changes, close the diary and clear rendered images. Reopen it only for the
same verified local owner. Account sync, History, reports and workout sharing
receive no diary fields. Localize the feature in every registry locale.

## Import and storage

| Boundary          | Implementation                                                                                                                                                                                                                                                                               |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| iOS selection     | Present the system Photos picker in image-only, single-select mode. Read the selected item through its item provider.                                                                                                                                                                        |
| Android selection | Use `PickVisualMedia` in image-only mode. Keep its system document-picker fallback on supported older devices. Read the selected URI while its temporary grant is valid.                                                                                                                     |
| Decoding          | Validate the actual image format and dimensions. Bound encoded input and decoded size before allocation. Normalize orientation and re-encode decoded pixels as a new JPEG. Verify the output has no source EXIF, GPS, IPTC, XMP, or embedded thumbnail.                                      |
| iOS storage       | Use a dedicated Application Support directory in the main app container. Apply and verify backup exclusion after writes and moves. Apply complete file protection. Store the diary key in non-synchronizing Keychain storage with `kSecAttrAccessibleWhenUnlockedThisDeviceOnly`.            |
| Android storage   | Use a dedicated directory under `noBackupFilesDir` in credential-encrypted application storage. Keep the AES key in Android Keystore and render the diary only in the foreground on an unlocked device.                                                                                      |
| Encrypted record  | Store the calendar date and sanitized image in one authenticated AES-GCM record per generated ID. Use platform crypto with a fresh nonce and authenticate the record version and ID. Keep original names, dates, locations and image data out of filenames, preferences, logs and telemetry. |

iOS treats the exclusion flag as guidance for backup. A same-device restore
can also restore a `ThisDeviceOnly` Keychain item. Verify supported backup
and transfer paths with synthetic photos before enabling the diary. Document
observed same-device behavior. Keep the plaintext and decryptable copies
out of the tested backup paths. A temporarily inaccessible key should prompt
the user to retry after unlocking. A missing or permanently invalid key
keeps records intact until the user explicitly clears them. Present that
state separately from an empty diary.

Use a same-directory staging file, verify the encrypted record, then publish
it with an atomic rename. Only committed records appear in the diary.
Discard partial files during recovery. Use protected temporary files only when
the OS requires file-based access for picking or exporting. Remove app-owned
temporary data on completion, cancellation and startup recovery. Rendering
uses memory and clears photo content before background snapshots can expose
it.

Start device QA with a 2,048-pixel long edge, at most 3 MiB per normalized
photo and 128 MiB of committed diary files. Surface actionable size or space
errors and preserve existing entries. Retain committed photos until explicit
deletion or local-data reset. Exports are sanitized copies saved to a
destination the user chooses. Scope any temporary read grant to that one
export. Explain that exported copies are managed at their destination and
are outside the diary's deletion controls.

## Reset and backup integration

Keep photo records, keys and metadata outside CRESUM's manual and automatic
workout backup formats. Restoring those backups leaves the local diary in
place. A local-data reset includes the diary and photo staging files. Use the
existing data-operation gate to block new diary writes and drain queued ones
before starting. Add durable reset recovery before exposing the feature.
Quarantine the photo store in its protected directory before removing local
workout data and mark the reset committed only after durable removal is
verified. Before the commit, recover the original diary and data on failure.
After the commit, keep quarantine inaccessible and retry its deletion and
key removal. Report reset success after cleanup has been verified.

## Acceptance

| Scenario                           | Expected result                                                                                                                                                                                                                            |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Selection and sanitization         | Cancellation writes nothing. A rotated photo exports upright. Inspect a fixture with location and author metadata for source tags in the app-owned output. Invalid and oversized inputs preserve existing entries.                         |
| Interrupted writes and low storage | Kill the app before and after the publish step. Reopening shows either zero new entries or one readable entry. Retry works and staging is removed.                                                                                         |
| Ownership and background           | The app switcher shows no photo content. Leaving the local profile or closing the data gate clears the diary view. Compare two entries across a locale or time zone change.                                                                |
| Backup and transfer                | Inspect manual and automatic CRESUM archives, OS backup and restore, and supported device transfer. Record whether any diary bytes or usable keys were restored. Restoring workout and measurement records leaves the diary intact.        |
| Delete and reset                   | Force errors and restart before and after the reset commit. A pre-commit failure restores the original diary and workout data. A committed reset hides and removes all diary data. An explicitly exported copy remains at the destination. |

Use synthetic images for acceptance. Record the signed build, device, OS,
backup/transfer route and observed result on iPhone and Android.

## Platform references

- [Apple Photos picker](https://developer.apple.com/documentation/photokit/delivering-an-enhanced-privacy-experience-in-your-photos-app)
- [Apple image orientation](https://developer.apple.com/documentation/imageio/kcgimagesourcecreatethumbnailwithtransform)
- [Apple Backup exclusions](https://developer.apple.com/documentation/foundation/optimizing-your-app-s-data-for-icloud-backup)
- [Apple File Protection](https://developer.apple.com/documentation/foundation/fileprotectiontype/complete)
- [Apple Keychain accessibility](https://developer.apple.com/documentation/security/restricting-keychain-item-accessibility)
- [Android Photo Picker](https://developer.android.com/training/data-storage/shared/photo-picker)
- [Android Auto Backup](https://developer.android.com/identity/data/autobackup)
- [Android credential-encrypted storage](https://developer.android.com/privacy-and-security/direct-boot)
- [Android Keystore](https://developer.android.com/privacy-and-security/keystore)
