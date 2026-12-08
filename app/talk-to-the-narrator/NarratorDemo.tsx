"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ParticipantKind, Room, RoomEvent, Track } from "livekit-client";

/**
 * The story player. It plays a recorded chapter; "Ask the narrator" pauses it
 * and starts a live voice conversation that knows how far the listener got.
 *
 * The page never talks to Parivox directly. It asks this demo's own backend
 * (server/narrator/) for a session; the backend dispatches the narrator agent
 * with the developer key and returns a LiveKit room URL and token. In the room
 * the page listens for three standard signals:
 *   - the agent's audio track and its `lk.transcription` captions,
 *   - the `lk.agent.state` attribute (thinking, speaking, listening),
 *   - the `return_to_story` page action on the `nexus.page-action` topic.
 */

type Cue = { start: number; end: number; text: string };
type FollowUp = { question: string; answer: string; source: string; audio: string };
type Episode = {
  id: string;
  version: string;
  title: string;
  storyTitle: string;
  author: string;
  audio: string;
  duration: number;
  cues: Cue[];
  followUps: Record<string, FollowUp>;
};
type Mode = "story" | "answer" | "connecting" | "live" | "failed";

const PAGE_ACTION_TOPIC = "nexus.page-action";
const REWIND_SECONDS = 4;

