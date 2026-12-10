const DEFAULTS = { linkedin: true, instagram: true, facebook: true, whatsapp: true };
const boxes = document.querySelectorAll('input[data-key]');

chrome.storage.sync.get(DEFAULTS, (cfg) => {
  boxes.forEach((b) => { b.checked = cfg[b.dataset.key]; });
});

boxes.forEach((b) => {
  b.addEventListener('change', () => {
    chrome.storage.sync.set({ [b.dataset.key]: b.checked });
  });
});
