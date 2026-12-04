---
applyTo: "**/*"
---

# Reliance Digital Store Operations - Execution Instructions

## Objective

Explore and validate the Reliance Digital Store Operations application end to end.
Identify application defects, record execution evidence, maintain execution
progress, and provide a consolidated implementation and validation report.

Do not modify source code, tests, configuration, database state, or generated
files unless the user explicitly requests implementation.

## Required Discovery

Before execution:

1. Read repository instructions, README files, coding standards, manifests,
   source code, tests, and relevant configuration.
2. Confirm the actual application layout because documentation and the checkout
   may differ.
3. Identify the backend, frontend, API boundaries, data ownership, business
   rules, and test coverage.
4. Report confirmed facts separately from assumptions or unknowns.
5. Review existing worktree changes and preserve unrelated activity.

## Architecture and Standards

- Backend routes and HTTP error mapping belong in `backend/app/main.py`.
- Pydantic request and response shapes belong in `backend/app/models.py`.
- Catalogue operations belong in
  `backend/app/services/product_service.py`.
- React state and interaction behavior belong in `frontend/src/App.jsx`.
- Frontend HTTP operations belong in `frontend/src/api.js`.
- Preserve `app.*` backend imports.
- Keep API field names in snake_case, especially `stock_quantity`.
- Keep frontend identifiers in camelCase.
- Use `casefold()` for case-insensitive product-name search.
- Product prices must be positive.
- Stock quantities and low-stock thresholds must be non-negative whole numbers.
- Low-stock means `stock_quantity <= threshold`.
- Unknown product IDs return HTTP 404 with
  `{"detail": "Product not found"}`.
- Keep React loading and error effects cancellation-safe.
- Follow the repository coding standards for naming, comments, error handling,
  and verification.

## Playwright MCP Requirements

Use the configured Playwright MCP server to execute browser scenarios.

At minimum:

- Navigate using the documented frontend origin.
- Capture page snapshots and screenshots of important states.
- Capture browser console messages.
- Capture network requests and HTTP statuses.
- Verify the rendered UI against API responses.
- Validate responsive behavior when relevant.
- Use `http://localhost:5173` unless an approved CORS configuration supports
  another frontend origin.

Do not execute browser actions that persistently alter application data unless
the user explicitly approves the state change. Restore changed stock quantities
after validation.

## Required User Scenarios

### Product Catalogue

- Load the dashboard.
- Verify active product count.
- Verify total units.
- Verify low-stock count.
- Verify out-of-stock count.
- Confirm that prices and stock quantities render correctly.

### Product Search

- Search with exact product names.
- Search with partial names.
- Search with mixed or upper-case text.
- Search with leading or trailing whitespace.
- Search with unmatched text.
- Confirm that each result set matches the API response.

### Product Details

- Open a product through its Manage action.
- Verify ID, name, category, price, stock quantity, and active status.
- Verify loading, success, and error states.

### Inventory

- Validate the default low-stock threshold of 5.
- Validate inclusive threshold boundaries.
- Validate custom thresholds.
- Validate a zero threshold.
- Reject negative thresholds.
- Reject decimal thresholds.
- Validate out-of-stock items.

### Stock Updates

- Update an existing product to a valid quantity.
- Confirm catalogue, details, summary, and low-stock state refresh.
- Reject negative quantities.
- Reject decimal quantities.
- Verify unknown product ID behavior.
- Restore every changed stock quantity.

## Defect Handling

For each defect, record:

- Defect identifier.
- Summary and severity.
- Preconditions.
- Reproduction steps.
- Expected behavior.
- Actual behavior.
- API, network, and console evidence.
- Screenshot or snapshot reference.
- Affected files or symbols.
- Proposed task and dependencies.

Distinguish confirmed defects from environment, configuration, or test-tool
issues.

## Execution Progress

Maintain an execution report containing:

- Completed activities.
- In-progress activities.
- Pending activities.
- Blocked activities and dependencies.
- Next recommended steps.
- Consolidated pass/fail status.
- Captured evidence paths.
- Remaining risks and unknowns.

Update progress after meaningful execution phases. Do not claim a check passed
unless it was actually executed successfully.

## Evidence Capture

Capture:

- Playwright page snapshots.
- Full-page screenshots for key states.
- Browser console errors and warnings.
- Relevant network requests and responses.
- Backend test output.
- Frontend build output.
- Server startup and API health evidence.

Do not disclose secrets, credentials, personal data, database records, or
internal sensitive values in reports or screenshots.

## Interruption and Recovery

When an application process, browser session, API call, or test run fails:

1. Stop and identify the failing boundary.
2. Capture the error message and relevant logs.
3. Determine whether the failure is environment setup, application behavior,
   test automation, or external infrastructure.
4. Retry through a documented, bounded recovery step.
5. Restore application state.
6. Record the interruption and recovery result.

Do not silently continue after an unexplained failure.

## Verification Commands

Backend:

```powershell
cd backend
python -m pytest
```

Frontend:

```powershell
cd frontend
npm run build
```

Do not invent frontend test or lint commands because no frontend test runner or
lint script is currently defined.

## Consolidated Report

Produce a concise report with:

- Purpose and business workflows.
- Architecture and data flow.
- Technology stack and runtime.
- API integration contracts.
- Frontend interaction flow.
- Business invariants.
- Tests and CI/CD status.
- Security and privacy boundaries.
- Completed, pending, blocked, and next activities.
- Defects and evidence.
- Implementation dependencies.