function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export default function NarratorDemo({ apiUrl }: { apiUrl: string }) {
  const [episode, setEpisode] = useState<Episode | null>(null);
  const [mode, setMode] = useState<Mode>("story");
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [notice, setNotice] = useState("");
  const [caption, setCaption] = useState("");
  const [agentState, setAgentState] = useState("");
  const [answerId, setAnswerId] = useState<string | null>(null);
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const story = useRef<HTMLAudioElement>(null);
  const answer = useRef<HTMLAudioElement>(null);
  const live = useRef<HTMLAudioElement>(null);
  const room = useRef<Room | null>(null);
  const position = useRef(0);

  useEffect(() => {
    fetch("/talk-to-the-narrator/episode.json")
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error())))
      .then(setEpisode)
      .catch(() => setNotice("The recording is unavailable right now."));
  }, []);

  useEffect(() => {
    if (mode !== "live") return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [mode]);

  const leaveRoom = useCallback(async () => {
    const current = room.current;
    room.current = null;
    if (current) await current.disconnect().catch(() => {});
    if (live.current) live.current.srcObject = null;
    setCaption("");
    setAgentState("");
    setEndsAt(null);
  }, []);

  useEffect(() => () => void leaveRoom(), [leaveRoom]);

  const backToStory = useCallback(async () => {
    await leaveRoom();
    answer.current?.pause();
    setAnswerId(null);
    setMode("story");
    setNotice("");
    if (story.current) {
      story.current.currentTime = Math.max(0, position.current - REWIND_SECONDS);
      await story.current.play().catch(() => setNotice("Press play to continue."));
    }
  }, [leaveRoom]);

  async function startConversation(followUpId?: string) {
    if (!episode || !story.current) return;
    story.current.pause();
    answer.current?.pause();
    position.current = Math.min(story.current.currentTime, episode.duration);
    setMode("connecting");
    setNotice("");
    try {
      // Ask for the microphone first, so the browser prompt doesn't race the narrator's first words.
      const microphone = await navigator.mediaDevices.getUserMedia({ audio: true }).catch(() => null);
      microphone?.getTracks().forEach((track) => track.stop());

      const response = await fetch(apiUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ version: episode.version, position: position.current, ...(followUpId ? { followUpId } : {}) }),
      });
      const body = await response.json().catch(() => ({}));
      if (response.status === 409) throw new Error("A new edition is available. Reload the page to ask the narrator.");
      if (!response.ok || !body.wsUrl || !body.token) {
        throw new Error(body.error || "The narrator is unavailable right now. You can return to the story.");
      }

      const next = new Room();
      room.current = next;
      next.on(RoomEvent.TrackSubscribed, (track) => {
        if (track.kind === Track.Kind.Audio && live.current) track.attach(live.current);
      });
      next.on(RoomEvent.ParticipantAttributesChanged, (changed, participant) => {
        if (participant.kind !== ParticipantKind.AGENT) return;
        const state = changed["lk.agent.state"];
        if (state) setAgentState(state);
      });
      next.on(RoomEvent.DataReceived, (payload, participant, _kind, topic) => {
        if (topic !== PAGE_ACTION_TOPIC || participant?.kind !== ParticipantKind.AGENT) return;
        try {
          const { action } = JSON.parse(new TextDecoder().decode(payload));
          if (action === "return_to_story") void backToStory();
        } catch {
          // Ignore a malformed action.
        }
      });
      next.registerTextStreamHandler("lk.transcription", async (reader, { identity }) => {
        if (identity === next.localParticipant.identity) return;
        let text = "";
        for await (const chunk of reader) {
          text += chunk;
          setCaption(text);
        }
      });
      next.on(RoomEvent.Disconnected, () => {
        if (room.current === next) {
          room.current = null;
          setMode("failed");
          setNotice("The conversation ended. You can return to the story.");
        }
      });
      await next.connect(body.wsUrl, body.token);
      await next.startAudio().catch(() => {});
      await next.localParticipant.setMicrophoneEnabled(true).catch(() =>
        setNotice("Microphone unavailable. Allow microphone access to talk to the narrator."),
      );
      setEndsAt(body.endsAt ? Date.parse(body.endsAt) : null);
      setMode("live");
    } catch (error) {
      await leaveRoom();
      setMode("failed");
      setNotice(error instanceof Error && error.message ? error.message : "The narrator is unavailable right now.");
    }
  }

  function playAnswer(id: string) {
    if (!episode || !answer.current || !story.current) return;
    story.current.pause();
    position.current = story.current.currentTime;
    setAnswerId(id);
    setMode("answer");
    answer.current.src = episode.followUps[id].audio;
    void answer.current.play().catch(() => setNotice("Press play to hear the answer."));
  }

  if (!episode) return <p className="note">{notice || "Loading the story…"}</p>;

  const heardCue = [...episode.cues].reverse().find((cue) => cue.start <= time);
  const followUp = answerId ? episode.followUps[answerId] : null;
  const secondsLeft = endsAt ? Math.max(0, Math.round((endsAt - now) / 1000)) : null;

  return (
    <div className="narrator-player">
      <div className="narrator-header">
        <p className="kicker">{episode.storyTitle} · by {episode.author}</p>
        <h3>{episode.title}</h3>
      </div>

      <audio
        ref={story}
        src={episode.audio}
        preload="metadata"
        controls={mode === "story"}
        hidden={mode !== "story"}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
      />
      <audio ref={answer} onEnded={() => setNotice("")} />
      <audio ref={live} autoPlay />

      {mode === "story" && (
        <>
          <p className="narrator-caption" aria-live="off">{heardCue && playing ? heardCue.text : " "}</p>
          <div className="narrator-actions">
            <button type="button" className="btn btn-primary" onClick={() => void startConversation()}>
              Ask the narrator
            </button>
            <span className="note">{formatTime(time)} of {formatTime(episode.duration)}</span>
          </div>
          <div className="narrator-suggestions">
            <p className="note">Or hear a recorded answer:</p>
            {Object.entries(episode.followUps).map(([id, entry]) => (
              <button key={id} type="button" className="btn btn-outline btn-sm" onClick={() => playAnswer(id)}>
                {entry.question}
              </button>
            ))}
          </div>
        </>
      )}

      {mode === "answer" && followUp && (
        <div className="narrator-live">
          <p><strong>{followUp.question}</strong></p>
          <p>{followUp.answer}</p>
          <p className="note">
            Source: <a href={followUp.source} target="_blank" rel="noopener noreferrer">{new URL(followUp.source).hostname}</a>
          </p>
          <div className="narrator-actions">
            <button type="button" className="btn btn-primary" onClick={() => void startConversation(answerId ?? undefined)}>
              Ask a follow-up
            </button>
            <button type="button" className="btn btn-outline" onClick={() => void backToStory()}>Back to the story</button>
          </div>
        </div>
      )}

      {(mode === "connecting" || mode === "live") && (
        <div className="narrator-live" aria-live="polite">
          <p className="widget-status">
            {mode === "connecting"
              ? "Connecting to the narrator…"
              : agentState === "thinking"
                ? "The narrator is thinking…"
                : agentState === "speaking"
                  ? "The narrator is speaking."
                  : "Listening. Ask anything about the story, or say “let’s keep going”."}
            {secondsLeft !== null && mode === "live" && <> · {formatTime(secondsLeft)} left</>}
          </p>
          <p className="narrator-caption">{caption || " "}</p>
          <button type="button" className="btn btn-outline" onClick={() => void backToStory()}>Back to the story</button>
        </div>
      )}

      {mode === "failed" && (
        <div className="narrator-live">
          <button type="button" className="btn btn-outline" onClick={() => void backToStory()}>Back to the story</button>
        </div>
      )}

      {notice && <p className="note" role="status">{notice}</p>}
    </div>
  );
}
