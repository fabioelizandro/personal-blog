// Runs in the head, before anything is drawn.
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  try {
    const chosen = localStorage.getItem('fe-theme');
    if (chosen === 'light' || chosen === 'dark') root.dataset.theme = chosen;
  } catch { /* storage is off: the system's theme is used */ }

  // Between pages only what is on the screen travels. Anything else with a name
  // would fly in from thousands of pixels away.
  let left = [];
  // A page opened at one of its sentences has not scrolled to it yet when this
  // is asked, but its title will be out of sight and only the margin stays.
  let deep = false;
  const away = (element) => {
    if (deep && !element.closest('.rail')) return true;
    const box = element.getBoundingClientRect();
    return box.bottom <= 0 || box.top >= innerHeight;
  };
  const leaveBehind = (stays = () => false) => {
    left = [...document.querySelectorAll('[style*="view-transition-name"]')].filter((element) => away(element) || stays(element));
    left.forEach((element) => { element.dataset.name = element.style.viewTransitionName; element.style.viewTransitionName = 'none'; });
    const header = document.querySelector('.site-header');
    root.classList.toggle('no-header', Boolean(header) && away(header));
  };
  const takeBack = () => {
    left.forEach((element) => { element.style.viewTransitionName = element.dataset.name; });
    left = [];
    root.classList.remove('no-header');
  };
  // Whoever leaves from the foot of a page stands on its last full stop, grown
  // into a ground. On the next page it gathers into the one that closes the title.
  const leaveGround = () => {
    const end = document.querySelector('.end');
    const top = end?.getBoundingClientRect().top;
    if (!(top < innerHeight * 0.9)) return;
    try { sessionStorage.setItem('fe-ground', JSON.stringify([parseFloat(getComputedStyle(end).getPropertyValue('--r')), top])); } catch { return; }
    end.classList.add('is-ground');
  };
  // The title someone leaves by becomes the title of the next page, and the
  // others stay here with the text.
  const leave = (url) => {
    const link = [...document.querySelectorAll('a')].find((a) => a.href === url && a.matches(':hover, :focus-visible') && a.querySelector('.stop'));
    if (!link) { leaveBehind(); return; }
    leaveBehind((element) => /^title/.test(element.style.viewTransitionName) && !element.contains(link) && !link.contains(element));
    // The full stop that pointing at it called up goes along.
    if (parseFloat(getComputedStyle(link.querySelector('.stop')).scale) > 0) try { sessionStorage.setItem('fe-closed', '1'); } catch { /* storage is off */ }
    if (!link.closest('.index')) return;
    link.style.height = `${link.offsetHeight}px`;
    link.classList.add('is-leaving');
  };
  const take = (key) => {
    try { const value = JSON.parse(sessionStorage.getItem(key)); sessionStorage.removeItem(key); return value; } catch { return null; }
  };
  const gather = (ground) => {
    if (!ground) return;
    const [wide, top] = ground;
    const stop = document.querySelector('h1 .stop');
    const end = document.querySelector('.end');
    root.classList.add('gathering');
    const seen = stop && !away(stop);
    if (!seen) root.classList.remove('gathering');
    const at = (r, x, y) => `circle(${r}px at ${x}px ${y}px)`;
    const whole = { width: `${innerWidth}px`, height: `${innerHeight}px`, transform: 'none' };
    const from = { ...whole, clipPath: at(wide, innerWidth / 2, top + wide) };
    const run = (frames, options) => root.animate(frames, { fill: 'both', pseudoElement: '::view-transition-group(ground)', ...options });
    // No title in sight: the ground stays for the one on this page to take over,
    // or goes with the text.
    if (!seen) { run([{ ...from, opacity: 1 }, { ...from, opacity: 0 }], end && !away(end) ? { duration: 60, delay: 380 } : { duration: 120 }); return; }
    // Where the full stop sits in its box, and its size, for each of the two
    // cuts of the typeface that close a title.
    const [dx, dy, dr] = stop.closest('.opener') ? [0.151, 0.144, 0.061] : [0.166, 0.377, 0.074];
    const box = stop.getBoundingClientRect();
    const size = parseFloat(getComputedStyle(stop).fontSize);
    const [x, y, small] = [box.left + dx * size, box.bottom - dy * size, dr * size];
    // It sinks clear of the title first, and comes up to it as a full stop.
    const low = Math.max(top, box.bottom + size);
    const mix = (from, to, share) => from + (to - from) * share;
    const frames = [];
    for (let i = 0; i <= 20; i++) {
      const p = i / 20;
      const r = wide ** (1 - p) * small ** p;
      const over = p < 0.3 ? mix(top, low, p / 0.3) : mix(low, y - small, ((p - 0.3) / 0.7) ** 1.6);
      frames.push({ ...whole, clipPath: at(r, mix(innerWidth / 2, x, p), over + r) });
    }
    frames[12].backgroundColor = 'var(--foot)';
    frames[20].backgroundColor = 'var(--mark)';
    run(frames, { duration: 480, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' }).finished.then(() => {
      root.classList.replace('gathering', 'gathered');
    }).catch(() => {});
  };

  addEventListener('pageswap', (e) => { if (e.viewTransition) { leave(e.activation?.entry?.url); leaveGround(); } });
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    takeBack();
    document.querySelector('.is-ground')?.classList.remove('is-ground');
    const link = document.querySelector('.is-leaving');
    if (link) { link.classList.remove('is-leaving'); link.style.height = ''; }
  });
  addEventListener('pagereveal', (e) => {
    const change = e.viewTransition;
    if (!change) return;
    // A page reached this way is already moving; it does not start again.
    root.classList.add('arrived');
    deep = /^#s([3-9]|\d\d+)$/.test(location.hash);
    takeBack();
    const ground = take('fe-ground');
    root.classList.toggle('closed', Boolean(take('fe-closed')));
    // A title is dark on the page and light on the ground at its foot. It leaves
    // that ground for the top of a page, but none goes the other way, and an
    // index, reached from there, has too many of them.
    leaveBehind((element) => element.closest(ground ? '.end, .index' : '.end'));
    moving(change);
    change.ready.then(() => {
      // The new text waits for a title or a score on its way to its place.
      root.classList.toggle('carries', document.getAnimations().some((a) => /^::view-transition-group\((title|row)/.test(a.effect.pseudoElement)));
      gather(ground);
    }).catch(() => {});
    change.finished.finally(() => {
      deep = false;
      takeBack();
      root.classList.remove('carries');
      if (root.classList.contains('gathering')) root.classList.replace('gathering', 'gathered');
    });
    // Whoever scrolls has begun to read, and nothing may pass over the text.
    const begin = () => change.skipTransition();
    for (const kind of ['wheel', 'touchmove']) {
      addEventListener(kind, begin, { passive: true });
      change.finished.finally(() => removeEventListener(kind, begin));
    }
  });

  // The browser holds the page still while it travels and drops every press.
  // Whoever presses then is ahead of the motion, so the motion is what ends,
  // unless it has its own answer to being pressed again.
  let now = null;
  const moving = (transition) => {
    now = transition;
    transition.finished.finally(() => { if (now === transition) now = null; });
  };
  addEventListener('click', (e) => {
    if (!now || e.target !== root || now.again?.(e)) return;
    now.skipTransition();
    now = null;
    requestAnimationFrame(() => document.elementFromPoint(e.clientX, e.clientY)?.dispatchEvent(new MouseEvent('click', e)));
  }, true);
  document.addEventListener('fe:moving', (e) => moving(e.detail));
})();
