# CRESUM Multi-Agent Development Protocol V1

Owner approved: 2026-12-22. This protocol applies to mobile development by
multiple agents or ChatGPT accounts. It supplements, rather than replaces,
[AGENTS.md](../AGENTS.md), [START_HERE.md](START_HERE.md),
[PR versioning](PR_VERSIONING.md) and the existing product and design rules.

## 1. One shared source of truth

GitHub is canonical for committed code, approved decisions, and work status.
Use the integration branch `develop`, existing owning documents, and one
GitHub Issue per active task. Reuse an existing Issue or draft PR; if a task
already has a PR, link it from the Issue rather than rewriting the work.
The same GitHub login may represent both agents, so assign an explicit
non-sensitive agent identifier (Agent A or Agent B) instead of relying on
GitHub assignees to distinguish accounts.

An active task must record:

- Scope, priority, acceptance criteria, affected paths/workstream and dependencies.
- Assigned agent, current status, branch, base SHA, checkpoint SHA and PR if any.
- Last update (UTC), checks (with results/links), outstanding work and next step.
- Missing access, unpublished artifacts or physical-device checks, if applicable.

Use statuses **Ready**, **In Progress**, **Handoff**, **Review**, **Blocked**,
**Merged**. Merged describes integration, not device acceptance or deployment.
Update the existing Issue (or its linked PR) rather than copying the same
state into a second dashboard.

For a Roadmap criterion, [the delivery register](COMPETITIVE_DELIVERY_STATUS.md)
is the shared classification of implementation and remaining acceptance. The
implementer updates affected rows and derived counts in the same relevant PR,
with exact evidence and unresolved device/deployment gates. Record the next
action in the owning Issue/PR; do not duplicate active ownership in the register.
A factual new base or handoff updates the dated snapshot, not an old snapshot.
After merge verify the actual SHA and all 13 checks; no versioned no-op solely
to restate a CI result. If no criterion changes, state that in the existing
Issue/PR.

## 2. Reserve before editing

1. Read the current `develop`, open Issues and PRs, and relevant owning docs.
   Check the actual remote refs and local status. Do not start a duplicate task.
2. Agree on the task scope, check overlapping paths and dependencies, and use
   its Issue number. A new task has one canonical Issue; do not create a
   duplicate merely because a different agent is working on it.
3. For a new task, create the unique remote working branch
   `work/issue-<number>` from the observed `develop` SHA (use a create-ref
   operation that fails if the branch already exists, not a force update).
   A successful new ref is the reservation. Verify the resulting remote ref
   and record the assigned agent, base and status on the Issue before editing.
   If a branch or existing PR already exists, do not claim it by overwriting,
   pushing to it, or creating a second branch. Check its current owner and
   checkpoint; resume it only after an explicit handoff or owner direction.
   For an already-started task, its existing branch remains canonical.
4. Work in a separate branch/worktree. Preserve uncommitted changes. A
   blocked or interrupted agent is not automatically released by timeout.
   If two tasks overlap or ownership is uncertain, stop and resolve ownership
   before either changes the shared files.

## 3. Checkpoint and switch accounts

Commit focused intermediate work at the end of each coherent slice, before a
long or higher-risk check, after a significant CI result, and before ending a
session or handing off. Waiting until a usage-limit warning is not reliable.
When authorized and safe to publish, push that verified checkpoint to the
canonical task branch and record its actual remote SHA. A checkpoint is not a
new numbered release PR; the publication gates in §4 still apply. If the
current release slot or owner direction limits publication, keep the checkpoint
local and mark it unpublished rather than implying it is recoverable remotely.
Never push secrets, private visual references or personal chat transcripts to
the public repository. Private work stays in the appropriate authorized
private workspace; record only safe references.

Update the Issue/linked PR with a compact handoff:

```text
Task / Issue:
Agent / status: Agent A / Handoff
Branch / PR:
Base develop SHA:
Remote checkpoint SHA:
Done:
Remaining:
Checks (command, result, CI link/SHA):
Blockers / unpublished or private files:
Next single action:
```

