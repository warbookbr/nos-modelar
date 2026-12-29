/* agachar.js — agachar de sola plana e voltar: a bacia sobe um nada antes de descer, desce de uma vez e para seco; os braços vêm à frente puxados pelo tronco. */
import { bracos, contatosDe, escalaDaPerna, linha, movimentoDeLinhas, pesPlantados, postoParado } from './linha-do-tempo.js';

/* a bacia abaixo e atrás do repouso, em metro numa perna de 610, e o corpo inclinado à frente, em graus */
export const AGACHADO = { abaixo: 0.18, atras: 0.04, frente: 30 };

/** `ajuste` troca `atras`, para medir o curso do tornozelo sem o recuo. */
export function agachar(ficha, ajuste = {}) {
  const b = postoParado(ficha), e = escalaDaPerna(ficha), { abaixo, atras, frente } = { ...AGACHADO, ...ajuste };
  const y = -abaixo * e, z = -atras * e;
  const movimento = movimentoDeLinhas('agachar', {
    duracao: 3.6,
    linhas: {
      corpo: linha([[0, [b.y, 0, 0]], [0.18, [b.y + 0.0035 * e, 0, 0]], [1.1, [y, z, frente]], [2.2, [y, z, frente]], [2.36, [y - 0.006 * e, z, frente]], [3.3, [b.y, 0, 0]]]),
      inclinar: linha([[0, b.inclinar], [0.24, b.inclinar + 4], [0.4, b.inclinar + 4], [1.22, -62], [2.28, -62], [3.4, b.inclinar]]),
      dobrar: linha([[0, b.dobrar], [0.5, b.dobrar], [1.3, -34], [2.4, -34], [3.45, b.dobrar]]),
    },
    pose: ({ corpo: [cy, cz, f], inclinar, dobrar }) => {
      const braco = [inclinar, b.abrir, dobrar];
      return { contatos: contatosDe(['E', 'D']), corpo: { posicao: [0, cy, cz], giro: { flexao: f } }, cadeias: pesPlantados(b), giros: bracos(braco, braco) };
    },
    eventos: [{ nome: 'agachado', tempo: 1.1 }],
  });
  return { movimento, objetos: [] };
}
