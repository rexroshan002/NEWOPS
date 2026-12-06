# Through the Clouds

<p align="center">
  <a href="https://rexroshan002.github.io/NEWOPS/" target="_blank" rel="noopener noreferrer">
    <img src="./docs/preview.gif" alt="Through the Clouds interactive preview — soundtrack player, psychology mirror, archival sky keepsake, and sliceable gravity letters" width="760" />
  </a>
</p>

<p align="center">
  <a href="https://rexroshan002.github.io/NEWOPS/"><strong>Live Experience → rexroshan002.github.io/NEWOPS</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/rexroshan002/NEWOPS">Repository</a>
</p>

An interactive full-viewport (`100vw × 100vh`) twilight cloud-flight web experience built with **Three.js**, **GSAP**, **Web Audio**, and **Canvas PNG export**. Visitors ascend through a volumetric 3D sky, choose a soundtrack, tear off their birth date on an interactive desk calendar, reveal their constellation star chart, answer three psychology-driven Mirror prompts, leave with a personalized archival **Sky Keepsake** card, and uncover a hidden-until-scroll **Gravity Letters** (`MADE WITH REX💖`) glyph-sand slicer.

---

## Experience Flow

1. **01 · Soundtrack** — Pick from six curated tracks with custom album art, adaptive palette extraction, full playback controls (play/pause, previous/next, ±10s seek, scrub bar, mute/volume, repeat), live preview audio with a Web Audio ambient chord synth fallback, and animated heart likes with a live likers list.
2. **02 · Desk Calendar** — Choose your birth year (grouped by eras), month, and day on a tactile tear-off calendar sheet with peeling animations and synthesized Web Audio paper foley.
3. **03 · Star Chart** — Generates a custom SVG constellation map for your birth date, displaying your zodiac sign, element, planetary ruler, weekday of birth, and an astronomical note.
4. **04 · The Mirror** — Three curiosity-gap psychology dilemmas (the sealed envelope, the floating number, and the winter clone) designed around Information Gap Theory. Each choice reveals a concise reflection and computes one of four archetypes (*Midnight Romantic*, *Velvet Realist*, *Luminous Idealist*, or *Quiet Observer*).
5. **05 · The Real Question** — A playful finale where declining triggers a viewport-safe dodging button that adapts its commentary to your archetype and constellation, while accepting bursts celebratory confetti.
6. **06 · Sky Keepsake & Mobile UPI Pay** — Sign your name to personalize an archival celestial boarding-pass keepsake (complete with orbital constellation medallion, perforated divider, and peeking vinyl sleeve), download it as a high-resolution `1080×1350` PNG, or share it with a curiosity-gap caption and live link. Includes a GSAP-animated steaming coffee cup pointing to a live scannable UPI QR code plus a one-tap **Pay via UPI** deep link that opens installed UPI apps directly on mobile, alongside icon-only social links.
7. **Hidden Finale · Gravity Letters (`MADE WITH REX💖`)** — Unlocked strictly after Step 6 and hidden cleanly below the fold (with zero scrollbars) until the visitor scrolls down. Dragging across the monumental glyph-sand headline slices through the letters with a luminous champagne trail, shattering cut pieces under gravity into a glittering floor dune before pouring smoothly back into place.

---

## Key Features

- **Real-Time 3D Volumetric Sky**: Procedural FBM noise cloud layers, twilight gradient sky shader, and an emerging starfield built with Three.js (`SRGBColorSpace`, `ACESFilmicToneMapping`, automatic WebGL context-loss recovery, and software-WebGL frame pacing).
- **Strict `100vw × 100vh` Framing & Hidden Scrollbars**: Every stage occupies the full viewport seamlessly with hidden scrollbars across browsers and smooth snap reveal for the post-survey Gravity Letters screen.
- **Procedural UI Sound Engine**: Zero external audio files required for interface feedback — Web Audio API synthesizes tactile foley (`tap`, `select`, `peel`, `step`, `like`, `dodge`, `coffee`, `celebrate`, `slice`, `shatter`, `pour`) with a top-bar mute toggle.
- **High-Resolution Keepsake Export (`1080×1350`)**: Renders the live Sky Keepsake onto an offscreen HTML5 Canvas with double champagne-gold frames, orbital constellation medallion, boarding-pass notches, vinyl disc + album cover, and archival footer stamp.
- **Curiosity-Gap Social Sharing**: Uses the Web Share API (`navigator.share` with PNG attachment when supported, plus URL and clipboard + PNG fallback) paired with a dynamically tailored psychological hook and live link (`https://rexroshan002.github.io/NEWOPS/`).
- **Mobile-First Direct UPI Pay + GSAP Micro-Animations**: Tapping **Pay via UPI** or the QR code on mobile launches the user's UPI app via `upi://pay` deep link; desktop clicks copy the UPI ID and pulse the scannable QR code.

