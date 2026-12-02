"use client";

import { api } from "@/lib/api";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import SetPlayer, { fmt, TimelineEntry } from "@/components/SetPlayer";
import { waitForJob } from "@/lib/jobs";

interface LibTrack {
  id: string;
  title: string;
  bpm: number;
  camelot?: string;
  duration?: number;
}

interface MixResult {
  mix_id?: string;
  mix_url: string;
  duration_seconds: number;
  timeline: TimelineEntry[];
}

interface Row {
  id: string;
  min: string; // optional "play at least" seconds, kept as text while editing
}

type Blend = "perform" | "weave" | "transition";

interface Upload {
  key: string;
  title: string;
  stage: string;
  progress: number;
  error?: string;
}

const MODES: { value: Blend; label: string; icon: React.ReactNode }[] = [
  {
    value: "perform",
    label: "DJ performance",
    icon: (
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
        <circle cx="11" cy="11" r="8.5" stroke="currentColor" strokeWidth="1.6" fill="none" />
        <circle cx="11" cy="11" r="2.2" fill="currentColor" />
        <path d="M17 3.5l-3.2 5.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    value: "weave",
    label: "Weave",
    icon: (
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
        <path d="M2 8c3-4 6 4 9 0s6-4 9 0" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <path d="M2 14c3 4 6-4 9 0s6 4 9 0" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    value: "transition",
    label: "Transition",
    icon: (
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
        <rect x="2" y="6" width="5" height="10" rx="1" stroke="currentColor" strokeWidth="1.6" fill="none" />
        <rect x="15" y="6" width="5" height="10" rx="1" stroke="currentColor" strokeWidth="1.6" fill="none" />
        <path d="M8.5 11h5M11.5 8.5l2.5 2.5-2.5 2.5" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-row ${className}`} />;
}

function IconButton({ label, onClick, disabled, children }: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} disabled={disabled}
      className="flex h-10 w-10 items-center justify-center rounded-md border border-edge text-muted hover:text-text disabled:opacity-30 sm:h-8 sm:w-8">
      {children}
    </button>
  );
}

export default function Mixer() {
  const [library, setLibrary] = useState<LibTrack[] | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [query, setQuery] = useState("");
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [dragging, setDragging] = useState(false);
  const [mixing, setMixing] = useState(false);
  const [mixStage, setMixStage] = useState<{ stage: string; progress: number }>({ stage: "", progress: 0 });
  const [blend, setBlend] = useState<Blend>("perform");
  const [result, setResult] = useState<MixResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const loadLibrary = useCallback(async () => {
    try {
      const res = await fetch(api("/api/tracks"), { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const list: LibTrack[] = Object.values(data.tracks as Record<string, LibTrack>)
        .filter((t) => !t.id.startsWith("track_"))
        .sort((a, b) => a.title.localeCompare(b.title));
      setLibrary(list);
    } catch (e) {
      setError(`Can't reach the Blendr server (${e instanceof Error ? e.message : e}). Try again in a moment.`);
      setLibrary([]);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => void loadLibrary(), 0);
    return () => clearTimeout(t);
  }, [loadLibrary]);

  const byId = useMemo(() => Object.fromEntries((library ?? []).map((t) => [t.id, t])), [library]);
  const inPlaylist = new Set(rows.map((r) => r.id));
  const q = query.trim().toLowerCase();
  const available = (library ?? []).filter((t) => !inPlaylist.has(t.id) && (!q || t.title.toLowerCase().includes(q)));

  const changed = () => {
    setResult(null);
    setNotice(null);
  };
  const add = (id: string) => {
    setRows((r) => [...r, { id, min: "" }]);
    changed();
  };
  const remove = (i: number) => {
    setRows((r) => r.filter((_, j) => j !== i));
    changed();
  };
  const move = (i: number, d: -1 | 1) => {
    setRows((r) => {
      const j = i + d;
      if (j < 0 || j >= r.length) return r;
      const n = [...r];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });
    changed();
  };
  const setMin = (i: number, v: string) => {
    setRows((r) => r.map((row, j) => (j === i ? { ...row, min: v.replace(/[^0-9]/g, "").slice(0, 3) } : row)));
    changed();
  };

  const uploading = uploads.some((u) => !u.error);

  const setUpload = (key: string, patch: Partial<Upload> | null) =>
    setUploads((us) => (patch === null ? us.filter((u) => u.key !== key) : us.map((u) => (u.key === key ? { ...u, ...patch } : u))));

  const uploadOne = async (file: File) => {
    const key = `${file.name}-${file.size}-${Date.now()}`;
    setUploads((us) => [...us, { key, title: file.name.replace(/\.[^.]+$/, ""), stage: "uploading", progress: 0 }]);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch(api("/api/upload"), { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || `Upload failed (${res.status})`);
      setUpload(key, { title: data.title, stage: "queued", progress: 0.02 });
      const done = await waitForJob<{ track_id: string; title: string }>(data.job_id, (j) =>
        setUpload(key, { stage: j.status === "queued" ? "waiting for the songs ahead of it" : j.stage, progress: j.progress }),
      );
      await loadLibrary();
      setRows((r) => (r.some((x) => x.id === done.track_id) ? r : [...r, { id: done.track_id, min: "" }]));
      setUpload(key, null);
      setNotice(`${done.title} is ready and in your playlist.`);
      setResult(null);
    } catch (e) {
      setUpload(key, { error: e instanceof Error ? e.message : String(e) });
    }
  };

  const upload = (files: FileList | File[] | null) => {
    if (!files) return;
    const list = Array.from(files).filter((f) => /\.(mp3|wav|flac|m4a|mp4|aiff?)$/i.test(f.name) || f.type.startsWith("audio/"));
    if (list.length === 0) {
      setError("Those files aren't audio. Drop MP3, WAV, FLAC or M4A files.");
      return;
    }
    setError(null);
    list.forEach((f) => void uploadOne(f));
    if (fileRef.current) fileRef.current.value = "";
  };

  // drop songs anywhere on the page
  useEffect(() => {
    let depth = 0;
    const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer?.types ?? []).includes("Files");
    const enter = (e: DragEvent) => { if (!hasFiles(e)) return; e.preventDefault(); depth++; setDragging(true); };
    const over = (e: DragEvent) => { if (hasFiles(e)) e.preventDefault(); };
    const leave = (e: DragEvent) => { if (!hasFiles(e)) return; depth = Math.max(0, depth - 1); if (depth === 0) setDragging(false); };
    const drop = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      depth = 0;
      setDragging(false);
      upload(e.dataTransfer?.files ?? null);
    };
    window.addEventListener("dragenter", enter);
    window.addEventListener("dragover", over);
    window.addEventListener("dragleave", leave);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("dragenter", enter);
      window.removeEventListener("dragover", over);
      window.removeEventListener("dragleave", leave);
      window.removeEventListener("drop", drop);
    };
  });

  const [ordering, setOrdering] = useState(false);
  const autoOrder = async () => {
    setOrdering(true);
    setError(null);
    try {
      const res = await fetch(api("/api/ai/order"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ track_ids: rows.map((r) => r.id) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || `Couldn't order the songs (${res.status})`);
      const byRow = Object.fromEntries(rows.map((r) => [r.id, r]));
      setRows((data.track_ids as string[]).map((id) => byRow[id]).filter(Boolean));
      setNotice("Reordered so keys and tempos flow and the energy builds.");
      setResult(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setOrdering(false);
    }
  };

  const badMin = rows.find((r) => r.min !== "" && (Number(r.min) < 5 || Number(r.min) > 600));
  const canMix = rows.length >= 2 && !mixing && !uploading && !badMin;

  const mix = async () => {
    setMixing(true);
    setError(null);
    setResult(null);
    setMixStage({ stage: "starting", progress: 0 });
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    try {
      const res = await fetch(api("/api/ai/mix"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          track_ids: rows.map((r) => r.id),
          min_play_sec: rows.map((r) => (r.min === "" ? null : Number(r.min))),
          blend,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || `Mixing failed (${res.status})`);
      const out = await waitForJob<MixResult>(data.job_id, (j) =>
        setMixStage({ stage: j.status === "queued" ? "waiting for a free deck" : j.stage, progress: j.progress }),
      );
      setResult(out);
    } catch (e) {
      setError(`The mix didn't finish: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setMixing(false);
    }
  };

  const mixButton = (
    <button type="button" onClick={mix} disabled={!canMix}
      className="h-13 w-full rounded-full bg-green text-base font-bold text-ink hover:bg-green-hover disabled:cursor-not-allowed disabled:opacity-40">
      {mixing ? "Mixing..." : "Mix playlist"}
    </button>
  );

  return (
    <main className="mx-auto flex w-full max-w-[1200px] flex-col gap-7 px-4 pb-32 pt-8 sm:px-6 lg:pb-12">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-[28px] font-bold tracking-tight sm:text-[34px]">Let Blendr DJ it.</h1>
        <p className="text-base text-muted">Pick songs, put them in order, and get one continuous set with real DJ moves between them.</p>
      </div>

      <div className="flex flex-wrap items-start gap-5">
        {/* Library */}
        <section aria-labelledby="lib" className="flex min-w-0 flex-[1_1_320px] flex-col gap-3 rounded-md bg-panel p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 id="lib" className="text-base font-semibold">Your library</h2>
            <label className="flex h-10 cursor-pointer items-center rounded-md border border-edge-strong px-3.5 text-sm hover:border-muted">
              Upload songs
              <input ref={fileRef} type="file" accept=".mp3,.wav,.flac,.m4a,.mp4,audio/*" multiple className="sr-only"
                onChange={(e) => upload(e.target.files)} />
            </label>
          </div>
          <label className="flex flex-col gap-1.5 text-xs text-faint">
            Search
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Song name"
              className="h-10 rounded-md border border-edge bg-ink px-3 text-sm text-text placeholder:text-[#6f6f6f]" />
          </label>
          <p className="text-xs text-faint">Or drop audio files anywhere on this page.</p>
          {uploads.length > 0 && (
            <ul className="flex flex-col gap-2" aria-live="polite">
              {uploads.map((u) => (
                <li key={u.key} className="flex flex-col gap-1.5 rounded-md bg-row p-3">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="truncate text-sm font-medium">{u.title}</span>
                    {u.error ? (
                      <button type="button" onClick={() => setUpload(u.key, null)} className="min-h-8 shrink-0 text-xs text-faint hover:text-text">Dismiss</button>
                    ) : (
                      <span className="shrink-0 text-xs tabular-nums text-faint">{Math.round(u.progress * 100)}%</span>
                    )}
                  </div>
                  {u.error ? (
                    <p role="alert" className="text-xs text-[#ff8a80]">Couldn&apos;t add this song: {u.error}</p>
                  ) : (
                    <>
                      <div className="h-1 overflow-hidden rounded-sm bg-[#4a4a4a]">
                        <div className="h-full bg-green transition-[width] duration-700" style={{ width: `${Math.max(4, u.progress * 100)}%` }} />
                      </div>
                      <p className="text-xs text-faint">{u.stage}</p>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
          {library === null ? (
            <div className="flex flex-col gap-2" aria-busy="true">
              <Skeleton className="h-12" /><Skeleton className="h-12" /><Skeleton className="h-12" />
            </div>
          ) : available.length === 0 ? (
            <p className="py-3 text-sm text-faint">
              {library.length === 0 ? "Your library is empty. Upload a song to start." : q ? "No songs match that search." : "Every song is already in your playlist."}
            </p>
          ) : (
            <ul className="flex flex-col">
              {available.map((t) => (
                <li key={t.id} className="flex items-center gap-3 border-t border-[#242424] px-1.5 py-2.5">
                  <div aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-line text-xs font-semibold text-[#6f6f6f]">
                    {t.title[0]}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{t.title}</p>
                    <p className="text-xs tabular-nums text-faint">
                      {Math.round(t.bpm)} BPM{t.camelot ? ` · ${t.camelot}` : ""}{t.duration ? ` · ${fmt(t.duration)}` : ""}
                    </p>
                  </div>
                  <button type="button" onClick={() => add(t.id)} aria-label={`Add ${t.title}`} title="Add to playlist"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-edge-strong text-text hover:border-green hover:text-green">
                    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="1.6" /></svg>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Playlist */}
        <section aria-labelledby="pl" className="flex min-w-0 flex-[1.4_1_440px] flex-col gap-3.5 rounded-md bg-panel p-4">
          <div className="flex items-baseline justify-between">
            <h2 id="pl" className="text-base font-semibold">Your playlist</h2>
            <div className="flex items-center gap-3">
              {rows.length >= 3 && (
                <button type="button" onClick={autoOrder} disabled={ordering || mixing}
                  title="Order the songs so keys and tempos flow and the energy builds"
                  className="flex min-h-9 items-center gap-1.5 rounded-full border border-edge-strong px-3 text-[13px] text-text hover:border-green hover:text-green disabled:opacity-40">
                  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 11h3l4-8h3M10 1l2 2-2 2M2 3h3l1 2M10 9l2 2-2 2M8.5 9.5l.5 1.5h3" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  {ordering ? "Ordering..." : "Auto-order"}
                </button>
              )}
              {rows.length > 0 && <span className="text-[13px] text-faint">{rows.length} {rows.length === 1 ? "song" : "songs"}</span>}
            </div>
          </div>
          {rows.length === 0 ? (
            <p className="rounded-md border border-dashed border-edge-strong px-4 py-6 text-sm text-faint">
              Add songs from your library. Blendr needs at least two.
            </p>
          ) : (
            <ol className="flex flex-col gap-1.5">
              {rows.map((r, i) => {
                const t = byId[r.id];
                return (
                  <li key={r.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-md bg-row p-2.5">
                    <span className="w-4 text-[13px] tabular-nums text-faint">{i + 1}</span>
                    <div className="min-w-[60%] flex-1 sm:min-w-0">
                      <p className="truncate text-sm font-medium">{t?.title ?? r.id}</p>
                      {t && <p className="text-xs tabular-nums text-faint">{Math.round(t.bpm)} BPM{t.camelot ? ` · ${t.camelot}` : ""}{t.duration ? ` · ${fmt(t.duration)}` : ""}</p>}
                    </div>
                    <label className="flex items-center gap-1.5 text-xs text-faint">
                      At least
                      <input inputMode="numeric" value={r.min} onChange={(e) => setMin(i, e.target.value)} placeholder="auto"
                        aria-label={`Minimum seconds for ${t?.title ?? r.id}`}
                        className="h-10 w-14 rounded-md border border-edge bg-ink px-2 text-[13px] tabular-nums text-text placeholder:text-[#6f6f6f] sm:h-8" />
                      s
                    </label>
                    <div className="flex gap-1.5">
                      <IconButton label={`Move ${t?.title ?? r.id} up`} onClick={() => move(i, -1)} disabled={i === 0}>
                        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 9l4-4 4 4" stroke="currentColor" strokeWidth="1.6" fill="none" /></svg>
                      </IconButton>
                      <IconButton label={`Move ${t?.title ?? r.id} down`} onClick={() => move(i, 1)} disabled={i === rows.length - 1}>
                        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 5l4 4 4-4" stroke="currentColor" strokeWidth="1.6" fill="none" /></svg>
                      </IconButton>
                      <IconButton label={`Remove ${t?.title ?? r.id}`} onClick={() => remove(i)}>
                        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.6" /></svg>
                      </IconButton>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
          {badMin && <p role="alert" className="text-sm text-[#ff8a80]">A minimum play time must be between 5 and 600 seconds.</p>}

          <div className="flex flex-col gap-2">
            <span id="mode-label" className="text-[13px] text-muted">How should songs meet?</span>
            <div role="radiogroup" aria-labelledby="mode-label" className="flex gap-2">
              {MODES.map((m) => {
                const on = blend === m.value;
                return (
                  <button key={m.value} type="button" role="radio" aria-checked={on} aria-label={m.label} title={m.label}
                    onClick={() => { setBlend(m.value); changed(); }}
                    className={`flex h-12 w-11 flex-col items-center justify-center gap-1.5 ${on ? "text-green" : "text-faint hover:text-text"}`}>
                    {m.icon}
                    <span className={`h-1 w-1 rounded-full ${on ? "bg-green" : "bg-transparent"}`} />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="hidden lg:block">{mixButton}</div>
          {error && <p role="alert" className="text-sm text-[#ff8a80]">{error}</p>}
          {notice && !error && <p role="status" className="text-sm text-green">{notice}</p>}
        </section>
      </div>

      <div ref={resultRef} className="scroll-mt-4">
        {mixing && (
          <section aria-busy="true" aria-label="Mixing" className="flex flex-col gap-3 rounded-md bg-panel p-5">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-lg font-semibold">Mixing your set</h2>
              <span className="text-[13px] tabular-nums text-faint">{Math.round(mixStage.progress * 100)}%</span>
            </div>
            <div className="h-1 overflow-hidden rounded-sm bg-[#4a4a4a]">
              <div className="h-full bg-green transition-[width] duration-700" style={{ width: `${Math.max(3, mixStage.progress * 100)}%` }} />
            </div>
            <p className="text-sm text-muted" aria-live="polite">{mixStage.stage ? mixStage.stage.charAt(0).toUpperCase() + mixStage.stage.slice(1) : "Starting"}...</p>
          </section>
        )}
        {result && (
          <SetPlayer url={result.mix_url} duration={result.duration_seconds} timeline={result.timeline} mixId={result.mix_id}
            songCount={result.timeline.filter((e) => e.type === "track").length} />
        )}
      </div>

      {dragging && (
        <div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center bg-ink/90">
          <div className="rounded-md border-2 border-dashed border-green px-10 py-12 text-center">
            <p className="text-xl font-bold">Drop your songs</p>
            <p className="mt-1 text-sm text-muted">They&apos;ll be analysed and added to your playlist.</p>
          </div>
        </div>
      )}

      {/* phone: Mix button pinned to the bottom */}
      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-ink px-4 pb-6 pt-3 lg:hidden">{mixButton}</div>
    </main>
  );
}
