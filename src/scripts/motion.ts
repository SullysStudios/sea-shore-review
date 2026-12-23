// Motion system (ADR-004): GSAP (ScrollTrigger, SplitText) and Lenis.
// Principles: content is complete without JavaScript; only elements about to
// animate are hidden (html.motion-pending, set inline in <head> with a 3 s
// failsafe); every effect lives in gsap.matchMedia so reduced motion gets a calm,
// static page. Light on low-powered PCs: only transform and opacity are
// animated (no filters, no WebGL, no clip-path on photos), will-change is set
// only while a scrubbed effect is active, and the heavier effects (smooth
// scrolling, pinned gallery, parallax, magnetic buttons) are skipped on devices
// that report little memory or few cores, or ask to save data.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { logoHover } from './logo-hover';
import { veil } from './veil';

gsap.registerPlugin(ScrollTrigger, SplitText);

const root = document.documentElement;
const reveal = () => root.classList.remove('motion-pending');
const $ = <T extends Element = HTMLElement>(sel: string, scope: Element | Document = document) => scope.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string, scope: Element | Document = document) => Array.from(scope.querySelectorAll<T>(sel));

/* ---------- Device budget ---------- */
// deviceMemory and connection are Chromium-only: a missing value is "unknown", not low-end.
const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
const lowEnd = (nav.deviceMemory ?? 8) <= 4 || (nav.hardwareConcurrency ?? 8) <= 4 || nav.connection?.saveData === true;
root.classList.toggle('low-motion', lowEnd);

/* ---------- Lenis smooth scrolling (capable devices only) ---------- */
// Lenis keeps native keyboard, scrollbar and assistive-technology scrolling, and
// turns itself off under reduced motion. Low-end devices keep native scrolling.
let lenis: Lenis | null = null;
if (!lowEnd) {
  lenis = new Lenis({
    lerp: 0.1,
    anchors: { offset: -96 },
    prevent: (node: HTMLElement) => !!node.closest?.('.menu-panel, [data-lenis-prevent], [data-lenis-prevent-horizontal]'),
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis!.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  $$<HTMLDetailsElement>('details.menu').forEach((d) => d.addEventListener('toggle', () => (d.open ? lenis!.stop() : lenis!.start())));
}

/* ---------- Effects ---------- */
const EASE = 'expo.out';
// The opening veil covers the page briefly: delay the first reveals until it lifts.
const veilCovering = root.classList.contains('veil-on');

/** Headings rise line by line out of a mask. data-split="load" plays at once (the hero). */
function splitHeadings() {
  $$('[data-split]').forEach((el) => {
    const onLoad = el.dataset.split === 'load';
    gsap.set(el, { autoAlpha: 0 });
    SplitText.create(el, {
      type: 'lines,words',
      mask: 'lines',
      autoSplit: true,
      onSplit(self) {
        gsap.set(el, { autoAlpha: 1 });
        return gsap.from(self.words, {
          yPercent: 120,
          rotationX: -40,
          transformOrigin: '50% 100%',
          transformPerspective: 600,
          duration: onLoad ? 1.3 : 1.1,
          stagger: onLoad ? 0.045 : 0.035,
          ease: EASE,
          delay: onLoad ? (veilCovering ? 0.75 : 0.15) : 0,
          scrollTrigger: onLoad ? undefined : { trigger: el, start: 'top 86%', once: true },
        });
      },
    });
  });
}

/** Hero supporting copy follows the headline. */
function heroFades() {
  const items = $$('.home-hero [data-fade], .page-head [data-fade]');
  if (items.length) gsap.from(items, { autoAlpha: 0, y: 22, duration: 0.9, stagger: 0.1, ease: EASE, delay: 0.55 });
}

/** A navy curtain lifts off each framed photo while the photo settles from a slight zoom. */
function curtains() {
  $$('[data-curtain]').forEach((frame) => {
    const curtain = $('.curtain', frame);
    const img = $('img', frame);
    if (!curtain) return;
    const onLoad = frame.dataset.curtain === 'load';
    gsap.set(curtain, { scaleY: 1, transformOrigin: '50% 0%' });
    const tl = gsap.timeline({
      delay: onLoad ? 0.25 : 0,
      scrollTrigger: onLoad ? undefined : { trigger: frame, start: 'top 82%', once: true },
    });
    tl.to(curtain, { scaleY: 0, duration: 1.05, ease: 'power4.inOut' }, 0);
    if (img) tl.fromTo(img, { scale: 1.14 }, { scale: 1, duration: 1.6, ease: 'power3.out', clearProps: 'transform' }, 0.15);
  });
}

/** Section rules draw from left to right as each section arrives. */
function drawRules() {
  const rules = $$('[data-rule]');
  if (!rules.length) return;
  gsap.set(rules, { scaleX: 0, transformOrigin: '0% 50%' });
  ScrollTrigger.batch(rules, {
    start: 'top 90%',
    once: true,
    onEnter: (els) => gsap.to(els, { scaleX: 1, duration: 1.2, ease: 'power3.inOut', stagger: 0.1 }),
  });
}

/** List rows and blocks rise in, a few at a time.
 *  Opacity only, never visibility: hidden rows must stay in the Tab order, or
 *  keyboard users skip every link that has not yet been scrolled into view.
 *  A row that receives focus before it has risen in shows at once. */
function reveals() {
  const items = $$('[data-reveal]');
  if (!items.length) return;
  gsap.set(items, { opacity: 0, y: 26 });
  ScrollTrigger.batch(items, {
    start: 'top 90%',
    once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.9, ease: EASE, stagger: 0.07, overwrite: true }),
  });
  const onFocus = (e: FocusEvent) => {
    const item = (e.target as Element).closest?.<HTMLElement>('[data-reveal]');
    if (item && Number(gsap.getProperty(item, 'opacity')) < 1) gsap.to(item, { opacity: 1, y: 0, duration: 0.2, overwrite: true });
  };
  document.addEventListener('focusin', onFocus);
  return () => document.removeEventListener('focusin', onFocus);
}

