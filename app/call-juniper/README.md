# Call Juniper on a real phone number

The page at `/call-juniper/` publishes a phone number answered by Juniper, the
Lantern Bay Bikes agent. It has no embed: the whole demo is a Parivox room with
an agent-answered phone line.

- `page.tsx` holds the copy and the phone line settings snippet.
- `NEXT_PUBLIC_JUNIPER_PHONE_NUMBER` (E.164) sets the number shown; the default
  is intentionally unset in a local copy.

## The demo room

Room **Lantern Bay Bikes Phone** (slug `your-room-slug`), owned by the
demo owner account:

- Public, **Meeting Mode**: **A room per visitor**.
- Default agent: Juniper (the same agent as the chat widget demos).
- Zero retention on, so the meeting record is deleted when each call ends.
- **Phone Line**: the demo Twilio number, **Ask callers for a passcode** off,
  **Agent answers calls** on, **Longest call** 5 minutes, **Agent calls at
  once** 3, **Daily spending limit for agent calls** $5. Outgoing calls off.

A number belongs to one room, so this is its own room rather than the chat
widget's. In Twilio, leave the number's Voice URL and status callback for
Parivox to set: attaching the number in the Phone Line section does it.

## Run it with your own number

1. Buy a voice-capable Twilio number and connect your Twilio account in
   Parivox (Settings → Twilio).
2. Set up a room as above with your own agent, and attach your number in its
   **Phone Line** section.
3. Call the number. The room's **View call activity** window shows each call.
4. To show your number on a local copy of this page:

   ```bash
   npm ci
   echo "NEXT_PUBLIC_JUNIPER_PHONE_NUMBER=+15551230100" >> .env.local
   npm run dev
   ```

   Then open `http://localhost:3003/call-juniper/`.

Agent-answered lines need Parivox's own LiveKit project and an upgraded
(non-trial) Twilio account: a trial account rejects calls from numbers it
hasn't verified.
