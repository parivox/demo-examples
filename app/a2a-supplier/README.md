# A2A supplier hand-off

The page at `/a2a-supplier/` embeds a room whose agent, Juniper of the fictional
Lantern Bay Bikes, hands parts questions to **Harbor Parts Supply**, a separate
A2A agent, with Parivox's `delegate_task` tool. Harbor's agent is
[`harbor-parts-supply`](https://github.com/parivox/parivox-a2a-examples/tree/main/agents/harbor-parts-supply)
in `parivox-a2a-examples`.

- `page.tsx` holds the copy and embeds the room with `../components/PermanentRoomEmbed.tsx`.
- `harbor.ts` is the Agent Card and a sample task shown beside the room. The
  agent runs on a private network, so these are copied from it rather than
  fetched; regenerate them if its card or catalog changes.

A2A delegation is not available in the chat widget, so this demo uses an
embedded room (voice and text), not the widget.

## Run it against your own room

1. Run an A2A agent Parivox can reach. To try Harbor's locally:

   ```bash
   git clone https://github.com/parivox/parivox-a2a-examples
   cd parivox-a2a-examples
   docker compose up harbor-parts-supply   # http://localhost:8081
   ```

   A Parivox agent can only reach it once it is on a network Parivox can call;
   see the agent's README for the AWS deployment.
2. In Parivox Workspace, give an agent an **A2A Agents** entry with **Agent
   Type** set to **Task**, the agent's endpoint URL, and a description such as
   "Quotes bike parts: compatible part, price, stock and delivery time. Name the
   part and the bike's brand, model and year." In **LLM Instructions**, say when
   to hand work to it, for example: "When a customer needs a replacement part,
   ask for the bike's brand, model and year if you don't have them, then hand the
   request to Harbor Parts Supply with delegate_task. Keep talking with the
   customer while you wait (pickup, delivery, a loaner bike)."
3. Make a room **Public** with **A room per visitor**, add the agent, turn on
   framing and add `http://localhost:3003` to the allowed parent origins.
4. From the repository root:

   ```bash
   npm ci
   # Set NEXT_PUBLIC_A2A_SUPPLIER_ROOM_SLUG in the root .env.local before starting.
   npm run dev
   ```

5. Open `http://localhost:3003/a2a-supplier/`.
