'use strict';
/* =====================================================================
   Vorratskammer – App-Logik
   Aufbau: Lagerorte & Produkte → Datum → Eingabe-Parser → Datenquelle
   (Supabase oder Demo im Browser) → Oberfläche → Start
   ===================================================================== */

/* ---------- Lagerorte ---------- */
const LOCS = [
  { id: 'k', name: 'Kühlschrank', sub: 'Keller', c: '--loc-k' },
  { id: 'f', name: 'Gefrierfach', sub: 'Keller', c: '--loc-f' },
  { id: 'r', name: 'Regal', sub: 'Keller', c: '--loc-r' },
  { id: 's', name: 'Schrank', sub: 'Aufbewahrung', c: '--loc-s' },
];
const LOC = Object.fromEntries(LOCS.map(l => [l.id, l]));
const ORDER = LOCS.map(l => l.id);

/* ---------- Produkte ---------- */
const PRODUCTS = window.VORRAT_PRODUCTS.trim().split('\n').map(line => {
  const [name, al, def, d] = line.split('|');
  const v = d.split(',').map(x => (x === '-' ? null : +x));
  return { name, aliases: al.split(','), def, days: { k: v[0], f: v[1], r: v[2], s: v[3] } };
});
const BYNAME = Object.fromEntries(PRODUCTS.map(p => [p.name, p]));
const UNKNOWN = { name: '', aliases: [], def: 's', days: { k: 7, f: 180, r: 30, s: 30 }, unknown: true };
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ALIAS_RE = PRODUCTS.flatMap(p => p.aliases.map(a => ({ p, a, re: new RegExp('(^|[\\s-])' + esc(a) + '($|[\\s-])') })));

function norm(s) { return s.toLowerCase().replace(/\bbio\b|\bfrische?n?\b/g, '').replace(/\s+/g, ' ').trim(); }
function findProduct(raw) {
  const t = norm(raw); if (!t) return null;
  let best = null, len = 0;
  for (const { p, a, re } of ALIAS_RE) {
    if (t === a) return p;
    if (a.length > len && re.test(t)) { best = p; len = a.length; }
  }
  return best;
}
function daysFor(p, loc) {
  const d = p.days[loc];
  if (d != null) return { d, warn: false };
  const alt = p.days[p.def] ?? 30;
  return { d: loc === 'f' ? Math.max(alt, 30) : alt, warn: true };
}

/* ---------- Datum ---------- */
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const today = () => iso(new Date());
function addDays(s, n) { const [y, m, d] = s.split('-').map(Number); return iso(new Date(y, m - 1, d + Math.round(n))); }
function diff(a, b) { const p = a.split('-').map(Number), q = b.split('-').map(Number); return Math.round((Date.UTC(q[0], q[1] - 1, q[2]) - Date.UTC(p[0], p[1] - 1, p[2])) / 864e5); }
const fmtDate = s => { const [y, m, d] = s.split('-'); return `${d}.${m}.${y.slice(2)}`; };
function ageOf(it) {
  const d = diff(it.added, today());
  if (d <= 0) return 'heute eingelagert';
  if (d === 1) return 'seit gestern';
  if (d <= 60) return `seit ${d} Tagen`;
  return `seit ${Math.round(d / 30)} Monaten`;
}

