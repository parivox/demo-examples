# Mendy, an AI conflict coach

The page at `/mendy/` embeds the Mendy agent in a chat widget that starts in
text and can switch to a voice call. It shows four agent features working
together: emotion-aware Gemini Live voice tuning, the time left in a session,
chat posts during a call, and long widget calls, in a zero-retention room.

- `page.tsx` holds the copy and the snippet.
- It reuses `../chat-widget/ChatWidgetDemo.tsx` with `call` and
  `transcriptInChat`.

## Run it against your own room

1. Set up the room as in `../chat-widget-voice/README.md`: chat widget and
   CAPTCHA on, **Live call** > **Let visitors switch to a call** set to
   **Voice**, and `http://localhost:3003` in its allowed parent origins. Set
   **Longest call** to the session length you want, and turn on zero retention.
2. Give the room an agent that uses a Gemini realtime voice, with
   **Voice tuning** set in the agent editor and the `post-chat-message` skill.
3. From the repository root:

   ```bash
   npm ci
   # Set NEXT_PUBLIC_MENDY_ROOM_SLUG in the root .env.local before starting.
   npm run dev
   ```

4. Open `http://localhost:3003/mendy/`.
