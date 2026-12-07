'use strict';
/* ADCC Champions Ranking — baza danych = tablica obiektów (zapis w localStorage przeglądarki).
   UWAGA: dane startowe to ZWERYFIKOWANA CZĘŚĆ złotych medali; uzupełnij i sprawdź je w panelu admina. */
const KEY = 'adcc_db_v1', LOGKEY = 'adcc_stats_v1', SVKEY = 'adcc_seedver_v1', FAVKEY = 'adcc_fav_v1', SEEDVER = 2026, ADMIN_PASS = 'admin123'; // hasło demonstracyjne (kod jest jawny)
const MEDALS = ['złoty', 'srebrny', 'brązowy'];
const slug = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = s => document.querySelector(s);

const P = (name, country, g) => ({ id: slug(name), name, country, wins: g.map(([year, category]) => ({ year, category, medal: 'złoty' })) });
const seed = () => [
  P('Alexander Freitas', 'Brazylia', [[1998, '-66 kg']]),
  P('Royler Gracie', 'Brazylia', [[1999, '-66 kg'], [2000, '-66 kg'], [2001, '-66 kg']]),
  P('Leo Vieira', 'Brazylia', [[2003, '-66 kg'], [2005, '-66 kg']]),
  P('Rubens Charles', 'Brazylia', [[2017, '-66 kg']]),
  P('Diogo Reis', 'Brazylia', [[2022, '-66 kg']]),
  P('Renzo Gracie', 'Brazylia', [[1998, '-77 kg'], [2000, '-77 kg']]),
  P('Jean Jacques Machado', 'Brazylia', [[1999, '-77 kg']]),
  P('Marcio Feitosa', 'Brazylia', [[2001, '-77 kg']]),
  P('Marcelo Garcia', 'Brazylia', [[2005, '-77 kg']]),
  P('Kade Ruotolo', 'USA', [[2022, '-77 kg']]),
  P('Rodrigo Gracie', 'Brazylia', [[1998, '-88 kg']]),
  P('Karimula Barkalaev', 'Rosja', [[1999, '-88 kg']]),
  P('Saulo Ribeiro', 'Brazylia', [[2000, '-88 kg'], [2003, '-88 kg']]),
  P('Sanae Kikuta', 'Japonia', [[2001, '-88 kg']]),
  P('Giancarlo Bodoni', 'USA', [[2022, '-88 kg']]),
  P('Mario Sperry', 'Brazylia', [[1998, '-99 kg'], [1998, 'Absolute']]),
  P('Jeff Monson', 'USA', [[1999, '-99 kg']]),
  P('Ricardo Arona', 'Brazylia', [[2000, '-99 kg'], [2001, '-99 kg'], [2001, 'Absolute']]),
  P('Felipe Pena', 'Brazylia', [[2017, 'Absolute'], [2024, '-99 kg'], [2026, 'Absolute']]),
  P('Roberto Traven', 'Brazylia', [[1999, 'Absolute']]),
  P('Mark Kerr', 'USA', [[2000, 'Absolute']]),
  P('Dean Lister', 'USA', [[2003, 'Absolute']]),
  P('Braulio Estima', 'Brazylia', [[2009, 'Absolute']]),
  P('Andre Galvao', 'Brazylia', [[2011, 'Absolute']]),
  P('Roberto Abreu', 'Brazylia', [[2013, 'Absolute']]),
  P('Claudio Calasans', 'Brazylia', [[2015, 'Absolute']]),
  P('Gordon Ryan', 'USA', [[2019, 'Absolute']]),
  P('Yuri Simões', 'Brazylia', [[2022, 'Absolute']]),
  // ADCC 2026 (Kraków, 12–13.09.2026) — mistrzowie; źródło: Combat Press (wyniki 2026 ADCC World Championships)
  P('Kennedy Maciel', 'Brazylia', [[2026, '-66 kg']]),
  P('Magomed Dzharbaev', 'Rosja', [[2026, '-77 kg']]),
  P('Pawel Jaworski', 'Polska', [[2026, '-88 kg']]),
  P('Luke Griffith', 'RPA', [[2026, '-99 kg']]),
  P('Victor Hugo', 'Brazylia', [[2026, '+99 kg']]),
  P('Jasmine Rocha', 'USA', [[2026, 'Kobiety -60 kg']]),
  P('Ana Carolina Vieira', 'Brazylia', [[2026, 'Kobiety -65 kg']]),
  P('Helena Crevar', 'USA', [[2026, 'Kobiety +65 kg']]),
];

