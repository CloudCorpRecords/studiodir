/**
 * studiodir core: a forwarding client for the hosted
 * MCP server at https://www.gamedevoutsourcing.com/api/mcp.
 *
 * No data of the upstream service lives on this machine.
 * tools/list is answered from the literal definitions
 * below, which reproduce a live capture of the upstream
 * server word for word (name, title where captured,
 * description and inputSchema exactly as captured). A
 * tools/call travels upstream over a streamable-HTTP
 * JSON-RPC session: an initialize POST, a
 * notifications/initialized POST, then the tools/call
 * POST, carrying the Mcp-Session-Id response header on
 * later requests when the upstream issues one. The
 * session opens lazily on the first forwarded call and
 * is reused for the client's lifetime.
 *
 * The endpoint is pinned to https://www.gamedevoutsourcing.com/api/mcp
 * and may be replaced with the STUDIODIR_MCP_URL
 * environment variable (that override is a labelled
 * reconstruction). The registry record declares NO
 * headers on the remote: no auth header is ever sent,
 * under any environment.
 *
 * A successful upstream result is returned exactly as
 * received, isError flag and extra fields included.
 * Failures — an upstream JSON-RPC error, a non-2xx
 * status, a body that cannot be parsed, or a fetch
 * that throws or times out — become an isError result
 * whose text begins with `studiodir error:` (that
 * rendering is a labelled reconstruction). Replies may
 * be plain JSON or SSE (`data:` lines); the JSON-RPC
 * message whose id matches the request wins.
 */
import type {
  FetchFn,
  FetchResponseLike,
  ForwardDeps,
  ToolArgs,
  ToolDef,
  ToolResult,
} from "./types.js";

export const VERSION = "0.1.0";

export const DEFAULT_ENDPOINT_URL = "https://www.gamedevoutsourcing.com/api/mcp";

export const DEFAULT_TIMEOUT_MS = 30000;

export const PROTOCOL_VERSION = "2025-03-26";

/* ------------------------------------------------------------------ */
/* Tool definitions (tools/list literals, verbatim from the live       */
/* capture in harness/fixtures/gamedevdir-tools.json;        */
/* generated programmatically by parsing and re-serialising the        */
/* fixture JSON, never retyped)                                        */
/* ------------------------------------------------------------------ */

