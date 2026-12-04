# Translated video call

The page at `/translate/` embeds a public, per-visitor Parivox room with live
translation. A visitor starts a call, sends the invite link, and the person who
opens it joins the same call; each hears the other in their own language.

- `TranslatedCallDemo.tsx` reads `?meeting=` from the page URL. Without it the
  embed shows the room's start page; with it the embed gets `meeting-id` and
  opens that call. It also shows the invite link once the embed reports
  `nexus-permanent-room-meeting-started`.
- `../components/PermanentRoomEmbed.tsx` passes `meeting-id` and `invite-url`
  to `<nexus-permanent-room>`. `invite-url` is this page with
  `?meeting={meetingId}`, so **Copy Guest Link** inside the call points here
  too. Parivox only accepts an `invite-url` on the embedding page's own origin.
- For a guest who opens an invite link on desktop (a viewport wider than
  760px with a mouse or trackpad), the page expands the room as soon as
  `nexus-permanent-room-meeting-started` fires, the same as pressing the
  expand button in the room's top-right corner, so a two-way video call has
  room. It calls `expand()` on the element. The person who starts the call
  stays embedded, so the invite link below the status line stays in view.
  Phones and tablets keep the embedded size.
- A guest who opens an invite link is scrolled straight to the room, which
  sits halfway down the page, on any device.

## Room settings

In the room editor (or through the API):

- **Public**, **A room per visitor**, and a low **Maximum concurrent rooms**
  (for example 3).
- **Live translation** on, camera and microphone on.
- **Visitors can invite others** on (under Meeting display; it needs guests to
  have the attendees panel).
- **Maximum people per meeting**: 2.
- Zero retention on, and a 15-minute session length for public visitors.
- Framing on, with `https://your-site.example` (and `http://localhost:3003` for
  local testing) in the allowed parent origins.

## Run it against your own room

```bash
npm ci
# Set NEXT_PUBLIC_TRANSLATE_ROOM_SLUG in the root .env.local before starting.
npm run dev
```

Open `http://localhost:3003/translate/`, start a call, and open the invite
link in another browser.
