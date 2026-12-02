import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/SiteChrome";

export const metadata: Metadata = { title: "Page not found", description: "This page does not exist." };

export default function NotFound() {
  return (
    <PageShell>
      <main className="mx-auto flex w-full max-w-[760px] flex-1 flex-col items-start justify-center gap-4 px-4 py-24 sm:px-6">
        <p className="text-sm font-semibold text-green">404</p>
        <h1 className="text-[28px] font-bold">This track isn&apos;t in the set.</h1>
        <p className="text-muted">The page you asked for doesn&apos;t exist.</p>
        <Link href="/" className="flex h-11 items-center rounded-full bg-green px-6 text-sm font-bold text-ink hover:bg-green-hover">
          Back to your playlist
        </Link>
      </main>
    </PageShell>
  );
}
