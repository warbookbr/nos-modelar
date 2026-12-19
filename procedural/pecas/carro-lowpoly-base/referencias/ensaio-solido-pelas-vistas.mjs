/* ensaio-solido-pelas-vistas.mjs — ensaio, não teste: o sólido pela interseção das três vistas (`solidoPelasVistas` do
 * núcleo) com os contornos da família carro-lowpoly do carro de base, e onde ele se afasta da prancha aprovada.
 *
 *   node procedural/pecas/carro-lowpoly-base/referencias/ensaio-solido-pelas-vistas.mjs [--json]
 *
 * Mede: triângulos, faces e trechos sem face; o relato de fidelidade (`fidelidadeDasVistas`), a sombra do sólido contra
 * os contornos de entrada, trecho a trecho em cada vista; e as linhas de dentro da prancha que têm par no sólido pelo nome
 * do trecho (o para-brisa, o teto e o vidro traseiro vistos de cima e de frente), pelo pior desvio entre a linha da prancha
 * e a borda das faces do sólido com aquele nome. Não grava malha.
 *
 * A planta da família está em [z, x]; o ajudante a lê em [l, c] = [x, z], e a volta para a prancha troca de novo. */
import { solidoPelasVistas } from '../../../nucleo/lacos-pelas-vistas.js';
import { amostrar, desvioEntreLinhas, distanciaALinha, fidelidadeDasVistas, linhaDaCamada } from '../../../../tools/modelar/prancha/prancha-contra-contornos.mjs';
import contornosDoCarroDeBase from './contornos-da-familia.mjs';
import { ESPEC as SUPERIOR } from './superior.prancha.mjs';
import { ESPEC as FRONTAL } from './frontal.prancha.mjs';

const troca = (pts) => pts.map(([a, b]) => [b, a]);
const so = (v) => ({ trechos: v.trechos });

