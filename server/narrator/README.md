# Narrator backend

The backend for `/talk-to-the-narrator/`. It is the only part of the demo that
holds secrets: the Parivox developer key and the LiveKit API key and secret.
One route, `POST /api/narrator/session`, starts a listener's session:

- `context.mjs` checks the request against `episode.json` (episode, version,
  position, follow-up) and builds the agent's `context`: the story title, the
  listener's position, and the most recent passages they heard, kept inside
  Parivox's context limits (20 entries, 500 characters each, 5 KB in all).
- `livekit.mjs` signs LiveKit access tokens and calls the RoomService API, with
  no dependencies.
- `session.mjs` applies the limits (6 sessions an hour per address, 200 a day
  in all), creates a room with a five-minute deadline, dispatches the agent
  through `POST /api/v1/agent-dispatches`, and returns a two-minute token for
  the listener. `sweepRooms` deletes `narrator-` rooms that ran past their
  time.
- `index.mjs` is the AWS Lambda handler used for demo.parivox.net. It reads the
  secret `parivox-demos/narrator` from Secrets Manager, counts limits in
  DynamoDB, and runs the sweep once a minute (see `infra/template.yaml`).
- `dev-server.mjs` runs the same session code locally, with limits in memory.

## Run it locally

From the repository root, with the values from your own account:

```bash
export NARRATOR_AGENT_ID=...      # shown when you import bundle.yaml
export PARIVOX_API_KEY=...        # a developer key with agents:dispatch
export LIVEKIT_URL=wss://....livekit.cloud
export LIVEKIT_API_KEY=...
export LIVEKIT_API_SECRET=...
npm run narrator:dev               # http://localhost:8788/api/narrator/session
```

The LiveKit project must be the same one configured in your Parivox account,
since the agent joins rooms there. Keep these values out of `.env.local` and
out of anything that reaches the browser.

`npm run test:mcp` runs the tests in `narrator.test.mjs` along with the
test-ride server's tests.
