/* prancha-distancias.mjs — duas conferências de distância entre camadas que a especificação da prancha declara, em mm de
   mundo, sobre as mesmas polilinhas que o motor desenha. Não conhece objeto: conhece camada, vista e distância.

   `folgas: [{ entre: [a, b], folgaMinima, motivo, vista?, tolerancia? }]`: a menor distância entre as linhas das camadas
   a e b fica em `folgaMinima` ou mais, menos a `tolerancia` (0 se não for dada), que só cobre o arredondamento com que os
   pontos de uma camada foram escritos. A distância é a exata entre os segmentos (zero onde as linhas se cruzam), e uma linha que
   entra numa camada fechada fica a zero dela. Sem `vista`, vale em toda vista que tem as duas camadas.

   `faixas: [{ faixa: [dentro, fora], largura, tolerancia, motivo, vista?, trecho? }]`: ao longo da linha `dentro`,
   amostrada a cada PASSO_DA_FAIXA mm além dos vértices, a distância até a linha `fora` (uma camada ou a lista delas)
   fica em `largura` ± `tolerancia`. `trecho: { de, ate }` limita a medida à parte da linha de dentro entre dois pontos
   dela, no sentido em que os pontos dela foram dados (numa camada fechada, dando a volta pelo fim).

   Cada folga e cada faixa furada vira colisão do exame do desenho, com a vista, as camadas, o quanto e onde. Na
   lateral do carro low poly de base, o ombro do arco invadia a porta em 15 e 80 mm e a moldura da janela saiu com
   larguras diferentes, e só a pessoa viu (docs/modelar/banco-de-provas/carro-lowpoly-base-2026-12-18/TENTATIVAS.md). */
import * as G from './prancha-geometria.mjs';

export const PASSO_DA_FAIXA = 2;
/* Quanto um ponto do `trecho` pode ficar longe da linha de dentro, em mm. */
const TOLERANCIA_DO_TRECHO = 1;

const n = (v) => Number(v.toFixed(2));
const finito = (v) => typeof v === 'number' && Number.isFinite(v);
const ponto = (p) => Array.isArray(p) && p.length >= 2 && finito(p[0]) && finito(p[1]);
const texto = (v) => { try { return JSON.stringify(v) ?? String(v); } catch { return String(v); } };
const fmtPonto = (p) => `(${p.map(n).join(', ')})`;

const EXEMPLO_FOLGA = "{ entre: ['tampa', 'alca'], folgaMinima: 20, motivo: 'a alça não encosta na tampa' }";
const EXEMPLO_FAIXA = "{ faixa: ['visor', 'aro'], largura: 40, tolerancia: 2, motivo: 'o aro tem a mesma largura em volta do visor' }";
const CAMPOS_FOLGA = ['entre', 'folgaMinima', 'motivo', 'vista', 'tolerancia'];
const CAMPOS_FAIXA = ['faixa', 'largura', 'tolerancia', 'motivo', 'vista', 'trecho'];

/* A polilinha de uma camada já amostrada, fechada quando a camada é fechada. */
function linhaDe(c) {
  const pl = c.pl;
  if (!c.fechado || pl.length < 3) return pl;
  const [a, b] = [pl[0], pl.at(-1)];
  return a[0] === b[0] && a[1] === b[1] ? pl : [...pl, a];
}

function camadasDe(camadas, vista, nome) {
  return camadas.filter((c) => c.vista === vista && c.nome === nome);
}

/* As vistas em que todas as camadas nomeadas existem. */
function vistasCom(camadas, nomes) {
  const vistas = [...new Set(camadas.map((c) => c.vista))];
  return vistas.filter((v) => nomes.every((nome) => camadasDe(camadas, v, nome).length > 0));
}

function pontoNoSegmento(p, a, b) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const L = dx * dx + dy * dy;
  const t = L ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)) : 0;
  return { q: [a[0] + t * dx, a[1] + t * dy], t };
}

