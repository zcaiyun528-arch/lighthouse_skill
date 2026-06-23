# Report Format

Use this structure for local PageSpeed audit reports. Keep the report actionable; avoid restating every passing audit unless the user asks for full inventory.

## Required Sections

```markdown
# Local PageSpeed Audit

## Summary

- Target:
- Source:
- Form factor:
- Build mode:
- Runs:
- Report artifacts:

## Scores

| URL | Performance | Accessibility | Best Practices | SEO |
| --- | ---: | ---: | ---: | ---: |

## Core Metrics

| URL | FCP | LCP | TBT | CLS | Speed Index |
| --- | ---: | ---: | ---: | ---: | ---: |

## Priority Issues

| Priority | Category | Audit id | Issue | Evidence | Recommended action | Status |
| --- | --- | --- | --- | --- | --- | --- |

## LCP Notes

- LCP element:
- Asset URL:
- Suspected delay:
- Action:

## DOM Size Notes

- Total DOM Elements:
- Maximum DOM Depth:
- Maximum Child Elements:
- Selector/snippet:
- Action or status:

## Behavior And Cost Boundary Notes

- Boundary reviewed:
- Role it provides:
- Why it can be preserved or changed:
- Regression evidence:
- Status:

## Accessibility Notes

- List only failing accessibility items with selectors and actions.

## Best Practices Notes

- List runtime errors, security/header issues, deprecated APIs, permission prompts, and protocol issues.

## Next Actions

1. ...
```

## Priority Rules

- `P0`: Failing issue blocks user experience, CI gate, or a key metric target. Examples: broken page, severe runtime error, LCP far above target on a key route.
- `P1`: High-impact performance or accessibility issue with clear code-level action. Examples: LCP image lazy-loaded, render-blocking route CSS, missing accessible names on primary controls.
- `P2`: Useful improvement with moderate impact or broad hygiene value. Examples: unused CSS, image compression, heading order cleanup.
- `P3`: Low-impact, environment-specific, or informational. Examples: HTTPS warning on localhost, HTTP/2 warning from a local static server.

## Status Rules

- `actionable`: Evidence points to a concrete code/config change.
- `fixed`: The current pass changed code/config to address it.
- `deferred`: Real issue, but intentionally postponed.
- `blocked`: Requires backend, CDN, vendor, product, or design decision.
- `not applicable`: Audit does not apply to the local environment or route.
- `not meaningful`: Savings are too small or noisy for current work.
- `passed`: Audit passed.

Default exception:

- `color-contrast`: do not mark as `actionable` by default when colors are governed by a fixed business, brand, or design system. Use `deferred` or `not meaningful due to fixed business color system` unless the user explicitly allows changing those colors.

DOM exception:

- `dom-size`: split the audit into Total DOM Elements, Maximum DOM Depth, and Maximum Child Elements. Do not close the issue from the aggregate score alone. Mark Maximum DOM Depth as `actionable` only when the selector belongs to first-viewport content, repeated structures, or performance-critical paths; otherwise mark it `not meaningful` or `deferred` with the source.

Boundary protection:

- Treat any existing code structure that controls behavior, semantics, execution timing, execution frequency, user state, business conditions, accessibility meaning, resource cost, or side effects as protected by default.
- Do not remove, bypass, inline, eagerly execute, simplify, collapse, or replace such a structure merely to satisfy a Lighthouse/PageSpeed audit.
- If the boundary role, replacement role, or full target-set regression result is unclear, use `blocked`, `deferred`, or `not meaningful` instead of `actionable`.

## Evidence Rules

- Prefer exact selector, resource URL, byte savings, and metric values from LHR JSON.
- If evidence is inferred from code instead of measured, label it `inference`.
- For local HTTP protocol warnings, distinguish local-only warnings from deployed production requirements.
- For noisy metrics, compare medians or representative LHCI run summaries instead of a single lucky run.
