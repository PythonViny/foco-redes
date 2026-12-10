// Foco Redes — linkedin. Só roda se o interruptor estiver ligado no popup da extensão.
chrome.storage.sync.get({ linkedin: true }, (cfg) => {
  if (!cfg.linkedin) return;
  document.documentElement.classList.add('foco-on');
  chrome.storage.onChanged.addListener((ch) => { if (ch.linkedin) location.reload(); });
  (() => {
  const root = document.documentElement;
  const isFeed = () => /^\/feed\/?$/.test(location.pathname);

  // Botão nativo de criar publicação (pt-BR e inglês)
  const COMPOSER_RE = /(come[çc]ar (uma |um )?(publica|post)|criar (uma )?publica|start a post)/i;

  // Fora do <main>: nunca esconder barra do topo, modais, mensagens, avisos
  const KEEP_OUT = [
    'header', '[role="banner"]', '#global-nav',
    '[role="dialog"]', 'dialog', '[aria-modal="true"]',
    '.artdeco-modal-overlay', '#artdeco-modal-outlet',
    '.msg-overlay-container', '.artdeco-toasts', '[data-lkf-fallback]'
  ].join(',');

  const skip = (el) => el.tagName === 'SCRIPT' || el.tagName === 'STYLE';
  // Dentro do <main>: esconde sempre (os posts têm <header> e <dialog> dentro, não podem escapar)
  const hideIn = (el) => { if (!skip(el)) el.setAttribute('data-lkf-hide', '1'); };
  // Fora do <main>: respeita a lista de exceções
  const hideOut = (el) => {
    if (skip(el)) return;
    if (el.matches(KEEP_OUT) || el.querySelector(KEEP_OUT)) return;
    el.setAttribute('data-lkf-hide', '1');
  };

  const getMain = () => document.querySelector('main, [role="main"]');

  function findComposer(main) {
    const cands = main.querySelectorAll('button, [role="button"], a');
    for (const el of cands) {
      const txt = (el.innerText || el.getAttribute('aria-label') || '').trim();
      if (txt && txt.length < 40 && COMPOSER_RE.test(txt)) return el;
    }
    return null;
  }

  function cleanup() {
    root.classList.remove('lkf-on', 'lkf-ready');
    document.querySelectorAll('[data-lkf-hide]').forEach((e) => e.removeAttribute('data-lkf-hide'));
    document.querySelectorAll('[data-lkf-fallback]').forEach((e) => e.remove());
  }

  function apply() {
    if (!isFeed()) { cleanup(); return; }
    root.classList.add('lkf-on');

    const main = getMain();
    if (!main) return;

    const btn = findComposer(main);
    if (!btn) return;

    // 1) Dentro do main: esconde tudo que não é o caminho até o botão
    let node = btn;
    while (node.parentElement && node !== main) {
      for (const sib of node.parentElement.children) if (sib !== node) hideIn(sib);
      node = node.parentElement;
    }

    // 2) Fora do main: esconde coluna esquerda, coluna direita (notícias, jogos, anúncios)
    let n = main;
    while (n.parentElement && n.parentElement !== document.body) {
      for (const sib of n.parentElement.children) if (sib !== n) hideOut(sib);
      n = n.parentElement;
    }

    root.classList.add('lkf-ready');
  }

  // Plano B: se o LinkedIn mudar o botão e o script não achar, esconde tudo e põe um botão próprio
  function fallback() {
    if (!isFeed() || root.classList.contains('lkf-ready')) return;
    const main = getMain();
    if (!main) return;
    for (const child of main.children) hideIn(child);
    if (!document.querySelector('[data-lkf-fallback]')) {
      const a = document.createElement('a');
      a.href = '/feed/?shareActive=true';
      a.textContent = 'Criar publicação';
      a.className = 'lkf-fallback-btn';
      a.setAttribute('data-lkf-fallback', '1');
      main.prepend(a);
    }
    root.classList.add('lkf-ready');
  }

  let timer = null;
  const schedule = () => {
    if (timer) return;
    timer = setTimeout(() => { timer = null; apply(); }, 120);
  };

  if (isFeed()) root.classList.add('lkf-on');

  const start = () => {
    apply();
    new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
    window.addEventListener('popstate', schedule);
    setTimeout(fallback, 5000);
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
});
