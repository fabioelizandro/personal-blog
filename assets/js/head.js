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
  const away = (element) => {
    const box = element.getBoundingClientRect();
    return box.bottom <= 0 || box.top >= innerHeight;
  };
  const leaveBehind = () => {
    left = [...document.querySelectorAll('[style*="view-transition-name"]')].filter(away);
    left.forEach((element) => { element.dataset.name = element.style.viewTransitionName; element.style.viewTransitionName = 'none'; });
    const header = document.querySelector('.site-header');
    root.classList.toggle('no-header', Boolean(header) && away(header));
  };
  const takeBack = () => {
    left.forEach((element) => { element.style.viewTransitionName = element.dataset.name; });
    left = [];
    root.classList.remove('no-header');
  };
  addEventListener('pageswap', (e) => { if (e.viewTransition) leaveBehind(); });
  addEventListener('pageshow', (e) => { if (e.persisted) takeBack(); });
  addEventListener('pagereveal', (e) => {
    if (!e.viewTransition) return;
    // A page reached this way is already moving; it does not start again.
    root.classList.add('arrived');
    takeBack();
    leaveBehind();
    moving(e.viewTransition);
    e.viewTransition.finished.finally(takeBack);
  });

  // The browser holds the page still while it travels and drops every press.
  // Whoever presses then is ahead of the motion, so the motion is what ends.
  let now = null;
  const moving = (transition) => {
    now = transition;
    transition.finished.finally(() => { if (now === transition) now = null; });
  };
  addEventListener('click', (e) => {
    if (!now || e.target !== root) return;
    now.skipTransition();
    now = null;
    requestAnimationFrame(() => document.elementFromPoint(e.clientX, e.clientY)?.dispatchEvent(new MouseEvent('click', e)));
  }, true);
  document.addEventListener('fe:moving', (e) => moving(e.detail));
})();
