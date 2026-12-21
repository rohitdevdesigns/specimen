/* Home page: the creature builder, and live demos rendered from the exact code shown beside them. */
(() => {
  const form = document.getElementById('builder');
  const live = document.getElementById('builder-creature');
  const stage = document.getElementById('builder-stage');
  const code = document.getElementById('builder-code');
  const custom = document.getElementById('custom-color');

  function update() {
    const v = new FormData(form);
    const attrs = { name: v.get('name') };
    if (v.get('theme') === 'light') attrs.theme = 'light';
    if (v.get('color') === 'custom') attrs.color = custom.value;
    else if (v.get('color')) attrs.color = v.get('color');
    if (v.get('speed') !== '1') attrs.speed = v.get('speed');
    if (!v.get('follow')) attrs.follow = 'off';
    // only touch what changed, so the animation carries on smoothly
    for (const key of ['name', 'theme', 'color', 'speed', 'follow']) {
      if (attrs[key] == null) live.removeAttribute(key);
      else if (live.getAttribute(key) !== attrs[key]) live.setAttribute(key, attrs[key]);
    }
    stage.classList.toggle('is-light', attrs.theme === 'light');
    document.getElementById('speed-value').textContent = v.get('speed') === '0' ? 'Still' : `${v.get('speed')}×`;
    code.textContent = window.embedCode(attrs);
  }
  form.addEventListener('input', update);
  form.addEventListener('change', (e) => { if (e.target.name === 'name' && window.siteSound) window.siteSound.ping(); });
  form.addEventListener('submit', (e) => e.preventDefault());
  custom.addEventListener('input', () => { form.querySelector('[name=color][value=custom]').checked = true; update(); });
  update();

  // Shadow roots keep this site's styles out, so each demo looks like it would elsewhere
  document.querySelectorAll('[data-demo]').forEach((box) => {
    box.attachShadow({ mode: 'open' }).innerHTML = document.getElementById(box.dataset.demo).textContent;
  });
})();
