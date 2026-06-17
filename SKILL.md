---
name: nuxt-lighthouse-optimizer
description: Diagnose and optimize Lighthouse, PageSpeed, and Core Web Vitals for Nuxt 3 marketing sites, AI tool sites, landing pages, pricing pages, blogs, Audio Cleaner-style pages, and app-like tool routes. Use when Codex needs to scan a Nuxt/Nitro/Vue frontend, identify page templates, classify routes as marketing, blog, or tool pages, prioritize LCP and render-blocking issues, propose minimal SSR-safe changes, edit Nuxt code, or provide regression validation steps.
---

# Nuxt Lighthouse Optimizer

## Operating Rules

Use this skill to improve Lighthouse results for Nuxt 3 sites without damaging SSR, SEO, or first meaningful content.

Always:
- Scan the site before editing.
- Reply to the user in Chinese when using this skill, while keeping code, commands, metric names, URLs, and file paths in their original language.
- Identify route templates and classify each route as marketing, blog, or tool.
- Build a Lighthouse issue tree before proposing changes.
- Prioritize the LCP element and its request chain.
- Inspect conditional marketing/SEO blocks and their child components, including content hidden with `v-show="!userStore.userName"`.
- Choose the smallest code change that addresses the measured bottleneck.
- Explain affected files, routes, user-visible behavior, and SEO/SSR risk.
- Implement safe page/component optimizations directly when evidence supports them: migrate current-route CSS toward inline Tailwind utilities, replace JavaScript layout/style calculations with CSS when behavior is unchanged, and add first-viewport image preloads through `useHead`.
- When Lighthouse or DevTools evidence shows oversized image/rendered-size problems, prefer the existing local `imgzip` CLI for resizing, format conversion, and target-size compression before creating new tooling.
- When Lighthouse or PageSpeed JSON contains image delivery, responsive image, modern format, optimized image, wasted image bytes, or rendered-size mismatch evidence, create an Image Sizing Evidence Table before editing elements, CSS, or assets. Read `references/image-sizing-evidence.md`.
- For image replacement tasks, default to reporting unsuitable images in `Minimal changes` for the user to replace manually. Do not generate replacement images or update image references unless the user explicitly asks for AI-assisted replacement.
- When Lighthouse or PageSpeed JSON contains DOM size, DOM depth, excessive DOM nodes, or too many children evidence, create a DOM Structure Evidence Table before editing templates or components. Read `references/dom-structure-evidence.md`.
- When Lighthouse or PageSpeed JSON contains network dependency tree, critical request chains, LCP discovery, or late-discovered first-viewport resources, create a Network Dependency Evidence Table before changing preload, script loading, route CSS, or resource hints. Read `references/network-dependency-evidence.md`.
- When Lighthouse or PageSpeed JSON contains render-blocking requests, blocking CSS/scripts, or first paint blocking resource evidence, create a Render Blocking Evidence Table before changing CSS imports, script loading, Nuxt config, plugins, or resource hints. Read `references/render-blocking-evidence.md`.
- When Lighthouse or PageSpeed JSON contains JS execution, hydration, TBT, long tasks, unused JavaScript, duplicated JavaScript, legacy JavaScript, bootup time, main-thread work, script treemap, or third-party JavaScript evidence, create a JS/Hydration Evidence Table before changing components, plugins, script loading, chunks, or third-party integrations. Read `references/js-hydration-evidence.md`.
- Check reflow and layout stability when evidence or touched code suggests it: CLS/layout shifts, missing media dimensions, async banners/content, forced reflow, layout thrashing, layout reads followed by style/class writes, and animations using layout-affecting properties.
- Keep diagnostics coverage complete but analysis depth conditional: first inventory every failed audit, opportunity, diagnostic, and insight present in the Lighthouse JSON, then only deeply analyze or edit items that are failing, have meaningful savings, and are evidence-backed, SSR-safe, low-risk, and actionable in the current codebase.
- Stop the current optimization pass when the Lighthouse JSON has no remaining actionable, evidence-backed, SSR-safe, low-risk, current-code optimization items with meaningful expected benefit. Do not keep editing only to silence generic diagnostics.
- Prefer batched validation for multi-page optimization work. After each page-level task, record pending validation routes and affected shared templates instead of automatically running a full production build.
- For batch or multi-page work, keep the chat output to summary tables and decisions. Put full per-route evidence tables in the handoff record or a user-approved markdown file when the evidence would be too long for a readable response.
- For multi-page, batched, parallel, or deferred-validation work, create or update a handoff record under `D:\wapu\audio_diff\docs\performance\lighthouse-handoffs` before ending the conversation. Read `references/handoff-records.md` before writing the record.
- Preserve or improve accessibility when replacing UI components, images, forms, upload controls, progress UI, icon buttons, color classes, or motion. Read `references/accessibility-guardrails.md` when these areas are touched.
- Check font loading, third-party scripts, CLS stability, and resource hint hygiene when they appear in Lighthouse evidence or are touched by code changes. Read `references/lighthouse-extra-guardrails.md` for those cases.
- Before running validation commands, ask the user for confirmation and wait; do not automatically run lint, typecheck, generate, preview, Lighthouse, or browser validation.
- When validation is approved, run the repo's production-equivalent generation/preview flow with Node memory raised to 8 GB. For static Nuxt sites, prefer `npm run generate` or `yarn generate` over `npm run build`.
- For this project's packaging/build/generation flow, always set `NODE_OPTIONS=--max-old-space-size=8192` before running Nuxt build commands; the default Node heap can overflow during packaging.
- On Windows, if the current Codex or sandbox process exposes both `Path` and `PATH` while a normal external PowerShell only exposes one `Path`, treat it as a launcher/sandbox environment issue rather than a Nuxt or Lighthouse issue. Avoid global environment enumeration commands that can fail on case-duplicate keys, and run approved validation/build/Lighthouse commands through a clean child process such as `Start-Process -UseNewEnvironment` with explicit executable paths and one canonical `Path` value.