export function ensaio() {
  const c = contornosDoCarroDeBase();
  const vistas = {
    lado: so(c.lateral),
    frente: so(c.frontal),
    planta: { trechos: Object.fromEntries(Object.entries(c.planta.trechos).map(([k, pts]) => [k, troca(pts)])) },
  };
  const s = solidoPelasVistas(vistas);
  const fidelidade = fidelidadeDasVistas(vistas, s.projecoes);

  /* a borda das faces escolhidas, encadeada num anel, no desenho [a, b] = [p[i], p[j]] */
  const borda = (faces, [i, j]) => {
    const conta = new Map();
    for (const f of faces) for (const t of f.triangulos) {
      const tri = s.triangulos[t];
      for (let k = 0; k < 3; k += 1) {
        const [a, b] = [tri[k], tri[(k + 1) % 3]];
        const chave = a < b ? `${a},${b}` : `${b},${a}`;
        conta.set(chave, { n: (conta.get(chave)?.n ?? 0) + 1, de: a, ate: b });
      }
    }
    const seguinte = new Map([...conta.values()].filter((e) => e.n === 1).map((e) => [e.de, e.ate]));
    if (!seguinte.size) return [];
    const [inicio] = seguinte.keys();
    const anel = [inicio];
    for (let k = seguinte.get(inicio); k !== inicio && anel.length <= seguinte.size; k = seguinte.get(k)) anel.push(k);
    return [...anel, inicio].map((k) => [s.vertices[k][i], s.vertices[k][j]]);
  };
  /* as faces de um trecho, e só as que ficam sobre um segmento dele (no desenho de eixos [i, j]), quando o trecho tem vários */
  const doTrecho = (nome, segmento, [i, j] = [2, 1]) => s.faces.filter((f) => f.nomes.includes(nome) && (!segmento || f.triangulos
    .flatMap((t) => s.triangulos[t]).every((k) => {
      const p = [s.vertices[k][i], s.vertices[k][j]];
      const [a, b] = segmento;
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const cruz = Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / L;
      return cruz < 0.05;
    })));
  const tras = c.lateral.trechos.traseira;
  /* o teto da prancha inclui os chanfros, que no sólido são a face do último segmento da estufa de frente */
  const estufa = c.frontal.trechos.estufa;
  const tetoComChanfros = [...doTrecho('lado.teto'), ...doTrecho('frente.estufa', estufa.slice(1, 3), [0, 1]), ...doTrecho('frente.estufa', estufa.slice(3, 5), [0, 1])]
    .filter((f, k, todas) => todas.indexOf(f) === k);
  const pares = [
    /* da prancha de cima, em [z, x] */
    { folha: SUPERIOR, camada: 'paraBrisa', faces: doTrecho('lado.paraBrisa'), eixos: [2, 0] },
    { folha: SUPERIOR, camada: 'teto', faces: doTrecho('lado.teto'), eixos: [2, 0] },
    { folha: SUPERIOR, camada: 'teto', faces: tetoComChanfros, eixos: [2, 0], rotulo: 'lado.teto e os chanfros da frente.estufa' },
    { folha: SUPERIOR, camada: 'faceCentralDoTeto', faces: doTrecho('lado.teto', c.lateral.trechos.teto.slice(1, 3)), eixos: [2, 0] },
    { folha: SUPERIOR, camada: 'vidroTraseiro', faces: doTrecho('lado.traseira', tras.slice(0, 2)), eixos: [2, 0] },
    /* da prancha de frente, em [x, y] */
    { folha: FRONTAL, camada: 'paraBrisa', faces: doTrecho('lado.paraBrisa'), eixos: [0, 1] },
  ];
  const linhasDeDentro = pares.map(({ folha, camada, faces, eixos, rotulo }) => {
    const c2 = folha.camadas.find((k) => k.nome === camada);
    const linha = linhaDaCamada(c2);
    const anel = borda(faces, eixos);
    const r = anel.length ? desvioEntreLinhas(linha, anel, { nomes: ['prancha', 'sólido'] }) : { desvio: null };
    return { vista: c2.vista, camada, faces: faces.length, rotulo: rotulo ?? faces.map((f) => f.nomes.join('+')).filter((v, i, a) => a.indexOf(v) === i).join(', '), ...r };
  });
  /* as linhas da prancha que nenhum trecho nomeia, contra a sombra de cima: o ombro do arco, que o carro de base sem ombro não tem */
  const sombraDeCima = s.projecoes.planta.map((anel) => troca([...anel, anel[0]]));
  const semNome = SUPERIOR.camadas.filter((k) => /^ombro/.test(k.nome)).map((k) => {
    const linha = linhaDaCamada(k);
    const desvio = Math.max(...amostrar(linha).map((p) => Math.min(...sombraDeCima.map((a) => distanciaALinha(p, a)))));
    return { vista: k.vista, camada: k.nome, desvio: Number(desvio.toFixed(2)) };
  });

  return {
    triangulos: s.numeroDeTriangulos,
    faces: s.faces.length,
    fechado: s.fechado,
    volumeEmLitros: Math.round(s.volume / 1e6),
    semFace: s.semFace,
    encontros: s.faces.filter((f) => f.nomes.length > 1).map((f) => f.nomes.join(' + ')),
    fidelidade,
    linhasDeDentro,
    semNome,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const r = ensaio();
  if (process.argv.includes('--json')) console.log(JSON.stringify(r, null, 2));
  else {
    console.log(`triângulos ${r.triangulos}, faces ${r.faces}, fechado ${r.fechado}, volume ${r.volumeEmLitros} L`);
    console.log(`trechos sem face: ${r.semFace.join(', ') || 'nenhum'}`);
    console.log(`faces de encontro: ${r.encontros.join('; ') || 'nenhuma'}`);
    for (const v of r.fidelidade.vistas) {
      console.log(`fidelidade ${v.vista} (silhueta ${v.silhueta?.sobreposicao}, ${v.silhueta?.aneis} anel): ${v.trechos.map((t) => `${t.nome} ${t.desvio}`).join(', ')}`);
    }
    for (const l of r.linhasDeDentro) console.log(`prancha ${l.vista}.${l.camada} contra ${l.rotulo} (${l.faces} faces): ${l.desvio} mm em (${l.em}) da linha ${l.linha === 'prancha' ? 'da prancha' : 'do sólido'}`);
    for (const l of r.semNome) console.log(`prancha ${l.vista}.${l.camada} contra a sombra de cima: até ${l.desvio} mm`);
  }
}
