---
name: local-pagespeed-automation
description: Automate local PageSpeed-style audits for frontend pages. Use when Codex needs localhost Lighthouse or LHCI setup, repeated page optimization measurement, before/after performance comparison, Core Web Vitals diagnostics, accessibility or best-practices reports, CI performance gates, or JSON-to-Markdown audit reports for local development environments.
---

# Local PageSpeed Automation

## Overview

Use this skill to run local PageSpeed-style optimization around Lighthouse CLI, LHCI, and Lighthouse JSON. Treat LHCI as the automation/regression layer, Lighthouse CLI as the single-page deep-diagnosis layer, and Lighthouse JSON as the source of truth for reports.

## Operating Rules

- Use local Lighthouse tooling for localhost or private preview pages. Do not use the PageSpeed Insights website for local URLs.
- Use LHCI by default for automation, repeated optimization rounds, CI/PR gating, thresholds, route batches, or saved audit artifacts.
- Use Lighthouse CLI for one-off checks, single-page deep dives, HTML reports, or extra evidence after an LHCI failure.
- Prefer production-equivalent builds: build plus preview/static serve, not the dev server, unless the user explicitly wants exploratory feedback.
- Keep audit conditions stable across runs: same URLs, form factor, throttling, run count, build mode, and browser/channel when practical.
- When the user does not specify a device scope, use PageSpeed Target Mode: run both mobile and desktop. If the user explicitly writes `desktop-only`, run only desktop. If the user explicitly writes `quick` or `快速诊断`, run only the requested device scope and label the result `exploratory`.
- Never relax thresholds merely to pass. Treat assertion failures as evidence to investigate.
- Do not claim before/after improvement unless compared reports use the same target set, route, form factor, throttling profile, and build mode.
- When the user names page files such as `audio-downloader.vue` or `youtube-to-mp3-converter.vue`, start from those source files and their component trees before proposing or editing optimizations.
- When the user asks to optimize specific pages, treat those pages as the complete target set for the current optimization pass. Do not silently expand or shrink scope.
- Without provided Lighthouse JSON, every measured round must run one production-equivalent build first, then run Lighthouse/LHCI for every target URL from that same build output.
- Treat `color-contrast` as a fixed-business-design exception by default. Do not modify brand colors, business-defined colors, theme tokens, or visual identity only to satisfy Lighthouse contrast unless the user explicitly allows changing those colors. Otherwise mark the audit `deferred` or `not meaningful due to fixed business color system` and explain it in the report.
- Treat `dom-size` as three separate evidence checks, not one aggregate score: Total DOM Elements, Maximum DOM Depth, and Maximum Child Elements. If any sub-item is reported by Lighthouse, extract its value and selector/snippet before deciding whether it is actionable, deferred, or not meaningful.

## Non-Negotiable Execution Principles

Apply these principles before any local PageSpeed optimization loop. Do not improvise a different execution path unless one principle is blocked and the final report explicitly records the blocker and substitute path.

1. Explicit Command Principle:
   - Build commands must be explicit, locatable, and reproducible.
   - On this user's Windows/Codex environment, prefer `D:\nodejs\node.exe D:\nodejs\node_modules\corepack\dist\yarn.js generate` over `yarn generate`.
   - Do not use shell aliases, unresolved package commands, `npx`, or `.cmd` wrappers for measured builds unless they are verified in the same clean child-process environment used by the run.

2. Artifact Boundary Principle:
   - Clean only temporary build output for the next measured round.
   - Preserve Lighthouse evidence: baseline reports, final reports, current round reports needed for comparison, and diff/summary files.
   - Do not delete the whole `lighthouse-run` directory when it contains reports. Prefer deleting only known build output such as `.nuxt`, `.output`, confirmed generated `dist`, and `lighthouse-run/output-*`.

3. Complete Target-Set Retest Principle:
   - The user-specified pages/URLs are the fixed target set for the optimization pass.
   - After any code, asset, config, or shared dependency modification, rebuild once and rerun Lighthouse/LHCI for every target URL from that same fresh build output.
   - Do not claim improvement from a single-page retest, a subset retest, stale build output, or mixed build modes.

