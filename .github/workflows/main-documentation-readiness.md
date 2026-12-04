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

# Main Branch Documentation Readiness Audit

Act as the Master Coordinator for a read-only documentation audit of the
repository state on `main` that triggered this workflow. Confirm that the
checked-out revision is the triggering `main` commit before drawing conclusions.

## Mission

Determine whether the repository's documentation is present, accurate, and
sufficient for a developer or maintainer to understand and operate the
application. Use the actual source tree as evidence; do not assume documented
paths or behavior are current.

Read the repository README, `.github/copilot-instructions.md`, `REVIEW.md`,
applicable `.github/instructions/` files, manifests, tests, and source relevant
to the documentation claims. Check at least:

- Application purpose, user workflows, and business rules.
- Actual repository layout, architecture, data flow, and state ownership.
- Runtime requirements, setup, run, test, and build commands.
- API methods, paths, request/response fields, validation, and error behavior.
- Frontend interaction flow and loading, empty, and error behavior.
- Inventory thresholds, stock validation, and other important invariants.
- Tests, CI/CD, deployment, security, privacy, and operational limitations.

Compare documentation claims against the implementation. Mark each area
**complete**, **partial**, **missing**, or **stale/conflicting** and cite
specific file paths and symbols or line numbers. Clearly separate verified
facts, inferences, and unknowns. Include prioritized documentation gaps and
recommended follow-up tasks with dependencies.

## Boundaries

- Do not modify files, create branches, open pull requests, or create issues.
- Do not run deployment, migrations, or commands that change repository or
  application state.
- Do not expose secrets, credentials, personal data, or production records.
- Do not claim a test, build, or runtime check passed unless it was executed.
- This is a documentation-readiness audit, not a code review or implementation
  task. Do not delegate implementation work.

## Report

Return a concise report in the workflow run output containing:

- Triggering commit and confirmation that it is on `main`.
- Overall documentation readiness: **ready**, **needs updates**, or **blocked**.
- Status and evidence for each area in scope.
- Prioritized gaps, proposed tasks, and dependencies.
- Checks actually performed, limitations, and next recommended steps.
