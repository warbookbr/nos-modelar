/* Fixture da regra do lugar (tools/cerebro/lugar.test.mjs): só o PLANO conta, e ler os passos é erro. */
export default {
  PLANO: {
    objeto: 'peça de prova da regra do lugar',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: 100 },
    partes: [
    { nome: 'base', forma: 'caixa reta de prova, parte base', tecnica: 'cubo no chão', tecnicas: ['primitivas'] },
    { nome: 'coluna', forma: 'caixa reta de prova, parte coluna', tecnica: 'cubo no chão', tecnicas: ['primitivas'] },
    ],
    criteriosDeReprovacao: ['a coluna não assenta na base'],
    destino: { formato: 'glb', caminho: 'saida/prova.glb' },
  },
  contatos: [],
  get PASSOS() { throw new Error('a ferramenta do lugar leu os passos da receita'); },
};
