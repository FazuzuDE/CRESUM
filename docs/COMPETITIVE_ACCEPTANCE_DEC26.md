# CRESUM competitive follow-up — approved 2026-12-26

The owner approved these seven additions to the Roadmap on 2026-12-26.
Extend existing workstreams rather than introducing parallel systems.
Approval is not evidence of implementation, CI, device acceptance or release.

## P0 — Core quality

### C26-01 — Exercise technique and artwork feedback

Extend [diagnostics and feedback](COMPETITIVE_ROADMAP.md#p0--diagnostics-and-feedback)
and the existing [Technique guide](EXERCISE_TECHNIQUE.md) and
[artwork QA](EXERCISE_ASSETS.md). Enable reports on a specific exercise's
instructions or illustration, with the stable exercise ID and relevant
section or artwork phase/revision when available. Reuse the optional text,
attachment, consent and share flow; do not imply confirmed delivery.
Validate cancellation, offline behavior, localized labels, exact variant
identity and missing artwork. Reporting must not edit a workout, change an
exercise ID or bypass biomechanics review.

### C26-02 — Archive integrity and completeness

Extend the existing [local backup](PRODUCT.md#local-file-backup-and-restore--2026-10-15),
[beta backup gate](COMPETITIVE_ACCEPTANCE_DEC22.md#c20-07--fallback-archive-drill),
feedback archive and [visual-source archive](VISUAL_STORAGE.md) contracts
as applicable. Compare the output inventory with the intended source
inventory, reopen and validate each generated archive, verify content
checksums or semantic roundtrip as appropriate, and disclose missing
entries and failures before claiming success. Retain the last verified
copy on failure. Test incomplete, truncated, duplicate and unreadable
entries, large archives and write/read interruptions. Keep historical
missing visual sources explicit; no new archive format or external
upload is authorized merely by this approval.

#### C26-02 — Visual-source ZIP verifier

[Issue #650](https://github.com/FazuzuDE/CRESUM/issues/650) adds read-only
comparison against the independently retained inventory, including SHA-256,
byte counts, exact member names, duplicates, unsafe paths, missing entries,
corrupt/truncated members and large streaming verification. Use
[the documented verification command](VISUAL_STORAGE.md#verify-a-cumulative-zip-before-delivery)
on actual authorized originals and the generated ZIP before delivery. The
checked-in October inventory is internally consistent: 91 distinct entries,
150,900,419 bytes, all pending-upload. A bounded check of the current
available authoring work root could not locate those original paths; this
does not establish that the originals were lost or absent on the owner's
PC or in other approved storage. Matching historical cumulative ZIP and
independent intended inventory must be available to establish any archive
verification. Twelve fixture tests include a temporary ZIP built from the
actual committed equipment-style WebP reference and its retained manifest;
source 1/1 and archive 2/2 match. This selected WebP is not its historical
original PNG. Synthetic and selected-reference success are not a verified
historical ZIP or Oracle receipt.

#### C26-02 — Native automatic archive byte verification

[Issue #653](https://github.com/FazuzuDE/CRESUM/issues/653) reproduces a
native file-adapter integrity gap with a mocked byte port: an invalid
UTF-8 sequence can decode to the same replacement character in the
intended JSON text. The previous text-only readback could accept a damaged
new slot and later select that damaged slot as the latest copy. Adopt
the existing exact-byte principle for the native automatic archive too.
Verify the actual file through a read-only handle after writing and when
reopening its decoded text. Compare bounded UTF-8 chunks without splitting
surrogate pairs, accept partial native reads, require end-of-file, and
close the handle even on failure. Reject and remove only the unverified
new candidate; preserve the verified alternate, and do not overwrite an
unreadable existing slot. Existing archive sequencing, semantic parser,
text readback, format, size guard and native/web availability stay unchanged.
This checks exact newly written bytes and UTF-8 decoding integrity on
reopen; it does not detect every possible valid UTF-8 modification to an
old archive without an independent checksum. Large real-device memory,
performance, callback interruptions and filesystem acceptance remain
separate. No new archive format or external release is implied.

## P1 — Program planning

### C26-03 — Reusable training blocks

Extend existing workout templates, program planning and
[supersets](PRODUCT.md#supersets-in-active-workouts). Support reusable
ordered planned exercise blocks with their stable identities, set
prescriptions and supported grouping. Distinguish this from complete
workout templates and equipment plate-chain templates. Test inserting
the same block more than once, modifying an instance and preserving
group ordering. Saved History must not be changed by later template
edits.

### C26-04 — Temporary and permanent exercise exclusions

Extend [temporary exercise alternatives](PRODUCT.md#temporary-exercise-alternatives)
and existing equipment compatibility. Allow user-controlled temporary
and persistent planning exclusions; make them reversible and make
temporary scope/expiry explicit. Respect them when proposing exercises
or building future plans. Explain an unavailable alternative instead
of silently selecting an excluded exercise. Preserve saved sessions and
stable identities. This is separate from excluding atypical sets from
analytics.

### C26-05 — Exercise diversity and goal alignment

Extend goal-based starter programs, adaptive planning and the owner's
2026-12-18 training-balance direction. Use existing muscle, movement,
goal and equipment metadata to explain coverage, unnecessary
repetition and fit with selected goals. Respect intentional repetition,
progression, equipment availability and exercise exclusions. Test
narrow equipment availability, insufficient data and a user retaining
an intentionally repetitive program. No automatic rewriting of plans,
separate balance engine or AI coaching system is approved.

## P2 — Commercial principles

### C26-06 — Non-intrusive subscription

Refine [existing entitlement principles](PRODUCT.md#future-access-monetization-and-rewards).
Paid functionality must remain additive; do not interrupt workout
logging, restrict access to existing History or lock export of the
user's own data. Keep any offers optional, dismissible and clearly
described. Pricing, paid bundles, trials, billing provider and paywall
implementation remain unapproved. No change to the free initial
release or entitlement architecture is implied.

## P3 — Discovery

### C26-07 — Open API and CRESUM ecosystem

Extend integration and
[external assistant discovery](COMPETITIVE_ROADMAP.md#p3--external-ai-assistants),
including the previously approved MCP research direction. Assess
realistic use cases, read/write boundaries, consent, authentication,
scopes, versioning, abuse limits, privacy, portability and developer
documentation. Produce a feasibility decision with risks and staged
options. No public API deployment, new paid service or unrestricted
third-party data access is approved.
The December 30 refinement belongs to [C18-08](COMPETITIVE_ACCEPTANCE_DEC18.md#c18-08--mcp-for-chatgpt-and-claude): proposal preview, explicit confirmation and undo are research using non-persisting prototypes only. No actual or automated write is approved.

## Delivery gate

Keep the existing Raw V11 sequence and all P0 acceptance gates.
Use focused implementation slices, existing checks and device acceptance
where applicable. Do not duplicate tasks or mark these requirements
implemented until verified.