/* Menor distância entre dois segmentos, com o ponto de cada um onde ela acontece. */
function entreSegmentos(a, b, c, d) {
  const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  const [d1, d2, d3, d4] = [o(c, d, a), o(c, d, b), o(a, b, c), o(a, b, d)];
  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) {
    const t = d1 / (d1 - d2);
    const x = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
    return { distancia: 0, p: x, q: x };
  }
  let melhor = { distancia: Infinity };
  for (const [p, s0, s1, inverte] of [[a, c, d, false], [b, c, d, false], [c, a, b, true], [d, a, b, true]]) {
    const { q } = pontoNoSegmento(p, s0, s1);
    const dist = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (dist < melhor.distancia) melhor = inverte ? { distancia: dist, p: q, q: p } : { distancia: dist, p, q };
  }
  return melhor;
}

/* Menor distância entre duas polilinhas (exata, segmento a segmento), com os pontos. */
export function distanciaEntreLinhas(A, B) {
  let melhor = { distancia: Infinity, p: null, q: null };
  for (let i = 1; i < A.length; i += 1) {
    for (let j = 1; j < B.length; j += 1) {
      const r = entreSegmentos(A[i - 1], A[i], B[j - 1], B[j]);
      if (r.distancia < melhor.distancia) melhor = r;
    }
  }
  return melhor;
}

/* Distância de um ponto a um conjunto de polilinhas, com o ponto mais perto. */
function distanciaAoConjunto(p, linhas) {
  let melhor = { distancia: Infinity, q: null };
  for (const pl of linhas) {
    for (let k = 1; k < pl.length; k += 1) {
      const { q } = pontoNoSegmento(p, pl[k - 1], pl[k]);
      const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (d < melhor.distancia) melhor = { distancia: d, q };
    }
  }
  return melhor;
}

/* Comprimento acumulado de cada vértice e a posição, em comprimento, do ponto da linha mais perto de `p`. */
function acumulado(pl) {
  const s = [0];
  for (let k = 1; k < pl.length; k += 1) s.push(s[k - 1] + Math.hypot(pl[k][0] - pl[k - 1][0], pl[k][1] - pl[k - 1][1]));
  return s;
}
function posicaoNaLinha(pl, p) {
  const s = acumulado(pl);
  let melhor = { distancia: Infinity, s: 0 };
  for (let k = 1; k < pl.length; k += 1) {
    const { q, t } = pontoNoSegmento(p, pl[k - 1], pl[k]);
    const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (d < melhor.distancia) melhor = { distancia: d, s: s[k - 1] + t * (s[k] - s[k - 1]) };
  }
  return melhor;
}

/* Amostras da linha a cada `passo` mm de comprimento, com todos os vértices; só as de comprimento em [s0, s1]. */
function amostrarLinha(pl, passo, s0 = 0, s1 = Infinity) {
  const s = acumulado(pl);
  const saida = [];
  const em = (alvo) => {
    let k = 1;
    while (k < pl.length - 1 && s[k] < alvo) k += 1;
    const L = s[k] - s[k - 1];
    const t = L ? (alvo - s[k - 1]) / L : 0;
    return [pl[k - 1][0] + t * (pl[k][0] - pl[k - 1][0]), pl[k - 1][1] + t * (pl[k][1] - pl[k - 1][1])];
  };
  const fim = Math.min(s1, s.at(-1));
  const marcas = new Set([s0, fim, ...s.filter((v) => v > s0 && v < fim)]);
  for (let v = s0 + passo; v < fim; v += passo) marcas.add(v);
  for (const v of [...marcas].sort((a, b) => a - b)) saida.push(em(v));
  return saida;
}

/* A parte da linha de dentro que a faixa mede: inteira, ou de `trecho.de` a `trecho.ate` no sentido dos pontos. */
function partesDoTrecho(pl, fechada, trecho) {
  if (!trecho) return [[0, Infinity]];
  const total = acumulado(pl).at(-1);
  const de = posicaoNaLinha(pl, trecho.de).s;
  const ate = posicaoNaLinha(pl, trecho.ate).s;
  if (ate >= de) return [[de, ate]];
  if (!fechada) return [[ate, de]];
  return [[de, total], [0, ate]];
}

/* ------------------------------------------------------------ validação: o que veio, o que se espera e um exemplo */

