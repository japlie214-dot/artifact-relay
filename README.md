# Artifact Relay (v1.0.0)

Let Claude operate, read and screenshot an app while you watch: **published Claude Artifacts** (through `ArtifactData`) and **local MCP App widgets** (through the kit's `relay_send` tool). One bridge, a private command channel, a busy lock between sessions, and a hook that stamps each command with the real session identity.

Open [`learn.html`](./learn.html) in a browser for the offline walkthrough, pitfalls, stress-test lab and quiz.

## What has been verified

| Surface | Artifacts (`ArtifactData`) | Local MCP App widget (stdio) |
| :--- | :--- | :--- |
| Claude Desktop, Code tab | Bridge and 46 stress tests pass; used against published artifacts | Driven live by Claude through `relay_send`: fill, click, wait_for, read, screenshot, lock, release |
| Claude Code (CLI) | Hook stamping tested offline | Hook stamping tested offline; widget rendering not exercised |
| Claude Desktop, Chat tab / claude.ai | Artifacts work | Not reachable: local stdio servers are not loaded there |

Not tested: Cowork, two widgets at once in a real host, remote MCP servers.

## Install the plugin

```text
/plugin marketplace add japlie214-dot/artifact-relay
/plugin install artifact-relay@artifact-relay
```

Or for one session from a clone: `claude --plugin-dir ./plugin`. Run `/reload-plugins` after changes. Renamed from `claude-app-remote-control` (marketplace `remote-control-kit`); uninstall the old one first if you had it.

## What is inside

- `plugin/`: hook (`scripts/stamp.mjs`) and three skills: `operate-remote-app`, `build-remote-app`, `relay-mcp-app`; plus `kit/` and `docs/`.
- `kit/`: starter apps, the bridge (`multi-file/rc/`), panel, prompts, checklist, and `mcp-app/` (server tools, widget shim, assembler, starter app).
- `examples/`: `chart-maker` (an artifact) and `mcp-calculator` (an MCP App, live-verified).
- `tests/stress-tests.html` (bridge, 46 tests) and `tests/stamp-relay-contract.test.mjs` (the hook's output matches `relay_send`'s schema).

## Develop

Edit only `source/src/**`, then `node source/build.mjs`. It regenerates `kit/`, `plugin/kit/`, `plugin/docs/`, the guides and the tests page; never edit those by hand. Checks:

```bash
node --test tests/stamp-relay-contract.test.mjs
cd examples/mcp-calculator && npm ci --ignore-scripts && node build-view.mjs && node --test smoke.test.mjs calculator.test.mjs
```

Open `tests/stress-tests.html` and press Run for the bridge tests.

## MCP widget notes

- A rebuilt widget needs the host restarted and a new conversation (hosts cache widget HTML by `ui://` URI and tool schemas per session).
- `relay_send` needs the widget open and polling within 5 s; call the app's open tool first.
- Synthetic `press` runs page key handlers but not browser defaults such as form submit: click the button instead.
