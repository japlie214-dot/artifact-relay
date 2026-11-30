# Relay step reference

One vocabulary for both transports (`ArtifactData` commands and `relay_send` calls).

## Steps

| action | fields | gives back |
|---|---|---|
| `ping` | none | bridge version, page visibility, `lock` (who holds the app). Never takes the app. |
| `read` | `selector?` | controls with selectors and values, lists, tables: exact current state |
| `inspect` | `selector?` | controls only: label, value, disabled, visible |
| `fill` | `selector`, `value` | `accepted` plus the value the field really holds |
| `click` | `selector` | `ok`, or a clear reason (disabled, hidden) |
| `check` | `selector`, `checked?` | the resulting checked state |
| `select` | `selector`, `value` or `label` | the chosen option |
| `press` | `key`, `selector?` | `synthetic:true`: page key handlers run, browser defaults do not. Submit with `click`. |
| `wait` | `ms` (max 10000) | `waitedMs` |
| `wait_for` | `selector`, `textIncludes?`, `gone?`, `timeoutMs?` | success, or the command fails on timeout |
| `text` | `selector` | visible text, or the field value |
| `call` | `name`, `args?` | return value of a named action the app defines |
| `screenshot` | `selector?` | a JPEG: layout only |

Shared fields: `index` (pick one of several matches), `force` (act on a hidden element), `optional` (carry on if this step fails).
Command fields: `release` (free the app after this command), `takeover` (only when the person says so), `expires` (epoch ms), `agent` (a label for you).

## Statuses

`done` all steps ran. `error` a step failed and the rest were skipped. `invalid` nothing ran (typo or wrong shape). `busy` another session holds the app; nothing ran. `expired` the page opened too late. `interrupted` the page closed mid-command and some steps may have run: `read` before sending again. A `done` result with `truncated:true` ran fully but dropped step details: ask for less (for example `read` with a selector).