Never:
- Wrap an entire page in `ClientOnly`.
- Delete SSR content to improve scores.
- Hide LCP with skeleton screens, placeholders, or delayed rendering.
- Convert marketing/SEO content gated by `v-show="!userStore.userName"` into async mounting, client-only rendering, or delayed rendering only to lower LCP.
- Run validation commands without explicit user confirmation.
- Modify code before inspecting the relevant route, template, and evidence.
- Treat a generic Lighthouse warning as actionable without confirming it on the page.
- Recreate image compression tooling when the local `imgzip` CLI is available and satisfies the requested behavior.
- Generate replacement image assets, delete old image assets, or update image references when the user only asked for diagnosis or manual replacement guidance.
- Continue into another optimization pass after the current pass meets its exit criteria unless the user explicitly asks for the next pass.
- Attempt to repair a Codex-only `Path`/`PATH` duplicate by changing project code, deleting Registry variables, or using `setx PATH`, unless an external non-Codex shell also shows duplicate variable names.

## Project-Specific References

- When the target repository matches the Audio Cleaner / audiocleaner.ai Nuxt 3 static site shape, read `references/audio-cleaner-project-rules.md` before planning, editing, or writing validation steps.

## Workflow

1. **Site Scan**
   - Inspect the Nuxt project shape: `pages/`, `app/`, `components/`, `layouts/`, `plugins/`, `nuxt.config`, global CSS, image/public assets, package scripts, and existing Lighthouse/PageSpeed reports.
   - Enumerate likely production routes from file-based routing, content/blog data, i18n config, and route rules.
   - Read `references/site-scan-and-template-classification.md` when route discovery or classification is non-trivial.

2. **Template Classification**
   - Group routes by shared page, layout, component tree, content source, and visual structure.
   - Classify each template as:
     - `marketing`: landing, home, feature, comparison, pricing, conversion pages.
     - `blog`: index, article, category/tag, author, content pages.
     - `tool`: AI tool, upload/process workspace, editor, preview, dashboard-like interactive page.
   - Mark mixed pages by primary first-viewport intent.

