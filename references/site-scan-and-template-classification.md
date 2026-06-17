# Site Scan And Template Classification

Use this reference when route coverage, shared templates, or page type classification is unclear.

## Scan Checklist

- Read project metadata: `package.json`, `nuxt.config.*`, `app.config.*`, `.nuxtrc`, `nitro.config.*`, Tailwind/PostCSS config, image module config, and deployment adapters.
- Inspect route sources: `pages/`, `app/`, `server/routes`, `server/api`, `content/`, `data/`, CMS clients, i18n route maps, sitemap generation, and `routeRules`.
- Inspect page shells: `layouts/`, `app.vue`, global middleware, plugins, analytics scripts, consent scripts, and SEO/head helpers.
- Inspect first-viewport components: hero, navigation, pricing tables, upload/tool panels, blog article header, media blocks, and above-the-fold widgets.
- Inspect asset strategy: `public/`, `assets/`, local images, remote image domains, `NuxtImg`/`NuxtPicture`, fonts, videos, and large CSS imports.
- Look for existing performance artifacts: `lighthouse*.json`, `.lighthouseci/`, PageSpeed exports, WebPageTest traces, screenshots, and CI comments.

## Route Inventory

Create a compact route table with:

| Route | Source | Template | Type | Why representative |
| --- | --- | --- | --- | --- |
| `/` | `pages/index.vue` | Home landing | marketing | Hero and global shell |

Choose representative routes rather than every dynamic URL:
- One home/landing route.
- One pricing or conversion route when present.
- One blog index and one article route.
- One AI/tool route with the heaviest first-viewport interaction.
- One localized route per distinct locale shell only when i18n changes layout/content loading.

## Classification Heuristics

Classify by first-viewport intent:

- `marketing`: persuades, explains, captures signup/download/demo intent. Common owners: hero, trust badges, feature sections, pricing, FAQ, testimonials.
- `blog`: content reading and discovery. Common owners: article header, prose renderer, table of contents, related posts, tag/category pages.
- `tool`: user performs work on the page. Common owners: upload zones, recorder/editor, AI controls, processing state, preview/download panel, account/API quota controls.

For mixed pages:
- A route with a marketing hero and embedded tool preview is `marketing` unless the usable tool dominates the first viewport.
- A tool page with explanatory SEO copy below the workspace is `tool`.
- A blog article promoting a tool remains `blog` unless the article template is replaced by an interactive workspace.

## Template Grouping Signals

Treat pages as the same template when they share most of:
- Same page component or dynamic route component.
- Same layout and global head/scripts.
- Same above-the-fold component owners.
- Same content source and renderer.
- Same LCP element type and request path.
- Same CSS/JS chunk profile.

Separate templates when:
- One route is SSR content and another is client-only or heavily interactive.
- The hero media type differs materially: image vs video vs canvas vs text.
- The page uses different third-party embeds or analytics.
- Dynamic content changes the first-viewport payload substantially.

## Evidence To Capture Before Editing

- Exact route URL and viewport/device profile.
- Production vs dev mode.
- Lighthouse category scores and Core Web Vitals diagnostics.
- Screenshot or node selector for LCP.
- Main failing audits and estimated savings.
- Files/components likely owning the first viewport.
- Any CDN, image service, or deployment limitation that affects the fix.
