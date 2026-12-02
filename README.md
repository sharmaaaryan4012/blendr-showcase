# Blendr | Let It DJ Your Playlist

<p align="center">
  <img src="public/preview/blendr-logo.png" alt="Blendr icon" width="76" />
</p>

**Blendr** turns a playlist into one continuous DJ set. Drop in songs, put them in order (or let Blendr do it), and every change between tracks is performed like a DJ would: hook teases, call and response over a looped beat, build-ups and drops, backspins and more.

**[Live App (`blendr.saaryan.com`)](https://blendr.saaryan.com)** · **[App Preview](#app-preview)** · **[Architecture](#architecture)**

---

## Overview

Playlists stop and start. Crossfades just turn one song down while the next comes up. Blendr listens to every song first (where the beat lands, what key it's in, where the hook kicks in), picks the moment each song should leave and the next should arrive, and then plays the change as a real move: beat-matched, key-matched, on the phrase.

This repository is the public overview of Blendr; the code itself is private. The live site at [`blendr.saaryan.com`](https://blendr.saaryan.com) is the free version, where a playlist holds two songs from a shelf.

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
- **SEO & Metadata**: Per-page titles, descriptions and canonical URLs, Open Graph and Twitter cards generated at build time, Schema.org `WebApplication` and `FAQPage` JSON-LD, sitemap, robots rules, web manifest, and [`llms.txt`](https://blendr.saaryan.com/llms.txt)
- **Deployment**: Vercel with security headers

---

## Architecture

The web app talks to a Python audio service. Heavy work runs as background jobs, so the page can show progress instead of waiting on a request.

```mermaid
graph TD
    subgraph Web["Web App (Next.js)"]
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
> The web app and the audio service (song analysis, cue models, set planner and DJ engine) live in private repositories.

---

## Author

Built by [Aaryan Sharma](https://www.saaryan.com) ([GitHub](https://github.com/sharmaaaryan4012) · [LinkedIn](https://www.linkedin.com/in/sharmaaaryan)). Public code contributions are not currently accepted.