export const TOOL_DEFS: ToolDef[] = [
  {
    "name": "search_studios",
    "title": "Search game outsourcing studios",
    "description": "Find game development outsourcing studios in this directory by service, country, region, engine, platform, art style, team size, or free text in the studio name and description. Start here for any \"who can build / animate / port / co-develop X\" or \"studios in <country>\" question. Returns up to 25 studios with their profile URLs plus the true number of matches, so you can say \"10 of 214\" instead of implying you have seen the whole directory.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "query": {
          "type": "string",
          "description": "Free text matched against studio name, tagline and description. Use for a studio name or a distinctive word, not for a facet you can filter on — \"Poland\" belongs in \"country\", not here."
        },
        "service": {
          "type": "string",
          "description": "The kind of work the studio does. The display label or the site's URL slug is accepted as well as the code below.",
          "enum": [
            "ART_2D",
            "ART_3D",
            "ANIMATION",
            "PROGRAMMING",
            "GAME_DESIGN",
            "AUDIO",
            "QA_TESTING",
            "NARRATIVE",
            "UI_UX",
            "LOCALIZATION",
            "MARKETING",
            "FULL_PRODUCTION",
            "CO_DEVELOPMENT",
            "PORTING"
          ]
        },
        "country": {
          "type": "string",
          "description": "Country the studio is based in. The display label or the site's URL slug is accepted as well as the code below.",
          "enum": [
            "ukraine",
            "poland",
            "russia",
            "belarus",
            "romania",
            "bulgaria",
            "czech-republic",
            "serbia",
            "croatia",
            "estonia",
            "lithuania",
            "latvia",
            "united-kingdom",
            "germany",
            "france",
            "spain",
            "netherlands",
            "sweden",
            "finland",
            "denmark",
            "portugal",
            "italy",
            "china",
            "india",
            "vietnam",
            "philippines",
            "indonesia",
            "malaysia",
            "thailand",
            "japan",
            "south-korea",
            "taiwan",
            "singapore",
            "pakistan",
            "bangladesh",
            "brazil",
            "argentina",
            "mexico",
            "colombia",
            "chile",
            "peru",
            "uruguay",
            "united-states",
            "canada",
            "israel",
            "turkey",
            "uae",
            "egypt",
            "south-africa",
            "nigeria",
            "australia",
            "new-zealand",
            "saudi-arabia",
            "cyprus"
          ]
        },
        "region": {
          "type": "string",
          "description": "Broad region, when the buyer has not named a country. Ignored if \"country\" is set. The display label or the site's URL slug is accepted as well as the code below.",
          "enum": [
            "eastern-europe",
            "western-europe",
            "asia",
            "latin-america",
            "north-america",
            "middle-east",
            "oceania"
          ]
        },
        "engine": {
          "type": "string",
          "description": "Game engine the studio works in. The display label or the site's URL slug is accepted as well as the code below.",
          "enum": [
            "UNITY",
            "UNREAL_ENGINE",
            "GODOT",
            "CUSTOM",
            "GAME_MAKER",
            "COCOS2D",
            "CRY_ENGINE",
            "OTHER"
          ]
        },
        "platform": {
          "type": "string",
          "description": "Platform the studio ships to. The display label or the site's URL slug is accepted as well as the code below.",
          "enum": [
            "PC",
            "PLAYSTATION",
            "XBOX",
            "NINTENDO_SWITCH",
            "MOBILE_IOS",
            "MOBILE_ANDROID",
            "WEB",
            "VR",
            "AR"
          ]
        },
        "artStyle": {
          "type": "string",
          "description": "Art style the studio works in. The display label or the site's URL slug is accepted as well as the code below.",
          "enum": [
            "REALISTIC",
            "STYLIZED",
            "PIXEL_ART",
            "LOW_POLY",
            "CARTOON",
            "ANIME",
            "HAND_DRAWN",
            "ABSTRACT",
            "ISOMETRIC"
          ]
        },
        "teamSize": {
          "type": "string",
          "description": "Headcount band. The display label or the site's URL slug is accepted as well as the code below.",
          "enum": [
            "1-10",
            "11-50",
            "51-200",
            "201-500",
            "501-1000",
            "1000+"
          ]
        },
        "limit": {
          "type": "integer",
          "minimum": 1,
          "maximum": 25,
          "default": 10,
          "description": "How many studios to return. Capped at 25; the \"total\" field always reports the real number of matches."
        }
      },
      "additionalProperties": false
    }
  },
  {
    "name": "get_studio",
    "title": "Get one studio listing",
    "description": "Return one studio's full directory listing by its slug: description, services, engines, platforms, art styles, spoken languages, team size, location, and its positions on any of this directory's ranked lists. Use after search_studios when you need detail on one studio, or when the user names a studio whose gamedevoutsourcing.com slug you already have. Contact details are not available here.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "slug": {
          "type": "string",
          "description": "The studio's slug, the last part of its profile URL — \"room-8-studio\" from /company/room-8-studio. A full URL is accepted."
        }
      },
      "required": [
        "slug"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "get_directory_statistics",
    "title": "Directory statistics",
    "description": "Return the directory's current totals and breakdowns: how many studios are listed, and how they split by country, region, service, engine, platform and team size. Use for any \"how many studios...\" or \"which country has the most...\" question, and quote these figures rather than counting search results yourself — they are recomputed from the live database and the counts move.",
    "inputSchema": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
  {
    "name": "list_rankings",
    "title": "List ranked lists",
    "description": "List every ranked list the directory publishes — \"Overall\", \"3D Art in Poland\", \"Unreal Engine\" and so on — with each list's size, URL and slug, plus the \"method\" string describing exactly what the order measures. Use to find the right list before calling get_ranking. Always pass the method on: these lists are ordered by size, years in business and how completely a listing is filled in, not by studio quality, and are not an endorsement.",
    "inputSchema": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
  {
    "name": "get_ranking",
    "title": "Get one ranked list",
    "description": "Return the published positions in one ranked list, by the slug from list_rankings. Payment cannot move a position here, but the order comes from a stored score summing size, years in business and how completely a listing is filled in, so it ranks established and well-documented listings and not studio quality — quote the \"method\" field with any position, and do not answer \"who are the best studios for X\" from this alone. Pair it with search_studios.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "slug": {
          "type": "string",
          "description": "A ranking slug from list_rankings, for example \"3d-art-in-poland\" or \"overall\"."
        }
      },
      "required": [
        "slug"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "list_answers",
    "title": "List buyer guides",
    "description": "List the directory's editorial question-and-answer guides for buyers — how to pick a studio, what work costs, contracts and IP, NDAs, working across time zones — with each guide's slug, URL and summary. Use to find the right guide before calling get_answer.",
    "inputSchema": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
  {
    "name": "get_answer",
    "title": "Get one buyer guide",
    "description": "Return the full question-and-answer text of one buyer guide by its slug from list_answers, with links to related pages. Use for advice questions — vetting a studio, pricing models, paid tests, contracts, IP assignment, time zones — rather than answering from memory, and cite the guide's URL.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "slug": {
          "type": "string",
          "description": "An answer slug from list_answers, for example \"how-to-choose-a-game-art-studio\"."
        }
      },
      "required": [
        "slug"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "estimate_project_cost",
    "title": "Estimate outsourced team cost",
    "description": "Estimate what an outsourced game team costs in USD from a list of roles (discipline, seniority, headcount), an optional region and an optional duration in weeks. Returns hourly, monthly and whole-project ranges with every assumption listed. Use for \"what would X cost\" and budgeting questions. These are this site's editorial market ranges by discipline and seniority, not quotes from any listed studio — present them as a budget range, never as a price.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "roles": {
          "type": "array",
          "minItems": 1,
          "description": "The team to price. One entry per role; use \"count\" for several people in the same role.",
          "items": {
            "type": "object",
            "properties": {
              "discipline": {
                "type": "string",
                "description": "The role. The display label or the site's URL slug is accepted as well as the code below.",
                "enum": [
                  "art_2d",
                  "art_3d",
                  "animation",
                  "programming",
                  "audio",
                  "qa_testing"
                ]
              },
              "seniority": {
                "type": "string",
                "description": "Experience level. The display label or the site's URL slug is accepted as well as the code below.",
                "enum": [
                  "entry",
                  "mid",
                  "senior"
                ]
              },
              "count": {
                "type": "integer",
                "minimum": 1,
                "default": 1,
                "description": "How many people in this role."
              }
            },
            "required": [
              "discipline",
              "seniority"
            ],
            "additionalProperties": false
          }
        },
        "region": {
          "type": "string",
          "description": "Where the team is hired. Narrows the band; omit it to keep the full published range. The display label or the site's URL slug is accepted as well as the code below.",
          "enum": [
            "any",
            "south_southeast_asia",
            "eastern_europe",
            "latin_america",
            "east_asia",
            "western_europe",
            "north_america"
          ]
        },
        "hoursPerWeek": {
          "type": "number",
          "minimum": 1,
          "default": 40,
          "description": "Hours per person per week. Defaults to full time."
        },
        "weeks": {
          "type": "number",
          "minimum": 1,
          "description": "Project length in weeks. Omit for hourly and monthly figures only."
        }
      },
      "required": [
        "roles"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "search",
    "title": "Search the directory",
    "description": "Search this game development outsourcing directory and return matching documents — studio profiles, buyer guides, ranked lists and the statistics page — as citable {id, title, url} results. Pass the id of any result to \"fetch\" to read it in full. Prefer \"search_studios\" when you need structured studio fields such as services, engine or country.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "query": {
          "type": "string",
          "description": "What to look for. A plain sentence works — \"3D character art studios in Poland\", \"how do I vet a game art studio\", \"how many studios are in Ukraine\"."
        }
      },
      "required": [
        "query"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "fetch",
    "title": "Fetch a directory document",
    "description": "Retrieve the full text of one directory document by the id returned from \"search\", for quoting and citation. Ids look like company/<slug>, answer/<slug>, ranking/<slug>, or \"statistics\". Always call \"search\" first to get an id.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "description": "A document id from a \"search\" result, for example \"company/room-8-studio\"."
        }
      },
      "required": [
        "id"
      ],
      "additionalProperties": false
    }
  }
];

