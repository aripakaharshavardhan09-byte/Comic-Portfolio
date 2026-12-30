# Aripaka Harsha Vardhan — Cinematic Developer Portfolio

A local-first React, Vite, TypeScript, Three.js, and GSAP portfolio transitioning from an illustrated late-night developer into a real-person hero reveal, grounded strictly in the supplied résumé (`public/Harsha-Resume.pdf`) and project metadata (`public/projects.json`).

## Local Development

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (default: `http://127.0.0.1:5173/`).

## Type Check & Production Build

```bash
npm run typecheck
npm run build
npm run preview
```

The production static bundle is written to `dist/` with all fonts (`@fontsource/*`) and local assets from `public/` included. No external APIs, paid services, or runtime CDN dependencies are required.

## Opening Sequence & Controls

- **17-second cinematic intro** plays once per browser session when visiting the root URL with no URL hash, no `prefers-reduced-motion`, and no `?view=recruiter` parameter.
  - **0.0–5.4 s:** Comic panels `01-workstation.webp` through `06-eyes.webp` in order with gold light dissolves and kinetic HTML `CLACK!`, `THUD!`, `ZAP!`, and `CLICK!` stamps. Sound is **off by default** and uses optional synthesized Web Audio API effects (no music).
  - **5.4–8.0 s:** Aspect-compensated zoom into the glowing amber monitor interior (`07-monitor.webp`, centered at `52% × 39.5%`).
  - **8.0–11.0 s:** Lazy-loaded Three.js perspective corridor featuring all five 16:9 project covers, pulling back to reveal extruded brushed-metal capitals spelling `HARSHA VARDHAN` over deep oxblood red (with a CSS 3D fallback if WebGL is unavailable).
  - **11.0–17.0 s:** Single transparent VP9 walk video (`walk/Harsha-Walk.webm` on desktop or `walk/Harsha-Mobile.webm` on mobile), synced to `video.currentTime` and `ended`, with `object-fit: contain` and automatic fallback to `walk/pose.png` if alpha/playback fails.
- **Skip intro / `Escape`:** Immediately stops all tweens, timers, RAF loops, sound, and video; restores scroll; shows final pose; and moves focus to the hero `<h1>`.
- **Replay / `R` key:** Re-triggers the intro from the header or footer (outside inputs).
- **Recruiter view (`?view=recruiter`):** Bypasses the intro and renders a concise, print-ready executive summary with direct links and PDF résumé download.
- **No-WebGL test hook:** Append `?nowebgl=1` to verify the CSS 3D perspective fallback.

## Privacy & Disclosures

- All content is derived from `public/Harsha-Resume.pdf` and `public/projects.json`.
- The phone number is intentionally omitted from the public site and supplied PDF.
- Project cover images are illustrative **concept artwork** and are labeled accordingly.
- SpinClean payment (Razorpay), Google Maps, and coupon integrations were documented only; live payments are not claimed.
- Student Academic Management System is a team contribution (C4GT-HUB Team 08, CTPO module) with no real student records displayed.

## Free Static Deployment (from `dist/`)

Do not deploy until approved. When ready, run `npm run build` and publish `dist/` to any free static host:

- **Netlify Drop / CLI:** Set build command `npm run build` and publish directory `dist`.
- **Cloudflare Pages:** Connect the repository, build command `npm run build`, output directory `dist`.
- **GitHub Pages:** Set `base: '/<repo-name>/'` in `vite.config.ts` (all asset URLs use a base-aware helper) and deploy `dist/`.
- **Vercel (Hobby):** Framework preset `Vite`, build command `npm run build`, output directory `dist`.
