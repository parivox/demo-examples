# Call me, with an AI answering machine

The page at `/call-me/` frames a Parivox room's Call Me page
(`/framed/call-me/<slug>`). A visitor presses **Call Dana**, passes an
invisible Cloudflare Turnstile check, hears ringback for the room's ring
duration, and the room's answering-machine agent picks up and takes a message.
The room's owner gets a missed-call email when the call ends.

- `CallMeDemo.tsx` builds the framed URL from this page's origin and mounts the
  iframe with `allow="microphone; autoplay"`.
- `page.tsx` holds the copy and the snippets.

The demo owner has no device that rings, so the machine answers every call.
That relies on Parivox answering with the machine when nobody can be rung,
rather than refusing the call.

## Run it against your own room

1. Create a room with **Public** access and a room per visitor, with the
   microphone on. Turn on **Call Me**, set **Ring duration** to 10 seconds, pick
   an agent under **Answering machine** (instructions below), and turn on
   **Ask callers to pass a CAPTCHA before each call**. Keep the room's meetings
   (not zero retention).
2. Under the room's framing settings, add `http://localhost:3003` (and your
   production origin) to the allowed parent origins.
3. From the repository root:

   ```bash
   npm ci
   # Set NEXT_PUBLIC_CALL_ME_ROOM_SLUG in the root .env.local before starting.
   npm run dev
   ```

4. Open `http://localhost:3003/call-me/`.

The Call me page shows the first name on the room owner's Parivox account.

## The assistant's instructions

The agent can't hang up, so it has to close the call by telling the caller they
can hang up. Calls are anonymous, so it asks for a name. A starting point:

```text
You are Dana Ortiz's assistant. Dana is an independent bike fitter at Lantern
Bay Bikes and is with a client right now. You answer Dana's calls when Dana
can't pick up.

Say you are Dana's AI assistant and that Dana can't come to the phone. Ask for:
1. the caller's name,
2. a callback number or email,
3. what the call is about, in a sentence or two.

Read the callback number back digit by digit and ask the caller to confirm it.
If they ask about bike fitting, you may say a standard fit takes about 90
minutes; don't quote prices or book appointments. When you have the message,
say Dana will get it today, thank them, and tell them they can hang up now.
Keep every reply to one or two short sentences. Never ask for payment details
or anything sensitive.
```
