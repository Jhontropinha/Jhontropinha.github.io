export function navigation() {
  const menu = document.querySelector('.toggle');
  const links = [...document.querySelectorAll('nav a')];
  const sections = links.map((a) => document.querySelector(a.hash));
  const progress = document.querySelector('.progress');
  const mobile = matchMedia('(max-width:58rem)');
  const isOpen = () => menu.getAttribute('aria-expanded') === 'true';
  function toggle(open) {
    menu.setAttribute('aria-expanded', open);
    menu.querySelector('use').setAttribute('href', 'assets/icons/sprite.svg#' + (open ? 'x' : 'menu'));
  }
  function resize() {
    menu.hidden = !mobile.matches;
    toggle(false);
  }
  resize();
  mobile.addEventListener('change', resize);
  menu.onclick = () => toggle(!isOpen());
  document.addEventListener('click', (event) => {
    if (isOpen() && !menu.contains(event.target)) toggle(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) {
      toggle(false);
      menu.focus();
    }
  });
  document.addEventListener('focusin', (event) => {
    if (isOpen() && !event.target.closest('header')) toggle(false);
  });

  let pending = false;
  function update() {
    pending = false;
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const position = Math.min(1, Math.max(0, scrollY / max));
    let index = sections.findLastIndex(
      (section) => section.getBoundingClientRect().top <= Math.max(innerHeight * 0.35, 100),
    );
    if (position >= 0.999) index = links.length - 1;
    progress.style.transform = 'scaleX(' + position + ')';
    if (!links[index]?.hasAttribute('aria-current')) {
      for (const link of links) link.removeAttribute('aria-current');
      links[Math.max(index, 0)].setAttribute('aria-current', 'location');
    }
  }
  function schedule() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(update);
    }
  }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  new ResizeObserver(schedule).observe(document.body);
  update();
}
