# Image Sizing Evidence

Use this reference when Lighthouse or PageSpeed evidence mentions image delivery, oversized images, responsive images, modern image formats, wasted image bytes, or rendered-size mismatches.

## Why This Exists

Image sizing issues are weaker than element-only issues unless the evidence chain is complete. Do not jump straight to CSS or component edits when Lighthouse reports image delivery problems. First connect:

- route and device/form factor
- Lighthouse audit or insight id
- image URL
- public or source asset path
- owning page or component
- original image dimensions
- rendered dimensions
- device pixel ratio
- target raster dimensions
- current bytes and wasted bytes
- current markup, `srcset`, `sizes`, `width`, `height`, loading, and fetch priority

## Required Evidence Table

When any image delivery or responsive image item is present, create an Image Sizing Evidence Table before changing code or assets.

Include columns for:

- `route`
- `audit/insight id`
- `image URL`
- `asset path`
- `owner file/component`
- `selector/node`
- `original dimensions`
- `rendered dimensions`
- `devicePixelRatio`
- `target dimensions`
- `current bytes`
- `wasted bytes`
- `current markup`
- `recommended action`
- `status`

Use these statuses:

- `fixed`
- `actionable`
- `needs DOM measurement`
- `needs asset lookup`
- `deferred`
- `blocked`
- `not applicable`
- `unsafe`
- `not meaningful`

## Evidence Sources

Prefer structured Lighthouse details when available:

- `audits["image-delivery-insight"]`
- `audits["uses-responsive-images"]`
- `audits["modern-image-formats"]`
- `audits["uses-optimized-images"]`
- LCP image details from `audits["largest-contentful-paint"]`, `audits["lcp-discovery-insight"]`, or `audits["lcp-breakdown-insight"]`

Extract:

- `url`
- `selector`
- `node.snippet`
- `node.explanation`
- original width/height when present
- rendered/displayed width/height when present
- `totalBytes`
- `wastedBytes`
- metric savings

If Lighthouse lacks rendered dimensions, ask for confirmation before running browser or preview validation, then collect mobile dimensions from the DOM with `getBoundingClientRect()` and combine them with `window.devicePixelRatio`.

## Target Dimensions

Use rendered dimensions as the base. Compute target raster dimensions as:

- `ceil(renderedWidth * devicePixelRatio)`
- `ceil(renderedHeight * devicePixelRatio)`

Do not upscale beyond the source image unless the user explicitly asks. Preserve aspect ratio when exact height is uncertain.

## Action Selection

Choose the smallest safe fix supported by the table:

- By default, report unsuitable images for manual user replacement in `Minimal changes`; do not generate replacement images or update references unless the user explicitly asks for AI-assisted replacement.
- Resize or compress the asset with the existing local `imgzip` CLI.
- Convert to `webp` for general images when safe.
- Keep `png` for transparent logos/icons unless the manifest explicitly says otherwise.
- Add or correct `width` and `height` attributes when layout stability needs them.
- Add `srcset` and `sizes` when the same image is reused at materially different viewport sizes.
- Add `useHead` preload or `fetchpriority="high"` only for verified first-viewport/LCP images.
- Avoid changing visual layout only to satisfy image delivery.

When reporting manual replacement guidance, include:

- current image URL
- asset path
- owner file/component
- original dimensions
- rendered dimensions
- device pixel ratio target dimensions
- current bytes and wasted bytes
- recommended replacement dimensions, format, quality, and max size when inferable
- whether `width`, `height`, `srcset`, `sizes`, preload, or `fetchpriority` should be updated after the user replaces the asset

## When To Stop

Mark the image item as not currently actionable when:

- the JSON lacks enough image evidence and DOM measurement was not approved
- the image is third-party controlled
- the asset path cannot be resolved safely
- the apparent waste is tiny or below meaningful threshold
- the image is already constrained by a project manifest that is current
- changing format or dimensions risks brand, transparency, or visual quality

When stopping, explain which evidence is missing or why the remaining item is deferred, blocked, unsafe, or not meaningful.
