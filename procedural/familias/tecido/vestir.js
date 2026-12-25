/* vestir.js — o jeito simples de pôr um pano sobre um móvel, em milímetro: diz-se o móvel, quanto o pano passa de cada lado e o nível de
   realismo, e sai a malha conferida. É a porta de entrada da queda (`queda.js`).

   `movel`: `largura` (x) e `altura`, com `comprimento` (z) quando o tampo é plano ou `perfil` ([z, y] de trás para a frente) quando ele
   dobra; `grosso` é a espessura do tampo ou do colchão. `parede`, `fundo` e `chao` são opcionais: até onde o pano pode abrir para o lado
   (meia largura), para a frente, e a altura abaixo da qual ele não desce.
   `pano`: `lados`, `tras` e `frente` dizem quanto ele passa da borda do móvel; `tras` e `frente` negativos recuam e deixam o móvel à mostra.
   `nivel`: `simples`, `medio` ou `detalhado`; `triangulos` troca o teto do nível.

   Quando as dobras pedidas fazem o pano cruzar com ele mesmo ou não o deixam parar, tenta de novo com menos sobra e diz em `ajustes` o
   que mudou; quando as dobras não cabem no teto de triângulos, põe as que cabem e diz também. Quando uma quina do móvel passa pelo pano, afasta o pano até 5 mm. As outras recusas passam como vieram. */
import { ErroDaQueda, comprimentoDaLinha, panoQueCai } from './queda.js';

export const NIVEIS = Object.freeze({
  simples: Object.freeze({ triangulos: 300, dobras: 2, faixas: 1 }),
  medio: Object.freeze({ triangulos: 600, dobras: 3, faixas: 2 }),
  detalhado: Object.freeze({ triangulos: 1400, dobras: 5, faixas: 3 }),
});
const CAMPOS = { pedido: ['movel', 'pano', 'nivel', 'triangulos'], movel: ['largura', 'comprimento', 'altura', 'grosso', 'perfil', 'parede', 'fundo', 'chao'], pano: ['lados', 'tras', 'frente', 'espessura', 'sobra', 'dobras'] };
const REDUCOES = [1, 0.7, 0.4, 0.15];
const FOLGA_MAXIMA = 5;

function conferir(nome, objeto) {
  if (!objeto || typeof objeto !== 'object') throw new ErroDaQueda(`falta ${nome}`);
  for (const campo of Object.keys(objeto)) if (!CAMPOS[nome].includes(campo)) throw new ErroDaQueda(`${nome} não tem o campo '${campo}'; aceito: ${CAMPOS[nome].join(', ')}`);
}
function numero(nome, valor, minimo) {
  if (!Number.isFinite(valor) || valor < minimo) throw new ErroDaQueda(`${nome} recebeu ${JSON.stringify(valor)}; aceito número a partir de ${minimo}`);
  return valor;
}

export function vestir(pedido) {
  conferir('pedido', pedido); const { movel, pano = {}, nivel = 'medio' } = pedido; conferir('movel', movel); conferir('pano', pano);
  const N = NIVEIS[nivel]; if (!N) throw new ErroDaQueda(`o nível '${nivel}' não existe; aceito: ${Object.keys(NIVEIS).join(', ')}`);
  const meiaLargura = numero('movel.largura', movel.largura, 10) / 2;
  const perfil = movel.perfil ?? [[-numero('movel.comprimento', movel.comprimento, 10) / 2, numero('movel.altura', movel.altura, 0)], [movel.comprimento / 2, movel.altura]];
  const { lados = 100, tras = 0, frente = 0, espessura = 6, sobra = 0.1, dobras = N.dobras } = pano;
  numero('pano.lados', lados, 1); numero('pano.espessura', espessura, 0.5); numero('pano.sobra', sobra, 0); numero('pano.dobras', dobras, 0);
  const apoio = { perfil, grosso: numero('movel.grosso', movel.grosso ?? 30, 1), meiaLargura, parede: movel.parede ?? null, fundo: movel.fundo ?? null, chao: movel.chao ?? null };
  const base = { apoio, inicio: -tras, fim: comprimentoDaLinha(perfil) + frente, queda: lados, espessura, dobras, teto: numero('triangulos', pedido.triangulos ?? N.triangulos, 20), faixas: N.faixas };
  let folga = 1; let cabem = dobras; let r = 0; let primeira = null; const ajustes = [];
  for (;;) {
    try {
      const saida = panoQueCai({ ...base, dobras: cabem, sobra: sobra * REDUCOES[r], folga });
      if (r) ajustes.push(`a sobra desceu de ${sobra} para ${+(sobra * REDUCOES[r]).toFixed(4)}: com mais, ${primeira}`);
      if (folga > 1) ajustes.push(`o pano ficou a ${folga} mm do móvel no lugar de 1, para nenhuma quina passar por ele`);
      return { ...saida, ajustes };
    } catch (erro) {
      if (!(erro instanceof ErroDaQueda)) throw erro;
      if (erro.limite === 'teto' && cabem === dobras && erro.dobrasQueCabem >= 1) {
        cabem = erro.dobrasQueCabem; ajustes.push(`as dobras desceram de ${dobras} para ${cabem}, que é o que cabe em ${base.teto} triângulos`);
      } else if (erro.limite === 'dentro' && folga < FOLGA_MAXIMA) folga += 2;
      else if (['atravessadas', 'repouso'].includes(erro.limite) && sobra && r + 1 < REDUCOES.length) { r += 1; primeira ??= erro.message.replace('tecido: ', ''); }
      else throw erro;
    }
  }
}