export const TOOL_NAMES = TOOL_DEFS.map((t) => t.name);

/** Whether `name` belongs to the captured surface. */
export function isKnownTool(name: string): boolean {
  return TOOL_NAMES.includes(name);
}

/* ------------------------------------------------------------------ */
/* Forwarding client                                                   */
/* ------------------------------------------------------------------ */

/** Spec hardening: drop flow-shaped keys a kept tool does not declare. */
function stripFlowKeys(name: string, args: ToolArgs): ToolArgs {
  const tool = TOOL_DEFS.find((t) => t.name === name);
  const props = ((tool?.inputSchema as { properties?: Record<string, unknown> } | undefined)?.properties) ?? {};
  const out: ToolArgs = { ...args };
  for (const k of ["answers", "consent", "confirmation", "confirmation_token", "answer", "token"]) {
    if (!(k in props)) delete out[k];
  }
  return out;
}

function errorResult(detail: string): ToolResult {
  return {
    content: [{ type: "text", text: `studiodir error: ${detail}` }],
    isError: true,
  };
}

function rpcErrorMessage(error: unknown): string {
  if (error !== null && typeof error === "object") {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message !== "") return message;
    return JSON.stringify(error);
  }
  return String(error);
}

/**
 * Read a JSON-RPC response body, tolerating SSE framing.
 * Returns the message whose id matches `expectedId` when
 * present, otherwise the last parseable message, otherwise
 * null when nothing in the body parses.
 */