3. **Lighthouse Evidence**
   - Prefer existing Lighthouse JSON, PageSpeed output, or trace artifacts when provided.
   - Otherwise run the repo's established production-equivalent path with `NODE_OPTIONS=--max-old-space-size=8192`, then collect Lighthouse for representative routes. For static Nuxt deployments, use `npm run generate` or `yarn generate` and serve/preview the generated output; use `build` only for SSR/Nitro server deployments.
   - Record metrics, failing audits, LCP element, CLS source, layout shifts, forced reflow/layout thrashing evidence, TBT/long tasks, render-blocking resources, unused JS/CSS, image/network chains, and third-party scripts.
   - For oversized image issues, inspect both legacy and current Lighthouse image evidence when present: `audits["uses-responsive-images"]` and `audits["image-delivery-insight"]`. Extract image URL, selector, original dimensions, displayed dimensions, total bytes, wasted bytes, and any `node.explanation` text that contains values such as `(277x80)` and `(111x32)`.
   - If image delivery evidence is present, read `references/image-sizing-evidence.md` and produce the Image Sizing Evidence Table before deciding whether to resize, compress, convert format, add `srcset`/`sizes`, add dimensions, preload, or defer the issue.
   - If DOM size or depth evidence is present, read `references/dom-structure-evidence.md` and produce the DOM Structure Evidence Table before deciding whether to remove wrappers, reduce repeated nodes, simplify lists, or defer the issue.
   - If network dependency evidence is present, read `references/network-dependency-evidence.md` and produce the Network Dependency Evidence Table before deciding whether to add preload/fetch priority, defer scripts, flatten CSS imports, adjust third parties, or defer the issue.
   - If render-blocking evidence is present, read `references/render-blocking-evidence.md` and produce the Render Blocking Evidence Table before deciding whether to reduce CSS, defer scripts, change plugins/config, or keep the resource as first-viewport critical.
   - If JS or hydration evidence is present, read `references/js-hydration-evidence.md` and produce the JS/Hydration Evidence Table before deciding whether to defer scripts, adjust plugins, split chunks, reduce hydration scope, remove imports, or defer the issue.
   - When reports or code suggest reflow issues, inspect images, ads, banners, async content, user-state swaps, `getBoundingClientRect`, `offsetHeight`, `offsetWidth`, `scrollHeight`, `clientWidth`, and JavaScript patterns that read layout before writing styles or classes.
   - Read `references/lighthouse-issue-tree.md` before writing the issue tree.
   - Read `references/lighthouse-extra-guardrails.md` when fonts, third-party scripts, CLS, preload, preconnect, prefetch, or dns-prefetch appear in the evidence or proposed changes.

4. **Diagnostics Coverage Inventory**
   - Build a lightweight inventory from every provided Lighthouse JSON before deep diagnosis. Coverage must be complete, but depth must be conditional.
   - Include every failed audit, opportunity, diagnostic, and insight that appears in the JSON. Do not expand audits that are not present, passing, or irrelevant beyond marking them as `not present`, `passed`, or `not applicable`.
   - For each present item, record: audit/insight id, route, device/form factor, score or status, metric savings when present, resource URL, selector or node when present, likely owning file/component when discoverable, and action status.
   - Use these action statuses: `fixed`, `actionable`, `deferred`, `blocked`, `not applicable`, `not present`, `passed`, `unsafe`, or `not meaningful`.
   - Deeply analyze or edit only items that are present in the current JSON, failing or have meaningful savings, evidence-backed, SSR-safe, low-risk, and likely to improve the current target route or shared template.
   - Include common PageSpeed/Lighthouse item families when present: image delivery, render-blocking requests, network dependency tree or critical request chains, LCP discovery/breakdown, CLS culprits, forced reflow, DOM size, JS execution/hydration/TBT/long tasks, unused or duplicated JavaScript/CSS, font display, third parties, cache lifetimes, document latency/server response, text compression, modern HTTP, HTTPS, and viewport.
   - Treat PageSpeed field data or CrUX metrics as prioritization evidence, not direct proof of a specific local file issue unless supported by Lighthouse lab data, trace details, DOM evidence, or code inspection.

5. **LCP-First Diagnosis**
   - Identify the LCP node, asset URL, component owner, load priority, dimensions, format, and whether it is SSR-rendered.
   - Trace why it is late: server response, CSS blocking, JS hydration, image discovery, image transfer, font swap, client-only rendering, lazy loading, or third-party contention.
   - Do not optimize secondary audits until the LCP path is understood.

