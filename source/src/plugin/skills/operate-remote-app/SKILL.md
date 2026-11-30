---
name: operate-remote-app
description: Operate a published Claude artifact that has the Artifact Relay panel, through ArtifactData: read, fill, click, wait for, test or screenshot it.
---

# Operating a published Relay artifact

The page runs commands you write to its private channel and writes back results. You need the artifact URL and the `ArtifactData` tool (ToolSearch `select:ArtifactData` if deferred). MCP widget with `relay_send` tools: use `relay-mcp-app`. Step and status reference: `${CLAUDE_PLUGIN_ROOT}/skills/operate-remote-app/STEPS.md`.

## The loop

1. **Look.** Command `[{"action":"ping"}]`. Done when `results[0].lock` says free or yours. Held by another session: wait and ping again; `takeover` is the person's call.
2. **Read.** `[{"action":"read"}]`. Done when every control you will touch appears with its selector.
3. **Act and check.** Send fills, clicks, `wait_for` the visible end state, then `read`. Done when the final status is `done`, every step's `accepted`/`ok` holds and `warning` is empty or understood.
4. **Release.** `"release": true` on the last command, one that has a real step (a ping-only command never takes the app, so it never releases it). Done when a ping shows the lock free. An agent that skips this blocks every other agent for two minutes.

## Writing a command

`ArtifactData` `set`, collection `data/users/me/rc/cmd`, a new `doc_id` each time (`s001`, `s002`), data:

```json
{"status":"pending","steps":[{"action":"fill","selector":"#name","value":"Ada"},{"action":"click","selector":"#greet"},{"action":"wait_for","selector":"#greeting","timeoutMs":5000},{"action":"read"}]}
```

Read the answer with `get` at `data/users/me/rc/res/<same id>` (or `list` on `res` to see everything); retry for up to a minute. `read` also shows state left by earlier sessions. Screenshots are in `data/users/me/rc/snap/<id>`; decode with the kit's `decode-snap.mjs`.

## Who you are

The plugin hook stamps your session id on every command. A command answered `invalid` asking who you are means the hook is off: add `"agent":"<your session name>"`.

## Facts

- `read` and `text` are exact; a screenshot shows layout.
- After `interrupted`, `read` the page, then decide.
- The page closed: commands wait as `pending`. Ask the person to open the artifact pane, wait up to a minute.
- A connector's first Allow prompt is the person's click: tell them.
- Selectors come from `read`. Secrets stay out of commands and results.
