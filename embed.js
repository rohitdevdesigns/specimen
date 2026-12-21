/*
 * Shared by the home page and the specimen tree:
 *   window.embedCode(attrs)  the snippet visitors paste
 *   [data-copy="id"]         button that copies the text of the element with that id
 */
(() => {
  const SRC = 'https://cdn.jsdelivr.net/gh/rohitdevdesigns/the-super-website@1/sea-creatures.js';
  const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;');

  window.embedCode = (attrs) => {
    const list = Object.entries(attrs).map(([k, v]) => ` ${k}="${esc(v)}"`).join('');
    return `<script src="${SRC}" async></script>\n\n<sea-creature${list}></sea-creature>`;
  };

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch { /* fall through */ }
    const area = document.createElement('textarea');
    area.value = text;
    area.style.cssText = 'position:fixed;top:0;opacity:0';
    document.body.append(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { /* not allowed */ }
    area.remove();
    return ok;
  }

  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-copy]');
    if (!btn) return;
    const source = document.getElementById(btn.dataset.copy);
    btn.dataset.label ??= btn.textContent;
    const ok = await copy(source.textContent.trim());
    if (!ok) getSelection().selectAllChildren(source);
    btn.textContent = ok ? 'Copied' : 'Press Ctrl or ⌘ + C';
    btn.classList.toggle('is-done', ok);
    clearTimeout(btn._reset);
    btn._reset = setTimeout(() => { btn.textContent = btn.dataset.label; btn.classList.remove('is-done'); }, 2000);
  });
})();