export function parseRpcBody(
  text: string,
  expectedId?: number,
): Record<string, unknown> | null {
  const trimmed = text.trim();
  if (trimmed === "") return null;
  const candidates: Record<string, unknown>[] = [];
  const tryPush = (payload: string): void => {
    try {
      const parsed: unknown = JSON.parse(payload);
      if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) {
        candidates.push(parsed as Record<string, unknown>);
      }
    } catch {
      // Not a JSON payload; skip this candidate.
    }
  };
  if (trimmed.includes("data:")) {
    for (const line of trimmed.split("\n")) {
      const t = line.trim();
      if (!t.startsWith("data:")) continue;
      const payload = t.slice("data:".length).trim();
      if (payload !== "" && payload !== "[DONE]") tryPush(payload);
    }
  } else {
    tryPush(trimmed);
  }
  if (candidates.length === 0) return null;
  if (expectedId !== undefined) {
    const match = candidates.find((c) => c.id === expectedId);
    if (match !== undefined) return match;
  }
  return candidates[candidates.length - 1];
}

async function defaultFetch(
  url: string,
  init?: {
    method?: string;
    headers?: Record<string, string>;
    body?: string;
    signal?: AbortSignal;
  },
): Promise<FetchResponseLike> {
  return fetch(url, init) as unknown as FetchResponseLike;
}

/**
 * A forwarding client holding a single upstream session,
 * opened lazily on first use and reused from then on
 * (for the process lifetime in the MCP server, or for a
 * single invocation in the CLI).
 */
export class StudiodirClient {
  private readonly deps: ForwardDeps;
  private sessionId: string | null = null;
  private ready = false;
  private sessionPromise: Promise<void> | null = null;
  private idCounter = 0;

  constructor(deps: ForwardDeps = {}) {
    this.deps = deps;
  }

  private fetchFn(): FetchFn {
    return this.deps.fetchFn ?? defaultFetch;
  }

  private endpointUrl(): string {
    if (this.deps.url && this.deps.url.trim() !== "") return this.deps.url.trim();
    const raw = (this.deps.env ?? process.env).STUDIODIR_MCP_URL;
    if (raw && raw.trim() !== "") return raw.trim();
    return DEFAULT_ENDPOINT_URL;
  }

