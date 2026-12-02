# Escalate to the on-call team

The page at `/escalate-to-human/` shows the **Escalate to Human** skill: an
agent hands a conversation to whoever on a ring team answers first. The demo
agent is in **practice mode**, so nobody is rung; the agent explains what would
happen instead.

- `page.tsx` holds the copy and the skill configuration snippet.
- It reuses `../chat-widget/ChatWidgetDemo.tsx` with `call` and
  `transcriptInChat`, like the voice call demo. All escalation behaviour is in
  the agent's skill settings, not in this repository.

## Run it against your own room

1. Copy your agent (or create one) and add the **Escalate to Human** skill.
   Write an **Escalation policy**, and turn on **Practice mode**. A ring team
   is optional in practice mode.
2. Use the agent in a room set up as in `../chat-widget-voice/README.md`.
3. From the repository root:

   ```bash
   npm ci
   # Set NEXT_PUBLIC_ESCALATION_ROOM_SLUG in the root .env.local before starting.
   npm run dev
   ```

4. Open `http://localhost:3003/escalate-to-human/` and ask for a person.

Turn practice mode off only on an agent whose ring team has agreed to be rung,
and never on a public page.