/** How it works: the navy line follows your scroll down the steps. */
function stepsProgress() {
  $$('[data-steps]').forEach((list) => {
    const bar = $('[data-steps-progress]', list);
    if (!bar) return;
    gsap.fromTo(bar, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: list, start: 'top 70%', end: 'bottom 55%', scrub: 0.4 } });
  });
}

/** Inside our homes: the section pins and scroll walks the photo strip sideways. */
function pinnedGallery() {
  const gallery = $('[data-gallery]');
  const section = gallery?.closest<HTMLElement>('.sec');
  const track = gallery && $('.gallery__track', gallery);
  const count = gallery && $('[data-gallery-count]', gallery);
  if (!gallery || !section || !track) return;
  gallery.classList.add('gallery--pinned');
  const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
  if (distance() < 120) { gallery.classList.remove('gallery--pinned'); return; }
  const items = $$('.gallery__item', track);
  const tween = gsap.to(track, {
    x: () => -distance(),
    ease: 'none',
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: () => `+=${distance()}`,
      pin: true,
      scrub: 0.8,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onToggle: (self) => { track.style.willChange = self.isActive ? 'transform' : ''; },
      onUpdate: (self) => {
        if (!count) return;
        const i = Math.min(items.length, Math.round(self.progress * (items.length - 1)) + 1);
        count.textContent = String(i).padStart(2, '0');
      },
    },
  });
  // Each photo eases out of a slight zoom as it crosses the screen.
  items.forEach((item) => {
    const img = $('img', item);
    if (img) gsap.fromTo(img, { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: item, containerAnimation: tween, start: 'left right', end: 'center center', scrub: true } });
  });
  return () => gallery.classList.remove('gallery--pinned');
}

/** Gentle depth: photos drift a little slower than the page. */
function parallax() {
  $$('[data-parallax]').forEach((el) => {
    const target = el.matches('.closing__media') ? el : $('picture', el);
    if (!target) return;
    gsap.fromTo(target, { yPercent: -6 }, {
      yPercent: 6,
      ease: 'none',
      scrollTrigger: {
        trigger: el.closest('section') ?? el,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
        onToggle: (self) => { (target as HTMLElement).style.willChange = self.isActive ? 'transform' : ''; },
      },
    });
  });
}

