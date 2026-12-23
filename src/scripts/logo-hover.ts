// Header logo animation: plays once as an intro on the first page of a visit,
// then on hover. The logo is static until the pointer rests on it
// (or it gets keyboard focus); then the words tuck behind the icon, the house
// and its three people redraw line by line, and "Sea Shore / Supported Living"
// slides back out. Never runs under prefers-reduced-motion; at rest the logo
// is the original artwork, untouched.
import { gsap } from 'gsap';

export function logoHover() {
  const svg = document.querySelector<SVGSVGElement>('svg[data-logo-animate]');
  const link = svg?.closest('a');
  if (!svg || !link) return;

  const q = <T extends Element>(s: string) => Array.from(svg.querySelectorAll<T>(s));
  const full = svg.querySelector('.lg-full');
  const words = svg.querySelector('.lg-words');
  const house = q<SVGGeometryElement>('.lg-house');
  const people = q<SVGGElement>('.lg-person');
  // Centre figure first, then left and right.
  const peopleLines = [people[1], people[0], people[2]]
    .filter(Boolean)
    .flatMap((p) => Array.from(p.querySelectorAll<SVGGeometryElement>('.lg-line')));
  const lines = [...house, ...peopleLines];
  lines.forEach((el) => {
    const len = Math.ceil(el.getTotalLength()) + 2;
    el.style.strokeDasharray = `${len}`;
    el.style.strokeDashoffset = '0';
    el.dataset.len = `${len}`;
  });
  const len = (el: Element) => Number((el as SVGElement).dataset.len);

  let tl: gsap.core.Timeline | null = null;
  const play = () => {
    if (tl?.isActive()) return;
    tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } })
      // Tuck away: words slide left behind the icon while the lines retract.
      .set(full, { opacity: 0 })
      .to(words, { x: -1130, duration: 0.4, ease: 'power2.in' }, 0)
      .to(lines, { strokeDashoffset: (_i: number, el: Element) => len(el), duration: 0.35, ease: 'power1.in' }, 0)
      // Redraw: house and base line, then the people.
      .to(house, { strokeDashoffset: 0, duration: 0.7, stagger: 0.1 }, 0.45)
      .to(peopleLines, { strokeDashoffset: 0, duration: 0.45, stagger: 0.08 }, 0.8)
      // The words follow the icon back out.
      .to(words, { x: 0, duration: 0.75, ease: 'power3.out' }, 1.15)
      .set(full, { opacity: 1 });
  };

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    link.addEventListener('mouseenter', play);
    link.addEventListener('focus', play);
    // Logo-led intro: the house and its people draw themselves once per visit.
    // Only the logo moves; the page is already readable underneath.
    let intro = 0;
    try {
      if (!sessionStorage.getItem('logo-intro')) {
        sessionStorage.setItem('logo-intro', '1');
        intro = window.setTimeout(play, 350);
      }
    } catch { /* storage blocked: skip the intro */ }
    return () => {
      clearTimeout(intro);
      link.removeEventListener('mouseenter', play);
      link.removeEventListener('focus', play);
      tl?.progress(1);
    };
  });
}
