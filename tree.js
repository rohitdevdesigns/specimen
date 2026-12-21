/*
 * Specimen tree browser. Renders window.SPECIMEN_TREE (specimens-data.js) as a
 * collapsible tree and shows the selected specimen in a detail panel.
 * The panel sits beside the tree on wide screens and opens under the chosen row on phones.
 */
(() => {
  const root = document.getElementById('tree');
  const panel = document.getElementById('specimen-panel');
  if (!root || !panel || !window.SPECIMEN_TREE) return;

  const TREE = window.SPECIMEN_TREE, RIGS = window.SPECIMEN_RIGS;
  const STATUS = { drawn: 'Drawn', next: 'Up next', planned: 'Planned' };
  const ZONES = { sunlit: 'Sunlit sea, 0–200 m', twilight: 'Twilight sea, 200–1,000 m', midnight: 'Midnight sea, below 1,000 m', land: 'On land', sky: 'In the air' };
  const REALMS = { ocean: 'Ocean life', prehistoric: 'Prehistoric', myth: 'Myths and legends', original: 'Originals' };
  const slot = panel.parentElement;
  const phone = matchMedia('(max-width: 900px)');
  const search = document.getElementById('tree-search');
  const zoneSel = document.getElementById('tree-zone');
  const count = document.getElementById('tree-count');
  const empty = document.getElementById('tree-empty');
  const chips = [...document.querySelectorAll('.tree-chips button')];

  // so "man o' war" typed with a straight quote still matches
  const plain = (t) => t.toLowerCase().replace(/’/g, "'").replace(/\u00a0/g, ' ');
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  /* ---------- build ---------- */
  const rows = [];     // { s, li, btn, hay }
  const branches = []; // { li, rows }
  const groups = [];   // { d, rows }

  let realm = null;
  const realmHeads = [];
  for (const g of TREE) {
    if (g.realm !== realm) {
      realm = g.realm;
      const head = el('h2', 'tree-realm', REALMS[realm] || realm);
      root.append(head);
      realmHeads.push({ head, realm });
    }
    const d = el('details', 'tree-group');
    d.id = `group-${g.id}`;
    const sum = el('summary');
    const title = el('span', 'tree-title', g.name);
    title.append(el('span', 'tree-sci', g.sci));
    const all = g.branches.flatMap((b) => b.specimens);
    const drawn = all.filter((s) => s.status === 'drawn').length;
    sum.append(title, el('span', 'tree-tally', `${drawn} of ${all.length} drawn`));
    d.append(sum);
    d.open = drawn > 0;
    const gRows = [];
    const ul = el('ul', 'tree-branches');
    for (const b of g.branches) {
      const li = el('li', 'tree-branch');
      const h = el('p', 'tree-branch-name', b.name);
      h.append(el('span', 'tree-sci', b.sci));
      const leaves = el('ul', 'tree-leaves');
      const bRows = [];
      for (const s of b.specimens) {
        const leaf = el('li', 'tree-leaf');
        const btn = el('button', `leaf is-${s.status}`);
        btn.type = 'button';
        btn.append(el('span', 'leaf-dot'), el('span', 'leaf-name', s.name), el('span', 'leaf-status', STATUS[s.status]));
        btn.addEventListener('click', () => select(s.id, true));
        leaf.append(btn);
        leaves.append(leaf);
        const row = { s, li: leaf, btn, group: d, path: `${g.name} / ${b.name}`, hay: plain([s.name, s.sci, b.name, b.sci, g.name, g.sci].join(' ')) };
        rows.push(row); bRows.push(row); gRows.push(row);
      }
      li.append(h, leaves);
      ul.append(li);
      branches.push({ li, rows: bRows });
    }
    d.append(ul);
    root.append(d);
    groups.push({ d, rows: gRows, defaultOpen: d.open, realm: g.realm });
  }

  /* ---------- detail panel ---------- */
  let current = null;
  const f = (name) => panel.querySelector(`[data-f="${name}"]`);

  function place() {
    if (phone.matches && current) current.li.append(panel);
    else slot.append(panel);
  }

  function select(id, updateUrl) {
    const row = rows.find((r) => r.s.id === id);
    if (!row) return false;
    if (current) current.btn.removeAttribute('aria-current');
    current = row;
    row.btn.setAttribute('aria-current', 'true');
    row.group.open = true;
    const { s } = row;
    // scan.js pauses and resumes each canvas as it is hidden and shown
    panel.querySelectorAll('canvas').forEach((c) => { c.hidden = c.dataset.specimens !== s.scan; });
    f('blank').hidden = !!s.scan;
    f('path').textContent = row.path;
    f('name').textContent = s.name;
    f('sci').textContent = s.sci;
    f('brief').textContent = s.brief;
    f('zone').textContent = ZONES[s.zone];
    f('rig').textContent = RIGS[s.rig];
    f('code').hidden = !s.scan;
    if (s.scan) document.getElementById('panel-snippet').textContent = window.embedCode({ name: s.id, background: 'sea', parts: 'on', position: 'on' });
    f('status').textContent = s.scan
      ? 'Ready to use. Colours, sizes and layouts are on the front page.'
      : s.status === 'next' ? 'In the next batch to be drawn.' : 'On the list, not scheduled yet.';
    place();
    if (updateUrl) history.replaceState(null, '', `#${s.id}`);
    return true;
  }

  /* ---------- filters ---------- */
  let status = 'all';
  function filter() {
    const q = plain(search.value).trim(), zone = zoneSel.value;
    const active = q || zone !== 'all' || status !== 'all';
    let shown = 0;
    for (const r of rows) {
      const ok = (status === 'all' || r.s.status === status) && (zone === 'all' || r.s.zone === zone) && (!q || r.hay.includes(q));
      r.li.hidden = !ok;
      if (ok) shown++;
    }
    const any = (list) => list.some((r) => !r.li.hidden);
    for (const b of branches) b.li.hidden = !any(b.rows);
    for (const g of groups) {
      g.d.hidden = !any(g.rows);
      g.d.open = active ? true : g.defaultOpen || current.group === g.d;
    }
    for (const r of realmHeads) r.head.hidden = groups.every((g) => g.realm !== r.realm || g.d.hidden);
    count.textContent = active ? `${shown} of ${rows.length} specimens` : `${rows.length} specimens`;
    empty.hidden = shown > 0;
    // keep the panel on something visible
    if (shown && current.li.hidden) select(rows.find((r) => !r.li.hidden).s.id, false);
  }
  search.addEventListener('input', filter);
  zoneSel.addEventListener('change', filter);
  chips.forEach((c) => c.addEventListener('click', () => {
    status = c.dataset.status;
    chips.forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
    filter();
  }));
  document.getElementById('tree-reset').addEventListener('click', () => {
    search.value = ''; zoneSel.value = 'all'; chips[0].click(); search.focus();
  });

  phone.addEventListener('change', place);
  const fromHash = (scroll) => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (id && select(id, false) && scroll) current.btn.scrollIntoView({ block: 'center' });
  };
  addEventListener('hashchange', () => fromHash(true));

  select('medusa', false);
  filter();
  panel.hidden = false;
  fromHash(true);
})();