/* ---------- Eingabe: "4 Äpfel, 500g Hack, 2 Pck Nudeln, Milch" ---------- */
const UNITS = { x: 'Stk', stk: 'Stk', 'stück': 'Stk', g: 'g', gr: 'g', kg: 'kg', ml: 'ml', l: 'l', pck: 'Pck', packung: 'Pck', packungen: 'Pck', pack: 'Pck', dose: 'Dose', dosen: 'Dose', glas: 'Glas', 'gläser': 'Glas', flasche: 'Fl.', flaschen: 'Fl.', fl: 'Fl.', bund: 'Bund', netz: 'Netz', beutel: 'Btl.', becher: 'Becher', schale: 'Schale' };
const isMass = u => ['g', 'kg', 'ml', 'l'].includes(u);
function parseLine(tok) {
  let s = (tok || '').trim(); if (!s) return null;
  let qty = null, unit = null;
  const m = s.match(/^(\d+(?:[.,]\d+)?)\s*([a-zäöüß.]+)?\.?\s+(.+)$/i) || s.match(/^(\d+(?:[.,]\d+)?)\s*(x|g|kg|ml|l)\s*(.+)$/i);
  if (m) {
    qty = parseFloat(m[1].replace(',', '.'));
    const u = (m[2] || '').toLowerCase().replace('.', '');
    if (u && UNITS[u]) { unit = UNITS[u]; s = m[3]; } else { s = (m[2] ? m[2] + ' ' : '') + m[3]; }
  }
  const name = s.charAt(0).toUpperCase() + s.slice(1);
  const p = findProduct(s);
  return { name, qty, unit: unit === 'Stk' ? null : unit, product: p ? p.name : null };
}
const splitInput = text => text.split(/[,;\n]+/).map(t => t.trim()).filter(Boolean);

/* =====================================================================
   Datenquelle
   Supabase, wenn config.js ausgefüllt ist – sonst Demo im Browser.
   ===================================================================== */
const CFG = window.VORRAT_CONFIG || {};
const DEMO = !(CFG.supabaseUrl && CFG.supabaseAnonKey);
const FIELDS = ['name', 'product', 'qty', 'unit', 'loc', 'added', 'expires', 'auto', 'warn', 'frac'];
const pick = o => Object.fromEntries(FIELDS.filter(k => k in o).map(k => [k, o[k] ?? null]));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now() + '-' + Math.random().toString(16).slice(2));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* Speicher voll oder gesperrt */ } },
};

function demoBackend() {
  const K = 'vorrat.demo.items', P = 'vorrat.demo.purchases';
  return {
    demo: true,
    async session() { return { email: 'Demo' }; },
    async signIn() { return null; },
    async signOut() {},
    async list() { return store.get(K, []); },
    async insert(rows) {
      const all = store.get(K, []); const out = rows.map(r => ({ id: r.id || uid(), ...pick(r) }));
      store.set(K, all.concat(out));
      store.set(P, store.get(P, []).concat(rows.map(r => ({ name: r.product || r.name, at: new Date().toISOString() }))));
      return out;
    },
    async restore(row) { store.set(K, store.get(K, []).concat([row])); },
    async update(id, patch) { store.set(K, store.get(K, []).map(i => (i.id === id ? { ...i, ...pick(patch) } : i))); },
    async remove(id) { store.set(K, store.get(K, []).filter(i => i.id !== id)); },
    async purchases() { return store.get(P, []); },
    subscribe() {},
  };
}

function supabaseBackend() {
  const sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true } });
  const fail = e => { const err = new Error(e.message || 'Fehler'); err.code = e.code; err.status = e.status; throw err; };
  return {
    demo: false,
    async session() { const { data } = await sb.auth.getSession(); return data.session ? { email: data.session.user.email } : null; },
    async signIn(email, password) {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) return /invalid/i.test(error.message) ? 'E-Mail oder Passwort stimmt nicht.' : 'Anmelden hat nicht geklappt: ' + error.message;
      return null;
    },
    async signOut() { await sb.auth.signOut(); },
    async list() { const { data, error } = await sb.from('items').select('*'); if (error) fail(error); return data; },
    async insert(rows) {
      const { data, error } = await sb.from('items').insert(rows.map(pick)).select(); if (error) fail(error);
      sb.from('purchases').insert(rows.map(r => ({ name: r.product || r.name }))).then(() => {});
      return data;
    },
    async restore(row) { const { error } = await sb.from('items').insert({ id: row.id, ...pick(row) }); if (error) fail(error); },
    async update(id, patch) { const { error } = await sb.from('items').update(pick(patch)).eq('id', id); if (error) fail(error); },
    async remove(id) { const { error } = await sb.from('items').delete().eq('id', id); if (error) fail(error); },
    async purchases() {
      const since = new Date(Date.now() - 120 * 864e5).toISOString();
      const { data, error } = await sb.from('purchases').select('name,at').gte('at', since).limit(3000);
      return error ? [] : data;
    },
    subscribe(onChange) {
      sb.channel('items-live')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'items' }, p => onChange(p.eventType, p.new, p.old))
        .subscribe();
    },
  };
}

