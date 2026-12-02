# Lantern Bay Bikes test-ride MCP server

The MCP server behind the `/book-a-test-ride/` demo. Lantern Bay Bikes is
fictional; so are the bookings, which expire a day after the ride.

Local endpoints run on port 8787. The repair desk for the bike camera demo uses
`/api/repairs/mcp`; test rides use `/api/test-rides/mcp`. Both are anonymous examples with
in-memory data by default. Cancellation is disabled on the HTTP routes.


| File | What it does |
| --- | --- |
| `tools.mjs` | The test-ride tools and their schemas |
| `shop.mjs` | The fleet, opening hours (from the Juniper knowledge base) and 30-minute slots, in Lantern Bay time (America/Los_Angeles) |
| `server.mjs` | Stateless JSON-RPC: `initialize`, `ping`, `tools/list`, `tools/call`. One POST, one JSON answer |
| `http.mjs` | Routes `POST .../mcp` and `GET .../activity` (the page's feed) |
| `store.mjs` | DynamoDB in production, memory in tests; every row has a TTL |
| `dev-server.mjs` | Local server on port 8787 with the memory store |

Tool failures (a slot just taken, a closed day) come back as ordinary text
starting `Not done:`, not as MCP `isError` results, so the agent can tell the
visitor why.

Limits: 300 bookings a day across all visitors; at most one made-up walk-in
rider per slot keeps the calendar from looking empty.

```bash
npm run test:mcp   # unit tests, no AWS needed
npm run mcp:dev    # http://localhost:8787/api/test-rides/mcp
```
