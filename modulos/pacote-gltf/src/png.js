/* png.js — regrava o PNG de um pacote escolhendo o filtro das linhas pelo menor resultado, sem mudar ponto nenhum. Testa cada filtro na
   imagem inteira e o escolhido linha a linha; fica o menor, e o arquivo que veio quando nenhum é menor que ele. */
import { crc32, inflateSync } from 'node:zlib';
import { comprimir } from '../../textura/src/png.js';
import { sha256 } from './base.js';

const ASSINATURA = [137, 80, 78, 71, 13, 10, 26, 10];
const CANAIS = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };
const prever = (f, a, b, c) => {
  if (f === 0) return 0;
  if (f === 1) return a;
  if (f === 2) return b;
  if (f === 3) return (a + b) >> 1;
  const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
};

/* os pedaços do arquivo, e os pontos quando ele é um PNG de 8 bits sem entrelaçamento; null no que não se sabe regravar */
function abrirPng(bytes) {
  if (bytes.length < 33 || ASSINATURA.some((x, i) => bytes[i] !== x)) return null;
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), pedacos = [];
  for (let o = 8; o + 12 <= bytes.length; o += 12 + v.getUint32(o)) pedacos.push({ nome: String.fromCharCode(...bytes.subarray(o + 4, o + 8)), dados: bytes.subarray(o + 8, o + 8 + v.getUint32(o)), inteiro: bytes.subarray(o, o + 12 + v.getUint32(o)) });
  const ihdr = pedacos[0]?.dados;
  if (!ihdr || ihdr[8] !== 8 || ihdr[12] !== 0 || !CANAIS[ihdr[9]]) return null;
  const largura = v.getUint32(16), altura = v.getUint32(20), canais = CANAIS[ihdr[9]], passo = largura * canais;
  const cru = inflateSync(Buffer.concat(pedacos.filter((p) => p.nome === 'IDAT').map((p) => p.dados)));
  const pontos = new Uint8Array(passo * altura);
  for (let y = 0; y < altura; y += 1) {
    const f = cru[y * (passo + 1)];
    for (let x = 0; x < passo; x += 1) {
      const i = y * passo + x, a = x >= canais ? pontos[i - canais] : 0, b = y ? pontos[i - passo] : 0, c = y && x >= canais ? pontos[i - passo - canais] : 0;
      pontos[i] = cru[y * (passo + 1) + 1 + x] + prever(f, a, b, c);
    }
  }
  return { pedacos, pontos, altura, canais, passo };
}

/** Os pontos do PNG como o arquivo os guarda, sem filtro; null no que não se sabe ler. */
export const pontosDoPng = (bytes) => abrirPng(bytes)?.pontos ?? null;

function filtrar({ pontos, altura, canais, passo }, filtro) {
  const saida = new Uint8Array(altura * (passo + 1));
  for (let y = 0; y < altura; y += 1) {
    let melhor = null, nota = Infinity;
    for (const f of filtro === null ? [0, 1, 2, 3, 4] : [filtro]) {
      const linha = new Uint8Array(passo);
      let soma = 0;
      for (let x = 0; x < passo; x += 1) {
        const i = y * passo + x, a = x >= canais ? pontos[i - canais] : 0, b = y ? pontos[i - passo] : 0, c = y && x >= canais ? pontos[i - passo - canais] : 0;
        linha[x] = pontos[i] - prever(f, a, b, c);
        soma += linha[x] < 128 ? linha[x] : 256 - linha[x];
      }
      if (soma < nota) { nota = soma; melhor = [f, linha]; }
    }
    saida[y * (passo + 1)] = melhor[0];
    saida.set(melhor[1], y * (passo + 1) + 1);
  }
  return saida;
}

function pedaco(nome, dados) {
  const saida = new Uint8Array(12 + dados.length), v = new DataView(saida.buffer);
  v.setUint32(0, dados.length);
  saida.set([...nome].map((c) => c.charCodeAt(0)), 4);
  saida.set(dados, 8);
  v.setUint32(8 + dados.length, crc32(saida.subarray(4, 8 + dados.length)));
  return saida;
}

/* a mesma imagem passa aqui na gravação e nas duas pontas da ida e volta */
const feitos = new Map();

export function recomprimirPng(bytes) {
  const chave = sha256(bytes);
  if (feitos.has(chave)) return feitos.get(chave);
  const png = abrirPng(bytes);
  let saida = bytes;
  if (png) {
    let menor = null;
    for (const filtro of [null, 0, 1, 2, 3, 4]) {
      const dados = comprimir(filtrar(png, filtro));
      if (!menor || dados.length < menor.length) menor = dados;
    }
    const primeiro = png.pedacos.findIndex((p) => p.nome === 'IDAT');
    const partes = [Uint8Array.from(ASSINATURA), ...png.pedacos.flatMap((p, i) => (i === primeiro ? [pedaco('IDAT', menor)] : p.nome === 'IDAT' ? [] : [p.inteiro]))];
    const nova = new Uint8Array(Buffer.concat(partes));
    if (nova.length < bytes.length) saida = nova;
  }
  feitos.set(chave, saida);
  return saida;
}
