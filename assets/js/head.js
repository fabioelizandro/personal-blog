// Runs in the head, before anything is drawn.
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  try {
    const chosen = localStorage.getItem('fe-theme');
    if (chosen === 'light' || chosen === 'dark') root.dataset.theme = chosen;
    // The way back to where a reader stopped has its line kept free.
    if (JSON.parse(localStorage.getItem('fe-stops'))?.[location.pathname]) root.classList.add('has-stop');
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
  // Where the full stop of a title sits in its box, and its size, for each of
  // the two cuts of the typeface that close one.
  const seatOf = (stop) => {
    const [dx, dy, dr] = stop.closest('.opener') ? [0.151, 0.144, 0.061] : [0.166, 0.377, 0.074];
    const box = stop.getBoundingClientRect();
    const size = parseFloat(getComputedStyle(stop).fontSize);
    return { x: box.left + dx * size, y: box.bottom - dy * size, small: dr * size, size, bottom: box.bottom };
  };
  const atFoot = (end) => end?.getBoundingClientRect().top < innerHeight * 0.9;
  // Whoever leaves from the foot of a page stands on its last full stop, grown
  // into a ground. On the next page it gathers into the one that closes the title.
  // On the way back that one grows again into the ground.
  const leaveGround = () => {
    const stop = document.querySelector('h1 .stop');
    if (stop && !away(stop)) try { sessionStorage.setItem('fe-stop', JSON.stringify(seatOf(stop))); } catch { /* storage is off */ }
    const end = document.querySelector('.end');
    const top = end?.getBoundingClientRect().top;
    if (!atFoot(end)) return;
    try { sessionStorage.setItem('fe-ground', JSON.stringify([parseFloat(getComputedStyle(end).getPropertyValue('--r')), top, end.querySelector('.is-leaving')?.getBoundingClientRect().bottom || 0])); } catch { return; }
    end.classList.add('is-ground');
  };
  // One title goes from page to page: the one that was pressed, or the one the
  // page is about. The others stay with their text.
  const TITLE = '[style*="title-"]';
  const isTitle = (element) => /^title/.test(element.style.viewTransitionName || element.dataset.name);
  const lines = (title) => Math.round(title.offsetHeight / parseFloat(getComputedStyle(title).lineHeight));
  let pressed = null;
  addEventListener('click', (e) => { pressed = e.target instanceof Element ? e.target.closest('a') : null; }, true);
  const leave = (url) => {
    const link = pressed?.href === url ? pressed : null;
    const own = link && (link.closest(TITLE) || link.querySelector(TITLE));
    const title = own || document.querySelector(`.opener ${TITLE}`);
    if (own) {
      // It breaks as it will on its own page before it goes, so that it is one
      // title that grows, and never two that cross.
      const page = getComputedStyle(root);
      const [column, size] = ['--column', '--title-size'].map((name) => parseFloat(page.getPropertyValue(name)));
      const small = parseFloat(getComputedStyle(title).fontSize);
      if (small < size * 0.95) {
        const tall = title.offsetHeight;
        title.classList.add('is-leaving');
        title.style.width = `${Math.min(column, 15.6 * size) * small / size}px`;
        // What stays behind is not moved by it, and only what a new line would
        // cover makes way.
        title.style.marginBottom = `${tall - title.offsetHeight}px`;
        title.classList.toggle('is-taller', title.offsetHeight > tall);
        title.parentElement.style.setProperty('--more', `${title.offsetHeight - tall}px`);
      }
    }
    leaveBehind((element) => isTitle(element) && element !== title);
    if (!title || left.includes(title)) return;
    // Whether the pointer had called up its full stop, and whether it leaves
    // from the ground at the foot of a page.
    const stop = link?.querySelector('.stop');
    const closed = Boolean(stop) && parseFloat(getComputedStyle(stop).scale) > 0;
    try { sessionStorage.setItem('fe-title', JSON.stringify([title.style.viewTransitionName, lines(title), closed, Boolean(title.closest('.end')), title.offsetWidth, parseFloat(getComputedStyle(title).fontSize)])); } catch { /* storage is off */ }
  };
  const take = (key) => {
    try { const value = JSON.parse(sessionStorage.getItem(key)); sessionStorage.removeItem(key); return value; } catch { return null; }
  };
  const at = (r, x, y) => `circle(${r}px at ${x}px ${y}px)`;
  const mix = (from, to, share) => from + (to - from) * share;
  const moveGround = (frames, options) => root.animate(frames, { fill: 'both', pseudoElement: '::view-transition-group(ground)', ...options });
  // The way from the ground to the full stop, in twenty steps. It sinks clear of
  // the title first, which is still on its way up, and comes up to it as a full stop.
  const wayOf = ([wide, top, foot], { x, y, small, size, bottom }) => {
    const whole = { width: `${innerWidth}px`, height: `${innerHeight}px`, transform: 'none' };
    const low = Math.max(top + 2.4 * size, bottom + size, mix(foot, bottom, 0.5) + size * 0.2);
    const frames = [];
    for (let i = 0; i <= 20; i++) {
      const p = i / 20;
      const r = wide ** (1 - p) * small ** p;
      const over = p < 0.2 ? mix(top, low, p / 0.2) : mix(low, y - small, ((p - 0.2) / 0.8) ** 1.8);
      frames.push({ ...whole, clipPath: at(r, mix(innerWidth / 2, x, p), over + r) });
    }
    frames[0].backgroundColor = 'var(--foot)';
    frames[12].backgroundColor = 'var(--foot)';
    frames[20].backgroundColor = 'var(--mark)';
    return frames;
  };
  const groundOf = (end) => [parseFloat(getComputedStyle(end).getPropertyValue('--r')), end.getBoundingClientRect().top];
  const gather = (ground, titled, met) => {
    if (!ground) return;
    const stop = document.querySelector('h1 .stop');
    const end = document.querySelector('.end');
    root.classList.add('gathering');
    root.classList.toggle('titled', titled);
    const seen = stop && !away(stop);
    if (!seen) {
      root.classList.remove('gathering');
      // No title in sight: the ground becomes the one this page stands on, or
      // goes with the text.
      const [wide, top] = ground;
      const whole = (r, y) => ({ width: `${innerWidth}px`, height: `${innerHeight}px`, transform: 'none', clipPath: at(r, innerWidth / 2, y + r) });
      const from = whole(wide, top);
      if (met) moveGround([from, whole(...groundOf(end))], { duration: 240, easing: 'cubic-bezier(0.25, 0.1, 0.1, 1)' });
      else moveGround([{ ...from, opacity: 1 }, { ...from, opacity: 0 }], { duration: 120 });
      return;
    }
    // It arrives with some speed left, which the landing takes up.
    moveGround(wayOf(ground, seatOf(stop)), { duration: titled ? 350 : 280, easing: 'cubic-bezier(0.3, 0, 0.65, 0.85)' }).finished.then(() => root.classList.add('gathered')).catch(() => {});
  };
  const growBack = (stop) => {
    const end = document.querySelector('.end');
    moveGround(wayOf([...groundOf(end), 0], stop).reverse(), { duration: 320, easing: 'cubic-bezier(0.35, 0.15, 0.7, 1)' });
  };

  addEventListener('pageswap', (e) => {
    if (!e.viewTransition) return;
    const url = e.activation?.entry?.url;
    // A link to the page someone is on has nowhere to go.
    if (url === location.href) { e.viewTransition.skipTransition(); return; }
    leave(url);
    leaveGround();
  });
  if (document.referrer === location.href) root.classList.add('arrived');
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    takeBack();
    if (!stands) document.querySelector('.is-ground')?.classList.remove('is-ground');
    const title = document.querySelector('.is-leaving');
    if (title) { title.classList.remove('is-leaving', 'is-taller'); title.style.width = title.style.marginBottom = ''; }
  });
  // Whether the page being opened stands on its own ground.
  let stands = false;
  addEventListener('pagereveal', (e) => {
    const change = e.viewTransition;
    if (!change) return;
    // A page reached this way is already moving; it does not start again.
    root.classList.add('arrived');
    deep = /^#s([3-9]|\d\d+)$/.test(location.hash);
    takeBack();
    const ground = take('fe-ground');
    const stop = take('fe-stop');
    const end = document.querySelector('.end');
    const first = document.querySelector('h1 .stop');
    const met = ground && atFoot(end) && (!first || away(first));
    const grows = !ground && stop && window.navigation?.activation?.navigationType === 'traverse' && atFoot(end);
    stands = Boolean(met || grows);
    root.classList.toggle('growing', Boolean(grows));
    if (stands) end.classList.add('is-ground');
    // A title arrives only where it is as many lines long as it was, and never
    // on the ground at the foot of a page, where it would be light on light.
    const [name, long, closed, lifted, width, large] = take('fe-title') || [];
    root.classList.toggle('closed', Boolean(closed));
    root.classList.toggle('lifted', Boolean(lifted));
    leaveBehind((element) => isTitle(element) && (element.style.viewTransitionName !== name || lines(element) !== long || element.closest('.end')));
    // A title on its way back to a list gets smaller all the way, for which it
    // must be as wide, for its size, as it was.
    const smaller = [...document.querySelectorAll(TITLE)].find((element) => element.style.viewTransitionName === name);
    const small = smaller && parseFloat(getComputedStyle(smaller).fontSize);
    if (small < large * 0.95) {
      smaller.style.width = `${width * small / large * 1.013}px`;
      if (lines(smaller) !== long) smaller.style.width = '';
    }
    moving(change);
    change.ready.then(() => {
      // The new text waits for a title or a score on its way to its place.
      const goes = (what) => document.getAnimations().some((a) => a.effect.pseudoElement?.startsWith(`::view-transition-group(${what}`));
      root.classList.toggle('carries', goes('title') || goes('row'));
      grows ? growBack(stop) : gather(ground, goes('title'), met);
    }).catch(() => {});
    change.finished.finally(() => {
      deep = false;
      takeBack();
      if (root.classList.contains('gathering')) root.classList.add('gathered');
      if (smaller) smaller.style.width = '';
      if (stands) end.classList.remove('is-ground');
      stands = false;
      root.classList.remove('carries', 'gathering', 'titled', 'lifted', 'growing');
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
    // The second half of a double press was meant for what the first one opened.
    if (e.detail > 1) return;
    now.skipTransition();
    now = null;
    requestAnimationFrame(() => document.elementFromPoint(e.clientX, e.clientY)?.dispatchEvent(new MouseEvent('click', e)));
  }, true);
  document.addEventListener('fe:moving', (e) => moving(e.detail));
})();
