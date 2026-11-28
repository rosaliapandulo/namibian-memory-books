# nmb-mcp

A small stdio MCP server that wraps the helpers in `tools/ui-audit`, so an agent can ask for site health, the route map, the page audit script, test data and a feature evidence checklist without remembering paths. It does not drive the browser: the agent still uses its browser tools and pastes the script this server returns.

It has its own `package.json` and `node_modules` (git-ignored). Nothing in the root `package.json` or lockfiles is used or changed.

## Tools

| Tool | What it does |
| --- | --- |
| `nmb_status` | Runs `tools/ui-audit/status.mjs` (options `quick`, `json`): route status, owner of port 8080 (flags bun), stray dev servers, ngrok, helper counts, free memory, log tail. Read only. |
| `nmb_routes` | `tools/ui-audit/routes.json`, all routes or one (`path`). |
| `nmb_audit_snippet` | The text of `audit-snippet.js` to paste into the browser javascript tool. |
| `nmb_preview_data` | `seed-prices`, `seed-coupon`, `seed-gift-card`, `show`, `clean-all` through `preview-data.mjs`. Localhost only. Codes must start with `AUDIT`. |
| `nmb_feature_folder` | Path and evidence checklist for `docs/features/<name>`. Creates nothing. |

## Install and check

```
cd tools\nmb-mcp
npm install
npm run selftest          (starts the server, lists tools, calls the cheap ones)
node selftest.mjs --live  (also calls nmb_status and nmb_preview_data show; needs the site on :8080)
```

Needs Node 20 or newer. Dependencies: `@modelcontextprotocol/sdk` and `zod`.

## Register it (the owner decides; nothing here is registered)

Add it in your MCP client with command `node` and one argument, the full path to `server.mjs` in this folder. As JSON (the `mcpServers` section of the client settings file):

```json
{
  "mcpServers": {
    "nmb-mcp": {
      "command": "node",
      "args": ["C:\\Users\\rosal\\OneDrive\\Attachments\\Documents\\Github\\namibian-memory-books\\tools\\nmb-mcp\\server.mjs"]
    }
  }
}
```

Remove the entry to unregister it. The server starts only when a client launches it and ends with that client, so it leaves nothing running.
