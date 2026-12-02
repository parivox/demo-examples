/**
 * What the page shows beside the room. Harbor Parts Supply's agent runs on a
 * private network, so the page cannot fetch these live: they are copied from
 * the agent itself (parivox-a2a-examples/agents/harbor-parts-supply, app/card.py
 * and app/catalog.py) for the question in the Try it steps. Regenerate them if
 * the agent's card or catalog changes.
 */

export const HARBOR_AGENT_CARD = {
  name: "Harbor Parts Supply",
  description:
    "Parts desk for Harbor Parts Supply, a (fictional) bicycle parts distributor. Finds compatible parts for a bike, checks stock at two warehouses, and returns a quote with price and delivery time.",
  supportedInterfaces: [
    {
      url: "https://harbor-agent.example/",
      protocolBinding: "JSONRPC",
      protocolVersion: "1.0",
    },
  ],
  version: "0.1.0",
  capabilities: {
    streaming: true,
    extensions: [
      {
        uri: "https://parivox.net/a2a/extensions/duration/v1",
        description: "Typical wall-clock duration of a task on this deployment, in seconds.",
        params: { typicalSeconds: 21.0 },
      },
    ],
  },
  securitySchemes: {
    apiKey: { apiKeySecurityScheme: { location: "header", name: "X-API-Key" } },
  },
  securityRequirements: [{ schemes: { apiKey: {} } }],
  defaultInputModes: ["text/plain"],
  defaultOutputModes: ["text/markdown"],
  skills: [
    {
      id: "parts-quote",
      name: "Parts quote",
      description:
        "Quote a replacement part for a bike: compatible part, trade price, stock, delivery time and a compatibility note. Name the part and the bike's brand, model and year.",
      tags: ["parts", "quote", "stock", "bicycles"],
      examples: [
        "Motor controller for a 2021 Driftwood Haul cargo bike.",
        "Brake pads for a 2023 Kestrel Swift e-bike, quantity 2.",
      ],
      inputModes: ["text/plain"],
      outputModes: ["text/markdown"],
    },
  ],
};

export type TaskEvent = { at: string; kind: string; text: string };

/** One task for the Try it question, with the agent's default 4-second steps. */
export const HARBOR_TASK_EVENTS: TaskEvent[] = [
  { at: "0 s", kind: "SendStreamingMessage", text: "Juniper: “Motor controller for a 2021 cargo bike. Price and delivery time?”" },
  { at: "0 s", kind: "task", text: "Task created: SUBMITTED" },
  { at: "0 s", kind: "WORKING", text: "Started (no message, so nothing in the chat)" },
  { at: "4 s", kind: "WORKING", text: "Reading the request" },
  { at: "8 s", kind: "WORKING", text: "Matching the bike: 2021 cargo bike" },
  { at: "12 s", kind: "WORKING", text: "2 compatible motor controllers found" },
  { at: "16 s", kind: "WORKING", text: "Checking stock at the Bayside and Valley warehouses" },
  { at: "20 s", kind: "WORKING", text: "Preparing the quote" },
  {
    at: "20 s",
    kind: "artifact",
    text: "quote.md: Driftwood DC-48 controller, $189.00, 3 in stock at Bayside, arrives in 1 business day; alternative DC-48X needs an adapter on 2019 to 2021 frames",
  },
  { at: "20 s", kind: "COMPLETED", text: "Juniper tells you the quote" },
];
