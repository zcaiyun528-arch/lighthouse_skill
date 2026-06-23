# Source-First Page Optimization

Read this when the user names page source files or asks to optimize specific pages.

## Page Entry

- Read the full page file.
- Note route params, head/meta setup, layout selection, top-level data fetching, conditional rendering, and first-viewport markup.
- Map the likely local URL from file path and framework routing rules.
- If URL mapping is uncertain, state the inference and ask only when measuring the wrong URL would invalidate the run.

## Component Tree

- Follow imports and directly rendered child components.
- Include auto-imported components when the framework supports them by searching component names in the project.
- Trace composables, layout usage, global components, page-specific CSS, and first-viewport assets.
- Stop at shared low-level UI primitives unless audit evidence points to them.

## First Viewport And LCP Candidates

- Identify headings, hero blocks, major images/media, forms, upload widgets, conversion controls, and above-the-fold conditional content.
- Check whether likely LCP content is server-rendered, lazy loaded, hidden behind client-only rendering, blocked by data fetching, or delayed by script hydration.

## Performance Risk Scan

Look for:

- Large repeated DOM sections.
- Heavy lists.
- Dynamic imports.
- Client-only wrappers.
- Third-party scripts.
- Synchronous layout reads.
- Expensive watchers/computed values.
- Large static data.
- Globally loaded CSS or JS triggered by the page.

## Behavior And Cost Boundary Scan

Before editing, identify whether any touched structure controls behavior, semantics, execution timing, execution frequency, user state, business conditions, accessibility meaning, resource cost, or side effects.

Do not use a fixed allow/deny list; identify protected boundaries by role, not by API name.

Before changing a boundary, answer:

- What boundary does this structure provide?
- What behavior, timing, semantic meaning, cost, condition, or side effect changes if it is removed or simplified?
- Is the Lighthouse issue directly caused by this boundary, or only near it?
- Can the issue be fixed while preserving the boundary?
- If the boundary must change, does the replacement preserve the original role?
- Did the full target-set retest prove no regression?

If these answers are unclear, do not change the boundary. Mark the item `blocked`, `deferred`, or `not meaningful` instead of making a risky simplification.

## Accessibility And Best Practices Scan

Check named buttons, links, labels, image alt text, heading order, focusable custom controls, form errors, browser-only code that can cause console errors, unsafe external links, and permission prompts.

## Evidence Merge

- Merge this source pass with LHCI/Lighthouse evidence.
- Do not edit based on source suspicion alone when measured reports are available.
- Use source inspection to identify likely owners and safe fixes.
- If no report exists yet, use this source pass to prepare focus areas, then collect Lighthouse/LHCI evidence before claiming PageSpeed improvement.
