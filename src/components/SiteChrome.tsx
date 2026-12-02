import Link from "next/link";

export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
      <rect width="28" height="28" rx="6" fill="#1ed760" />
      <path d="M7 18c3-8 5 8 7 0s4 8 7 0" stroke="#0e0e0e" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function SiteHeader() {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex min-h-11 items-center gap-2.5 text-xl font-bold text-text" aria-label="Blendr home">
          <Logo />
          Blendr
        </Link>
        <nav className="flex items-center gap-5 text-sm" aria-label="Main">
          <Link href="/how-it-works" className="flex min-h-11 items-center text-muted hover:text-text">How it works</Link>
          <a href="https://saaryan.com" className="flex min-h-11 items-center text-muted hover:text-text">saaryan.com</a>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line">
      <div className="mx-auto flex max-w-[1200px] flex-wrap justify-between gap-3 px-4 py-5 text-[13px] text-faint sm:px-6">
        <span>
          © {new Date().getFullYear()} Blendr · built by{" "}
          <a href="https://saaryan.com" className="text-green hover:text-green-hover">Aaryan Sharma</a>
        </span>
        <span className="flex gap-4">
          <Link href="/terms" className="hover:text-text">Terms</Link>
          <Link href="/privacy" className="hover:text-text">Privacy</Link>
        </span>
      </div>
    </footer>
  );
}

export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-ink text-text">
      <SiteHeader />
      {children}
      <SiteFooter />
    </div>
  );
}
