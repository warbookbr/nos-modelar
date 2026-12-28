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
  { onde: 'golpe-c', ossos: ['braco.D'], piso: 0.66, motivo: 'o golpe-c aprovado em 2026-12-26 afina a manga direita; a pose corrigida espera a pessoa ver' },
]);
export function abaixoDaManga(onde, larguras, { piso = PISO_DA_MANGA, excecoes = EXCECOES_DA_MANGA } = {}) {
  return larguras.flatMap((j) => { const p = excecoes.find((e) => e.onde === onde && e.ossos.includes(j.osso))?.piso ?? piso; return j.largura >= p ? [] : [`${onde}, ${j.osso}: manga ${j.largura.toFixed(2)}, abaixo de ${p.toFixed(2)}, em ${j.em.toFixed(2)} s`]; });
}
export const EXCECOES = Object.freeze([
  { onde: 'braco-190', ossos: ['braco.E', 'braco.D'], pisos: { volume: 0.6, secao: 0.6, cintura: 0.55 }, motivo: 'o braço passa da vertical para trás, no fim do limite do osso, e nenhum clipe chega lá' },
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
