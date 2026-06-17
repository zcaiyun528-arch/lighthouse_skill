# Lighthouse Extra Guardrails

Use these guardrails when a route has Lighthouse regressions or code changes that touch fonts, third-party scripts, layout stability, or resource hints.

## Fonts

- Inspect font loading when FCP, LCP, CLS, or render-blocking warnings mention fonts or text rendering.
- Check `font-display`, font preload, unused font families, unused weights/styles, and whether a route loads more font files than the first view needs.
- Preload only critical first-view fonts whose URL, type, and cross-origin behavior are known.
- Avoid adding font preloads for decorative or below-the-fold text.
- When changing font strategy, watch for CLS from late font swaps and visual differences in headings, buttons, and nav text.

## Third-Party Scripts

- Classify each third-party script as first-view required, user-interaction required, conversion/payment required, analytics, support/chat, or decorative.
- Defer analytics, support/chat, sharing, heatmap, affiliate, and marketing pixels until after first interaction, consent, route idle time, or a measured safe point when product requirements allow it.
- Keep payment, authentication, security, and conversion-critical scripts only where they are needed.
- Do not remove business-critical tracking or payment scripts without stating product impact and getting approval.
- Report TBT and long-task risk from third-party scripts separately from app JS.

## CLS And Stable Dimensions

- Check CLS sources even when the main request is LCP or TBT.
- Reserve stable dimensions for first-view images, video, embeds, banners, announcements, nav bars, dropdown trigger areas, tool panels, upload boxes, and ad/promo slots.
- Ensure responsive images and media declare width/height, aspect ratio, or stable CSS constraints.
- Avoid layout shifts from late font loading, login/user-state changes, cookie banners, top banners, sticky headers, modals, and client-only widgets.
- Do not hide or remove SSR content to reduce CLS; stabilize its dimensions instead.

## Preload And Preconnect Hygiene

- Every added `preload`, `prefetch`, `preconnect`, or `dns-prefetch` must have a current route-level reason.
- Do not add broad or speculative preloads for assets not used in the first view.
- Avoid duplicate preloads for assets already declared globally or injected by the framework.
- Remove or avoid stale `preconnect` hints for origins not used on the measured route.
- For image preloads, use exact URLs or verified responsive candidates and align with the rendered element's `src`, `srcset`, type, and priority.
- For script/style preloads, confirm they do not compete with the LCP image, critical CSS, or first-view font.

## Output

When these guardrails apply, include:

- `Font strategy`: critical fonts, preload/display decisions, unused weights, and CLS risk.
- `Third-party script strategy`: scripts on the route, loading timing, TBT risk, and product impact.
- `CLS stability`: known or inferred shift sources and the dimensions/reservations used to stabilize them.
- `Resource hint hygiene`: added, kept, avoided, or removed preload/preconnect hints and why.
