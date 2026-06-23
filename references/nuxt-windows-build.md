# Nuxt Windows Build

Read this when the target project is Nuxt on Windows, when using `yarn generate`, when Node heap is relevant, or when the user explicitly allows a local English-only Lighthouse build shortcut.

## Build Memory

Use a 20 GB Node heap for build commands when the machine can support it. Follow the Explicit Command Principle for measured builds:

```powershell
node D:\private\run_lighthouse_shell\run-lighthouse.mjs `
  --cwd D:\path\to\project `
  --build-command D:\nodejs\node.exe `
  --build-arg D:\nodejs\node_modules\corepack\dist\yarn.js `
  --build-arg generate `
  --env NODE_OPTIONS=--max-old-space-size=20480 `
  --url http://localhost:3000/target-page `
  --server-command D:\nodejs\node.exe `
  --server-arg node_modules\nuxt\bin\nuxt.mjs `
  --server-arg preview `
  --server-arg --port `
  --server-arg 3000 `
  --output-dir lighthouse-run\reports-current `
  --lighthouse-arg --preset=desktop
```

`--max-old-space-size` is in MB. If the machine has insufficient RAM, use a lower value and report the tradeoff.

Use direct `yarn generate` only for manual diagnosis after PATH has been adjusted in the current shell; do not use it as the default measured-build command in the automation loop.

## Temporary English-Only Build

Only when the user explicitly allows it, it is acceptable to temporarily edit `nuxt.config.ts` to restrict generate/prerender/i18n output to English-only pages for the local Lighthouse optimization loop.

Rules:

- Treat the `nuxt.config.ts` edit as a temporary build-scoping change, not a product change.
- Before editing `nuxt.config.ts`, record original content or inspect the current diff so unrelated user changes are not overwritten.
- Restore `nuxt.config.ts` after the build attempt regardless of success, failure, timeout, or Lighthouse result.
- After restoring, check that `nuxt.config.ts` has no leftover temporary Lighthouse-only diff.
- Do not commit, summarize as final product work, or leave behind the temporary English-only build change.
- If restoring `nuxt.config.ts` is impossible, stop immediately and report the file as blocked.

## Failure Classification

If build fails, classify before continuing:

- PATH/bin resolution issue: local `node_modules/.bin` not on PATH.
- EPERM/locked file: likely file lock or permission issue.
- JavaScript heap out of memory: increase `NODE_OPTIONS` if safe.
- prerender/generate hang: identify route or external fetch if logs show it.
- stale output risk: do not measure until a fresh build output is confirmed.
