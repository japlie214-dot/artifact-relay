---
name: build-remote-app
description: Build and publish a Claude artifact that Claude can operate through Artifact Relay, or add the Relay panel and bridge to an existing artifact.
---

# Building a Relay-enabled artifact

MCP App widget: use `relay-mcp-app`. Everything lives in `${CLAUDE_PLUGIN_ROOT}/kit`; read `kit/README.md` first.

1. **Skeleton.** Copy `kit/starter.html` (one file) or `kit/multi-file/` (app plus `rc/`) to your own working folder; the plugin's files stay as shipped. Replace the contents of `#app`; give every control an `id`. Done when each control you want operated has an `id` inside `#app`.
2. **Panel look.** Default `hairline`. To change, replace `rc/rc-panel.css` (or the `#rc` rules) with a file from `kit/styles/` (previews: `kit/panel-styles.html`). Done when the panel reads clearly on your page's colours.
3. **Named actions** (only for state the page cannot show plainly). Follow `kit/actions.example.js`: idempotent, validated, small JSON. `window.REMOTE_ACTIONS` is defined before the wiring script. Done when each action is safe to run twice.
4. **Publish.** Load the `artifact-design` and `artifact-capabilities` skills first. Capabilities from `kit/publish/capabilities.json` (`capabilities.with-connector.json` when a connector is called; add `"downloads": true` when files are saved). Multi-file: publish `rc/bridge.js`, `rc/rc-wiring.js`, `rc/rc-panel.css` at the same paths. Ask the person before sharing; artifacts start private. Done when the artifact opens and the panel says `on`.
5. **Verify through the channel** with `operate-remote-app`: ping; read; fill then read back; click a disabled control (fails with a reason); send a typo (comes back `invalid`); screenshot and look at it. Done when each of the six outcomes is observed.
6. **Review** against `kit/CHECKLIST.md`; the reasoning is in `docs/best-practices.html`.

Keep the panel, bridge and wiring together and unmodified. The channel is private per person (`data/users/<id>/rc`); commands and results carry no secrets.
