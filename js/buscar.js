/* Cómo se lee lo que la gente escribe al buscar: medidas, viscosidades y palabras. */
const BUSCAR = (() => {
  const plain = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/×/g, 'X').replace(/[–−]/g, '-').replace(/,/g, '.');
  /* 205/55R16, 205 55 16 y 31x10.50R15 quedan como "205 55 16" y "31 10.5 15" */
  const nums = s => s.replace(/(\d)\s*(?:\/|X|-|Z?R(?:F)?-?|B-?)\s*(?=\d)/g, '$1 ').replace(/(\d+\.\d*?)0+(?!\d)/g, '$1').replace(/\.(?!\d)/g, ' ');
  const visc = s => s.replace(/\b(\d{1,2})W[\s/-]?(\d{2})\b/g, '$1W$2');
  const stem = w => w.length > 4 && /[A-Z]S$/.test(w) ? w.replace(/([BCDFGJLNRZ])ES$|S$/, '$1') : w;
  const toks = s => (nums(visc(s)).match(/[A-Z0-9.]+/g) || []);
  const STOP = new Set('DE LA EL LOS LAS UN UNA Y O EN CON PARA POR DEL AL A'.split(' '));
  const KMH = {L: 120, M: 130, N: 140, P: 150, Q: 160, R: 170, S: 180, T: 190, H: 210, V: 240, W: 270, Y: 300};
  /* separa las medidas, que se buscan completas y en orden, de las demás palabras; 91V o 121/118S junto a una medida es el índice de carga y velocidad */
  function separar(q) {
    let s = plain(q).replace(/\bTURMAN FLEX\b/g, 'TURMANFLEX'), ind = null; const med = [];
    s = s.replace(/(^|[^\d.A-Z])(\d+(?:\.\d+)?(?:\s*(?:\/|X|-|Z?R|B)\s*-?\s*\d+(?:\.\d+)?)+|\d{3} \d{2} \d{2}(?:\.5)?)(?![\dA-Z])/g, (m, a, x) => { med.push(' ' + nums(x).trim().replace(/\s+/g, ' ')); return a; });
    s = s.replace(/(^|\s)(\d{3})(\d{2})(\d{2})(?=\s|$)/g, (_, a, x, y, z) => { med.push(` ${x} ${y} ${z}`); return a; });
    if (med.length) s = s.replace(/(^|\s)(\d{2,3})(?:\/\d{2,3})?([LMNPQRSTHVWY])(?=\s|$)/, (_, a, c, v) => { ind = {c: +c, v: KMH[v]}; return a; });
    return {med, ws: toks(s).filter(w => !STOP.has(w)).map(stem), ind};
  }
  return {plain, nums, toks, stem, separar};
})();
