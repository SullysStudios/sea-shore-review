// Mobile menu behaviour on top of the native disclosure.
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
