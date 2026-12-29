/* limites.js — os pisos da deformação, por pose e por clipe, em fração do repouso. Abaixo deles a junta estrangula à vista; acima, a forma ainda é da pessoa.
   A exceção tem nome, motivo e piso próprio, e vale só para aquela pose e aqueles ossos. */
export const PISOS = Object.freeze({ volume: 0.7, secao: 0.6, cintura: 0.6 });
/* a manga cortada de través, de 15 a 90 mm do ombro, em fração do repouso. Só vale nos clipes. O golpe-a de braço erguido, que a pessoa viu afinar, dá de 0,59 a 0,64 nas
   fichas salvas; o golpe-c antigo dá 0,67 nos zumbis; os dois corrigidos ficam de 0,69 para cima, contando a malha de longe, e é entre eles que o piso fica */
export const PISO_DA_MANGA = 0.68;
const VISTO = 'o clipe foi aprovado antes de a manga ser medida, e o movimento aprovado não muda sem a pessoa';
/* cada exceção é de um clipe e de um braço, e reprova no teste quando deixa de ser usada */
export const EXCECOES_DA_MANGA = Object.freeze([
  { onde: 'perseguir-a', ossos: ['braco.E'], piso: 0.65, motivo: VISTO },
  { onde: 'correr-a', ossos: ['braco.E'], piso: 0.66, motivo: VISTO },
  { onde: 'golpe-c', ossos: ['braco.E'], piso: 0.67, motivo: VISTO },
]);
export function abaixoDaManga(onde, larguras, { piso = PISO_DA_MANGA, excecoes = EXCECOES_DA_MANGA } = {}) {
  return larguras.flatMap((j) => { const p = excecoes.find((e) => e.onde === onde && e.ossos.includes(j.osso))?.piso ?? piso; return j.largura >= p ? [] : [`${onde}, ${j.osso}: manga ${j.largura.toFixed(2)}, abaixo de ${p.toFixed(2)}, em ${j.em.toFixed(2)} s`]; });
}
export const EXCECOES = Object.freeze([
  /* `tetos.dobra`: na ficha sorteada de braço fino a dobra do ombro nesta pose cai logo depois do limite da junta e dá 0,28 seção; a ficha aprovada tem a mesma dobra */
  { onde: 'braco-190', ossos: ['braco.E', 'braco.D'], pisos: { volume: 0.6, secao: 0.6, cintura: 0.55 }, tetos: { dobra: 0.35 }, motivo: 'o braço passa da vertical para trás, no fim do limite do osso; o clipe que mais se aproxima é a queda-a, com 155 graus do tórax' },
]);
/* o teto do esticão da pele do pescoço, em vezes o repouso: acima dele o queixo parece deformar, mesmo rígido */
export const TETO_DO_ESTICAO = 1.8;
/** A recusa da pele do pescoço esticada, ou nenhuma. */
export const acimaDoEsticao = (onde, esticao, em) => (esticao <= TETO_DO_ESTICAO ? [] : [`${onde}, pescoço: a pele estica ${esticao.toFixed(2)} vezes, acima de ${TETO_DO_ESTICAO.toFixed(2)}${em === undefined ? '' : `, em ${em.toFixed(2)} s`}`]);
const NOMES = { volume: 'volume', secao: 'seção', cintura: 'cintura' };

/** As recusas de uma pose ou clipe: `juntas` são `{ osso, volume, secao, cintura }`, e a medida nula não se confere. */
export function abaixoDoPiso(onde, juntas, { pisos = PISOS, excecoes = EXCECOES } = {}) {
  return juntas.flatMap((j) => {
    const p = excecoes.find((e) => e.onde === onde && e.ossos.includes(j.osso))?.pisos ?? pisos;
    return Object.keys(NOMES).filter((k) => j[k] !== null && !(j[k] >= p[k])).map((k) => `${onde}, ${j.osso}: ${NOMES[k]} ${Number(j[k]).toFixed(2)}, abaixo de ${p[k].toFixed(2)}${j.em?.[k] === undefined ? '' : `, em ${j.em[k].toFixed(2)} s`}`);
  });
}

/* O que se aceita ao longo do osso, das medidas de `medidas-do-osso.js`. Cada número diz o que o sustenta: o pior das fichas salvas, de perto e de longe, nos clipes e
   nas poses, o de 48 fichas sorteadas e o do defeito. Fica sem limite a dobra do osso curto demais para ter meio: nenhum corpo
   reprovado a sustenta, e a família não tem canal de aviso. */
