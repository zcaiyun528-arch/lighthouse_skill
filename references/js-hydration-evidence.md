# JS And Hydration Evidence

Use this reference when Lighthouse or PageSpeed evidence mentions JavaScript execution, hydration, total blocking time, long tasks, unused JavaScript, duplicated JavaScript, legacy JavaScript, bootup time, main-thread work, script treemap data, or third-party JavaScript contention.

## Required Evidence Table

When JS or hydration evidence is present, create a JS/Hydration Evidence Table before changing components, plugins, script loading, chunk boundaries, or third-party integrations.

Include columns for:

- `route`
- `audit/insight id`
- `metric`
- `script/chunk URL`
- `transfer size`
- `unused/wasted bytes`
- `blocking time or main-thread cost`
- `execution timing`
- `owner file/component/plugin/config`
- `hydration scope`
- `first-viewport impact`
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

- `audits["total-blocking-time"]`
- `audits["unused-javascript"]`
- `audits["duplicated-javascript-insight"]`
- `audits["legacy-javascript-insight"]`
- `audits["bootup-time"]`
- `audits["mainthread-work-breakdown"]`
- `audits["third-party-summary"]`
- `audits["third-parties-insight"]`
- `audits["script-treemap-data"]`
- trace long tasks, main-thread tasks, and network records when available

Inspect:

- route components and above-the-fold interactive widgets
- Nuxt plugins and plugin mode (`client`, `server`, or universal)
- third-party scripts loaded before first interaction
- large shared chunks pulled into a page by a small feature
- client-only branches, hydration-heavy components, and state stores used in first viewport
- duplicate libraries or legacy bundles included by dependencies

## Action Selection

Choose the smallest safe fix supported by the table:

- Defer non-critical scripts until idle, interaction, or route-specific need.
- Move browser-only plugins to client-only plugin mode when SSR output is not needed.
- Split hydration-heavy widgets below the first viewport only when SEO and first meaningful content stay intact.
- Replace JavaScript layout/style calculations with CSS/Tailwind when behavior remains equivalent.
- Remove unused imports or route-level feature imports when ownership is clear.
- Avoid loading tool/editor/workspace code on marketing-only first viewports.
- Keep SSR-visible SEO and marketing content rendered on the server.
- Avoid wrapping entire pages in `ClientOnly`.
- Avoid broad chunking changes unless the evidence shows a shared chunk is the bottleneck and the change is low risk.

## When To Stop

Mark the JS/hydration item as not currently actionable when:

- the script is required for first-viewport interaction
- the cost is from framework/runtime code with no low-risk local fix
- ownership cannot be mapped safely
- the third-party script is required by product, analytics, ads, consent, or compliance
- the expected savings are too small to justify churn
- deferring or splitting would risk SSR, SEO, hydration correctness, or user-visible behavior

Explain why the remaining item is deferred, blocked, unsafe, not applicable, or not meaningful.
