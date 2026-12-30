export function motion() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const intro = document.querySelector('.intro');
  function finish() {
    removeEventListener('keydown', finish);
    removeEventListener('scroll', finish);
    intro.hidden = true;
    document.body.classList.remove('enter');
  }
  if (!reduced.matches && !location.hash && !scrollY) {
    intro.hidden = false;
    document.body.classList.add('enter');
    intro.onclick = finish;
    intro.onanimationend = (event) => {
      if (event.target === intro) finish();
    };
    addEventListener('keydown', finish, { once: true });
    addEventListener('scroll', finish, { once: true, passive: true });
  }
  // Na volta, os itens de baixo entram primeiro pela borda superior.
  let previousY = scrollY;
  const observer = new IntersectionObserver(
    (entries) => {
      if (scrollY < previousY) entries.reverse();
      previousY = scrollY;
      let order = 0;
      for (const {
        target,
        isIntersecting,
        boundingClientRect: box,
        intersectionRect: visible,
      } of entries) {
        if (isIntersecting) {
          // O centro da parte visível continua na tela mesmo com a altura reduzida a 1%.
          const pivot = visible.top - box.top + visible.height / 2;
          target.style.setProperty('--pivot', pivot + 'px');
          target.style.setProperty('--delay', Math.min(order++, 4) * 40 + 'ms');
        }
        target.classList.toggle('stretch', isIntersecting);
      }
    },
    { rootMargin: '-64px 0px 0px' },
  );
  document
    .querySelectorAll('[data-reveal], .networks a, .own .links')
    .forEach((el) => observer.observe(el));
  document.body.classList.add('ready');

  const track = document.querySelector('.marquee ul');
  const copy = track.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  track.after(copy);
  const pause = document.querySelector('.pause');
  pause.onclick = () => {
    const paused = track.parentNode.classList.toggle('paused');
    pause.setAttribute('aria-label', paused ? 'Retomar movimento' : 'Pausar movimento');
    pause
      .querySelector('use')
      .setAttribute('href', 'assets/icons/sprite.svg#' + (paused ? 'play' : 'pause'));
  };
  function preferences() {
    pause.hidden = reduced.matches;
    if (reduced.matches) finish();
  }
  preferences();
  reduced.addEventListener('change', preferences);

  // Navegadores sem view timelines usam o mesmo progresso na região do manifesto.
  if (!CSS.supports('animation-timeline:view()')) {
    const quote = document.querySelector('.manifesto');
    function reveal() {
      const box = quote.getBoundingClientRect();
      const progress = (innerHeight - box.top) / (innerHeight + box.height);
      Array.from(quote.querySelector('h2').children).forEach((word, index) => {
        const amount = reduced.matches ? 1 : Math.max(0, Math.min(1, (progress - index * 0.1) * 3.5));
        word.style.opacity = 0.15 + 0.85 * amount;
        word.style.transform = 'translateY(' + 0.55 * (1 - amount) + 'em)';
      });
    }
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        reveal();
        addEventListener('scroll', reveal, { passive: true });
      } else removeEventListener('scroll', reveal);
    }).observe(quote);
    reduced.addEventListener('change', reveal);
  }
  const pointer = matchMedia('(hover:hover) and (pointer:fine)');
  for (const item of document.querySelectorAll('.card,.actions a')) {
    item.onpointermove = (event) => {
      if (!pointer.matches || reduced.matches || event.pointerType === 'touch') return;
      const rect = item.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      item.style.transform = item.classList.contains('card')
        ? `perspective(980px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg)`
        : `translate(${x * 9}px,${y * 9}px)`;
    };
    item.onpointerleave = () => item.style.removeProperty('transform');
  }
}
