/* limites.js — os pisos da deformação, por pose e por clipe, em fração do repouso. Abaixo deles a junta estrangula à vista; acima, a forma ainda é da pessoa.
   A exceção tem nome, motivo e piso próprio, e vale só para aquela pose e aqueles ossos. */
export const PISOS = Object.freeze({ volume: 0.7, secao: 0.6, cintura: 0.6 });
export const EXCECOES = Object.freeze([
  { onde: 'braco-190', ossos: ['braco.E', 'braco.D'], pisos: { volume: 0.6, secao: 0.6, cintura: 0.55 }, motivo: 'o braço passa da vertical para trás, no fim do limite do osso, e nenhum clipe chega lá' },
]);
const NOMES = { volume: 'volume', secao: 'seção', cintura: 'cintura' };

/** As recusas de uma pose ou clipe: `juntas` são `{ osso, volume, secao, cintura }`, e a medida nula não se confere. */
export function abaixoDoPiso(onde, juntas, { pisos = PISOS, excecoes = EXCECOES } = {}) {
  return juntas.flatMap((j) => {
    const p = excecoes.find((e) => e.onde === onde && e.ossos.includes(j.osso))?.pisos ?? pisos;
    return Object.keys(NOMES).filter((k) => j[k] !== null && !(j[k] >= p[k])).map((k) => `${onde}, ${j.osso}: ${NOMES[k]} ${Number(j[k]).toFixed(2)}, abaixo de ${p[k].toFixed(2)}${j.em?.[k] === undefined ? '' : `, em ${j.em[k].toFixed(2)} s`}`);
  });
}
