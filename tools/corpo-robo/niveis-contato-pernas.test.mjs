/* niveis-contato-pernas.test.mjs — a peça contra peça do nível de perto ao virar, medir e desligar, a do celular abaixado e o defeito plantado.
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

const robos = Object.fromEntries(['perto', 'longe'].map((n) => [n, montarNivel(carregarFicha('realista'), n)]));
const em = (nome, movimentos, pecas = robos[nome].blocos) => contatoDoNivel(robos[nome], nome, { quadros: 1, extremos: true, movimentos, pecas });

describe('os dois níveis, com as pernas dobradas', () => {
  it('não têm peça dentro de outra ao virar, medir e desligar no de perto, nem abaixado no de celular', () => {
    expect(em('perto', ['virar', 'medir', 'desligar'])).toEqual([]);
    expect(em('longe', ['agachar', 'pegar', 'medir', 'desligar'])).toEqual([]);
  });

  it('a canela esticada atrás só bate na coxa com o joelho dobrado', () => {
    const atras = (y, z) => y > 250 && z < -20;
    const pecas = robos.longe.blocos.map((q) => (q.nome === 'canela.E' ? { ...q, vertices: q.vertices.map(([x, y, z]) => [x, atras(y, z) ? y + 40 : y, atras(y, z) ? z - 25 : z]) } : q));
    const par = (l) => l.filter((x) => x.a === 'coxa.E' && x.b === 'canela.E');
    expect(par(em('longe', [], pecas))).toEqual([]);
    expect(par(em('longe', ['agachar'], pecas))[0]?.mm).toBeGreaterThan(5);
  });
});
