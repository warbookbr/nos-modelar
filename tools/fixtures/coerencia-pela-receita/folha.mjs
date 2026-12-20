/* folha.mjs — folha neutra para os testes de `prancha:coerencia` com a TABELA da receita: um bloco de 400 x 200 x 100 mm, com uma
 * faixa que corre em z de -100 até a cauda. A escolha `cauda` da TABELA leva a faixa a -150 (`longa`); a folha que a ignora diverge
 * da outra só com a TABELA, como a cintura da lateral do carro de base, que ficava no pé do porta-malas do padrão. */
const AUTORIA = {
  versao: 'mecanifica.prancha-autoria@1', estado: 'pronta', modo: 'parcial', confianca: 'alta',
  intencao: 'bloco neutro para a coerência das folhas com a TABELA da receita',
  procedencias: [{ id: 'teste', tipo: 'medidas-declaradas', evidencia: 'medidas redondas escritas para o teste' }],
  incertezas: [],
};
const CAUDAS = { curta: 100, longa: 150 };

/** A folha de uma vista (`lateral`, em [z, y], ou `planta`, em [z, x]) com a faixa até a cauda dada. */
export function folha(vista, cauda = 'curta') {
  if (!Object.hasOwn(CAUDAS, cauda)) throw new Error(`cauda ${JSON.stringify(cauda)}; as que existem são ${Object.keys(CAUDAS).join(', ')}`);
  const corpo = vista === 'lateral' ? [[-200, 0], [200, 0], [200, 100], [-200, 100]] : [[-200, -100], [200, -100], [200, 100], [-200, 100]];
  const v = vista === 'lateral' ? 50 : 0;
  return {
    titulo: `bloco de prova — ${vista}`,
    subtitulo: `cauda ${cauda}`,
    escala: 1,
    tela: { largura: 520, altura: 320 },
    limites: { zMin: -200, zMax: 200, yMax: 100, xMax: 100 },
    vistas: { [vista]: { x: 60, y: 80, leitura: 'projecao' } },
    autoria: AUTORIA,
    camadas: [
      { vista, contorno: true, nome: 'corpo', tipo: 'poli', fechado: true, pts: corpo },
      { vista, classe: 'carater', nome: 'faixa', tipo: 'poli', pts: [[-CAUDAS[cauda], v], [100, v]] },
    ],
  };
}
