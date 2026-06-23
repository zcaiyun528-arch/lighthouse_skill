# Audit ID Map

Use this reference when translating Lighthouse audit ids into likely code actions. Treat these as starting points; confirm against the LHR evidence before recommending changes.

## Performance

| Audit id | Common meaning | Evidence to extract | Common actions |
| --- | --- | --- | --- |
| `largest-contentful-paint` | LCP metric is slow | Numeric value, page URL | Diagnose LCP element, server response, render blocking, image discovery, font delay, or JS contention |
| `largest-contentful-paint-element` | LCP element details | Selector, snippet, image URL | Prioritize image, preload exact resource, avoid lazy loading LCP image, reduce render delay |
| `lcp-lazy-loaded` | LCP image is lazy loaded | Node selector, URL | Remove lazy loading from first-viewport LCP image |
| `render-blocking-resources` | CSS or scripts block first paint | Resource URL, wasted ms | Inline critical CSS, reduce CSS, defer non-critical scripts, split route CSS |
| `unused-javascript` | JS bytes unused during load | URL, wasted bytes, affected ownership boundary | Reduce unused bytes while preserving behavior and cost boundaries. Do not remove, bypass, or eagerly execute an existing boundary merely to reduce unused bytes; prefer preserving the boundary and reducing work behind it |
| `unused-css-rules` | CSS bytes unused during load | URL, wasted bytes | Remove dead CSS, route-scope CSS, avoid loading full UI libraries globally |
| `total-blocking-time` | Main thread blocked | Numeric value, long-task source, affected ownership boundary | Reduce blocking work while preserving behavior and cost boundaries. Do not move work earlier or collapse timing/frequency boundaries unless evidence proves the boundary causes the issue and full retest shows no regression |
| `mainthread-work-breakdown` | Main-thread categories are expensive | Category timing | Reduce script parse/eval, rendering work, style/layout work |
| `bootup-time` | JS parse/eval is expensive | Script URL, timing, affected ownership boundary | Split or reduce startup work while preserving behavior and cost boundaries. Do not replace a bounded initialization path with eager startup execution merely to simplify code |
| `dom-size` | DOM has too many nodes, too much nesting, or too many children under one parent | Total DOM Elements, Maximum DOM Depth, Maximum Child Elements, selector/snippet for each reported sub-item | Split the finding into the three DOM sub-items. Reduce wrapper layers for depth, virtualize or paginate large repeated sections for total nodes, and break up oversized child groups. Mark isolated framework/UI-library nesting as `not meaningful` when it is not on the first-viewport, repeated, or performance-critical path |
| `uses-responsive-images` | Images larger than displayed size | Image URL, displayed size, wasted bytes | Resize assets, add `srcset` and `sizes`, serve appropriate DPR candidates |
| `uses-optimized-images` | Images can be compressed better | Image URL, wasted bytes | Compress images, use modern formats where safe |
| `modern-image-formats` | Legacy formats waste bytes | Image URL, wasted bytes | Use WebP/AVIF with fallback where needed |
| `properly-size-images` | Oversized raster images | Image URL, rendered dimensions | Resize and use responsive images |
| `efficient-animated-content` | GIF/video inefficient | URL, wasted bytes | Replace GIF with video or optimized animation format |
| `font-display` | Text hidden during webfont load | Font URL | Add `font-display: swap` or equivalent |
| `uses-rel-preconnect` | Origin connection is late | Origin URL | Add preconnect only for critical third-party origins |
| `uses-text-compression` | Text resources not compressed | URL, transfer size | Enable gzip/brotli on server/CDN |
| `uses-long-cache-ttl` | Static cache lifetimes short | URL, cache TTL | Configure immutable hashed assets and long cache headers |
| `server-response-time` | Initial document response slow | TTFB value | Optimize server, SSR, CDN, caching, data fetching |

## Accessibility

| Audit id | Common meaning | Evidence to extract | Common actions |
| --- | --- | --- | --- |
| `color-contrast` | Text contrast is insufficient | Selector, foreground/background, business color ownership | Do not modify fixed business/brand colors by default. Mark `deferred` or `not meaningful due to fixed business color system` unless the user explicitly allows color changes |
| `image-alt` | Image lacks alt text | Selector, snippet | Add meaningful `alt`; use empty `alt` for decorative images |
| `button-name` | Button lacks accessible name | Selector, current naming source, semantic boundary | Add or repair the accessible name while preserving the existing semantic boundary. Do not replace dynamic, contextual, localized, or state-derived meaning with a simpler static label unless source review proves the meaning is genuinely static |
| `link-name` | Link lacks accessible name | Selector, current naming source, semantic boundary | Add or repair readable link meaning while preserving the existing semantic boundary |
| `label` | Form control lacks label | Selector, current naming source, semantic boundary | Add or repair the form-control label while preserving the existing semantic boundary |
| `heading-order` | Heading hierarchy skips levels | Selector | Adjust heading levels without changing visual style unnecessarily |
| `html-has-lang` | Missing document language | Document | Add `lang` to the HTML root |
| `aria-*` | Invalid ARIA usage | Selector, attribute | Prefer native semantics or valid ARIA relationships |

## Best Practices

| Audit id | Common meaning | Evidence to extract | Common actions |
| --- | --- | --- | --- |
| `errors-in-console` | Runtime errors occurred | Message, source | Fix thrown errors and failed resource loads |
| `is-on-https` | Page or resources not HTTPS | URL | Use HTTPS in deployed environments; local HTTP may be acceptable |
| `uses-http2` | HTTP/2 not used | URL | Configure server/CDN; often not actionable in local-only runs |
| `csp-xss` | CSP missing or unsafe | Header details | Add or tighten Content Security Policy |
| `geolocation-on-start` | Permission requested on load | API usage | Request permission only after user intent |
| `notification-on-start` | Notification requested on load | API usage | Request permission only after user intent |
| `deprecations` | Deprecated browser API | Source | Replace deprecated API usage |

## SEO

| Audit id | Common meaning | Evidence to extract | Common actions |
| --- | --- | --- | --- |
| `document-title` | Missing or weak title | Document | Add route-specific title |
| `meta-description` | Missing description | Document | Add route-specific meta description |
| `http-status-code` | Page status invalid | Status code | Fix route/server response |
| `crawlable-anchors` | Links are not crawlable | Selector | Use real anchor `href` for navigation links |
| `robots-txt` | Robots file invalid | URL/error | Fix robots.txt syntax |
| `canonical` | Canonical link invalid | Link URL | Add or correct canonical URL |
