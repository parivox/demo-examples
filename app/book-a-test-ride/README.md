# Book a test ride

The page at `/book-a-test-ride/` shows an agent acting through a developer's
own API. Juniper, the Lantern Bay Bikes agent, books free test rides through
the shop's MCP server in `../../mcp/test-rides/`, by text or voice, and the
page lists every tool call that server answers.

- `page.tsx` holds the copy and the snippets.
- It reuses `../chat-widget/ChatWidgetDemo.tsx` with `call` and
  `transcriptInChat`, as the voice demo does.
- `ToolCallFeed.tsx` polls `GET /api/test-rides/activity` every 4 seconds
  while the page is visible. The server shows tool names, outcomes, and timing for the last two hours.

## Run it against your own room

`bundle.yaml` in this folder sets up everything the page needs in your Parivox
account: Juniper, with the test-rides MCP server attached, and a public room
with the chat widget and voice calls turned on. Set it up in one of two ways:

- **Set up this demo:** open
  [parivox.net/import with this file](https://parivox.net/import?bundle=https://raw.githubusercontent.com/parivox/demo-examples/main/app/book-a-test-ride/bundle.yaml),
  or open **Import from File** in Parivox and choose `bundle.yaml`.
- **From an MCP client** connected to Parivox, ask: "Import the Parivox bundle
  in app/book-a-test-ride/bundle.yaml into my account." The client reads the
  file and calls `import_bundle`.

The import asks for two things:

- **mcpBaseUrl**: where your test-rides MCP server runs. Keep
  `https://demo.parivox.net` to use the hosted demo server, or give your own
  HTTPS deployment of `../../mcp/test-rides/`. Use fictional bookings with the shared hosted server.
- **siteOrigin**: the site that shows the widget. Keep
  `http://localhost:3003` for local development.

When it finishes, it shows the room slug. Then, from the repository root:

```bash
npm ci
# Set NEXT_PUBLIC_TEST_RIDE_ROOM_SLUG in .env.local to the imported slug.
# Set NEXT_PUBLIC_TEST_RIDES_API_URL to the same MCP base, plus /api/test-rides.
# For the hosted server: https://demo.parivox.net/api/test-rides
npm run dev
```

Open `http://localhost:3003/book-a-test-ride/`. Importing the file again
updates the same agent and room; `remove_bundle` with
`parivox-demos/book-a-test-ride` deletes them.

Widget voice calls are metered on your account; the room caps widget spend at
$5 a day, which you can change in the room's chat widget settings.

To test the server from your own machine, run `npm run mcp:dev` (in-memory,
port 8787). An agent in Parivox cannot reach `localhost`. For an end-to-end
test against your own server, expose it through HTTPS with a tunnel or a
deployment, and use that address for the bundle and the activity feed.
