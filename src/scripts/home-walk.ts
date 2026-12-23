import { scrollPage } from './scroll';

// Positions are measured in scroll units. The third chapter holds three room views.
const stops = [0, 1, 2, 4] as const;
const roomStops = [2, 2.55, 3.1];
const clamp = (n: number) => Math.max(0, Math.min(1, n));
function ramp(start: number, end: number, t: number) {
  const f = clamp((t - start) / (end - start));
  return f * f * (3 - 2 * f);
}

function mount(root: HTMLElement) {
  const one = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const all = <T extends HTMLElement = HTMLElement>(selector: string) => [...root.querySelectorAll<T>(selector)];
  const scenes = all('.walk-scene');
  const copies = all('.walk-copy');
  const streetPlate = one('[data-scene="welcome"] .walk-plate');
  const callPlate = one('[data-shared-street]');
  const street = streetPlate.querySelector<HTMLElement>('.walk-street');
  const door = street?.querySelector<HTMLElement>('.door-leaf');
  const threshold = streetPlate.querySelector<HTMLElement>('.threshold');
  const rooms = all('[data-scene="rooms"] .walk-plate > *');
  const windowPlate = one('[data-scene="next"] .walk-plate');
  const steps = all<HTMLButtonElement>('.walk-steps button');
  const picker = all<HTMLButtonElement>('.room-picker button');
  const prev = one<HTMLButtonElement>('.walk-prev');
  const next = one<HTMLButtonElement>('.walk-next');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Matches the media query in home.css: too small to pin a scene without cutting off its text.
  const cramped = matchMedia('(max-width: 480px) and (max-height: 360px)');
  const header = document.querySelector<HTMLElement>('.site-header')!;
  const banner = document.querySelector<HTMLElement>('.preview-banner');
  const gallery = document.getElementById('homes-h')!;
  // Fetch the later scenes after the page loads, or as soon as the visitor starts the tour.
  let prepared = false;
  function prepare() {
    if (prepared) return;
    prepared = true;
    root.dataset.later = '';
    for (const image of all<HTMLImageElement>('.walk-plate img')) {
      image.loading = 'eager';
      image.decode().catch(() => {});
    }
  }
  let chapter = -1;
  let start = 0;
  let unit = 1;
  let width = 0;
  let frame = 0;
  let destination: number | undefined;
  let last = -1;
  let selectedRoom = 0;
  let leavingTour = false;
  // Focusing a link in the sticky tour can scroll the page before its click fires.
  let chosenRoom: number | undefined;
  function followScroll() { chosenRoom = undefined; }
  window.addEventListener('wheel', followScroll, { passive: true });
  window.addEventListener('touchmove', followScroll, { passive: true });
  window.addEventListener('keydown', event => {
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) followScroll();
  });
  let focusScene = false;

  function draw() {
    frame = 0;
    if (cramped.matches) return;
    const t = 4 * clamp((scrollY - start) / (4 * unit));
    if (last === t || leavingTour) return;
    last = t;
    if (t > 0) prepare();
    const active = t < .5 ? 0 : t < 1.5 ? 1 : t < 3.55 ? 2 : 3;
    const room = t < 2.275 ? 0 : t < 2.825 ? 1 : 2;
    selectedRoom = room;
    const still = reduced.matches;
    if (chapter !== active) {
      const moveFocus = copies.some(el => el.contains(document.activeElement));
      chapter = active;
      scenes.forEach((scene, i) => {
        scene.inert = i !== active;
        if (i === active) steps[i].setAttribute('aria-current', 'step');
        else steps[i].removeAttribute('aria-current');
      });
      one('.walk-count').textContent = (active + 1) + '/4  ' + steps[active].dataset.title;
      prev.disabled = active === 0;
      next.setAttribute('aria-label', active === 3 ? 'Go to real photos' : 'Next step');
      if (moveFocus || focusScene) {
        copies[active].tabIndex = -1;
        copies[active].focus({ preventScroll: true });
      }
    }
    picker.forEach((button, i) => {
      if (button.ariaPressed !== String(i === room)) button.ariaPressed = String(i === room);
    });
    // Keep the lounge behind the real opening throughout the door swing.
    // Move the camera through it, then pan the room plates edge to edge.
    const entered = still ? active > 1 : t >= 1.94;
    streetPlate.hidden = entered;
    if (street && door && threshold && !entered) {
      const open = still ? 0 : ramp(.88, 1.48, t);
      const approach = still ? (active ? 1.55 : 1) : 1 + .69 * ramp(0, 1.1, t) + .4 * ramp(1.2, 1.5, t);
      // The opening covers 10.78% of the street and is centred at 71.47%.
      const push = approach + (14 - approach) * ramp(1.48, 1.94, t);
      street.style.transform = `scale(${push})`;
      door.style.transform = `rotateY(${open * 90}deg)`;
      door.style.setProperty('--swing', String(open));
    }
    const position = still ? (active === 3 ? rooms.length : room) :
      ramp(2.08, 2.47, t) + ramp(2.63, 3.02, t) + ramp(3.23, 3.87, t);
    rooms.forEach((plate, i) => {
      plate.hidden = !entered || Math.abs(i - position) >= 1;
      if (!plate.hidden) plate.style.transform = `translateX(${(i - position) * 100}%)`;
    });
    windowPlate.hidden = position <= rooms.length - 1;
    if (!windowPlate.hidden) windowPlate.style.transform = `translateX(${(rooms.length - position) * 100}%)`;
  }

  function setPinned(pinned: boolean) {
    if (pinned === ('ready' in root.dataset)) return;
    if (pinned) root.dataset.ready = '';
    else delete root.dataset.ready;
    one('.walk-rail').hidden = !pinned;
    picker.forEach(button => button.hidden = !pinned);
    callPlate.hidden = pinned;
    if (pinned) return;
    // Undo what draw() set, so every scene reads as an ordinary section.
    chapter = -1;
    interrupt();
    scenes.forEach(scene => scene.inert = false);
    for (const plate of [streetPlate, windowPlate, ...rooms]) {
      plate.hidden = false;
      plate.style.transform = '';
    }
    if (street) street.style.transform = '';
    if (door) door.style.transform = '';
  }

  function measure() {
    setPinned(!cramped.matches);
    if (cramped.matches) return;
    const top = header.offsetHeight + (banner?.offsetHeight ?? 0);
    document.documentElement.style.setProperty('--notice', (banner?.offsetHeight ?? 0) + 'px');
    document.documentElement.style.setProperty('--top', top + 'px');
    // Mobile browser bars resize the visible stage without moving the chapter stops.
    if (width !== innerWidth || !matchMedia('(pointer: coarse)').matches) {
      width = innerWidth;
      unit = Math.max(225, Math.round(innerHeight * .51));
    }
    root.style.setProperty('--run', 4 * unit + 'px');
    start = root.getBoundingClientRect().top + scrollY - top;
    last = -1;
    draw();
  }

  function interrupt() {
    if (leavingTour) {
      leavingTour = false;
      draw();
    }
    destination = undefined;
    focusScene = false;
  }

  function go(position: number, keyboard = false) {
    interrupt();
    focusScene = keyboard;
    const from = scrollY;
    const target = start + position * unit;
    const duration = reduced.matches ? 0 : Math.min(950, 230 + 300 * Math.abs(target - from) / unit);
    destination = position;
    chosenRoom = roomStops.includes(position) ? roomStops.indexOf(position) : undefined;
    scrollPage(target, duration / 1000, () => {
      draw();
      if (focusScene) {
        copies[chapter].tabIndex = -1;
        copies[chapter].focus({ preventScroll: true });
      }
      interrupt();
    });
  }

  function advance(direction: number) {
    if (cramped.matches) return;
    const sequence = [0, 1, ...roomStops, 4];
    const position = destination ?? (chapter === 2 ? roomStops[selectedRoom] : stops[chapter]);
    const i = sequence.indexOf(position) + direction;
    if (i >= sequence.length) {
      interrupt();
      visitGallery();
    } else if (i >= 0) go(sequence[i]);
  }

  one('a[href="#how-it-works"]').onclick = event => {
    if (cramped.matches || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    go(1);
  };
  steps.forEach((button, i) => button.onclick = event => go(stops[i], event.detail === 0));
  picker.forEach((button, i) => button.onclick = () => go(roomStops[i]));
  function visitGallery(index?: number) {
    // Keep the chosen scene in place while the jump passes the other chapters.
    leavingTour = true;
    if (index !== undefined) {
      document.querySelector('[data-gallery]')?.dispatchEvent(new CustomEvent('show-photo', { detail: index }));
    }
    gallery.focus({ preventScroll: true });
    scrollPage(gallery, .72, interrupt);
  }
  for (const link of all<HTMLAnchorElement>('a[href="#homes-h"]')) {
    link.onclick = event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (location.hash !== '#homes-h') history.pushState(null, '', '#homes-h');
      const index = link.closest('[data-scene="rooms"]') ? [2, 1, 0][chosenRoom ?? selectedRoom] : undefined;
      followScroll();
      visitGallery(index);
    };
  }
  prev.onclick = () => advance(-1);
  next.onclick = () => advance(1);
  root.addEventListener('keydown', e => {
    if (cramped.matches || e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      if (picker.includes(document.activeElement as HTMLButtonElement)) {
        const index = (picker.indexOf(document.activeElement as HTMLButtonElement) + (e.key === 'ArrowRight' ? 1 : -1) + picker.length) % picker.length;
        picker[index].focus({ preventScroll: true });
        go(roomStops[index]);
        return;
      }
      advance(e.key === 'ArrowRight' ? 1 : -1);
    }
  });
  let touch: Touch | undefined;
  root.addEventListener('touchstart', e => { touch = e.touches.length === 1 ? e.touches[0] : undefined; }, { passive: true });
  root.addEventListener('touchcancel', () => { touch = undefined; });
  root.addEventListener('touchend', e => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch.clientX;
    const dy = e.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > Math.max(52, Math.abs(dy) * 1.5)) advance(dx < 0 ? 1 : -1);
    touch = undefined;
  }, { passive: true });
  for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
    window.addEventListener(type, interrupt, { passive: true, capture: true });
  }
  window.addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(draw); }, { passive: true });
  const observer = new ResizeObserver(measure);
  observer.observe(header);
  if (banner) observer.observe(banner);
  window.addEventListener('resize', measure);
  reduced.addEventListener('change', () => { interrupt(); measure(); });
  measure();
  if (document.readyState === 'complete') prepare();
  else window.addEventListener('load', prepare);
  if (!cramped.matches && location.hash === '#how-it-works') go(1);
  if (!cramped.matches && location.hash === '#help-start') go(4);
}

const walk = document.querySelector<HTMLElement>('[data-walk]');
if (walk) mount(walk);
