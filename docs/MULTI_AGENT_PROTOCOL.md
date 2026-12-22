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

Commit focused intermediate work and push the verified checkpoint to the
canonical task branch before approaching a usage limit, when authorized and
safe to publish. Never push secrets, private visual references or personal
chat transcripts to the public repository. Private work stays in the
appropriate authorized private workspace; record only safe references.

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

## 4. Parallel preparation, serial integration

Use sequential work by default for a single complex feature. Run independent
tasks in parallel only after checking scope and affected paths; e.g., one agent
implements Raw Performance V11 while another prepares device QA or recovers
an existing localization draft. Another localization or UI change may overlap
shared text files, registry, dictionaries, common UI or storage contracts.
Coordinate such changes sequentially; do not assume two feature names imply
independence. Preserve full translation and search coverage for the live registry.

Every PR, even documentation-only, touches shared version metadata and the
generated CURRENT handoff page. Use the actual assigned PR number, never
predict it (Issues share numbering). The owner controls the merge queue.
Integrate active PRs in increasing PR-number order; historical dormant drafts
are not active tasks and must not be resumed without approval. If an older
active PR is deferred or superseded, replan its integration with the owner
rather than merging a lower application version later.

Before a PR is ready to merge, refresh against the current `develop`, resolve
overlaps without discarding either agent's work, regenerate its version stamp
for its own actual PR number, recheck locale coverage and run the prescribed
checks. If another PR merges first, repeat against the new base. After merge,
verify the exact merge SHA, generated version and CI outcome; distinguish
pending CI, device acceptance and release. Only the owner merges PRs.

## 5. Telegram is optional notification transport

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