/* Recebe as camadas já amostradas (com `pl`), para conferir que os pontos do `trecho` estão na linha de dentro. */
export function validarDistancias(spec, camadas) {
  const erros = [];
  const nomesNa = (v) => [...new Set(camadas.filter((c) => c.vista === v && c.nome).map((c) => c.nome))].join(', ') || 'nenhuma camada com nome';
  const vistaDeclarada = (onde, item, exemplo) => {
    if (item.vista === undefined) return true;
    if (typeof item.vista === 'string' && spec.vistas?.[item.vista]) return true;
    erros.push(`${onde}.vista: recebeu ${texto(item.vista)}; esperado o nome de uma vista declarada (${Object.keys(spec.vistas ?? {}).join(', ')}) ou nada; exemplo: ${exemplo}`);
    return false;
  };
  const existe = (onde, item, nomes, exemplo) => {
    if (item.vista !== undefined) {
      for (const nome of nomes) if (!camadasDe(camadas, item.vista, nome).length) erros.push(`${onde}: a camada ${texto(nome)} não existe na vista ${item.vista}; as camadas com nome dela são ${nomesNa(item.vista)}; exemplo: ${exemplo}`);
    } else if (!vistasCom(camadas, nomes).length) {
      erros.push(`${onde}: nenhuma vista tem as camadas ${nomes.map(texto).join(' e ')}; esperado nomes de camadas que estão numa mesma vista; exemplo: ${exemplo}`);
    }
  };
  const lista = (campo, exemplo) => {
    const v = spec[campo];
    if (v === undefined) return [];
    if (!Array.isArray(v)) { erros.push(`${campo}: recebeu ${texto(v)}; esperado uma lista; exemplo: ${campo}: [${exemplo}]`); return []; }
    return v;
  };
  const motivo = (onde, item, exemplo) => {
    if (typeof item.motivo !== 'string' || !item.motivo.trim()) erros.push(`${onde}.motivo: recebeu ${texto(item.motivo)}; esperado um texto que diga por que a distância é essa; exemplo: ${exemplo}`);
  };
  const camposDesconhecidos = (onde, item, campos, exemplo) => {
    const sobra = Object.keys(item).filter((k) => !campos.includes(k));
    if (sobra.length) erros.push(`${onde}: recebeu o campo ${sobra.join(', ')}, que não existe; esperado só ${campos.join(', ')}; exemplo: ${exemplo}`);
  };

  for (const [i, f] of lista('folgas', EXEMPLO_FOLGA).entries()) {
    const onde = `folgas[${i}]`;
    if (!f || typeof f !== 'object' || Array.isArray(f)) { erros.push(`${onde}: recebeu ${texto(f)}; esperado um objeto; exemplo: ${EXEMPLO_FOLGA}`); continue; }
    camposDesconhecidos(onde, f, CAMPOS_FOLGA, EXEMPLO_FOLGA);
    const nomesOk = Array.isArray(f.entre) && f.entre.length === 2 && f.entre.every((x) => typeof x === 'string' && x) && f.entre[0] !== f.entre[1];
    if (!nomesOk) erros.push(`${onde}.entre: recebeu ${texto(f.entre)}; esperado os nomes de duas camadas diferentes; exemplo: ${EXEMPLO_FOLGA}`);
    if (!finito(f.folgaMinima) || f.folgaMinima <= 0) erros.push(`${onde}.folgaMinima: recebeu ${texto(f.folgaMinima)}; esperado um número de mm maior que zero; exemplo: ${EXEMPLO_FOLGA}`);
    if (f.tolerancia !== undefined && (!finito(f.tolerancia) || f.tolerancia < 0 || !(f.tolerancia < f.folgaMinima))) erros.push(`${onde}.tolerancia: recebeu ${texto(f.tolerancia)}; esperado um número de mm, zero ou mais e menor que a folgaMinima, ou nada; exemplo: { entre: ['tampa', 'alca'], folgaMinima: 20, tolerancia: 0.1, motivo: '...' }`);
    motivo(onde, f, EXEMPLO_FOLGA);
    if (vistaDeclarada(onde, f, EXEMPLO_FOLGA) && nomesOk) existe(onde, f, f.entre, EXEMPLO_FOLGA);
  }

  for (const [i, f] of lista('faixas', EXEMPLO_FAIXA).entries()) {
    const onde = `faixas[${i}]`;
    if (!f || typeof f !== 'object' || Array.isArray(f)) { erros.push(`${onde}: recebeu ${texto(f)}; esperado um objeto; exemplo: ${EXEMPLO_FAIXA}`); continue; }
    camposDesconhecidos(onde, f, CAMPOS_FAIXA, EXEMPLO_FAIXA);
    const fora = Array.isArray(f.faixa?.[1]) ? f.faixa[1] : [f.faixa?.[1]];
    const nomesOk = Array.isArray(f.faixa) && f.faixa.length === 2 && typeof f.faixa[0] === 'string' && f.faixa[0]
      && fora.length > 0 && fora.every((x) => typeof x === 'string' && x && x !== f.faixa[0]);
    if (!nomesOk) erros.push(`${onde}.faixa: recebeu ${texto(f.faixa)}; esperado [camada de dentro, camada de fora], a de fora podendo ser uma lista de camadas, todas diferentes da de dentro; exemplo: ${EXEMPLO_FAIXA}`);
    if (!finito(f.largura) || f.largura <= 0) erros.push(`${onde}.largura: recebeu ${texto(f.largura)}; esperado um número de mm maior que zero; exemplo: ${EXEMPLO_FAIXA}`);
    if (!finito(f.tolerancia) || f.tolerancia < 0) erros.push(`${onde}.tolerancia: recebeu ${texto(f.tolerancia)}; esperado um número de mm, zero ou mais; exemplo: ${EXEMPLO_FAIXA}`);
    motivo(onde, f, EXEMPLO_FAIXA);
    const vistaOk = vistaDeclarada(onde, f, EXEMPLO_FAIXA);
    if (vistaOk && nomesOk) existe(onde, f, [f.faixa[0], ...fora], EXEMPLO_FAIXA);
    if (f.trecho !== undefined) {
      const exTrecho = `trecho: { de: [0, 910], ate: [-300, 910] }, dois pontos da linha ${texto(f.faixa?.[0])}`;
      if (!f.trecho || typeof f.trecho !== 'object' || !ponto(f.trecho.de) || !ponto(f.trecho.ate)) {
        erros.push(`${onde}.trecho: recebeu ${texto(f.trecho)}; esperado { de: [u, v], ate: [u, v] } com dois pontos finitos da linha de dentro; exemplo: ${exTrecho}`);
      } else if (vistaOk && nomesOk) {
        for (const v of f.vista !== undefined ? [f.vista] : vistasCom(camadas, [f.faixa[0], ...fora])) {
          const linhas = camadasDe(camadas, v, f.faixa[0]).filter((c) => Array.isArray(c.pl)).map(linhaDe);
          for (const chave of ['de', 'ate']) {
            const d = Math.min(...linhas.map((pl) => posicaoNaLinha(pl, f.trecho[chave]).distancia));
            if (!(d <= TOLERANCIA_DO_TRECHO)) erros.push(`${onde}.trecho.${chave}: recebeu ${texto(f.trecho[chave])}, a ${n(d)} mm da linha ${f.faixa[0]} na vista ${v}; esperado um ponto dela, a até ${TOLERANCIA_DO_TRECHO} mm; exemplo: ${exTrecho}`);
          }
        }
      }
    }
  }
  return erros;
}

