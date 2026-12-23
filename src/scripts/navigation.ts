// Swayform mobile-drawer behaviour on top of the native disclosure.
const menu = document.querySelector<HTMLDetailsElement>('.menu');
if (menu) {
  const summary = menu.querySelector('summary');
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      summary?.focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (event.target instanceof Element && (!menu.contains(event.target) || event.target.closest('a'))) {
      menu.open = false;
    }
  });
  document.addEventListener('focusin', (event) => {
    if (event.target instanceof Node && !menu.contains(event.target)) menu.open = false;
  });
}

// Swayform chapter-spy adapted to the page's own anchor links.
for (const topics of document.querySelectorAll<HTMLElement>('.topic-links')) {
  const links = Array.from(topics.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
  if (!links.length) continue;
  const headings = links.map(link => document.getElementById(link.hash.slice(1)));
  function markSection() {
    const index = headings.findLastIndex(heading => heading && heading.getBoundingClientRect().top <= Math.min(128, innerHeight / 4));
    for (const [position, link] of links.entries()) {
      if (index === position) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  document.addEventListener('scroll', markSection, { passive: true });
  window.addEventListener('resize', markSection);
  markSection();
}

// The native link targets remain usable when enhancements are unavailable.
const returnButton = document.querySelector<HTMLButtonElement>('[data-fx="studio-footer"] button');
if (returnButton) {
  window.addEventListener('DOMContentLoaded', () => {
    if (returnButton.onclick) returnButton.hidden = false;
  });
}

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const arrive = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('arrived');
      arrive.unobserve(entry.target);
    }
  }, { threshold: .12 });
  document.querySelectorAll('.skyline')
    .forEach(item => arrive.observe(item));
}
