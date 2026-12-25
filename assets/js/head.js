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

  // Whoever has begun to move about is not to be taken to the place in the
  // address any more, and may have begun before the rest of the script is here.
  for (const kind of ['wheel', 'touchmove', 'mousedown', 'keydown']) addEventListener(kind, () => root.classList.add('has-moved'), { passive: true, once: true });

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
    for (const [text, words] of apart) words.replaceWith(text);
    apart = [];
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
  // How far the ground reaches: at least to the corners of all that stands on it.
  const reachOf = (end) => {
    const style = getComputedStyle(end);
    return Math.max(parseFloat(style.getPropertyValue('--r')), style.getPropertyValue('--whole') * Math.hypot(end.offsetWidth, end.offsetHeight) / 2);
  };
  const atFoot = (end) => end?.getBoundingClientRect().top < innerHeight * 0.9;
  const FOOT = `fe-foot ${location.pathname}`;
  // Whoever leaves from the foot of a page stands on its last full stop, grown
  // into a ground. On the next page it gathers into the one that closes the title.
  // On the way back that one grows again into the ground.
  const leaveGround = () => {
    const stop = document.querySelector('h1 .stop');
    if (stop && !away(stop)) try { sessionStorage.setItem('fe-stop', JSON.stringify(seatOf(stop))); } catch { /* storage is off */ }
    const end = document.querySelector('.end');
    const top = end?.getBoundingClientRect().top;
    if (!atFoot(end)) return;
    const wide = reachOf(end);
    try {
      sessionStorage.setItem('fe-ground', JSON.stringify([wide, top, end.querySelector('.is-leaving')?.getBoundingClientRect().bottom || 0]));
      sessionStorage.setItem(FOOT, wide / innerWidth);
    } catch { return; }
    end.classList.add('is-ground');
  };
  // One title goes from page to page: the one that was pressed, or the one the
  // page is about. The others stay with their text.
  const TITLE = '[style*="title-"]';
  const isTitle = (element) => /^title/.test(element.style.viewTransitionName || element.dataset.name);
  const lines = (title) => Math.round(title.offsetHeight / parseFloat(getComputedStyle(title).lineHeight));
  // On the way back to a list, which may set a title in fewer lines, it goes word
  // by word. Says which line each is on. Words that must stay together count as one.
  let apart = [];
  const setApart = (title) => {
    const name = title.style.viewTransitionName;
    const texts = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
    let count = 0;
    while (texts.nextNode()) if (!texts.currentNode.parentElement.closest('.stop')) apart.push([texts.currentNode, document.createElement('span')]);
    for (const [text, words] of apart) {
      words.append(...text.data.split(/([ \n]+)/).map((piece) => {
        if (!piece.trim()) return piece;
        const word = document.createElement('span');
        word.className = 'word';
        word.textContent = piece;
        word.style.viewTransitionName = `${name}-${count++}`;
        return word;
      }));
      text.replaceWith(words);
    }
    left.push(title);
    title.dataset.name = name;
    title.style.viewTransitionName = 'none';
    let line = -1;
    let last = -Infinity;
    return [...title.querySelectorAll('.word')].map((word) => {
      const { top, height } = word.getBoundingClientRect();
      if (top - last > height / 2) { line += 1; last = top; }
      return { word, line };
    });
  };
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
    const name = title.style.viewTransitionName;
    const long = own ? lines(title) : setApart(title).map(({ line }) => line);
    try { sessionStorage.setItem('fe-title', JSON.stringify([name, long, closed, Boolean(title.closest('.end'))])); } catch { /* storage is off */ }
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
  // How wide a ground is follows the scroll, which a page just opened does not
  // know yet, so one that was left from its foot has kept it.
  const groundOf = (end) => {
    let kept = 0;
    try { kept = sessionStorage.getItem(FOOT) * innerWidth; } catch { /* storage is off */ }
    return [kept || reachOf(end), end.getBoundingClientRect().top];
  };
  const gather = (ground, titled, met) => {
    if (!ground) return;
    const stop = document.querySelector('h1 .stop');
    const end = document.querySelector('.end');
    // All that is to be measured is measured first: this is the moment it moves.
    const seat = stop && !away(stop) && seatOf(stop);
    root.classList.toggle('titled', titled);
    root.classList.toggle('gathering', Boolean(seat));
    if (!seat) {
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
    moveGround(wayOf(ground, seat), { duration: titled ? 350 : 280, easing: 'cubic-bezier(0.3, 0, 0.65, 0.85)' }).finished.then(() => root.classList.add('gathered')).catch(() => {});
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
    // On the way back its full stop may be about to grow into a ground.
    root.classList.toggle('goes-back', e.activation?.navigationType === 'traverse');
  });
  if (document.referrer === location.href) root.classList.add('arrived');
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    root.classList.remove('goes-back');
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
    // From the foot of a page to the top of another there is time for the rest of
    // the script once the ground has gathered.
    if (ground && !location.hash) root.arrival = change.finished.catch(() => {});
    const stop = take('fe-stop');
    const end = document.querySelector('.end');
    const first = document.querySelector('h1 .stop');
    const met = ground && atFoot(end) && (!first || away(first));
    const grows = !ground && stop && window.navigation?.activation?.navigationType === 'traverse' && atFoot(end);
    stands = Boolean(met || grows);
    root.classList.toggle('growing', Boolean(grows));
    if (stands) end.classList.add('is-ground');
    // A title that comes whole arrives only where it is as many lines long as it
    // was, and none on the ground at the foot of a page, light on light.
    const [name, long, closed, lifted] = take('fe-title') || [];
    root.classList.toggle('closed', Boolean(closed));
    root.classList.toggle('lifted', Boolean(lifted));
    leaveBehind((element) => isTitle(element) && (element.style.viewTransitionName !== name || (!Array.isArray(long) && lines(element) !== long) || element.closest('.end')));
    const back = Array.isArray(long) && [...document.querySelectorAll(TITLE)].find((element) => element.style.viewTransitionName === name);
    // It goes whole, its lines folding into one another, or not at all: where a
    // line would have to be taken apart, its words would cross.
    let folds = [];
    if (back) {
      const words = setApart(back);
      const whole = words.length === long.length && words.every(({ line }, i) => !i || line === words[i - 1].line || long[i] !== long[i - 1]);
      if (!whole) for (const { word } of words) word.style.viewTransitionName = 'none';
      else folds = words.map(({ word, line }, i) => ({ name: word.style.viewTransitionName, down: (long[i] - line) * 1.04 * parseFloat(getComputedStyle(back).fontSize) })).filter(({ down }) => down);
      root.classList.toggle('folds', folds.length > 0);
    }
    moving(change);
    change.ready.then(() => {
      // A line that moves up beside another first goes to the end of it, and only
      // then up: what holds it down follows it at first, and lets go late.
      // The two together leave it where it is, so neither may be dropped for
      // being over.
      for (const { name, down } of folds) {
        const hold = (y, delay, duration, easing) => root.animate({ translate: ['0 0', `0 ${y}px`] }, { delay, duration, easing, composite: 'add', fill: 'both', pseudoElement: `::view-transition-group(${name})` }).persist();
        hold(down, 0, 300, 'cubic-bezier(0.25, 0.1, 0.1, 1)');
        hold(-down, 110, 310, 'cubic-bezier(0.75, 0, 0.3, 1)');
      }
      // The new text waits for a title or a score on its way to its place.
      const travels = document.getAnimations().map((a) => a.effect.pseudoElement);
      const goes = (what) => travels.some((name) => name?.startsWith(`::view-transition-group(${what}`));
      const titled = goes('title');
      grows ? growBack(stop) : gather(ground, titled, met);
      root.classList.toggle('carries', titled || goes('row'));
    }).catch(() => {});
    change.finished.finally(() => {
      deep = false;
      takeBack();
      if (root.classList.contains('gathering')) root.classList.add('gathered');
      if (stands) end.classList.remove('is-ground');
      stands = false;
      root.classList.remove('carries', 'folds', 'gathering', 'titled', 'lifted', 'growing');
    });
  });

  // The browser holds the page still while it travels and drops every press.
  // Whoever presses then is ahead of the motion, so the motion is what ends,
  // unless it has its own answer to being pressed again.
  let now = null;
  const moving = (transition) => {
    now = transition;
    // Whoever scrolls has begun to read, and nothing may pass over the text. A
    // finger at rest on a trackpad may send a pixel or two, which is no scroll.
    let far = 0;
    const scrolls = (e) => {
      far += e.type === 'wheel' ? Math.abs(e.deltaY) : 8;
      if (far < 8) return;
      stop();
      transition.cut ? transition.cut() : transition.skipTransition();
    };
    const stop = () => { for (const kind of ['wheel', 'touchmove']) removeEventListener(kind, scrolls); };
    for (const kind of ['wheel', 'touchmove']) addEventListener(kind, scrolls, { passive: true });
    transition.finished.finally(() => { stop(); if (now === transition) now = null; });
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
