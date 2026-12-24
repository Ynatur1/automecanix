/* Automecanix · productos: buscador, filtros y ficha técnica.
   Los datos están en js/productos-data.js y la lectura de búsquedas en js/buscar.js. */
(() => {
const WA = '50660588972', PASO = 48;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const waLink = msg => 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
const track = (n, p) => { if (window.GA_ID && window.gtag) gtag('event', n, p || {}); };

/* ---------- catálogo ---------- */
const svg = d => `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
/* n nombre, s palabras con las que también se busca, i ícono, x filtro propio, corto y destaca: datos de la tarjeta y de la ficha */
const CATS = {
  llantas: {n: 'Llantas', s: 'llanta', x: ['Rin', 'Todos los rines'], corto: ['Índice de carga', 'Capas (PR)', 'Posición', 'Posición y uso', 'Terreno', 'Compuesto', 'Costado'], destaca: ['Índice de carga', 'Código de velocidad', 'Capas (PR)', 'Diámetro total aproximado', 'Rin'],
    i: svg('<circle cx="24" cy="24" r="19"/><circle cx="24" cy="24" r="10"/><circle cx="24" cy="24" r="3"/><path d="M24 14v7M24 27v7M14 24h7M27 24h7M24 5v4M24 39v4M5 24h4M39 24h4M10.6 10.6l2.8 2.8M34.6 34.6l2.8 2.8M37.4 10.6l-2.8 2.8M13.4 34.6l-2.8 2.8"/>')},
  lubricantes: {n: 'Lubricantes', s: 'lubricante aceite', x: ['Viscosidad', 'Todas las viscosidades'], corto: ['Base', 'API', 'Tipo'], destaca: ['Viscosidad', 'Grado', 'Tipo', 'API', 'ACEA', 'JASO', 'Base'],
    i: svg('<path d="M18 5h9v6l8 7v22a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3V17l6-6z"/><path d="M27 11h4l4 4v3M17 24h13v12H17z"/>')},
  baterias: {n: 'Baterías', s: 'bateria', x: ['Grupo', 'Todos los grupos'], corto: ['Arranque en frío', 'Capacidad', 'Polaridad'], destaca: ['Arranque en frío', 'Capacidad', 'Reserva de capacidad', 'Voltaje'],
    i: svg('<path d="M5 15h38v24H5zM10 15v-5h7v5M31 15v-5h7v5M11 25h8M30 25h8M34 21v8"/>')},
  filtros: {n: 'Filtros', s: 'filtro', x: ['Tipo', 'Todos los tipos'], corto: ['Vehículos'], destaca: ['Referencia', 'Alto', 'Diámetro exterior', 'Largo', 'Ancho'],
    i: svg('<path d="M12 12h24v26a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4zM10 6h28v6H10zM18 18v18M24 18v18M30 18v18"/>')},
  motopartes: {n: 'Partes de moto', s: 'moto repuesto', corto: ['Huecos', 'Sello'], destaca: ['Dientes', 'Huecos', 'Piñón trasero', 'Piñón delantero', 'Paso', 'Eslabones'],
    i: svg('<rect x="4" y="16" width="19" height="16" rx="8"/><rect x="25" y="16" width="19" height="16" rx="8"/><circle cx="12" cy="24" r="2.5"/><circle cx="36" cy="24" r="2.5"/><path d="M19 24h10"/>')},
  mangueras: {n: 'Mangueras y acoples', s: 'manguera acople conector', x: ['Norma', 'Todas las normas'], corto: ['Tipo de manguera', 'Presión máxima', 'Conexión', 'Norma'], destaca: ['Norma', 'Presión máxima', 'Tipo de manguera', 'Forma', 'Material', 'Conexión'],
    i: svg('<path d="M8 6v14a9 9 0 0 0 18 0v-2a7 7 0 0 1 14 0v24M4 6h8M4 12h8M36 36h8M36 42h8"/>')}
};
const USOS = {
  auto: 'Automóvil', suv: 'SUV y pickup', carga: 'Carga ligera y van', camion: 'Camión y bus', moto: 'Motocicleta', atv: 'ATV y UTV', agro: 'Agrícola',
  otr: 'Industrial y construcción', kart: 'Karting', bici: 'Bicicleta', trans: 'Transmisión y dirección', hidra: 'Hidráulicos y engranajes',
  refri: 'Refrigerantes', frenos: 'Frenos', grasa: 'Grasas', aditivo: 'Aditivos y cuidado',
  mhid: 'Mangueras hidráulicas', mind: 'Mangueras industriales', mneu: 'Mangueras neumáticas', ahid: 'Acoples hidráulicos', adap: 'Adaptadores hidráulicos',
  bronce: 'Adaptadores de bronce', rapido: 'Acoples rápidos', aind: 'Acoples industriales', gaza: 'Gazas y férulas'
};
const MARCAS = {
  dunlop: 'Dunlop', falken: 'Falken', maxxis: 'Maxxis', bkt: 'BKT', roadx: 'RoadX', aplus: 'Aplus', sumitomo: 'Sumitomo', chaoyang: 'Chaoyang',
  repsol: 'Repsol', mannol: 'Mannol', supers: 'SuperS', larsson: 'Larsson', turman: 'Turman', powermax: 'PowerMax', fullpower: 'Full Power',
  millard: 'Millard', crevon: 'Crevon', turmanflex: 'TurmanFlex', falko: 'Falko', jason: 'Jason'
};
const {plain, nums, toks, stem, separar} = BUSCAR;
const {k: DATO, m: MODELOS, p: TODOS} = PRODUCTOS;
const nombre = m => (m.n.toUpperCase().includes(MARCAS[m.b].toUpperCase()) ? '' : MARCAS[m.b] + ' ') + m.n;
const completo = p => nombre(p.m) + (p.t ? ' ' + p.t : '');
for (const p of TODOS) {
  p.m = MODELOS[p.m]; p.f = Object.fromEntries(p.e.map(([k, v]) => [DATO[k], v]));
  const t = plain([p.t || '', nombre(p.m), CATS[p.m.c].s, USOS[p.m.u] || '', /trasero/.test(p.m.n) ? 'corona' : '', p.m.u === 'refri' ? 'coolant anticongelante' : '', ...p.e.map(e => e[1]).filter(v => !/neumático|LT/.test(v))].join(' '));
  p.w = toks(t).map(stem);                                                      /* palabras */
  p.j = plain(completo(p)).replace(/[^A-Z0-9]/g, '');                           /* todo junto */
  p.s = ' ' + toks(plain([p.t, p.m.n, p.f.Medida].join(' '))).join(' ') + ' ';  /* medidas */
}
const porId = Object.fromEntries(TODOS.map(p => [p.i, p]));
function buscar(q) {
  const {med, ws} = separar(q);
  if (!med.length && !ws.length) return TODOS;
  const r = TODOS.filter(p => med.every(m => p.s.includes(m + ' ') || p.s.includes(m + '.')) && ws.every(w => p.w.some(x => /^[\d.]+$/.test(w) && w.length < 3 ? x === w : x.startsWith(w))));
  if (r.length) return r;
  const j = plain(q).replace(/[^A-Z0-9]/g, '');
  return j.length > 2 ? TODOS.filter(p => p.j.includes(j)) : r;
}
const orden = a => [...a].sort((x, y) => parseFloat(x) - parseFloat(y) || String(x).localeCompare(y, 'es', {numeric: true}));
/* sin búsqueda, primero una medida de cada modelo, para que no salga la misma foto repetida */
function variados(a) {
  const n = new Map(), c = Object.keys(CATS), cc = {};
  const v = a.map(p => { const i = n.get(p.m) || 0; n.set(p.m, i + 1); return [i, p]; }).sort((x, y) => x[0] - y[0]);
  /* y las categorías alternadas */
  return v.map(([i, p]) => [i * 1e5 + (cc[p.m.c] = (cc[p.m.c] || 0) + 1) * 10 + c.indexOf(p.m.c), p]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
}
const sinParentesis = v => v.split(' (')[0];
const DICE = {
  'Capas (PR)': v => v + ' capas', 'API': v => 'API ' + v, 'Huecos': v => v + ' huecos', 'Tipo de manguera': v => 'Para manguera ' + v,
  'Índice de carga': (v, p) => 'Carga ' + sinParentesis(v) + (p.f['Código de velocidad'] || '').charAt(0),
  'Vehículos': v => { const a = v.split('; ').map(x => x.split(': ')[0]); return 'Para ' + a.slice(0, 3).join(', ') + (a.length > 3 ? ' y más' : ''); }
};
const corto = p => CATS[p.m.c].corto.filter(k => p.f[k]).slice(0, 2).map(k => DICE[k] ? DICE[k](p.f[k], p) : p.f[k]).join(' · ');

/* ---------- estado: vive en la dirección, para poder compartirla ---------- */
const st = {q: '', cat: '', uso: '', marca: '', x: '', p: ''}; let ver = PASO;
const leer = () => {
  const u = new URLSearchParams(location.search);
  for (const k in st) st[k] = u.get(k) || '';
  if (!Object.hasOwn(CATS, st.cat)) st.cat = st.x = '';
  if (!Object.hasOwn(USOS, st.uso)) st.uso = '';
  if (!Object.hasOwn(MARCAS, st.marca)) st.marca = '';
  if (!Object.hasOwn(porId, st.p)) st.p = '';
};
const dir = o => { const u = new URLSearchParams(); for (const [k, v] of Object.entries(o)) if (v) u.set(k, v); const s = u.toString(); return 'productos.html' + (s ? '?' + s : ''); };
const extra = () => st.cat && CATS[st.cat].x;
const pasa = (p, no) => (no === 'cat' || !st.cat || p.m.c === st.cat) && (no === 'uso' || !st.uso || p.m.u === st.uso) && (no === 'marca' || !st.marca || p.m.b === st.marca) && (no === 'x' || !st.x || !extra() || p.f[extra()[0]] === st.x);

/* ---------- lista ---------- */
const foto = (m, pronto) => m.g ? `<img src="assets/productos/${m.g}.webp" alt="${esc(nombre(m))}"${pronto ? '' : ' loading="lazy"'} decoding="async">` : `<span class="sin">${CATS[m.c].i}</span>`;
const mensaje = (p, pres) => { const d = corto(p); return `Hola Automecanix, quiero cotizar: ${completo(p)}${d && p.m.c !== 'filtros' ? ` (${d.replace(/^Carga (?=\d)/, '')})` : ''}${pres ? ', ' + pres : ''}.`; };
const icono = '<svg aria-hidden="true"><use href="#i-wa"/></svg>';
const tarjeta = p => `<article class="pc"><div class="pf">${foto(p.m)}${p.m.r ? `<i class="rf">${/^il-/.test(p.m.g) ? 'Ilustración' : 'Foto de referencia'}</i>` : ''}</div>
  <div class="pt"><span class="br">${MARCAS[p.m.b]}</span><h3><a href="${esc(dir({p: p.i}))}" data-p="${p.i}">${p.t ? `${esc(p.t)} <small>${esc(p.m.n)}</small>` : esc(p.m.n)}</a></h3><span class="mt">${esc(corto(p))}</span></div>
  <a class="btn btn-navy btn-sm" target="_blank" rel="noopener" href="${esc(waLink(mensaje(p)))}" aria-label="Cotizar ${esc(completo(p))} por WhatsApp">${icono}Cotizar</a></article>`;
function filtros(base) {
  $('fCat').innerHTML = Object.keys(CATS).filter(c => c === st.cat || base.some(p => p.m.c === c)).map(c => `<button type="button" data-k="${c}" aria-pressed="${c === st.cat}">${CATS[c].i}<span>${CATS[c].n}</span></button>`).join('');
  const us = st.cat ? Object.keys(USOS).filter(u => u === st.uso || base.some(p => p.m.u === u && pasa(p, 'uso'))) : [];
  $('fUse').innerHTML = us.length > 1 || st.uso ? us.map(u => `<button type="button" data-k="${u}" aria-pressed="${u === st.uso}">${USOS[u]}</button>`).join('') : '';
  const op = (v, sel) => v.map(([k, n]) => `<option value="${esc(k)}"${k === sel ? ' selected' : ''}>${esc(n)}</option>`).join('');
  const bs = Object.keys(MARCAS).filter(b => b === st.marca || base.some(p => p.m.b === b && pasa(p, 'marca')));
  let h = bs.length > 1 || st.marca ? `<select data-s="marca" aria-label="Marca"><option value="">Todas las marcas</option>${op(bs.map(b => [b, MARCAS[b]]), st.marca)}</select>` : '';
  if (extra()) {
    const [k, t] = extra(), v = orden(new Set(base.filter(p => p.f[k] && (p.f[k] === st.x || pasa(p, 'x'))).map(p => p.f[k])));
    if (v.length > 1 || st.x) h += `<select data-s="x" aria-label="${k}"><option value="">${t}</option>${op(v.map(x => [x, k === 'Rin' ? 'Rin ' + x.replace(' pulgadas', '') : x]), st.x)}</select>`;
  }
  $('fSel').innerHTML = h;
}
function lista() {
  const q = st.q.trim(), base = buscar(q);
  filtros(base);
  let r = base.filter(p => pasa(p)); if (!q) r = variados(r);
  $('count').textContent = (r.length === 1 ? '1 producto' : r.length.toLocaleString('es-CR') + ' productos') + (q ? ` para “${q}”` : '');
  $('clear').hidden = !(q || st.cat || st.uso || st.marca || st.x);
  $('list').innerHTML = r.length ? `<div class="p-grid">${r.slice(0, ver).map(tarjeta).join('')}</div>`
    : `<div class="p-none"><h3>No encontramos ese producto</h3><p>Prueba solo con la medida o el modelo, o escríbenos y lo buscamos.</p><a class="btn btn-navy" target="_blank" rel="noopener" href="${esc(waLink(`Hola Automecanix, busco ${q || 'un producto'}.`))}">${icono}Preguntar por WhatsApp</a></div>`;
  $('more').hidden = r.length <= ver;
}

/* ---------- ficha técnica ---------- */
const partir = v => { const i = v.indexOf(' ('); return i > 0 ? [v.slice(0, i), v.slice(i + 2, -1)] : [v, '']; };
function ficha(p) {
  const m = p.m, v = p.v || [], c = CATS[m.c];
  const tiles = c.destaca.filter(k => p.f[k]).slice(0, 3);
  const filas = p.e.filter(([k]) => !(DATO[k] === 'Medida' && p.t) && DATO[k] !== 'Vehículos');
  const otras = TODOS.filter(x => x.m === m && x !== p), yo = TODOS.indexOf(p);
  /* las 40 más cercanas, en el orden del catálogo */
  const i0 = Math.max(0, Math.min(otras.filter(x => TODOS.indexOf(x) < yo).length - 20, otras.length - 40)), cerca = otras.slice(i0, i0 + 40);
  const rep = new Set(otras.map(x => x.t).concat(p.t).filter((t, i, a) => a.indexOf(t) !== i));
  const otra = x => { const d = rep.has(x.t) ? x.e.filter(([k, w]) => p.f[DATO[k]] !== w && DATO[k] !== 'Medida').map(e => partir(e[1])[0])[0] : ''; return `<a href="${esc(dir({p: x.i}))}" data-p="${x.i}">${esc(x.t || d || nombre(m))}${x.t && d ? ` <small>${esc(d)}</small>` : ''}</a>`; };
  $('ficha').innerHTML = `<article class="fx"><div class="wrap">
  <a class="p-link" href="${esc(dir({...st, p: ''}))}" id="volver">Volver a productos</a>
  <div class="fg">
    <figure class="ff">${foto(m, true)}${m.r ? `<figcaption>${m.r === 1 ? 'Imagen de referencia de la línea.' : esc(m.r)}</figcaption>` : ''}</figure>
    <div class="fi">
      <span class="fb">${[MARCAS[m.b], c.n, USOS[m.u]].filter(Boolean).join(' · ')}</span>
      <h1>${esc(m.n)}${p.t ? `<span>${esc(p.t)}</span>` : ''}</h1>
      <p class="fd">${esc(m.d)}</p>
      ${tiles.length ? `<dl class="ft">${tiles.map(k => { const [a, b] = partir(p.f[k]); return `<div><dt>${k}</dt><dd>${esc(a)}${b ? `<small>${esc(b)}</small>` : ''}</dd></div>`; }).join('')}</dl>` : ''}
      ${v.length ? `<fieldset class="elige"><legend>Presentación</legend>${v.map((x, i) => `<label><input type="radio" name="pres" value="${esc(x)}"${i ? '' : ' checked'}>${esc(x)}</label>`).join('')}</fieldset>` : ''}
      <a class="btn btn-gold" id="cotiza" target="_blank" rel="noopener" href="${esc(waLink(mensaje(p, v[0])))}">${icono}Cotizar por WhatsApp</a>
      <p class="fn">Te confirmamos precio y disponibilidad en tu sucursal. Revisa la medida o el grado en el manual de tu vehículo.</p>
    </div>
  </div>
  <div class="fs">
    ${filas.length ? `<section><h2>Especificaciones</h2><table>${filas.map(([k, x]) => `<tr><th scope="row">${DATO[k]}</th><td>${esc(x)}</td></tr>`).join('')}</table></section>` : ''}
    ${p.f['Vehículos'] ? `<section><h2>Vehículos</h2><dl class="veh">${p.f['Vehículos'].split('; ').map(x => { const [a, ...b] = x.split(': '); return `<div><dt>${esc(a)}</dt><dd>${esc(b.join(': '))}</dd></div>`; }).join('')}</dl></section>` : ''}
    ${m.f ? `<section><h2>Características</h2><ul>${m.f.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>` : ''}
  </div>
  ${otras.length ? `<section class="ot"><h2>Otras medidas de ${esc(m.n)}</h2><div>${cerca.map(otra).join('')}${cerca.length < otras.length ? `<a href="${esc(dir({cat: m.c, marca: m.b, q: m.n}))}">Ver todas</a>` : ''}</div></section>` : ''}
  </div></article>`;
  /* algunas fotos son pequeñas: no se agrandan tanto que se vean borrosas */
  const img = $('ficha').querySelector('.ff img'), tope = () => { img.style.maxHeight = Math.max(200, img.naturalHeight * 1.4) + 'px'; };
  if (img) { if (img.complete && img.naturalHeight) tope(); else img.addEventListener('load', tope); }
}

/* ---------- dibujar y navegar ---------- */
const TITULO = document.title; let vista = '';
function pintar() {
  const p = porId[st.p];
  if (p && vista !== p.i) track('view_item', {item_id: p.i, item_name: completo(p), item_category: CATS[p.m.c].n});
  vista = p ? p.i : '';
  $('lista').hidden = !!p; $('ficha').hidden = !p; $('q').value = st.q;
  document.title = p ? completo(p) + ' | Automecanix' : TITULO;
  if (p) ficha(p); else { $('ficha').innerHTML = ''; lista(); }
}
let scroll = 0, dentro = false, espera;
function ir(o, nueva) {
  clearTimeout(espera); Object.assign(st, o); if (!('p' in o)) ver = PASO;
  history[nueva ? 'pushState' : 'replaceState'](null, '', dir(st)); pintar();
}
const LIMPIO = {q: '', cat: '', uso: '', marca: '', x: ''};
$('find').addEventListener('submit', e => { e.preventDefault(); ir({q: $('q').value}); $('q').blur(); if (st.q) track('search', {search_term: st.q}); $('count').scrollIntoView({block: 'center'}); });
$('q').addEventListener('input', () => { clearTimeout(espera); espera = setTimeout(() => ir({q: $('q').value}), 180); });
$('try').addEventListener('click', e => { const b = e.target.closest('button'); if (b) ir({...LIMPIO, q: b.textContent}); });
for (const [el, k] of [['fCat', 'cat'], ['fUse', 'uso']]) $(el).addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const v = b.dataset.k, x = $(el).scrollLeft, nuevo = st[k] === v ? '' : v;
  ir(k === 'cat' ? {cat: nuevo, uso: '', x: '', marca: ''} : {uso: nuevo, x: ''});
  $(el).scrollLeft = x; $(el).querySelector(`[data-k="${v}"]`)?.focus({preventScroll: true});
});
$('fSel').addEventListener('change', e => { const k = e.target.dataset.s; ir({[k]: e.target.value}); $('fSel').querySelector(`[data-s="${k}"]`)?.focus({preventScroll: true}); });
$('clear').addEventListener('click', () => ir(LIMPIO));
$('more').addEventListener('click', () => { const d = ver; ver += PASO; lista(); $('list').querySelectorAll('.pc h3 a')[d]?.focus({preventScroll: true}); });
$('ficha').addEventListener('change', e => { if (e.target.name === 'pres') $('cotiza').href = waLink(mensaje(porId[st.p], e.target.value)); });
document.addEventListener('click', e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  const a = e.target.closest('[data-p]');
  if (a) { e.preventDefault(); if (!st.p) scroll = scrollY; dentro = true; ir({p: a.dataset.p}, true); scrollTo({top: 0, behavior: 'instant'}); }
  else if (e.target.closest('#volver')) { e.preventDefault(); ir({p: ''}, true); scrollTo({top: dentro ? scroll : 0, behavior: 'instant'}); }
});
addEventListener('popstate', () => { const f = st.p; leer(); pintar(); if (f && !st.p) scrollTo({top: scroll, behavior: 'instant'}); });
leer(); pintar();
const activa = $('fCat').querySelector('[aria-pressed=true]'); if (activa) $('fCat').scrollLeft = activa.offsetLeft - 24;

/* ---------- encabezado, enlaces y estadísticas, igual que en el inicio ---------- */
document.querySelectorAll('[data-wa]').forEach(a => { a.href = waLink(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
$('year').textContent = new Date().getFullYear();
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (!a) return;
  if (a.href.includes('wa.me/')) track('whatsapp_click', {link_location: a.closest('.pc') ? 'productos' : a.closest('#ficha') ? 'ficha' : (a.closest('[id]') || {}).id || 'pagina', link_text: (a.getAttribute('aria-label') || (a.id === 'cotiza' ? completo(porId[st.p]) : a.textContent)).trim().slice(0, 60)});
  else if (a.href.startsWith('tel:')) track('phone_click', {link_location: 'productos'});
}, true);
const cab = document.querySelector('.site-header'), menuBtn = document.querySelector('.menu-btn'), menu = $('nav-links');
const alBajar = () => cab.classList.toggle('scrolled', scrollY > 24); addEventListener('scroll', alBajar, {passive: true}); alBajar();
function setMenu(abre) {
  menu.classList.toggle('open', abre); menuBtn.setAttribute('aria-expanded', abre); menuBtn.setAttribute('aria-label', abre ? 'Cerrar menú' : 'Abrir menú');
  menuBtn.querySelector('use').setAttribute('href', abre ? '#i-close' : '#i-menu');
}
menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });
})();
