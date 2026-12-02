# Show Juniper your bike

The page at `/show-juniper-your-bike/` is a remote repair triage. A visitor
starts a camera call with Juniper in the chat widget and shows a bike part;
Juniper names the problem, quotes the repair from the shop's own menu, and books
a workshop drop-off through the shop's MCP server (`../../mcp/test-rides/repairs.mjs`,
served at `/api/repairs/mcp`).

Most visitors have no worn bike part at hand, so there are two other ways in:

- **Phone photos** (`photos/`): a full-screen page of sample close-ups, opened
  by QR code or a copied link and held up to the laptop's webcam. It keeps the
  screen awake with the Screen Wake Lock API and asks for full brightness,
  because a page can't set it. Swipe, tap the sides or use the arrow keys.
- **No phone:** the sample buttons call the widget element's
  `showPicture(url)`, which shows the photo in place of the visitor's camera.
  Without a call yet, the chat offers one and the photo shows once it starts.

| File | What it does |
| --- | --- |
| `page.tsx` | The copy, the QR code (made at build time with `qrcode`) and the snippets |
| `BikeDemo.tsx` | The widget (`../chat-widget/ChatWidgetDemo.tsx`), the phone link and the sample-photo buttons |
| `samples.ts` | The sample photos, their alt text and what a mechanic would see |
| `photos/PhotoViewer.tsx` | The phone page |

Sample photos are in `public/show-juniper-your-bike/samples/`: Wikimedia
Commons photos (CC BY and CC BY-SA), cropped to cut out rulers and logos and
resized to 1600 px. Their credits are in `samples.ts` and shown on the page.
Keep text off them: Juniper should judge the part from what it sees.

## Run it against your own room

1. In Parivox Workspace, make a room **Public** with **A room per visitor**,
   turn on framing, and add `http://localhost:3003` to its allowed parent
   origins. Turn on **Agent vision** for the room.
2. Turn on its chat widget with a CAPTCHA and a daily spend cap. Under **Live
   call**, set **Let visitors switch to a call** to **Voice and camera** and
   let the agent see the camera. Turn on **MCP servers** under the agent tools.
3. Give the room's agent the MCP server `https://your-mcp-host.example/api/repairs/mcp`
   (replace the host with yours) using your demo server's authentication settings, and add vision instructions to its
   prompt, for example the ones shown on the page.
4. From the repository root:

   ```bash
   npm ci
   # Set NEXT_PUBLIC_BIKE_TRIAGE_ROOM_SLUG in the root .env.local before starting.
   # Set NEXT_PUBLIC_SITE_URL to your laptop's LAN URL so the QR code works on your phone.
   npm run dev
   ```

5. Open `http://localhost:3003/show-juniper-your-bike/`.

`showPicture()` needs the Parivox release that adds pictures to widget camera
calls. Check that your Parivox Workspace supports this capability before trying the photo buttons.
