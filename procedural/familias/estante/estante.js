/* estante.js — dos parâmetros da família às partes da estante, em milímetro: x na largura, com o meio em zero, y para cima, com o
   chão em zero, e z com as costas em zero (a parede) e a frente para o lado positivo. Cada parte é `{ nome, vertices, faces }`, uma
   caixa fechada; as partes só se encostam, sem entrar umas nas outras. Os lados são duas chapas inteiras ('laterais') ou quatro
   montantes, ligados ou não no alto. A altura de cada nível é a do alto dele, onde os objetos se apoiam. */
import { caixa } from '../estofado/formas.js';

export const ESPESSURA_DO_RODAPE = 25;
export const TRILHO = Object.freeze({ espessura: 10, desce: 38, folga: 4 });
export const RIPA = 15;

/** A altura do alto de cada nível, de baixo para cima. O segundo e o terceiro passos valem o passo comum quando são zero. */
export const alturasDosNiveis = ({ niveis, primeiroNivel, passo, passo2, passo3 }) => Array.from({ length: niveis - 1 }, (_, k) => [passo2, passo3][k] || passo)
  .reduce((alturas, s) => [...alturas, alturas.at(-1) + s], [primeiroNivel]);

/** As partes da estante, pelos parâmetros completos da família. */
export function estante(p) {
  const h = p.largura / 2; const e = p.espessuraDaLateral; const hi = h - e; const d = p.profundidade; const sob = p.altura - p.alturaDoTopo;
  const fundo = p.espessuraDoFundo; const alturas = alturasDosNiveis(p); const partes = [];
  const por = (nome, x0, x1, y0, y1, z0, z1, chanfro = 0) => partes.push({ nome, ...caixa([x0, x1, y0, y1, z0, z1], chanfro) });
  const LADOS = [['Esq', -h, -hi], ['Dir', hi, h]];

  if (p.apoio === 'laterais') for (const [lado, x0, x1] of LADOS) por(`lateral${lado}`, x0, x1, 0, sob, 0, d - p.recuoDaLateral);
  else for (const [lado, x0, x1] of LADOS) {
    por(`montante${lado}Tras`, x0, x1, 0, sob, 0, e);
    por(`montante${lado}Frente`, x0, x1, 0, sob, d - e, d);
    if (p.ligacoes) por(`ligacao${lado}`, x0, x1, sob - e, sob, e, d - e);
  }
  if (p.alturaDoTopo > 0) por('topo', -h, h, sob, p.altura, 0, d, p.chanfroDoTopo);
  if (fundo > 0) por('fundo', -hi, hi, p.inicioDoFundo, sob, 0, fundo);
  if (p.base !== 'nenhuma') {
    /* o rodapé é uma tábua recuada; a base fechada enche do fundo até o recuo */
    const frente = d - p.recuoDaBase; const tras = p.base === 'rodape' ? Math.max(fundo, frente - ESPESSURA_DO_RODAPE) : fundo;
    por('base', -hi, hi, 0, alturas[0] - p.espessuraDoNivel, tras, frente);
  }
  alturas.forEach((y, k) => {
    const frente = d - p.recuoDoNivel - k * p.recuoPorNivel; const n = k + 1;
    por(`nivel${n}`, -hi, hi, y - p.espessuraDoNivel, y, fundo, frente);
    if (p.borda === 'trilho') por(`borda${n}`, -hi + TRILHO.folga, hi - TRILHO.folga, y - TRILHO.desce, y + p.alturaDaBorda, frente, frente + TRILHO.espessura);
    if (p.borda === 'ripa-na-frente') por(`borda${n}`, -hi, hi, y - p.espessuraDoNivel, y + p.alturaDaBorda, frente, frente + RIPA);
    if (p.borda === 'ripa-em-cima') por(`borda${n}`, -hi, hi, y, y + p.alturaDaBorda, frente - RIPA, frente);
  });
  return partes;
}
