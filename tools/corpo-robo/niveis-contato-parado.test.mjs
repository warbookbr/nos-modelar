/* niveis-contato-parado.test.mjs — a peça contra peça do nível de perto parado, andando devagar, agachando e pegando.
 * ---
 * defeito: peça de um osso entrando noutra num movimento ou no fim do giro de uma junta, num dos dois níveis
 * escopo: [tools/corpo-robo/niveis.mjs, procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: a tabela de medidas do plano do robô humanoide; a peça contra peça dos dois níveis repartida em quatro arquivos para cada um ficar abaixo do teto
 * prova: tools/corpo-robo/niveis-contato-pernas.test.mjs, caso "a canela esticada atrás só bate na coxa com o joelho dobrado"
 * --- */
import { describe, expect, it } from 'vitest';
import { niveisDoRobo } from './niveis.mjs';
import { contatoDoRealista } from '../../procedural/familias/corpo-robo/realista.js';
import { carregarFicha } from './postura.mjs';

const [perto] = niveisDoRobo(carregarFicha('realista')).map((n) => n.robo);
const em = (robo, movimentos, pecas = robo.blocos) => contatoDoRealista(robo, { quadros: 1, extremos: true, movimentos, pecas });

describe('o nível de perto, parado e abaixado', () => {
  it('não tem peça dentro de outra, com o fim do giro de cada junta', () => {
    expect(em(perto, ['parado', 'andar-lento', 'agachar', 'pegar'])).toEqual([]);
  });
});
