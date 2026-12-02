# Chat widget with a voice call

The page at `/chat-widget-voice/` builds on `/chat-widget/`: the same text chat
with Cloudflare Turnstile, plus a live call. A visitor can switch the chat to a
voice call with the agent on the same connection, and back.

- `page.tsx` holds the copy and the snippets.
- It reuses `../chat-widget/ChatWidgetDemo.tsx` with `call` (shows the
  `nexus-room-chat-upgrade` and `-downgrade` events), `zoom` (sets
  `zoom="on"`) and `transcriptInChat` (sets `transcript-in-chat="on"`, so the
  call's spoken turns appear in the chat as bubbles with a mic mark). The Talk
  button is the widget's own, inside the open chat.

## Run it against your own room

1. Set up the room as in `../chat-widget/README.md`. Then, in the chat widget
   settings under **Live call**, set **Let visitors switch to a call** to
   **Voice**. Leave guest microphones on in the room's features.
2. From the repository root:

   ```bash
   npm ci
   # Set NEXT_PUBLIC_CHAT_WIDGET_VOICE_ROOM_SLUG in the root .env.local before starting.
   npm run dev
   ```

3. Open `http://localhost:3003/chat-widget-voice/`. Browsers allow the
   microphone on `localhost` without HTTPS.
