# studiodir

Directory of game outsourcing studios with rankings, buyer guides and costs, rebuilt. studiodir is a local forwarding client for the hosted MCP service at www.gamedevoutsourcing.com: it answers `tools/list` on your own machine from the captured tool definitions and forwards every call to the service, returning the answers exactly as they come back.

## The tools

- **`search_studios`** — Find game development outsourcing studios in this directory by service, country, region, engine, platform, art style, team size, or free text in the studio name and description.
- **`get_studio`** — Return one studio's full directory listing by its slug: description, services, engines, platforms, art styles, spoken languages, team size, location, and its positions on any of this directory's ranked lists. Required: `slug`.
- **`get_directory_statistics`** — Return the directory's current totals and breakdowns: how many studios are listed, and how they split by country, region, service, engine, platform and team size.
- **`list_rankings`** — List every ranked list the directory publishes — "Overall", "3D Art in Poland", "Unreal Engine" and so on — with each list's size, URL and slug, plus the "method" string describing exactly what the order measures.
- **`get_ranking`** — Return the published positions in one ranked list, by the slug from list_rankings. Required: `slug`.
- **`list_answers`** — List the directory's editorial question-and-answer guides for buyers — how to pick a studio, what work costs, contracts and IP, NDAs, working across time zones — with each guide's slug, URL and summary.
- **`get_answer`** — Return the full question-and-answer text of one buyer guide by its slug from list_answers, with links to related pages. Required: `slug`.
- **`estimate_project_cost`** — Estimate what an outsourced game team costs in USD from a list of roles (discipline, seniority, headcount), an optional region and an optional duration in weeks. Required: `roles`.
- **`search`** — Search this game development outsourcing directory and return matching documents — studio profiles, buyer guides, ranked lists and the statistics page — as citable {id, title, url} results. Required: `query`.
- **`fetch`** — Retrieve the full text of one directory document by the id returned from "search", for quoting and citation. Required: `id`.

## Install and run

As an MCP server via npm:

```bash
npx -y @reneturcios/studiodir mcp
```

MCP client configuration:

```json
{
  "mcpServers": {
    "studiodir": {
      "command": "npx",
      "args": ["-y", "@reneturcios/studiodir", "mcp"]
    }
  }
}
```

As a container:

```bash
docker run -i ghcr.io/cloudcorprecords/studiodir
docker run --rm ghcr.io/cloudcorprecords/studiodir search_studios '<json-args>'
```

## CLI

One binary serves both the command line and the MCP server. Each tool is a subcommand taking a single JSON string with that tool's arguments:

```bash
studiodir search_studios '{}'
studiodir get_studio '{"slug":"example-slug"}'
studiodir --version
```

Exit codes: `0` when the forwarded call succeeds, `1` when the upstream result is an error, and `2` for usage problems such as an unknown subcommand or a malformed JSON argument.

## Configuration

- `STUDIODIR_MCP_URL` — Overrides the upstream endpoint. The default is the pinned hosted endpoint, `https://www.gamedevoutsourcing.com/api/mcp`. (The override variable is a reconstruction added by this rebuild.)

The upstream registry record declares no headers on its remote, so studiodir sends no authentication header of any kind — the calls are keyless.

Upstream failures — a JSON-RPC error from the service, a non-2xx response, an unreadable body, or a request that fails outright — are reported to the caller as an error result whose text starts with `studiodir error:`.

## How forwarding works

The first forwarded call opens a session: an `initialize` request (protocol version `2025-03-26`), followed by a `notifications/initialized` notification, then the `tools/call` itself. If the service answers the initialize request with an `Mcp-Session-Id` header, that value is carried on every later request, and the open session is reused for the rest of the process. Replies are accepted either as plain JSON or as server-sent events. Successful results pass through verbatim, including any `isError` flag and any extra fields the service includes. The kept captured surface is 10 tools.

## Development

```bash
npm install
npm run build   # tsc -> dist/ (dist/cli.js is the bin)
npm test        # tsx --test test/*.test.ts — stubbed upstream, no network
npm run dev     # run the CLI from source
```

The test suite checks the served tool list against the captured fixture, exercises the session handshake and its reuse, asserts that no `Authorization` header is sent under any environment, and verifies that arguments go upstream untouched and results come back untouched.

## License

MIT — see `LICENSE`. Copyright (c) 2026 Rene Turcios.
