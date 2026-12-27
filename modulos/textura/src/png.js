/* png.js — escreve PNG só com conta inteira, sem o zlib do Node: cada versão do zlib comprime de um jeito, e o mesmo desenho sairia com outro sha256 no servidor.
   A imagem de até 256 cores opacas sai com paleta; as outras, em RGB, ou em RGBA quando há transparência. O arquivo é o PNG comum, que todo leitor abre. */
import { ErroDeTextura } from './erro.js';

const TABELA_CRC = Uint32Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
function crc32(bytes) { let c = 0xffffffff; for (const b of bytes) c = TABELA_CRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function adler32(bytes) { let a = 1, b = 0; for (const x of bytes) { a = (a + x) % 65521; b = (b + a) % 65521; } return ((b << 16) | a) >>> 0; }
const doBigEndian = (n) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];

/* ---- deflate (RFC 1951) ---- */
const BASE_DO_TAMANHO = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
const EXTRA_DO_TAMANHO = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const BASE_DA_DISTANCIA = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
const EXTRA_DA_DISTANCIA = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
const ORDEM_DOS_TAMANHOS = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
const JANELA = 32768, MAIOR = 258, TENTATIVAS = 96, SIMBOLOS_POR_BLOCO = 16384;
const faixaDe = (bases, v) => { let k = bases.length - 1; while (bases[k] > v) k -= 1; return k; };

