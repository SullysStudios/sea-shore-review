// FORMA Strip Cascade. Only the departing image is sliced. Keep the live
// image under it and leave controls, captions and alternative text intact.
export function revealStrips(stage: HTMLElement, outgoing: HTMLImageElement, direction: number) {
  stage.querySelector('.strips')?.remove();
  if (!outgoing.naturalWidth || !outgoing.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const layer = document.createElement('div');
  layer.className = 'strips';
  layer.setAttribute('aria-hidden', 'true');
  const slices = stage.clientWidth < 700 ? 4 : 6;
  const animations = [];
  for (let i = 0; i < slices; i++) {
    const strip = new Image();
    strip.src = outgoing.currentSrc;
    strip.alt = '';
    const x = 100 * i / slices;
    const right = 100 - 100 * (i + 1) / slices;
    const edge = direction > 0 ? x : 100 - right;
    layer.appendChild(strip);
    animations.push(strip.animate([
      { clipPath: `inset(0 ${right - .08}% 0 ${x}%)` },
      { clipPath: `inset(0 ${100 - edge}% 0 ${edge}%)` },
    ], { duration: 490, delay: 38 * (direction > 0 ? slices - 1 - i : i),
      easing: 'cubic-bezier(.64,0,.16,1)', fill: 'both' }));
  }
  stage.appendChild(layer);
  Promise.allSettled(animations.map(a => a.finished)).then(() => layer.remove());
}
