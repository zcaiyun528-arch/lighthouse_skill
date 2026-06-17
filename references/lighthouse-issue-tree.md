# Lighthouse Issue Tree

Use this reference to turn Lighthouse/PageSpeed output into a root-cause tree instead of a flat warning list.

## Required Shape

Write the issue tree from user impact to implementation cause:

```text
Lighthouse issue tree
├─ LCP delay on /route
│  ├─ Element: <img ...> in components/Hero.vue
│  ├─ Discovery: image discovered after CSS/JS/head step
│  ├─ Transfer: 420 KB AVIF from remote image CDN
│  └─ Owner: HomeHero media block
├─ Render blocking
│  ├─ Global CSS imported by app.vue
│  └─ Font stylesheet blocks first paint
└─ JS/hydration
   ├─ Tool widget hydrates above fold
   └─ Analytics plugin runs before idle
```

Keep every branch tied to evidence: a Lighthouse audit, trace timing, DOM owner, request waterfall, or source file.

## Priority Order

1. LCP element and request chain.
2. Server response and document delivery.
3. Render-blocking CSS/fonts.
4. Image discovery, priority, size, dimensions, and format.
5. JavaScript execution, hydration, and long tasks.
6. CLS sources in first viewport.
7. Third-party scripts and embeds.
8. Caching/compression and secondary opportunities.

Do not chase lower-priority branches until LCP is explained.

## LCP Diagnosis Questions

- What exact node is LCP: text block, image, poster, video, background image, or canvas?
- Is it present in SSR HTML?
- Is it hidden, delayed, lazy-loaded, client-rendered, or dependent on async data?
- Is the browser discovering the resource from HTML, CSS, JS, or runtime hydration?
- Does the resource have priority hints or a preload that matches the final URL?
- Is the first-screen image represented in `useHead` with an exact preload, `imagesrcset`, or `imagesizes` when applicable?
- Are intrinsic width/height or aspect-ratio stable?
- Is the image oversized for the rendered slot?
- Is the font needed for the LCP text blocking render?
- Is global CSS or third-party script delaying first paint?

## Nuxt-Specific Clues

- `ClientOnly` around above-the-fold content usually removes SSR HTML and can delay LCP.
- `v-if` gated by `mounted`, `process.client`, or composables that only resolve client-side can defer content.
- Marketing/SEO content hidden with `v-show="!userStore.userName"` still exists in the DOM and can contribute child components, images, CSS, and hydration work; inspect its full child tree before deciding whether it affects LCP or TBT.
- `useAsyncData`/`useFetch` without caching, static generation, or server availability can slow document response.
- `useHead` image preloads must match the exact responsive image URL actually used by the LCP element.
- `NuxtImg` must not lazy-load the LCP image; use the project's established priority/preload pattern.
- Route/component CSS can delay first paint when large scoped blocks duplicate Tailwind-capable styles; inspect current-page components for CSS that can become inline Tailwind utilities.
- JavaScript used only for presentational calculations, such as responsive sizes, aspect ratios, clamps, sticky offsets, equal heights, visibility, or hover/active styling, should be considered a CSS/Tailwind candidate before adding more JS.
- Plugins with `mode: 'client'`, analytics, recorders, editors, waveform libraries, and media processors can inflate TBT when loaded above fold.
- Large global Tailwind/CSS imports can block all route templates even when only one page needs them.

## Classification By Page Type

Marketing:
- Typical LCP: hero headline, hero image, product screenshot, pricing hero, or logo/trust strip.
- Common root causes: oversized hero media, font blocking, global CSS, animated hero libraries, early analytics.

Blog:
- Typical LCP: article title, cover image, author row, or prose first paragraph.
- Common root causes: remote cover image, content renderer bundle, syntax highlighter, table-of-contents hydration, font loading.

Tool:
- Typical LCP: upload/workspace panel, hero copy, preview media, or editor shell.
- Common root causes: entire tool client-only, eager imports of heavy processing libraries, waveform/canvas initialization, auth/quota widgets, recorder/editor hydration, and hidden marketing/SEO sections whose child components still load work for anonymous-user states.

## Evidence Labels

Use labels in reports:
- `measured`: directly from Lighthouse/PageSpeed/trace/run output.
- `observed`: from local browser inspection or source inspection.
- `inferred`: likely based on code structure but not yet measured.
- `unverified`: plausible but requires a follow-up run.
