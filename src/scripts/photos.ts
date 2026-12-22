const reduced = matchMedia('(prefers-reduced-motion: reduce)');

// FORMA Press Bloom. Keep the label visible under a translucent cyan pulse.
for (const button of document.querySelectorAll<HTMLElement>('.room-view button, .street-controls > button, .gallery-controls button')) {
  button.addEventListener('click', event => {
    if (reduced.matches || !button.animate) return;
    const rect = button.getBoundingClientRect();
    const bloom = document.createElement('span');
    bloom.ariaHidden = 'true';
    Object.assign(bloom.style, {
      position: 'absolute', pointerEvents: 'none', borderRadius: '50%', background: 'var(--cyan)',
      width: '230%', aspectRatio: '1', translate: '-50% -50%',
      left: event.detail ? event.clientX - rect.left + 'px' : '50%',
      top: event.detail ? event.clientY - rect.top + 'px' : '50%',
    });
    button.appendChild(bloom);
    const pulse = bloom.animate([{ scale: '0', opacity: .42 }, { scale: '1', opacity: 0 }],
      { duration: 430, easing: 'ease-out' });
    pulse.finished.finally(() => bloom.remove());
  });
}

// Native dialog enhancement of FORMA Essentials lightbox.
for (const dialog of document.querySelectorAll<HTMLDialogElement>('.room-view')) {
  if (typeof dialog.showModal !== 'function') continue;
  const stage = dialog.querySelector<HTMLElement>('.exposure')!;
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-rooms] a, [data-gallery] .enlarge'));
  const caption = dialog.querySelector('figcaption')!;
  const position = dialog.querySelector<HTMLElement>('.position')!;
  position.style.setProperty('--count', String(links.length));
  const queue: {value: number; absolute: boolean}[] = [];
  let active = 0;
  let generation = 0;
  let running = false;

  const thumbs = dialog.querySelector<HTMLElement>('.thumbnails')!;
  const full = dialog.querySelector<HTMLButtonElement>('[data-full]')!;
  // Modal dialogs cannot themselves enter the Fullscreen API.
  let enteredFullscreen = false;
  if (document.fullscreenEnabled) {
    full.hidden = false;
    full.onclick = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else {
          await document.documentElement.requestFullscreen();
          enteredFullscreen = true;
        }
      } catch { full.hidden = true; }
    };
    document.addEventListener('fullscreenchange', () => {
      full.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen';
    });
  }
  const buttons = links.map((link, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    const source = link.closest('li')!.querySelector('img')!;
    button.ariaLabel = 'Photo ' + (index + 1) + '. ' + source.alt;
    const img = new Image();
    img.alt = '';
    img.loading = 'lazy';
    img.src = source.currentSrc || source.src;
    button.appendChild(img);
    button.onclick = () => move(index, true);
    thumbs.appendChild(button);
    return button;
  });
  thumbs.hidden = links.length < 2;
  function makeFace(index: number) {
    const link = links[index];
    const source = link.closest('li')!.querySelector('img')!;
    const photo = new Image();
    photo.alt = source.alt;
    photo.draggable = false;
    photo.src = link.href;
    const face = document.createElement('div');
    face.className = 'face';
    face.style.setProperty('--aspect', String(Number(source.getAttribute('width')) / Number(source.getAttribute('height'))));
    face.appendChild(photo);
    return { face, photo, source };
  }
  function describe(animate = false) {
    const name = links[active].closest('li')!.querySelector('figcaption, .prop-index__title')!.textContent;
    caption.textContent = name + ' · ' + (active + 1) + ' of ' + links.length;
    buttons.forEach((button, i) => button.ariaPressed = String(i === active));
    thumbs.scrollTo({
      left: buttons[active].offsetLeft - (thumbs.clientWidth - buttons[active].offsetWidth) / 2,
      behavior: animate && !reduced.matches ? 'smooth' : 'instant',
    });
    position.style.setProperty('--index', String(active));
  }
  function reset() {
    generation++;
    running = false;
    queue.length = 0;
    stage.replaceChildren();
  }
  async function move(value: number, absolute = false) {
    if (links.length < 2) return;
    queue.push({value, absolute});
    if (running) return;
    running = true;
    const session = generation;
    while (queue.length) {
      const step = queue.shift()!;
      const index = step.absolute ? step.value : (active + step.value + links.length) % links.length;
      if (index === active) continue;
      const { face, photo, source } = makeFace(index);
      const previous = stage.lastElementChild as HTMLElement;
      // Keep the current photo visible while the next full-size image loads.
      try { await photo.decode(); } catch { photo.src = source.currentSrc || source.src; }
      if (session !== generation || !dialog.open) return;
      active = index;
      describe(true);
      if (!reduced.matches && typeof stage.animate === 'function') {
        previous.ariaHidden = 'true';
        stage.appendChild(face);
        const fade = face.animate([{ opacity: 0 }, { opacity: 1 }], { duration: queue.length ? 70 : 160 });
        await fade.finished.catch(() => {});
        if (session !== generation || !dialog.open) return;
      }
      stage.replaceChildren(face);
    }
    running = false;
  }
  reduced.addEventListener('change', () => {
    if (reduced.matches) stage.getAnimations({ subtree: true }).forEach(a => a.finish());
  });
  let start: PointerEvent | undefined;
  stage.onpointerdown = event => {
    start = event.isPrimary ? event : undefined;
    if (start) stage.setPointerCapture(event.pointerId);
  };
  stage.onpointerup = event => {
    if (!start || start.pointerId !== event.pointerId) return;
    const dx = event.clientX - start.clientX;
    if (Math.abs(dx) > Math.max(44, Math.abs(event.clientY - start.clientY) * 1.5)) move(dx < 0 ? 1 : -1);
    start = undefined;
  };
  links.forEach((link, i) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.onclick = event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
      event.preventDefault();
      link.focus({ preventScroll: true });
      reset();
      active = i;
      const { face } = makeFace(i);
      stage.appendChild(face);
      dialog.showModal();
      describe();
    };
  });
  dialog.querySelector<HTMLButtonElement>('[data-close]')!.onclick = () => dialog.close();
  dialog.querySelector<HTMLElement>('.browse')!.hidden = links.length < 2;
  dialog.querySelector<HTMLButtonElement>('[data-forward]')!.onclick = () => move(1);
  dialog.querySelector<HTMLButtonElement>('[data-back]')!.onclick = () => move(-1);
  dialog.onkeydown = e => {
    if (e.key === 'ArrowRight') move(1);
    if (e.key === 'ArrowLeft') move(-1);
  };
  dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
  dialog.onclose = () => {
    if (dialog.open) return;
    reset();
    if (enteredFullscreen && document.fullscreenElement === document.documentElement) void document.exitFullscreen();
    enteredFullscreen = false;
    const gallery = links[active].closest('[data-gallery]');
    gallery?.dispatchEvent(new CustomEvent('show-photo', { detail: active }));
    links[active].focus({ preventScroll: true });
  };
}