const api = DEMO ? demoBackend() : supabaseBackend();

/* =====================================================================
   Zustand & Hilfsfunktionen für die Oberfläche
   ===================================================================== */
let items = [], loaded = false, offline = false, filter = 'all', query = '', favs = [];
const CACHE = 'vorrat.cache.items';
const $ = id => document.getElementById(id);
function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'value') e.value = v;
    else if (v === true) e.setAttribute(k, '');
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  for (const c of kids.flat()) { if (c == null || c === false) continue; e.append(c.nodeType ? c : document.createTextNode(c)); }
  return e;
}
const fmtNum = n => String(+(+n).toFixed(2)).replace('.', ',');
const qtyLabel = it => (it.qty == null ? '' : it.unit ? `${fmtNum(it.qty)} ${it.unit}` : `${fmtNum(it.qty)}×`);
const dot = loc => h('span', { class: 'dot', style: `background:var(${LOC[loc].c})` });
const setItems = list => { items = list; store.set(CACHE, items); render(); };

/* ---------- Übersicht ---------- */
function render() {
  const counts = { all: items.length }; ORDER.forEach(l => (counts[l] = items.filter(i => i.loc === l).length));
  $('meta').textContent = loaded ? `${items.length} Artikel` : 'Lade …';

  const banner = $('banner'); banner.replaceChildren();
  if (api.demo) banner.append(h('div', { class: 'banner' }, 'Demo-Modus: Die Daten bleiben nur auf diesem Gerät, bis die Datenbank verbunden ist.'));
  else if (offline) banner.append(h('div', { class: 'banner' }, 'Offline: Du siehst den zuletzt geladenen Stand. Änderungen gehen erst wieder mit Verbindung.'));

  $('filters').replaceChildren(
    h('button', { class: 'chip', 'aria-pressed': String(filter === 'all'), onclick: () => { filter = 'all'; render(); } }, 'Alle', h('span', { class: 'n' }, counts.all)),
    ...LOCS.map(l => h('button', { class: 'chip', 'aria-pressed': String(filter === l.id), onclick: () => { filter = l.id; render(); } }, dot(l.id), l.name, h('span', { class: 'n' }, counts[l.id]))));

  const list = $('list'); list.replaceChildren();
  if (!loaded) return;
  if (!items.length) {
    list.append(h('div', { class: 'empty' }, h('b', {}, 'Noch nichts eingelagert'),
      h('span', {}, 'Tippe unten auf „Einlagern“ und schreib z. B. „4 Äpfel, Milch, Nudeln, 500g Hack“. Den Lagerort schlägt die App selbst vor.')));
    return;
  }
  const q = norm(query);
  const vis = items.filter(i => (filter === 'all' || i.loc === filter) && (!q || norm(i.name).includes(q) || (i.product && norm(i.product).includes(q))));
  if (!vis.length) {
    list.append(h('div', { class: 'empty' }, h('b', {}, 'Nichts gefunden'), h('span', {}, query ? `„${query}“ ist gerade nicht im Bestand.` : 'An diesem Ort liegt gerade nichts.')));
    return;
  }
  for (const l of ORDER) {
    const g = vis.filter(i => i.loc === l).sort((a, b) => a.name.localeCompare(b.name, 'de'));
    if (!g.length) continue;
    list.append(h('section', { class: 'group' },
      h('h2', {}, dot(l), `${LOC[l].name} `, h('span', { class: 'count' }, `${LOC[l].sub} · ${g.length}`)),
      h('div', { class: 'rows' }, g.map(rowFor))));
  }
}
function rowFor(it) {
  const q = qtyLabel(it);
  const canDec = it.qty != null && it.qty > 1 && !isMass(it.unit);
  return h('div', { class: 'row' },
    h('button', { class: 'main', onclick: () => openDetail(it.id) },
      h('span', { class: 'name' }, q ? `${q} ${it.name}` : it.name),
      h('span', { class: 'sub' }, ageOf(it))),
    h('button', { class: 'use', 'aria-label': canDec ? `Eins von ${it.name} verbraucht` : `${it.name} verbraucht`, onclick: () => (canDec ? changeQty(it, -1) : consume(it)) }, canDec ? '−1' : 'weg'));
}

