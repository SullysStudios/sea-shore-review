import { revealStrips } from './strips';
// Swayform Index Rail. Keep each link usable on the first touch.
for (const list of document.querySelectorAll<HTMLOListElement>('[data-directory], [data-rooms]')) {
  const links = list.querySelectorAll('a');
  const wide = matchMedia('(min-width: 56rem)');
  const preview = document.createElement('figure');
  preview.className = 'area-preview';
  // The matching text link is the keyboard target. A pointer can also use the large photo.
  preview.setAttribute('aria-hidden', 'true');
  preview.addEventListener('click', event => {
    active?.dispatchEvent(new MouseEvent('click', event));
  });
  const directory = document.createElement('div');
  directory.className = 'area-directory';
  list.parentElement!.insertBefore(directory, list);
  directory.appendChild(list);
  directory.appendChild(preview);
  let active: HTMLAnchorElement | undefined;
  function select(link: HTMLAnchorElement) {
    if (!wide.matches || active === link) return;
    const direction = active && active.compareDocumentPosition(link) & Node.DOCUMENT_POSITION_PRECEDING ? -1 : 1;
    active?.classList.remove('previewing');
    active = link;
    link.classList.add('previewing');
    const photo = link.querySelector('.prop-index__photo')!.cloneNode(true) as HTMLElement;
    const image = photo.querySelector('img');
    if (image) image.loading = 'eager';
    const caption = document.createElement('figcaption');
    caption.textContent = link.querySelector('.prop-index__title')!.textContent;
    const previous = preview.querySelector('img');
    preview.replaceChildren(photo, caption);
    if (previous) revealStrips(photo, previous, direction);
  }
  for (const link of links) {
    link.addEventListener('focus', () => select(link));
    link.addEventListener('pointermove', event => {
      if (event.pointerType !== 'touch') select(link);
    });
  }
  if (links.length) {
    select(links[0]);
    wide.addEventListener('change', () => select(links[0]));
  }
}