let db = [], log = [], view = [], favs = [], isAdmin = false;

/* ---------- baza danych ---------- */
function load() {
  try { const r = localStorage.getItem(KEY); db = r ? JSON.parse(r) : seed(); } catch (e) { db = seed(); }
  try { log = JSON.parse(localStorage.getItem(LOGKEY) || '[]'); } catch (e) { log = []; }
  try { favs = JSON.parse(localStorage.getItem(FAVKEY) || '[]'); } catch (e) { favs = []; }
  if (!Array.isArray(db)) throw new Error('Nieprawidłowe dane');
  try { // jednorazowe dołączenie nowych danych startowych do już zapisanej bazy
    if (localStorage.getItem(SVKEY) !== String(SEEDVER)) {
      if (localStorage.getItem(KEY) && mergeSeed()) persist();
      localStorage.setItem(SVKEY, String(SEEDVER));
    }
  } catch (e) { /* brak dostępu do localStorage */ }
}
function mergeSeed() {
  let changed = false;
  seed().forEach(s => {
    const p = db.find(x => x.id === s.id);
    if (!p) { db.push(s); changed = true; return; }
    s.wins.forEach(w => { if (!p.wins.some(x => x.year === w.year && x.category === w.category && x.medal === w.medal)) { p.wins.push(w); changed = true; } });
  });
  return changed;
}
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); localStorage.setItem(LOGKEY, JSON.stringify(log)); return true; }
  catch (e) { return false; }
}
const gold = p => p.wins.filter(w => w.medal === 'złoty').length;
const cnt = (p, m) => p.wins.filter(w => w.medal === m).length;
const wikiUrl = p => p.wiki && /^https:\/\//i.test(p.wiki) ? p.wiki : 'https://en.wikipedia.org/wiki/Special:Search?search=' + encodeURIComponent(p.name) + '&go=Go';
function ranked() {
  const l = [...db].sort((a, b) => gold(b) - gold(a) || a.name.localeCompare(b.name, 'pl'));
  l.forEach((p, i) => { p.pos = i > 0 && gold(p) === gold(l[i - 1]) ? l[i - 1].pos : i + 1; });
  return l;
}

