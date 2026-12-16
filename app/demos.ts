/**
 * The demo directory. Each demo has its own page at /<slug>/ and its source in
 * this repository. Keep slugs stable: parivox.net links to them.
 */

const sourceUrlValue = process.env.NEXT_PUBLIC_DEMO_SOURCE_URL?.trim().replace(/\/+$/, "") ?? "";
export const REPO_URL = /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+$/.test(sourceUrlValue) ? sourceUrlValue : "";

export const SOURCE_REF = process.env.NEXT_PUBLIC_DEMO_SOURCE_REF || "main";

export type Demo = {
  slug: string;
  title: string;
  /** The real-world problem, one sentence. */
  problem: string;
  /** How Parivox solves it, one sentence. */
  solution: string;
  tags: string[];
  /** Path of the demo's code in this repository. */
  sourcePath: string;
};

export const DEMOS: Demo[] = [
  {
    slug: "chat-widget",
    title: "AI chat on your website, protected from bots",
    problem:
      "A public AI chat box answers anyone, including scripts, and every bot conversation burns model spend.",
    solution:
      "Two lines of HTML add a Parivox agent as a text chat. Cloudflare Turnstile checks each visitor before a chat starts, and a daily cap bounds what the agent can spend.",
    tags: ["Chat widget", "CAPTCHA", "Embed"],
    sourcePath: "app/chat-widget",
  },
  {
    slug: "chat-widget-voice",
    title: "Let website visitors talk to your AI agent, not just type",
    problem:
      "Some questions are faster to say than to type, but a voice agent on a public page is open to everyone and costs far more per minute than text.",
    solution:
      "The same chat widget gets a Talk button. A visitor who passed the CAPTCHA can switch the chat to a voice call on the same connection, with call length, calls at once and spend all capped by the room.",
    tags: ["Chat widget", "Voice", "Live call"],
    sourcePath: "app/chat-widget-voice",
  },
  {
    slug: "book-a-test-ride",
    title: "An agent that books through your own API",
    problem:
      "An AI agent that can only answer questions sends customers to a form to book, because your calendar and rules live in your own systems.",
    solution:
      "Juniper books free test rides at a made-up bike shop through the shop's own MCP server, by text or voice. The shop's code decides what's free; a live list shows every tool call.",
    tags: ["MCP", "Chat widget", "Voice"],
    sourcePath: "app/book-a-test-ride",
  },
  {
    slug: "mendy",
    title: "A private AI coach that hears how you feel, not just what you say",
    problem:
      "People facing a hard conversation rarely have a skilled coach on hand, and a voice bot that talks over pauses, reads links aloud and keeps transcripts is the wrong tool for it.",
    solution:
      "Mendy, a Parivox agent, coaches by text or voice: it responds to tone of voice, knows the time left, posts links in the chat while it talks, and its room keeps nothing after the session.",
    tags: ["Voice", "Gemini Live", "Zero retention"],
    sourcePath: "app/mendy",
  },
  {
    slug: "escalate-to-human",
    title: "Hand a conversation to whoever is on call",
    problem:
      "Some conversations need a person right away, but paging one named person fails when they're busy, and testing escalation on a live team wakes people up.",
    solution:
      "An escalation policy tells the agent when to hand over. It rings the whole on-call team at once and the first to answer joins with a summary. Practice mode tests it without ringing anyone.",
    tags: ["Escalation", "Voice", "Practice mode"],
    sourcePath: "app/escalate-to-human",
  },
  {
    slug: "talk-to-the-narrator",
    title: "Talk to the narrator of an audio story",
    problem:
      "A recorded story or lesson is one-way: a listener with a question has to stop, search elsewhere and find their place again.",
    solution:
      "Pause the Keeper of Kenwood at any point and ask its narrator about what you just heard. Your own backend starts a Parivox agent that knows exactly how far you got, and the agent sends you back to the story when you're ready.",
    tags: ["Agent dispatch API", "Voice", "Page actions"],
    sourcePath: "app/talk-to-the-narrator",
  },
  {
    slug: "call-juniper",
    title: "Call an AI agent on a real phone number",
    problem:
      "Customers still phone, a small business misses calls when everyone is busy, and a voice agent on a public number invites robocalls and runaway minutes.",
    solution:
      "Dial Juniper, the same agent as the chat demos, on a real number. Each caller gets a private call with the agent, which knows it's on the phone, while call length, calls at once and daily spend stay capped.",
    tags: ["Phone", "Twilio", "Voice"],
    sourcePath: "app/call-juniper",
  },
  {
    slug: "call-me",
    title: "A call button that never goes unanswered",
    problem:
      "A \"call me\" link is easy to share, but when nobody picks up the caller hears nothing and the owner never learns who called.",
    solution:
      "Parivox's Call Me page calls the owner from the browser. If nobody answers, or the owner has no device to ring, an AI answering machine takes a message and the owner gets an email.",
    tags: ["Call Me", "Answering machine", "CAPTCHA"],
    sourcePath: "app/call-me",
  },
  {
    slug: "call-my-phone",
    title: "Join a web call from your phone",
    problem:
      "A visitor on a web call loses their Wi-Fi or has no working microphone, and dialing in with a meeting code loses most of them.",
    solution:
      "One button in the call rings the visitor's phone and joins them on answer. A texted code proves the number is theirs first, so the page can never call anyone else.",
    tags: ["Phone", "Embed", "Twilio"],
    sourcePath: "app/call-my-phone",
  },
  {
    slug: "translate",
    title: "A video call where each person speaks their own language",
    problem:
      "Two people who share no language can't talk on an ordinary video call, and the big meeting apps' translation needs paid plans, add-ons and accounts.",
    solution:
      "Start a call from a web page, send the link, and each person hears the other translated into their own language, with captions. No accounts, no add-ons, and the room is capped at two people.",
    tags: ["Video", "Live translation", "Invite link"],
    sourcePath: "app/translate",
  },
  {
    slug: "a2a-supplier",
    title: "An AI agent that hands work to another company's agent",
    problem:
      "A customer asks a shop's AI agent something only a supplier can answer, and the supplier won't open its systems to every shop it sells to.",
    solution:
      "Over the open A2A protocol, the shop's Parivox agent hands the question to the supplier's own agent, keeps talking while the supplier's progress appears in the chat, then comes back with the quote.",
    tags: ["A2A", "Agent hand-off", "Voice"],
    sourcePath: "app/a2a-supplier",
  },
  {
    slug: "show-juniper-your-bike",
    title: "A vision-enabled AI agent that looks at the problem, then books the fix",
    problem:
      "Over chat or the phone a shop can't tell a $15 adjustment from a $200 repair, so every customer is told to bring the bike in just for a quote.",
    solution:
      "During a video call, Juniper looks through your camera at a worn bike part, names the problem, quotes it from the shop's own price list and books a workshop drop-off. No part handy? Hold up a sample photo on your phone.",
    tags: ["Agent vision", "Chat widget", "MCP"],
    sourcePath: "app/show-juniper-your-bike",
  },
  {
    slug: "investor-rehearsal",
    title: "Rehearse an investor pitch out loud, with a coach",
    problem:
      "Founders rehearse pitches alone or not at all, and the habit that costs the most, selling past the investor's yes, is easy to hear in others and hard to notice in yourself.",
    solution:
      "Pitch to Morgan, an AI investor, or to a friend. Coach, a second agent, listens silently, reviews the exchange with a coaching MCP server, and lets you retry the one answer that slipped. The report compares both takes.",
    tags: ["MCP", "Multi-agent", "Voice"],
    sourcePath: "app/investor-rehearsal",
  },
];

/**
 * The public copy of this repository, published by
 * .github/workflows/publish-examples.yml. Bundle links point here because the
 * Parivox import page reads the file from the visitor's browser, which can't
 * read a private repository.
 */
export const PUBLIC_EXAMPLES_REPO = "parivox/demo-examples";

/** The demo's bundle.yaml in the public repository. */
export function bundleFileUrl(demo: Demo): string {
  return `https://github.com/${PUBLIC_EXAMPLES_REPO}/blob/main/${demo.sourcePath}/bundle.yaml`;
}

/** Opens the Parivox import page with the demo's bundle.yaml. */
export function bundleImportUrl(demo: Demo): string {
  return `https://workspace.parivox.net/import?bundle=https://raw.githubusercontent.com/${PUBLIC_EXAMPLES_REPO}/main/${demo.sourcePath}/bundle.yaml`;
}

export function sourceUrl(demo: Demo): string {
  return `${REPO_URL}/tree/${SOURCE_REF}/${demo.sourcePath}`;
}

export function demoBySlug(slug: string): Demo {
  const demo = DEMOS.find((d) => d.slug === slug);
  if (!demo) throw new Error(`Unknown demo: ${slug}`);
  return demo;
}
