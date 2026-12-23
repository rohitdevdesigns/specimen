/* Home page: the creature builder, and live demos rendered from the exact code shown beside them. */
(() => {
  const form = document.getElementById('builder');
  const live = document.getElementById('builder-creature');
  const stage = document.getElementById('builder-stage');
  const code = document.getElementById('builder-code');
  const custom = document.getElementById('custom-color');

  const partList = document.getElementById('part-list');
  const partBox = document.getElementById('part-box');
  let listed = '';

  // one checkbox per body part of the chosen creature
  function listParts(name) {
    if (name === listed) return;
    listed = name;
    partList.replaceChildren(...window.Specimen.parts(name).map((part) => {
      const label = document.createElement('label'), input = document.createElement('input'), text = document.createElement('span');
      label.className = 'pick small';
      input.type = 'checkbox'; input.name = 'part'; input.value = part;
      text.textContent = part[0].toUpperCase() + part.slice(1).replace(/-/g, ' ');
      label.append(input, text);
      return label;
    }));
  }

  function update() {
    listParts(new FormData(form).get('name'));
    const v = new FormData(form);
    const attrs = { name: v.get('name') };
    if (v.get('bg') === 'sea') attrs.background = 'sea';
    if (v.get('bg') === 'light') attrs.theme = 'light';
    if (v.get('color') === 'custom') attrs.color = custom.value;
    else if (v.get('color')) attrs.color = v.get('color');
    if (v.get('speed') !== '1') attrs.speed = v.get('speed');
    if (!v.get('follow')) attrs.follow = 'off';
    if (v.get('parts')) attrs.parts = v.getAll('part').join(', ') || 'on';
    if (v.get('position')) attrs.position = 'on';
    partBox.hidden = !v.get('parts');
    // only touch what changed, so the animation carries on smoothly
    for (const key of ['name', 'theme', 'color', 'background', 'speed', 'follow', 'parts', 'position']) {
      if (attrs[key] == null) live.removeAttribute(key);
      else if (live.getAttribute(key) !== attrs[key]) live.setAttribute(key, attrs[key]);
    }
    stage.classList.toggle('is-light', attrs.theme === 'light');
    stage.classList.toggle('is-sea', attrs.background === 'sea');
    document.getElementById('speed-value').textContent = v.get('speed') === '0' ? 'Still' : `${v.get('speed')}×`;
    code.textContent = window.embedCode(attrs);
  }
  // the creature list narrows as you type
  const find = document.getElementById('pick-search');
  const pickGroups = [...document.querySelectorAll('.pick-group')];
  const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f’']/g, '').toLowerCase();
  find.addEventListener('input', (e) => {
    e.stopPropagation();
    const q = plain(find.value).trim();
    let any = false;
    for (const g of pickGroups) {
      const picks = [...g.querySelectorAll('.pick')], whole = plain(g.firstElementChild.textContent).includes(q);
      picks.forEach((p) => { p.hidden = !whole && !plain(p.textContent).includes(q); });
      g.hidden = picks.every((p) => p.hidden);
      any = any || !g.hidden;
    }
    document.getElementById('pick-none').hidden = any;
  });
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
