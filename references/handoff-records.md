# Handoff Records

Use this reference when Lighthouse optimization work is multi-page, batched, parallel, or intentionally defers validation to a later conversation.

## Purpose

Create a handoff record so a later validation conversation can continue with a clean context window and avoid reloading build logs, Lighthouse traces, or unrelated page analysis.

The handoff record is external working state. Store it under the fixed handoff root, not inside this skill folder and not inside the target optimization project.

Fixed handoff root:

```text
D:\wapu\audio_diff\docs\performance\lighthouse-handoffs
```

Preferred file path:

```text
D:\wapu\audio_diff\docs\performance\lighthouse-handoffs\YYYY-MM-DD-optimization-handoff.md
```

Do not create or update handoff files in the target project unless the user explicitly overrides this path.

## When To Create Or Update

Create or update a handoff record after edits and before ending the conversation when any of these are true:

- More than one route, template, or shared component was optimized.
- Work was split across parallel/page-level tasks.
- Production build, preview, Lighthouse, lint, typecheck, or full validation is deferred.
- A separate conversation is expected to perform validation.

Do not run production build, preview, Lighthouse, lint, typecheck, or full validation in the same conversation unless the user explicitly confirms.

## Required Fields

Use concise bullets. Label inferred findings as `inference` when they are code-based rather than measured Lighthouse evidence.

````md
# Lighthouse Optimization Handoff - YYYY-MM-DD

## Context

- Project:
- Branch:
- Conversation purpose:
- Validation status: deferred / partially validated / validated

## Route/template inventory

- Route:
- Template classification: marketing / blog / tool
- Shared page/layout/components:

## Baseline evidence

- Source: Lighthouse JSON / PageSpeed / trace / code inspection inference
- Metrics:
- LCP element:
- Render-blocking resources:
- JS/hydration findings:
- Image/font findings:
- CLS findings:
- Third-party/caching findings:

## Issue tree

- LCP:
- Render blocking:
- JS/hydration:
- Images/fonts:
- CLS:
- Third parties:
- Caching:

## Changes made

- File:
- Owner route/component:
- Root cause addressed:
- Rationale:
- User-visible behavior:

## Affected routes/templates

- Direct routes:
- Shared-component dependents:
- Representative routes for validation:

## SEO/SSR risk

- SSR content changed: yes/no
- Metadata/canonical/structured data changed: yes/no
- Indexable content changed: yes/no
- Notes:

## Accessibility impact

- Controls/images/semantics/focus/contrast/motion touched: yes/no
- Notes:

## Pending validation routes

- URL:
- Device/profile: mobile / desktop
- Reason:

## Recommended validation commands

```bash
# Set Node heap before Nuxt build/generate commands.
NODE_OPTIONS=--max-old-space-size=8192 npm run generate
```

## Expected impact

- Expected Lighthouse/Core Web Vitals movement:
- Evidence type: measured / inference

## Remaining risk

- Items requiring browser or Lighthouse confirmation:
````

## Validation Conversation Start

When starting a separate validation conversation, read the latest handoff record first. Validate the listed pending routes and shared-template dependents before expanding scope. Compare before/after metrics when a measured baseline exists; otherwise state that the comparison is against code-inspection expectations.
