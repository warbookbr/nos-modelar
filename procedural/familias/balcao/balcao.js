/* balcao.js — dos parâmetros da família às partes do balcão, em milímetro: x na largura, com o meio em zero, y para cima, com o chão em zero, e z do lado de
   quem atende (zero) para a frente, onde chega o cliente. Cada parte é `{ nome, vertices, faces }`, uma caixa fechada; as partes só se encostam, sem entrar
   umas nas outras. As laterais do corpo, do tampo e das faixas de largura inteira ficam no plano x = ±largura/2, para dois módulos encostarem sem fresta. */
import { caixa } from '../estofado/formas.js';

/** O mínimo que sobra entre a ripa da ponta e a lateral do corpo. */
export const BORDA_DAS_RIPAS = 10;
export const COSTAS = 25;
export const PRATELEIRA = 15;
const FUNDO_DO_FILETE = 10;
const SALIENCIA_DO_FRISO = 40;
/* o quanto a prateleira recua do vidro da frente, e o quanto ela desce do ponto que divide o vão em partes iguais */
const RECUO_DA_PRATELEIRA = 50;
const ABAIXO_DA_DIVISAO = 10;

/** Quantas ripas cabem no corpo, com o passo pedido. */
export const contarRipas = ({ largura, recuoLateralDoCorpo, larguraDaRipa, passoDasRipas }) => Math.floor((largura - 2 * recuoLateralDoCorpo - larguraDaRipa - 2 * BORDA_DAS_RIPAS) / passoDasRipas + 1e-9) + 1;

const comPrateleiras = (n) => Array.from({ length: n }, (_, k) => (k ? `prateleira${k + 1}` : 'prateleira'));

/** Os nomes das partes, na ordem em que `balcao` as emite. `ripas` é a contagem; os outros, os parâmetros que ligam ou desligam uma parte. */
export function nomesDasPartes({ frente, ripas = 0, rodape, friso, filete, mesa, prateleiras = 0 }) {
  const vidro = frente === 'vidro';
  return [
    ...(rodape ? ['rodape'] : []),
    ...(vidro ? ['base', 'costas', 'ladoEsq', 'ladoDir', 'vidroFrente', ...comPrateleiras(prateleiras)] : ['corpo']),
    ...(frente === 'ripas' ? Array.from({ length: ripas }, (_, k) => `ripa${k}`) : []),
    ...(frente === 'painel' ? ['painel'] : frente === 'faixa' ? ['ripado'] : []),
    ...(filete ? ['fio'] : []),
    ...(friso ? ['friso'] : []),
    'tampo',
    ...(mesa ? ['mesa', 'lado0', 'lado1'] : []),
  ];
}

/** As chaves que decidem o conjunto de partes de um jogo completo de parâmetros. */
export function chavesDasPartes(p) {
  const { frente } = p; const vidro = frente === 'vidro';
  return {
    frente, rodape: p.alturaDoRodape > 0 ? 1 : 0, mesa: p.alturaDaMesa > 0 ? 1 : 0, friso: !vidro && p.alturaDoFriso > 0 ? 1 : 0,
    filete: (frente === 'painel' || frente === 'faixa') && p.alturaDoFilete > 0 ? 1 : 0,
    ripas: frente === 'ripas' ? contarRipas(p) : 0, prateleiras: vidro ? p.prateleiras : 0,
  };
}

function montar(p) {
  const h = p.largura / 2; const hc = h - p.recuoLateralDoCorpo; const chao = p.alturaDoRodape; const sob = p.altura - p.espessuraDoTampo;
  const z0 = p.recuoDeTras; const zf = p.profundidade - p.recuoDaFrente; const g = p.espessuraDaFrente; const chaves = chavesDasPartes(p); const caixas = {};
  const por = (nome, x0, x1, y0, y1, a, b, chanfro = 0) => { caixas[nome] = caixa([x0, x1, y0, y1, a, b], chanfro); };

  if (chaves.rodape) por('rodape', -h + p.recuoLateralDoRodape, h - p.recuoLateralDoRodape, 0, chao, p.recuoDeTrasDoRodape, p.profundidade - p.recuoDoRodape);

  if (p.frente === 'vidro') {
    const base = p.alturaDaBase; const fundo = z0 + COSTAS;
    por('base', -hc, hc, chao, base, z0, zf);
    por('costas', -hc, hc, base, sob, z0, fundo);
    por('ladoEsq', -hc, -hc + g, base, sob, fundo, zf - g);
    por('ladoDir', hc - g, hc, base, sob, fundo, zf - g);
    por('vidroFrente', -hc, hc, base, sob, zf - g, zf);
    comPrateleiras(chaves.prateleiras).forEach((nome, k) => {
      const y = base + (k + 1) * (sob - base) / (chaves.prateleiras + 1) - ABAIXO_DA_DIVISAO;
      por(nome, -hc + g, hc - g, y, y + PRATELEIRA, fundo, zf - g - RECUO_DA_PRATELEIRA);
    });
  } else por('corpo', -hc, hc, chao, sob, z0, zf, p.chanfroDoCorpo);

  const [baixo, cima] = [chao + p.folgaDeBaixo, sob - p.folgaDeCima];
  /* as ripas ficam centradas no corpo, com o mesmo vão nas duas pontas */
  const sobra = (chaves.ripas - 1) * p.passoDasRipas + p.larguraDaRipa;
  for (let k = 0; k < chaves.ripas; k += 1) { const x = -sobra / 2 + k * p.passoDasRipas; por(`ripa${k}`, x, x + p.larguraDaRipa, baixo, cima, zf, zf + g); }

  if (p.frente === 'painel' || p.frente === 'faixa') {
    const hp = h - p.margemDoPainel;
    por(p.frente === 'painel' ? 'painel' : 'ripado', -hp, hp, baixo, cima, zf, zf + g);
    /* o filete de luz corre sob o painel ou em cima da faixa */
    if (chaves.filete) { const y = p.frente === 'painel' ? baixo - p.alturaDoFilete : cima; por('fio', -hp, hp, y, y + p.alturaDoFilete, zf, zf + FUNDO_DO_FILETE); }
  }

  if (chaves.friso) por('friso', -hc, hc, sob - p.alturaDoFriso, sob, zf, zf + Math.min(SALIENCIA_DO_FRISO, p.recuoDaFrente));

  /* com o degrau, o tampo cobre o corpo alto e avança a própria espessura sobre a mesa de quem atende */
  por('tampo', -h, h, sob, p.altura, chaves.mesa ? z0 - p.espessuraDoTampo : 0, p.profundidade, p.chanfroDoTampo);

  if (chaves.mesa) {
    const e = p.espessuraDoTampo; const topo = p.alturaDaMesa;
    por('mesa', -h, h, topo - e, topo, 0, z0);
    por('lado0', -h, -h + e, chao, topo - e, 0, z0);
    por('lado1', h - e, h, chao, topo - e, 0, z0);
  }

  return nomesDasPartes(chaves).map((nome) => ({ nome, ...caixas[nome] }));
}

const guardados = new Map();
/** As partes do balcão, pelos parâmetros completos da família. A receita, a semente e a exportação pedem a mesma, e a última fica guardada. */
export function balcao(p) {
  const chave = JSON.stringify(p);
  if (!guardados.has(chave)) { if (guardados.size >= 16) guardados.delete(guardados.keys().next().value); guardados.set(chave, montar(p)); }
  return guardados.get(chave);
}
