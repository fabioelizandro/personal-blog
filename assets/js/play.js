// The game of the loose full stop. Fetched by site.js when a hand first comes
// near the monogram, and never when reduced motion is asked for.
(() => {
  const root = document.documentElement;
  const whisper = (text) => dispatchEvent(new CustomEvent('fe:whisper', { detail: text }));

  // The full stop is loose. Come near and it bobs; pick it up and throw it.
  // While it is out the pointer carries a bar, the whole window is the field,
  // and every kick off the bar is counted where the stop used to sit. The
  // bottom of the window is the only way to miss: when the stop lands there
  // the match is over and it flies home, ready to be picked up again. Steer
  // it back into its place in the monogram and the run is banked. A click,
  // Escape or scrolling ends it too.
  //
  // With a mouse or trackpad the loose stop is the monogram's in the header. On
  // a touch screen it is the monogram's at the foot of the page, within reach
  // of a thumb: flick it to send it up, and tap it to keep it there. In both
  // the monogram stays a link home, for only a drag picks the stop up.
  const fine = matchMedia('(pointer: fine)').matches;
  const stop = document.querySelector(fine ? '.brand .mark-dot' : '.end .mark-dot');
  if (stop) {
    const brand = stop.closest('.brand, .end-mark');
    const SIZE = 7;
    const GRAVITY = 1050;
    const WALL = 0.62;
    // Off the bar the stop always leaves at the same speed, a little more if
    // the bar is on its way up. That regular bounce is what makes it playable.
    const KICK = 700;
    const KICK_LIFT = 180;
    // It never leaves straight up. Where it lands on the bar sets which way it
    // goes and how fast, and even a dead-centre hit drifts sideways.
    const DRIFT = 300;
    const DRIFT_LEAST = 110;
    // Half the bar's width. It starts wide and loses a little with every
    // kick, and the pace quickens too, so a run gets harder the longer it lasts.
    const BAR_WIDE = 56;
    const BAR_NARROW = 13;
    const BAR_SHRINK = 0.94;
    const BAR_THICK = 5;
    const QUICKEN = 0.012;
    const QUICKEST = 1.45;
    const count = brand.querySelector('.mark-count');
    const mouse = { x: -99, y: -99, vx: 0, vy: 0, at: 0, out: false };
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    // A violet that shows on every ground the stop can cross, in either theme.
    const tone = getComputedStyle(document.documentElement).getPropertyValue('--loose').trim() || '#8B74DC';
    let layer = null;
    let paint = null;
    let ball = null;
    let tick = 0;
    let before = 0;
    let streak = 0;
    let bar = BAR_WIDE;
    let barWas = 0;
    let pace = 1;
    let lastKick = 0;
    let ring = null;
    let swallowClick = false;
    let swallowTimer = 0;
    let best = 0;
    try { best = Number(localStorage.getItem('fe-best')) || 0; } catch { best = 0; }

    const home = () => {
      const box = stop.getBoundingClientRect();
      return { x: box.left + box.width / 2, y: box.top + box.height / 2, r: box.width / 2 };
    };
    const reach = (x, y, r) => Math.hypot(mouse.x - x, mouse.y - y) < r;
    // The count is set in the monogram itself, where the full stop was.
    const show = (text, lift) => {
      if (!count) return;
      count.textContent = text;
      if (lift && count.animate) count.animate([{ transform: 'translateY(-3px)' }, { transform: 'translateY(0)' }], { duration: 220, easing: 'ease-out' });
    };
    const swallow = () => { clearTimeout(swallowTimer); swallowClick = true; };

    const fitLayer = () => {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      layer.width = Math.round(innerWidth * ratio);
      layer.height = Math.round(innerHeight * ratio);
      paint.setTransform(ratio, 0, 0, ratio, 0, 0);
      paint.lineCap = 'round';
    };

    // A run is over. Only a good one, or a new best, is worth a note.
    const endRun = (banked) => {
      const run = streak;
      streak = 0;
      pace = 1;
      show('0');
      if (!run) return;
      const record = run > best;
      if (record) {
        best = run;
        try { localStorage.setItem('fe-best', String(best)); } catch { /* private mode */ }
      }
      if (banked) whisper(run + ', and home.' + (record ? ' A new best.' : ''));
      else if ((record && run >= 3) || run >= 5) whisper(run + ' in a row.' + (record ? ' A new best.' : ' Best ' + best + '.'));
    };

    const settle = () => {
      cancelAnimationFrame(tick);
      tick = 0;
      ball = null;
      ring = null;
      show('');
      brand.classList.remove('is-loose');
      root.classList.remove('grabbing', 'playing');
      if (paint) paint.clearRect(0, 0, innerWidth, innerHeight);
    };
    const goHome = (now) => {
      if (!ball || ball.going || ball.held) return;
      endRun(false);
      show('');
      ball.going = { x: ball.x, y: ball.y, r: ball.r, at: now, ms: 460 };
    };

    const kick = (now, dx, lift, carry) => {
      const edge = clamp(dx / bar, -1, 1);
      // Never so hard that the top of the bounce leaves the window.
      ball.vy = -Math.min(KICK + KICK_LIFT * lift, Math.sqrt(2 * GRAVITY * Math.max(40, ball.y - 14))) * pace;
      // Off to one side, always: towards the end of the bar it landed nearer,
      // or, dead centre, the way it was already going.
      const side = Math.abs(edge) > 0.05 ? Math.sign(edge) : (Math.sign(ball.vx) || (Math.random() < 0.5 ? -1 : 1));
      ball.vx = side * Math.max(DRIFT_LEAST, Math.abs(edge) * DRIFT) * pace + carry;
      if (Math.abs(ball.vx) < DRIFT_LEAST * 0.75) ball.vx = side * DRIFT_LEAST * 0.75;
      if (now - lastKick < 140) return;
      // A bar that has not moved since the last kick keeps the ball up but does not score.
      if (!fine || mouse.at > Math.max(lastKick, ball.freeAt)) {
        streak += 1;
        pace = Math.min(QUICKEST, 1 + streak * QUICKEN);
        show(String(streak), true);
      }
      lastKick = now;
      ring = { x: ball.x, y: ball.y + ball.r, at: now };
    };

    const step = (now) => {
      const dt = Math.min(0.024, before ? (now - before) / 1000 : 0.016);
      before = now;
      const moving = now - mouse.at < 70;
      if (root.classList.contains('zen')) { endRun(false); settle(); return; }
      if (ball.going) {
        const from = ball.going;
        const to = home();
        const p = Math.min(1, (now - from.at) / from.ms);
        const e = 1 - (1 - p) ** 3;
        const a = 1 - e;
        const mx = (from.x + to.x) / 2;
        const my = Math.min(from.y, to.y) - 80;
        ball.x = a * a * from.x + 2 * a * e * mx + e * e * to.x;
        ball.y = a * a * from.y + 2 * a * e * my + e * e * to.y;
        ball.r = from.r + (to.r - from.r) * e;
        if (p >= 1) { settle(); return; }
      } else if (ball.held) {
        // In the hand: it follows the pointer and takes its speed.
        ball.r += (SIZE - ball.r) * 0.2;
        ball.x += (mouse.x - ball.x) * 0.45;
        ball.y += (mouse.y - ball.y) * 0.45;
        ball.vx = moving ? mouse.vx : 0;
        ball.vy = moving ? mouse.vy : 0;
      } else if (ball.down) {
        // Missed: it lies where it landed for a beat, then flies home.
        if (now >= ball.down) goHome(now);
      } else {
        ball.r += (SIZE - ball.r) * 0.16;
        // A quicker pace is the same bounce played faster: more gravity, same height.
        ball.vy += GRAVITY * pace * pace * dt;
        for (let i = 0; i < 3 && !ball.down; i++) {
          ball.x += (ball.vx * dt) / 3;
          ball.y += (ball.vy * dt) / 3;
          if (ball.x < ball.r) { ball.x = ball.r; ball.vx = Math.abs(ball.vx) * WALL; }
          if (ball.x > innerWidth - ball.r) { ball.x = innerWidth - ball.r; ball.vx = -Math.abs(ball.vx) * WALL; }
          if (ball.y < ball.r) { ball.y = ball.r; ball.vy = Math.abs(ball.vy) * 0.4; }
          // The bar. It leaves a freshly thrown ball alone for a moment, and
          // its kicking edge is a little wider than it is drawn.
          if (fine && now - ball.freeAt > 250) {
            const dx = ball.x - mouse.x;
            const barVy = moving ? mouse.vy : 0;
            const within = Math.abs(dx) < bar + 7;
            const touching = ball.y + ball.r >= mouse.y - BAR_THICK && ball.y <= mouse.y + 4;
            const swept = barWas - BAR_THICK > ball.y && mouse.y <= ball.y;
            if (within && ball.vy - barVy > 0 && (touching || swept)) {
              ball.y = mouse.y - BAR_THICK - ball.r;
              kick(now, dx, clamp(-barVy / 900, 0, 1), clamp(moving ? mouse.vx : 0, -400, 400) * 0.1);
            }
          }
          if (ball.y > innerHeight - ball.r) {
            ball.y = innerHeight - ball.r;
            ball.vx = 0;
            ball.vy = 0;
            ball.down = now + 350;
            endRun(false);
          }
        }
        barWas = mouse.y;
        if (fine && !ball.down) {
          // Steered back into its own place in the monogram, the run is banked.
          const at = home();
          if (streak > 0 && now - ball.freeAt > 900 && Math.hypot(ball.x - at.x, ball.y - at.y) < 15) {
            endRun(true);
            settle();
            return;
          }
          if (now - mouse.at > 4000) goHome(now);
        }
      }

      paint.clearRect(0, 0, innerWidth, innerHeight);
      // The stop, flattened for an instant by a kick.
      const squash = ball.going || ball.held ? 0 : Math.max(0, 1 - (now - lastKick) / 120) * 0.3;
      paint.fillStyle = tone;
      paint.beginPath();
      paint.ellipse(ball.x, ball.y, ball.r * (1 + squash), ball.r * (1 - squash), 0, 0, Math.PI * 2);
      paint.fill();
      if (ring) {
        const age = (now - ring.at) / 220;
        if (age >= 1) ring = null;
        else {
          paint.globalAlpha = 0.3 * (1 - age);
          paint.strokeStyle = tone;
          paint.lineWidth = 1.5;
          paint.beginPath();
          paint.arc(ring.x, ring.y, 7 + 11 * age, 0, Math.PI * 2);
          paint.stroke();
          paint.globalAlpha = 1;
        }
      }
      // The bar under the pointer, in the stop's own lavender. It eases to its
      // new width after each kick and dips for a moment when it kicks.
      const wide = Math.max(BAR_NARROW, BAR_WIDE * Math.pow(BAR_SHRINK, streak));
      bar += (wide - bar) * 0.18;
      if (fine && !ball.held && !mouse.out) {
        const give = Math.max(0, 1 - (now - lastKick) / 160);
        // It goes as the stop flies home.
        const half = bar * (ball.going ? Math.max(0, 1 - (now - ball.going.at) / ball.going.ms) : 1);
        const thick = Math.min(BAR_THICK, half);
        paint.strokeStyle = tone;
        paint.lineWidth = thick * 2;
        paint.beginPath();
        paint.moveTo(mouse.x - half + thick, mouse.y + give * give * 5);
        paint.lineTo(mouse.x + half - thick, mouse.y + give * give * 5);
        paint.stroke();
      }
      tick = requestAnimationFrame(step);
    };

    const pickUp = () => {
      if (!layer) {
        layer = document.createElement('canvas');
        layer.className = 'play';
        layer.setAttribute('aria-hidden', 'true');
        document.body.append(layer);
        paint = layer.getContext('2d');
        const hint = document.createElement('p');
        hint.className = 'play-hint';
        hint.setAttribute('aria-hidden', 'true');
        hint.textContent = fine ? 'Click or Esc to stop' : 'Scroll to stop';
        document.body.append(hint);
      }
      fitLayer();
      const from = home();
      ball = { x: from.x, y: from.y, r: from.r, vx: 0, vy: 0, held: true, down: 0, going: null, freeAt: 0 };
      streak = 0;
      pace = 1;
      bar = BAR_WIDE;
      barWas = mouse.y;
      show('0');
      brand.classList.add('is-loose');
      brand.classList.remove('is-near');
      root.classList.add('grabbing', 'playing');
      root.classList.remove('can-grab');
      before = 0;
      tick = requestAnimationFrame(step);
    };

    const letGo = () => {
      if (!ball || !ball.held) return;
      ball.held = false;
      ball.freeAt = performance.now();
      // However it is let go, it leaves the hand upwards, so there is always
      // time to get the bar under it for a first bounce.
      ball.vx = clamp(ball.vx, -520, 520);
      ball.vy = Math.min(clamp(ball.vy, -1000, 1000), -560);
      root.classList.remove('grabbing');
    };

    // Ending the game from wherever it is.
    const quit = () => {
      if (!ball) return;
      letGo();
      goHome(performance.now());
    };
    // A press on the stop that has not yet turned into a drag.
    let pending = null;

    // Near the monogram the full stop bobs; left alone, it settles from where it is.
    const near = (on) => {
      if (on === brand.classList.contains('is-near')) return;
      const { translate } = getComputedStyle(stop);
      brand.classList.toggle('is-near', on);
      if (!on && translate !== 'none') stop.animate({ translate: [translate, '0 0'] }, { duration: 200, easing: 'ease-out' });
    };

    if (fine) {
      addEventListener('pointermove', (e) => {
        const now = performance.now();
        const dt = Math.max(1, now - mouse.at) / 1000;
        if (now - mouse.at < 120) {
          mouse.vx = mouse.vx * 0.5 + ((e.clientX - mouse.x) / dt) * 0.5;
          mouse.vy = mouse.vy * 0.5 + ((e.clientY - mouse.y) / dt) * 0.5;
        } else {
          mouse.vx = 0;
          mouse.vy = 0;
        }
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.at = now;
        mouse.out = false;
        if (ball || root.classList.contains('zen')) return;
        if (pending) {
          // Only a drag picks the stop up. A click stays a click on the home link,
          // also from a hand that does not keep still.
          if (Math.hypot(e.clientX - pending.x, e.clientY - pending.y) > 12) {
            pending = null;
            swallow();
            pickUp();
          }
          return;
        }
        // The invitation: near the monogram the full stop bobs a couple of times.
        const at = home();
        near(reach(at.x, at.y, 56));
        root.classList.toggle('can-grab', reach(at.x, at.y, at.r + 9));
      }, { passive: true });

      addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || e.ctrlKey || root.classList.contains('zen')) return;
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        if (ball) {
          // Any press while the stop is out ends the game, and goes no further:
          // the cursor is hidden, so nothing under it should be activated.
          if (!ball.held) {
            e.preventDefault();
            swallow();
            quit();
          }
          return;
        }
        const at = home();
        if (reach(at.x, at.y, at.r + 9)) pending = { x: e.clientX, y: e.clientY };
      });
      const release = () => { pending = null; letGo(); };
      addEventListener('pointerup', release);
      addEventListener('pointercancel', release);
      addEventListener('contextmenu', () => { pending = null; quit(); });
      // Dragging the stop must not start dragging the link it sits in.
      brand.addEventListener('dragstart', (e) => e.preventDefault());
      // When the pointer leaves the window the bar goes with it.
      document.documentElement.addEventListener('pointerleave', () => {
        mouse.out = true;
        pending = null;
        near(false);
        root.classList.remove('can-grab');
        letGo();
      });
    } else {
      // Touch. A flick on the stop sends it up, towards wherever the finger
      // was going; once it is up, each touch on it keeps it there. A finger
      // that pulls down wants the page above, and gets it.
      const grip = brand.querySelector('.grip');
      const down = (from, y, x) => y - from.y > Math.abs(x - from.x);
      let thrown = false;
      grip?.addEventListener('touchmove', (e) => {
        const [touch] = e.touches;
        if (thrown || (pending && !down(pending, touch.clientY, touch.clientX))) e.preventDefault();
      }, { passive: false });
      grip?.addEventListener('pointerdown', (e) => {
        thrown = false;
        if (!ball && !root.classList.contains('zen')) pending = { x: e.clientX, y: e.clientY };
      });
      grip?.addEventListener('pointermove', (e) => {
        if (!pending || Math.hypot(e.clientX - pending.x, e.clientY - pending.y) < 12) return;
        const aside = e.clientX - pending.x;
        const away = down(pending, e.clientY, e.clientX);
        pending = null;
        if (away) return;
        thrown = true;
        swallow();
        pickUp();
        ball.held = false;
        ball.freeAt = performance.now();
        ball.vx = clamp(aside * 14, -260, 260);
        ball.vy = -780;
        root.classList.remove('grabbing');
      });
      brand.addEventListener('dragstart', (e) => e.preventDefault());
      addEventListener('pointerdown', (e) => {
        if (!ball || root.classList.contains('zen')) return;
        const now = performance.now();
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.at = now;
        if (!reach(ball.x, ball.y, 52)) return;
        // A touch on the stop never reaches a link underneath, whatever the stop is doing.
        swallow();
        if (ball.going || ball.down) return;
        const dx = clamp((ball.x - e.clientX) * 9, -360, 360);
        kick(now, 0, 0, 0);
        ball.vx = dx;
      });
    }

    // A press that kicks the full stop or ends the game must not also activate
    // whatever lies under it. The click that follows is swallowed; if the
    // browser sends none, the flag clears itself shortly after the press ends.
    const unswallow = () => {
      clearTimeout(swallowTimer);
      swallowTimer = setTimeout(() => { swallowClick = false; }, 400);
    };
    const forget = () => {
      clearTimeout(swallowTimer);
      swallowClick = false;
      pending = null;
    };
    addEventListener('pointerup', unswallow);
    addEventListener('pointercancel', unswallow);
    addEventListener('click', (e) => {
      if (!swallowClick) return;
      swallowClick = false;
      e.preventDefault();
      e.stopPropagation();
    }, true);
    addEventListener('scroll', () => goHome(performance.now()), { passive: true });
    addEventListener('resize', () => { if (ball) fitLayer(); });
    addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !ball) return;
      quit();
      // The press that picked the stop up also focused the link it sits in, and
      // a key would make that show.
      if (brand.contains(document.activeElement)) document.activeElement.blur();
    });
    // If the page is put away mid-game, the game is over and nothing is left armed.
    addEventListener('blur', () => { forget(); quit(); });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) return;
      forget();
      if (ball) { endRun(false); settle(); }
    });
  }
})();
