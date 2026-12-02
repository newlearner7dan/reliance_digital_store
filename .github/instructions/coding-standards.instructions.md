---
applyTo: "**/*.{py,js,jsx}"
---

# Coding standards

Follow these standards for application code and tests. The repository's
`.github/copilot-instructions.md` and `README.md` remain the source of truth for
architecture, behavior, supported commands, and existing behavior.

## Naming

- Follow the conventions of the language and framework; do not force one
  language's casing rules onto another.
- Python functions, methods, variables, and modules use `snake_case`. Python
  classes use `PascalCase`, and constants use `UPPER_SNAKE_CASE`.
- JavaScript functions, methods, and variables use `camelCase`. React component
  names and JavaScript class names use `PascalCase`.
- Use the JSX `className` prop for CSS classes. Keep API field names such as
  `stock_quantity` consistent with the existing backend contract; do not rename
  them to match frontend identifier casing.
- Choose descriptive names that communicate intent. Avoid unexplained
  abbreviations and single-letter names except for short, conventional scopes.

## Comments and documentation

- Write comments only when they clarify non-obvious intent, constraints, or
  reasoning that cannot be made clear through the code itself.
- Keep comments concise and update or remove them when behavior changes.
- Add docstrings or equivalent documentation for public interfaces when their
  purpose, inputs, outputs, or important constraints are not self-evident.
- Do not add comments that merely repeat the next line of code. Do not leave
  speculative TODOs; track follow-up work in the team's issue process.

## Error handling

- Validate untrusted input at the appropriate boundary. Enforce business rules
  on the backend; frontend validation is not a substitute.
- Handle expected failures explicitly and preserve the established API status
  codes, response shapes, and user-facing behavior unless the requirement
  intentionally changes them.
- Catch only errors the code can meaningfully handle. Do not silently swallow
  exceptions, use bare or overly broad catches, or return empty/success-shaped
  defaults after a failure.
- Keep errors useful to users and operators without exposing stack traces,
  internal paths, secrets, or unnecessary data. Do not log credentials or
  sensitive information.
- Keep HTTP error mapping in `backend/app/main.py` and frontend request/error
  handling in `frontend/src/api.js`, consistent with the existing architecture.

## Verification

- Add or update focused tests when behavior changes. For backend changes, run
  the pytest command documented in `README.md`; for frontend changes, run the
  documented production build.
- Do not claim a check passed unless it was run successfully. Report checks
  that could not be run and any known limitations.
- Keep changes scoped to the requested behavior and update directly related
  documentation when necessary.