6. **Image Delivery And Local Compression**
   - Prefer project image manifests when they exist, such as `image-compress.json`, `assets.image.json`, or `config/image-compress.json`. Treat manifest `width`, `height`, `format`, `quality`, and `maxSize` values as the source of truth unless Lighthouse evidence proves they are stale.
   - Use Lighthouse displayed dimensions as candidate render dimensions. For high-DPI clarity, compute target raster dimensions as `ceil(displayedWidth * devicePixelRatio)` and `ceil(displayedHeight * devicePixelRatio)`, while avoiding enlargement beyond the source asset unless explicitly requested.
   - If Lighthouse JSON lacks structured displayed dimensions, collect them from the DOM with `getBoundingClientRect()` for the relevant image selector and combine them with `window.devicePixelRatio`.
   - Save generated assets under the current project's `public/` directory, preserving the public URL path where practical. Do not write optimized assets outside `public/` unless the user explicitly asks.
   - Check `imgzip` availability with `imgzip --help`. If it is unavailable, try the known local fallback: `node C:\Users\zcy\Documents\Codex\2026-06-09\npm\outputs\local-image-compress\bin\imgzip.js --help`.
   - Use this command pattern: `imgzip <input> -o <public-output> --width <targetWidth> --height <targetHeight> --format <format> --quality <quality> --max-size <maxSize> --overwrite`.
   - Omit `--height` when preserving aspect ratio is safer. Avoid converting transparent logos/icons to jpg unless the manifest explicitly requests jpg; prefer `webp` for general images and keep `png` when lossless transparency is required.
   - After compression, verify that the output exists, is in `public/`, matches the intended format, does not exceed the target dimensions, and is near or below `maxSize` when provided.

7. **Minimal Change Plan**
   - Propose the smallest safe patch: image priority/preload, `useHead` first-viewport image preload, SSR-preserving component split, route-level CSS reduction, deferred non-critical scripts, font strategy, media dimensions, reserved space for async content, transform/opacity animation changes, chunk boundary, hydration reduction, JavaScript-to-CSS simplification, or Tailwind/global CSS cleanup.
   - For image replacement guidance, list unsuitable images in `Minimal changes` with route, current image URL, asset path, owner file/component, original/rendered/target dimensions, current and wasted bytes, recommended replacement dimensions/format/quality, and why the user should replace it manually. Do not replace image files or references unless explicitly requested.
   - State why larger changes are unnecessary for the current evidence.
   - Read `references/minimal-fixes-and-validation.md` before editing or finalizing recommendations.

8. **Implementation And Validation**
   - Make scoped edits only after the evidence and plan are clear.
   - Convert CSS in the current page and directly involved components to Tailwind utilities on the elements as much as practical, preserving scoped CSS only when Tailwind would be less clear or unsafe.
   - Replace native JavaScript calculations with CSS/Tailwind when they are purely presentational and the result is visually/functionally equivalent.
   - Avoid layout thrashing in touched code by separating layout reads from writes, removing repeated layout reads in loops where practical, and preferring CSS, `ResizeObserver`, stable dimensions, `transform`, and `opacity` over JavaScript-driven `width`, `height`, `top`, or `left` changes.
   - Add first-screen/LCP image preload entries with `useHead` when the final URL or responsive candidate can be made exact and verifiable.
   - For one-page-per-conversation workflows, do not default to a full production build after every page. Report pending validation routes, changed shared components, and the recommended batch validation checkpoint.
   - Use route-scoped smoke checks only as optional preflight when the repo supports them; do not treat them as final Lighthouse evidence.
   - Ask the user for confirmation before running lint/typecheck/tests/generate/preview/Lighthouse. If approved, run validation with `NODE_OPTIONS=--max-old-space-size=8192`.
   - Compare before/after metrics or explain exactly why comparison could not be run.
   - Provide regression steps that cover desktop/mobile, representative route templates, SSR output, LCP asset behavior, and visual layout.

## Stage Exit Criteria

Optimization pass is complete when:

