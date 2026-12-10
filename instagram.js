// Foco Redes — instagram. Só roda se o interruptor estiver ligado no popup da extensão.
chrome.storage.sync.get({ instagram: true }, (cfg) => {
  if (!cfg.instagram) return;
  document.documentElement.classList.add('foco-on');
  chrome.storage.onChanged.addListener((ch) => { if (ch.instagram) location.reload(); });
  (() => {
  const root = document.documentElement;
  const isHome = () => location.pathname === '/' || location.pathname === '';
  const BLOCKED = /^\/(explore|reels)(\/|$)/;

  const clickable = (el) =>
    el && (el.closest('a, button, [role="link"], [role="button"], div[tabindex]') || el);

  function findCreate() {
    const labels = ['Novo post', 'Nova publicação', 'New post', 'Criar', 'Create'];
    for (const l of labels) {
      const svg = document.querySelector('svg[aria-label="' + l + '"]');
      if (svg) return clickable(svg);
    }
    return null;
  }

  function findProfile() {
    const links = document.querySelectorAll('a[href]');
    for (const a of links) {
      const t = (a.innerText || '').trim();
      if (t === 'Perfil' || t === 'Profile') return a.getAttribute('href');
    }
    for (const a of links) {
      const img = a.querySelector('img[alt]');
      const href = a.getAttribute('href') || '';
      if (img && /perfil|profile picture/i.test(img.alt) && /^\/[^/]+\/$/.test(href)) return href;
    }
    return null;
  }

  function ensurePanel() {
    if (!document.body || document.querySelector('.foco-panel')) return;
    const p = document.createElement('div');
    p.className = 'foco-panel';
    p.innerHTML =
      '<h2>Foco</h2>' +
      '<button type="button" id="foco-create">Criar publicação</button>' +
      '<a href="#" id="foco-profile" class="foco-sec">Meu perfil</a>';
    document.body.appendChild(p);

    p.querySelector('#foco-create').addEventListener('click', () => {
      const c = findCreate();
      if (c) c.click();
    });
    p.querySelector('#foco-profile').addEventListener('click', (e) => {
      e.preventDefault();
      const href = findProfile();
      if (href) location.assign(href);
    });
  }

  function removePanel() {
    document.querySelectorAll('.foco-panel').forEach((e) => e.remove());
  }

  function apply() {
    if (BLOCKED.test(location.pathname)) { location.replace('/'); return; }
    if (isHome()) {
      root.classList.add('foco-home');
      ensurePanel();
    } else {
      root.classList.remove('foco-home');
      removePanel();
    }
  }

  let last = '';
  setInterval(() => {
    if (location.href !== last) { last = location.href; apply(); }
  }, 400);
  if (isHome()) root.classList.add('foco-home');
  document.addEventListener('DOMContentLoaded', apply);
})();
});