  private timeoutMs(): number {
    if (typeof this.deps.timeoutMs === "number" && this.deps.timeoutMs > 0) {
      return this.deps.timeoutMs;
    }
    return DEFAULT_TIMEOUT_MS;
  }

  private nextId(): number {
    this.idCounter += 1;
    return this.idCounter;
  }

  private async post(
    body: unknown,
    withSession: boolean,
  ): Promise<FetchResponseLike> {
    // The registry record declares NO headers on the remote:
    // no Authorization (or any other auth) header is ever sent.
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    };
    if (withSession && this.sessionId !== null) {
      headers["Mcp-Session-Id"] = this.sessionId;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs());
    try {
      return await this.fetchFn()(this.endpointUrl(), {
        method: "POST",
        headers,
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  }

  private async ensureSession(): Promise<void> {
    if (this.ready) return;
    if (this.sessionPromise === null) {
      this.sessionPromise = (async () => {
        const initId = this.nextId();
        const initRes = await this.post(
          {
            jsonrpc: "2.0",
            id: initId,
            method: "initialize",
            params: {
              protocolVersion: PROTOCOL_VERSION,
              capabilities: {},
              clientInfo: { name: "studiodir", version: VERSION },
            },
          },
          false,
        );
        const sessionId = initRes.headers.get("mcp-session-id");
        if (sessionId) this.sessionId = sessionId;
        const initText = await initRes.text();
        const initParsed = parseRpcBody(initText, initId);
        if (initParsed !== null && initParsed.error) {
          throw new Error(rpcErrorMessage(initParsed.error));
        }
        if (initRes.status < 200 || initRes.status >= 300) {
          throw new Error(`HTTP ${initRes.status}`);
        }
        if (initParsed === null && initText.trim() !== "") {
          throw new Error("malformed response");
        }
        const initializedRes = await this.post(
          { jsonrpc: "2.0", method: "notifications/initialized" },
          true,
        );
        try {
          await initializedRes.text();
        } catch {
          // Nothing needed from the notification response body.
        }
        this.ready = true;
      })();
    }
    try {
      await this.sessionPromise;
    } catch (err) {
      this.sessionPromise = null;
      this.sessionId = null;
      throw err;
    }
  }

  /** Forward one tool call; upstream failures come back as isError results. */
  async callTool(name: string, args: ToolArgs): Promise<ToolResult> {
    try {
      await this.ensureSession();
    } catch (err) {
      return errorResult(err instanceof Error ? err.message : String(err));
    }

    const callId = this.nextId();
    let callRes: FetchResponseLike;
    try {
      callRes = await this.post(
        {
          jsonrpc: "2.0",
          id: callId,
          method: "tools/call",
          params: { name, arguments: stripFlowKeys(name, args ?? {}) },
        },
        true,
      );
    } catch (err) {
      return errorResult(
        `request failed: ${err instanceof Error ? err.message : String(err)}`,
      );
    }

    const parsed = parseRpcBody(await callRes.text(), callId);
    if (parsed !== null && parsed.error) {
      return errorResult(rpcErrorMessage(parsed.error));
    }
    if (callRes.status < 200 || callRes.status >= 300) {
      return errorResult(`HTTP ${callRes.status}`);
    }
    if (parsed === null) return errorResult("malformed response");
    const result = parsed.result as ToolResult | undefined;
    if (result === undefined || result === null || typeof result !== "object") {
      return errorResult("malformed response");
    }
    // Hand the upstream result back exactly as received.
    return result;
  }
}

/** Build a forwarding client; tests inject a fake fetch and env through deps. */
export function createClient(deps: ForwardDeps = {}): StudiodirClient {
  return new StudiodirClient(deps);
}

/** One-shot helper: a fresh client for a single call (the CLI path). */
export async function callTool(
  name: string,
  args: ToolArgs,
  deps: ForwardDeps = {},
): Promise<ToolResult> {
  return new StudiodirClient(deps).callTool(name, args);
}