- The diagnostics coverage inventory has been created for the target Lighthouse JSON or route batch.
- Every relevant Lighthouse JSON failing audit, opportunity, diagnostic, and insight for the target route or route batch has been inspected.
- Each issue is marked as one of: fixed, not applicable, intentionally deferred with rationale, blocked by external systems, or not safe/meaningful for current code-level optimization.
- LCP, render blocking, JS/hydration/TBT/unused JS, images/fonts, third-party scripts, CLS/reflow/layout stability, caching, and resource hints have been checked when present in the evidence.
- No remaining item in the Lighthouse JSON is actionable, evidence-backed, SSR-safe, low-risk, and expected to provide meaningful benefit in the current project code.
- Remaining Lighthouse warnings are explained instead of silently ignored, especially when they require product, design, backend, CDN, analytics, ad, or third-party vendor changes.
- The response records affected files, affected routes/templates, shared-component dependents, SEO/SSR risk, pending validation routes, and whether another pass is recommended.
- For batch work, the response summarizes evidence and decisions in chat, and stores full long-form evidence in the handoff record or user-approved markdown file when needed.
- For multi-page, batched, parallel, or deferred-validation work, the handoff record under `D:\wapu\audio_diff\docs\performance\lighthouse-handoffs` has been created or updated before ending.

Validation pass is complete when:

- After Lighthouse JSON was generated or provided for the changed routes, before/after metrics were compared when baseline JSON exists.
- Improvements, regressions, unchanged metrics, and remaining risks are listed per route or shared template.
- If a second optimization pass is needed, only the smallest evidence-backed recommendations are listed unless the user explicitly approves more edits.
- If no second pass is recommended, the answer states that the Lighthouse JSON has no remaining actionable, evidence-backed, SSR-safe, low-risk code-level optimization items with meaningful expected benefit.

## Output Format

When delivering an audit or patch, include:

- `Route/template inventory`: representative URLs and classification.
- `Diagnostics inventory`: Lighthouse JSON audit/insight ids found for each route, score/status, savings when present, affected resource or selector, likely owning file/component when discoverable, and action status.
- `Image sizing evidence`: when image delivery evidence is present, include route, audit id, image URL, asset path, owner file/component, original and rendered dimensions, DPR target dimensions, current/wasted bytes, recommended action, and status.
- `DOM structure evidence`: when DOM size/depth evidence is present, include route, audit id, total nodes, maximum depth, maximum child elements, selector/node, owner file/component, suspected cause, recommended action, and status.
- `Network dependency evidence`: when dependency-chain evidence is present, include route, audit id, chain, blocking/dependent resource, type, transfer size, discovery timing, related LCP resource, owner file/component/config, recommended action, and status.
- `Render blocking evidence`: when render-blocking evidence is present, include route, audit id, resource URL, type, transfer size, blocking time or savings, owner file/component/config, first-viewport criticality, recommended action, and status.
- `JS/hydration evidence`: when JS execution or hydration evidence is present, include route, audit id, metric, script/chunk URL, size, unused/wasted bytes, blocking/main-thread cost, owner file/component/plugin/config, hydration scope, first-viewport impact, recommended action, and status.
- `Lighthouse issue tree`: root causes grouped by LCP, render blocking, JS/hydration, images/fonts, CLS/reflow, third parties, and caching.
- `LCP priority`: element, owner component, request chain, current bottleneck, proposed fix.
- `Minimal changes`: files and rationale.
- `Impact range`: routes/templates affected, SEO/SSR implications, visual or interaction changes.
- `Accessibility impact`: when UI semantics, controls, images, focus, contrast, or motion are touched.
- `Font strategy`: when font loading or text rendering affects FCP, LCP, CLS, or render blocking.
- `Third-party script strategy`: when external scripts affect TBT, LCP, or route behavior.
- `CLS stability`: when layout shifts, dimensions, banners, media, or user-state changes are relevant.
- `Layout/reflow stability`: when forced reflow, layout thrashing, layout reads/writes, async content insertion, or layout-affecting animations are relevant.
- `Resource hint hygiene`: when preload, preconnect, prefetch, or dns-prefetch is added, kept, avoided, or removed.
- `Pending validation routes`: current page, shared-component dependents, and representative templates to include in the next batch validation.
- `Batch summary`: for multi-page work, include a concise route-by-route summary, shared root causes, modified files, deferred/blocked items, and where the full evidence is recorded.
- `Stage exit status`: whether the current optimization or validation pass is complete, what Lighthouse JSON items remain, and why remaining items are fixed, deferred, not applicable, blocked, unsafe, or not meaningful.
- `Validation`: commands run, results, remaining risk, and concrete regression steps.

Keep recommendations evidence-based. If a metric is inferred from code rather than measured, label it as an inference.
