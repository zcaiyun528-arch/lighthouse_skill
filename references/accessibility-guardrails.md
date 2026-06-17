# Accessibility Guardrails

Use these guardrails when performance work changes interactive UI, media, images, forms, upload controls, custom progress UI, icon buttons, motion, or Tailwind color classes.

## Component Replacement

- When replacing Element Plus or another UI library component with native elements, preserve or improve accessibility semantics.
- Keep native controls where possible: real `button`, `input`, `select`, `textarea`, `label`, `progress`, `audio`, and `video` elements are preferred over generic `div` controls.
- Do not remove keyboard access, focus management, accessible names, or screen-reader status messaging while simplifying the performance path.

## Upload Controls

- File upload controls must keep a real `<input type="file">`.
- Provide an associated visible label or an accessible name through `label`, `aria-label`, or `aria-labelledby`.
- Drag-and-drop must not be the only upload path.
- The upload trigger must be keyboard operable with visible focus state.
- Error, validation, and upload status messages should be perceivable by assistive technology when they change.

## Progress And Status

- Prefer native `<progress>` when it fits the design.
- Custom progress UI must expose `role="progressbar"` when progress is meaningful.
- Include `aria-valuemin`, `aria-valuemax`, and `aria-valuenow` for determinate progress.
- Use polite live regions for asynchronous status updates when users need to know that upload, processing, or generation state changed.

## Buttons, Links, And Icons

- Use `button` for actions and links for navigation.
- Icon-only buttons must have `aria-label` or an equivalent accessible name.
- Disabled controls must be programmatically disabled when possible, not only visually muted.
- Do not create clickable `div` or `span` controls unless native elements cannot represent the behavior; if used, add keyboard support, role, tabindex, and accessible name.

## Images And Media

- Meaningful images must have descriptive `alt` text.
- Decorative images should use empty `alt=""`.
- Do not remove captions, transcripts, labels, or controls from audio/video content during performance optimization.
- If the LCP image is decorative and gets preloaded, still ensure its DOM alternative text matches its semantic role.

## Focus, Contrast, And Motion

- Do not remove visible focus outlines unless an equivalent focus style is provided.
- Check color contrast when changing Tailwind text, background, border, disabled, hover, or focus classes.
- Respect `prefers-reduced-motion` for non-essential animations, shimmer effects, marquee effects, and large transitions.
- Avoid focus traps in custom modals, dropdowns, and upload dialogs; if a modal is changed, verify open, close, tab order, Escape, and focus return behavior.

## Output

When these guardrails apply, include:

- `Accessibility impact`: semantic changes, keyboard behavior, focus state, accessible names, alt text, and any remaining risk.
- `Accessibility regression steps`: keyboard-only interaction, screen-reader-visible labels/status where relevant, focus visibility, image alt review, and contrast-sensitive states.
