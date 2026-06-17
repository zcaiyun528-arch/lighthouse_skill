# Minimal Fixes And Validation

Use this reference before editing Nuxt code or finalizing recommendations.

## Minimal Fix Menu

Choose the smallest fix that addresses the proven bottleneck.

### LCP Image

- Render the LCP image in SSR HTML.
- Remove lazy loading from the LCP image.
- Add an exact preload or project-standard priority flag only when the final URL is stable.
- Add first-screen/LCP image preloads through `useHead` when the exact asset URL or responsive candidate can be verified against the rendered request.
- For responsive images, include matching preload metadata such as `imagesrcset` and `imagesizes` when the project/browser path requires it; the preload must match the actual image request.
- Use `NuxtImg`/`NuxtPicture` with explicit `width`, `height`, `sizes`, and format options that match the rendered slot.
- Compress or resize source assets when transfer size is the measured bottleneck.
- Avoid background images for LCP when an SSR `<img>` can represent the content.

### LCP Text

- Keep the LCP text SSR-rendered.
- Avoid gating it behind `mounted`, `process.client`, `ClientOnly`, or async client state.
- Use font-display strategy already accepted by the project.
- Preload only critical fonts used by first-viewport text.
- Reduce blocking CSS that affects the first paint.

### Tool Pages

- Keep the first-viewport shell SSR-rendered: heading, upload/drop zone, primary controls, empty state, and SEO copy as appropriate.
- Inspect marketing/SEO sections gated by `v-show="!userStore.userName"` and their child components, because hidden anonymous-user content can still load images, CSS, and hydration work.
- Dynamically import heavy browser-only libraries after interaction or idle time.
- Isolate client-only subcomponents to the smallest necessary widget.
- Delay recorders, audio processors, waveform renderers, model demos, Monaco/editor bundles, and charting libraries until needed.
- Keep accessibility labels and no-JS fallback content where the page depends on SSR for SEO.

### Render Blocking CSS

- For the current page and directly involved components, convert local CSS to Tailwind utilities directly on elements as much as practical.
- Move route-specific heavy styles into the owning page/component.
- Remove unused global imports after checking all templates that depend on them.
- Prefer existing Tailwind/content extraction configuration over broad safelists.
- Keep scoped CSS only for genuinely hard-to-express selectors, third-party overrides, complex keyframes, or cases where Tailwind conversion would reduce clarity or alter behavior.
- Avoid large animation/icon/theme CSS globally when used by one route.

### JavaScript And Hydration

- Split heavy components with dynamic imports where the first viewport does not require immediate interactivity.
- Use idle/visible/interaction-based loading when the project already has a pattern for it.
- Replace native JavaScript calculations with CSS/Tailwind when the calculation is purely presentational and can be expressed with `aspect-ratio`, responsive utilities, `clamp()`, `min()`, `max()`, `calc()`, grid/flex, sticky positioning, container/media queries, transitions, or CSS variables without changing behavior or styling.
- Convert static above-the-fold UI from client state to SSR props or plain markup where safe.
- Defer analytics, chat, embeds, and tracking scripts until consent/idle/after hydration as business rules allow.
- Do not remove functionality to improve TBT; delay or scope it.

### CLS

- Add stable dimensions/aspect ratios for images, videos, ad slots, embeds, and tool panels.
- Reserve space for banners, cookie prompts, sticky nav, and async widgets.
- Avoid font swaps that change first-viewport layout dramatically.

## Forbidden Fixes

- Do not wrap entire pages, layouts, or first-viewport sections in `ClientOnly`.
- Do not remove SSR-rendered content, headings, links, article text, pricing data, or tool shell content for score gains.
- Do not convert marketing/SEO content gated by `v-show="!userStore.userName"` into async mounting, `ClientOnly`, `mounted` gates, or delayed rendering only to reduce LCP.
- Do not add skeleton screens to disguise late real content as LCP.
- Do not preload many assets speculatively; preload the measured critical path.
- Do not add `useHead` preloads for guessed, unused, lazy-only, or mismatched image URLs.
- Do not replace JavaScript business logic, measurements required for functionality, audio/media processing, or user-state logic with CSS.
- Do not introduce route behavior that only works in dev mode.

## Impact Range Template

Report impact with:

```text
Impact range
- Files:
- Routes/templates:
- Metrics targeted:
- SSR/SEO:
- Visual behavior:
- Interaction behavior:
- Risk:
```

Be explicit when a shared component affects multiple templates.

## Validation Commands

Before running any validation command, ask the user for confirmation and wait for approval. This includes lint, typecheck, tests, `generate`, preview servers, Lighthouse/PageSpeed, and browser-based validation. It is fine to propose the exact command sequence first.

Prefer the repo's own scripts. For static Nuxt sites, including marketing, blog, and AI tool sites deployed from generated output, validate with `generate` first:

```powershell
$env:NODE_OPTIONS="--max-old-space-size=8192"
npm run lint
npm run typecheck
npm run generate
```

For yarn-based projects:

```powershell
$env:NODE_OPTIONS="--max-old-space-size=8192"
yarn lint
yarn typecheck
yarn generate
```

Serve or preview the generated output with the repo's established command, static host, or Nuxt preview path, then run Lighthouse/PageSpeed against representative local URLs.

For non-PowerShell shells, prefix commands with `NODE_OPTIONS=--max-old-space-size=8192`. Use `npm run build` / `yarn build` only when the repo deploys as an SSR/Nitro server rather than static generated output. If the repo uses `pnpm`, `bun`, Lighthouse CI, or a custom generate/preview command, follow that instead.

When network access, browser tooling, or production parity is unavailable, state the limitation and validate what can be checked locally: generated output, SSR/static HTML, rendered screenshot, asset sizes, and source-level request priority.

## Regression Checklist

- Production-equivalent generate completes.
- Generated route output exists for each changed representative template.
- Generated/preview route loads without hydration mismatch warnings.
- SSR HTML contains the first-viewport heading and LCP candidate when expected.
- LCP image is not lazy-loaded and has stable dimensions.
- LCP preload, if added, matches the actual requested URL.
- First-screen image preload is present in generated head output when added through `useHead`.
- Tailwind CSS conversion preserves desktop/mobile layout and interaction states.
- JavaScript-to-CSS replacements preserve the same visual result and do not remove functional logic.
- Mobile and desktop first viewport show the intended content without overlap.
- Blog/article content remains crawlable.
- Tool page still initializes heavy interactive features after the intended trigger.
- Analytics/consent behavior still matches product requirements.
- Lighthouse rerun covers each changed representative template.

## Final Report Checklist

- Include before/after metrics when measured.
- Mark unmeasured estimates clearly.
- Explain why each edit is the minimal necessary change.
- Name all changed files and affected route templates.
- List commands run and any commands that could not run.
- Provide concrete manual regression steps for routes that share the changed template.
