"use client";

import { api } from "@/lib/api";
import React, { useEffect, useMemo, useRef, useState } from "react";

export interface TimelineEntry {
  type: "track" | "transition";
  title?: string;
  track_id?: string;
  from?: string;
  to?: string;
  style?: string;
  routine?: string;
  key_shift?: number;
  moves?: { at_sec: number; move: string }[];
  start_sec: number;
  end_sec: number;
}

const ROUTINE: Record<string, string> = {
  hook_swap: "hook swap",
  acapella_ride: "acapella ride",
  loop_extend: "loop and extend",
  drum_build: "drum build",
  tape_stop: "tape stop",
  reset: "echo-out reset",
  eq_blend: "long blend",
  eq_blend_dry: "long blend",
  double_drop: "double drop",
  backspin: "backspin",
  stutter: "stutter cut",
};

export const fmt = (s: number) => {
  const t = Math.max(0, Math.floor(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

interface Chapter {
  label: string;
  start: number;
  end: number;
}

interface Move {
  at: number;
  text: string;
  kind: "song" | "move";
}

function buildChapters(timeline: TimelineEntry[]): Chapter[] {
  return timeline
    .filter((e) => e.end_sec > e.start_sec)
    .map((e) => ({
      label: e.type === "track" ? e.title ?? "Song" : `DJ routine: ${ROUTINE[e.routine ?? ""] ?? e.style ?? "transition"}`,
      start: e.start_sec,
      end: e.end_sec,
    }));
}

function buildMoves(timeline: TimelineEntry[]): Move[] {
  const out: Move[] = [];
  timeline.forEach((e, i) => {
    if (e.type === "track" && i === 0) out.push({ at: e.start_sec, text: e.title ?? "", kind: "song" });
    (e.moves ?? []).forEach((m) => {
      const isDrop = /^drop|slams in/.test(m.move);
      out.push({ at: m.at_sec, text: m.move, kind: isDrop ? "song" : "move" });
    });
    if (e.type === "transition" && !(e.moves ?? []).length) {
      out.push({ at: e.start_sec, text: `into ${e.to}`, kind: "song" });
    }
  });
  return out.sort((a, b) => a.at - b.at);
}

function PlayIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M5 2.5l10 6.5-10 6.5z" fill="currentColor" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <rect x="3" y="2" width="4" height="14" fill="currentColor" />
      <rect x="11" y="2" width="4" height="14" fill="currentColor" />
    </svg>
  );
}

export default function SetPlayer({ url, duration, timeline, songCount, mixId }: {
  mixId?: string;
  url: string;
  duration: number;
  timeline: TimelineEntry[];
  songCount: number;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [showMoves, setShowMoves] = useState(false);
  const [copied, setCopied] = useState(false);

  const share = async () => {
    if (!mixId) return;
    const link = `${window.location.origin}/set/${mixId}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("Copy this link", link);
    }
  };

  const chapters = useMemo(() => buildChapters(timeline), [timeline]);
  const moves = useMemo(() => buildMoves(timeline), [timeline]);
  const drops = moves.filter((m) => m.kind === "song" && m.at > 0);
  const routines = timeline.filter((e) => e.type === "transition").length;
  const total = duration || chapters.at(-1)?.end || 1;
  const current = chapters.find((c) => t >= c.start && t < c.end) ?? chapters[0];

  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    const onTime = () => setT(a.currentTime);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    a.addEventListener("timeupdate", onTime);
    a.addEventListener("play", onPlay);
    a.addEventListener("pause", onPause);
    a.addEventListener("ended", onPause);
    return () => {
      a.removeEventListener("timeupdate", onTime);
      a.removeEventListener("play", onPlay);
      a.removeEventListener("pause", onPause);
      a.removeEventListener("ended", onPause);
    };
  }, [url]);

  const seek = (sec: number) => {
    const a = audio.current;
    if (!a) return;
    a.currentTime = Math.min(Math.max(sec, 0), total - 0.05);
    setT(a.currentTime);
    if (a.paused) void a.play();
  };

  const onBar = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = bar.current?.getBoundingClientRect();
    if (!r) return;
    seek(((e.clientX - r.left) / r.width) * total);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") seek(t + 5);
    if (e.key === "ArrowLeft") seek(t - 5);
  };

  return (
    <section aria-labelledby="set-title" className="flex flex-col gap-4 rounded-md bg-panel p-4 sm:p-5">
      <audio ref={audio} src={api(url)} preload="metadata" />
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={() => (playing ? audio.current?.pause() : audio.current?.play())}
          aria-label={playing ? "Pause" : "Play"}
          className="flex h-13 w-13 items-center justify-center rounded-full bg-green text-ink hover:bg-green-hover"
        >
          {playing ? <PauseIcon /> : <PlayIcon />}
        </button>
        <div className="min-w-[180px] flex-1">
          <h2 id="set-title" className="text-lg font-semibold">Your set</h2>
          <p className="text-[13px] text-faint">
            {fmt(total)} · {songCount} songs · {routines} DJ {routines === 1 ? "routine" : "routines"}
          </p>
        </div>
        <div className="flex items-center gap-4">
          {mixId && (
            <button type="button" onClick={share} className="flex min-h-11 items-center text-sm font-semibold text-text hover:text-green" aria-live="polite">
              {copied ? "Link copied" : "Copy share link"}
            </button>
          )}
          <a href={api(url)} download className="flex min-h-11 items-center text-sm font-semibold text-green hover:text-green-hover">
            Download WAV
          </a>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex justify-between gap-3 text-[13px]">
          <span className="truncate font-medium">{current?.label}</span>
          <span className="shrink-0 tabular-nums text-faint">{fmt(t)} / {fmt(total)}</span>
        </div>
        <div
          ref={bar}
          role="slider"
          tabIndex={0}
          aria-label="Seek"
          aria-valuemin={0}
          aria-valuemax={Math.round(total)}
          aria-valuenow={Math.round(t)}
          aria-valuetext={`${fmt(t)}, ${current?.label ?? ""}`}
          onClick={onBar}
          onKeyDown={onKey}
          className="group relative flex h-5 cursor-pointer items-center gap-[3px]"
        >
          {chapters.map((c, i) => {
            const done = Math.min(1, Math.max(0, (t - c.start) / (c.end - c.start)));
            return (
              <div key={i} title={c.label} className="relative h-1 overflow-hidden rounded-sm bg-[#4a4a4a] group-hover:h-1.5"
                style={{ flex: `${c.end - c.start} 1 0` }}>
                <div className="absolute inset-y-0 left-0 bg-white group-hover:bg-green" style={{ width: `${done * 100}%` }} />
              </div>
            );
          })}
          {drops.map((d, i) => (
            <span key={i} title={d.text} className="pointer-events-none absolute top-1/2 -ml-1 -mt-1 h-2 w-2 rounded-full bg-amber"
              style={{ left: `${(d.at / total) * 100}%` }} />
          ))}
          <span aria-hidden="true" className="pointer-events-none absolute top-1/2 -ml-1.5 -mt-1.5 h-3 w-3 rounded-full bg-white"
            style={{ left: `${(t / total) * 100}%` }} />
        </div>
      </div>

      <button
        type="button"
        aria-expanded={showMoves}
        onClick={() => setShowMoves((v) => !v)}
        className="flex min-h-11 items-center gap-2 self-start text-[13px] text-muted hover:text-text"
      >
        {showMoves ? "Hide the DJ moves" : `Show the DJ moves (${moves.length})`}
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className={showMoves ? "rotate-180" : ""}>
          <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.6" fill="none" />
        </svg>
      </button>
      {showMoves && (
        <ol className="flex flex-col">
          {moves.map((m, i) => (
            <li key={i} className="border-t border-[#242424]">
              <button type="button" onClick={() => seek(m.at)}
                className="flex min-h-11 w-full items-center gap-3.5 px-1 text-left hover:bg-row">
                <span className="w-11 text-[13px] tabular-nums text-faint">{fmt(m.at)}</span>
                <span className={`h-2 w-2 shrink-0 rounded-full ${m.kind === "song" ? "bg-green" : "bg-amber"}`} />
                <span className={`text-sm ${m.kind === "song" ? "font-semibold text-text" : "text-[#c9c9c9]"}`}>{m.text}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
