(() => {
  const root = document.documentElement;
  const self = document.currentScript;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const night = matchMedia('(prefers-color-scheme: dark)');
  const one = (selector, within = document) => within.querySelector(selector);
  const all = (selector, within = document) => [...within.querySelectorAll(selector)];

  // What the visitor chose or where they stopped, kept in this browser only.
  const memory = {
    get(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
    set(key, value) { try { value === null ? localStorage.removeItem(key) : localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage is off */ } },
  };

  // A short note at the bottom of the window.
  const whisperEl = one('.whisper');
  let whisperTimer;
  const whisper = (text) => {
    whisperEl.textContent = text;
    whisperEl.classList.add('is-shown');
    clearTimeout(whisperTimer);
    whisperTimer = setTimeout(() => whisperEl.classList.remove('is-shown'), 3200);
  };
  addEventListener('fe:whisper', (e) => whisper(e.detail));

  /* ---------- Theme ----------
     The switch is a full stop that grows until it is the page. A choice that
     matches the system is not a choice, and is forgotten. */
  const themeButton = one('.theme');
  const isDark = () => (root.dataset.theme || (night.matches ? 'dark' : 'light')) === 'dark';
  const showTheme = () => {
    themeButton.setAttribute('aria-pressed', String(isDark()));
    const ground = getComputedStyle(root).backgroundColor;
    all('meta[name="theme-color"]').forEach((meta) => { meta.content = ground; });
  };
  const turnTheme = () => {
    const next = isDark() ? 'light' : 'dark';
    const system = night.matches ? 'dark' : 'light';
    try { next === system ? localStorage.removeItem('fe-theme') : localStorage.setItem('fe-theme', next); } catch { /* storage is off */ }
    root.dataset.theme = next;
    showTheme();
  };
  if (themeButton && CSS.supports('color', 'light-dark(#fff, #000)')) {
    themeButton.hidden = false;
    showTheme();
    night.addEventListener('change', showTheme);
    themeButton.addEventListener('click', () => {
      if (!document.startViewTransition || still.matches) { turnTheme(); return; }
      const box = themeButton.getBoundingClientRect();
      const x = box.left + box.width / 2;
      const y = box.top + box.height / 2;
      const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      root.classList.add('is-turning');
      const turn = document.startViewTransition(turnTheme);
      turn.ready.then(() => root.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
        { duration: 720, easing: 'cubic-bezier(0.65, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' },
      )).catch(() => {});
      turn.finished.finally(() => root.classList.remove('is-turning'));
    });
  }

  /* ---------- Sentences ----------
     Cuts a piece of writing into the marks of its score, by the same rule as
     layouts/partials/score/read.html. Each mark knows the text it stands for. */
  const BLOCK = /^(P|LI|UL|OL|BLOCKQUOTE|DIV|H[1-6]|TABLE|THEAD|TBODY|TR|TD|TH|HR|FIGURE|FIGCAPTION|DL|DT|DD|PRE|IMG)$/;
  const STOP = /([.?!…]["”’')\]]*)[\t\n\f\r ]+/g;
  const readMarks = (prose) => {
    const marks = [];
    let run = [];
    const close = () => {
      const text = run.map((node) => node.data).join('');
      const nodes = run;
      run = [];
      let from = 0;
      const cut = (to) => {
        const raw = text.slice(from, to);
        const said = raw.trim();
        if (said) marks.push({ text: said.replace(/\s+/g, ' '), nodes, from: from + raw.indexOf(said), to: from + raw.indexOf(said) + said.length });
      };
      for (const stop of text.matchAll(STOP)) {
        cut(stop.index + stop[1].length);
        from = stop.index + stop[0].length;
      }
      cut(text.length);
    };
    const walk = (parent) => {
      for (const node of parent.childNodes) {
        if (node.nodeType === 3) { run.push(node); continue; }
        if (node.nodeType !== 1 || node.tagName === 'BUTTON') continue;
        const edge = BLOCK.test(node.tagName);
        if (edge) close();
        if (node.tagName === 'PRE') {
          const lines = node.textContent.trim().split('\n').length;
          const lang = node.closest('[data-lang]')?.dataset.lang || 'Code';
          marks.push({ element: node, text: `${lang}, ${lines} ${lines === 1 ? 'line' : 'lines'}`, thing: true });
        } else if (node.tagName === 'IMG') {
          marks.push({ element: node, text: node.alt || 'A picture', thing: true });
        } else if (!/^H[1-6]$/.test(node.tagName) && !node.classList.contains('attribution')) {
          walk(node);
        }
        if (edge) close();
      }
    };
    walk(prose);
    close();
    return marks;
  };
  const rangeOf = (mark) => {
    const range = document.createRange();
    if (mark.element) { range.selectNode(mark.element); return range; }
    let passed = 0;
    let started = false;
    for (const node of mark.nodes) {
      const end = passed + node.length;
      if (!started && mark.from < end) { range.setStart(node, mark.from - passed); started = true; }
      if (mark.to <= end) { range.setEnd(node, mark.to - passed); break; }
      passed = end;
    }
    return range;
  };

  /* ---------- Reading ----------
     The score beside the text fills as the text goes by. */
  const piece = one('.piece');
  const prose = piece && one('.prose', piece);
  const path = piece?.dataset.piece;
  let goTo = null;
  if (prose) {
    const marks = readMarks(prose);
    const scores = all('.score, .score-line', piece).map((score) => all('.marks i', score)).filter((dots) => dots.length === marks.length);
    const staves = all('.score', piece).map((score) => all('.stave', score));
    const strip = one('.strip');
    const stripName = one('.strip-name');
    const contents = one('.contents');
    const rail = one('.rail');
    const stripWord = stripName?.textContent;
    let ends = [];
    let at = -1;
    let section = -1;
    let queued = false;

    // Which section each mark is in, taken from the score itself.
    const sectionOf = (staves[0] || []).flatMap((stave, i) => all('.marks i', stave).map(() => i));

    const measure = () => {
      ends = marks.map((mark) => {
        const boxes = rangeOf(mark).getClientRects();
        return boxes.length ? boxes[boxes.length - 1].bottom + scrollY : 0;
      });
      follow();
    };
    const follow = () => {
      queued = false;
      const tall = innerHeight;
      const left = root.scrollHeight - tall - scrollY;
      // The eye is a little above the middle of the window. It starts at the
      // top, and drops to the bottom as the page runs out.
      let eye = 0.45 * Math.min(1, scrollY / (tall * 0.25));
      if (left < tall * 0.4) eye += (1 - eye) * (1 - Math.max(0, left) / (tall * 0.4));
      const line = scrollY + tall * eye;
      let next = ends.findIndex((end) => end > line);
      if (next < 0) next = marks.length;
      if (next === at) return;
      const low = Math.min(at < 0 ? 0 : at, next);
      const high = Math.min(marks.length - 1, Math.max(at, next));
      for (const dots of scores) {
        for (let i = low; i <= high; i++) {
          dots[i].classList.toggle('is-read', i < next);
          dots[i].classList.toggle('is-here', i === next);
        }
      }
      at = next;
      const nowIn = sectionOf[Math.min(at, sectionOf.length - 1)] ?? 0;
      if (nowIn === section) return;
      section = nowIn;
      for (const list of staves) {
        list.forEach((stave, i) => {
          stave.classList.toggle('is-current', i === section);
          i === section ? one('a', stave).setAttribute('aria-current', 'location') : one('a', stave).removeAttribute('aria-current');
        });
      }
      const name = staves[0]?.[section] && one('.stave-name', staves[0][section]).textContent;
      if (stripName) stripName.textContent = section > 0 ? name : stripWord;
      // A contents longer than the window keeps the current section in sight.
      const stave = staves[0]?.[section];
      if (rail && stave && rail.scrollHeight > rail.clientHeight) rail.scrollTo({ top: stave.offsetTop - rail.clientHeight / 3, behavior: still.matches ? 'auto' : 'smooth' });
    };
    if (scores.length && staves[0]?.length) {
      addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(follow); } }, { passive: true });
      new ResizeObserver(measure).observe(prose);
      document.fonts?.ready.then(measure);
    }

    // Going to a sentence: it is brought to the eye and lit for a moment.
    let litTimer;
    goTo = (index, quick) => {
      const mark = marks[index];
      if (!mark) return;
      const range = rangeOf(mark);
      const top = range.getBoundingClientRect().top + scrollY - innerHeight * 0.32;
      scrollTo({ top, behavior: quick || still.matches ? 'auto' : 'smooth' });
      if (!mark.element && CSS.highlights) {
        clearTimeout(litTimer);
        CSS.highlights.set('sentence', new Highlight(range));
        litTimer = setTimeout(() => CSS.highlights.delete('sentence'), 4500);
      }
    };
    const fromAddress = (quick) => {
      const asked = /^#s(\d+)$/.exec(location.hash);
      if (asked) goTo(Number(asked[1]) - 1, quick);
      return Boolean(asked);
    };
    addEventListener('hashchange', () => fromAddress(false));
    const sent = fromAddress(true);

    // Where the reader stopped. A piece barely begun or nearly done is not
    // something to come back to.
    const stops = memory.get('fe-stops') || {};
    const stopped = stops[path];
    const keep = () => {
      if (at < 0 || !scores.length) return;
      const kept = memory.get('fe-stops') || {};
      if (at >= marks.length - 3) delete kept[path];
      else if (at >= 6) kept[path] = { at, in: section > 0 ? one('.stave-name', staves[0][section]).textContent : '' };
      memory.set('fe-stops', kept);
    };
    addEventListener('pagehide', keep);
    document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); });
    if (stopped && !sent && !location.hash && scrollY < 40 && stopped.at < marks.length) {
      const back = document.createElement('button');
      back.type = 'button';
      back.className = 'back-to';
      back.textContent = stopped.in ? `Continue from “${stopped.in}”` : 'Continue where you stopped';
      back.addEventListener('click', () => { back.remove(); goTo(stopped.at); });
      one('.opener', piece).append(back);
      requestAnimationFrame(() => back.classList.add('is-shown'));
      addEventListener('scroll', function gone() {
        if (scrollY < innerHeight * 0.75) return;
        back.remove();
        removeEventListener('scroll', gone);
      }, { passive: true });
    }

    if (contents) {
      contents.addEventListener('toggle', (e) => strip?.setAttribute('aria-expanded', String(e.newState === 'open')));
      contents.addEventListener('click', (e) => { if (e.target.closest('a')) contents.hidePopover?.(); });
    }
  }

  /* ---------- A dot says its sentence ---------- */

  // The sentences of another post are read from the post itself, once, when
  // someone first reaches for its score.
  const pages = new Map();
  const sentencesOf = (address) => {
    if (address === path) return Promise.resolve(readMarks(prose));
    if (!pages.has(address)) {
      pages.set(address, fetch(address)
        .then((response) => { if (!response.ok) throw new Error(response.status); return response.text(); })
        .then((html) => readMarks(one('.prose', new DOMParser().parseFromString(html, 'text/html'))))
        .catch(() => { pages.delete(address); return null; }));
    }
    return pages.get(address);
  };

  const say = document.createElement('div');
  say.className = 'say';
  say.setAttribute('aria-hidden', 'true');
  document.body.append(say);
  let picked = null;

  const drop = () => {
    if (!picked) return;
    for (const dot of picked.moved) { dot.style.scale = ''; dot.style.translate = ''; }
    picked.dot.classList.remove('is-picked');
    picked = null;
    say.classList.remove('is-shown', 'is-touch');
  };
  const pick = (dot, touch) => {
    if (picked?.dot === dot) return;
    drop();
    const score = dot.closest('[data-score]');
    const dots = all('.marks i', score);
    const index = dots.indexOf(dot);
    const box = dot.getBoundingClientRect();
    // It swells, and the others on its line make room.
    const grow = Math.max(1.35, Math.min(2.6, 16 / box.width));
    const room = box.width * (grow - 1) / 2 + 2;
    const row = all('i', dot.parentElement);
    const here = row.indexOf(dot);
    const moved = [dot];
    dot.style.scale = still.matches ? '' : grow;
    if (!still.matches) {
      for (let i = Math.max(0, here - 7); i <= Math.min(row.length - 1, here + 7); i++) {
        const near = row[i].getBoundingClientRect();
        if (i === here || Math.abs(near.top + near.height / 2 - box.top - box.height / 2) > box.height + 8) continue;
        row[i].style.translate = `${Math.sign(i - here) * room * Math.exp(-(Math.abs(i - here) - 1) / 2.6)}px 0`;
        moved.push(row[i]);
      }
    }
    dot.classList.add('is-picked');
    const mine = { dot, moved, index, address: score.dataset.score };
    picked = mine;
    sentencesOf(mine.address).then((marks) => {
      if (picked !== mine || !marks || marks.length !== dots.length) return;
      say.replaceChildren(marks[index].text);
      say.classList.toggle('is-thing', Boolean(marks[index].thing));
      say.classList.toggle('is-touch', touch);
      if (touch) {
        const go = document.createElement('span');
        go.className = 'say-go';
        go.textContent = 'Read from here';
        say.append(go);
      }
      const middle = box.left + box.width / 2;
      const width = say.offsetWidth;
      const height = say.offsetHeight;
      const reach = box.height * (grow - 1) / 2 + 12;
      const left = Math.max(16, Math.min(innerWidth - width - 16, middle - width / 2));
      const above = box.top - reach - height > 8;
      const top = above ? box.top - reach - height : box.bottom + reach;
      say.style.translate = `${left}px ${top}px`;
      say.style.setProperty('--ox', `${middle - left}px`);
      say.style.setProperty('--oy', above ? '100%' : '0%');
      say.classList.add('is-shown');
    });
  };
  const follow = () => {
    if (!picked) return;
    const { index, address } = picked;
    drop();
    if (address === path && goTo) {
      one('.contents')?.hidePopover?.();
      history.replaceState(null, '', `#s${index + 1}`);
      goTo(index);
    } else {
      location.href = `${address}#s${index + 1}`;
    }
  };

  // Not every browser says on a click whether it was a finger.
  let hand = 'mouse';
  addEventListener('pointerdown', (e) => { hand = e.pointerType; }, { passive: true });

  const TALKS = ':is(.is-poster, .is-passage, .is-contents)';
  const nearest = (e) => {
    const holder = e.target instanceof Element && e.target.closest(`${TALKS} .marks`);
    if (!holder) return null;
    if (e.target.tagName === 'I') return e.target;
    let best = null;
    let least = 26;
    for (const dot of holder.children) {
      const box = dot.getBoundingClientRect();
      const away = Math.hypot(e.clientX - box.left - box.width / 2, e.clientY - box.top - box.height / 2) - box.width / 2;
      if (away < least) { least = away; best = dot; }
    }
    return best;
  };
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' && !e.buttons) return;
    const dot = nearest(e);
    if (dot) pick(dot, e.pointerType === 'touch');
    else if (picked && e.pointerType !== 'touch') drop();
  }, { passive: true });
  document.addEventListener('pointerover', (e) => {
    const score = e.target instanceof Element && e.target.closest(TALKS);
    if (score) sentencesOf(score.dataset.score);
  }, { passive: true });
  document.addEventListener('click', (e) => {
    if (e.target instanceof Element && e.target.closest('.say.is-touch')) { follow(); return; }
    const dot = nearest(e);
    if (!dot) { drop(); return; }
    if (hand === 'touch') { pick(dot, true); return; }
    pick(dot, false);
    follow();
  });
  addEventListener('scroll', drop, { passive: true });
  document.addEventListener('pointerleave', drop);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') drop(); });

  // On the lists, the warm dot is left where the reader stopped.
  const showStops = () => {
    const stops = memory.get('fe-stops') || {};
    all('[data-post]').forEach((entry) => {
      const stopped = stops[entry.dataset.post];
      all('.is-here', entry).forEach((dot) => dot.classList.remove('is-here'));
      if (stopped) all('.marks i', entry)[stopped.at]?.classList.add('is-here');
      const resume = one('.resume', entry);
      if (!resume) return;
      resume.hidden = !stopped;
      if (!stopped) return;
      const link = one('a', resume);
      link.href = `${entry.dataset.post}#s${stopped.at + 1}`;
      link.textContent = stopped.in ? `Continue from “${stopped.in}”` : 'Continue where you stopped';
    });
  };
  if (!piece) { showStops(); addEventListener('pageshow', (e) => { if (e.persisted) showStops(); }); }

  /* ---------- Code ---------- */
  const wrapping = () => memory.get('fe-wrap') === true;
  const listings = all('.code').map((box) => {
    const pre = one('pre', box);
    const code = one('code', pre);
    const tools = document.createElement('div');
    tools.className = 'code-tools';
    const wrap = document.createElement('button');
    wrap.type = 'button';
    wrap.textContent = 'Wrap lines';
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.textContent = 'Copy';
    let copyTimer;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(code.textContent);
        copy.textContent = 'Copied';
      } catch {
        getSelection().selectAllChildren(code);
        copy.textContent = 'Selected';
      }
      clearTimeout(copyTimer);
      copyTimer = setTimeout(() => { copy.textContent = 'Copy'; }, 1800);
    });
    tools.append(wrap, copy);
    box.append(tools);
    return { box, pre, wrap };
  });
  if (listings.length) {
    // Offered only where a line runs out of the window, and remembered.
    const fit = () => listings.forEach(({ box, pre, wrap }) => {
      box.classList.remove('is-wrapped');
      const over = pre.scrollWidth > pre.clientWidth + 1;
      wrap.hidden = !over;
      wrap.setAttribute('aria-pressed', String(over && wrapping()));
      box.classList.toggle('is-wrapped', over && wrapping());
      box.classList.toggle('is-over', over && !wrapping());
    });
    listings.forEach(({ wrap }) => wrap.addEventListener('click', () => { memory.set('fe-wrap', wrapping() ? null : true); fit(); }));
    let width = 0;
    new ResizeObserver(() => { if (innerWidth !== width) { width = innerWidth; fit(); } }).observe(root);
    document.fonts?.ready.then(fit);
  }

  /* ---------- Things to find ---------- */

  // Type "zen": everything but the writing steps back. Esc brings it back.
  const zen = (on) => {
    root.classList.toggle('zen', on);
    whisper(on ? 'Zen. Press Esc to come back.' : 'Welcome back.');
  };
  let typed = '';
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && root.classList.contains('zen')) { zen(false); return; }
    if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return;
    typed = (typed + e.key.toLowerCase()).slice(-3);
    if (typed === 'zen') { typed = ''; zen(!root.classList.contains('zen')); }
  });

  // The monogram's full stop can be picked up and thrown. The game is fetched
  // when a hand first comes near it.
  if (!still.matches && self?.dataset.play) {
    const fetchPlay = () => {
      const script = document.createElement('script');
      script.src = self.dataset.play;
      document.body.append(script);
    };
    if (matchMedia('(pointer: fine)').matches) {
      const brand = one('.brand');
      addEventListener('pointermove', function near(e) {
        const box = brand.getBoundingClientRect();
        if (e.clientX > box.right + 160 || e.clientY > box.bottom + 120) return;
        removeEventListener('pointermove', near);
        fetchPlay();
      }, { passive: true });
    } else {
      const close = one('.end .mark');
      if (close) new IntersectionObserver((seen, observer) => { if (seen.some((s) => s.isIntersecting)) { observer.disconnect(); fetchPlay(); } }).observe(close);
    }
  }

  console.log(
    "%cHey! I'm Fabio.",
    'font: 300 22px Georgia, serif; color: #6A4FD0',
    '\nEvery dot on this site is a sentence. Since you are looking under the hood: pick up the full stop in the monogram and throw it, keep it up with the bar, and try steering it back into its place. And type "zen".',
  );
})();
