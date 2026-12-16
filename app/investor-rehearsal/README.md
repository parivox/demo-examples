# Investor rehearsal

The page at `/investor-rehearsal/` embeds two public, per-visitor Parivox rooms
where a founder rehearses an investor answer out loud and a coach reviews it:

- **Solo**: Morgan, an AI practice investor, asks; Coach reviews.
- **Partner**: a person plays the investor through an invite link; Coach
  reviews both of you.

After a review, the founder says "Yes" and retries the same question, and the
second report compares the two takes.

- `page.tsx` holds the copy and the step-by-step script.
- `RehearsalDemo.tsx` switches between the rooms, reads `?meeting=` for an
  invited investor and shows the invite link, like `../translate/`. On desktop
  it expands the room over the page once a call starts, so the chat panel
  (where the report link appears) has room.
- `bundle.yaml` holds both agents and both rooms.
- The coaching server is in `../../mcp/investor-rehearsal/`.

The coaching rules adapt [Quiet Confidence
v3.5](https://github.com/storied-inc/quiet-confidence) by Michael Margolis,
© 2026 Get Storied, Inc., [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
Independent Parivox demo, not endorsed by Storied.

## Room settings

`bundle.yaml` sets these. In the room editor (or through the API):

- **Public**, **A room per visitor**, **Maximum concurrent rooms** 2, and a
  **daily spending limit** for visitors.
- Zero retention on, and a 15-minute session length for public visitors.
- Chat on for guests: the report link is posted in the meeting chat.
- Agents start quiet. Partner: **Maximum people per meeting** 2 and
  **Visitors can invite others** on. Solo: 1 person.
- Framing on, with your site's origin (and `http://localhost:3003` for local
  testing) in the allowed parent origins.

## What runs where

In the hosted demo, the turn-taking is run by the Parivox agent worker for the
two demo rooms: it listens to the captions, notices "That makes sense" or
"Review now", calls the coaching server's `review_rehearsal` tool, has Coach
speak the review, posts the report link, and on "Yes" asks Morgan to repeat the
question. Imported rooms get the same agents, prompts and coaching tools, but
not those automatic turns: ask Coach for a review yourself.

## Run it against your own rooms

1. Import `bundle.yaml` (the page has an **Import into Parivox** button), or
   create the agents and rooms by hand with the settings above. To use your own
   coaching server, change the Coach agent's MCP server (see
   `../../mcp/investor-rehearsal/README.md`).
2. From the repository root:

   ```bash
   npm ci
   # Set NEXT_PUBLIC_REHEARSAL_SOLO_ROOM_SLUG and
   # NEXT_PUBLIC_REHEARSAL_PARTNER_ROOM_SLUG in the root .env.local first.
   npm run dev
   ```

3. Open `http://localhost:3003/investor-rehearsal/`. For the Partner room,
   open the invite link in another browser.
