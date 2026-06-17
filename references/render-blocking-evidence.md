# Render Blocking Evidence

Use this reference when Lighthouse or PageSpeed evidence mentions render-blocking requests, blocking CSS, blocking scripts, critical request chains, document latency, or first paint delays caused by resources that block rendering.

## Required Evidence Table

When render-blocking evidence is present, create a Render Blocking Evidence Table before changing CSS imports, script loading, Nuxt config, plugins, or resource hints.

Include columns for:

- `route`
- `audit/insight id`
- `resource URL`
- `resource type`
- `transfer size`
- `wasted or blocking time`
- `owner file/component/config`
- `is first-viewport critical`
- `current loading behavior`
- `recommended action`
- `status`

Use these statuses:

- `fixed`
- `actionable`
- `needs owner mapping`
- `needs visual check`
- `deferred`
- `blocked`
- `not applicable`
- `unsafe`
- `not meaningful`

## Evidence Sources

Prefer structured Lighthouse details when available:

- `audits["render-blocking-resources"]`
- `audits["render-blocking-insight"]`
- `audits["network-dependency-tree-insight"]`
- `audits["critical-request-chains"]`
- `audits["unused-css-rules"]`
- `audits["unused-javascript"]`

Inspect:

- global CSS and route-level CSS
- CSS `@import`
- synchronous scripts
- Nuxt plugins that run before first paint
- third-party scripts loaded in head
- font CSS that blocks text rendering

## Action Selection

Choose the smallest safe fix supported by the table:

- Convert route-specific CSS into inline Tailwind utilities when local patterns and readability allow it.
- Remove or reduce unused route CSS only when ownership is clear.
- Flatten local CSS imports that create avoidable blocking chains.
- Defer non-critical scripts or move them to route/client interaction only when SSR/SEO and behavior remain intact.
- Keep truly critical first-viewport CSS render-blocking when removing it would cause FOUC, CLS, or inaccessible content.
- Avoid broad async/defer changes to scripts whose execution order is required.

## When To Stop

Mark the render-blocking item as not currently actionable when:

- the resource is genuinely first-viewport critical
- the owner cannot be mapped safely
- removal or deferral risks FOUC, CLS, SEO, hydration, or interaction regressions
- the issue requires framework/build/CDN changes outside the current task
- expected savings are too small to justify risk

Explain why the remaining resource is deferred, blocked, unsafe, not applicable, or not meaningful.