4. Behavior And Cost Boundary Principle:
   - Treat any existing code structure as protected by default when it controls behavior, semantics, execution timing, execution frequency, user state, business conditions, accessibility meaning, resource cost, or side effects.
   - Do not remove, bypass, inline, eagerly execute, simplify, collapse, or replace such a structure merely to satisfy a Lighthouse/PageSpeed audit.
   - Before changing it, answer: what boundary it provides; what behavior, timing, semantic meaning, cost, condition, or side effect changes if it is removed or simplified; whether the Lighthouse issue is directly caused by this boundary or only near it; whether the issue can be fixed while preserving the boundary; whether the replacement preserves the original role; and whether the full target-set retest proves no regression.
   - If these answers are unclear, do not change the boundary. Mark the item `blocked`, `deferred`, or `not meaningful` instead of making a risky simplification.

## Target Page State Machine

Use this state machine when the user asks to optimize one or more pages, source files, or URLs instead of merely parsing existing Lighthouse JSON.

1. Input:
   - Collect the N target pages from user-provided source files, route names, or URLs.
   - Treat this N-page set as the full scope for the pass.
   - Determine device scope: default to mobile plus desktop; honor explicit `desktop-only`; for `quick` or `快速诊断`, use the requested scope and mark the run `exploratory`.
   - Record each item as source file, inferred/confirmed URL, and status.

2. Initialization:
   - Confirm or infer every target URL.
   - Read every named page entry and inspect each component tree before measured edits.
   - Read `references/source-first-page-optimization.md` for the source inspection checklist.

3. Round 0 baseline:
   - Clean stale temporary build output according to the Artifact Boundary Principle.
   - Build once for the full target set according to the Explicit Command Principle.
   - Serve that build output once.
   - Run Lighthouse/LHCI for every target URL and every selected device scope according to the Complete Target-Set Retest Principle.
   - Save baseline JSON/HTML for every target URL.
   - Analyze all target reports before editing.

4. Modification phase:
   - Modify only issues tied to target pages or shared dependencies affecting the target set.
   - Apply the Behavior And Cost Boundary Principle before editing any existing code structure.
   - Do not modify `color-contrast` failures unless the user explicitly allows changing business/brand colors.
   - For `dom-size`, separately evaluate Total DOM Elements, Maximum DOM Depth, and Maximum Child Elements. Do not close `dom-size` only because total DOM count is acceptable when depth or child count is still reported.
   - Prioritize highest-impact, lowest-risk, evidence-backed actionable issues across the whole target set.
   - Record each changed file with URL, audit id, evidence, and expected effect.

5. Rounds 1..N:
   - After any code or asset modification, clean prior temporary build output according to the Artifact Boundary Principle and rebuild once according to the Explicit Command Principle.
   - Serve the new build output.
   - Re-run Lighthouse/LHCI for every target URL and every selected device scope according to the Complete Target-Set Retest Principle.
   - Keep each round's Lighthouse JSON/HTML while the loop is active.
   - Compare against the previous round and baseline.
   - Continue only on actionable, evidence-backed, low-risk, target-scope issues.

6. Stop conditions:
   - Stop when all target pages have no remaining locally fixable actionable Lighthouse/PageSpeed items.
   - Stop when user-specified score or metric targets are met.
   - Stop when remaining items are blocked, deferred, not applicable, unsafe, or not meaningful.
   - Stop according to `Deadline / Safe Stop` when a time limit is active.
   - On stop, report completed rounds, target pages, modified files, artifact paths, remaining audit ids, and recommended resume point.

## When To Read References

- Read `references/source-first-page-optimization.md` when the user names source files or asks to optimize specific pages.
- Read `references/windows-codex-orchestration.md` on Windows/Codex when no JSON is provided, multiple URLs share one build, background servers are needed, or `Path`/`PATH` or `Start-Process` issues appear.
- Read `references/artifact-cleanup.md` before deleting build outputs, rotating reports, or ending a multi-round optimization pass.
- Read `references/nuxt-windows-build.md` when the target project is Nuxt on Windows, when using `yarn generate`, when Node memory is relevant, or when the user allows English-only local Lighthouse builds.
- Read `references/lhci-config-patterns.md` when creating or changing LHCI config.
- Read `references/report-format.md` before writing the final audit report or a long-form Markdown report.
- Read `references/audit-id-map.md` when mapping Lighthouse audit ids to likely code actions.