---

## Project Architecture

Core application logic is intentionally structured into **three primary source files**:

```text
├── index.html                        # Entry HTML, typography, 100vw×100vh shell & hidden Gravity Letters canvas
├── src/
│   ├── index.css                     # Twilight Velvet / Warm Ivory / Champagne-Rose theme & responsive styles
│   ├── main.tsx                      # Three.js sky, music player, Web Audio SFX, 6-step flow, PNG export, GSAP, Gravity Letters
│   └── assets/images/                # Local 1:1 album cover artwork (same-origin for safe Canvas PNG export)
├── docs/preview.gif                  # Interactive animated preview for README
├── .github/workflows/deploy-pages.yml # Automated GitHub Pages build & deployment workflow
├── public/.nojekyll                  # Prevents Jekyll processing on GitHub Pages
├── package.json                      # Scripts & dependencies
└── vite.config.ts                    # Vite config (base: './' for root & GitHub Pages subpath hosting)
```

---

## Tech Stack

- **Build & Language**: Vite 8, TypeScript 7
- **3D Graphics**: Three.js
- **Motion & Celebration**: GSAP, `canvas-confetti`
- **QR Generation**: `qrcode`
- **Audio**: HTML5 Audio (iTunes preview stream) + Web Audio API (ambient chord synth fallback & UI foley)
- **Styling**: CSS custom properties + Tailwind CSS v4

---

## Quick Start

### Prerequisites
- Node.js 18+ and npm

### Install & Run Locally

```bash
git clone https://github.com/rexroshan002/NEWOPS.git
cd NEWOPS
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

### Typecheck & Production Build

```bash
npm run lint     # Runs tsc --noEmit
npm run build    # Produces production bundle in dist/
npm run preview  # Previews the production build locally
```

---

## GitHub Pages Deployment

This repository includes `.github/workflows/deploy-pages.yml` and `base: './'` in `vite.config.ts` so every push to `main` automatically builds and publishes to **GitHub Pages**:

1. Push the repository to `https://github.com/rexroshan002/NEWOPS.git` (`main` branch).
2. In your repository on GitHub, open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. Once the **Deploy to GitHub Pages** workflow finishes (~1 min), the live app is available at:
   **`https://rexroshan002.github.io/NEWOPS/`**

---

## Customization

All personal links, tracks, prompts, and payment details live near the top of `src/main.tsx`:

| Constant | Purpose |
| --- | --- |
| `SHARE_URL` | Live URL included in every shared caption and Web Share payload (`https://rexroshan002.github.io/NEWOPS/`). |
| `LINKS` | Destination URLs for the icon-only Instagram, LinkedIn, and GitHub buttons in Step 6. |
| `UPI_ID` | UPI handle encoded into the live scannable QR code, mobile `upi://pay` deep link, and copy button. |
| `TRENDING_TRACKS` | Song metadata, local album cover paths, chord progressions for the ambient synth fallback, and initial likers. |
| `MIRROR_QUESTIONS` | The three psychological hook questions, options, insights, and archetype weights. |

---

## Author

Crafted by **Rex Roshan** — [Live App](https://rexroshan002.github.io/NEWOPS/) · [GitHub](https://github.com/rexroshan002/NEWOPS) · [LinkedIn](https://www.linkedin.com/in/rexroshan002/) · [Instagram](https://www.instagram.com/rexroshan00/)
