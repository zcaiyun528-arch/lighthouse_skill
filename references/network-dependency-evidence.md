# Network Dependency Evidence

Use this reference when Lighthouse or PageSpeed evidence mentions network dependency tree, critical request chains, LCP discovery, long request chains, render-blocking dependency chains, or late-discovered first-viewport resources.

## Required Evidence Table

When network dependency evidence is present, create a Network Dependency Evidence Table before changing preload, script loading, route CSS, or resource hints.

Include columns for:

- `route`
- `audit/insight id`
- `chain`
- `root request`
- `blocking/dependent resource`
- `resource type`
- `transfer size`
- `start time / discovery timing`
- `related LCP resource`
- `owner file/component/config`
- `current loading behavior`
- `recommended action`
- `status`

Use these statuses:

- `fixed`
- `actionable`
- `needs trace detail`
- `needs owner mapping`
- `deferred`
- `blocked`
- `not applicable`
- `unsafe`
- `not meaningful`

## Evidence Sources

Prefer structured Lighthouse details when available:

- `audits["network-dependency-tree-insight"]`
- `audits["critical-request-chains"]`
- `audits["lcp-discovery-insight"]`
- `audits["lcp-breakdown-insight"]`
- `audits["render-blocking-resources"]`
- request chains in trace or network records

Inspect whether the chain delays:

- LCP image or first-viewport media
- critical CSS
- first-viewport fonts
- hydration scripts needed for above-the-fold interaction
- third-party scripts competing with first-viewport work

## Action Selection

Choose the smallest safe fix supported by the table:

- Ensure first-viewport/LCP images are SSR-discoverable and not only discovered by client JavaScript.
- Add exact `useHead` preload only for verified first-viewport/LCP assets.
- Use `fetchpriority="high"` for verified LCP images when markup supports it.
- Remove CSS `@import` chains when local CSS can be flattened safely.
- Defer or lazy-load non-critical scripts that are not required for first paint, SEO, or initial interaction.
- Move third-party scripts out of the critical path when product behavior allows it.
- Avoid broad preloads or preconnects that are not tied to a verified critical request.

## When To Stop

Mark the network dependency item as not currently actionable when:

- the chain does not affect first viewport, LCP, render blocking, or TBT in the current evidence
- the dependent resource is third-party controlled and required
- the owner cannot be mapped safely
- the preload would be speculative or likely to compete with more critical resources
- the issue is caused by server/CDN policy outside the current codebase

Explain why the remaining chain is deferred, blocked, unsafe, not applicable, or not meaningful.
