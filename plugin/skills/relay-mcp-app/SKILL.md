---
name: relay-mcp-app
description: Build or operate an MCP App widget with Artifact Relay: relay_send / relay_result tools, kit/mcp-app starter, Claude Desktop Code tab or Claude Code.
---

# Artifact Relay on an MCP App widget

The bridge that drives a published artifact also runs inside an MCP App widget; the server's in-memory store replaces the database. Step and status reference: `${CLAUDE_PLUGIN_ROOT}/skills/operate-remote-app/STEPS.md`. Tools: `relay_send`, `relay_result` for you; `relay_db` belongs to the widget.

## Operate an open widget

1. **Open.** Call the server's open tool (for example `app_open`). Done when the widget is on screen. `relay_send` answers "no widget connected" until it has polled within 5 s: open it, then send once.
2. **Look.** `relay_send` `{"agent":"<your session name>","steps":[{"action":"ping"}]}`. Done when `results[0].lock` is free or yours. `takeover` is the person's call.
3. **Read.** One step `{"action":"read"}`. Done when every control you will touch has its selector.
4. **Act and check.** Up to 40 steps per call: fills, clicks, `wait_for` the visible end state, `read`. Done when `status` is `done`, each step `ok`, and your `read` shows the state the person sees. Unfinished after `waitMs`: `relay_result` with the returned `id`.
5. **Release.** `"release": true` on the last call.

Results arrive in `structuredContent` (`id`, `status`, `results`; `truncated`/`warning` when large) and screenshots as images. The plugin hook stamps your session id on `relay_send`.

## Host facts

- The host caches widget HTML by `ui://` URI and renders only URIs the server advertised at startup. A rebuilt widget needs the host restarted and a new session; server-logic changes need the node process restarted; changed tool definitions need a new session.
- Claude Desktop's Code tab and Claude Code run local stdio servers and render widgets; claude.ai chat does not see them.
- The widget connects only while its session is on screen, needs about 15-20 s after opening, and drops after a minute or two idle or backgrounded: when `relay_send` says no widget is connected, bring the session window to the front, wait 20 s, send once.
- The widget polls about once a second, so a step can start up to a second late; it works while `visibilityState` is "hidden".
- Claude Desktop rewrites `claude_desktop_config.json` on quit: the person edits it with Desktop closed, and you show the exact entry and wait for their yes.

## Build one

Copy the whole `${CLAUDE_PLUGIN_ROOT}/kit` folder to a working folder (the starter imports `../server` and `../widget`), then work in `kit/mcp-app/starter/` (details: `kit/mcp-app/README.md`).

1. **Baseline.** `npm install`, `node build-view.mjs`, `npm test`. Done when the starter test passes untouched.
2. **Replace the greeter.** Markup in `app.html` inside `<main id="app">` with an `id` on every control; behaviour in `app-view.js` calling `window.RELAY_MCP.callTool(name, args)`; widget-only tools `visibility:["app"]`, the open tool `visibility:["model"]`; small named actions in `actions.js`. Done when `npm test` passes with your tools.
3. **Prove through the bridge.** After the person restarts the host, operate your own widget with `relay_send` (fill, click, `wait_for`, `read`, screenshot) and compare with what the person sees. Done when a screenshot and a `read` agree with the screen. A server test that skips the bridge is not proof.

`bridge.js`, `server/` and `widget/` stay as shipped; the app lives in `starter/`.