/* ---------- widok publiczny ---------- */
function fillCategories() {
  const cats = [...new Set(db.flatMap(p => p.wins.map(w => w.category)))].sort();
  const cur = $('#cat').value;
  $('#cat').innerHTML = '<option value="">Wszystkie kategorie</option>' + cats.map(c => `<option>${esc(c)}</option>`).join('');
  $('#cat').value = cats.includes(cur) ? cur : '';
  fillCountries();
}
function render() {
  const q = $('#q').value.trim().toLowerCase(), yr = $('#yr').value.trim(), cat = $('#cat').value;
  let msg = '', yearOk = true;
  if (yr && !/^\d{4}$/.test(yr)) { msg = 'Nieprawidłowy rok — wymagany format: cztery cyfry, np. 2019. Filtr roku pominięto.'; yearOk = false; }
  let list = ranked();
  if (q) list = list.filter(p => [p.name, p.country, ...p.wins.flatMap(w => [w.year, w.category])].join(' ').toLowerCase().includes(q));
  if ((yr && yearOk) || cat) list = list.filter(p => p.wins.some(w => (!yr || !yearOk || String(w.year) === yr) && (!cat || w.category === cat)));
  if ($('#favOnly').checked) list = list.filter(p => favs.includes(p.id));
  if ($('#cty').value) list = list.filter(p => p.country === $('#cty').value);
  if ($('#srt').value === 'name') list.sort((a, b) => a.name.localeCompare(b.name, 'pl'));
  view = list;
  $('#tbody').innerHTML = list.map(p => `<tr class="${p.pos <= 3 ? 'top' + p.pos : ''}">
    <td class="pos" data-l="Poz.">${p.pos}</td><td data-l="Zawodnik">${starBtn(p)}<strong><button type="button" class="pl" data-p="${esc(p.id)}">${esc(p.name)}</button></strong><br><a class="wiki" href="${esc(wikiUrl(p))}" target="_blank" rel="noopener noreferrer" aria-label="Wikipedia: ${esc(p.name)}"><i class="fa-brands fa-wikipedia-w"></i> Wikipedia</a></td><td data-l="Klub/Kraj">${esc(p.country)}</td><td class="gold" data-l="Złote">${gold(p)}<small>Ag ${cnt(p, 'srebrny')} · Br ${cnt(p, 'brązowy')}</small></td>
    <td data-l="Historia">${[...p.wins].sort((a, b) => a.year - b.year).map(w => `<span class="chip m-${w.medal}">${w.year} · ${esc(w.category)}${w.medal !== 'złoty' ? ' · ' + w.medal : ''}</span>`).join('')}</td></tr>`).join('');
  if (!list.length) msg = db.length ? 'Nie znaleziono zawodników spełniających kryteria' : 'Brak dostępnych zawodników.';
  $('#msg').textContent = msg;
  summary();
  syncHash();
}

