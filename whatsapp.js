// Foco Redes — whatsapp. Só roda se o interruptor estiver ligado no popup da extensão.
chrome.storage.sync.get({ whatsapp: true }, (cfg) => {
  if (!cfg.whatsapp) return;
  document.documentElement.classList.add('foco-on');
  chrome.storage.onChanged.addListener((ch) => { if (ch.whatsapp) location.reload(); });
  (() => {
  const root = document.documentElement;
  root.classList.add('wpp-on');
  const started = Date.now();

  const SELECTORS = [
    '#side input[type="text"]',
    '#side input[type="search"]',
    '#side input:not([type])',
    '#side [role="searchbox"]',
    '#side [role="textbox"]',
    '#side [contenteditable]:not([contenteditable="false"])'
  ].join(',');

  const getBox = () => document.querySelector(SELECTORS);

  const hasQuery = () => {
    const b = getBox();
    if (!b) return false;
    const v = (typeof b.value === 'string' ? b.value : (b.innerText || b.textContent || ''));
    return v.replace(/[​\s]/g, '').length > 0;
  };

  function ensureHint() {
    const side = document.querySelector('#side');
    if (!side || side.querySelector('.wpp-hint')) return;
    const h = document.createElement('div');
    h.className = 'wpp-hint';
    h.textContent = 'Pesquise o nome de uma conversa pra ela aparecer aqui.';
    side.appendChild(h);
  }


  // Esconde Status, Canais, Comunidades, Grupos e Meta AI
  const HIDE_LABELS = new Set([
    'status', 'canais', 'canal', 'comunidades', 'comunidade', 'grupos',
    'channels', 'communities', 'groups', 'meta ai'
  ]);
  const norm = (t) => (t || '').replace(/[\u200b\s]+/g, ' ').trim().toLowerCase();

  function hideExtras() {
    const app = document.querySelector('#app');
    if (!app) return;
    const cands = app.querySelectorAll('button, [role="button"], [role="tab"], [role="tablist"] > *, a, li, [aria-label]');
    for (const el of cands) {
      if (el.hasAttribute('data-wpp-hide')) continue;
      if (el.closest('#pane-side, #main, [role="dialog"], dialog, [aria-modal="true"], .wpp-hint')) continue;
      const label = norm(el.getAttribute('aria-label')) || (el.innerText && el.innerText.length < 40 ? norm(el.innerText) : '');
      if (!label) continue;
      const base = label.replace(/\s+\d+$/, ''); // "grupos 1" -> "grupos"
      if (!HIDE_LABELS.has(base) && !/\bmeta ai\b/.test(label)) continue;
      const li = el.closest('li');
      (li && !li.querySelector('#pane-side') ? li : el).setAttribute('data-wpp-hide', '1');
    }
  }

  function apply() {
    hideExtras();
    ensureHint();
    const box = getBox();
    // Plano B: só libera a lista se, depois de 15s, não achar nenhuma caixa de busca
    root.classList.toggle('wpp-off', !box && Date.now() - started > 15000);
    root.classList.toggle('wpp-searching', hasQuery());
  }

  document.addEventListener('input', apply, true);
  document.addEventListener('keyup', apply, true);
  document.addEventListener('click', () => setTimeout(apply, 50), true);
  setInterval(apply, 300);
})();
});
