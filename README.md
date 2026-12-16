# Parivox demos

These examples show how to embed a Parivox agent or room in a website. Try the hosted versions at [demo.parivox.net](https://demo.parivox.net/).

## Start with the text chat widget

1. In Parivox Workspace, create a room with an agent. Set access to **Public**, select **A room per visitor**, and turn on **Enable secure framing**. Add the exact origin `http://localhost:3003` to **Allowed parent origins**.
2. Turn on **Turn on the chat widget** and **Ask visitors to pass a CAPTCHA before each chat**. For a public room, configure a daily spend limit appropriate to your account.
3. Save this as `index.html`, replace `your-room-slug`, and serve the folder. From that folder, run `python -m http.server 3003 --bind 127.0.0.1` (use `python3` if that is your Python command).

```html
<!doctype html>
<html lang="en">
  <meta charset="utf-8">
  <title>My Parivox chat</title>
  <script src="https://rooms.parivox.net/embed/permanent-room.js" defer></script>
  <nexus-permanent-room
    mode="chat"
    room-slug="your-room-slug"
    placement="bottom-right">
  </nexus-permanent-room>
</html>
```

Open [localhost:3003](http://localhost:3003) and start a chat. After the CAPTCHA check, the agent should answer a text message. For React, see [`ChatWidgetDemo.tsx`](app/chat-widget/ChatWidgetDemo.tsx) and the [chat widget setup](app/chat-widget/README.md). For a hosted embed, allow its exact HTTPS origin in the room settings.

## Run the examples locally

Use Node.js 22 or later. Copy `.env.local.example` to `.env.local` using your file manager, `cp .env.local.example .env.local` in Bash, or `Copy-Item .env.local.example .env.local` in PowerShell. Enter your own room slug or line number for the demo you want to run. Every `NEXT_PUBLIC_*` value is browser-visible. Keep credentials on a server.

```sh
npm ci
npm run dev
```

Open [localhost:3003](http://localhost:3003). The READMEs below show the Parivox Workspace settings each example needs. A demo without a configured room or line shows setup instructions.

| Demo | What you configure |
| --- | --- |
| [Text chat](app/chat-widget/README.md) | Import `bundle.yaml`, or set up a public room, framing, widget and CAPTCHA |
| [Chat with live voice](app/chat-widget-voice/README.md) | Text widget plus voice calls |
| [Test-ride booking](app/book-a-test-ride/README.md) | Chat agent with the test-ride MCP server |
| [Mendy coach](app/mendy/README.md) | Gemini realtime voice, coach agent and zero-retention room |
| [Escalate to a human](app/escalate-to-human/README.md) | Escalation skill in practice mode |
| [Talk to the narrator](app/talk-to-the-narrator/README.md) | Import `bundle.yaml`, then run the backend with your developer key and LiveKit project |
| [Call Juniper](app/call-juniper/README.md) | Inbound phone line with the agent answering |
| [Call Me](app/call-me/README.md) | CAPTCHA and answering-machine agent |
| [Join from your phone](app/call-my-phone/README.md) | Outbound phone support and a verified visitor number |
| [Translated video call](app/translate/README.md) | Translation and per-visitor room with invitations |
| [A2A supplier handoff](app/a2a-supplier/README.md) | An agent with a reachable A2A supplier |
| [Bike camera and repairs](app/show-juniper-your-bike/README.md) | Camera, vision, and the repair MCP server |
| [Investor rehearsal](app/investor-rehearsal/README.md) | Import `bundle.yaml`: two agents, a solo and a partner room, and the coaching MCP server |

Run `npm run mcp:dev` in a second terminal for the two booking examples. Their activity feeds default to the local server on port 8787. The hosted Parivox agent needs its own reachable HTTPS MCP URL. Use disposable demo data in any reachable test instance. Plan on authentication, per-user authorization and data isolation, throttles, and retention controls before adapting a booking server for real customers. See the [MCP server README](mcp/test-rides/README.md).

## Check and preview a build

```sh
npm run typecheck
npm run test:mcp
npm run build
```

The build outputs a static site in `out/`. Stop the development server and run `python -m http.server 3003 --bind 127.0.0.1 --directory out` to preview it. Serve folder routes from their `index.html` files when hosting. Set `NEXT_PUBLIC_SITE_URL` before the build if the bike-demo QR code should point visitors to a different origin.

## License

See [LICENSE](LICENSE) for the Parivox example code and docs and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for the sample photos and branding.
