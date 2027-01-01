/* derivar.js — dos parâmetros completos da família à chamada da composição: os parâmetros passam como vieram, nas unidades do
   contrato, para a operação `carroLowpoly`, e cada roda ganha a semente do raio que a nomeia, em metro, a 10 m abaixo do chão, no
   centro dela na largura e um décimo do raio à frente do centro no comprimento (fora da aresta do vértice que toca o chão), e
   cada vidro, a do raio que vem de fora (`DIRECAO_DO_VIDRO`): a 10 m do lado, no meio da caixa da janela, ou a 10 m de
   altura, na linha de centro e no meio da reta do vidro (com o alto `nas-janelas`, no meio da parte dela que o vidro cobre). A composição
   é a da combinação dos detalhes à parte (`idDaComposicao`), com as sementes deles: cada luz pelo raio que vem da ponta, no meio da parte
   dela na face. */
import { esqueletoDaFamilia, yDoAltoDoVidro } from './contornos.js';
import { ehDetalhado } from './detalhado.js';
import { conferirPedido, ehRealista } from './realista-pedido.js';
import { idDoRealista, idDaComposicaoDetalhada, origemDoCarro, carroceriaDoEsqueleto, DIRECAO_DA_FRESTA, DIRECAO_DO_PARA_CHOQUE, DIRECAO_DO_VIDRO, DIRECAO_DO_VIDRO_EM_PE, LADOS_DAS_FRESTAS, PARA_CHOQUES_DA_COMPOSICAO, RODAS, idDaComposicao, sementeDaCabine, sementeDaFresta, sementeDaLuz, sementeDaRoda, sementeDoParaChoque, sementeDoVidro } from './composicoes.js';
import { LADOS } from './vidros.js';
import { meioDoParaBrisa } from './cabine-aberta.js';
import { raiosDoInterior } from './interior.js';

const m = (mm) => mm / 1000;
const BAIXO = -10;
const FORA = 10;
const meio = (pts, e) => (Math.min(...pts.map((q) => q[e])) + Math.max(...pts.map((q) => q[e]))) / 2;

