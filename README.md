# Blendr | Let It DJ Your Playlist

<p align="center">
  <img src="public/preview/blendr-logo.png" alt="Blendr icon" width="76" />
</p>

**Blendr** turns a playlist into one continuous DJ set. Drop in songs, put them in order (or let Blendr do it), and every change between tracks is performed like a DJ would: hook teases, call and response over a looped beat, build-ups and drops, backspins and more.

**[Live App (`blendr.saaryan.com`)](https://blendr.saaryan.com)** · **[App Preview](#app-preview)** · **[Architecture](#architecture)** · **[Local Development](#local-development)**

---

## Overview

Playlists stop and start. Crossfades just turn one song down while the next comes up. Blendr listens to every song first (where the beat lands, what key it's in, where the hook kicks in), picks the moment each song should leave and the next should arrive, and then plays the change as a real move: beat-matched, key-matched, on the phrase.

This repository hosts the web app behind [`blendr.saaryan.com`](https://blendr.saaryan.com): the playlist mixer, the set player with its chapter seek bar, shareable set pages, and the site's SEO surface. The audio engine runs as a separate service.

---

## App Preview

Real captures of the running app.

<table>
  <tr>
    <td align="center"><strong>Build a Playlist</strong></td>
    <td align="center"><strong>Watch It Mix</strong></td>
  </tr>
  <tr>
    <td width="50%"><img src="public/preview/desktop-playlist.png" alt="Blendr library and playlist with Auto-order" /></td>
    <td width="50%"><img src="public/preview/desktop-mixing.png" alt="Blendr mixing progress, performing change 3 of 3" /></td>
  </tr>
  <tr>
    <td align="center"><strong>Your Set, Move by Move</strong></td>
    <td align="center"><strong>Share It</strong></td>
  </tr>
  <tr>
    <td width="50%"><img src="public/preview/desktop-set.png" alt="Finished set with chapter seek bar and the list of DJ moves" /></td>
    <td width="50%"><img src="public/preview/desktop-share.png" alt="Shared set page" /></td>
  </tr>
</table>

<p align="center">
  <img src="public/preview/mobile-playlist.png" alt="Blendr on a phone with the Mix button pinned to the bottom" width="280" />
</p>

---

## Product Pillars

- **Drop In, Mix Out**: Drag audio files anywhere on the page. Each song shows live progress while it's prepared, then lands in your playlist ready to mix.
- **A DJ, Not a Crossfade**: Every change is a routine chosen for that pair of songs: hook tease, call and response, build and drop, long blend with a bass swap, double drop, acapella ride, backspin, tape stop or stutter cut. No two sets come out the same.
- **On the Beat, In Key**: Songs meet halfway in tempo, the next song is nudged into a compatible key, and every move lands on a phrase line.
- **Auto-Order**: One tap arranges the playlist so keys flow from song to song and the energy keeps building.
- **Your Rules, Optional**: Give any song a minimum play time, or leave it blank and let Blendr pick the best moments.
- **Made to Share**: Each finished set plays in the browser with a chapter seek bar and markers at every drop, downloads as WAV, and gets its own share link.

---

## Web App Stack

- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript 5
- **Styling**: Tailwind CSS v4 with a near-black (`#0E0E0E`) and green (`#1ED760`) palette, Figtree, hand-drawn line icons
- **Interaction**: Window-level drag-and-drop uploads, background-job polling with live stages, a custom chapter seek bar with drop markers and keyboard seeking
- **SEO & Metadata**: Per-page titles, descriptions and canonical URLs, Open Graph and Twitter cards generated at build time (`opengraph-image.tsx`), Schema.org `WebApplication` and `FAQPage` JSON-LD, `sitemap.ts`, `robots.ts`, web manifest, and [`llms.txt`](public/llms.txt)
- **Deployment**: Vercel with security headers in [`vercel.json`](vercel.json); the browser calls the audio service directly at `NEXT_PUBLIC_API_BASE` (locally, Next.js proxies `/api` to `NEXT_PUBLIC_BACKEND_URL`)

---

## Architecture

The web app talks to a Python audio service. Heavy work runs as background jobs, so the page can show progress instead of waiting on a request.

```mermaid
graph TD
    subgraph Web["Web App (this repo, Next.js)"]
        Mixer[Playlist Mixer]
        Player[Set Player and Chapter Bar]
        Share[Shared Set Page]
    end

    subgraph API["Audio Service (FastAPI)"]
        Jobs[Background Jobs]
        Prep[Song Prep: stems, beat, key]
        Plan[Set Planner: cue points and running order]
        DJ[DJ Engine: routines, key and tempo matching]
        Master[Mastering]
    end

    Mixer -- Upload --> Jobs
    Jobs --> Prep
    Mixer -- Mix Request --> Jobs
    Jobs --> Plan
    Plan --> DJ
    DJ --> Master
    Master -- Finished Set and Timeline --> Player
    Player -- Share Link --> Share
```

> [!NOTE]
> The audio service (song analysis, cue models, set planner and DJ engine) lives in a private repository. [`backend-scaffold/main.py`](backend-scaffold/main.py) outlines the endpoints this web app calls.

---

## Project Structure

```plaintext
blendr-showcase/
├── src/
│   ├── app/
│   │   ├── layout.tsx              # Metadata, Figtree, WebApplication JSON-LD
│   │   ├── page.tsx                # Mixer
│   │   ├── how-it-works/page.tsx   # The moves, plus FAQ with FAQPage JSON-LD
│   │   ├── set/[id]/page.tsx       # Shared set page
│   │   ├── terms/ · privacy/       # Terms of Service and Privacy Policy
│   │   ├── not-found.tsx           # Custom 404
│   │   ├── opengraph-image.tsx     # 1200x630 share card
│   │   ├── apple-icon.tsx · icon.svg · manifest.ts
│   │   ├── robots.ts · sitemap.ts
│   │   └── globals.css             # Palette tokens
│   ├── components/
│   │   ├── Mixer.tsx               # Library, uploads, playlist, Auto-order, mode toggle, mix progress
│   │   ├── SetPlayer.tsx           # Player, chapter seek bar, drop markers, DJ moves list, share link
│   │   ├── SharedSet.tsx           # Loads and plays a shared set
│   │   └── SiteChrome.tsx          # Header, footer, page shell
│   └── lib/
│       ├── api.ts                  # Audio service base URL
│       ├── jobs.ts                 # Background-job polling
│       └── site.ts                 # Site URL
├── public/
│   ├── preview/                    # README captures, logo, share card
│   ├── llms.txt · llms-full.txt
├── backend-scaffold/
│   └── main.py                     # API endpoint outline
├── next.config.ts                  # API proxy to the audio service
└── vercel.json                     # Security headers
```

---

## Local Development

```bash
# Install dependencies
npm install

# Point the app at a running Blendr audio service and start it (http://localhost:3000)
NEXT_PUBLIC_BACKEND_URL=http://127.0.0.1:8000 npm run dev

# Verify types, lint rules and the production build
npx tsc --noEmit
npm run lint
npm run build
```

Without the audio service the pages render, but uploading and mixing need it.

---

## Author

Built by [Aaryan Sharma](https://www.saaryan.com) ([GitHub](https://github.com/sharmaaaryan4012) · [LinkedIn](https://www.linkedin.com/in/sharmaaaryan)). Public code contributions are not currently accepted.
