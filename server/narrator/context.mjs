/**
 * What the narrator is told about this listener: how far they got, the
 * passages they have already heard (never the ones ahead), and the recorded
 * answer they just played, if any. Built here from our own copy of the
 * episode, so the browser sends only a position, never story text.
 *
 * Parivox keeps at most 20 context values of 500 characters, 5 KB in all
 * (docs: "Session context"), so the heard text is split into 480-character
 * passages and only the most recent ~3,000 characters are sent.
 */

const PASSAGE_CHARS = 480;
const HEARD_MAX_CHARS = 3000;
const FOLLOW_UP_ID = /^[a-z][a-z0-9-]{0,63}$/;
const VERSION = /^[a-f0-9]{16}$/;
const BODY_KEYS = new Set(["version", "position", "followUpId"]);

export function splitPassages(text, size = PASSAGE_CHARS) {
  const words = text.split(/\s+/).filter(Boolean);
  const passages = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > size && current) {
      passages.push(current);
      current = word.slice(0, size);
    } else {
      current = next.slice(0, size);
    }
  }
  if (current) passages.push(current);
  return passages;
}

/** Returns { ok: true, context } or { ok: false, status, error }. */
export function buildContext(episode, body) {
  if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).some((key) => !BODY_KEYS.has(key))) {
    return { ok: false, status: 400, error: "Invalid request." };
  }
  const { version, position, followUpId } = body;
  if (typeof version !== "string" || !VERSION.test(version)) {
    return { ok: false, status: 400, error: "Invalid edition." };
  }
  if (version !== episode.version) {
    return { ok: false, status: 409, error: "Reload the page to use the current edition." };
  }
  if (typeof position !== "number" || !Number.isFinite(position) || position < 0 || position > episode.duration + 0.5) {
    return { ok: false, status: 400, error: "Invalid position." };
  }
  const context = {
    storyTitle: `${episode.storyTitle}: ${episode.title}`,
    listenerPosition: `${position.toFixed(1)} of ${episode.duration.toFixed(0)} seconds`,
  };
  if (followUpId !== undefined) {
    if (typeof followUpId !== "string" || !FOLLOW_UP_ID.test(followUpId) || !Object.hasOwn(episode.followUps, followUpId)) {
      return { ok: false, status: 400, error: "Unknown recorded answer." };
    }
    const entry = episode.followUps[followUpId];
    context.priorSuggestedQuestion = entry.question;
    context.priorRecordedAnswer = entry.answer;
  }
  let heard = episode.cues.filter((cue) => cue.end <= position).map((cue) => cue.text).join(" ");
  if (heard.length > HEARD_MAX_CHARS) {
    heard = `[Earlier passages omitted] ${heard.slice(-HEARD_MAX_CHARS).replace(/^\S*\s/, "")}`;
  }
  splitPassages(heard).forEach((passage, index) => {
    context[`heard${index + 1}`] = passage;
  });
  return { ok: true, context };
}
