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
    // Its words go once it has, or they would be read out at the end of the page.
    whisperTimer = setTimeout(() => {
      whisperEl.classList.remove('is-shown');
      whisperTimer = setTimeout(() => { whisperEl.textContent = ''; }, 400);
    }, 3200);
  };
  addEventListener('fe:whisper', (e) => whisper(e.detail));

  // The same for someone who listens: what has just changed, said once.
  const aloudEl = one('.aloud');
  let aloudTimer;
  const aloud = (text) => {
    aloudEl.textContent = text;
    clearTimeout(aloudTimer);
    aloudTimer = setTimeout(() => { aloudEl.textContent = ''; }, 3000);
  };

  // What takes time waits for a page change that needs all of it.
  const arrival = root.arrival || Promise.resolve();
  // Until everything has arrived a page goes to its places at once, for a slow
  // scroll would miss what still moves.
  const loaded = new Promise((done) => { document.readyState === 'complete' ? done() : addEventListener('load', done, { once: true }); });
  Promise.all([loaded, document.fonts?.ready]).then(() => setTimeout(() => root.classList.add('is-settled'), 100));

  /* ---------- Theme ----------
     The switch is a full stop that grows until it is the page. A choice that
     matches the system is not a choice, and is forgotten. */
  const switches = all('.theme');
  const isDark = () => (root.dataset.theme || (night.matches ? 'dark' : 'light')) === 'dark';
  const showTheme = () => {
    const dark = isDark();
    switches.forEach((button) => {
      const words = one('span', button);
      if (words) words.textContent = dark ? 'Light theme' : 'Dark theme';
      button.title = `Switch to ${dark ? 'light' : 'dark'} theme`;
      button.setAttribute('aria-label', button.title);
    });
    const ground = getComputedStyle(root).backgroundColor;
    all('meta[name="theme-color"]').forEach((meta) => { meta.content = ground; });
  };
  let turning = null;
  let latest = null;
  const turnTheme = () => {
    const next = isDark() ? 'light' : 'dark';
    const system = night.matches ? 'dark' : 'light';
    try { next === system ? localStorage.removeItem('fe-theme') : localStorage.setItem('fe-theme', next); } catch { /* storage is off */ }
    root.dataset.theme = next;
    showTheme();
  };
  // Taken back, everything is as it was, and the switch has no turn left to make.
  const untheme = () => {
    root.classList.add('is-undone');
    turnTheme();
    getComputedStyle(one('svg', switches[0])).rotate;
    root.classList.remove('is-undone');
  };
  if (switches.length && CSS.supports('color', 'light-dark(#fff, #000)')) {
    switches.forEach((button) => { button.hidden = false; });
    showTheme();
    night.addEventListener('change', showTheme);
    switches.forEach((button) => button.addEventListener('click', () => {
      if (!document.startViewTransition || still.matches) { turnTheme(); return; }
      if (turning) { turning.back(); return; }
      const box = button.getBoundingClientRect();
      const moon = one('svg', button).getBoundingClientRect();
      const x = moon.left + moon.width / 2;
      const y = moon.top + moon.height / 2;
      const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      root.classList.add('is-turning');
      const turn = document.startViewTransition(turnTheme);
      latest = turn;
      let circle = null;
      let backwards = false;
      // Pressed again on its way, the circle turns round where it is.
      const back = () => { backwards = !backwards; circle?.reverse(); };
      turn.again = ({ clientX, clientY }) => { const on = clientX >= box.left && clientX <= box.right && clientY >= box.top && clientY <= box.bottom; if (on) back(); return on; };
      turning = { back };
      // Whoever scrolls has gone on reading: the page is what they chose, at once.
      turn.cut = () => {
        if (circle) circle.onfinish = null;
        turn.skipTransition();
        if (backwards) turn.updateCallbackDone.then(untheme);
      };
      document.dispatchEvent(new CustomEvent('fe:moving', { detail: turn }));
      turn.ready.then(() => {
        if (backwards) { untheme(); turn.skipTransition(); return; }
        circle = root.animate(
          { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
          { duration: 420, easing: 'cubic-bezier(0.5, 0, 0.5, 0.85)', fill: 'both', pseudoElement: '::view-transition-new(root)' },
        );
        circle.onfinish = () => { if (backwards) untheme(); turning = null; turn.again = null; };
      }).catch(() => {});
      turn.finished.finally(() => { if (latest !== turn) return; turning = null; root.classList.remove('is-turning'); });
    }));
  }

  // How large a dot is drawn, and how far the reader's dot reaches from its
  // middle, in pixels, whether they are on the screen or not.
  const sizeOf = (dot) => {
    const em = parseFloat(getComputedStyle(dot).fontSize);
    const d = parseFloat(dot.style.getPropertyValue('--d'));
    const wide = em * (dot.closest('.is-strip') ? 0.5 + d / 2 : d);
    const small = dot.closest('.is-contents, .is-strip, .is-thread');
    // Beside or above its text a listing is long enough to be gone along.
    const least = isBar(dot) && dot.closest('.is-contents, .is-strip') ? 30 : 0;
    return { wide: Math.max(least, wide), halo: (small ? 3.5 : em * 0.45) + 5.5 };
  };
  const isThing = (dot) => /\b[cg]\b/.test(dot.className);
  const isBar = (dot) => /\bc\b/.test(dot.className);
  // The reader's dot, put on a sentence or taken off it. The dots on its line
  // make room, each a little less than the one before, so that they stay apart.
  // Near the start of a line those on the right give the rest, for a line begins
  // on an edge. A listing has room enough, unless it is a short one.
  const stand = (dots, at, on) => {
    const here = dots[at];
    if (!here) return;
    const thing = isThing(here);
    const { wide, halo } = sizeOf(here);
    const short = thing && wide < 2 * halo + 6;
    here.classList.toggle('is-here', on);
    here.classList.toggle('is-short', on && short);
    // The line at the top of a phone keeps room for it (see .is-strip).
    if ((thing && !short) || here.closest('.is-strip')) return;
    const row = all('i', here.closest('.marks'));
    const place = row.indexOf(here);
    const middle = (dot) => dot.offsetTop + dot.offsetHeight / 2;
    const line = middle(here);
    const beside = (dot) => dot && Math.abs(middle(dot) - line) < 4;
    let before = 0;
    while (before <= 8 && beside(row[place - before - 1])) before += 1;
    const left = Math.min(1, Math.max(0, before - 1) / 8);
    const rest = 1 - left;
    const shares = new Map(rest ? [[here, rest]] : []);
    for (let i = 1; left - (i - 1) / 8 > 0; i += 1) shares.set(row[place - i], (i - 1) / 8 - left);
    for (let i = 1; 1 + rest - (i - 1) / 8 > 0 && beside(row[place + i]); i += 1) shares.set(row[place + i], 1 + rest - (i - 1) / 8);
    for (const [dot, share] of shares) {
      dot.classList.toggle('is-aside', on);
      dot.style.setProperty('--away', share.toFixed(3));
      dot.style.setProperty('--from', here.style.getPropertyValue('--d'));
    }
  };
  // On a listing it goes from one end to the other, and stops where it leaves
  // either nothing of an end or enough of it to be seen.
  const seatOn = (dot, share) => {
    const { wide, halo } = sizeOf(dot);
    const first = halo - 2;
    const enough = halo + Math.min(8, (wide / 2 - halo) * 0.6);
    const clear = (x) => (x < halo ? x : x < (halo + enough) / 2 ? halo : Math.max(enough, x));
    const x = first + share * (wide - 2 * first);
    return (x < wide / 2 ? clear(x) : wide - clear(wide - x)) / wide;
  };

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

  // The way back into a post, on its own page and on the lists.
  const offer = (resume, address, stopped) => {
    resume.hidden = !stopped;
    if (!stopped) return;
    const link = one('a', resume);
    link.href = `${address}#s${stopped.at + 1}`;
    link.textContent = stopped.in ? `Continue from “${stopped.in}”` : 'Continue where you stopped';
  };

  /* ---------- Reading ----------
     The score beside the text fills as the text goes by. */
  const piece = one('.piece');
  const prose = piece && one('.prose', piece);
  const path = piece?.dataset.piece;
  let goTo = null;
  let nameAt = null;
  if (prose) {
    const marks = readMarks(prose);
    const scores = all('.score, .score-line', piece).map((score) => all('.marks i', score)).filter((dots) => dots.length === marks.length);
    const staves = all('.score', piece).map((score) => all('.stave', score));
    const strip = one('.strip');
    const stripName = one('.strip-text');
    const stripLeft = one('.strip-left');
    const contents = one('.contents');
    const rail = one('.rail');
    const stripWord = stripName?.textContent;
    let ends = [];
    let begins = [];
    // A listing is long, so there the line counts as well.
    let rows = [];
    let row = 0;
    let at = -1;
    let section = -1;
    let within = false;
    let queued = false;
    let held = null;
    let wide = root.clientWidth;
    // How far down the page the window was last, how much of its top the strip
    // covers, and what turning the phone has done to that.
    let stood = 0;
    let roof = 0;
    let trip = null;
    let turned = null;
    // The place the address names, by its first mark and its section.
    let named = null;

    // The first mark of each section, taken from the score itself.
    let counted = 0;
    const firsts = (staves[0] || []).map((stave) => { const first = counted; counted += all('.marks i', stave).length; return first; });

    const opensNamed = !!staves[0]?.length && one('a', staves[0][0]).hash !== '#opening';

    // A phone turned on its side, or a window made narrower, keeps the line that
    // was the first in sight, as long as that leaves the sentence being read well
    // inside the window. Turned back at once, it all stands as it did.
    const placeOf = (mark, line) => rows[mark][line] ?? begins[mark];
    const SOFT = 12; // the edge of the strip, where the text fades
    const inSight = () => {
      if (at < 1) return null;
      const edge = stood + roof + SOFT;
      const found = ends.findIndex((end) => end > edge);
      const mark = found < 0 ? marks.length - 1 : found;
      const within = Math.max(begins[mark], Math.min(ends[mark], edge));
      return { at, row, mark, line: rows[mark].findLastIndex((top) => top <= edge + 1), part: (within - begins[mark]) / (ends[mark] - begins[mark]), beyond: edge - within };
    };
    const measure = () => {
      if (root.clientWidth !== wide) {
        const home = trip?.wide === root.clientWidth && Math.abs(trip.to - stood) < 4 ? trip.from : null;
        const was = turned ?? inSight();
        turned = was && { ...was, home };
        const mine = turned;
        trip = { wide, from: stood, to: NaN };
        wide = root.clientWidth;
        // The code is wrapped anew a moment later, and it all stays there
        // through that too.
        setTimeout(() => { if (turned === mine) turned = null; }, 400);
      }
      const boxes = marks.map((mark) => [...rangeOf(mark).getClientRects()]);
      const before = [...begins, ...ends];
      begins = boxes.map((of) => (of.length ? of[0].top + scrollY : 0));
      ends = boxes.map((of) => (of.length ? of.at(-1).bottom + scrollY : 0));
      rows = marks.map((mark) => (mark.element ? all('.line', mark.element).map((line) => line.getBoundingClientRect().top + scrollY) : []));
      roof = strip?.offsetHeight ?? 0;
      // A wide window can change its width and leave every line where it was.
      if (turned && [...begins, ...ends].some((y, i) => Math.abs(y - before[i]) > 1)) {
        const { mark, line, part, beyond, home } = turned;
        let edge = rows[mark][line] ?? begins[mark] + part * (ends[mark] - begins[mark]) + beyond;
        // Within a sentence, from the start of a line.
        const begun = !marks[mark].element && !beyond && boxes[mark].findLast(({ top }) => top + scrollY <= edge + 1);
        if (begun) edge = begun.top + scrollY;
        scrollTo({ top: home ?? Math.max(edge - roof - SOFT, placeOf(turned.at, turned.row) - innerHeight * 0.75), behavior: 'instant' });
        held = { mark: turned.at, row: turned.row, y: scrollY };
        trip.to = scrollY;
      }
      follow();
    };
    const follow = () => {
      queued = false;
      if (root.clientWidth !== wide) { measure(); return; }
      const tall = innerHeight;
      const left = root.scrollHeight - tall - scrollY;
      // The eye is a third of the way down the window. It starts at the top,
      // and drops to the bottom as the page runs out.
      let eye = 0.36 * Math.min(1, scrollY / (tall * 0.25));
      if (left < tall * 0.4) eye += (1 - eye) * (1 - Math.max(0, left) / (tall * 0.4));
      const line = scrollY + tall * eye;
      let next = ends.findIndex((end) => end > line);
      if (next < 0) next = marks.length - 1;
      // Between two sections the reader is still on the last words of the first.
      else if (next && begins[next] > line) next -= 1;
      // Whoever has just asked for a place is there, until they move on.
      if (held && held.y !== null && Math.abs(scrollY - held.y) > 4) held = null;
      if (held) next = held.mark;
      // On a listing the reader's dot goes along as they do.
      if (scores[0] && isBar(scores[0][next])) {
        const along = Math.max(0, Math.min(1, (line - begins[next]) / (ends[next] - begins[next])));
        for (const dots of scores) dots[next].style.setProperty('--along', seatOn(dots[next], along).toFixed(3));
      }
      const moves = next !== at;
      if (moves) show(next);
      row = held?.row ?? Math.max(0, (rows[next] || []).findLastIndex((top) => top <= line));
      if (begins[next]) rest();
      stood = scrollY;
      const nowIn = Math.max(0, firsts.findLastIndex((first) => first <= next));
      // Whoever has read on has left the place in the address, and what they share
      // from here is the post.
      if (named && !held && nowIn !== named.section && Math.abs(line - begins[named.mark]) > tall) {
        named = null;
        history.replaceState(history.state, '', path);
      }
      // Before a named first section begins to be read, the line says what it is.
      const inside = nowIn > 0 || (next > 0 && opensNamed);
      const enters = nowIn !== section || inside !== within;
      if (enters) name(nowIn, inside);
      if (enters || moves) tell();
    };
    const hold = (mark, line) => {
      const mine = { mark, row: line, y: null };
      const arrive = () => { mine.y = scrollY; };
      held = mine;
      addEventListener('scrollend', arrive, { once: true });
      setTimeout(arrive, 1200);
      follow();
    };

    // On its way to a place the page gives way to whoever scrolls.
    const yields = () => {
      let far = 0;
      const stop = (e) => {
        far += e.type === 'wheel' ? Math.abs(e.deltaY) : 8;
        if (far < 8) return;
        done();
        held = null;
        scrollTo({ top: scrollY, behavior: 'instant' });
      };
      const done = () => { for (const kind of ['wheel', 'touchmove']) removeEventListener(kind, stop); };
      for (const kind of ['wheel', 'touchmove']) addEventListener(kind, stop, { passive: true });
      addEventListener('scrollend', done, { once: true });
      setTimeout(done, 2500);
    };

    // Where the reader last stayed for a while is where they are reading. Where
    // the page stands as they leave may only be the way out: up to the menu, or
    // down past the rest of it to the foot.
    const WHILE = 1500;
    const resume = one('.opener .resume', piece);
    let stayed = null;
    let here = null;
    let since = null;
    let resting;
    const stay = () => {
      if (here.at < 6 || (nearEnd(here.at) && here.y - (stayed?.y ?? 0) > 3 * innerHeight)) return;
      stayed = here;
      if (resume && !resume.hidden && !nearEnd(stayed.at)) offer(resume, '', keepable());
    };
    const rest = () => {
      const now = Date.now();
      if (!since || Math.abs(scrollY - since.y) > innerHeight / 2) since = { y: scrollY, time: now };
      // Someone may never quite stand still. What counts is where they were
      // before this move, for it may be the one that takes them away.
      else if (now - since.time > WHILE) { stay(); since = { y: scrollY, time: now }; }
      here = { at, row, y: scrollY };
      clearTimeout(resting);
      resting = setTimeout(() => { stay(); since = null; }, WHILE);
    };
    const nearEnd = (mark) => mark >= marks.length - 3;
    const nameOf = (mark) => {
      const within = firsts.findLastIndex((first) => first <= mark);
      return within > 0 ? one('.stave-name', staves[0][within]).textContent : '';
    };
    const keepable = () => {
      return { at: stayed.at, row: stayed.row, says: marks[stayed.at].text.slice(0, 60), in: nameOf(stayed.at) };
    };
    const show = (next) => {
      const low = Math.min(at < 0 ? 0 : at, next);
      const high = Math.min(marks.length - 1, Math.max(at, next));
      for (const dots of scores) {
        for (let i = low; i <= high; i++) dots[i].classList.toggle('is-read', i < next);
        stand(dots, at, false);
        stand(dots, next, true);
      }
      at = next;
    };
    // The strip says which section this is and how long it is to the end, by the
    // length of what is left.
    const long = marks.map((mark) => mark.element?.textContent.length ?? mark.to - mark.from);
    const sum = (of) => of.reduce((all, one) => all + one, 0);
    let said = '';
    const tell = () => {
      if (!stripName) return;
      const title = one('.stave-name', staves[0][section]).textContent;
      const minutes = stripLeft && Math.max(1, Math.round(stripLeft.dataset.minutes * sum(long.slice(at)) / sum(long)));
      const left = minutes && !nearEnd(at) ? `${minutes} min left` : '';
      const says = within ? [`${stripWord}: ${title}`, left].filter(Boolean).join(', ') : '';
      if (says === said) return;
      said = says;
      stripName.textContent = within ? title : stripWord;
      if (stripLeft) stripLeft.textContent = within ? left : '';
      says ? strip.setAttribute('aria-label', says) : strip.removeAttribute('aria-label');
    };
    const name = (nowIn, inside) => {
      section = nowIn;
      within = inside;
      for (const list of staves) {
        list.forEach((stave, i) => {
          stave.classList.toggle('is-current', i === section);
          i === section ? one('a', stave).setAttribute('aria-current', 'location') : one('a', stave).removeAttribute('aria-current');
        });
      }
      // A contents longer than the window keeps the current section in sight.
      const stave = staves[0]?.[section];
      if (rail && stave && rail.scrollHeight > rail.clientHeight) rail.scrollTo({ top: stave.offsetTop - rail.clientHeight / 3, behavior: still.matches ? 'auto' : 'smooth' });
    };
    if (scores.length && staves[0]?.length) {
      addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(follow); } }, { passive: true });
      arrival.then(() => {
        new ResizeObserver(measure).observe(prose);
        addEventListener('resize', () => { if (root.clientWidth !== wide) measure(); });
        document.fonts?.ready.then(measure);
      });
    }

    // The place in the address, which someone may have cut short on the way.
    const asked = () => { try { return decodeURIComponent(location.hash.slice(1)); } catch { return ''; } };
    // Going to a section, from the contents or by its address.
    nameAt = (id) => {
      const section = (staves[0] || []).findIndex((stave) => decodeURIComponent(one('a', stave).hash) === `#${id}`);
      const place = document.getElementById(id);
      const mark = section >= 0 ? firsts[section] : marks.findIndex((of) => place && place.compareDocumentPosition(of.element || of.nodes[0]) & Node.DOCUMENT_POSITION_FOLLOWING);
      named = mark >= 0 ? { mark, section } : null;
      return named;
    };
    const toSection = (id) => { if (nameAt(id)?.section >= 0) hold(named.mark); };
    all('.stave-name', piece).forEach((link) => link.addEventListener('click', () => { toSection(decodeURIComponent(link.hash.slice(1))); yields(); }));

    // Going to a sentence: it is brought to the eye and lit for a moment, and
    // the keyboard goes on from there.
    let litTimer;
    const bring = (index, quick, line) => {
      const { element } = marks[index];
      const place = (line && element && all('.line', element)[line]) || rangeOf(marks[index]);
      const top = place.getBoundingClientRect().top + scrollY - innerHeight * 0.32;
      scrollTo({ top, behavior: quick || still.matches ? 'instant' : 'smooth' });
      hold(index, line);
      if (!quick) yields();
    };
    goTo = (index, quick, line) => {
      const mark = marks[index];
      if (!mark) return;
      const range = rangeOf(mark);
      bring(index, quick, line);
      if (/^#s\d+$/.test(location.hash)) named = { mark: index, section: -1 };
      const block = mark.element || mark.nodes[0].parentElement.closest('p, li, blockquote, td, th, div');
      if (!block.hasAttribute('tabindex')) block.tabIndex = -1;
      block.focus({ preventScroll: true });
      if (!mark.element && CSS.highlights) {
        clearTimeout(litTimer);
        all('.is-lit', prose).forEach((other) => other.classList.remove('is-lit', 'is-fading'));
        CSS.highlights.set('sentence', new Highlight(range));
        block.classList.add('is-lit');
        litTimer = setTimeout(() => {
          block.classList.add('is-fading');
          litTimer = setTimeout(() => { CSS.highlights.delete('sentence'); block.classList.remove('is-lit', 'is-fading'); }, 900);
        }, 4000);
      }
    };
    // The place someone left, found again by its words: a piece may have been
    // edited since, and the same number would be another sentence. Without the
    // words, its section.
    const lastTime = (memory.get('fe-stops') || {})[path];
    const stoppedAt = () => {
      if (!lastTime) return -1;
      const same = (mark) => mark?.text.startsWith(lastTime.says);
      if (same(marks[lastTime.at])) return lastTime.at;
      const words = marks.findIndex(same);
      return words < 0 ? firsts[(staves[0] || []).findIndex((stave) => one('.stave-name', stave).textContent === lastTime.in)] ?? -1 : words;
    };
    const leftAt = stoppedAt();
    const stopped = leftAt < 0 ? null : { ...lastTime, at: leftAt, in: nameOf(leftAt) };
    // The line of a listing, for whoever comes back to the place they left.
    const lineOf = (index) => (stopped?.at === index ? stopped.row : 0);
    const markAsked = () => {
      const mark = Number(/^#s(\d+)$/.exec(location.hash)?.[1]);
      return stopped && mark === lastTime.at + 1 ? stopped.at + 1 : mark;
    };
    const fromAddress = (quick) => {
      const mark = markAsked();
      if (mark) goTo(mark - 1, quick, quick ? lineOf(mark - 1) : 0);
      else if (location.hash) toSection(asked());
      return Boolean(mark);
    };
    addEventListener('hashchange', () => fromAddress(false));
    // A page opened at one of its places stays there while the typefaces arrive
    // and the code is wrapped, until the reader moves.
    const settle = () => {
      const id = asked();
      const mark = markAsked();
      if (marks[mark - 1]) bring(mark - 1, true, lineOf(mark - 1));
      else { document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }); toSection(id); }
    };

    // On a reload or on the way back the browser returns to where the reader
    // was, which may be far from the place in the address.
    const back = /^(reload|back_forward)$/.test(performance.getEntriesByType('navigation')[0]?.type);
    const moved = () => root.classList.contains('has-moved');
    const sent = !back && !moved() && fromAddress(true);
    if (!back && location.hash) {
      const again = () => { if (!moved()) settle(); };
      requestAnimationFrame(again);
      loaded.then(again);
      document.fonts?.ready.then(() => requestAnimationFrame(again));
    }
    // The place someone stopped at is theirs, and not for the address they share.
    if (sent && stopped && location.hash === `#s${lastTime.at + 1}`) history.replaceState(history.state, '', path);
    // A piece barely begun or nearly done is not something to come back to.
    const keep = () => {
      if (!stayed) return;
      const kept = memory.get('fe-stops') || {};
      if (nearEnd(stayed.at)) delete kept[path];
      else kept[path] = keepable();
      memory.set('fe-stops', kept);
    };
    addEventListener('pagehide', keep);
    document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); });
    if (resume && stopped) {
      offer(resume, '', stopped);
      resume.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || !e.target.closest('a')) return;
        e.preventDefault();
        const { at: to, row: line } = stayed && !nearEnd(stayed.at) ? stayed : stopped;
        goTo(to, false, line);
      });
    }

    if (contents) {
      // It opens from the strip, wherever the strip is, and scrolls where it is
      // longer than the room below. Only where there is hardly any does the strip
      // go to the top of the window first, and back again if nothing was chosen.
      let before = null;
      contents.addEventListener('beforetoggle', (e) => {
        root.classList.toggle('is-open', e.newState === 'open');
        if (e.newState !== 'open') {
          if (before !== null) scrollTo({ top: before, behavior: 'instant' });
          before = null;
          return;
        }
        const { top, bottom } = strip.getBoundingClientRect();
        if (innerHeight - bottom < 240 && top > 0) {
          before = scrollY;
          scrollBy({ top, behavior: 'instant' });
        }
        contents.style.setProperty('--from', `${Math.max(0, strip.getBoundingClientRect().bottom)}px`);
      });
      contents.addEventListener('toggle', (e) => {
        strip?.setAttribute('aria-expanded', String(e.newState === 'open'));
        // A list longer than the window opens at the section being read.
        const now = one('.is-current', contents);
        if (e.newState === 'open' && now?.offsetTop + now?.offsetHeight > contents.clientHeight) contents.scrollTop = now.offsetTop - (contents.clientHeight - now.offsetHeight) / 2;
      });
      contents.addEventListener('click', (e) => { if (e.target.closest('a')) { before = null; contents.hidePopover?.(); } });
      // With the keyboard, what comes after the strip and the contents is what
      // stands under them, and not the start of the text. Going back from the
      // strip only closes them: what comes before it is under them.
      const isOpen = () => contents.matches(':popover-open');
      const reach = (within) => all('a[href], button, [tabindex="0"]', within).filter((stop) => stop.getClientRects().length);
      const goOn = (e) => {
        const under = strip.getBoundingClientRect().bottom;
        const next = reach(document).find((stop) => !contents.contains(stop) && stop !== strip && stop.getBoundingClientRect().top >= under);
        if (!next) return;
        e.preventDefault();
        if (isOpen()) contents.hidePopover();
        next.focus();
      };
      strip?.addEventListener('keydown', (e) => {
        if (e.key !== 'Tab') return;
        if (!e.shiftKey) { if (!isOpen()) goOn(e); return; }
        if (!isOpen()) return;
        e.preventDefault();
        contents.hidePopover();
      });
      contents.addEventListener('keydown', (e) => { if (e.key === 'Tab' && !e.shiftKey && e.target === reach(contents).at(-1)) goOn(e); });
      contents.addEventListener('focusout', (e) => { if (e.relatedTarget && !contents.contains(e.relatedTarget) && e.relatedTarget !== strip) contents.hidePopover?.(); });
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
  // On a slow line the next page is a while away. What was pressed says until
  // then that it was heard.
  const hears = (what) => {
    one('.is-going')?.classList.remove('is-going');
    what?.classList.add('is-going');
  };
  document.addEventListener('click', (e) => {
    const link = e.target instanceof Element && e.target.closest('a[href]');
    if (!link || e.defaultPrevented || link.target || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (link.origin === location.origin && link.pathname !== location.pathname) hears(link);
  });
  addEventListener('pagehide', () => hears(null));

  let picked = null;

  // What is painted of a dot, which is less than its box.
  const shape = (dot) => {
    const box = dot.getBoundingClientRect();
    const round = !/\b[cg]\b/.test(dot.className);
    const width = round ? box.width - 2 : box.width;
    return { x: box.left + box.width / 2, y: box.top + box.height / 2, width, height: round ? width : box.height };
  };
  let leaving;
  const drop = () => {
    clearTimeout(leaving);
    if (!picked) return;
    for (const dot of picked.moved) { dot.style.scale = ''; dot.style.removeProperty('--push'); }
    picked.dot.classList.remove('is-picked');
    picked = null;
    say.classList.remove('is-shown', 'is-touch', 'is-going');
    say.style.pointerEvents = 'none';
  };
  addEventListener('pagehide', () => { drop(); say.hidden = true; });
  const place = () => {
    const { dot, reach, under: below } = picked;
    const box = dot.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const width = say.offsetWidth;
    const height = say.offsetHeight;
    // It keeps to the edge the dots stand on, clear of names set beside them.
    const score = dot.closest('[data-score]');
    const edge = one('.marks', score).getBoundingClientRect().left;
    // Beside a post it stops short of the text, and elsewhere at the end of the page.
    const far = dot.closest('.rail') ? prose.getBoundingClientRect().left - 24 : score.parentElement.getBoundingClientRect().right;
    const left = Math.max(edge, Math.min(far - width, x - width / 2));
    // Where the name of the section is just above the dot, it stays in sight.
    const name = one('.stave-name', dot.closest('.stave') || say)?.getBoundingClientRect();
    const top = name && name.bottom < y && y - reach - name.top < 48 && left < name.right ? name.top - 4 : y - reach;
    const above = below ? short() > 0 : top - height > 8;
    say.style.translate = `${left}px ${above ? top - height : y + reach}px`;
    say.style.setProperty('--ox', `${x - left}px`);
    say.style.setProperty('--oy', above ? '100%' : '0%');
  };
  // How much of the words would hang out of the window, if they opened below.
  const short = () => {
    const box = picked.dot.getBoundingClientRect();
    return Math.ceil(box.top + box.height / 2 + picked.reach + say.offsetHeight + (say.classList.contains('is-long') ? 5 : 8) - innerHeight);
  };
  // As wide as its longest line, and no wider.
  const fit = () => {
    say.style.width = '';
    const words = document.createRange();
    words.selectNodeContents(say);
    const { left } = say.getBoundingClientRect();
    const scale = say.getBoundingClientRect().width / say.offsetWidth;
    const far = Math.max(...[...words.getClientRects()].map((line) => line.right));
    say.style.width = `${Math.ceil((far - left) / scale + parseFloat(getComputedStyle(say).paddingRight)) + 1}px`;
  };
  let under = false;
  let drift = 0;
  const pick = (dot, by) => {
    const touch = by === 'touch';
    clearTimeout(leaving);
    if (picked?.dot === dot) return;
    const score = dot.closest('[data-score]');
    const dots = all('.marks i', score);
    const index = dots.indexOf(dot);
    const mark = shape(dot);
    // It swells, less where the lines are close, and the others on its line make room.
    const thread = score.matches('.is-thread');
    const grow = Math.max(1 + (thread ? 3 : 6) / mark.width, Math.min(2.6, (thread ? 11 : 16) / mark.width));
    const room = mark.width * (grow - 1) / 2 + 4;
    const line = dot.closest('.marks');
    const row = all('i', line);
    const here = row.indexOf(dot);
    const lineBefore = picked?.line;
    const heard = by !== 'mouse' || (line === lineBefore && say.classList.contains('is-shown'));
    const beside = still.matches ? [] : row.map((other, i) => [other, i - here]).filter(([other, off]) => off && Math.abs(off) <= 10 && Math.abs(shape(other).y - mark.y) <= 4);
    drop();
    const moved = [dot, ...beside.map(([other]) => other)];
    dot.style.setProperty('--grown', still.matches ? 1 : grow);
    if (!still.matches) dot.style.scale = grow;
    // The start of a line stays where it is: what it would give goes to the right.
    const spread = (far) => Math.max(0, 1 - far / 10);
    const before = beside.filter(([, off]) => off < 0).length;
    const push = still.matches ? 0 : before ? room * spread(before - 1) : room - 0.25;
    if (push) dot.style.setProperty('--push', `${push}px`);
    for (const [other, off] of beside) other.style.setProperty('--push', `${Math.sign(off) * room * spread(Math.abs(off) - 1) + push * (off < 0 ? 1 : spread(off))}px`);
    dot.classList.add('is-picked');
    // Its words open on the side the pointer came from, never in its way, and
    // stay on that side while it goes along a row. By the last row there is room
    // below, and they keep clear of the rest of the score. In a list, and with
    // the keyboard, they keep clear of the title above. A finger comes from below.
    const last = shape(dots.at(-1)).y - mark.y <= 4;
    if (thread || (!touch && (last || by !== 'mouse'))) under = true;
    else if (touch) under = false;
    else if (line !== lineBefore) under = drift < -2;
    const mine = { dot, line, moved, index, by, under, reach: mark.height * grow / 2 + 13, address: score.dataset.score };
    picked = mine;
    if (by === 'keys') dot.scrollIntoView({ block: 'nearest' });
    // A mouse that only crosses the score calls up no words. One that goes along
    // a row reads on at once.
    const waited = heard ? null : new Promise((done) => { setTimeout(done, 80); });
    Promise.all([sentencesOf(mine.address), waited]).then(([marks]) => {
      if (picked !== mine || !marks || marks.length !== dots.length) return;
      say.replaceChildren(marks[index].text);
      say.classList.toggle('is-thing', Boolean(marks[index].thing));
      say.classList.toggle('is-touch', touch);
      say.classList.toggle('is-lit', Boolean(dot.closest('.end')));
      say.classList.toggle('is-beside', Boolean(dot.closest('.rail')));
      if (touch) {
        const go = document.createElement('span');
        go.className = 'say-go';
        go.textContent = 'Read from here';
        say.append(go);
      }
      say.hidden = false;
      say.classList.remove('is-long');
      fit();
      // Low in the window there may still be room below for longer lines. For
      // the keyboard the page makes room.
      if (mine.under && short() > 0) {
        if (by === 'keys') scrollBy({ top: short(), behavior: 'instant' });
        else {
          say.classList.add('is-long');
          fit();
          if (short() > 0) { say.classList.remove('is-long'); fit(); }
        }
      }
      place();
      say.classList.add('is-shown');
      say.style.pointerEvents = '';
      if (by === 'keys') aloud(marks[index].text);
    });
  };
  const follow = (e) => {
    if (!picked) return;
    const { index, address } = picked;
    const away = address !== path || !goTo;
    if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1)) {
      drop();
      const link = Object.assign(document.createElement('a'), { href: `${address}#s${index + 1}`, target: '_blank', rel: 'noopener' });
      link.dispatchEvent(new MouseEvent('click', { metaKey: e.metaKey, ctrlKey: e.ctrlKey, shiftKey: e.shiftKey }));
      return;
    }
    if (away) {
      location.href = `${address}#s${index + 1}`;
      hears(say);
      return;
    }
    drop();
    one('.contents')?.hidePopover?.();
    history.pushState(null, '', `#s${index + 1}`);
    goTo(index);
  };

  // Not every browser says on a click whether it was a finger.
  let hand = 'mouse';
  // A finger picks a dot by a tap, or once it slides along a row: one that
  // scrolls the page from there wants none.
  let down = null;
  let open = null;
  addEventListener('pointerdown', (e) => { hand = e.pointerType; down = e; open = picked?.dot; }, { passive: true });

  // In the contents that open on a phone a whole row is a link, dots and all.
  const TALKS = ':is(.is-poster, .is-passage, .is-thread, .rail .is-contents)';
  const nearest = (e) => {
    const holder = e.target instanceof Element && e.target.closest(`${TALKS} .marks`);
    if (!holder) return null;
    let best = null;
    let least = 26;
    for (const dot of all('i', holder)) {
      const { x, y, width, height } = shape(dot);
      const away = Math.hypot(Math.max(0, Math.abs(e.clientX - x) - (width - height) / 2), e.clientY - y) - height / 2;
      if (away < least) { least = away; best = dot; }
    }
    return best;
  };
  let last = { clientX: 0, clientY: 0, timeStamp: 0 };
  document.addEventListener('pointermove', (e) => {
    // Which way the hand is going, up or down, over its last few moves.
    const rested = e.timeStamp - last.timeStamp > 120;
    drift = (rested ? 0 : drift * 0.6) + Math.max(-6, Math.min(6, e.clientY - last.clientY));
    last = e;
    if (root.classList.contains('playing')) return;
    if (e.pointerType === 'touch') {
      if (!e.buttons) return;
      if (down) {
        if (Math.abs(e.clientX - down.clientX) < 8) return;
        down = null;
      }
    }
    const dot = nearest(e);
    if (dot) pick(dot, e.pointerType);
    else if (picked && e.pointerType !== 'touch') {
      // The words can be reached for and stay while the pointer is on them.
      clearTimeout(leaving);
      if (!say.contains(e.target)) leaving = setTimeout(drop, 220);
    }
  }, { passive: true });
  document.addEventListener('pointerover', (e) => {
    const score = e.target instanceof Element && e.target.closest(TALKS);
    if (score) sentencesOf(score.dataset.score);
  }, { passive: true });
  document.addEventListener('click', (e) => {
    if (e.target instanceof Element && e.target.closest('.say')) { follow(e); return; }
    const dot = nearest(e);
    // A second tap on a dot puts its words away again.
    if (!dot || (hand === 'touch' && dot === open)) { drop(); return; }
    pick(dot, hand);
    if (hand !== 'touch') follow(e);
  });
  // A finger that comes down beside the words puts them away, and that is all.
  document.addEventListener('click', (e) => {
    if (hand !== 'touch' || !say.classList.contains('is-shown') || say.contains(e.target) || nearest(e)) return;
    e.preventDefault();
    e.stopPropagation();
    drop();
  }, true);
  // The middle button opens a sentence in a tab of its own, as it does a link.
  document.addEventListener('mousedown', (e) => { if (e.button === 1 && nearest(e)) e.preventDefault(); });
  document.addEventListener('auxclick', (e) => {
    const dot = e.button === 1 && nearest(e);
    if (dot) { pick(dot, 'mouse'); follow(e); }
  });

  // With a keyboard, the arrows walk the sentences from a section's name or a
  // post's title, and Enter goes to the one being said.
  const walks = (link) => {
    const entry = link.closest('.entry, .index li, .onward li');
    const score = link.closest(TALKS) || (entry && all(TALKS, entry).find((of) => of.getClientRects().length));
    const dots = score && all('.marks i', score);
    return dots?.length ? { dots, from: dots.indexOf(one('.marks i', link.closest('.stave') || score)) } : null;
  };
  document.addEventListener('keydown', (e) => {
    const link = document.activeElement?.closest?.('.stave-name, .title-link');
    if (!link || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Enter' && picked?.by === 'keys') { e.preventDefault(); follow(); return; }
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    const walk = step && walks(link);
    if (!walk) return;
    e.preventDefault();
    const now = picked ? walk.dots.indexOf(picked.dot) : -1;
    const next = now < 0 ? walk.from : now + step;
    if (walk.dots[next]) pick(walk.dots[next], 'keys');
  });
  // A pointer lets go of a dot when the page moves; whoever walks by keyboard
  // lets go by leaving.
  document.addEventListener('focusout', () => { if (picked?.by === 'keys') drop(); });
  // And a dot left under a resting pointer lets go when the keyboard moves on.
  document.addEventListener('focusin', (e) => { if (picked && picked.by !== 'keys' && e.target.matches(':focus-visible')) drop(); });
  addEventListener('scroll', () => { if (picked?.by === 'keys') place(); else drop(); }, { passive: true });
  document.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') drop(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') drop(); });

  // On the lists, the warm dot is left where the reader stopped.
  const showStops = () => {
    const stops = memory.get('fe-stops') || {};
    all('[data-post]').forEach((entry) => {
      const stopped = stops[entry.dataset.post];
      all('.is-here, .is-aside', entry).forEach((dot) => dot.classList.remove('is-here', 'is-aside', 'is-short'));
      if (stopped) all('[data-score]', entry).forEach((score) => stand(all('.marks i', score), stopped.at, true));
      const resume = one('.resume', entry);
      if (resume) offer(resume, entry.dataset.post, stopped);
    });
  };
  if (!piece) { showStops(); addEventListener('pageshow', (e) => { if (e.persisted) showStops(); }); }

  /* ---------- Code ---------- */
  // A phone is narrower than most lines, so there they are wrapped unless the
  // reader says otherwise.
  const narrow = matchMedia('(max-width: 45.99rem)');
  let chosen = memory.get('fe-wrap');
  const wrapping = () => chosen ?? narrow.matches;
  const holdTogether = (line, length) => {
    const range = document.createRange();
    const texts = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
    let left = line.textContent.length - length;
    while (texts.nextNode() && left >= texts.currentNode.length) left -= texts.currentNode.length;
    range.setStart(texts.currentNode, left);
    range.setEnd(line, line.childNodes.length);
    const held = document.createElement('span');
    held.className = 'held-code';
    held.append(range.extractContents());
    line.append(held);
  };
  arrival.then(() => {
    const listings = all('.code').map((box, i, every) => {
      // Several listings on a page are told apart by their names.
      const called = `${box.dataset.lang}${box.dataset.lang === 'Code' ? '' : ' code'}${every.length > 1 ? `, ${i + 1} of ${every.length}` : ''}`;
      const pre = one('pre', box);
      const code = one('code', pre);
      const tools = document.createElement('div');
      tools.className = 'code-tools';
      const wrap = document.createElement('button');
      wrap.type = 'button';
      const copy = document.createElement('button');
      copy.type = 'button';
      copy.textContent = 'Copy';
      copy.setAttribute('aria-label', `Copy ${called}`);
      let copyTimer;
      copy.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(code.textContent);
          copy.textContent = 'Copied';
          aloud('Code copied');
        } catch {
          getSelection().selectAllChildren(code);
          copy.textContent = 'Selected';
          whisper(matchMedia('(pointer: coarse)').matches ? 'Selected. Hold your finger on it to copy.' : 'Selected. Press Ctrl or Cmd and C to copy.');
        }
        clearTimeout(copyTimer);
        copyTimer = setTimeout(() => { copy.textContent = 'Copy'; }, 1800);
      });
      tools.append(wrap, copy);
      box.prepend(tools);
      // A wrapped line hangs from its own indent, further in than the code it opens,
      // so that it is not read as a new one. The brace that ends it comes along with
      // the word before.
      all('.line', code).forEach((line) => {
        const brace = /\S( [{([]\n?)$/.exec(line.textContent);
        if (brace) holdTogether(line, brace[1].length);
        const [, tabs, spaces] = /^(\t*)( *)/.exec(line.textContent);
        line.style.setProperty('--tabs', tabs.length);
        line.style.setProperty('--spaces', spaces.length);
      });
      return { box, pre, wrap, called };
    });
    if (!listings.length) return;
    // Offered only where a line runs out of the window, and remembered.
    const fit = () => {
      for (const { box } of listings) { box.classList.remove('is-wrapped', 'is-over'); box.classList.add('is-set'); }
      const overs = listings.map(({ pre }) => pre.scrollWidth > pre.clientWidth + 1);
      listings.forEach(({ box, pre, wrap, called }, i) => {
        const over = overs[i];
        wrap.hidden = !over;
        wrap.textContent = wrapping() ? 'Unwrap lines' : 'Wrap lines';
        // It does it to all of them at once.
        wrap.setAttribute('aria-label', `${wrap.textContent}${listings.length > 1 ? ' in all code' : `, ${called}`}`);
        box.classList.toggle('is-wrapped', over && wrapping());
        box.classList.toggle('is-over', over && !wrapping());
        // Something to stop at with the keyboard only where it can be scrolled.
        const names = { tabindex: '0', role: 'group', 'aria-label': called };
        for (const [name, value] of Object.entries(names)) over && !wrapping() ? pre.setAttribute(name, value) : pre.removeAttribute(name);
      });
    };
    listings.forEach(({ wrap }) => wrap.addEventListener('click', () => {
      // The listings above change their height as well, and this one stays put.
      const { top } = wrap.getBoundingClientRect();
      chosen = !wrapping();
      memory.set('fe-wrap', chosen);
      fit();
      scrollBy({ top: wrap.getBoundingClientRect().top - top, behavior: 'instant' });
    }));
    let width = 0;
    new ResizeObserver(() => { if (innerWidth !== width) { width = innerWidth; fit(); } }).observe(root);
    document.fonts?.ready.then(fit);
  });

  /* ---------- Links to a section ----------
     A heading is a link to itself, and pressing it copies the address and leaves
     the reader where they are. A finger may come down on one by chance, so the
     first touch only says what the second will do. */
  let touched = null;
  all('.anchor').forEach((anchor) => anchor.setAttribute('aria-description', 'Copies a link to this section'));
  document.addEventListener('click', async (e) => {
    const anchor = e.target instanceof Element && e.target.closest('.anchor');
    if (!anchor || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    if (hand === 'touch' && e.detail && touched !== anchor) {
      touched = anchor;
      setTimeout(() => { touched = null; }, 3200);
      whisper('Tap again to copy a link to this section');
      return;
    }
    touched = null;
    history.replaceState(history.state, '', anchor.hash);
    nameAt?.(anchor.parentElement.id);
    try {
      await navigator.clipboard.writeText(anchor.href);
      whisper('Link to this section copied');
    } catch {
      whisper('The link to this section is in the address bar');
    }
  });

  /* ---------- Things to find ---------- */

  // Type "zen", by itself: everything but the writing steps back. Esc brings it
  // back, and so does the one full stop left in the corner.
  const wayOut = document.createElement('button');
  wayOut.type = 'button';
  wayOut.className = 'way-out';
  wayOut.title = 'Bring everything back (Esc)';
  wayOut.setAttribute('aria-label', 'Bring everything back');
  const zen = (on) => {
    root.classList.toggle('zen', on);
    on ? document.body.append(wayOut) : wayOut.remove();
    whisper(on ? 'Zen. Press Esc to come back.' : 'Welcome back.');
  };
  wayOut.addEventListener('click', () => zen(false));
  let typed = '';
  let typing;
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && root.classList.contains('zen')) { zen(false); return; }
    if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return;
    typed += e.key.toLowerCase();
    clearTimeout(typing);
    typing = setTimeout(() => { if (typed === 'zen') zen(!root.classList.contains('zen')); typed = ''; }, 450);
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
