// Full-screen page transitions with GSAP. A navy veil sweeps up over the page
// when you follow a link on this site, then lifts off the next page from the
// bottom edge. The first page of a visit opens with the same veil and the name
// rising into view. Transforms only; skipped entirely under reduced motion.
// The veil never blocks reading for long: the first-visit intro is over within
// 1.7 seconds, a page change costs about 0.4 seconds before the next page loads,
// and an inline failsafe in Base.astro uncovers the page if this script fails.
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);

export function veil() {
  const el = document.querySelector<HTMLElement>('.veil');
  const mark = el?.querySelector<HTMLElement>('.veil__mark');
  const root = document.documentElement;
  if (!el || !mark) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { root.classList.remove('veil-on'); return; }

  let first = false;
  let arriving = false;
  try {
    first = !sessionStorage.getItem('visited');
    arriving = !!sessionStorage.getItem('veil');
    sessionStorage.setItem('visited', '1');
    sessionStorage.removeItem('veil');
  } catch { /* storage blocked: no veil */ }

  const split = SplitText.create(mark, { type: 'chars', mask: 'chars' });

  // Lift the veil off this page.
  if (root.classList.contains('veil-on') && (first || arriving)) {
    gsap.set(el, { yPercent: 0, visibility: 'visible' });
    root.classList.remove('veil-on');
    const tl = gsap.timeline();
    if (first) {
      // Name rises (about 0.85 s), holds briefly, then leaves as the veil lifts: 1.7 s in all.
      tl.from(split.chars, { yPercent: 110, duration: 0.5, stagger: 0.02, ease: 'expo.out' })
        .to(split.chars, { yPercent: -110, duration: 0.35, stagger: 0.01, ease: 'expo.in' }, '+=0.1');
    } else {
      gsap.set(mark, { autoAlpha: 0 });
    }
    tl.to(el, { yPercent: -100, duration: first ? 0.45 : 0.55, ease: 'expo.inOut' }, first ? '-=0.3' : 0.05)
      .set(el, { visibility: 'hidden', yPercent: 100 })
      .set(mark, { autoAlpha: 1 });
  } else {
    root.classList.remove('veil-on');
    gsap.set(el, { yPercent: 100, visibility: 'hidden' });
  }

  // Cover the page, then navigate.
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest?.('a[href]') as HTMLAnchorElement | null;
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target || a.hasAttribute('download') || a.origin !== location.origin) return;
    if (a.pathname === location.pathname && a.hash) return; // in-page anchor
    if (/\.(xml|txt|pdf|jpg|png|webp|avif)$/i.test(a.pathname)) return;
    e.preventDefault();
    try { sessionStorage.setItem('veil', '1'); } catch { /* fine */ }
    gsap.set(mark, { autoAlpha: 0 });
    gsap.fromTo(el, { yPercent: 100, visibility: 'visible' }, {
      yPercent: 0, duration: 0.4, ease: 'expo.inOut',
      onComplete: () => { location.href = a.href; },
    });
  });

  // Back/forward cache: never come back to a covered page.
  window.addEventListener('pageshow', (e) => { if (e.persisted) gsap.set(el, { yPercent: 100, visibility: 'hidden' }); });
}
