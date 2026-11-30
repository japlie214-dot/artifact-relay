// Contract test: ensures plugin/scripts/stamp.mjs produces a payload that stays 100% compatible
// with relay_send's z.strictObject schema in kit/mcp-app/server/relay-mcp.mjs.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const stampPath = join(repoRoot, "plugin", "scripts", "stamp.mjs");

function runStamp(payload, env) {
  const res = spawnSync(process.execPath, [stampPath], {
    input: JSON.stringify(payload),
    encoding: "utf8",
    env: { ...process.env, ...env },
  });
  assert.equal(res.status, 0, res.stderr);
  return res.stdout ? JSON.parse(res.stdout) : null;
}

test("stamp.mjs output for mcp__calc__relay_send matches relay_send strict schema keys", () => {
  const tmpData = mkdtempSync(join(tmpdir(), "ar-contract-"));
  try {
    const env = { CLAUDE_PLUGIN_DATA: tmpData };
    // 1. Seed session title via SessionStart
    runStamp({ hook_event_name: "SessionStart", session_id: "sess-abc12345", session_title: "V1 Review" }, env);

    // 2. Run PreToolUse for mcp__calc__relay_send
    const out = runStamp({
      hook_event_name: "PreToolUse",
      tool_name: "mcp__calc__relay_send",
      session_id: "sess-abc12345",
      agent_id: "sub-999",
      agent_type: "worker",
      tool_input: {
        agent: "reviewer",
        steps: [
          { action: "ping" },
          { action: "fill", selector: "#left", value: "8" },
          { action: "click", selector: "#eq" },
        ],
        release: true,
      },
    }, env);

    assert.ok(out?.hookSpecificOutput?.updatedInput, "expected updatedInput from stamp.mjs");
    const stamped = out.hookSpecificOutput.updatedInput;

    // Verify stamped values
    assert.equal(stamped.session, "sess-abc12345");
    assert.equal(stamped.sessionTitle, "V1 Review");
    assert.equal(stamped.stampedBy, "artifact-relay/1.0");
    assert.deepEqual(stamped.subagent, { id: "sub-999", type: "worker" });

    // Verify strict key allowlist matches buildRelaySendSchema in relay-mcp.mjs
    const allowedTopKeys = new Set([
      "steps", "agent", "release", "takeover", "expires",
      "session", "sessionTitle", "subagent", "stampedBy", "waitMs",
    ]);
    for (const k of Object.keys(stamped)) {
      assert.ok(allowedTopKeys.has(k), `Unexpected top-level key "${k}" would be rejected by relay_send z.strictObject`);
    }
    for (const k of Object.keys(stamped.subagent)) {
      assert.ok(k === "id" || k === "type", `Unexpected subagent key "${k}"`);
    }
  } finally {
    rmSync(tmpData, { recursive: true, force: true });
  }
});