/* os símbolos: um byte, ou o par [tamanho, distância] de um trecho que já passou, guardado como tamanho * 65536 + distância */
function repeticoes(d) {
  const ultimo = new Int32Array(65536).fill(-1), anterior = new Int32Array(d.length), saida = []; const chave = (i) => ((d[i] << 8) ^ (d[i + 1] << 4) ^ d[i + 2]) & 65535;
  const guardar = (i) => { if (i + 2 < d.length) { const k = chave(i); anterior[i] = ultimo[k]; ultimo[k] = i; } };
  const achar = (i) => {
    let melhor = 2, onde = 0; const teto = Math.min(MAIOR, d.length - i); if (teto < 3) return null;
    for (let j = ultimo[chave(i)], n = 0; j >= 0 && i - j <= JANELA && n < TENTATIVAS; j = anterior[j], n += 1) {
      if (d[j + melhor] !== d[i + melhor]) continue; let t = 0; while (t < teto && d[j + t] === d[i + t]) t += 1; if (t > melhor) { melhor = t; onde = i - j; if (t === teto) break; }
    }
    return onde ? [melhor, onde] : null;
  };
  for (let i = 0; i < d.length;) {
    const r = achar(i); guardar(i);
    /* um byte solto agora, se a repetição que começa no byte seguinte é maior */
    if (!r || (r[0] < 32 && (achar(i + 1)?.[0] ?? 0) > r[0])) { saida.push(d[i]); i += 1; continue; }
    saida.push(r[0] * 65536 + r[1]); for (let k = 1; k < r[0]; k += 1) guardar(i + k); i += r[0];
  }
  return saida;
}
/* o tamanho do código de cada símbolo pela contagem dele, até `teto` bits. A contagem desce à metade até caber, e o empate vai pelo menor número */
function tamanhosDosCodigos(contagem, teto) {
  let c = [...contagem]; for (let k = 0; c.filter(Boolean).length < 2; k += 1) if (!c[k]) c[k] = 1;
  for (;;) {
    let ordem = 0; const nos = c.flatMap((n, s) => (n ? [{ n, s, ordem: ordem++ }] : [])); const fila = [...nos];
    while (fila.length > 1) { fila.sort((a, b) => a.n - b.n || a.ordem - b.ordem); const [a, b] = fila.splice(0, 2); fila.push({ n: a.n + b.n, a, b, ordem: ordem++ }); }
    const t = new Array(c.length).fill(0); let maior = 0; const descer = (no, f) => { if (no.a) { descer(no.a, f + 1); descer(no.b, f + 1); } else { t[no.s] = f; maior = Math.max(maior, f); } }; descer(fila[0], 0);
    if (maior <= teto) return t; c = c.map((n) => (n ? (n >> 1) + 1 : 0));
  }
}
function codigosDe(tamanhos) {
  const quantos = new Array(17).fill(0); for (const t of tamanhos) if (t) quantos[t] += 1; const proximo = [0]; let c = 0; for (let b = 1; b <= 16; b += 1) { c = (c + (b > 1 ? quantos[b - 1] : 0)) << 1; proximo[b] = c; }
  return tamanhos.map((t) => { if (!t) return 0; let v = proximo[t], r = 0; proximo[t] += 1; for (let b = 0; b < t; b += 1) { r = (r << 1) | (v & 1); v >>= 1; } return r; });
}
export function comprimir(d) {
  const saida = []; let guarda = 0, tem = 0; const bits = (v, n) => { for (let k = 0; k < n; k += 1) { guarda |= ((v >>> k) & 1) << tem; tem += 1; if (tem === 8) { saida.push(guarda); guarda = tem = 0; } } };
  const simbolos = repeticoes(d);
  for (let de = 0; de === 0 || de < simbolos.length; de += SIMBOLOS_POR_BLOCO) {
    const bloco = simbolos.slice(de, de + SIMBOLOS_POR_BLOCO), literais = new Array(286).fill(0), distancias = new Array(30).fill(0); literais[256] = 1;
    for (const s of bloco) if (s < 65536) literais[s] += 1; else { literais[257 + faixaDe(BASE_DO_TAMANHO, s >>> 16)] += 1; distancias[faixaDe(BASE_DA_DISTANCIA, s & 65535)] += 1; }
    const tl = tamanhosDosCodigos(literais, 15), td = tamanhosDosCodigos(distancias, 15), cl = codigosDe(tl), cd = codigosDe(td); let nl = 286, nd = 30; while (nl > 257 && !tl[nl - 1]) nl -= 1; while (nd > 1 && !td[nd - 1]) nd -= 1;
    /* os tamanhos dos dois códigos, encurtados: 16 repete o anterior, 17 e 18 são trechos de zero */
    const todos = [...tl.slice(0, nl), ...td.slice(0, nd)], curtos = [];
    for (let i = 0; i < todos.length;) {
      let n = 1; while (i + n < todos.length && todos[i + n] === todos[i]) n += 1;
      if (todos[i] === 0 && n >= 3) { const q = Math.min(n, 138); curtos.push(q > 10 ? [18, q - 11, 7] : [17, q - 3, 3]); i += q; } else if (todos[i] && n >= 4) { const q = Math.min(n - 1, 6); curtos.push([todos[i], 0, 0], [16, q - 3, 2]); i += q + 1; } else { curtos.push([todos[i], 0, 0]); i += 1; }
    }
    const usados = new Array(19).fill(0); for (const [s] of curtos) usados[s] += 1; const tc = tamanhosDosCodigos(usados, 7), cc = codigosDe(tc); let nc = 19; while (nc > 4 && !tc[ORDEM_DOS_TAMANHOS[nc - 1]]) nc -= 1;
    bits(de + SIMBOLOS_POR_BLOCO >= simbolos.length ? 1 : 0, 1); bits(2, 2); bits(nl - 257, 5); bits(nd - 1, 5); bits(nc - 4, 4); for (let k = 0; k < nc; k += 1) bits(tc[ORDEM_DOS_TAMANHOS[k]], 3); for (const [s, v, n] of curtos) { bits(cc[s], tc[s]); bits(v, n); }
    for (const s of bloco) {
      if (s < 65536) { bits(cl[s], tl[s]); continue; } const t = s >>> 16, x = s & 65535, kt = faixaDe(BASE_DO_TAMANHO, t), kd = faixaDe(BASE_DA_DISTANCIA, x);
      bits(cl[257 + kt], tl[257 + kt]); bits(t - BASE_DO_TAMANHO[kt], EXTRA_DO_TAMANHO[kt]); bits(cd[kd], td[kd]); bits(x - BASE_DA_DISTANCIA[kd], EXTRA_DA_DISTANCIA[kd]);
    }
    bits(cl[256], tl[256]);
  }
  if (tem) saida.push(guarda);
  return Uint8Array.from([0x78, 0x9c].concat(saida, doBigEndian(adler32(d))));
}