/** Full-screen moment: scrolling past the hero, its photo grows to fill the screen. */
function heroExpand() {
  const hero = $('.home-hero');
  const frame = hero && $('.home-hero__photo .frame', hero);
  const copy = hero && $('.home-hero__copy', hero);
  const caption = hero && $('.home-hero__photo .fig', hero);
  const routes = hero && $('.home-hero__routes', hero);
  if (!hero || !frame || !copy) return;
  const fit = () => {
    const r = frame.getBoundingClientRect();
    const heroTop = hero.getBoundingClientRect().top;
    const top = r.top - heroTop; // position inside the pinned hero
    return {
      x: document.documentElement.clientWidth / 2 - (r.left + r.width / 2),
      y: window.innerHeight / 2 - (top + r.height / 2),
      scale: Math.max(document.documentElement.clientWidth / r.width, window.innerHeight / r.height) * 1.04, // a little overscan hides sub-pixel edges
    };
  };
  let f = fit();
  frame.style.zIndex = '5';
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: hero,
      start: 'top top',
      end: '+=110%',
      pin: true,
      scrub: 0.7,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onRefreshInit: () => { gsap.set(frame, { clearProps: 'transform' }); f = fit(); },
      onToggle: (self) => { frame.style.willChange = self.isActive ? 'transform' : ''; },
    },
  })
    // Opacity, not visibility: the hero's links stay in the Tab order.
    .to(copy, { yPercent: -18, opacity: 0, ease: 'power2.in', duration: 0.45 }, 0)
    .to([caption, routes].filter(Boolean), { opacity: 0, duration: 0.3 }, 0)
    .to(frame, { x: () => f.x, y: () => f.y, scale: () => f.scale, ease: 'power2.inOut', duration: 1 }, 0);
  // Tabbing into the hero after it has started to fill the screen: go back to
  // the start of the pin so the focused link is visible, not under the photo.
  const st = tl.scrollTrigger!;
  const onFocus = (e: FocusEvent) => {
    const t = e.target as Element;
    if (t === hero || !(copy.contains(t) || routes?.contains(t)) || st.progress === 0) return;
    if (lenis) lenis.scrollTo(st.start, { immediate: true, force: true });
    else window.scrollTo(0, st.start);
    tl.progress(0);
  };
  hero.addEventListener('focusin', onFocus);
  return () => { frame.style.zIndex = ''; hero.removeEventListener('focusin', onFocus); };
}

/** The closing room opens from a narrow window to the full screen. */
function closingReveal() {
  const media = $('.closing__media');
  if (!media) return;
  gsap.fromTo(media, { clipPath: 'inset(14% 18% 14% 18%)' }, {
    clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
    scrollTrigger: { trigger: '.closing', start: 'top 85%', end: 'top 15%', scrub: 0.6 },
  });
}

/** Section labels count up to their number as they arrive. */
function sectionNumbers() {
  $$('.sec__n').forEach((n) => {
    const target = Number(n.textContent);
    if (!target) return;
    const o = { v: 0 };
    n.textContent = '00';
    gsap.to(o, {
      v: target, duration: 0.9, ease: 'power2.out',
      scrollTrigger: { trigger: n, start: 'top 92%', once: true },
      onUpdate: () => { n.textContent = String(Math.round(o.v)).padStart(2, '0'); },
    });
  });
}

/** Primary buttons lean towards the pointer. */
function magnetic() {
  $$('[data-magnetic]').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
    let r = el.getBoundingClientRect();
    const enter = () => { r = el.getBoundingClientRect(); };
    const move = (e: PointerEvent) => {
      xTo((e.clientX - (r.left + r.width / 2)) * 0.22);
      yTo((e.clientY - (r.top + r.height / 2)) * 0.3);
    };
    const leave = () => { xTo(0); yTo(0); };
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
  });
}

const mm = gsap.matchMedia();
mm.add(
  {
    motion: '(prefers-reduced-motion: no-preference)',
    desktop: '(min-width: 56rem)',
    finePointer: '(hover: hover) and (pointer: fine)',
  },
  (ctx) => {
    const { motion, desktop, finePointer } = ctx.conditions as Record<string, boolean>;
    if (!motion) return; // Reduced motion: static, complete page.
    splitHeadings();
    heroFades();
    curtains();
    drawRules();
    const undoReveals = reveals();
    stepsProgress();
    sectionNumbers();
    let undoGallery: (() => void) | void;
    if (desktop && !lowEnd) undoGallery = pinnedGallery();
    if (!lowEnd) parallax();
    if (!lowEnd) closingReveal();
    let undoHero: (() => void) | void;
    if (desktop && !lowEnd) undoHero = heroExpand();
    if (finePointer && !lowEnd) magnetic();
    return () => { undoReveals?.(); undoGallery?.(); undoHero?.(); };
  },
);

veil();
logoHover();
reveal();
// Recalculate pinned sections once images and fonts have settled.
window.addEventListener('load', () => ScrollTrigger.refresh());
document.fonts?.ready.then(() => ScrollTrigger.refresh());
