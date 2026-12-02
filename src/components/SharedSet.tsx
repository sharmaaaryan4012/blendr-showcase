"use client";

import { api } from "@/lib/api";
import Link from "next/link";
import { useEffect, useState } from "react";
import SetPlayer, { TimelineEntry } from "@/components/SetPlayer";

interface SavedSet {
  mix_id: string;
  mix_url: string;
  duration_seconds: number;
  timeline: TimelineEntry[];
  songs: string[];
}

export default function SharedSet({ id }: { id: string }) {
  const [set, setSet] = useState<SavedSet | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(api(`/api/ai/mix/${encodeURIComponent(id)}`), { cache: "no-store" })
      .then(async (r) => {
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.detail || "That set doesn't exist.");
        setSet(d);
      })
      .catch((e) => setError(e instanceof Error ? e.message : String(e)));
  }, [id]);

  return (
    <main className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-[28px] font-bold tracking-tight sm:text-[34px]">A set mixed by Blendr</h1>
        {set && <p className="text-muted">{set.songs.join(" · ")}</p>}
      </div>
      {!set && !error && (
        <div aria-busy="true" className="flex flex-col gap-4 rounded-md bg-panel p-5">
          <div className="flex items-center gap-4">
            <div className="h-13 w-13 animate-pulse rounded-full bg-row" />
            <div className="h-5 w-40 animate-pulse rounded bg-row" />
          </div>
          <div className="h-1.5 w-full animate-pulse rounded bg-row" />
        </div>
      )}
      {error && <p role="alert" className="text-[#ff8a80]">{error}</p>}
      {set && (
        <SetPlayer url={set.mix_url} duration={set.duration_seconds} timeline={set.timeline} mixId={set.mix_id}
          songCount={set.timeline.filter((e) => e.type === "track").length} />
      )}
      <Link href="/" className="flex h-12 items-center justify-center self-start rounded-full bg-green px-6 text-sm font-bold text-ink hover:bg-green-hover">
        Mix your own playlist
      </Link>
    </main>
  );
}
