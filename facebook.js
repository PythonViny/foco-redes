// Foco Redes — facebook. Só roda se o interruptor estiver ligado no popup da extensão.
chrome.storage.sync.get({ facebook: true }, (cfg) => {
  if (!cfg.facebook) return;
  document.documentElement.classList.add('foco-on');
  chrome.storage.onChanged.addListener((ch) => { if (ch.facebook) location.reload(); });
  (() => {
  const root = document.documentElement;
  const isHome = () => /^\/(home\.php)?\/?$/.test(location.pathname);
  const BLOCKED = /^\/(watch|reel|reels|gaming|stories)(\/|$)/;
  const ADS_URL = 'https://adsmanager.facebook.com/adsmanager/manage/campaigns';

  function ensurePanel() {
    if (!document.body || document.querySelector('.foco-panel')) return;
    const p = document.createElement('div');
    p.className = 'foco-panel';
    p.innerHTML =
      '<h2>Foco</h2>' +
      '<a href="/marketplace/">Marketplace</a>' +
      '<a href="' + ADS_URL + '">Gerenciador de Anúncios</a>';
    document.body.appendChild(p);
  }

  function removePanel() {
    document.querySelectorAll('.foco-panel').forEach((e) => e.remove());
  }

  function apply() {
    if (BLOCKED.test(location.pathname)) { location.replace('/marketplace/'); return; }
    if (isHome()) {
      root.classList.add('foco-home');
      ensurePanel();
    } else {
      root.classList.remove('foco-home');
      removePanel();
    }
  }

  // Facebook é SPA: confere a URL a cada meio segundo e quando o DOM muda
  let last = '';
  setInterval(() => {
    if (location.href !== last) { last = location.href; apply(); }
  }, 400);
  if (isHome()) root.classList.add('foco-home');
  document.addEventListener('DOMContentLoaded', apply);
  new MutationObserver(() => { if (isHome()) ensurePanel(); })
    .observe(root, { childList: true, subtree: false });
})();
});
