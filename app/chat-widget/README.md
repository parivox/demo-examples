# Chat widget with CAPTCHA

The page at `/chat-widget/` embeds a Parivox room's agent as a text chat, with
Cloudflare Turnstile run before every chat.

- `page.tsx` holds the copy and the embed snippet.
- `ChatWidgetDemo.tsx` loads `https://rooms.parivox.net/embed/permanent-room.js`
  and adds `<nexus-permanent-room mode="chat">`, then shows the element's
  `nexus-room-chat-*` events as a status line.

## Run it against your own room

`bundle.yaml` in this folder sets up everything the page needs in your Parivox
account: Juniper, with the shop facts in its knowledge base, and a public room
with the chat widget and CAPTCHA turned on. Set it up in one of two ways:

- **Set up this demo:** open
  [parivox.net/import with this file](https://parivox.net/import?bundle=https://raw.githubusercontent.com/parivox/demo-examples/main/app/chat-widget/bundle.yaml),
  or open **Import from File** in Parivox and choose `bundle.yaml`.
- **From an MCP client** connected to Parivox, ask: "Import the Parivox bundle
  in app/chat-widget/bundle.yaml into my account." The client reads the file
  and calls `import_bundle`.

The import asks for **siteOrigin**, the site that shows the widget. Keep
`http://localhost:3003` for local development.

When it finishes, it shows the room slug. Then, from the repository root:

```bash
npm ci
# Put the slug in the root .env.local as NEXT_PUBLIC_CHAT_WIDGET_ROOM_SLUG.
npm run dev
```

Open `http://localhost:3003/chat-widget/`. Importing the file again updates
the same agent and room; `remove_bundle` with `parivox-demos/chat-widget`
deletes them.

To set up a room by hand instead: make it public, with a meeting per visitor.
Under **Framing**, turn on **Enable secure framing** and add
`http://localhost:3003` to **Allowed parent origins**. Turn on **Turn on the
chat widget** and **Ask visitors to pass a CAPTCHA before each chat**.

Chats are metered on your account; the room caps widget spend at $5 a day,
which you can change in the room's chat widget settings.

Turnstile runs inside the chat panel, which is served from the Parivox rooms
domain, so you don't need your own Turnstile keys.
