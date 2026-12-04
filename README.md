# Blendr | Let It DJ Your Playlist

<p align="center">
  <img src="public/preview/blendr-logo.png" alt="Blendr icon" width="76" />
</p>

**Blendr** plays songs like a DJ. Pick two songs from the shelf and the first one is mixed into the second the way a DJ would do it: hook teases, call and response over a looped beat, build-ups and drops, backspins and more.

**[Live App (`blendr.saaryan.com`)](https://blendr.saaryan.com)** · **[App Preview](#app-preview)** · **[Architecture](#architecture)**

---

## Overview

Playlists stop and start. Crossfades just turn one song down while the next comes up. Blendr listens to every song first (where the beat lands, what key it's in, where the hook kicks in), picks the moment the first song should leave and the second should arrive, and then plays the change as a real move: beat-matched, key-matched, on the phrase.

This repository is the public overview of [`blendr.saaryan.com`](https://blendr.saaryan.com). The code is private.

---

## App Preview

Real captures of the live site.

<table>
  <tr>
    <td align="center"><strong>Pick Two Songs</strong></td>
    <td align="center"><strong>Share It</strong></td>
  </tr>
  <tr>
    <td width="50%"><img src="public/preview/desktop-shelf.png" alt="Blendr song shelf with Kala Chashma and Woh Ladki Jo in the playlist" /></td>
    <td width="50%"><img src="public/preview/desktop-share.png" alt="Shared set page" /></td>
  </tr>
  <tr>
    <td align="center" colspan="2"><strong>Your Set, Move by Move</strong></td>
  </tr>
  <tr>
    <td colspan="2"><img src="public/preview/desktop-set.png" alt="Set player with chapter seek bar, drop marker and the list of DJ moves" /></td>
  </tr>
</table>

<p align="center">
  <img src="public/preview/mobile-shelf.png" alt="Blendr on a phone with the Play button pinned to the bottom" width="280" />
</p>

---

## Product Pillars

- **Pick Two, Press Play**: Choose two songs from the shelf. The first plays first, and Swap order flips them, because A into B is a different mix from B into A.
- **A DJ, Not a Crossfade**: Every change is a routine chosen for that pair of songs: hook tease, call and response, build and drop, long blend with a bass swap, double drop, acapella ride, backspin, tape stop or stutter cut.
- **On the Beat, In Key**: Songs meet halfway in tempo, the second song is nudged into a compatible key, and every move lands on a phrase line.
- **Made to Share**: Each set plays in the browser with a chapter seek bar and a marker at the drop, downloads as MP3, and gets its own share link.

---

## Web App Stack

- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript 5
- **Styling**: Tailwind CSS v4 with a near-black (`#0E0E0E`) and green (`#1ED760`) palette, Figtree, hand-drawn line icons
- **Interaction**: A two-song playlist with order swapping, a custom chapter seek bar with drop markers and keyboard seeking, and a list of the DJ moves that jumps to each one
- **SEO & Metadata**: Per-page titles, descriptions and canonical URLs, Open Graph and Twitter cards generated at build time, Schema.org `WebApplication` and `FAQPage` JSON-LD, sitemap, robots rules, web manifest, and [`llms.txt`](https://blendr.saaryan.com/llms.txt)
- **Deployment**: Vercel with security headers

---

## Architecture

Every set starts from the songs themselves: Blendr analyses each one, plans where the first song should leave and the second should arrive, then performs the change and masters the result.

```mermaid
graph TD
    subgraph Engine["Audio Engine (Python)"]
        Prep[Song Prep: stems, beat, key]
        Plan[Set Planner: exit and entry points]
        DJ[DJ Engine: routine, key and tempo matching]
        Master[Mastering]
    end

    subgraph Web["Web App (Next.js)"]
        Shelf[Song Shelf and Playlist]
        Player[Set Player and Chapter Bar]
        Share[Shared Set Page]
    end

    Prep --> Plan
    Plan --> DJ
    DJ --> Master
    Shelf -- Two Songs --> Player
    Master -- Set and Timeline --> Player
    Player -- Share Link --> Share
```

---

## Authors

Built by [Aaryan Sharma](https://www.saaryan.com) ([GitHub](https://github.com/sharmaaaryan4012) · [LinkedIn](https://www.linkedin.com/in/sharmaaaryan)) and Aryaman Sharma ([GitHub](https://github.com/aryamansh30) · [LinkedIn](https://www.linkedin.com/in/aryamansharma30/)). Public code contributions are not currently accepted.
