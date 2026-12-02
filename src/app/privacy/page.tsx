import type { Metadata } from "next";
import { PageShell } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What Blendr does with the songs you upload and the data it keeps.",
  alternates: { canonical: "/privacy" },
  openGraph: { title: "Privacy Policy | Blendr", description: "What Blendr does with the songs you upload and the data it keeps.", url: "/privacy" },
};

export default function Privacy() {
  return (
    <PageShell>
      <main className="mx-auto flex w-full max-w-[760px] flex-col gap-5 px-4 py-10 text-sm leading-relaxed text-muted sm:px-6">
        <h1 className="text-[28px] font-bold text-text">Privacy Policy</h1>
        <p>Last updated 1 December 2026.</p>
        <h2 className="pt-2 text-base font-semibold text-text">What Blendr stores</h2>
        <p>
          The audio files you upload, the stems and beat analysis made from them, and the mixes you create. These are used
          only to make your mixes. Blendr has no accounts, does not ask for your name or email, and does not sell or share
          your files.
        </p>
        <h2 className="pt-2 text-base font-semibold text-text">Analytics and cookies</h2>
        <p>Blendr does not use tracking cookies or third-party analytics.</p>
        <h2 className="pt-2 text-base font-semibold text-text">Logs</h2>
        <p>The server may keep standard request logs (time, page and error details) for a short time to keep the service running.</p>
        <h2 className="pt-2 text-base font-semibold text-text">Deleting your data</h2>
        <p>
          To have your uploads and mixes removed, contact Aaryan through{" "}
          <a href="https://saaryan.com" className="text-green hover:text-green-hover">saaryan.com</a>.
        </p>
      </main>
    </PageShell>
  );
}