/* ---------- Schreiben (erst lokal anzeigen, dann speichern) ---------- */
function errText(e) {
  if (e && (e.status === 401 || e.code === '42501' || /row-level security|JWT/i.test(e.message || ''))) return 'Keine Berechtigung. Bitte neu anmelden.';
  if (!navigator.onLine) return 'Keine Verbindung. Änderung wurde nicht gespeichert.';
  return 'Speichern hat nicht geklappt. Bitte nochmal versuchen.';
}
async function reload() {
  let list;
  try { list = await api.list(); offline = false; }
  catch (e) { offline = true; }
  loaded = true;
  if (list) setItems(list); else render();
}
async function patchItem(it, patch) {
  setItems(items.map(i => (i.id === it.id ? { ...i, ...patch } : i)));
  try { await api.update(it.id, { ...it, ...patch }); } catch (e) { toast(errText(e)); reload(); }
}
async function consume(it) {
  setItems(items.filter(i => i.id !== it.id));
  try {
    await api.remove(it.id);
    toast(`${it.name} ausgetragen`, { label: 'Rückgängig', fn: async () => {
      setItems(items.concat([it]));
      try { await api.restore(it); } catch (e) { toast(errText(e)); reload(); }
    } });
  } catch (e) { toast(errText(e)); reload(); }
}
function changeQty(it, delta) {
  const n = +((it.qty ?? 1) + delta).toFixed(2);
  if (n <= 0) return consume(it);
  return patchItem(it, { qty: n });
}
const moveTo = (it, loc) => ({ loc });

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg, action) {
  clearTimeout(toastTimer); document.querySelector('.toast')?.remove();
  const el = h('div', { class: 'toast', role: 'status' }, h('span', {}, msg), action && h('button', { onclick: () => { el.remove(); action.fn(); } }, action.label));
  document.body.append(el); toastTimer = setTimeout(() => el.remove(), 5000);
}

/* ---------- Bottom-Sheet ---------- */
function openSheet(title, body, foot) {
  const layer = $('layer');
  const close = () => { layer.replaceChildren(); document.removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  const sheet = h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
    h('div', { class: 'sheet-head' }, h('h2', {}, title), h('button', { class: 'x', 'aria-label': 'Schließen', onclick: close }, '×')),
    h('div', { class: 'sheet-body' }, body), foot && h('div', { class: 'sheet-foot' }, foot));
  const scrim = h('div', { class: 'scrim', onclick: e => { if (e.target === scrim) close(); } }, sheet);
  layer.replaceChildren(scrim);
  return close;
}

/* ---------- Häufig gekauft ---------- */
async function loadFavs() {
  const rows = await api.purchases().catch(() => []);
  const count = {};
  for (const r of rows) count[r.name] = (count[r.name] || 0) + 1;
  const top = Object.entries(count).sort((a, b) => b[1] - a[1]).map(([n]) => n);
  favs = [...new Set(top.concat(window.VORRAT_DEFAULT_FAVS))].slice(0, 15);
}

