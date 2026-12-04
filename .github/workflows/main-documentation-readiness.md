---
on:
  push:
    branches:
      - main

permissions:
  contents: read
  copilot-requests: write

engine:
  id: copilot
  agent: master-coordinator

tools:
  github:
    toolsets:
      - repos

safe-outputs:
  create-issue: false
---

# Main Branch Code and Documentation Review

Act as the Master Coordinator for a read-only review of the `main` push that
triggered this workflow. Confirm that the checked-out revision is the triggering
commit on `main` before drawing conclusions.

## Mission

Coordinate two independent reviews and consolidate their evidence-based
reports:

1. Invoke the **Code Review Specialist** to review the code changes introduced
   by this push. Give it the exact `before` to `after` commit range from the
   triggering push event. The reviewer must inspect relevant callers, tests,
   instructions, and contracts, and report findings without changing files.
2. Invoke the **Documentation Review Specialist** to audit the documentation
   in the triggering `main` tree against the implementation. Give it the current
   commit and ask it to assess accuracy, coverage, stale claims, missing
   evidence, and proposed follow-up documentation tasks.
3. Summarize both reports, preserving reviewer findings and blockers. Keep the
   two reviews independent; do not substitute your own review for either
   specialist's report.

If the runtime cannot invoke either specialist or provide the exact pushed
commit range, mark that review **blocked**, explain why, and do not claim it was
completed. Do not invent findings or report agent invocation that did not occur.

## Documentation scope

The Documentation Review Specialist should use the actual source tree as
evidence; do not assume documented paths or behavior are current. Read the
repository README, `.github/copilot-instructions.md`, `REVIEW.md`, applicable
`.github/instructions/` files, manifests, tests, and source relevant to
documentation claims. Check at least:

- Application purpose, user workflows, and business rules.
- Actual repository layout, architecture, data flow, and state ownership.
- Runtime requirements, setup, run, test, and build commands.
- API methods, paths, request/response fields, validation, and error behavior.
- Frontend interaction flow and loading, empty, and error behavior.
- Inventory thresholds, stock validation, and other important invariants.
- Tests, CI/CD, deployment, security, privacy, and operational limitations.

Compare documentation claims against implementation. Mark each area
**complete**, **partial**, **missing**, or **stale/conflicting** and cite
specific file paths and symbols or line numbers. Clearly separate verified
facts, inferences, and unknowns. Include prioritized documentation gaps and
recommended follow-up tasks with dependencies.

## Boundaries

- All three agents are read-only. Do not modify files, create branches, open
  pull requests, or create issues.
- Do not run deployment, migrations, or commands that change repository or
  application state.
- Do not expose secrets, credentials, personal data, or production records.
- Do not claim a test, build, or runtime check passed unless it was executed.
- This is a code and documentation review, not an implementation task. Do not
  delegate implementation work.

## Report

Return a concise consolidated report in the workflow run output containing:

- Triggering commit and confirmation that it is on `main`.
- Separate Code Review Specialist and Documentation Review Specialist reports,
  including any blocked review.
- Overall status, confirmed findings, severity, affected files/locations, and
  recommended next actions with dependencies.
- Checks actually performed, limitations, and next recommended steps.