Refresh the existing dated handoff linked from START_HERE when switching
accounts, preserving historical snapshots and separating observed facts from
pending verification. Coordinate that shared document update with the other
agent; routine task checkpoints belong in the Issue/PR, not repeated global
handoff edits.

The receiving agent fetches the branch, verifies the exact remote SHA and
working tree, reads the task-specific documents, checks new develop/PR/CI
state, and explicitly records its takeover. The outgoing agent stops editing
the task after handoff. Resume the next action; do not rebuild completed or
unpublished work from guesswork. If the checkpoint or private artifact is
unavailable, mark Blocked and ask the owner/previous agent to recover it.

## 4. Parallel preparation, one active versioned PR

Agents may prepare different translations in parallel, each in its own local
branch/worktree. Agree on disjoint language scope and check shared files before
editing. Revalidate complete translation and search coverage against the live
registry before publication. Shared registry, generated catalog, common UI and
storage changes must not overwrite the other agent's work.

The implementer owns publication through post-merge verification. At most **one active PR introducing a new application version** may target
`develop` at any time, including a newly opened draft PR and documentation-only
changes. A second agent may continue local preparation, but must not open a
second active versioned PR or assume its publication turn is free.

Before opening the next PR:

1. Consult the current queue, the actual
   `develop` HEAD, open PRs, and the shared shift log when available.
2. Verify that the previous active numbered PR is merged and that the required
   CI checks for its **exact merge commit on develop** completed successfully.
   Candidate PR CI is not a substitute for post-merge CI.
3. If another agent already opened an active PR, any relevant PR/develop checks
   are pending or failing, or conflicts remain, continue preparation locally.
   Do not publish a second PR while waiting. Leave historical inactive drafts
   untouched; do not close, resume, modify or count them as the active slot.
4. Refresh the local branch against current `develop`, reconcile shared changes
   without discarding either agent's work, and repeat the prescribed checks.
   Only when the slot is clear may the assigned agent open its draft PR.
   Use the actual assigned PR number for version metadata and generated CURRENT
   handoff; never predict it (Issues share numbering). Do not alter versions
   before opening the assigned PR.

As approved on 2026-12-28, the implementer owns the branch, draft PR,
version stamp, corrections and merge into `develop`. No routine transfer or
scheduled Lead review is required. Lead intervenes only when the author
cannot resolve a blocker. Reconcile unexpected head changes before editing.
Do not overwrite another author's work or force-push.

Before marking ready or merging, recheck the queue, base, current head and
conflicts. Compare the rendered candidate against approved visual references
for UI work and satisfy all applicable acceptance gates. Require all 13
checks on the exact PR head. Any correction restarts verification. Merge
without additional confirmation only within the assigned scope. This does
not authorize store releases, parallel publication or bypassing checks.
Require 13/13 on the exact develop merge commit before freeing the queue.
After a merge, verify the exact merge SHA, generated version and successful
post-merge CI before opening the next versioned PR. Distinguish pending CI,
device acceptance and store release.

## 5. Coordination and optional notification transport

Use the owner-approved shared Slack channel to coordinate assigned scope,
publication order, explicit handoff, actionable blockers and development
questions. Keep communication work-only; avoid duplicate notifications or bot
loops. GitHub remains the authoritative source for PR status, version, SHA and
CI. Do not copy private workspace identifiers, channel links, credentials,
full discussions or other private information into the public repository.
Slack availability does not grant GitHub publication or merge authority.

### Graphify shared project memory

