// Runs in the head, before anything is drawn.
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  try {
    const chosen = localStorage.getItem('fe-theme');
    if (chosen === 'light' || chosen === 'dark') root.dataset.theme = chosen;
  } catch { /* storage is off: the system's theme is used */ }
  // A page reached through a transition is already moving; it does not start again.
  addEventListener('pagereveal', (e) => { if (e.viewTransition) root.classList.add('arrived'); });
})();