/* ---------- panel administratora ---------- */
function say(t, ok) { const m = $('#fmsg'); m.textContent = t; m.className = ok ? 'ok' : ''; }
function renderAdmin() {
  $('#plist').innerHTML = [...db].sort((a, b) => a.name.localeCompare(b.name, 'pl')).map(p =>
    `<li><span>${esc(p.name)} <small>(${esc(p.country)}, ${p.wins.length} med.)</small></span>
     <span><button data-e="${esc(p.id)}" class="ghost">Edytuj</button> <button data-d="${esc(p.id)}">Usuń</button></span></li>`).join('');
}
function parseWins(txt) {
  const out = [];
  for (const [i, line] of txt.split('\n').map(s => s.trim()).filter(Boolean).entries()) {
    const [y, c, m = 'złoty'] = line.split(';').map(s => s.trim());
    if (!/^\d{4}$/.test(y) || +y < 1998 || +y > 2100) return { err: `Linia ${i + 1}: nieprawidłowy rok (np. 2019).` };
    if (!c) return { err: `Linia ${i + 1}: brak kategorii.` };
    if (!MEDALS.includes(m.toLowerCase())) return { err: `Linia ${i + 1}: medal musi być: złoty, srebrny lub brązowy.` };
    out.push({ year: +y, category: c, medal: m.toLowerCase() });
  }
  return { wins: out };
}
function savePlayer() {
  const name = $('#f-name').value.trim(), country = $('#f-country').value.trim(), editId = $('#f-id').value, wiki = $('#f-wiki').value.trim();
  if (!name || !country) return say('Uzupełnij imię i nazwisko oraz klub/kraj.');
  if (wiki && !/^https:\/\//i.test(wiki)) return say('Link do Wikipedii musi zaczynać się od https://');
  const r = parseWins($('#f-wins').value);
  if (r.err) return say(r.err);
  if (!r.wins.length) return say('Zawodnik w rankingu musi mieć co najmniej jeden medal.');
  const id = editId || slug(name);
  if (!id) return say('Niepoprawne imię i nazwisko.');
  if (!editId && db.some(p => p.id === id || p.name.toLowerCase() === name.toLowerCase())) return say('Duplikat: taki zawodnik już istnieje w bazie.');
  const prev = db; snap();                                       // zapis atomowy: wszystko albo nic
  db = editId ? db.map(p => p.id === id ? { id, name, country, wiki, wins: r.wins } : p) : [...db, { id, name, country, wiki, wins: r.wins }];
  if (!persist()) { db = prev; return say('Błąd zapisu danych w przeglądarce.'); }
  clearForm(); say('Zapisano.', true); fillCategories(); renderAdmin(); render();
}
function clearForm() { ['#f-id', '#f-name', '#f-country', '#f-wiki', '#f-wins'].forEach(s => $(s).value = ''); }
function stats() {
  const all = db.flatMap(p => p.wins), n = m => all.filter(w => w.medal === m).length;
  log.push({ date: new Date().toLocaleString('pl-PL'), zlote: n('złoty'), srebrne: n('srebrny'), brazowe: n('brązowy'), zawodnicy: db.length });
  persist(); showLog();
}
function showLog() {
  $('#slog').innerHTML = log.length ? `<table><thead><tr><th>Data</th><th>Złote</th><th>Srebrne</th><th>Brązowe</th><th>Zawodnicy</th></tr></thead><tbody>${
    [...log].reverse().map(l => `<tr><td>${esc(l.date)}</td><td>${l.zlote}</td><td>${l.srebrne}</td><td>${l.brazowe}</td><td>${l.zawodnicy}</td></tr>`).join('')}</tbody></table>` : '';
}
function backup() {
  try {
    const blob = new Blob([JSON.stringify({ data: new Date().toISOString(), zawodnicy: db, statystyki: log }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = `adcc-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click(); URL.revokeObjectURL(a.href);
    say('Kopia zapasowa została zapisana.', true);
  } catch (e) { say('Błąd zapisu kopii zapasowej.'); }
}

/* ---------- podsumowanie, weryfikacja, przywracanie ---------- */
function summary() {
  const all = db.flatMap(p => p.wins), yrs = new Set(all.map(w => w.year));
  $('#sum').innerHTML = [[db.length, 'zawodników'], [all.filter(w => w.medal === 'złoty').length, 'złotych medali'], [yrs.size, 'edycji w bazie']]
    .map(([n, t]) => `<span><b>${n}</b>${t}</span>`).join('');
  countries(); editions(); statsView();
}
function verify() {
  const out = [], gold1 = {}, thisYear = new Date().getFullYear();
  db.forEach(p => p.wins.forEach(w => {
    if (!Number.isInteger(w.year) || w.year < 1998 || w.year > thisYear) out.push(`${p.name}: nieprawidłowy rok ${w.year}.`);
    if (!w.category) out.push(`${p.name}: brak kategorii (${w.year}).`);
    if (w.medal === 'złoty') { const k = `${w.year} · ${w.category}`; (gold1[k] = gold1[k] || []).push(p.name); }
  }));
  Object.entries(gold1).filter(([, v]) => v.length > 1).forEach(([k, v]) => out.push(`Więcej niż jeden złoty medal w ${k}: ${v.join(', ')}.`));
  $('#vlog').innerHTML = out.length ? '<ul>' + out.map(o => `<li>${esc(o)}</li>`).join('') + '</ul>' : '<p class="okmsg">Nie znaleziono nieprawidłowości w danych historycznych.</p>';
}
function rsay(t, ok) { const m = $('#rmsg') || $('#fmsg'); if (!m) return alert(t); m.textContent = t; m.className = ok ? 'ok' : ''; }
function restore(file) {
  rsay(`Wczytuję plik „${file.name}”…`, true);
  const rd = new FileReader();
  rd.onerror = () => rsay('Nie udało się odczytać pliku.');
  rd.onloadend = () => { $('#restoreFile').value = ''; };
  rd.onload = () => {
    try {
      const d = JSON.parse(rd.result);
      if (!Array.isArray(d.zawodnicy) || !d.zawodnicy.every(p => p && p.id && p.name && p.country && Array.isArray(p.wins))) throw new Error('format');
      if (!confirm('Zastąpić bieżące dane danymi z kopii zapasowej?')) return rsay('Anulowano — dane bez zmian.');
      const prev = [db, log]; snap();
      db = d.zawodnicy; log = Array.isArray(d.statystyki) ? d.statystyki : [];
      if (!persist()) { db = prev[0]; log = prev[1]; return rsay('Błąd zapisu danych w przeglądarce.'); }
      fillCategories(); renderAdmin(); render(); showLog(); rsay(`Przywrócono dane z kopii: ${db.length} zawodników.`, true);
    } catch (e) { console.error(e); rsay('Nieprawidłowy plik kopii zapasowej — wybierz plik zapisany przyciskiem „Kopia zapasowa (JSON)”.'); }
  };
  rd.readAsText(file);
}

/* ---------- filtry w adresie, CSV, ranking krajów ---------- */
function readHash() {
  const p = new URLSearchParams(location.hash.slice(1));
  $('#q').value = p.get('q') || ''; $('#yr').value = p.get('yr') || '';
  if (p.get('cat') && [...$('#cat').options].some(o => o.value === p.get('cat'))) $('#cat').value = p.get('cat');
  if (p.get('cty') && [...$('#cty').options].some(o => o.value === p.get('cty'))) $('#cty').value = p.get('cty');
  if (p.get('srt') === 'name') $('#srt').value = 'name';
}
function syncHash() {
  const p = new URLSearchParams();
  if ($('#q').value.trim()) p.set('q', $('#q').value.trim());
  if ($('#yr').value.trim()) p.set('yr', $('#yr').value.trim());
  if ($('#cat').value) p.set('cat', $('#cat').value);
  if ($('#cty').value) p.set('cty', $('#cty').value);
  if ($('#srt').value !== 'pos') p.set('srt', $('#srt').value);
  try { history.replaceState(null, '', p.toString() ? '#' + p : location.pathname + location.search); } catch (e) { /* np. tryb tylko do odczytu */ }
}
function exportCsv() {
  const hist = p => [...p.wins].sort((a, b) => a.year - b.year).map(w => `${w.year} ${w.category}${w.medal !== 'złoty' ? ' (' + w.medal + ')' : ''}`).join('; ');
  const rows = [['Pozycja', 'Zawodnik', 'Klub/Kraj', 'Złote', 'Srebrne', 'Brązowe', 'Historia zwycięstw', 'Wikipedia']]
    .concat(view.map(p => [p.pos, p.name, p.country, gold(p), cnt(p, 'srebrny'), cnt(p, 'brązowy'), hist(p), wikiUrl(p)]));
  const csv = '\ufeff' + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = 'adcc-ranking.csv'; a.click(); URL.revokeObjectURL(a.href);
}
function countries() {
  const m = {};
  db.forEach(p => { const c = m[p.country] = m[p.country] || { g: 0, n: 0 }; c.g += gold(p); c.n++; });
  const rows = Object.entries(m).sort((a, b) => b[1].g - a[1].g || a[0].localeCompare(b[0], 'pl'));
  $('#clist').innerHTML = '<table><thead><tr><th>Kraj</th><th>Złote medale</th><th>Zawodnicy</th></tr></thead><tbody>' +
    rows.map(([k, v]) => `<tr><td>${esc(k)}</td><td class="gold">${v.g}</td><td>${v.n}</td></tr>`).join('') + '</tbody></table>';
}

/* ---------- zakładki, karta zawodnika, edycje, statystyki ---------- */
function showTab(t) {
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
  ['ranking', 'editions', 'stats'].forEach(n => { $('#tab-' + n).hidden = n !== t; });
}
function openProfile(id) {
  const p = db.find(x => x.id === id); if (!p) return;
  ranked();
  const wins = [...p.wins].sort((a, b) => b.year - a.year);
  $('#profBody').innerHTML = `<h2>${esc(p.name)}</h2><p class="club">${esc(p.country)} · pozycja ${p.pos} w rankingu</p>
    <div class="sum"><span><b>${gold(p)}</b>złote</span><span><b>${cnt(p, 'srebrny')}</b>srebrne</span><span><b>${cnt(p, 'brązowy')}</b>brązowe</span></div>
    <ul class="tl">${wins.map(w => `<li><b>${w.year}</b> ${esc(w.category)} <span class="chip m-${w.medal}">${w.medal}</span></li>`).join('')}</ul>
    <a class="wiki" href="${esc(wikiUrl(p))}" target="_blank" rel="noopener noreferrer"><i class="fa-brands fa-wikipedia-w"></i> Wikipedia</a>`;
  const d = $('#prof'); if (d.showModal) d.showModal(); else d.setAttribute('open', '');
}
function editions() {
  const by = {};
  db.forEach(p => p.wins.forEach(w => { if (w.medal === 'złoty') (by[w.year] = by[w.year] || []).push({ c: w.category, p }); }));
  $('#edlist').innerHTML = Object.keys(by).sort((a, b) => b - a).map(y => `<div class="card"><h3>${y}</h3><ul class="ed">${
    by[y].sort((a, b) => a.c.localeCompare(b.c, 'pl', { numeric: true })).map(x =>
      `<li><span class="chip m-złoty">${esc(x.c)}</span> <button type="button" class="pl" data-p="${esc(x.p.id)}">${esc(x.p.name)}</button> <small>${esc(x.p.country)}</small></li>`).join('')}</ul></div>`).join('')
    || '<p class="club">Brak danych.</p>';
}
function statsView() {
  const bars = rows => { const mx = Math.max(1, ...rows.map(r => r[1])); return rows.map(([k, v]) => `<div class="bar"><span>${esc(k)}</span><i style="width:${Math.round(v / mx * 100)}%"></i><b>${v}</b></div>`).join(''); };
  const cty = {}, yrs = {};
  db.forEach(p => { cty[p.country] = (cty[p.country] || 0) + gold(p); p.wins.forEach(w => { if (w.medal === 'złoty') yrs[w.year] = (yrs[w.year] || 0) + 1; }); });
  const top = ranked().slice(0, 8).map(p => [p.name, gold(p)]);
  const byCty = Object.entries(cty).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'pl'));
  const byYr = Object.entries(yrs).sort((a, b) => a[0] - b[0]);
  $('#stbox').innerHTML = `<div class="card"><h3>Najwięcej złotych medali</h3>${bars(top)}</div>
    <div class="card"><h3>Złote medale według kraju</h3>${bars(byCty)}</div>
    <div class="card"><h3>Złote medale w kolejnych edycjach</h3>${bars(byYr)}</div>`;
}

/* ---------- obserwowani, filtr kraju, cofanie, losowy zawodnik ---------- */
const isFav = p => favs.includes(p.id);
const starBtn = p => `<button type="button" class="star${isFav(p) ? ' on' : ''}" data-f="${esc(p.id)}" aria-pressed="${isFav(p)}" aria-label="Obserwuj: ${esc(p.name)}">${isFav(p) ? '★' : '☆'}</button>`;
function toggleFav(id) {
  favs = favs.includes(id) ? favs.filter(x => x !== id) : [...favs, id];
  try { localStorage.setItem(FAVKEY, JSON.stringify(favs)); } catch (e) { /* brak dostępu do localStorage */ }
  render();
}
function fillCountries() {
  const cs = [...new Set(db.map(p => p.country))].sort((a, b) => a.localeCompare(b, 'pl')), cur = $('#cty').value;
  $('#cty').innerHTML = '<option value="">Wszystkie kraje</option>' + cs.map(c => `<option>${esc(c)}</option>`).join('');
  $('#cty').value = cs.includes(cur) ? cur : '';
}
let undo = null;
const snap = () => { undo = JSON.stringify(db); };
function undoLast() {
  if (!undo) return say('Brak zmian do cofnięcia.');
  db = JSON.parse(undo); undo = null;
  if (!persist()) return say('Błąd zapisu danych w przeglądarce.');
  fillCategories(); renderAdmin(); render(); say('Cofnięto ostatnią zmianę.', true);
}

/* ---------- start ---------- */
function init() {
  try { load(); } catch (e) { $('#msg').textContent = 'Błąd: nie udało się wczytać rankingu.'; return; }
  fillCategories(); readHash(); render();
  ['#q', '#yr'].forEach(s => $(s).addEventListener('input', render));
  ['#cat', '#srt', '#cty', '#favOnly'].forEach(s => $(s).addEventListener('change', render));
  $('#resetFilters').addEventListener('click', () => { $('#q').value = ''; $('#yr').value = ''; $('#cat').value = ''; $('#srt').value = 'pos'; $('#cty').value = ''; $('#favOnly').checked = false; render(); });
  $('#csvBtn').addEventListener('click', exportCsv);
  document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => showTab(b.dataset.tab)));
  document.addEventListener('click', e => { const b = e.target.closest('.pl'); if (b) openProfile(b.dataset.p); const s = e.target.closest('.star'); if (s) toggleFav(s.dataset.f); });
  $('#rndBtn').addEventListener('click', () => { if (db.length) openProfile(db[Math.floor(Math.random() * db.length)].id); });
  document.addEventListener('keydown', e => { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); showTab('ranking'); $('#q').focus(); } });
  $('#profClose').addEventListener('click', () => $('#prof').close());
  $('#prof').addEventListener('click', e => { if (e.target === e.currentTarget) e.currentTarget.close(); });
  $('#adminBtn').addEventListener('click', () => {
    if (!isAdmin) { if (prompt('Hasło administratora:') !== ADMIN_PASS) return; isAdmin = true; $('#adminBtn').innerHTML = '<i class="fa-solid fa-lock-open"></i> Zamknij panel'; $('#admin').hidden = false; renderAdmin(); showLog(); }
    else { isAdmin = false; $('#admin').hidden = true; $('#adminBtn').innerHTML = '<i class="fa-solid fa-lock"></i> Panel administratora'; }
  });
  $('#saveBtn').addEventListener('click', savePlayer);
  $('#clearBtn').addEventListener('click', () => { clearForm(); say(''); });
  $('#undoBtn').addEventListener('click', undoLast);
  $('#statsBtn').addEventListener('click', stats);
  $('#backupBtn').addEventListener('click', backup);
  $('#verifyBtn').addEventListener('click', verify);
  $('#restoreBtn').addEventListener('click', () => $('#restoreFile').click());
  $('#restoreFile').addEventListener('change', e => { if (e.target.files[0]) restore(e.target.files[0]); });
  $('#resetBtn').addEventListener('click', () => { if (confirm('Przywrócić dane początkowe? Zmiany zostaną utracone.')) { snap(); db = seed(); persist(); fillCategories(); renderAdmin(); render(); } });
  $('#plist').addEventListener('click', e => {
    const ed = e.target.dataset.e, del = e.target.dataset.d;
    if (ed) { const p = db.find(x => x.id === ed); $('#f-id').value = p.id; $('#f-name').value = p.name; $('#f-country').value = p.country; $('#f-wiki').value = p.wiki || '';
      $('#f-wins').value = p.wins.map(w => `${w.year};${w.category};${w.medal}`).join('\n'); say('Edycja: ' + p.name, true); window.scrollTo({ top: $('#admin').offsetTop, behavior: 'smooth' }); }
    if (del && confirm('Usunąć zawodnika?')) { snap(); db = db.filter(x => x.id !== del); persist(); fillCategories(); renderAdmin(); render(); }
  });
}
document.addEventListener('DOMContentLoaded', init);
