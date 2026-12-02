---
applyTo: "**"
---

# Project understanding

Before planning or implementing a change, build an evidence-based understanding
of the existing application. Use this process for any language, framework, or
deployment style. The purpose is to support traceable, reviewable SDLC Level 3
work; this instruction does not claim that the project is formally certified.

## Discovery rules

- Start with the workspace-wide Copilot instructions, README files, and
  applicable path-specific instructions. Then inspect the source, tests,
  manifests, configuration, and relevant history as needed.
- Follow the actual repository structure and active application code. Do not
  assume paths or technologies from documentation are current; report
  inconsistencies between documentation and implementation.
- Trace important behaviors across their real callers and boundaries instead
  of inferring the system from filenames or a single file.
- Support conclusions with concrete evidence, citing relevant files and
  symbols or line numbers when available. Clearly label unknowns and
  inferences; do not present assumptions as facts.
- Keep discovery read-only unless the user separately requests implementation
  or changes. Do not install dependencies, run migrations, start services, call
  external systems, or modify files merely to understand the project.
- Do not inspect, reproduce, or expose secrets, credentials, personal data, or
  production records. Refer to configuration by key or purpose without
  disclosing sensitive values.
- Keep the investigation proportionate to the request. Inspect additional
  areas only when evidence or dependencies indicate they are relevant.

## Areas to understand

1. **Purpose and business functionality**
   - Identify the users, primary workflows, user-visible outcomes, and
     important business rules that can be evidenced in code or documentation.
   - Note validation rules, thresholds, permissions, state transitions,
     calculations, and failure behavior that affect those workflows.
   - Separate confirmed behavior from intended or proposed behavior.

2. **Architecture and data flow**
   - Identify application entry points, major layers or services, ownership
     boundaries, external integrations, and how requests or events move through
     them.
   - Describe where state and data originate, how they are validated and
     transformed, and where they are stored or returned.
   - Confirm persistence, authentication, authorization, background jobs, and
     deployment characteristics from evidence; explicitly say when they are
     absent or unknown.

3. **Technology stack and runtime**
   - Identify languages, frameworks, runtime versions, package managers,
     important dependencies, build tools, and configuration sources from
     manifests and code.
   - Record the documented setup, build, and test commands. Do not invent
     commands or claim that checks ran unless they were actually executed.

4. **APIs and integration contracts**
   - Locate API or event definitions and trace them to their handlers and
     consumers.
   - Summarize methods/topics, paths, request inputs, response or event shapes,
     validation, status/error behavior, and relevant compatibility
     expectations.
   - Check route ordering, serialization, authentication, and cross-origin
     configuration where relevant. Do not infer security from CORS or client
     checks.

5. **Frontend structure and behavior**
   - Identify application entry points, pages, components, routing, state
     ownership, API clients, and presentation boundaries.
   - Trace key user actions through state changes and network calls to visible
     success, loading, empty, and error states.
   - Note accessibility and responsive behavior only when verified from the
     implementation or tests.

6. **Quality and SDLC evidence**
   - Identify existing tests, what layers and behaviors they cover, and the
     documented verification commands.
   - Identify CI workflows, dependency update automation, release/deployment
     practices, and review controls only when present and configured. Distinguish
     checked-in recommendations from enforced controls.
   - Note relevant security, privacy, reliability, and operational boundaries,
     plus evidence gaps that affect the requested work.

## Expected output

Provide a concise, source-grounded project-understanding report with:

- **Purpose and business workflows**
- **Architecture and data flow**
- **Technology stack and runtime**
- **API and integration contracts**
- **Frontend components and interaction flow**
- **Business rules and important invariants**
- **Tests, CI/CD, and operational practices**
- **Security/privacy boundaries and evidence gaps**
- **Relevant files and symbols**

Adapt or omit sections that do not apply. Explicitly identify areas that are
not present, could not be verified, or conflict across documentation and code.
End with the implications for the user's task: affected boundaries, constraints
to preserve, and unanswered decisions that require clarification. Do not begin
implementation unless requested.