export function derivar(parametros, { estilo = 'atual' } = {}) {
  conferirPedido(parametros, estilo);
  /* o realista e o detalhado não têm semente: a operação dá o grupo de cada parte, e a origem é a do carro */
  if (ehRealista(parametros)) return { composicao: idDoRealista(parametros), argumentos: { ...parametros, origemId: origemDoCarro(parametros) } };
  const E = esqueletoDaFamilia(parametros);
  if (ehDetalhado(parametros)) return { composicao: idDaComposicaoDetalhada(E), argumentos: { ...parametros, ...(estilo === 'atual' ? {} : { estilo }), origemId: origemDoCarro(parametros) } };
  const { A } = E;
  const centros = { dianteiraEsq: [A.meiaBitola, A.zD], dianteiraDir: [-A.meiaBitola, A.zD], traseiraEsq: [A.meiaBitola, A.zT], traseiraDir: [-A.meiaBitola, A.zT] };
  const sementes = Object.fromEntries(RODAS.map((roda) => {
    const [x, z] = centros[roda];
    return [sementeDaRoda(roda), [m(x), BAIXO, m(z + A.R / 10)]];
  }));
  const carroceria = carroceriaDoEsqueleto(E);
  for (const vidro of carroceria.vidros) {
    const dir = DIRECAO_DO_VIDRO[vidro];
    if (E.cabineAberta) { sementes[sementeDoVidro(vidro)] = [0, FORA, m(meioDoParaBrisa(E)[0])]; continue; }
    const lado = Object.keys(LADOS).find((l) => vidro.endsWith(l));
    if (lado) {
      const janela = E.janelas[/^janela(.*)(Esq|Dir)$/.exec(vidro)[1].toLowerCase()];
      sementes[sementeDoVidro(vidro)] = [-dir[0] * FORA, m(meio(janela, 1)), m(meio(janela, 0))];
    } else {
      const [pe, alto, topo] = vidro === 'paraBrisa' ? [E.basePB, E.topoD, E.topoDoParaBrisa] : [E.baseTampa, E.topoT, E.topoDoVidroTraseiro];
      /* com o alto nas janelas ou no corte das portas, o meio vai do pé à reta do vidro na altura em que o vidro acaba */
      const yAlto = yDoAltoDoVidro(E, topo);
      const zAlto = yAlto === null ? alto[0] : pe[0] + ((alto[0] - pe[0]) * (yAlto - pe[1])) / (alto[1] - pe[1]);
      /* na picape e no SUV o raio vem de trás, no meio da altura do vidro */
      sementes[sementeDoVidro(vidro)] = vidro === 'vidroTraseiro' && carroceria.vidroPorTras
        ? [0, m((pe[1] + (yAlto ?? alto[1])) / 2), -DIRECAO_DO_VIDRO_EM_PE[2] * FORA]
        : [0, FORA, m((pe[0] + zAlto) / 2)];
    }
  }
  /* os detalhes à parte: cada para-choque pelo raio que vem da ponta, na linha de centro e no meio da altura dele; as frestas de cada lado
     pelo raio que vem do lado, no meio do fundo da porta dianteira, onde só a tira chega à superfície */
  const paraChoques = E.paraChoque === 'peca';
  const frestas = E.fresta === 'linha';
  if (paraChoques) for (const nome of PARA_CHOQUES_DA_COMPOSICAO) {
    const pc = E.paraChoques[nome];
    sementes[sementeDoParaChoque(nome)] = [0, m((pc.yDe + pc.yAte) / 2), -DIRECAO_DO_PARA_CHOQUE[nome][2] * FORA];
  }
  if (frestas) {
    const [fundo, joelho] = [E.portas.dianteira.at(-1), E.portas.dianteira[0]];
    for (const lado of LADOS_DAS_FRESTAS) sementes[sementeDaFresta(lado)] = [-DIRECAO_DA_FRESTA[lado][0] * FORA, m(E.yFundoDaPorta), m((fundo[0] + joelho[0]) / 2)];
    /* as linhas da picape: a da cabine pelo raio do lado, na lateral reta, e a da tampa pelo que vem de trás, na face em pé */
    if (E.cacamba) {
      const { linhaDaCabine: [peDaLinha], linhaDaTampa } = E.cacamba;
      const yDoOmbro = linhaDaTampa.pts[1][1];
      for (const [lado, sx] of Object.entries(LADOS)) {
        sementes[sementeDaFresta(`DaCabine${lado}`)] = [sx * FORA, m((peDaLinha[1] + yDoOmbro) / 2), m(peDaLinha[0])];
        sementes[sementeDaFresta(`DaTampa${lado}`)] = [m(sx * linhaDaTampa.x), m((linhaDaTampa.pts[0][1] + yDoOmbro) / 2), -FORA];
      }
    }
  }
  /* no conversível, a linha da tampa pelo raio de cima, na frente do U dela, e cada corpo da cabine pelo raio dele */
  if (E.cabineAberta) {
    if (frestas) sementes[sementeDaFresta('DaTampa')] = [0, FORA, m(E.cabineAberta.tampa.z)];
    for (const [corpo, { de }] of Object.entries(raiosDoInterior(E.cabineAberta))) sementes[sementeDaCabine(corpo)] = de.map(m);
  }
  /* as luzes, cada peça pelo raio que vem da ponta, no meio dela na face e nas alturas; a do lado direito no x espelhado */
  for (const luz of Object.values(E.luzes)) {
    if (!luz) continue;
    for (const peca of luz.pecas) {
      const y = m((peca.y[0] + peca.y[1]) / 2);
      const z = luz.sentido * FORA;
      if (peca.centro) { sementes[sementeDaLuz(peca.nome)] = [0, y, z]; continue; }
      const x = (peca.x[0] + luz.xFace) / 2;
      sementes[sementeDaLuz(`${peca.nome}Esq`)] = [m(x), y, z];
      sementes[sementeDaLuz(`${peca.nome}Dir`)] = [m(-x), y, z];
    }
  }
  const detalhes = { paraChoques, frestas, farois: Boolean(E.luzes.frente), lanternas: Boolean(E.luzes.traseira) };
  return { composicao: idDaComposicao(detalhes, carroceria), argumentos: { ...parametros, ...(estilo === 'atual' ? {} : { estilo }), ...sementes } };
}
