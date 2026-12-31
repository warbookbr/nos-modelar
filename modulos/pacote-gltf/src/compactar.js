/* compactar.js — tipos menores para os atributos que o glTF lê igual: normal em 16 bits com sinal (KHR_mesh_quantization), coordenada de
   imagem e peso em 16 bits sem sinal (do próprio glTF), e peso em 8 bits no perfil que precisa do tamanho. Só a precisão muda, muito abaixo do que se vê; posição e índice ficam. A mesma
   conta serve à gravação e à ida e volta, que compara a entrada já arredondada. */
import { lerAcessor } from './documento.js';

export const QUANTIZACAO = 'KHR_mesh_quantization';
const FLOAT = 5126, CURTO = 5122, SEM_SINAL = 5123, BYTE = 5121;
const TIPOS = { normal: [Int16Array, CURTO, 32767], uv: [Uint16Array, SEM_SINAL, 65535], peso: [Uint16Array, SEM_SINAL, 65535], peso8: [Uint8Array, BYTE, 255] };

/* o peso de cada vértice continua somando 1: o que o arredondamento deixa vai para as maiores sobras */
function pesos(v, escala) {
  const x = v.map((w) => w * escala), u = x.map(Math.floor);
  let falta = escala - u.reduce((a, b) => a + b, 0);
  for (const i of x.map((w, k) => [w - u[k], k]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map((p) => p[1])) { if (falta <= 0) break; u[i] += 1; falta -= 1; }
  return u;
}

/** O que se pode compactar neste documento, decidido pelo arquivo inteiro; com `pesos8`, o peso vai em 8 bits. */
export function planoDe(doc, { pesos8 = false } = {}) {
  const prims = (doc.json.meshes ?? []).flatMap((m) => m.primitives), plano = new Map();
  for (const k of new Set(prims.flatMap((p) => Object.keys(p.attributes)))) {
    const lidos = prims.filter((p) => k in p.attributes).map((p) => lerAcessor(doc, p.attributes[k]));
    if (lidos.some((a) => a.componente !== FLOAT)) continue;
    if (k === 'NORMAL' && lidos.every((a) => a.dados.every((x) => Math.abs(x) <= 1))) plano.set(k, 'normal');
    else if (/^TEXCOORD_\d+$/.test(k) && lidos.every((a) => a.dados.every((x) => x >= 0 && x <= 1))) plano.set(k, 'uv');
    else if (k === 'WEIGHTS_0' && !prims.some((p) => 'WEIGHTS_1' in p.attributes) && lidos.every((a) => {
      for (let i = 0; i < a.dados.length; i += 4) if (!(Math.abs(a.dados[i] + a.dados[i + 1] + a.dados[i + 2] + a.dados[i + 3] - 1) <= 1e-3)) return false;
      return true;
    })) plano.set(k, pesos8 ? 'peso8' : 'peso');
  }
  return plano;
}

/** O acessor compactado; `erro` é o maior desvio de um número. Sem plano para ele, volta como veio. */
export function compactar(tipo, a) {
  if (!tipo) return { acessor: a, erro: 0 };
  const [Vetor, componente, escala] = TIPOS[tipo];
  const dados = new Vetor(a.dados.length);
  if (tipo.startsWith('peso')) for (let i = 0; i < a.dados.length; i += 4) dados.set(pesos([0, 1, 2, 3].map((c) => a.dados[i + c]), escala), i);
  else for (let i = 0; i < a.dados.length; i += 1) dados[i] = Math.round(a.dados[i] * escala);
  let erro = 0;
  for (let i = 0; i < a.dados.length; i += 1) erro = Math.max(erro, Math.abs(dados[i] / escala - a.dados[i]));
  return { acessor: { ...a, dados, componente, normalizado: true }, erro };
}
