# Artifact Cleanup

Read this before deleting build outputs, rotating reports, or ending a multi-round local PageSpeed optimization pass.

## Per-Round Cleanup

- Before each measured round starts, clean the previous round's temporary build output so stale HTML, chunks, images, or route files cannot be served by mistake.
- Do not delete source files, user edits, dependency directories, lockfiles, or report artifacts when cleaning build output.
- Apply the Artifact Boundary Principle: reports are audit evidence, not disposable build output.
- Do not delete the whole `lighthouse-run` directory when it contains reports. Delete only known temporary children such as `lighthouse-run/output-*`.
- If cleanup target paths are uncertain, list candidate paths and do not delete until ownership is clear.
- On Windows, avoid broad recursive deletes against computed paths unless the resolved absolute path is inside the project workspace and clearly matches a temporary build output directory.

Likely temporary build output directories include:

```text
.output
dist
.nuxt
lighthouse-run/output-*
```

Only delete directories that are clearly generated for the local Lighthouse loop. Treat `dist` as deletable only after confirming it is generated build output and not a user-managed directory, symlink, junction, or deployment artifact that should be preserved.

## Report Retention

- After each measured round completes, keep that round's Lighthouse JSON and HTML reports.
- Keep enough reports to compare the current round with the previous round and the Round 0 baseline.
- At final completion, keep only baseline reports, final reports, and diff/summary reports unless the user asks to retain all intermediate round reports.
- At final completion, delete temporary build output created only for the Lighthouse optimization loop.
- Preserve `reports-baseline`, `reports-final`, and diff/summary paths when they live under `lighthouse-run`.

## Final Summary

When cleanup happens, report:

- What was deleted.
- What was preserved.
- Which report paths remain.
- Any paths skipped because ownership was uncertain.
