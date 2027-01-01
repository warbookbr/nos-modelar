/* niveis-contato-celular.test.mjs — a peça contra peça do nível de celular parado, andando e virando.
 * ---
 * defeito: peça de um osso entrando noutra num movimento ou no fim do giro de uma junta, num dos dois níveis
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: a tabela de medidas do plano do robô humanoide; a peça contra peça dos dois níveis repartida em quatro arquivos para cada um ficar abaixo do teto
 * prova: tools/corpo-robo/niveis-contato-pernas.test.mjs, caso "a canela esticada atrás só bate na coxa com o joelho dobrado"
 * --- */
import { describe, expect, it } from 'vitest';
import { contatoDoNivel } from '../../procedural/familias/corpo-robo/realista-niveis-conferencia.js';
import { montarNivel } from '../../procedural/familias/corpo-robo/realista-niveis.js';
import { carregarFicha } from './postura.mjs';

const robos = Object.fromEntries(['longe'].map((n) => [n, montarNivel(carregarFicha('realista'), n)]));
const em = (nome, movimentos, pecas = robos[nome].blocos) => contatoDoNivel(robos[nome], nome, { quadros: 1, extremos: true, movimentos, pecas });

describe('o nível de celular, andando', () => {
  it('não tem peça dentro de outra, com o fim do giro de cada junta', () => {
    expect(em('longe', ['parado', 'andar', 'andar-lento', 'virar'])).toEqual([]);
  });
});
