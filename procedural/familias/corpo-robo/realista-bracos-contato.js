/* realista-bracos-contato.js — o contato das mãos com o que seguram: no pegar, as duas na caixa; no medir, a direita no medidor. Para a palma, cada ponta de dedo e a do polegar, a
   distância do ponto mais perto até a face do bloco; a entrada é o ponto da mão mais fundo dentro dele. Lê os vértices e pontos a cada `PASSO` mm das peças; o que entra pela quina do
   bloco entre dois pontos fica por conta de `contatoDoRealista`, que amostra os dois lados. Milímetro. */
import { girar, inverso, menos } from '../../../modulos/movimento/src/vetor.js';
import { cena } from './medidas.js';
import { amostras } from './realista-contato.js';
import { clipeComDedos } from './realista.js';

export const PASSO = 2, PALMA = 1.5, PONTA = 2, PONTAS_PEDIDAS = 3;
const DEDOS = ['indicador', 'medio', 'anelar', 'minimo', 'polegar'];

/* a distância com sinal de um ponto ao bloco: positiva fora */
function ate(p, { centro, giro, tamanho }) {
  const d = girar(inverso(giro), menos(p, centro)).map((v, e) => Math.abs(v) - tamanho[e] / 2), fora = Math.hypot(...d.map((v) => Math.max(v, 0)));
  return fora > 0 ? fora : Math.max(...d);
}

/**
 * `{ E: { palma, pontas: { indicador, ... }, entrada }, D }`: a pior distância de cada um enquanto segura, do fim do fechar da mão ao fim do clipe. `objeto` troca o bloco por
 * `(o) => o` e `clipe`, a pose das mãos; os dois servem aos defeitos plantados.
 */
export function contatoDasMaos(robo, mov, { clipe = clipeComDedos(mov, robo.motores), objeto = (o) => o, instantes = 9 } = {}) {
  const nome = mov.palmas?.objeto ?? mov.medicao?.objeto, lados = mov.palmas ? ['E', 'D'] : ['D'];
  const c = cena({ ...robo, blocos: [] }, { ...mov, clipe }), de = mov.palmas ? mov.palmas.de + 0.35 : 0;
  const maos = lados.map((L) => ({ L, pecas: robo.blocos.filter((q) => q.osso === `mao.${L}` && q.nome === `mao.${L}`).map((q) => ({ parte: 'palma', q })).concat(
    robo.blocos.filter((q) => new RegExp(`^(${DEDOS.join('|')})-\\d\\.${L}$`).test(q.osso) || (q.osso === `mao.${L}` && !q.motor)).map((q) => ({ parte: q.nome.match(/^(\w+)-\d-ponta/)?.[1] ?? null, q }))) }));
  /* sem peça com o nome esperado a distância ficaria em 0, que se lê como contato perfeito */
  const faltam = maos.flatMap((m) => ['palma', ...DEDOS].filter((d) => !m.pecas.some((x) => x.parte === d)).map((d) => `${d}.${m.L}`));
  if (faltam.length) throw new Error(`contatoDasMaos: nenhuma peça de ${faltam.join(', ')}; a palma se chama mao.E e a ponta, indicador-3-ponta.E`);
  for (const m of maos) for (const x of m.pecas) x.pontos = amostras(x.q, PASSO);
  const saida = Object.fromEntries(lados.map((L) => [L, { palma: 0, pontas: Object.fromEntries(DEDOS.map((d) => [d, 0])), entrada: 0 }]));
  for (let k = 0; k < instantes; k += 1) {
    const t = de + ((clipe.duracao - de) * k) / (instantes - 1), { corpo, objetos } = c.em(t), o = objeto(objetos.find((x) => x.nome === nome));
    for (const m of maos) {
      for (const x of m.pecas) {
        const i = c.prep.indice.get(x.q.osso), pivo = robo.motores.ossos[i].pivo.map((v) => v * 1000), origem = corpo.posicoes[i].map((v) => v * 1000);
        let menor = Infinity;
        for (const p of x.pontos) menor = Math.min(menor, ate(girar(corpo.orientacoes[i], menos(p, pivo)).map((v, e) => v + origem[e]), o));
        saida[m.L].entrada = Math.max(saida[m.L].entrada, -menor);
        if (x.parte === 'palma') saida[m.L].palma = Math.max(saida[m.L].palma, menor);
        else if (x.parte) saida[m.L].pontas[x.parte] = Math.max(saida[m.L].pontas[x.parte], menor);
      }
    }
  }
  return saida;
}

/** Quantas pontas dos quatro dedos estão a menos de `PONTA` mm, e se a mão atende o pedido: palma, três pontas, polegar e nenhuma entrada. */
export function atende({ palma, pontas, entrada }) {
  const quantas = DEDOS.slice(0, 4).filter((d) => pontas[d] < PONTA).length;
  return { quantas, palma: palma < PALMA, pontas: quantas >= PONTAS_PEDIDAS, polegar: pontas.polegar < PONTA, entrada: entrada === 0 };
}
