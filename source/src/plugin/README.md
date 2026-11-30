# Artifact Relay plugin (v1.0.0)

What it gives a Claude Code or Claude Desktop session:

- **Skills**: `operate-remote-app` (drive a published Artifact that has the Artifact Relay panel), `build-remote-app` (build or publish one from `kit/`), and `relay-mcp-app` (build or operate a local MCP App widget with the same bridge from `kit/mcp-app/`).
- **A hook** (`scripts/stamp.mjs`) that stamps the real session id onto every Artifact Relay command so the app can tell sessions apart without trusting model-supplied identity.
- **The kit** (`kit/`: starter app, MCP App kit, panel styles, publish settings, prompts, checklist) and **docs** (`docs/`).

## Install

Add the folder that contains `.claude-plugin/marketplace.json` as a marketplace, then install:

```
/plugin marketplace add "C:\path\to\artifact-relay"
/plugin install artifact-relay@artifact-relay
```

Or try it for one session without installing: `claude --plugin-dir "C:\path\to\artifact-relay\plugin"`.
Run `/reload-plugins` after changes. For a team, add directly from GitHub: `/plugin marketplace add japlie214-dot/artifact-relay`.

## What the hook does and does not do

- It acts only on `ArtifactData` calls that write to a collection ending in `/rc/cmd` with a `steps` list, and on MCP `relay_send` calls (tool names `mcp__<server>__relay_send`) that carry `steps`. Everything else passes through untouched.
- It replaces `session`, `subagent`, and `sessionTitle` in the command with values from the harness, so the model cannot forge them while the hook is active.
- The title is only known to hooks at session start and on prompt submit; the hook remembers it. A session with no title shows its short id.
- It makes no permission decision by default, so normal prompts apply. Set `RC_STAMP_DECISION=allow` (or `ask`) in your environment to choose otherwise. Set `RC_STAMP_ARTIFACTS=<url>,<url>` to stamp only commands for specific apps.
- Sessions without the plugin are not stamped. Make the app refuse them by keeping `requireAgent` on, which asks them to name themselves.
- It does not authenticate anything: it is an honest identity from the harness, not a cryptographic proof.

## Check it works

Send any Artifact Relay command, then read the command document back from `data/users/me/rc/cmd/<id>` (for an MCP widget, check the `relay_send` step results or panel lock indicator). It should contain `session`, `stampedBy` (`artifact-relay/1.0`), and—inside a subagent—`subagent`. The app's panel then shows the session id next to the activity.