export const LIMITES_DO_OSSO = Object.freeze({
  dobra: 0.25, // pele do meio do osso virada sobre si, em seções do membro: salvas até 0,14, sorteadas até 0,17; o degrau no meio do braço dá de 0,62 a 1,02
  largura: 0.65, // menor largura no meio do osso em movimento sobre a do repouso: salvas de 0,81 para cima, a perna fina de zumbi no canto da faixa dá de 0,67 para cima; o mesmo degrau dá de 0,55 a 0,57
  ilha: 0.15, // quanto o peso de um osso sobe de novo longe dele: nenhum corpo certo tem ilha longe, a folga é só de pintura, e a plantada mais leve sobe 0,25
  longe: 1.8, // o que é longe, em raios do osso: as ilhas dos corpos certos (o peito dividido pelos ombros) ficam mais perto que isto, e as plantadas, de 3 raios para cima
  forte: 0.65, // ilha recusada a qualquer distância: os corpos certos vão até 0,47 (o peito dividido pelos ombros), e o ponto preso inteiro no osso errado dá de 0,94 a 1,00
  solto: 0.01, // peso em osso a três passos ou mais no esqueleto: os corpos certos não têm nenhum
  aperto: 0.2, // repouso estrangulado entre dois lados mais largos: em partes da largura que a ficha pede: 384 malhas sorteadas em toda a faixa de compleição até 0,18; o anel 35% mais fino dá 0,29
  desigual: 0.08, // raio contra o do osso par, no repouso: salvas e sorteadas até 0,045; o anel engrossado em 12% dá 0,11
  saliente: 15.5, // milímetros que um ponto passa do vizinho que mais sai: salvas até 14,5 (entre as pernas), 156 sorteadas até 14,7, o corpo sem roupa até 7,6; o caroço de 25 mm na nádega dá de 16,7 para cima
});
const duas = (x) => x.toFixed(2), porcento = (x) => `${Math.round(100 * x)}%`, altura = (l) => `${l.osso} a ${porcento(l.t)} do comprimento`;
/** As recusas do peso solto, de `pesoSolto`. */
export function recusasDoPeso({ ilhas, soltos }, L = LIMITES_DO_OSSO) {
  return [...ilhas.filter((i) => i.alto > L.forte || (i.longe > L.longe && i.alto > L.ilha)).map((i) => `repouso, ${altura(i.lugar)}: no ponto ${i.vertice}, ${i.pontos} ${i.pontos > 1 ? 'pontos pesam' : 'ponto pesa'} ${duas(i.alto)} em ${i.osso}, separados do resto dele, a ${duas(i.longe)} raios do osso`),
    ...soltos.filter((s) => s.peso > L.solto).map((s) => `repouso, ${altura(s.lugar)}: o ponto ${s.vertice} pesa ${duas(s.peso)} em ${s.osso}, a ${s.passos} ossos de ${s.de}`)];
}
/** As recusas do repouso, de `medirRepouso`. */
export function recusasDoRepouso(medidas, L = LIMITES_DO_OSSO) {
  return medidas.flatMap((m) => [...(m.aperto > L.aperto ? [`repouso, ${altura({ osso: m.osso, t: m.ondeAperto })}: estrangulado ${porcento(m.aperto)}`] : []), ...(m.desigual > L.desigual ? [`repouso, ${altura({ osso: m.osso, t: m.ondeDesigual })}: ${porcento(m.desigual)} mais fino que o par`] : [])]);
}
/** As recusas da junta sem peso dividido, de `juntasSemDivisao`: o osso sem peso e a junta dura num lado só recusam sempre. A dura dos dois lados só com `doisLados`, que é
 *  da ficha salva, como a manga: 6 de 156 fichas sorteadas, que de perto passam nas poses e nos 13 clipes, saem com o ombro ou o joelho assim. */
export const recusasDaDivisao = (juntas, { doisLados = false } = {}) => juntas.filter((j) => doisLados || j.semPeso || j.soDeUmLado)
  .map((j) => `repouso, ${j.osso}: ${j.semPeso ? 'nenhum ponto pesa neste osso' : `nenhum ponto divide o peso com ${j.pai} nem com um osso acima dele`}, e a junta dobra como peça dura`);
/** A recusa do ponto que salta, de `pontoSaliente`. */
export const recusasDoSaliente = (p, L = LIMITES_DO_OSSO) => (p && p.salto > L.saliente ? [`repouso, ${p.osso}: o ponto ${p.vertice} salta ${p.salto.toFixed(1)} mm dos vizinhos, a ${Math.round(p.ponto[1])} mm do chão, acima de ${L.saliente.toFixed(1)}`] : []);
/** As recusas de uma pose ou clipe: `piores` são os de `pioresDoOsso`, e o instante, que a pose não tem, vai no fim. */
export function recusasDoOsso(onde, piores, { limites = LIMITES_DO_OSSO, excecoes = EXCECOES } = {}) {
  const em = (t) => (t === undefined ? '' : `, em ${duas(t)} s`);
  return [...piores].flatMap((m) => {
    const teto = excecoes.find((e) => e.onde === onde && e.ossos.includes(m.osso))?.tetos?.dobra ?? limites.dobra;
    return [...(m.dobra > teto ? [`${onde}, ${altura({ osso: m.osso, t: m.ondeDobra })}: pele dobrada sobre si, ${duas(m.dobra)} seções (${Math.round(m.area)} mm²), acima de ${duas(teto)}${em(m.emDobra)}`] : []),
      ...(m.largura !== null && m.largura < limites.largura ? [`${onde}, ${altura({ osso: m.osso, t: m.ondeLargura })}: largura ${duas(m.largura)} da do repouso, abaixo de ${duas(limites.largura)}${em(m.emLargura)}`] : [])];
  });
}
