import type { Metadata } from "next";
import { PageShell } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms for using Blendr.",
  alternates: { canonical: "/terms" },
  openGraph: { title: "Terms of Service | Blendr", description: "The terms for using Blendr.", url: "/terms" },
};

export default function Terms() {
  return (
    <PageShell>
      <main className="mx-auto flex w-full max-w-[760px] flex-col gap-5 px-4 py-10 text-sm leading-relaxed text-muted sm:px-6">
        <h1 className="text-[28px] font-bold text-text">Terms of Service</h1>
        <p>Last updated 1 December 2026.</p>
        <p>
          Blendr is a personal project by Aaryan Sharma that mixes songs you provide into one continuous set. By using it you
          agree to these terms.
        </p>
        <h2 className="pt-2 text-base font-semibold text-text">Your music</h2>
        <p>
          Only upload audio you have the right to use. You keep all rights to your files and to the mixes made from them, and
          you are responsible for how you use those mixes. Do not use Blendr to publish or distribute music you do not have
          the rights to.
        </p>
        <h2 className="pt-2 text-base font-semibold text-text">The service</h2>
        <p>
          Blendr is provided as is, without warranties of any kind. Mixes are generated automatically and may contain
          mistakes. The service may change or stop at any time, and uploaded files may be removed.
        </p>
        <h2 className="pt-2 text-base font-semibold text-text">Acceptable use</h2>
        <p>Do not try to disrupt the service, overload it, or access anything that is not yours.</p>
        <h2 className="pt-2 text-base font-semibold text-text">Contact</h2>
        <p>
          Questions about these terms: reach Aaryan through <a href="https://saaryan.com" className="text-green hover:text-green-hover">saaryan.com</a>.
        </p>
      </main>
    </PageShell>
  );
}
