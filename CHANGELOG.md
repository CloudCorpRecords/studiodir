# Changelog

## 0.1.0 (2026-12-10)

- First release: a forwarding client for the hosted com.gamedevoutsourcing.www/directory MCP server (v1.0.0). All captured tools are answered locally for tools/list, and every tools/call is forwarded upstream over a streamable-HTTP JSON-RPC session (initialize, notifications/initialized, tools/call, honouring the Mcp-Session-Id header when the upstream issues one).
- Tools: `search_studios`, `get_studio`, `get_directory_statistics`, `list_rankings`, `get_ranking`, `list_answers`, `get_answer`, `estimate_project_cost`, `search`, `fetch` — the kept captured surface, 10 tools.
- Upstream results pass through verbatim, including the isError flag; upstream failures surface as `studiodir error:` text results.
- One bin serves the CLI (one subcommand per tool, plus `--version`) and the stdio MCP server (`mcp` subcommand). The registry record declares no headers on the remote, so no auth header is ever sent.