/* ---------- Einlagern ---------- */
let forceLoc = 'auto';
function openAdd() {
  let rows = []; const overrides = {};
  const ta = h('textarea', { id: 'entry', placeholder: '4 Äpfel, Milch, 500g Hack, Nudeln …', 'aria-label': 'Was hast du gekauft?', autocapitalize: 'sentences' });
  const favBox = h('div', { class: 'chips wrapchips' });
  const sugg = h('div', { class: 'chips' });
  const seg = h('div', { class: 'seg' });
  const prev = h('div', { class: 'rows' });
  const btn = h('button', { class: 'primary', disabled: true, onclick: submit }, 'Einlagern');

  // Tippen auf "Häufig gekauft": hängt den Artikel an; nochmal tippen erhöht die Stückzahl.
  function addFav(name) {
    const toks = splitInput(ta.value);
    const i = toks.findIndex(t => { const r = parseLine(t); return r && (r.product === name || norm(r.name) === norm(name)); });
    if (i >= 0) {
      const r = parseLine(toks[i]);
      toks[i] = r.unit ? toks[i] : `${(r.qty ?? 1) + 1} ${r.name}`;
    } else toks.push(name);
    ta.value = toks.join(', ') + ', ';
    build();
  }
  function build() {
    const t = today();
    rows = splitInput(ta.value).map((tok, i) => {
      const r = parseLine(tok); if (!r) return null;
      const p = BYNAME[r.product] || UNKNOWN;
      const key = i + '|' + tok; const ov = overrides[key] || {};
      const loc = ov.loc || (forceLoc === 'auto' ? p.def : forceLoc);
      return { ...r, loc, unknown: !r.product, added: t, key };
    }).filter(Boolean);

    favBox.replaceChildren(...favs.map(n => h('button', { class: 'chip fav', onclick: () => addFav(n) }, n)));

    prev.replaceChildren(...rows.map(r => h('div', { class: 'prow' },
      h('span', { class: 'pname' }, (qtyLabel(r) ? qtyLabel(r) + ' ' : '') + r.name),
      h('span', {}),
      h('div', { class: 'ctrl' },
        h('select', { class: 'sel', 'aria-label': `Lagerort für ${r.name}`, onchange: e => { overrides[r.key] = { loc: e.target.value }; build(); } },
          LOCS.map(l => h('option', { value: l.id, selected: l.id === r.loc }, l.name))),
        r.unknown && h('span', { class: 'flag' }, 'unbekannt · Ort prüfen')))));
    prev.hidden = !rows.length;
    btn.disabled = !rows.length; btn.textContent = rows.length ? `${rows.length} Artikel einlagern` : 'Einlagern';

    // Vorschläge für das Wort, das gerade getippt wird
    const lp = parseLine(ta.value.split(/[,;\n]/).pop());
    const w = norm((lp && lp.name) || '');
    const hits = w.length >= 2 ? PRODUCTS.filter(p => p.aliases.some(a => a.startsWith(w)) && norm(p.name) !== w).slice(0, 6) : [];
    sugg.replaceChildren(...hits.map(p => h('button', { class: 'chip fav', onclick: () => {
      const parts = ta.value.split(/([,;\n])/); const last = parts.pop();
      const r = parseLine(last); const m = last.match(/^(\s*\d+(?:[.,]\d+)?\s*(?:[a-zäöüß.]+\s+)?)/i);
      const prefix = r && r.qty != null && m ? m[1] : last.match(/^\s*/)[0];
      ta.value = parts.join('') + prefix + p.name + ', '; ta.focus(); build();
    } }, p.name)));
    sugg.hidden = !hits.length;

    seg.replaceChildren(
      h('button', { class: 'chip', 'aria-pressed': String(forceLoc === 'auto'), onclick: () => { forceLoc = 'auto'; build(); } }, 'Automatisch'),
      ...LOCS.map(l => h('button', { class: 'chip', 'aria-pressed': String(forceLoc === l.id), onclick: () => { forceLoc = l.id; Object.keys(overrides).forEach(k => delete overrides[k]); build(); } }, dot(l.id), l.name)));
  }
  async function submit() {
    btn.disabled = true; btn.textContent = 'Speichere …';
    const payload = rows.map(r => ({ id: uid(), name: r.name, product: r.product, qty: r.qty, unit: r.unit, loc: r.loc, added: r.added, expires: r.added, auto: true, warn: false }));
    try {
      const saved = await api.insert(payload);
      const ids = new Set(items.map(i => i.id));
      setItems(items.concat(saved.filter(s => !ids.has(s.id))));
      close(); toast(`${saved.length} Artikel eingelagert`); loadFavs();
    } catch (e) { toast(errText(e)); build(); }
  }
  ta.addEventListener('input', build);
  const close = openSheet('Einlagern', [
    h('div', { class: 'field' }, ta, sugg, h('span', { class: 'hint' }, 'Mehrere Artikel mit Komma trennen. Menge davor: „4 Äpfel“, „500g Hack“, „2 Pck Nudeln“.')),
    h('div', { class: 'field' }, h('span', { class: 'label' }, 'Häufig gekauft · nochmal tippen = +1'), favBox),
    h('div', { class: 'field' }, h('span', { class: 'label' }, 'Lagerort'), seg),
    prev], [btn]);
  build();
}

