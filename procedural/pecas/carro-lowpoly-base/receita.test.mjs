/* A receita do carro low poly de base: o PLANO passa pela normalização com a família, as VARIANTES são os cinco perfis do contrato
   da família, nem mais nem menos, e cada variante, executada pelo registro da receita (o da bancada e da guarda do acervo), sai sem órfão, com toda face na carroceria,
   nas rodas ou nos vidros, cada parte fechada (toda aresta em duas faces), a variante base é a receita sem troca e o sólido da família, e
   o bolsão de cada roda (teto, parede do fundo e fundo da caixa) sai no material escuro próprio da receita, mais escuro que o pneu, e só ele.
 * ---
 * defeito: VARIANTES sem um perfil do contrato ou com perfil que o contrato não tem, o grupo ombro, teto, traseira, vidroTraseiro, frestas, paraChoque, luzes, aro ou cantos sem uma opção do contrato, a TABELA fora das opções escolhidas pela pessoa, PLANO recusado, variante com órfão, face sem
 *   parte ou parte aberta, a receita de base diferente do sólido da família, o bolsão da roda na cor da lataria, que de lado
 *   esconde o arco (rodada 2 do carro de base), ou na cor do pneu, que de lado não se separa dele; o sólido da TABELA que abre, põe
 *   vidro, roda, para-choque, fresta, farol, grade, lanterna ou calota na carroceria (ou a calota no pneu), tira uma luz do traçado das folhas, passa o teto de triângulos, deixa degrau, tira um detalhe do traçado da folha lateral, sobe as faces finas, tira um vidro de rampa do alto escolhido (o corte das portas ou o alto das janelas) ou da moldura, ou fura
 *   a sombra de uma folha, e a folha gravada que não é a da TABELA
 * escopo: [procedural/pecas/carro-lowpoly-base/receita.js, tools/modelar/variantes.mjs]
 * camada: lento
 * teto: 40
 * origem: plano 2 do carro low poly, a receita do carro de base pela família, 2026-12-19
 * prova: procedural/pecas/carro-lowpoly-base/receita.test.mjs
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LIMITES, fidelidadeDasVistas } from '../../../tools/modelar/prancha/prancha-contra-contornos.mjs';
import { examinarDesenho, prancha } from '../../../tools/modelar/prancha/prancha.mjs';
import { manifoldCarregada } from '../../nucleo/manifold.js';
import { LIMITE_DE_FACE_FINA } from '../../nucleo/topologia.js';
import { arcoNaVistaDeLado, conferenciaDasLuzes, conferenciaDosDetalhes, conferenciaDosVidros, degrausDe, facesEstreitas, larguraDaLataria, referenciaDaFamilia, trechosDaFolha } from './referencias/conferencia-do-solido.mjs';
import * as LATERAL from './referencias/lateral.prancha.mjs';
import * as FRONTAL from './referencias/frontal.prancha.mjs';
import * as TRASEIRA from './referencias/traseira.prancha.mjs';
import * as SUPERIOR from './referencias/superior.prancha.mjs';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import { normalizarPlanoDeModelagem } from '../../../src/autoria/plano-de-modelagem.js';
import { aplicarTrocas, lerVariantes, receitaComTabela } from '../../../modulos/esboco-nucleo/src/variantes.js';
import { CONTRATO_LIDO, carroLowpoly } from '../../familias/carro-lowpoly/index.js';
import { bolsoesDasRodas, noBolsao } from '../../familias/carro-lowpoly/camadas.js';
import { moduloDoGrupo } from '../../../tools/modelar/variantes.mjs';
import * as modulo from './receita.js';

const receita = modulo.default;
/* as escolhas da TABELA que saem do padrão da família: o sólido da família com elas é a receita sem troca */
const DA_TABELA = { ombro: modulo.TABELA.ombro, teto: modulo.TABELA.teto, portaMalas: modulo.TABELA.portaMalas, topoDoParaBrisa: modulo.TABELA.topoDoParaBrisa, topoDoVidroTraseiro: modulo.TABELA.topoDoVidroTraseiro, paraChoque: modulo.TABELA.paraChoque, fresta: modulo.TABELA.fresta, farois: modulo.TABELA.farois, lanternas: modulo.TABELA.lanternas, aro: modulo.TABELA.aro, cantos: modulo.TABELA.cantos };
/* as partes da TABELA: as três do corpo e as da camada de detalhes (os para-choques, os faróis com a grade, as lanternas e as calotas);
   o vinco é só o sulco na carroceria, e as frestas só existem com a fresta por linha, no grupo `frestas` */
