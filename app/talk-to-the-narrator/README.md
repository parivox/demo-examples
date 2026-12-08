# Talk to the narrator

The page at `/talk-to-the-narrator/` shows a developer building their own
voice agent on Parivox and placing it in their own page. A listener plays one
chapter of *The Keeper of Kenwood* ("Birth of a Town"), pauses it, and asks the
narrator about what they just heard. The narrator answers from what the
listener has heard so far, plus a small knowledge base on Kenwood history.
When the listener is done, the narrator calls the page's `return_to_story`
action and the chapter picks up a few seconds before the point where it paused.

The full production story is at
[keeper-of-kenwood.parivox.net](https://keeper-of-kenwood.parivox.net).

- `page.tsx` holds the copy and the snippets.
- `NarratorDemo.tsx` is the player. It asks the backend for a session, joins
  the LiveKit room with `livekit-client`, shows captions from
  `lk.transcription`, follows the agent through the `lk.agent.state`
  attribute, and listens for `nexus.page-action` messages.
- The chapter, its cues, and two recorded follow-up answers are in
  `../../public/talk-to-the-narrator/`. A recorded answer plays with no agent;
  "Ask a follow-up" then starts a session with that answer in context, and the
  narrator skips its greeting.
- `../../server/narrator/` is the backend. It holds the developer key, so the
  browser never sees it.

## How a session starts

1. The page posts `{episodeId, episodeVersion, positionSeconds, followUpId?}`
   to `/api/narrator/session`.
2. The backend checks its limits, creates a LiveKit room in the developer's own
   LiveKit project with a five-minute deadline, and calls Parivox
   `POST /api/v1/agent-dispatches` with the narrator agent and a `context`
   built from the passages the listener has heard.
3. It returns a short-lived LiveKit token for the listener. The listener can
   speak but cannot publish data, so only the agent can send page actions.

## Run it against your own account

You need a Parivox account with a LiveKit Cloud project configured, and a
developer key.

1. Import `bundle.yaml`: open **Import from File** in Parivox and choose it, or
   ask an MCP client connected to Parivox to import it. The import shows the
   new agent id (`NARRATOR_AGENT_ID`).
2. Start the backend with your keys, as `../../server/narrator/README.md`
   describes (`npm run narrator:dev`).
3. Set `NEXT_PUBLIC_NARRATOR_API_URL=http://localhost:8788/api/narrator/session`
   in `.env.local`, run `npm run dev`, and open
   `http://localhost:3003/talk-to-the-narrator/`.

Voice sessions are metered on your account. Importing the file again updates
the same agent; `remove_bundle` with `parivox-demos/talk-to-the-narrator`
deletes it.

## Using your own story

Replace the audio, `episode.json` (in both `public/talk-to-the-narrator/` and
`server/narrator/`; a test checks that they match), and the knowledge
documents in `bundle.yaml`. Bump `version` in `episode.json` when the text
changes, so the backend rejects a page that still has the old cues.
