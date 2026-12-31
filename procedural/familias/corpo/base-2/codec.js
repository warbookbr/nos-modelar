/* codec.js — a malha da base 2 em binário. A forma é resultado de meses de edição acumulada (gaiola escrita ponto a ponto, mãos, pés, cabeça e reduções ajustadas por
 * procura) e não cabe em código curto, por isso vai como dado. Aqui é sem perda: a malha decodificada escreve o mesmo JSON, byte a byte, que a codificada.
 *
 * Formato: 4 bytes com o tamanho do cabeçalho, o cabeçalho JSON (contagens, nomes e anéis) e as seções, cada uma com o tamanho em bytes no cabeçalho.
 * Posição e peso vão em inteiros de 1e-4; o número que não é múltiplo de 1e-4 (as mãos giradas, os pesos ajustados) vai à parte, em 8 bytes. */
const CASAS = 1e4;
const TIPOS = { u8: Uint8Array, u16: Uint16Array, i16: Int16Array, i32: Int32Array, u32: Uint32Array, f64: Float64Array };

/* inteiros de 1e-4, com a diferença para o de `passo` posições atrás, que comprime melhor, e a lista dos que o inteiro não devolve */
function inteiros(valores, passo) {
  const q = new Int32Array(valores.length), onde = [], quanto = [];
  valores.forEach((x, i) => { q[i] = Math.round(x * CASAS); if (q[i] / CASAS !== x) { onde.push(i); quanto.push(x); } });
  return { d: Int32Array.from(q, (x, i) => x - (i < passo ? 0 : q[i - passo])), onde: Uint32Array.from(onde), quanto: Float64Array.from(quanto) };
}
function reais({ d, onde, quanto }, passo) {
  const q = Int32Array.from(d); for (let i = passo; i < q.length; i += 1) q[i] += q[i - passo];
  const l = Array.from(q, (x) => x / CASAS); onde.forEach((i, k) => { l[i] = quanto[k]; }); return l;
}
const emTres = (l) => Array.from({ length: l.length / 3 }, (_, i) => [l[3 * i], l[3 * i + 1], l[3 * i + 2]]);

/** `malha` (`vertices`, `faces`, `pesos` em Map, `zonas`, `vincos`, `aneis`, `normais`) em um `Uint8Array`. */
export function codificar(malha) {
  const { vertices, faces, pesos, zonas, vincos, aneis, normais } = malha;
  const ossos = [...new Set(pesos.flatMap((w) => [...w.keys()]))], nomesDeZona = [...new Set(zonas)], angulos = [...new Set(vincos)];
  const P = inteiros(vertices.flat(), 3), W = inteiros(pesos.flatMap((w) => [...w.values()]), 1);
  /* a normal é por canto, mas quase sempre uma por ponto: guarda a do ponto e, à parte, os cantos que diferem */
  const doPonto = new Int16Array(3 * vertices.length), visto = new Uint8Array(vertices.length), difere = new Uint8Array(3 * faces.length), outras = [];
  faces.forEach((f, i) => f.forEach((v, k) => {
    const n = normais[i][k].map((x) => { const q = Math.round(x * CASAS); if (q / CASAS !== x) throw new Error(`base-2: a normal ${x} não cabe em 1e-4`); return q; });
    if (!visto[v]) { visto[v] = 1; doPonto.set(n, 3 * v); } else if (n.some((x, e) => x !== doPonto[3 * v + e])) { difere[3 * i + k] = 1; outras.push(...n); }
  }));
  const F = faces.flat();
  const secoes = {
    p: ['i32', P.d], pOnde: ['u32', P.onde], pQuanto: ['f64', P.quanto], f: ['i32', Int32Array.from(F, (x, i) => x - (i < 3 ? 0 : F[i - 3]))],
    quantos: ['u8', Uint8Array.from(pesos, (w) => w.size)], osso: ['u8', Uint8Array.from(pesos.flatMap((w) => [...w.keys()]), (n) => ossos.indexOf(n))],
    w: ['i32', W.d], wOnde: ['u32', W.onde], wQuanto: ['f64', W.quanto],
    zona: ['u8', Uint8Array.from(zonas, (z) => nomesDeZona.indexOf(z))], vinco: ['u8', Uint8Array.from(vincos, (a) => angulos.indexOf(a))],
    normal: ['i16', doPonto], difere: ['u8', difere], outras: ['i16', Int16Array.from(outras)],
  };
  const cabeca = new TextEncoder().encode(JSON.stringify({ ossos, zonas: nomesDeZona, angulos, aneis, secoes: Object.entries(secoes).map(([nome, [tipo, l]]) => [nome, tipo, l.length]) }));
  const partes = [new Uint8Array(Uint32Array.of(cabeca.length).buffer), cabeca, ...Object.values(secoes).map(([, l]) => new Uint8Array(l.buffer, l.byteOffset, l.byteLength))];
  const saida = new Uint8Array(partes.reduce((s, x) => s + x.length, 0)); partes.reduce((i, x) => { saida.set(x, i); return i + x.length; }, 0); return saida;
}

/** O inverso de `codificar`. Os pontos das máquinas em uso são little-endian, como os dados gravados. */
export function decodificar(bytes) {
  const tudo = Uint8Array.from(bytes), tamanho = new DataView(tudo.buffer).getUint32(0, true);
  const c = JSON.parse(new TextDecoder().decode(tudo.subarray(4, 4 + tamanho))), s = {}; let i = 4 + tamanho;
  for (const [nome, tipo, quantos] of c.secoes) { const T = TIPOS[tipo], fim = i + quantos * T.BYTES_PER_ELEMENT; s[nome] = new T(tudo.slice(i, fim).buffer); i = fim; }
  const F = Int32Array.from(s.f); for (let k = 3; k < F.length; k += 1) F[k] += F[k - 3];
  const faces = emTres(F), W = reais({ d: s.w, onde: s.wOnde, quanto: s.wQuanto }, 1);
  let j = 0; const pesos = Array.from(s.quantos, (q) => new Map(Array.from({ length: q }, () => { const par = [c.ossos[s.osso[j]], W[j]]; j += 1; return par; })));
  let o = 0; const normais = faces.map((f, k) => f.map((v, e) => { const l = s.difere[3 * k + e] ? s.outras.subarray(o, o += 3) : s.normal.subarray(3 * v, 3 * v + 3); return [l[0] / CASAS, l[1] / CASAS, l[2] / CASAS]; }));
  return { vertices: emTres(reais({ d: s.p, onde: s.pOnde, quanto: s.pQuanto }, 3)), faces, pesos, zonas: Array.from(s.zona, (z) => c.zonas[z]), vincos: Array.from(s.vinco, (a) => c.angulos[a]), aneis: c.aneis, normais };
}
