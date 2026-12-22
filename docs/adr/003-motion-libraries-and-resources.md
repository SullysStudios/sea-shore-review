# ADR-003: Animation, libraries and resources

Date: 8 December 2026 · Status: **Partly superseded by ADR-004.** The owner chose GSAP, ScrollTrigger and Lenis, plus labelled sample photography. The remaining entries stand (the React+Vite stack change is **not** adopted; see the last section)

The owner supplied a list of animation libraries, scroll libraries, UI kits, resources and a recommended stack written for a premium estate agency. Each item was judged against this project's constraints (`PRODUCT.md`, `DESIGN.md`, and the brief):

- works without JavaScript
- slow phones
- WCAG 2.2 AA, including reduced motion
- visitors who may be under stress
- no photographs until approved ones exist
- Astro on Cloudflare Workers, already approved (ADR-001, ADR-002)

It was also judged against the Impeccable guidance in `animate.md`: *"Do not add a dependency for an effect the existing stack can express cleanly"*.

**Update, 22 December 2026:** Lucide has been removed. Controls now use words, so the site has no icon set. See `DESIGN.md`.

## Adopted now

| Item | How it is used | Why |
|------|----------------|-----|
| **Lucide** (`@lucide/astro` 1.88.0, ISC; 1.89.0 was rejected by pnpm's minimum-release-age policy and no exception was added) | `src/components/Icon.astro` maps our icon names to Lucide components. Icons render to inline SVG at build time | A consistent, well-drawn icon system with no client JavaScript |
| **CSS motion** (View Transitions, scroll-driven animations, keyframes) | `src/styles/global.css`, Motion section | Covers the suitable items from list section 5 with no download. See the mapping below |
| **Lighthouse** 13.7.0 | Mobile baseline run against local workerd preview | Performance and accessibility evidence (results below) |
| **Web Vitals** | Targets already in the implementation plan: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 | Field measurement once the site is live |
| **WebAIM / WAVE** | Contrast checks and manual review during QA (B-16) | Manual accessibility pass; WAVE needs a public or staging URL |
| **MDN, TypeScript, Vite** (via Astro) | Already in use; Astro builds with Vite | No change |

## Animation list (section 5) mapped to this site

| Suggested | Decision | Implementation |
|-----------|----------|----------------|
| Full-screen cinematic property photography | **Deferred** | No approved photographs (D-16). The hero has a photo frame ready |
| Slow hero image zoom | **Ready, inactive** | `.hero img.hero-photo` drifts from scale 1.08 to 1 over 14 s, then stops. It activates when an approved photo is added. It is off with reduced motion |
| Animated text reveals | **Adopted (focal moment)** | Hero heading, lede, buttons and call line rise in sequence (700 ms, ease-out) |
| Smooth navigation appearance | **Adopted** | The sticky header gains shadow as the page scrolls (scroll-driven, state not decoration) |
| Scroll-triggered image scaling | **Rejected** | Decorative. It conflicts with "one authored moment" |
| Staggered card animations | **Adopted, once** | Accommodation cards only (a real list), with a capped stagger via `animation-timeline: view()`. In unsupported browsers the content is simply visible |
| Image zoom on hover | **Adopted** | The card stays still and its photo scales to 1.04 (the child carries the motion) |
| Animated property filters, listing transitions | **Not applicable** | No live listings: availability is never published |
| Interactive property galleries, full-screen reveals, parallax, animated floor plans | **Deferred / rejected** | No photos or floor plans. Parallax harms people with vestibular disorders. Revisit with approved media |
| Interactive viewing-booking buttons | **Covered** | "Request a callback" is the safe contact route. No online booking in this release |
| Fade and blur page transitions | **Adopted** | Cross-document View Transitions: 160 ms out, 340 ms in with a 3 px blur. Header and mobile bar stay fixed. Reduced motion uses a plain fade |
| Circular image reveals, clip-path transitions | **Deferred** | Revisit with real photography |
| Smooth section transitions | **Adopted** | FAQ answers expand smoothly (`interpolate-size`) and the mobile menu drops in |

**Motion thesis.** The focal moment is the "What do you need?" chooser rising over the hero, with its three equal front doors settling in turn. This expresses the product principle of three equal routes in. Everything else is feedback or continuity. Every spatial movement sits behind `prefers-reduced-motion: no-preference`. Reduced motion keeps opacity and colour feedback only.

## Libraries considered and not adopted (yet)

| Library | Status | Reason / when it would fit |
|---------|--------|----------------------------|
| GSAP + ScrollTrigger | Deferred | Free but under GSAP's own "Standard no-charge" licence, not open source. Fits only if a future sequenced, interruptible animation outgrows CSS |
| Motion (motion.dev) | Deferred, **first choice** if JS animation is needed | MIT licence with a small vanilla `animate`/`inView` API that works in Astro islands without React. Candidate for a future photo gallery |
| Anime.js | Deferred | Overlaps with Motion |
| React Spring | Rejected | React-only, and the site ships no React |
| AutoAnimate | Deferred | Useful for the **staff queue** (list reordering) when it is built |
| Lottie, Rive | Deferred | Need designed animation assets. Possible later for a friendly illustrated state |
| Lenis | **Rejected** | Smooth-scroll hijacking breaks native scrolling, assistive technology and the find-in-page jump. It harms users on slow phones |
| AOS, ScrollReveal | **Rejected** | They hide content until JavaScript runs, which fails the no-JavaScript principle. Superseded by CSS scroll-driven animation |
| Theatre.js, Three.js, React Three Fiber | Rejected | There is no 3D need, and the payload and battery cost are wrong for this audience |
| Codrops tutorials | Reference only | Inspiration. Check each demo's licence before reusing code |
| Tailwind CSS | Not adopted | The project has a documented CSS design system (`DESIGN.md`). Revisit only if the team standardises on it |
| shadcn/ui, Radix UI | Not adopted for public site | React component kits. Radix's accessible patterns are a **reference for the staff app** (dialogs, menus), which may use React islands |
| 21st.dev | Reference only | Commercial and community component gallery. Check licences per component |

## Lighthouse baseline (local workerd preview, mobile emulation, 8 Dec 2026)

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
|------|-------------|---------------|----------------|-----|-----|-----|-----|
| `/` | 100 | 100 | 96 → favicon fixed | 60* | 0.9 s | 0 | 30 ms |
| `/request-a-callback/` | 100 | 100 | 96 → favicon fixed | 50* | 0.9 s | 0.018 | 0 ms |

\* The low SEO score is expected: every preview page carries `noindex` (the preview banner rule). Release builds set `PUBLIC_PREVIEW=0`. The callback page's missing meta description has been added.

Motion was verified with `scripts/motion-frames.mjs`, which captures timed frames in normal and reduced motion. `impeccable motion-capture` could not be used: it waits for every animation to finish, and scroll-linked animations never report as finished.

## Recommended final stack (section 7): not adopted

The list recommends React + Vite + GSAP + Lenis + Motion + shadcn/ui. Adopting it would replace the approved Astro + Workers architecture (ADR-001/002) and conflict with the brief's "semantic HTML and small amounts of JavaScript". The current stack already provides Vite (Astro's build tool), TypeScript, and the option of React islands where a feature genuinely needs them (likely the staff app).

**Decision for the owner, if they still want it:** a full move to React + Vite would mean re-platforming, a larger JavaScript payload on slow phones, and rework of the no-JavaScript callback form. The technical recommendation is to keep Astro.

The learning order (section 6) is a personal study plan, not a project decision, so it is not recorded here.
