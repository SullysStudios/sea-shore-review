# ADR-004: GSAP, Lenis and cinematic photography (owner decision)

Date: 8 December 2026 · Status: **Accepted**. Supersedes ADR-003's "deferred/rejected" entries for GSAP, ScrollTrigger and Lenis, and its "CSS only" motion approach.

**Update, 22 December 2026:** GSAP and the sample photos described here are no longer used. The homepage tour runs on Lenis and `src/scripts/home-walk.ts`. See `DESIGN.md`.

## Decision

The owner asked for GSAP website animation with full-screen image transitions, full-screen cinematic photography, page transitions, Lenis smooth scrolling, circular image reveals and fade-and-blur transitions. The owner chose **labelled sample photos** until approved SeaShoreHousing photos exist.

## Libraries (pinned)

| Package | Version | Licence | Use |
|---------|---------|---------|-----|
| gsap (+ ScrollTrigger, SplitText) | 3.15.1 | GSAP "Standard No Charge" licence (Webflow). Commercial use allowed. Not OSI open source. Prohibited only for building competing visual animation tools | Timelines, scroll-scrubbed and pinned scenes, masked line reveals |
| lenis | 1.3.30 | MIT | Smooth scrolling, driven by GSAP's ticker, synced to ScrollTrigger |
| sharp | 0.35.5 | Apache-2.0 | Build-time image optimisation and photo preparation |

All versions pass pnpm's minimum-release-age policy without exceptions.

## What was built (`src/scripts/motion.ts`, `src/styles/global.css`, `src/pages/index.astro`)

| Effect | Implementation |
|--------|----------------|
| Full-screen cinematic hero | 100svh photograph. On arrival it pulls focus out of a 16 px blur and settles from 1.22 to 1.06 scale (2.6 s). The headline gets a SplitText masked line reveal, and the supporting copy fades up out of blur |
| Full-screen image transition | Scrolling the hero contracts the full-bleed photo into a rounded frame (`clip-path: inset(... round 32px)`), with parallax drift. The copy lifts away through blur |
| Circular image reveal | Pinned scene: `clip-path: circle(9%)` grows to `circle(78%)` while the photo de-zooms 1.35 to 1, then the text arrives |
| Cinematic photo story | Three full-screen photos, pinned. Each wipes up over the last (`clip-path: inset(100% 0 0 0)` to `inset(0)`) with a counter-zoom. Captions blur out and in |
| Horizontal gallery | Accommodation cards pin and slide sideways on desktop. It only pins if the row genuinely overflows |
| Fade and blur reveals | `ScrollTrigger.batch` on `[data-reveal]`: blur(12px) to 0, rise and stagger |
| Parallax frames | Support and professionals photos drift inside shaped frames |
| Magnetic buttons | Primary calls to action follow the pointer slightly (fine pointers only) |
| Page transitions | Cross-document View Transitions. The new page is revealed as a **circle growing from the click point** while the old page recedes (blur, dim, scale). Script inline in `<head>` (`pageswap`/`pagereveal`) |
| Lenis | `lerp 0.09`, anchors with header offset, paused while the mobile menu is open, `data-lenis-prevent` honoured |

## Safeguards kept

- **No JavaScript:** every section is complete and visible. Verified with JavaScript disabled: 0 hidden elements, and the full page renders.
- **No flash and no stuck content:** only elements about to animate are hidden, via `html.motion-pending` set inline. A 3 s failsafe removes it if the script never runs.
- **Reduced motion:** all GSAP effects sit inside `gsap.matchMedia('(prefers-reduced-motion: no-preference)')`. Under `reduce` there is no pinning, scrubbing or splitting. Lenis switches to 1:1 scrolling itself, and page transitions become a short fade. Verified with screenshots.
- **Keyboard and assistive technology:** Lenis keeps native keyboard and scrollbar scrolling. SplitText `aria: auto` labels the split headline.
- **Layout:** no horizontal overflow at 320 px or 390 px (verified). GSAP reverts layout classes when conditions stop matching.

## Photography (sample, labelled)

Register: `src/data/photos.ts`. Credits page: `/photo-credits/`. Every image shows "Sample photo · not a SeaShoreHousing property" plus a credit, and `RELEASE=1` fails the tests while any sample remains.

| Photo | Source | Licence | Changes |
|-------|--------|---------|---------|
| White bedroom | Wikimedia Commons (Government of the US Virgin Islands) | Public domain | Exposure brightened, resized, metadata removed |
| Open kitchen | Wikimedia Commons, Chris Olszewski | CC BY-SA 4.0 | Faces on magazine covers blurred, resized, metadata removed |
| Lounge and dining | Wikimedia Commons, Chris Olszewski | CC BY-SA 4.0 | Framed personal photos blurred, resized, metadata removed |

- **Rejected in review:** a CC0 living-room photo that showed a person asleep on a sofa (seen only at full size). It was removed entirely.
- **Avoided:** a Commons uploader whose images may be AI-generated, and street scenes showing real house numbers.
- **Not obtained:** rawpixel CC0 images were only available at 1024 px, and two further Commons images were rate-limited.

## Evidence (local workerd preview, 8 Dec 2026)

- `pnpm test`: 15/15. Build: 0 errors. Browser console: 0 errors (desktop, phone, reduced motion).
- Lighthouse home, mobile: performance **97**, accessibility **100**, best practices **100**. LCP 1.4 s, CLS 0, TBT 190 ms.
- Lighthouse home, desktop: **100 / 100 / 100**. LCP 0.4 s.
- Motion bundle: about 144 KB minified, before compression (GSAP, ScrollTrigger, SplitText, Lenis).
- Screenshots: `scripts/showcase-shots.mjs`, covering hero, contraction, circle, story wipe, gallery, phone and reduced motion.

## Trade-offs accepted by the owner

- About 60 KB of the bundle goes unused on inner pages (Lighthouse "unused JavaScript"). Splitting `motion.ts` per page is a follow-up.
- GSAP's licence is free but proprietary.
- Motion now carries the home page's voice. This intentionally overrides Impeccable's "one authored moment" default, under its "the brief wins" rule.