const LUZES = ['farois', 'grade', 'lanternas', 'calotas'];
const PARTES = ['carroceria', 'rodas', 'vidros', 'paraChoques', ...LUZES];
/* o alvo de triângulos do carro de base, com as calotas (decidido pela pessoa em 2026-12-21, ALINHAMENTO.md; era 1.500 sem elas), e o
   teto do pior canto da matriz */
const ALVO_DE_TRIANGULOS = 1700;
const TETO_DE_TRIANGULOS = 2000;

/* as faces finas da carroceria da TABELA (a tampa no pé e os dois vidros de rampa nas janelas eram 8; o sulco da fresta corta duas
   delas e o fundo dele não deixa outra); com o com-quebra e o vidro traseiro no teto eram 12 */
const FINAS_DA_TABELA = 2;
const RAZAO_DO_VOLUME_COMUM = 1e-5;
const sub = (p, q) => [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
const cruz = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
const finos = ({ vertices, triangulos }) => triangulos.filter((t) => {
  const [a, b, c] = t.map((k) => vertices[k]);
  const L = Math.max(Math.hypot(...sub(a, b)), Math.hypot(...sub(b, c)), Math.hypot(...sub(c, a)));
  return Math.hypot(...cruz(sub(a, b), sub(a, c))) / 2 / (L * L) < LIMITE_DE_FACE_FINA;
}).length;
const volume = ({ vertices, triangulos }) => Math.abs(triangulos.reduce((soma, [a, b, c]) => {
  const [p, q, r] = [vertices[a], vertices[b], vertices[c]];
  return soma + (p[0] * (q[1] * r[2] - q[2] * r[1]) - p[1] * (q[0] * r[2] - q[2] * r[0]) + p[2] * (q[0] * r[1] - q[1] * r[0])) / 6;
}, 0));
/* cada folha da peça com o módulo, a vista do sólido que ela desenha, se a sombra troca os eixos e as escolhas que ela recebe da
   TABELA (a lateral não desenha o ombro nem os altos dos vidros) */
const FOLHAS_DA_PECA = {
  lateral: [LATERAL, 'lado', false, (t) => ({ teto: t.teto, portaMalas: t.portaMalas, farois: t.farois, lanternas: t.lanternas, cantos: t.cantos })],
  frontal: [FRONTAL, 'frente', false, (t) => t],
  traseira: [TRASEIRA, 'frente', false, (t) => t],
  superior: [SUPERIOR, 'planta', true, (t) => t],
};
const sombraContraFolha = (espec, s, vista, trocar) => {
  const nomeDaVista = Object.keys(espec.vistas)[0];
  const giro = (anel) => (trocar ? anel.map(([a, b]) => [b, a]) : anel);
  return fidelidadeDasVistas({ [nomeDaVista]: { trechos: trechosDaFolha(espec) } }, { [nomeDaVista]: s.carroceria.projecoes[vista].map(giro) }, { limite: LIMITES.trecho });
};

/* Os perfis do contrato que faltam nas variantes e os das variantes que o contrato não tem. */
function perfisForaDoContrato(variantes, perfis) {
  const nas = variantes.map((v) => v.tabela.perfil);
  return { faltam: perfis.filter((p) => !nas.includes(p)).sort(), sobram: nas.filter((p) => !perfis.includes(p)).sort() };
}

/* Arestas de uma parte que não estão em exatamente duas faces dela. */
function arestasAbertas(neutro, parte) {
  const conta = new Map();
  for (const f of neutro.F.values()) {
    if (f.parte !== parte) continue;
    f.vs.forEach((a, i) => {
      const b = f.vs[(i + 1) % f.vs.length];
      const chave = a < b ? `${a}_${b}` : `${b}_${a}`;
      conta.set(chave, (conta.get(chave) ?? 0) + 1);
    });
  }
  return [...conta.values()].filter((n) => n !== 2).length;
}

describe('a receita carro-lowpoly-base', () => {
  it('o PLANO passa pela normalização, com a família de objeto veículo e a família procedural carro-lowpoly', () => {
    const plano = normalizarPlanoDeModelagem(receita.PLANO);
    expect(plano.familia).toBe('veiculo');
    expect(plano.familiaProcedural).toBe('carro-lowpoly');
    expect(plano.partes.map((p) => p.nome).sort()).toEqual([...PARTES].sort());
  });

  it('as VARIANTES são os cinco perfis de três volumes do contrato, e a conferência acusa o perfil que falta e o que sobra', () => {
    const perfis = Object.entries(CONTRATO_LIDO.perfis).filter(([, p]) => (p.parametros.perfilDaTraseira ?? 'tres-volumes') === 'tres-volumes').map(([nome]) => nome);
    const variantes = lerVariantes(modulo);
    expect(perfisForaDoContrato(variantes, perfis)).toEqual({ faltam: [], sobram: [] });
    /* defeito plantado: sem o alto e com um perfil inventado */
    const plantadas = [...variantes.filter((v) => v.nome !== 'alto'), { nome: 'perua', tabela: { perfil: 'perua' } }];
    expect(perfisForaDoContrato(plantadas, perfis)).toEqual({ faltam: ['alto'], sobram: ['perua'] });
  });

  it('o grupo ombro das variantes tem as três opções do contrato, a da TABELA (o simples, escolhido pela pessoa) é a receita sem troca, e o grupo que não existe é recusado', () => {
    const opcoes = CONTRATO_LIDO.parametros.ombro.opcoes;
    const doGrupo = lerVariantes(moduloDoGrupo(modulo, 'ombro'));
    expect(doGrupo.map((v) => v.tabela.ombro)).toEqual(opcoes);
    expect(lerVariantes(moduloDoGrupo(modulo, 'perfis'))).toEqual(lerVariantes(modulo));
    expect(moduloDoGrupo(modulo, null)).toBe(modulo);
    expect(() => moduloDoGrupo(modulo, 'rodas')).toThrow(/os grupos são perfis, ombro/);
    const faces = (tabela) => executarReceita(receitaComTabela(receita, aplicarTrocas(receita.PARAMS, tabela))).neutro.F.size;
    expect(modulo.TABELA.ombro).toBe('simples');
    const daTabela = doGrupo.find((v) => v.tabela.ombro === modulo.TABELA.ombro);
    expect(faces(daTabela.tabela)).toBe(executarReceita(receita).neutro.F.size);
    expect(faces(doGrupo[0].tabela)).not.toBe(executarReceita(receita).neutro.F.size);
    /* defeito plantado: o grupo sem o reto não cobre as opções do contrato */
    expect(doGrupo.filter((v) => v.nome !== 'reto').map((v) => v.tabela.ombro)).not.toEqual(opcoes);
  });

  it('o grupo teto das variantes tem as três opções do contrato, e a da TABELA (o plano sem chanfro, escolhido pela pessoa) é a receita sem troca', () => {
    const opcoes = CONTRATO_LIDO.parametros.teto.opcoes;
    const doGrupo = lerVariantes(moduloDoGrupo(modulo, 'teto'));
    expect(doGrupo.map((v) => v.tabela.teto)).toEqual(opcoes);
    expect(modulo.TABELA.teto).toBe('plano-sem-chanfro');
    const impressao = (tabela) => carroLowpoly({ ...modulo.TABELA, ...tabela }).impressao;
    const daReceita = carroLowpoly(DA_TABELA).impressao;
    expect(impressao(doGrupo.find((v) => v.tabela.teto === modulo.TABELA.teto).tabela)).toBe(daReceita);
    /* defeito plantado: as outras duas opções são outro sólido */
    for (const v of doGrupo.filter((x) => x.tabela.teto !== modulo.TABELA.teto)) expect(impressao(v.tabela), v.nome).not.toBe(daReceita);
  });

  it('o grupo traseira das variantes tem as três opções do porta-malas do contrato, e a da TABELA (a tampa no pé, escolhida pela pessoa) é a receita sem troca', () => {
    const opcoes = CONTRATO_LIDO.parametros.portaMalas.opcoes;
    const doGrupo = lerVariantes(moduloDoGrupo(modulo, 'traseira'));
    expect(doGrupo.map((v) => v.tabela.portaMalas)).toEqual(opcoes);
    const impressao = (tabela) => carroLowpoly({ ...modulo.TABELA, ...tabela }).impressao;
    const daReceita = carroLowpoly(DA_TABELA).impressao;
    expect(modulo.TABELA.portaMalas).toBe('tampa-no-pe');
    expect(impressao(doGrupo.find((v) => v.tabela.portaMalas === modulo.TABELA.portaMalas).tabela)).toBe(daReceita);
    /* defeito plantado: as outras duas opções são outro sólido */
    for (const v of doGrupo.filter((x) => x.tabela.portaMalas !== modulo.TABELA.portaMalas)) expect(impressao(v.tabela), v.nome).not.toBe(daReceita);
    for (const v of doGrupo) {
      const { neutro } = executarReceita(receitaComTabela(receita, aplicarTrocas(receita.PARAMS, v.tabela)));
      for (const parte of PARTES) expect(arestasAbertas(neutro, parte), `${v.nome} ${parte}`).toBe(0);
    }
  });

  it('o grupo vidroTraseiro tem as três opções do alto do vidro traseiro, com o para-brisa da TABELA no corte das portas, e a da TABELA (no-corte-das-portas, escolhida pela pessoa) é a receita sem troca', () => {
    const opcoes = CONTRATO_LIDO.parametros.topoDoVidroTraseiro.opcoes;
    const doGrupo = lerVariantes(moduloDoGrupo(modulo, 'vidroTraseiro'));
    expect(doGrupo.map((v) => v.tabela.topoDoVidroTraseiro)).toEqual(opcoes);
    expect(modulo.TABELA.topoDoParaBrisa).toBe('no-corte-das-portas');
    expect(modulo.TABELA.topoDoVidroTraseiro).toBe('no-corte-das-portas');
    const daReceita = carroLowpoly(DA_TABELA).impressao;
    const solido = (tabela) => carroLowpoly({ ...modulo.TABELA, ...tabela });
    expect(solido(doGrupo[2].tabela).impressao).toBe(daReceita);
    /* defeito plantado: o vidro traseiro no teto ou nas janelas é outro sólido, e o para-brisa no teto ou nas janelas também */
    expect(solido(doGrupo[0].tabela).impressao).not.toBe(daReceita);
    expect(solido(doGrupo[1].tabela).impressao).not.toBe(daReceita);
    expect(carroLowpoly({ ...DA_TABELA, topoDoParaBrisa: 'no-teto' }).impressao).not.toBe(daReceita);
    expect(carroLowpoly({ ...DA_TABELA, topoDoParaBrisa: 'nas-janelas' }).impressao).not.toBe(daReceita);
    /* o para-brisa das três está no corte das portas, e o vidro traseiro na altura da opção */
    const altoDoVidroTraseiro = { 'no-teto': null, 'nas-janelas': 'yTopoDasJanelas', 'no-corte-das-portas': 'yAltoDaPorta' };
    const alto = (s, nome) => Math.max(...s.vidros[nome].vertices.map((q) => q[1]));
    for (const v of doGrupo) {
      const s = solido(v.tabela);
      expect(alto(s, 'paraBrisa'), v.nome).toBeCloseTo(s.esqueleto.yAltoDaPorta, 3);
      const esperado = altoDoVidroTraseiro[v.nome];
      if (esperado) expect(alto(s, 'vidroTraseiro'), v.nome).toBeCloseTo(s.esqueleto[esperado], 3);
      else expect(alto(s, 'vidroTraseiro') - s.esqueleto.yAltoDaPorta, v.nome).toBeGreaterThan(40);
      const { neutro } = executarReceita(receitaComTabela(receita, aplicarTrocas(receita.PARAMS, v.tabela)));
      for (const parte of PARTES) expect(arestasAbertas(neutro, parte), `${v.nome} ${parte}`).toBe(0);
    }
  });

  it('os grupos frestas e paraChoque têm as opções do contrato, a da TABELA (o vinco e a peça, escolhidos pela pessoa) é a receita sem troca, e cada uma sai fechada com as partes dela', () => {
    for (const [grupo, escolha, daTabela, partes] of [
      ['frestas', 'fresta', 'vinco', { nenhuma: [], vinco: [], linha: ['frestas'] }],
      ['paraChoque', 'paraChoque', 'peca', { 'na-lataria': [], peca: ['paraChoques'] }],
    ]) {
      const opcoes = CONTRATO_LIDO.parametros[escolha].opcoes;
      const doGrupo = lerVariantes(moduloDoGrupo(modulo, grupo));
      expect(doGrupo.map((v) => v.tabela[escolha]), grupo).toEqual(opcoes);
      expect(modulo.TABELA[escolha], grupo).toBe(daTabela);
      const daReceita = carroLowpoly(DA_TABELA).impressao;
      const solido = (tabela) => carroLowpoly({ ...modulo.TABELA, ...tabela });
      expect(solido(doGrupo.find((v) => v.tabela[escolha] === daTabela).tabela).impressao, grupo).toBe(daReceita);
      /* defeito plantado: as outras opções são outro sólido */
      for (const v of doGrupo.filter((x) => x.tabela[escolha] !== daTabela)) expect(solido(v.tabela).impressao, v.nome).not.toBe(daReceita);
      for (const v of doGrupo) {
        const { neutro } = executarReceita(receitaComTabela(receita, aplicarTrocas(receita.PARAMS, v.tabela)));
        const outra = grupo === 'frestas' ? 'paraChoques' : (modulo.TABELA.fresta === 'linha' ? 'frestas' : null);
        const esperadas = ['carroceria', 'rodas', 'vidros', ...LUZES, ...(outra ? [outra] : []), ...partes[v.nome]].sort();
        expect([...new Set([...neutro.F.values()].map((f) => f.parte))].sort(), v.nome).toEqual(esperadas);
        for (const parte of esperadas) expect(arestasAbertas(neutro, parte), `${v.nome} ${parte}`).toBe(0);
      }
    }
  });

  it('os grupos luzes e aro têm as opções do contrato, a da TABELA (os faróis dois-retangulares, as lanternas nos-cantos e a calota, escolhidos pela pessoa) é a receita sem troca, e cada uma sai fechada só com as partes dela', () => {
    const daReceita = carroLowpoly(DA_TABELA).impressao;
    const solido = (tabela) => carroLowpoly({ ...modulo.TABELA, ...tabela });
    const doGrupoLuzes = lerVariantes(moduloDoGrupo(modulo, 'luzes'));
    const combinacoes = CONTRATO_LIDO.parametros.farois.opcoes.flatMap((f) => CONTRATO_LIDO.parametros.lanternas.opcoes.map((l) => `${f}/${l}`));
    expect(doGrupoLuzes.map((v) => `${v.tabela.farois}/${v.tabela.lanternas}`).sort()).toEqual(combinacoes.sort());
    const doGrupoAro = lerVariantes(moduloDoGrupo(modulo, 'aro'));
    expect(doGrupoAro.map((v) => v.tabela.aro)).toEqual(CONTRATO_LIDO.parametros.aro.opcoes);
    expect([modulo.TABELA.farois, modulo.TABELA.lanternas, modulo.TABELA.aro]).toEqual(['dois-retangulares', 'nos-cantos', 'calota']);
    const impressoes = new Set();
    for (const v of [...doGrupoLuzes, ...doGrupoAro]) {
      const t = { ...modulo.TABELA, ...v.tabela };
      const daTabela = t.farois === modulo.TABELA.farois && t.lanternas === modulo.TABELA.lanternas && t.aro === modulo.TABELA.aro;
      /* defeito plantado: a opção fora da TABELA é outro sólido */
      expect(solido(v.tabela).impressao === daReceita, v.nome).toBe(daTabela);
      if (!daTabela) impressoes.add(solido(v.tabela).impressao);
      const { neutro } = executarReceita(receitaComTabela(receita, aplicarTrocas(receita.PARAMS, v.tabela)));
      const esperadas = ['carroceria', 'rodas', 'vidros', 'paraChoques',
        ...(t.farois !== 'nenhum' ? ['farois', 'grade'] : []), ...(t.lanternas !== 'nenhuma' ? ['lanternas'] : []), ...(t.aro === 'calota' ? ['calotas'] : [])].sort();
      expect([...new Set([...neutro.F.values()].map((f) => f.parte))].sort(), v.nome).toEqual(esperadas);
      for (const parte of esperadas) expect(arestasAbertas(neutro, parte), `${v.nome} ${parte}`).toBe(0);
    }
    /* as quatro opções fora da TABELA (sem luzes, só faróis, só lanternas, sem calota) são quatro sólidos diferentes */
    expect(impressoes.size).toBe(4);
  });

  it('o grupo cantos tem as três opções novas do contrato, sem o chanfro-inteiro do padrão; a TABELA tem o reto, escolhido pela pessoa, e cada uma é outro sólido e sai fechada', () => {
    const opcoes = CONTRATO_LIDO.parametros.cantos.opcoes;
    const doGrupo = lerVariantes(moduloDoGrupo(modulo, 'cantos'));
    expect(modulo.TABELA.cantos).toBe('reto');
    expect(doGrupo.map((v) => v.tabela.cantos)).toEqual(opcoes.filter((o) => o !== 'chanfro-inteiro'));
    const daReceita = carroLowpoly(DA_TABELA).impressao;
    const impressoes = doGrupo.map((v) => carroLowpoly({ ...DA_TABELA, ...v.tabela }).impressao);
    /* defeito plantado: as três são três sólidos, e só a do reto é o da receita */
    expect(new Set(impressoes).size).toBe(3);
    expect(impressoes.filter((i) => i === daReceita)).toHaveLength(1);
    expect(carroLowpoly({ ...DA_TABELA, cantos: 'chanfro-inteiro' }).impressao).not.toBe(daReceita);
    for (const v of doGrupo) {
      const { neutro } = executarReceita(receitaComTabela(receita, aplicarTrocas(receita.PARAMS, v.tabela)));
      for (const parte of PARTES) expect(arestasAbertas(neutro, parte), `${v.nome} ${parte}`).toBe(0);
    }
  });

  it('cada variante, pelo registro da receita, sai sem órfão, com toda face numa parte e cada parte fechada', () => {
    for (const v of lerVariantes(modulo)) {
      const copia = receitaComTabela(receita, aplicarTrocas(receita.PARAMS, v.tabela));
      const { neutro } = executarReceita(copia);
      expect(neutro.orfaos ?? [], v.nome).toEqual([]);
      const faces = [...neutro.F.values()];
      expect(faces.filter((f) => !PARTES.includes(f.parte)), v.nome).toEqual([]);
      for (const parte of PARTES) expect(arestasAbertas(neutro, parte), `${v.nome} ${parte}`).toBe(0);
      expect(faces.filter((f) => f.parte === 'vidros').every((f) => f.material === 'vidro'), v.nome).toBe(true);
    }
  });

  it('a receita sem troca é o sólido da família com a TABELA dela, com o número de triângulos dele', () => {
    const { neutro } = executarReceita(receita);
    const s = carroLowpoly(DA_TABELA);
    expect(neutro.F.size).toBe(s.numeroDeTriangulos);
  });

  it('o sólido da TABELA passa nas guardas da família e da peça, e as quatro folhas gravadas são as dele, com a sombra no gate', () => {
    const s = carroLowpoly(DA_TABELA);
    expect(s.carroceria.fechado).toBe(true);
    expect(s.carroceria.projecoes.frente).toHaveLength(1);
    expect(s.numeroDeTriangulos).toBeLessThanOrEqual(TETO_DE_TRIANGULOS);
    expect(s.numeroDeTriangulos).toBeLessThanOrEqual(ALVO_DE_TRIANGULOS);
    expect(degrausDe(facesEstreitas(s.carroceria, { referencia: referenciaDaFamilia(s), vidros: { ...s.vidros, ...s.paraChoques, ...s.frestas, ...s.farois, ...s.grade, ...s.lanternas } }))).toEqual([]);
    expect(finos(s.carroceria)).toBeLessThanOrEqual(FINAS_DA_TABELA);
    for (const [nome, v] of Object.entries(conferenciaDosVidros(s))) {
      expect(v.fechado, nome).toBe(true);
      expect(v.volumeComum, nome).toBeLessThanOrEqual(RAZAO_DO_VOLUME_COMUM * volume(s.vidros[nome]));
      if (v.moldura) expect(v.moldura.ok, nome).toBe(true);
    }
    const wasm = manifoldCarregada();
    const manifold = ({ vertices, triangulos }) => new wasm.Manifold(new wasm.Mesh({ numProp: 3, vertProperties: Float32Array.from(vertices.flat()), triVerts: Uint32Array.from(triangulos.flat()) }));
    const carroceria = manifold(s.carroceria);
    for (const [nome, r] of Object.entries(s.rodas)) {
      const roda = manifold(r);
      const comum = wasm.Manifold.intersection(carroceria, roda);
      expect(comum.volume(), nome).toBe(0);
      comum.delete(); roda.delete();
    }
    /* os para-choques, as frestas, os faróis, a grade e as lanternas enchem o recorte deles na carroceria, sem volume comum com ela */
    for (const [nome, d] of Object.entries({ ...s.paraChoques, ...s.frestas, ...s.farois, ...s.grade, ...s.lanternas })) {
      expect(d.fechado, nome).toBe(true);
      const m = manifold(d);
      const comum = wasm.Manifold.intersection(carroceria, m);
      expect(comum.volume(), nome).toBeLessThanOrEqual(RAZAO_DO_VOLUME_COMUM * volume(d));
      comum.delete(); m.delete();
    }
    /* cada calota enche o recorte dela no pneu, sem volume comum com ele nem com a carroceria */
    expect(Object.keys(s.calotas)).toHaveLength(4);
    const rodas = Object.values(s.rodas).map(manifold);
    for (const [nome, c] of Object.entries(s.calotas)) {
      expect(c.fechado, nome).toBe(true);
      const m = manifold(c);
      for (const outro of [carroceria, ...rodas]) {
        const comum = wasm.Manifold.intersection(outro, m);
        expect(comum.volume(), nome).toBeLessThanOrEqual(RAZAO_DO_VOLUME_COMUM * volume(c));
        comum.delete();
      }
      m.delete();
    }
    for (const r of rodas) r.delete();
    expect(conferenciaDosDetalhes(s).ok).toBe(true);
    expect(conferenciaDasLuzes(s).ok).toBe(true);
    carroceria.delete();
    /* os dois vidros de rampa: o alto no corte das portas (1345), 40 mm acima do alto das janelas (1305), e a moldura de 40 mm nos
       lados e no pé */
    const moldura = s.esqueleto.p.molduraDaJanela;
    expect([s.esqueleto.yAltoDaPorta, s.esqueleto.yTopoDasJanelas].map(Math.round)).toEqual([1345, 1305]);
    const altoEsperado = { paraBrisa: s.esqueleto.yAltoDaPorta, vidroTraseiro: s.esqueleto.yAltoDaPorta };
    for (const nome of ['paraBrisa', 'vidroTraseiro']) {
      expect(Math.max(...s.vidros[nome].vertices.map((q) => q[1])), nome).toBeCloseTo(altoEsperado[nome], 3);
      const { lados } = larguraDaLataria(s, nome);
      for (const lado of ['lado', 'baixo']) {
        expect(lados[lado].menor, `${nome} ${lado}`).toBeGreaterThan(moldura - 0.5);
        expect(lados[lado].maior, `${nome} ${lado}`).toBeLessThan(moldura + 0.5);
      }
    }
    for (const [folha, [m, vista, trocar, daTabela]] of Object.entries(FOLHAS_DA_PECA)) {
      const { svg, relatorio, desenho } = prancha(m.especDaFolha(daTabela(DA_TABELA)));
      expect(relatorio.alertas, folha).toEqual([]);
      expect(examinarDesenho(desenho).colisoes, folha).toEqual([]);
      expect(readFileSync(new URL(`./referencias/${folha}.prancha.svg`, import.meta.url), 'utf8'), folha).toBe(svg);
      expect(sombraContraFolha(m.especDaFolha(daTabela(DA_TABELA)), s, vista, trocar).ok, folha).toBe(true);
    }
    expect(arcoNaVistaDeLado(s, { trechos: trechosDaFolha(LATERAL.especDaFolha(FOLHAS_DA_PECA.lateral[3](DA_TABELA))) }).ok).toBe(true);
    /* defeito plantado: a sombra da TABELA contra a folha lateral do com-quebra fura o gate na traseira, e a folha traseira do vidro no
       teto não é a gravada */
    const furados = sombraContraFolha(LATERAL.especDaFolha({ teto: DA_TABELA.teto }), s, 'lado', false).vistas[0].trechos.filter((t) => !t.ok).map((t) => t.nome);
    expect(furados).toEqual(['traseira']);
    expect(prancha(TRASEIRA.especDaFolha({ ...DA_TABELA, topoDoVidroTraseiro: 'no-teto' })).svg).not.toBe(readFileSync(new URL('./referencias/traseira.prancha.svg', import.meta.url), 'utf8'));
  });

  it('o bolsão de cada roda sai no material escuro da receita, e só ele; sem os passos do bolsão, a carroceria sai inteira na lataria', () => {
    /* as faces da carroceria, em mm, com o material de cada uma */
    const daCarroceria = (passos) => {
      const { neutro } = executarReceita({ ...receita, get PASSOS() { return passos; } });
      return [...neutro.F.values()].filter((f) => f.parte === 'carroceria').map((f) => ({
        material: f.material, centro: [0, 1, 2].map((e) => (f.vs.reduce((soma, v) => soma + neutro.V.get(v)[e], 0) / f.vs.length) * 1000),
      }));
    };
    for (const v of lerVariantes(modulo)) {
      const copia = receitaComTabela(receita, aplicarTrocas(receita.PARAMS, v.tabela));
      const bolsoes = bolsoesDasRodas(carroLowpoly(v.tabela).esqueleto.A);
      const faces = daCarroceria(copia.PASSOS);
      const pintadas = faces.filter((f) => f.material === modulo.MATERIAL_DOS_BOLSOES).length;
      expect(pintadas, v.nome).toBeGreaterThan(100);
      for (const f of faces) expect(f.material === modulo.MATERIAL_DOS_BOLSOES, `${v.nome} ${f.centro}`).toBe(noBolsao(f.centro, bolsoes));
    }
    /* o bolsão tem material próprio, mais escuro que o pneu, para o anel dele em volta do pneu se separar de lado */
    const cor = modulo.MATERIAIS[modulo.MATERIAL_DOS_BOLSOES].cor;
    expect(cor).not.toBe(modulo.MATERIAIS[modulo.MATERIAL_DA_PARTE.rodas].cor);
    const luz = (hex) => [1, 3, 5].reduce((soma, i) => soma + parseInt(hex.slice(i, i + 2), 16), 0);
    expect(luz(cor)).toBeLessThan(luz(modulo.MATERIAIS[modulo.MATERIAL_DA_PARTE.rodas].cor));
    /* defeito plantado: a receita sem os passos de material do bolsão */
    const sem = receita.PASSOS.filter(([op, a]) => !(op === 'material' && a.usa === modulo.MATERIAL_DOS_BOLSOES && a.sel?.onde));
    expect(daCarroceria(sem).every((f) => f.material === 'lataria')).toBe(true);
  });
});
