# Chat widget with CAPTCHA

The page at `/chat-widget/` embeds a Parivox room's agent as a text chat, with
Cloudflare Turnstile run before every chat.

- `page.tsx` holds the copy and the embed snippet.
- `ChatWidgetDemo.tsx` loads `https://rooms.parivox.net/embed/permanent-room.js`
  and adds `<nexus-permanent-room mode="chat">`, then shows the element's
  `nexus-room-chat-*` events as a status line.

## Run it against your own room

1. In Parivox, open your room's settings. Make it public, with a meeting per
   visitor. Under **Framing**, turn on **Enable secure framing** and add
   `http://localhost:3003` to **Allowed parent origins**. Turn on **Turn on the
   chat widget** and **Ask visitors to pass a CAPTCHA before each chat**.
2. From the repository root:

   ```bash
   npm ci
   # Set NEXT_PUBLIC_CHAT_WIDGET_ROOM_SLUG in the root .env.local before starting.
   npm run dev
   ```

3. Open `http://localhost:3003/chat-widget/`.

Turnstile runs inside the chat panel, which is served from the Parivox rooms
domain, so you don't need your own Turnstile keys.