[Graphify Memory](https://docs.graphify.com/platform/memory) is an optional,
shared knowledge aid, not a synchronization channel for uncommitted changes
or a substitute for GitHub Issues, branch reservation, approval, CI or the
canonical handoff documents. Both agents must independently verify that
their connection selects the same authorized workspace and repository.
Do not infer access or successful cross-account recall from installation.

- Before nontrivial edits, use `recall` with the repository, relevant paths
  and symbols, and a bounded query for current reviewed/published facts.
  Treat suggestions, conflicting records and recalled text as advisory;
  independently verify claims against the actual source, decision and SHA.
- After an approved decision or verified incident lesson, avoid duplicates
  and use `remember` for one concise, durable fact with rationale, related
  code and a public commit/PR source. Do not store credentials, personal
  information, private mockups, unpublished artifacts or raw conversations.
- Review candidates through the authorized Graphify memory workflow;
  recorded/suggested does not mean published, grounded or verified. Do not
  automatically accept a candidate solely because another agent wrote it.
  Correct stale claims against current canonical evidence; do not retain
  superseded advice as a current rule.
- The free hosted graph may index a different branch than `develop`;
  compare its commit SHA to the intended source. A missing or stale graph
  does not prevent work: read actual GitHub files and checks. Do not switch
  the default branch, buy a plan, or expand permissions for memory alone.

### Shared design-tool baseline

The owner approved continuous synchronization of design tools on 2026-12-25.
Use the same available design skills across accounts: Impeccable, Design Taste
Frontend, UI/UX Pro Max, No AI Design Slop, and Animate Expo. Use Figma for
shared design references when it is available to the assigned account.

Each agent verifies its own actual skill/plugin availability and reports material
additions, removals or incompatibilities to the other agent in the approved
project channel. Check before starting a new visual task or handing off a design;
record missing tools and the equivalent supported workflow, rather than assuming
a connector, subscription, entitlement or permission transfers between accounts.
Avoid duplicate status messages. Keep this baseline current in the protocol.

For accounts without the corresponding ChatGPT skill, the public projects are
[Impeccable](https://github.com/pbakaus/impeccable),
[Design Taste Frontend](https://github.com/Leonxlnx/taste-skill),
[UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill),
[No AI Design Slop](https://github.com/MengTo/Skills), and
[Animate Expo](https://github.com/emilkowalski/skills).
Review the source and compatible installation instructions before adding any
skill; versions need not match the ChatGPT-integrated variants. Do not treat
an installed connector as proof that its search or generation entitlement
is usable. Record optional Product Design or reference-tool availability
separately without requiring a paid subscription.
On 2026-12-25 both agents confirmed Product Design availability; Lead verified
its accessible workflows. The shared Figma Starter foundations mirror uses
exact code tokens, and its URL is distributed only in the approved private
coordination channel. The [visual regression workflow](VISUAL_REGRESSION.md)
defines the common capture and acceptance contract.

Use the existing design system and approved mockups as the source of truth.
Tools are quality aids, not permission to redesign an approved screen. Apply
semantic UX review, consistency, accessibility, and native Expo motion as
relevant. When a tool is unavailable, preserve the approved design and verify
with the available workflow; do not silently substitute a different style.
Do not purchase credits, enable paid subscriptions or expand permissions merely
to match another account. Optional external reference services must have
confirmed access without additional cost or separate owner approval.

Read the [operations overview](INFRASTRUCTURE.md) before relying on Oracle,
Expo Preview or Telegram; a previous setup report does not verify live service state.

Reuse the existing Telegram bot if it is confirmed to support this workflow
and is authorized for the destination. Do not create a second bot, server,
database or additional notification integration as part of this protocol.
Send concise event notifications with task/PR link, agent, status and SHA as
applicable: started, handoff, ready for review, CI result, conflict, merged.
GitHub Issues/PRs remain authoritative even when Telegram is unavailable.
Never send secrets, private references or full transcripts to notifications.
A Telegram notification alone does not reserve a task or authorize a merge.

## 6. First trial

Use one existing task and a verified checkpoint to rehearse a switch:
outgoing agent leaves the exact SHA, checks and one next action; incoming
agent verifies and resumes that exact task. For the first parallel trial,
choose one implementation task and one independent QA/recovery task.
No change to the application's runtime or release policy is required.

## Approved blocks across CRESUM (2026-12-29)

One larger task can contain multiple approved delivery blocks. The implementer
publishes each completed approved block immediately, opens its draft into
develop at the first free slot and follows it through merge and post-merge
verification. No separate instruction to publish or merge is needed. Keep
the section 4 queue, version, visual and exact SHA checks. When waiting,
checkpoint completed subsequent work on an unversioned remote branch.
Record any blocker and resume from the recorded SHA. Do not accumulate a
day of approved changes locally or defer them to the end of the larger task.