/* ------------------------------------------------------------ medida */

/* Mede as folgas e faixas da especificação sobre as camadas amostradas (com `pl`). Devolve as medidas e as colisões. */
export function medirDistancias(spec, camadas) {
  const folgas = [];
  const faixas = [];
  const colisoes = [];

  for (const f of spec.folgas ?? []) {
    const [a, b] = f.entre;
    for (const vista of f.vista !== undefined ? [f.vista] : vistasCom(camadas, f.entre)) {
      const As = camadasDe(camadas, vista, a);
      const Bs = camadasDe(camadas, vista, b);
      let melhor = { distancia: Infinity, p: null, q: null, dentro: null };
      for (const A of As) {
        for (const B of Bs) {
          const r = distanciaEntreLinhas(linhaDe(A), linhaDe(B));
          if (r.distancia < melhor.distancia) melhor = { ...r, dentro: null };
          /* uma linha que entra numa camada fechada sem cruzar a borda dela fica a zero */
          for (const [X, Y, nomeX, nomeY] of [[A, B, a, b], [B, A, b, a]]) {
            if (!Y.fechado || melhor.distancia === 0) continue;
            const v = linhaDe(X).find((p) => G.dentro(p, linhaDe(Y)));
            if (v) melhor = { distancia: 0, p: v, q: v, dentro: `${nomeX} dentro de ${nomeY}` };
          }
        }
      }
      const tolerancia = f.tolerancia ?? 0;
      const medida = { vista, entre: [a, b], folgaMinima: f.folgaMinima, tolerancia, distancia: n(melhor.distancia), em: { [a]: melhor.p.map(n), [b]: melhor.q.map(n) }, ok: melhor.distancia >= f.folgaMinima - tolerancia, motivo: f.motivo };
      folgas.push(medida);
      if (!medida.ok) {
        colisoes.push({
          tipo: 'folga furada', vista, camadas: [a, b], distancia: medida.distancia, folgaMinima: f.folgaMinima, em: medida.em,
          a: `${a} e ${b} na vista ${vista}`,
          b: `a ${medida.distancia} mm em ${fmtPonto(melhor.p)} de ${a} e ${fmtPonto(melhor.q)} de ${b}${melhor.dentro ? ` (${melhor.dentro})` : ''}, menos que a folga mínima de ${f.folgaMinima} mm${tolerancia ? ` (tolerância ${tolerancia})` : ''} (${f.motivo})`,
        });
      }
    }
  }

  for (const f of spec.faixas ?? []) {
    const dentro = f.faixa[0];
    const foraNomes = Array.isArray(f.faixa[1]) ? f.faixa[1] : [f.faixa[1]];
    for (const vista of f.vista !== undefined ? [f.vista] : vistasCom(camadas, [dentro, ...foraNomes])) {
      const fora = foraNomes.flatMap((nome) => camadasDe(camadas, vista, nome)).map(linhaDe);
      let menor = { distancia: Infinity };
      let maior = { distancia: -Infinity };
      let amostras = 0;
      for (const C of camadasDe(camadas, vista, dentro)) {
        const pl = linhaDe(C);
        for (const [s0, s1] of partesDoTrecho(pl, Boolean(C.fechado), f.trecho)) {
          for (const p of amostrarLinha(pl, PASSO_DA_FAIXA, s0, s1)) {
            const { distancia, q } = distanciaAoConjunto(p, fora);
            amostras += 1;
            if (distancia < menor.distancia) menor = { distancia, p, q };
            if (distancia > maior.distancia) maior = { distancia, p, q };
          }
        }
      }
      const [lo, hi] = [f.largura - f.tolerancia, f.largura + f.tolerancia];
      const nomeFora = foraNomes.join(' + ');
      const medida = {
        vista, faixa: [dentro, nomeFora], largura: f.largura, tolerancia: f.tolerancia, amostras,
        menor: n(menor.distancia), emMenor: menor.p.map(n), maior: n(maior.distancia), emMaior: maior.p.map(n),
        ok: menor.distancia >= lo - 1e-9 && maior.distancia <= hi + 1e-9, motivo: f.motivo,
      };
      faixas.push(medida);
      if (!medida.ok) {
        const fora1 = [];
        if (menor.distancia < lo - 1e-9) fora1.push(`${medida.menor} mm em ${fmtPonto(menor.p)} (${n(f.largura - menor.distancia)} a menos)`);
        if (maior.distancia > hi + 1e-9) fora1.push(`${medida.maior} mm em ${fmtPonto(maior.p)} (${n(maior.distancia - f.largura)} a mais)`);
        colisoes.push({
          tipo: 'faixa desigual', vista, camadas: [dentro, nomeFora], largura: f.largura, tolerancia: f.tolerancia, menor: medida.menor, maior: medida.maior, emMenor: medida.emMenor, emMaior: medida.emMaior,
          a: `faixa de ${dentro} a ${nomeFora} na vista ${vista}`,
          b: `vai de ${medida.menor} a ${medida.maior} mm ao longo de ${dentro}, fora de ${f.largura} ± ${f.tolerancia}: ${fora1.join('; ')} (${f.motivo})`,
        });
      }
    }
  }
  return { folgas, faixas, colisoes };
}
