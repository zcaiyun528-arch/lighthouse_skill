# Audio Cleaner Project Rules

Use these rules only when the target repository matches the Audio Cleaner / audiocleaner.ai Nuxt 3 static site shape, including `yarn generate`, `@element-plus/nuxt`, shared audio tool components, i18n routes, and global CSS in `nuxt.config.ts`.

## Validation

- Use `yarn generate` as the production-equivalent build step. Do not use `npm run build` as the Lighthouse validation baseline for this static Nuxt project.
- Ask the user for confirmation before any validation command.
- When approved in PowerShell, raise Node memory before generation:
  ```powershell
  $env:NODE_OPTIONS="--max-old-space-size=8192"
  yarn generate
  yarn preview
  ```
- Do not treat Nuxt dev server Lighthouse output as final evidence for CSS blocking. Dev-only requests such as `?vue&type=style` and `theme-chalk/*.css` can mislead; confirm persistent blockers with `generate` plus `preview`.

## Validation Batching

- Optimize one route per conversation when requested, but do not run a full `yarn generate` after every page by default.
- After each page-level optimization, output `Pending validation routes` with the current route, affected shared-component routes, and representative templates.
- Accumulate pending routes across page tasks and recommend one batch validation checkpoint after several pages or after shared components are changed.
- Use one full confirmation-gated batch run for the final production-equivalent check:
  ```powershell
  $env:NODE_OPTIONS="--max-old-space-size=8192"
  yarn generate
  yarn preview
  ```
- Run Lighthouse only against the pending representative routes after the batch preview is available.
- If the repo supports route-scoped `nuxi generate /route --verbose`, treat it only as an optional smoke check for generation errors. Do not use route-scoped generation as the final performance or render-blocking CSS baseline.
- When shared components such as `AiCover`, `voicePackage`, `VoiceChanger`, `AudioEnhance`, `AudioSeparation`, `audioTran`, or `audioToVideo` are changed, include at least one representative route for each affected component family in the next batch validation.

## First View And Element Plus

- Treat first-viewport Element Plus usage as a dedicated audit path.
- If `el-upload`, `el-progress`, `el-input`, or `el-button` appear in the initial viewport or LCP request chain, inspect whether they pull `theme-chalk` CSS.
- Prefer native elements plus Tailwind for upload boxes, simple progress UI, and button-like controls when behavior is equivalent.
- Keep Element Plus for modals, login, payment, account, or non-first-viewport interactions when replacing it would expand risk beyond the measured bottleneck.

## Shared Components

- Before editing shared components, list the affected routes/templates.
- Pay special attention to `AiCover`, `voicePackage`, `VoiceChanger`, `AudioEnhance`, `AudioSeparation`, `audioTran`, `audioToVideo`, and other audio workflow components reused across tool routes.

## CSS And Tailwind

- Treat global CSS declared in `nuxt.config.ts` as render-blocking candidates.
- Do not add new route-specific styles to global CSS.
- Move current page and directly involved component styles to inline Tailwind utilities when practical.
- Keep CSS only for complex animations, pseudo-elements, deep selectors, or media-query logic that would become less clear or unsafe in Tailwind.

## LCP Images

- Define an explicit LCP image strategy for every optimized route.
- Do not lazy-load the LCP image.
- Add `useHead` image preload only when the exact URL or responsive candidate is known and verifiable.
- Do not duplicate existing global preloads such as `/img/brand.webp`.

## SEO Blocks

- Keep investigating child components under `v-show="!userStore.userName"` marketing/SEO blocks.
- Optimize their images, CSS, and component internals.
- Do not convert those blocks to async mounting, `ClientOnly`, delayed rendering, or SSR removal just to improve scores.

## Heavy Runtime Libraries

- Isolate heavy runtime libraries from pure marketing first view.
- Libraries such as `@ffmpeg/*`, `wavesurfer.js`, `recorder-core`, `video.js`, cloud-drive SDKs, and upload processing logic should load after a user action or editor state when possible.
- Do not delay SSR marketing/SEO content while isolating heavy runtime code.

## JavaScript-To-CSS Review

- Scan browser-only layout code before editing: `window`, `document`, `clientWidth`, `offsetWidth`, `getBoundingClientRect`, `:style`, and inline `style`.
- Replace purely presentational calculations with CSS/Tailwind when visual behavior is unchanged.
- Do not force this on waveform, canvas, player, or real measurement code.

## Project-Specific Output

When applying these rules, include these extra fields in the audit or patch report:

- `Shared component impact`: reused components and the other routes likely affected by edits.
- `Element Plus critical path`: first-viewport Element Plus components, imported `theme-chalk` CSS, and whether they remain necessary.
- `Global CSS impact`: render-blocking global CSS involved and any route/component CSS moved to Tailwind.
- `LCP preload decision`: exact asset, preload/eager/lazy choice, and reason for adding or not adding `useHead`.
- `Generate validation plan`: confirmation-gated `yarn generate` / `yarn preview` steps with 8 GB Node memory.
- `Pending validation routes`: current route, shared-component dependents, and recommended batch checkpoint.
