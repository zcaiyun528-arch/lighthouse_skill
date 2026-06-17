# DOM Structure Evidence

Use this reference when Lighthouse or PageSpeed evidence mentions DOM size, DOM depth, excessive DOM nodes, too many children, costly style recalculation, or large layout work related to DOM structure.

## Required Evidence Table

When DOM structure evidence is present, create a DOM Structure Evidence Table before changing templates or components.

Include columns for:

- `route`
- `audit/insight id`
- `total DOM nodes`
- `maximum DOM depth`
- `maximum child elements`
- `selector/node`
- `node snippet`
- `owner file/component`
- `first viewport impact`
- `suspected cause`
- `recommended action`
- `status`

Use these statuses:

- `fixed`
- `actionable`
- `needs DOM measurement`
- `needs component mapping`
- `deferred`
- `blocked`
- `not applicable`
- `unsafe`
- `not meaningful`

## Evidence Sources

Prefer structured Lighthouse details when available:

- `audits["dom-size-insight"]`
- `audits["excessive-dom-size"]`
- details containing total node count, maximum depth, maximum child count, selector, node snippet, or related layout/style work

If Lighthouse lacks enough DOM structure details, ask for confirmation before running browser or preview validation, then inspect the rendered route for:

- total document element count
- deepest visible subtree
- nodes with many direct children
- repeated wrapper patterns
- large first-viewport lists
- hidden-but-rendered SEO or marketing blocks
- client-state branches that duplicate large DOM sections

## Action Selection

Choose the smallest safe fix supported by the table:

- Remove unnecessary wrapper elements in the owning component.
- Collapse repeated decorative wrappers when layout and accessibility stay equivalent.
- Reduce first-viewport repeated item count only when product behavior allows it.
- Move non-critical large lists below the first viewport without deleting SSR/SEO content.
- Use pagination, virtualization, or deferred mounting only for tool/workspace lists where SEO is not the primary first-viewport goal.
- Simplify broad CSS selectors or repeated nested selector patterns when style recalculation evidence exists.
- Preserve semantic HTML, landmarks, headings, labels, focus order, and SSR-visible content.

## When To Stop

Mark the DOM item as not currently actionable when:

- the issue is below a meaningful threshold
- the large DOM is required SEO/marketing content
- reducing nodes would harm accessibility, content parity, or SSR
- the owning component cannot be mapped safely
- the fix requires product/design decisions outside the current task

Explain what remains and why it is deferred, blocked, unsafe, not applicable, or not meaningful.
