import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "How it works",
  description: "Drop in songs and Blendr plays them like a DJ: hook teases, build-ups, drops, backspins and more.",
  alternates: { canonical: "/how-it-works" },
  openGraph: { title: "How it works | Blendr", description: "Drop in songs and Blendr plays them like a DJ.", url: "/how-it-works" },
};

const STEPS = [
  ["Drop in your songs", "Drag a few tracks onto the page. Blendr listens to each one: where the beat lands, what key it's in, where the hook kicks in."],
  ["Put them in order, or don't", "Line them up yourself, or press Auto-order and Blendr arranges them so the keys flow and the energy keeps building."],
  ["Press Mix", "Blendr picks the moment each song should leave and the moment the next should arrive, then plays the change like a DJ would."],
] as const;

const MOVES = [
  ["Hook tease", "A taste of the next chorus floats in over the song you're hearing, before it takes over."],
  ["Call and response", "The two songs trade lines over one looped beat."],
  ["Build and drop", "The beat rolls tighter and tighter, the filter opens, a beat of silence, then the drop."],
  ["Long blend", "The next beat slides in underneath, the basslines swap, and the old song fades out."],
  ["Double drop", "Both songs hit at once for a few bars."],
  ["Acapella ride", "One song's vocal carries on over the next song's beat."],
  ["Backspin", "The record gets pulled back and the next song slams in."],
  ["Tape stop", "The song slows to a halt like a turntable losing power."],
  ["Stutter cut", "The last word stutters faster and faster into the next track."],
] as const;

const FAQ = [
  ["Which songs can I use?", "Any audio file you have the right to use: MP3, WAV, FLAC or M4A."],
  ["How long does it take?", "About a minute to get each new song ready, then roughly half a minute per song to mix."],
  ["What's the difference between DJ performance, Weave and Transition?", "DJ performance plays each change as a routine with teases, loops, builds and drops. Weave lets two songs play together for a while. Transition is a quick blend or a cut on the beat."],
  ["Can I choose how long a song plays?", "Yes. Give any song a minimum number of seconds, or leave it blank and Blendr decides."],
  ["Can I share a mix?", "Yes. Every finished set has a share link and a download button."],
  ["Is it free?", "Yes. No accounts, no payments."],
] as const;

const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
};

export default function HowItWorks() {
  return (
    <PageShell>
      <main className="mx-auto flex w-full max-w-[760px] flex-col gap-10 px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-3">
          <h1 className="text-[30px] font-bold tracking-tight">Blendr plays your playlist like a DJ.</h1>
          <p className="text-base leading-relaxed text-muted">
            No more silence between songs and no lazy crossfades. Blendr finds the right moment, matches the beat and the
            key, and makes every change feel like it was performed.
          </p>
        </div>

        <ol className="flex flex-col gap-4">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="flex gap-4 rounded-md bg-panel p-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-green text-sm font-bold text-green">{i + 1}</span>
              <div>
                <h2 className="text-base font-semibold">{title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
              </div>
            </li>
          ))}
        </ol>

        <section className="flex flex-col gap-3" aria-labelledby="moves">
          <h2 id="moves" className="text-xl font-semibold">The moves</h2>
          <p className="text-sm leading-relaxed text-muted">
            Blendr picks a different move for each change depending on the two songs, and keeps it short when the songs
            want to hit fast. No two sets come out the same.
          </p>
          <dl className="flex flex-col">
            {MOVES.map(([name, text]) => (
              <div key={name} className="flex flex-col gap-1 border-t border-line py-3 sm:flex-row sm:gap-6">
                <dt className="w-40 shrink-0 text-sm font-semibold">{name}</dt>
                <dd className="text-sm text-muted">{text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="flex flex-col gap-3" aria-labelledby="faq">
          <h2 id="faq" className="text-xl font-semibold">Questions</h2>
          <dl className="flex flex-col">
            {FAQ.map(([q, a]) => (
              <div key={q} className="flex flex-col gap-1 border-t border-line py-3">
                <dt className="text-sm font-semibold">{q}</dt>
                <dd className="text-sm text-muted">{a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <Link href="/" className="flex h-12 items-center justify-center self-start rounded-full bg-green px-6 text-sm font-bold text-ink hover:bg-green-hover">
          Mix a playlist
        </Link>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      </main>
    </PageShell>
  );
}