/* ---------- Details eines Artikels ---------- */
function openDetail(id) {
  const it = items.find(i => i.id === id); if (!it) return;
  const step = isMass(it.unit) && it.qty >= 100 ? 100 : 1;
  let close;
  close = openSheet((qtyLabel(it) ? qtyLabel(it) + ' ' : '') + it.name, [
    h('div', { class: 'field' }, h('span', { class: 'label' }, 'Menge'),
      h('div', { class: 'stepper' },
        h('button', { 'aria-label': 'Weniger', onclick: () => { close(); changeQty(it, -step); } }, '−'),
        h('output', {}, it.qty == null ? 'vorhanden' : qtyLabel(it)),
        h('button', { 'aria-label': 'Mehr', onclick: () => { close(); patchItem(it, { qty: it.qty == null ? 1 : +(it.qty + step).toFixed(2) }); } }, '+'))),
    h('div', { class: 'field' }, h('span', { class: 'label' }, 'Lagerort ändern'),
      h('div', { class: 'seg' }, LOCS.map(l => h('button', { class: 'chip', 'aria-pressed': String(l.id === it.loc), onclick: () => {
        if (l.id === it.loc) return;
        close(); patchItem(it, moveTo(it, l.id)); toast(`${it.name} → ${l.name}`);
      } }, dot(l.id), l.name)))),
    h('div', { class: 'kv' }, h('span', {}, 'Eingelagert'), h('span', {}, `${fmtDate(it.added)} (${ageOf(it)})`)),
  ], [h('button', { class: 'danger', onclick: () => { close(); consume(it); } }, 'Verbraucht / weg')]);
}

/* ---------- Einstellungen ---------- */
async function openMenu() {
  const s = await api.session();
  let close;
  close = openSheet('Einstellungen', [
    h('div', { class: 'kv' }, h('span', {}, 'Angemeldet als'), h('span', {}, s ? s.email : '–')),
    h('div', { class: 'kv' }, h('span', {}, 'Datenquelle'), h('span', {}, api.demo ? 'Demo (nur dieses Gerät)' : 'Gemeinsame Datenbank')),
    h('button', { class: 'ghost', onclick: () => { close(); reload(); toast('Bestand aktualisiert'); } }, 'Bestand neu laden'),
  ], api.demo ? null : [h('button', { class: 'danger', onclick: async () => { close(); await api.signOut(); location.reload(); } }, 'Abmelden')]);
}

/* =====================================================================
   Start
   ===================================================================== */
async function startApp() {
  $('loginView').hidden = true; $('appView').hidden = false;
  const cached = store.get(CACHE, null);
  if (cached) { items = cached; loaded = true; }
  render();
  await reload();
  loadFavs();
  api.subscribe((type, row, old) => {
    if (type === 'DELETE') setItems(items.filter(i => i.id !== old.id));
    else setItems(items.filter(i => i.id !== row.id).concat([row]));
  });
  // Beim Zurückkehren in die App frisch laden (z. B. nach Änderungen auf dem anderen Handy)
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { reload(); render(); } });
  window.addEventListener('online', reload);
}

$('q').addEventListener('input', e => { query = e.target.value; render(); });
$('addBtn').addEventListener('click', openAdd);
$('menuBtn').addEventListener('click', openMenu);
$('loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  $('loginBtn').disabled = true; $('loginErr').textContent = '';
  const err = await api.signIn($('email').value.trim(), $('password').value);
  $('loginBtn').disabled = false;
  if (err) $('loginErr').textContent = err; else startApp();
});

(async () => {
  const s = await api.session().catch(() => null);
  if (s) startApp(); else { $('loginView').hidden = false; }
})();

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
