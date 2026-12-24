/* Trae los productos de AD NAT Costa Rica a Automecanix.
   Uso: node herramientas/importar-productos.js <carpeta del repo adnat-web>
   Lee js/productos-data.js e img/p de AD NAT. Escribe js/productos-data.js y assets/productos. */
const fs = require('fs'), path = require('path');
const origen = process.argv[2]; if (!origen) { console.error('Falta la carpeta de adnat-web'); process.exit(1); }
const aqui = path.join(__dirname, '..');
const P = new Function(fs.readFileSync(path.join(origen, 'js/productos-data.js'), 'utf8') + ';return PRODUCTOS')();

/* Solo estas líneas. El equipo de taller y las demás quedan por fuera. */
const LINEAS = ['llantas', 'baterias', 'lubricantes', 'filtros', 'motopartes', 'mangueras'];
/* Mayoreo: presentaciones que no se ofrecen, y datos que solo interesan a quien revende. */
const MAYOREO = /^(Barril|Tambor|Contenedor)\b/;
const OCULTOS = new Set(['Rollo']);
const texto = s => typeof s === 'string' ? s.replace(/\bPowermax\b/g, 'PowerMax').replace(/\bConfirme\b/g, 'Confirma') : s;

const k = [], m = [], p = [], modelo = new Map(), dato = new Map(), fotos = new Set(), fuera = [];
const indice = (mapa, lista, clave, valor) => { if (!mapa.has(clave)) { mapa.set(clave, lista.length); lista.push(valor); } return mapa.get(clave); };
for (const x of P.p) {
  const o = P.m[x.m];
  if (!x.p.includes('c') || !LINEAS.includes(o.c)) continue;
  const enCR = (x.v || []).filter(v => v[1].includes('c')).map(v => v[0]), v = enCR.filter(n => !MAYOREO.test(n));
  if (enCR.length && !v.length) { fuera.push(`${o.b} ${o.n}`); continue; }
  const im = indice(modelo, m, x.m, Object.fromEntries(Object.entries(o).map(([c, d]) => [c, c === 'f' ? d.map(texto) : c === 'g' ? d : texto(d)])));
  if (o.g) fotos.add(o.g);
  const e = x.e.filter(([i]) => !OCULTOS.has(P.k[i])).map(([i, d]) => [indice(dato, k, i, P.k[i]), d]);
  p.push({i: x.i, m: im, e, ...(x.t && {t: x.t}), ...(v.length && {v})});
}

const filas = a => '[\n' + a.map(x => JSON.stringify(x)).join(',\n') + '\n]';
fs.writeFileSync(path.join(aqui, 'js/productos-data.js'), `/* Archivo generado por herramientas/importar-productos.js; no lo edites a mano.
   k: nombres de los datos. m: modelos {b marca, n nombre, c categoría, u uso, d descripción, f ventajas, g foto, r nota de la foto}.
   p: productos {i dirección, m modelo, t medida, e datos, v presentaciones}. */
const PRODUCTOS = {
k:${JSON.stringify(k)},
m:${filas(m)},
p:${filas(p)}
};
`);
const destino = path.join(aqui, 'assets/productos');
fs.rmSync(destino, {recursive: true, force: true}); fs.mkdirSync(destino, {recursive: true});
for (const g of fotos) fs.copyFileSync(path.join(origen, 'img/p', g + '.webp'), path.join(destino, g + '.webp'));

const cuenta = {}; for (const x of p) cuenta[m[x.m].c] = (cuenta[m[x.m].c] || 0) + 1;
console.log(p.length, 'productos', cuenta, fotos.size, 'fotos');
console.log(fuera.length, 'solo vienen en presentación de mayoreo y quedan por fuera:\n  ' + fuera.join('\n  '));