## Workflow

1. Determine request mode:
   - Existing JSON analysis: parse provided Lighthouse/LHCI reports directly.
   - Specific page optimization without JSON: follow `Target Page State Machine`.
   - One-off URL check: use Lighthouse CLI unless automation/repeated comparison is requested.

2. Inspect the project:
   - Find `package.json`, lockfiles, build scripts, preview scripts, existing Lighthouse/LHCI config, and target source files/URLs.
   - Prefer existing project scripts over inventing commands.

3. Establish production-equivalent measurement:
   - Run a fresh build before every measured target-page round.
   - Use the repo's build/generate and preview/static serving pattern.
   - Apply the Explicit Command Principle for measured build commands.
   - On Windows/Codex, prefer the orchestration script described in `references/windows-codex-orchestration.md` when applicable.
   - If only a dev command exists, label results `exploratory`.

4. Collect and analyze reports:
   - For each measured round, collect reports for every target URL before editing.
   - Save JSON and HTML artifacts.
   - Correlate selectors, snippets, URLs, chunks, or assets back to owner page files/components/CSS/config/public assets.
   - Use Lighthouse CLI for deeper diagnosis only after the current round's full target-set reports exist.

5. Modify and repeat:
   - Apply the smallest evidence-backed code change that targets measured issues.
   - Preserve existing behavior and cost boundaries whenever possible; do not simplify them away to satisfy an audit.
   - Rebuild and remeasure the full target set after modifications.
   - Do not claim results from stale build output, a subset of URLs, or a different build mode.

## Tool Selection

Use LHCI for automation, repeated optimization, before/after comparison, CI gates, PR checks, thresholds, budgets, multiple routes, or regression prevention.

Use Lighthouse CLI for quick checks, one page, HTML reports, LCP element inspection, audit deep dives, or a single local URL.

Use both when LHCI detects a regression and a route needs diagnosis, when the user wants automated tracking plus evidence, or when writing a final multi-round report.

## Recommended Project Files

Create or update only when useful for the repo:

```text
lighthouserc.cjs
scripts/pagespeed-report.mjs
scripts/compare-lighthouse-runs.mjs
reports/lhci/
reports/lighthouse/
```

## Command Patterns

Use `npx` only when dependency resolution is acceptable. Prefer local project binaries or the Windows/Codex orchestration script when available.

```bash
npx lhci autorun --config=./lighthouserc.cjs
```

```bash
npx lighthouse http://localhost:3000/your-page \
  --output=json \
  --output=html \
  --output-path=./reports/lighthouse/your-page
```

```bash
node ./scripts/pagespeed-report.mjs ./reports/lhci --out ./reports/pagespeed-summary.md
node ./scripts/compare-lighthouse-runs.mjs --before ./reports/baseline --after ./reports/current --out ./reports/pagespeed-diff.md
```

See `references/windows-codex-orchestration.md` for this user's `D:\private\run_lighthouse_shell\run-lighthouse.mjs` command template.

## Script Resources

Bundled scripts:

- `scripts/pagespeed-report.mjs`: convert Lighthouse/LHCI JSON into Markdown audit reports.
- `scripts/compare-lighthouse-runs.mjs`: compare baseline and current Lighthouse/LHCI JSON reports.

Personal external script, when present:

- `D:\private\run_lighthouse_shell\run-lighthouse.mjs`: build once, start server once, run Lighthouse for multiple URLs, save reports, stop server. Verify it exists and `--help` succeeds before relying on it.

## Output Guidance

Keep responses evidence-based and concise. Mention target pages, rounds completed, files/config changed, commands run, whether results were exploratory or production-equivalent, report artifact paths, remaining actionable/blocked/deferred items, and validation that could not be run.