/* ---- PNG ---- */
/* o filtro de cada linha: o que deixa a menor soma dos bytes, lidos com sinal; o empate fica com o primeiro */
function filtrar(dados, linhas, passo, canais) {
  const saida = new Uint8Array(linhas * (passo + 1)), vazia = new Uint8Array(passo);
  for (let y = 0; y < linhas; y += 1) {
    const l = dados.subarray(y * passo, (y + 1) * passo), cima = y ? dados.subarray((y - 1) * passo, y * passo) : vazia; let melhor = null, nota = Infinity;
    for (let f = 0; f < 5; f += 1) {
      const t = new Uint8Array(passo); let soma = 0;
      for (let x = 0; x < passo; x += 1) {
        const a = x >= canais ? l[x - canais] : 0, b = cima[x], c = x >= canais ? cima[x - canais] : 0; let p = 0;
        if (f === 1) p = a; else if (f === 2) p = b; else if (f === 3) p = (a + b) >> 1; else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); p = pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
        t[x] = l[x] - p; soma += t[x] < 128 ? t[x] : 256 - t[x];
      }
      if (soma < nota) { nota = soma; melhor = [f, t]; }
    }
    saida[y * (passo + 1)] = melhor[0]; saida.set(melhor[1], y * (passo + 1) + 1);
  }
  return saida;
}
const bloco = (nome, dados) => { const corpo = Uint8Array.from([...nome].map((c) => c.charCodeAt(0)).concat(Array.from(dados))); return [...doBigEndian(dados.length), ...corpo, ...doBigEndian(crc32(corpo))]; };

/** Os bytes do PNG de `{ largura, altura, rgba }`, os mesmos em toda máquina. */
export function pngInteiro({ largura, altura, rgba }) {
  if (!Number.isInteger(largura) || !Number.isInteger(altura) || largura < 1 || altura < 1 || rgba?.length !== largura * altura * 4) throw new ErroDeTextura(`a imagem de ${largura} por ${altura} precisa de ${largura * altura * 4} bytes em rgba, e veio com ${rgba?.length}`);
  const n = largura * altura, cores = new Map(); let opaca = true; for (let i = 0; i < n; i += 1) { if (rgba[4 * i + 3] !== 255) opaca = false; const c = (rgba[4 * i] << 16) | (rgba[4 * i + 1] << 8) | rgba[4 * i + 2]; if (cores.size <= 256 && !cores.has(c)) cores.set(c, cores.size); }
  const comPaleta = opaca && cores.size <= 256, canais = comPaleta ? 1 : opaca ? 3 : 4, dados = new Uint8Array(n * canais);
  for (let i = 0; i < n; i += 1) if (comPaleta) dados[i] = cores.get((rgba[4 * i] << 16) | (rgba[4 * i + 1] << 8) | rgba[4 * i + 2]); else for (let c = 0; c < canais; c += 1) dados[i * canais + c] = rgba[4 * i + c];
  /* o índice da paleta não é uma quantidade, e a diferença entre vizinhos não o encurta: a linha vai sem filtro */
  let linhas; if (comPaleta) { linhas = new Uint8Array(altura * (largura + 1)); for (let y = 0; y < altura; y += 1) linhas.set(dados.subarray(y * largura, (y + 1) * largura), y * (largura + 1) + 1); } else linhas = filtrar(dados, altura, largura * canais, canais);
  return Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10].concat(
    bloco('IHDR', [...doBigEndian(largura), ...doBigEndian(altura), 8, comPaleta ? 3 : opaca ? 2 : 6, 0, 0, 0]),
    comPaleta ? bloco('PLTE', [...cores.keys()].flatMap((c) => [c >> 16, (c >> 8) & 255, c & 255])) : [], bloco('IDAT', comprimir(linhas)), bloco('IEND', []),
  ));
}
