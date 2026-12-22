import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let smooth: Lenis | undefined;

function configure() {
  smooth?.destroy();
  smooth = undefined;
  if (reduced.matches) return;
  smooth = new Lenis({
    autoRaf: true,
    lerp: 0.14,
    syncTouch: false,
    prevent: node => node.matches?.('.menu-panel, dialog') || false,
  });
}

configure();
reduced.addEventListener('change', configure);

// Yield to keyboard scrolling, touch gestures and browser history immediately.
for (const type of ['pointerdown', 'touchstart', 'keydown', 'popstate', 'pagehide']) {
  window.addEventListener(type, () => smooth?.reset(), { capture: true, passive: true });
}

export function scrollPage(target: number | HTMLElement, duration = 0.55, done?: () => void) {
  if (smooth) {
    smooth.reset();
    const offset = typeof target === 'number' ? 0 : -(parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0);
    smooth.scrollTo(target, {
      offset,
      duration,
      easing: t => t * t * (3 - 2 * t),
      onComplete: done,
    });
    return;
  }
  if (typeof target === 'number') window.scrollTo({ top: target, behavior: 'instant' });
  else target.scrollIntoView({ behavior: 'instant' });
  done?.();
}

document.addEventListener('click', event => {
  if (!smooth || event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  if (!(event.target instanceof Element)) return;
  const link = event.target.closest<HTMLAnchorElement>('a[href]');
  if (!link?.hash || link.classList.contains('skip') || link.target || link.hasAttribute('download')) return;
  if (link.origin !== location.origin || link.pathname !== location.pathname || link.search !== location.search) return;
  const target = document.getElementById(link.hash.slice(1));
  if (!target) return;
  event.preventDefault();
  if (link.hash !== location.hash) history.pushState(null, '', link.hash);
  if (target.tabIndex < 0) target.tabIndex = -1;
  target.focus({ preventScroll: true });
  scrollPage(target);
});

document.querySelector('button.footer-top')?.addEventListener('click', event => {
  if (!smooth) return;
  event.stopImmediatePropagation();
  document.getElementById('main')?.focus({ preventScroll: true });
  scrollPage(0, 0.8);
}, true);
