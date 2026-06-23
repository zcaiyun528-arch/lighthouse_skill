# Windows/Codex Orchestration

Read this when running local PageSpeed automation on this user's Windows/Codex environment, especially when multiple target URLs share one build, when a preview/static server must run in the background, or when `Start-Process` / `Path` / `PATH` issues are likely.

## Preferred Script

Prefer this personal external script when it exists:

```text
D:\private\run_lighthouse_shell\run-lighthouse.mjs
```

Verify before relying on it:

```powershell
node D:\private\run_lighthouse_shell\run-lighthouse.mjs --help
```

Use it to:

1. Optionally run one build command.
2. Start the local static/preview server once.
3. Wait for the first target URL.
4. Run Lighthouse for every target URL.
5. Save JSON and HTML reports.
6. Stop the server.

## Command Template

Adapt `--cwd`, `--url`, server output directory, and report output directory to the current project and round. Do not reuse stale build output.

Follow the Explicit Command Principle for measured builds. On this user's Windows/Codex environment, prefer absolute executable/script paths instead of `yarn generate`, `npx`, shell aliases, or `.cmd` wrappers.

```powershell
node D:\private\run_lighthouse_shell\run-lighthouse.mjs `
  --cwd D:\wapu\audioCleaner\audio-cleaner `
  --build-command D:\nodejs\node.exe `
  --build-arg D:\nodejs\node_modules\corepack\dist\yarn.js `
  --build-arg generate `
  --env NODE_OPTIONS=--max-old-space-size=20480 `
  --url http://localhost:3000/audio-downloader `
  --url http://localhost:3000/audio-extractor `
  --url http://localhost:3000/youtube-to-mp3-converter `
  --server-command D:\nodejs\node.exe `
  --server-arg script/lighthouse-static-server.mjs `
  --server-arg lighthouse-run/output-after/public `
  --server-arg 3000 `
  --output-dir lighthouse-run/reports-after `
  --lighthouse-arg --preset=desktop
```

## Guardrails

- Avoid PowerShell `Start-Process` for background preview/static servers when environment variable duplication or hidden process issues are present.
- Do not run measured builds with unresolved commands such as `yarn generate` until they have been verified inside the same clean child-process environment used by the orchestration script.
- Prefer a single build output served once for all target URLs in a measured round.
- Verify the server uses the fresh build output from the current round.
- If port 3000 is already occupied, confirm the process is the intended server before measuring.
- After any modification, rerun the full user-specified URL set from the same fresh build output. Never validate only the edited route.
- If the script is missing, broken, or too inflexible, fall back to the repo's established build/preview/Lighthouse commands and state why.
- Be aware this script is external to the skill folder; do not assume it travels with the skill.
