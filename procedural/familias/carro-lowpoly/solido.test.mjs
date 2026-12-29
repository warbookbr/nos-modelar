/* O sólido do carro da prancha pela família carro-lowpoly, com as opções de antes ditas por nome, em camadas pelo ajudante `solidoPelasVistas`: o contrato tem os
   parâmetros e as faixas da ficha do motor, cada extremo da faixa e cada opção constrói um sólido fechado ou é recusado com
   mensagem, a união das camadas fica fechada, a sombra da carroceria fica no gate da ficha contra as três folhas da prancha
   aprovada, as linhas de dentro do teto e dos chanfros do teto ficam no gate contra as faces de mesmo nome (a estufa cortada
   nos quatro cantos do teto pelo plano dos três pontos do canto), as do para-brisa e do vidro traseiro contra a borda do vidro,
   nenhuma face plana mais estreita que 60 mm fica sem trecho de folha ou sem o vidro rente que a cobre, e mudar um parâmetro reprova, pelo nome, o trecho da
   folha ou a linha de dentro que ele governa, também entre os vértices.
 * ---
 * defeito: carroceria da família afastada da prancha aprovada, para-brisa, vidro traseiro ou teto longe das linhas de dentro,
 *   face plana mais estreita que 60 mm que nenhuma folha pede (a prateleira da estufa mais estreita que o pé da seção),
 *   união das camadas aberta, roda fora do centro do esqueleto, orçamento de triângulos furado, malha não determinística,
 *   contrato fora da ficha do motor, arco da roda recortado na largura inteira (o fundo aparece pelo arco), pneu que cruza
 *   a carroceria, ou o arco que a vista de lado mostra (a borda do bolsão da roda com a lataria) longe do trecho do arco da folha,
 *   como o de 735 mm que o crítico leu na rodada 2, ou a face comprida da união triangulada em leque, com triângulo fino onde a
 *   face tem triangulação sem ele
 * escopo: [procedural/familias/carro-lowpoly/camadas.js, procedural/familias/carro-lowpoly/solido.js, procedural/familias/carro-lowpoly/contornos.js, procedural/pecas/carro-lowpoly-base/referencias/conferencia-do-solido.mjs, procedural/familias/carro-lowpoly/contrato.js, procedural/familias/carro-lowpoly/familia.json, procedural/familias/carro-lowpoly/index.js]
 * camada: lento
 * teto: 40
 * origem: fatia 3 do plano 2 do carro low poly, 2026-12-19
 * prova: procedural/familias/carro-lowpoly/solido.test.mjs
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ErroChamadaDeFamilia } from '../../../src/autoria/chamar-familia.js';
import { LIMITES, fidelidadeDasVistas } from '../../../tools/modelar/prancha/prancha-contra-contornos.mjs';
import { parametrosDoCarroDeBase } from '../../pecas/carro-lowpoly-base/referencias/contornos-da-familia.mjs';
import { LARGURA_MINIMA_DA_FACE, arcoNaVistaDeLado, conferenciaDosVidros, degrausDe, facesEstreitas, linhasDeDentro, referenciaDaFamilia, sombraContraAsFolhas } from '../../pecas/carro-lowpoly-base/referencias/conferencia-do-solido.mjs';
import { TABELA } from '../../pecas/carro-lowpoly-base/receita.js';
import { manifoldCarregada } from '../../nucleo/manifold.js';
import { solidoPelasVistas, sombrasNasVistas } from '../../nucleo/lacos-pelas-vistas.js';
import { INTERNAS, bolsoesDasRodas, camadasDaFamilia, folgaDaCaixa, noBolsao, xDentroDoPneu } from './camadas.js';
import { ESCOLHAS, PARAMETROS } from './contornos.js';
import { CONTRATO_LIDO, parametrosDoCarro } from './index.js';
import { carroDeAntes, parametrosDeAntes } from './opcoes-de-antes.js';
import { carroceriaDasVistas, solidoDoCarro, trocarDiagonais } from './solido.js';
import { lacosDaFrente, triangulosDaCabine } from './medir-cabine.js';
import { LIMITE_DE_FACE_FINA } from '../../nucleo/topologia.js';

const FICHA = new URL('../../../docs/modelar/banco-de-provas/carro-lowpoly-motor-2026-12-18/FICHA-DO-MOTOR.md', import.meta.url);
const numeroBr = (texto) => Number(texto.trim().replace(/\./g, '').replace(',', '.').replace('−', '-'));
/* a tabela "Parâmetros numéricos" da ficha: nome, faixa e carro de base */
function tabelaDaFicha() {
  const texto = readFileSync(FICHA, 'utf8');
  const secao = texto.slice(texto.indexOf('## Parâmetros numéricos'), texto.indexOf('## Escolhas'));
  return secao.split('\n').filter((l) => /^\| (esqueleto|corpo|estufa|ombro) \|/.test(l)).map((l) => {
    const [, , nome, , faixa, base] = l.split('|').map((c) => c.trim());
    const id = nome === 'moldura da janela' ? 'molduraDaJanela' : nome.split(',')[0].trim();
    const [minimo, maximo] = faixa.split(' a ').map(numeroBr);
    return { id, minimo, maximo, base: numeroBr(base) };
  });
}

const pior = (relato) => Math.max(...relato.vistas[0].trechos.map((t) => t.desvio));
const fora = (relato) => relato.vistas[0].trechos.filter((t) => !t.ok).map((t) => t.nome).sort();

const DO_REALISTA = ['farol', 'construcao', 'aberturaDianteiraEsq', 'aberturaDianteiraDir', 'aberturaTraseiraEsq', 'aberturaTraseiraDir'];

describe('contrato da família carro-lowpoly', () => {
  it('tem os 27 parâmetros da ficha, com a faixa e o carro de base dela, e as duas escolhas só com a opção que tem forma', () => {
    const ficha = tabelaDaFicha();
    expect(ficha.map((l) => l.id)).toEqual([...PARAMETROS]);
    for (const { id, minimo, maximo, base } of ficha) {
      expect(CONTRATO_LIDO.parametros[id], id).toMatchObject({ minimo, maximo, padrao: base });
    }
    /* cada opção da ficha entra no contrato quando tiver forma; até lá a escolha lista só a construída, a mesma de contornos.js */
    expect(CONTRATO_LIDO.parametros.ombroDoArco).toMatchObject({ tipo: 'escolha', opcoes: [...ESCOLHAS.ombroDoArco], padrao: 'nenhum' });
    expect(CONTRATO_LIDO.parametros.perfilDaTraseira).toMatchObject({ tipo: 'escolha', opcoes: [...ESCOLHAS.perfilDaTraseira], padrao: 'tres-volumes' });
  });

  it('com as opções de antes ditas por nome é o carro da prancha, e a chamada sem parâmetro tem as escolhas da TABELA do carro de base', () => {
    const { perfil: _perfil, ...daTabela } = TABELA;
    /* as escolhas do carro realista não mudam carro nenhum enquanto `detalhe` não o pede */
    /* a escala da cabine, o raio dos cantos e o nível de detalhe entraram depois da ficha, e em 1, em 0 e em `simples` não mudam carro nenhum */
    const daPrancha = { ...parametrosDoCarroDeBase(), escalaDaCabine: 1, raioDosCantos: 0, detalhe: 'simples', ...Object.fromEntries(DO_REALISTA.map((nome) => [nome, CONTRATO_LIDO.parametros[nome].padrao])) };
    expect(parametrosDoCarro({})).toEqual({ ...daPrancha, ...daTabela });
    expect(parametrosDeAntes({})).toEqual(daPrancha);
  });

  it('cada extremo de cada faixa e cada opção constrói um sólido fechado ou é recusado com a restrição ou a opção que serve', () => {
    const recusas = [];
    let maisTriangulos = 0;
    for (const [nome, p] of Object.entries(CONTRATO_LIDO.parametros)) {
      /* as escolhas do carro realista só valem com ele, e quem as confere é `realista-pedido.test.mjs` */
      if (DO_REALISTA.includes(nome)) continue;
      for (const valor of p.tipo === 'escolha' ? (nome === 'detalhe' ? p.opcoes.filter((o) => o !== 'realista') : p.opcoes) : [p.minimo, p.maximo]) {
        let s;
        /* o hatch, a perua, a picape e o SUV partem do perfil deles: sobre o carro de base, a restrição do vidro longe da face de trás os recusa */
        try { s = carroDeAntes({ ...(['hatch', 'perua', 'picape', 'suv', 'van', 'conversivel'].includes(valor) ? { perfil: valor } : {}), [nome]: valor }); } catch (erro) {
          expect(erro, `${nome}=${valor}`).toBeInstanceOf(ErroChamadaDeFamilia);
          /* a do carro detalhado, que recusa as opções de antes, é da camada dele (`detalhado.js`) */
          expect([...CONTRATO_LIDO.restricoes.map((r) => r.id), 'detalhado-pede-as-pecas'], `${nome}=${valor}`).toContain(erro.restricao);
          recusas.push(`${nome}=${valor}`);
          continue;
        }
        expect(s.carroceria.fechado, `${nome}=${valor}`).toBe(true);
        for (const v of ['lado', 'frente', 'planta']) expect(s.carroceria.projecoes[v], `${nome}=${valor} ${v}`).toHaveLength(v === 'frente' ? lacosDaFrente(s) : 1);
        maisTriangulos = Math.max(maisTriangulos, triangulosDaCabine(s).carro);
      }
    }
    /* só os extremos que as restrições de construção recusam: as opções listadas têm forma */
    expect(recusas.filter((r) => /^(ombroDoArco|perfilDaTraseira)=/.test(r))).toEqual([]);
    expect(recusas.length).toBeLessThan(20);
    expect(maisTriangulos).toBeLessThanOrEqual(2000);
    expect(carroDeAntes({ ladosDoArco: 16, ladosDoPneu: 24 }).numeroDeTriangulos).toBeLessThanOrEqual(2000);
  });

  it('recusa a opção sem forma dizendo a que serve, e a restrição violada pelo id', () => {
    expect(() => parametrosDeAntes({ ombroDoArco: 'bolha' })).toThrow(/parametros\.ombroDoArco recebeu "bolha"; aceito: uma das opções da escolha 'ombroDoArco': nenhum/);
    expect(() => parametrosDeAntes({ picoDoTeto: 5 })).toThrow(/canto-do-teto-nao-come-o-chanfro/);
    expect(() => parametrosDeAntes({ comprimentoDoTeto: 0.44 })).toThrow(/teto-antes-do-vidro-traseiro/);
  });
});

describe('sólido do carro de base em camadas', () => {
  const s = carroDeAntes();

  it('une o corpo de baixo com as duas caixas de roda e a estufa numa carroceria fechada, com as rodas, em até 1.500 triângulos', () => {
    expect(Object.keys(s.camadas)).toEqual(['corpoDeBaixo', 'corpoDeBaixo.caixaDianteira', 'corpoDeBaixo.caixaTraseira', 'estufa']);
    for (const c of Object.values(s.camadas)) expect(c.fechado).toBe(true);
    expect(s.carroceria.fechado).toBe(true);
    expect(s.carroceria.arestasAbertas).toBe(0);
    expect(s.numeroDeTriangulos).toBeLessThanOrEqual(1500);
    /* cada face da carroceria leva o nome da camada e do trecho que a gerou */
    const nomes = new Set(s.carroceria.faces.flatMap((f) => f.nomes));
    for (const nome of ['estufa:lado.paraBrisa', 'estufa:lado.vidroTraseiro', 'estufa:frente.chanfroDoTetoEsq', 'estufa:frente.teto', 'corpoDeBaixo:lado.arcoDianteiro']) expect(nomes).toContain(nome);
    /* a coluna fica no plano do vidro: o para-brisa e o vidro traseiro, com as colunas, são uma face plana cada um */
    const plana = (nome) => {
      const faces = s.carroceria.faces.filter((f) => f.nomes.includes(nome));
      const vs = [...new Set(faces.flatMap((f) => f.triangulos.flatMap((t) => s.carroceria.triangulos[t])))].map((k) => s.carroceria.vertices[k]);
      const [a, b, c] = s.carroceria.triangulos[faces[0].triangulos[0]].map((k) => s.carroceria.vertices[k]);
      const u = b.map((v, k) => v - a[k]);
      const w = c.map((v, k) => v - a[k]);
      const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const t = Math.hypot(...n);
      return Math.max(...vs.map((v) => Math.abs(n.reduce((soma, nk, k) => soma + nk * (v[k] - a[k]), 0) / t)));
    };
    expect(plana('estufa:lado.paraBrisa')).toBeLessThan(0.01);
    expect(plana('estufa:lado.vidroTraseiro')).toBeLessThan(0.01);
  });

  it('as linhas de dentro dos vidros, do teto e dos chanfros do teto ficam a até 5 mm das faces de mesmo nome', () => {
    const porLinha = Object.fromEntries(linhasDeDentro(s.carroceria).map((l) => [`${l.vista}.${l.camada}`, l.desvio]));
    for (const linha of ['planta.teto', 'planta.faceCentralDoTeto',
      'planta.chanfroDoTetoEsq', 'planta.chanfroDoTetoDir']) {
      expect(porLinha[linha], linha).toBeLessThanOrEqual(LIMITES.trecho);
    }
  });

  it('corta a estufa nos quatro cantos do teto pelo plano dos três pontos do canto, num triângulo cada, e só ali', () => {
    const placa = s.camadas.estufa;
    const cortes = s.vistas.estufa.cortes;
    expect(cortes.map((c) => c.nome)).toEqual(['cantoDoTetoDianteiroEsq', 'cantoDoTetoDianteiroDir', 'cantoDoTetoTraseiroEsq', 'cantoDoTetoTraseiroDir']);
    expect(placa.fechado).toBe(true);
    expect(placa.semFace).toEqual([]);
    const { bordaD, bordaT, vidros } = s.esqueleto;
    const [, vAlto] = vidros;
    for (const corte of cortes) {
      const [p, q, r] = corte.pontos.map(([, ponto]) => ponto);
      const u = q.map((c, k) => c - p[k]);
      const w = r.map((c, k) => c - p[k]);
      const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const t = Math.hypot(...n);
      const fora = (x) => (n[0] * (x[0] - p[0]) + n[1] * (x[1] - p[1]) + n[2] * (x[2] - p[2])) / t;
      /* nenhum vértice da placa fica do lado de fora, e a face do corte fica no plano */
      for (const v of placa.vertices) expect(fora(v), corte.nome).toBeLessThan(0.02);
      const face = placa.faces.filter((f) => f.nomes.includes(`corte.${corte.nome}`));
      expect(face, corte.nome).toHaveLength(1);
      /* os três pontos ficam nas arestas da estufa, e o corte tira só o canto: a face dele é o triângulo deles, sem outro vértice */
      for (const k of new Set(face[0].triangulos.flatMap((tri) => placa.triangulos[tri]))) {
        expect(Math.min(...[p, q, r].map((c) => Math.hypot(...c.map((v, i) => v - placa.vertices[k][i])))), corte.nome).toBeLessThan(0.02);
      }
      for (const k of new Set(face[0].triangulos.flatMap((tri) => placa.triangulos[tri]))) expect(Math.abs(fora(placa.vertices[k])), corte.nome).toBeLessThan(0.02);
    }
    /* o canto da estufa na borda do teto fica no canto do vidro (590), e não onde o chanfro plano da seção chegaria (615) */
    for (const z of [bordaD[0], bordaT[0]]) for (const sx of [1, -1]) {
      const naBorda = placa.vertices.filter((v) => Math.abs(v[2] - z) < 0.5 && Math.abs(v[1] - vAlto[1]) < 0.5).map((v) => v[0] * sx).filter((x) => x > 0);
      expect(Math.max(...naBorda), `z ${z}`).toBeCloseTo(vAlto[0], 1);
    }
    /* a carroceria leva o nome do corte na face do canto */
    const nomes = new Set(s.carroceria.faces.flatMap((f) => f.nomes));
    for (const c of cortes) expect(nomes).toContain(`estufa:corte.${c.nome}`);
  });

  it('acusa nas linhas de dentro e na borda dos vidros o defeito plantado, vista a vista: o para-brisa mais deitado e a estufa mais larga', () => {
    const linhas = (p) => {
      const sp = carroDeAntes(p);
      const vidros = conferenciaDosVidros(sp);
      const dosVidros = Object.fromEntries(['paraBrisa', 'vidroTraseiro'].flatMap((nome) => vidros[nome].contraAsFolhas.map((c) => [`${c.folha}.${c.camada}`, c.desvio])));
      return { ...Object.fromEntries(linhasDeDentro(sp.carroceria).map((l) => [`${l.vista}.${l.camada}`, l.desvio])), ...dosVidros };
    };
    /* deitado, o para-brisa recua o teto inteiro na planta; de frente, as alturas e as larguras do vidro ficam */
    const deitado = linhas({ inclinacaoDoParaBrisa: 56 });
    for (const linha of ['superior.paraBrisa', 'planta.teto', 'superior.vidroTraseiro', 'planta.chanfroDoTetoEsq', 'planta.chanfroDoTetoDir']) expect(deitado[linha], linha).toBeGreaterThan(LIMITES.trecho);
    expect(deitado['frontal.paraBrisa']).toBeLessThanOrEqual(LIMITES.trecho);
    /* com a borda do teto 25 mm para fora, a seção dos vidros alarga com ela, de cima e de frente */
    const larga = linhas({ afunilamentoDaEstufa: 150 });
    for (const linha of ['superior.paraBrisa', 'frontal.paraBrisa', 'planta.teto', 'planta.faceCentralDoTeto', 'planta.chanfroDoTetoEsq', 'planta.chanfroDoTetoDir']) expect(larga[linha], linha).toBeGreaterThan(LIMITES.trecho);
  });

  it('põe cada roda, prisma de ladosDoPneu lados, no centro de roda do esqueleto, com um vértice no chão', () => {
    const { A } = s.esqueleto;
    const centros = { dianteiraEsq: [A.meiaBitola, A.R, A.zD], dianteiraDir: [-A.meiaBitola, A.R, A.zD], traseiraEsq: [A.meiaBitola, A.R, A.zT], traseiraDir: [-A.meiaBitola, A.R, A.zT] };
    for (const [nome, r] of Object.entries(s.rodas)) {
      expect(r.fechado, nome).toBe(true);
      const media = [0, 1, 2].map((c) => r.vertices.reduce((soma, v) => soma + v[c], 0) / r.vertices.length);
      media.forEach((v, c) => expect(v, `${nome}[${c}]`).toBeCloseTo(centros[nome][c], 2));
      expect(Math.min(...r.vertices.map((v) => v[1])), nome).toBeCloseTo(0, 3);
    }
    for (const n of [8, 24]) {
      const outra = carroDeAntes({ ladosDoPneu: n });
      expect(outra.rodas.dianteiraEsq.numeroDeTriangulos).toBe(4 * n - 4);
      expect(outra.rodas.dianteiraEsq.vertices).toHaveLength(2 * n);
    }
  });

  it('é determinístico: a mesma chamada dá a mesma impressão da malha', () => {
    expect(carroDeAntes().impressao).toBe(s.impressao);
    expect(carroDeAntes({ ladosDoArco: 13 }).impressao).not.toBe(s.impressao);
  });

  it('a sombra da carroceria fica no gate da ficha contra as folhas lateral, frontal e superior', () => {
    const r = sombraContraAsFolhas(s.carroceria);
    for (const [folha, relato] of Object.entries(r)) {
      expect(relato.falhas, folha).toEqual([]);
      expect(pior(relato), folha).toBeLessThanOrEqual(LIMITES.trecho);
      expect(relato.vistas[0].silhueta.sobreposicao, folha).toBeGreaterThanOrEqual(LIMITES.silhuetaSobreposicao);
      expect(relato.vistas[0].silhueta.aneis, folha).toBe(1);
    }
  });

  it('acusa o defeito plantado pelo nome do trecho: o nariz mais baixo, o arco de 6 lados entre os vértices e a frente mais afunilada na planta', () => {
    /* sem o acerto das faces finas, que leva um vértice do arco pelo círculo e soma 0,2 mm ao desvio da corda */
    const nariz = sombraContraAsFolhas(solidoDoCarro(parametrosDeAntes({ alturaDoNariz: 0.85 }), { acertar: false }).carroceria);
    expect(fora(nariz.lateral)).toEqual(['frente']);
    expect(nariz.frontal.ok && nariz.superior.ok).toBe(true);
    /* os vértices do arco ficam no círculo da folha; o desvio é o da corda, entre eles */
    const arco = sombraContraAsFolhas(carroDeAntes({ ladosDoArco: 6 }).carroceria);
    expect(fora(arco.lateral)).toEqual(['arcoDianteiro', 'arcoTraseiro']);
    const planta = sombraContraAsFolhas(carroDeAntes({ afunilamentoDaFrente: 0.15 }).carroceria);
    /* o canto do chanfro recua no flanco, e os lados encurtam com ele; a traseira fica */
    expect(fora(planta.superior)).toEqual(['frente', 'ladoDir', 'ladoEsq']);
    expect(planta.lateral.ok).toBe(true);
  });
});

/* A caixa de roda: o arco recorta só da lataria até a parede, a `folgaDaCaixa` da face de dentro do pneu, e o meio do carro fica
   cheio. Mede-se pela fatia do meio (|x| até a parede menos 1 mm), projetada de lado: o ponto entre o alto do pneu e o alto do
   arco fica dentro dela, e fora da sombra da borda de fora, onde o arco aparece. O pneu não cruza a carroceria (volume da
   interseção nulo). Defeitos plantados: o carro sem as caixas (o arco na largura inteira, como antes de 2026-12-19) e a roda
   empurrada para dentro além da folga. */
/* A face estreita da carroceria é degrau quando nenhuma folha a pede. A estufa de 760 na planta, contra o pé de 775 da seção, deixava
   sobre o corpo uma prateleira de 15 mm em y 905, uma parede até y 960 e dois degraus do corpo, e nada a acusava (2026-12-19). */
/* a régua das lascas: os triângulos com área sobre o quadrado da maior aresta abaixo do limite */
const finos = ({ vertices, triangulos }) => triangulos.filter((t) => {
  const [a, b, c] = t.map((k) => vertices[k]);
  const s = (p, q) => q.map((v, e) => v - p[e]);
  const [u, w] = [s(a, b), s(a, c)];
  const area = Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) / 2;
  const L = Math.max(Math.hypot(...s(a, b)), Math.hypot(...s(b, c)), Math.hypot(...s(c, a)));
  return area / (L * L) < LIMITE_DE_FACE_FINA;
}).length;
const bordaAberta = (triangulos) => {
  const arestas = new Set(triangulos.flatMap((t) => [0, 1, 2].map((k) => `${t[k]},${t[(k + 1) % 3]}`)));
  return [...arestas].filter((a) => !arestas.has(a.split(',').reverse().join(','))).sort();
};

describe('a troca de diagonais na união das camadas', () => {
  /* a tampa atrás do vidro traseiro, 3.000 por 57 mm, com o pé das colunas a 75 mm de cada ponta: em leque a partir de um canto,
     como a união a entregava, sai com um triângulo fino; a face tem triangulação sem nenhum */
  const vertices = [[0, 0, 0], [3000, 0, 0], [3000, 57, 0], [2925, 57, 0], [75, 57, 0], [0, 57, 0]];
  const leque = () => [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 5]];

  it('troca a diagonal da face comprida em leque até nenhum triângulo fino, com a mesma borda', () => {
    const triangulos = leque();
    expect(finos({ vertices, triangulos })).toBeGreaterThan(0);
    expect(trocarDiagonais(vertices, triangulos, [7, 7, 7, 7])).toBeGreaterThan(0);
    expect(finos({ vertices, triangulos })).toBe(0);
    expect(bordaAberta(triangulos)).toEqual(bordaAberta(leque()));
  });

  it('acusa o defeito plantado: entre faces de nome diferente, ou fora do plano, a diagonal fica', () => {
    const entreFaces = leque();
    expect(trocarDiagonais(vertices, entreFaces, [1, 2, 3, 4])).toBe(0);
    expect(entreFaces).toEqual(leque());
    /* o pé da coluna de trás 20 mm fora do plano: os três triângulos que o tocam ficam cada um num plano */
    const dobrada = vertices.map(([x, y], k) => [x, y, k === 3 ? 20 : 0]);
    const foraDoPlano = leque();
    expect(trocarDiagonais(dobrada, foraDoPlano, [7, 7, 7, 7])).toBe(0);
    expect(foraDoPlano).toEqual(leque());
  });

  it('a carroceria do carro de base sai fechada, com no máximo as 27 faces finas da rodada 2 com o vidro rente', () => {
    const { carroceria } = solidoDoCarro(parametrosDeAntes());
    expect(carroceria.fechado).toBe(true);
    expect(finos(carroceria)).toBeLessThanOrEqual(27);
  });
});

describe('as faces estreitas da carroceria do carro low poly', () => {
  it(`nenhuma face plana mais estreita que ${LARGURA_MINIMA_DA_FACE} mm fica sem trecho de folha ou sem vidro que a cubra, no carro de base e nos cinco perfis`, () => {
    const s = carroDeAntes();
    const base = facesEstreitas(s.carroceria, { vidros: s.vidros });
    expect(base.filter((f) => f.trecho).length).toBeGreaterThan(0);
    expect(degrausDe(base)).toEqual([]);
    /* as cobertas são só as paredes do recorte dos vidros rentes */
    for (const f of base.filter((x) => x.coberta)) expect(f.nomes.every((n) => n.startsWith('recorte:')), f.nomes.join()).toBe(true);
    for (const perfil of Object.keys(CONTRATO_LIDO.perfis)) {
      const sp = carroDeAntes({ perfil });
      expect(degrausDe(facesEstreitas(sp.carroceria, { referencia: referenciaDaFamilia(sp), vidros: sp.vidros })), perfil).toEqual([]);
    }
  });

  it('acusa a parede do recorte que o vidro não enche: com 3 mm de recuo, cada parede vira degrau', () => {
    const fundo = solidoDoCarro(parametrosDeAntes(), { recuoDoVidro: 3 });
    const achados = degrausDe(facesEstreitas(fundo.carroceria, { vidros: fundo.vidros }));
    expect(achados.length).toBeGreaterThan(0);
    for (const f of achados) expect(f.nomes.some((n) => n.startsWith('recorte:')), f.nomes.join()).toBe(true);
    for (const nome of ['paraBrisa', 'vidroTraseiro', 'janelaDianteiraEsq', 'janelaTraseiraDir']) {
      expect(achados.some((f) => f.nomes.some((n) => n.includes(nome[0].toUpperCase() + nome.slice(1)))), nome).toBe(true);
    }
  });

  it('acusa a prateleira de 15 mm, a parede e os dois degraus da estufa de 760 sobre o pé de 775, e o controle de 775 não', () => {
    const { camadas, internas } = camadasDaFamilia(parametrosDeAntes({}));
    const plantaEm = (x) => {
      const zF = camadas.estufa.planta.trechos.frente[0][1];
      const zT = camadas.estufa.planta.trechos.traseira[0][1];
      return { trechos: { frente: [[-x, zF], [x, zF]], ladoEsq: [[x, zF], [x, zT]], traseira: [[x, zT], [-x, zT]], ladoDir: [[-x, zT], [-x, zF]] } };
    };
    const degraus = (x) => degrausDe(facesEstreitas(carroceriaDasVistas({ ...camadas, estufa: { ...camadas.estufa, planta: plantaEm(x) } }, internas)));
    /* o controle: a planta no pé da seção, a de hoje */
    expect(camadas.estufa.planta.trechos.ladoEsq[0][0]).toBeCloseTo(775, 3);
    expect(degraus(camadas.estufa.planta.trechos.ladoEsq[0][0])).toEqual([]);
    /* defeito plantado: a planta em 760, a da folha de cima de antes */
    const achados = degraus(760);
    const nomes = new Set(achados.flatMap((f) => f.nomes));
    for (const nome of ['corpoDeBaixo:lado.cintura', 'estufa:planta.ladoEsq', 'estufa:planta.ladoDir', 'corpoDeBaixo:lado.degrauDianteiro', 'corpoDeBaixo:lado.degrauTraseiro']) expect(nomes, nome).toContain(nome);
    const prateleira = achados.find((f) => f.nomes.includes('corpoDeBaixo:lado.cintura'));
    expect(prateleira.largura).toBeCloseTo(15, 1);
    const parede = achados.find((f) => f.nomes.includes('estufa:planta.ladoEsq'));
    expect(parede.alturas[1]).toBeGreaterThan(955);
  });
});

describe('a caixa de roda do carro low poly', () => {
  const wasm = manifoldCarregada();
  const manifold = (c) => new wasm.Manifold(new wasm.Mesh({ numProp: 3, vertProperties: Float32Array.from(c.vertices.flat()), triVerts: Uint32Array.from(c.triangulos.flat()) }));
  const dentro = ([px, py], anel) => {
    let d = false;
    for (let i = 0, j = anel.length - 1; i < anel.length; j = i, i += 1) {
      const [[xi, yi], [xj, yj]] = [anel[i], anel[j]];
      if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) d = !d;
    }
    return d;
  };
  const naSombra = (p, aneis) => aneis.filter((anel) => dentro(p, anel)).length % 2 === 1;
  /* a sombra de lado da fatia |x| <= meia de um sólido, em [z, y] */
  const ladoDaFatia = (m, meia) => {
    const fatia = wasm.Manifold.cube([2 * meia, 1e4, 1e4], true);
    const corte = wasm.Manifold.intersection(m, fatia);
    const sombra = sombrasNasVistas(corte).lado;
    fatia.delete(); corte.delete();
    return sombra;
  };
  const volumeComum = (a, b) => { const i = wasm.Manifold.intersection(a, b); const v = i.volume(); i.delete(); return v; };
  /* os pontos entre o alto do pneu e o alto do arco, em cada eixo */
  const vaos = ({ A }) => [A.zD, A.zT].map((z) => [z, 2 * A.R + (A.raioDoArco - A.R) / 2]);

  for (const perfil of Object.keys(CONTRATO_LIDO.perfis)) {
    it(`no perfil ${perfil}, o meio do carro fica cheio, o arco aparece pela borda de fora e o pneu não cruza a carroceria`, () => {
      const P = parametrosDeAntes({ perfil });
      const s = carroDeAntes({ perfil });
      const { A } = s.esqueleto;
      const xParede = xDentroDoPneu(A, P) - folgaDaCaixa(A);
      expect(folgaDaCaixa(A), perfil).toBeGreaterThan(0);
      const paredes = s.carroceria.faces.filter((f) => f.nomes.some((n) => n.includes('paredeDaCaixa')));
      expect(paredes.length, perfil).toBe(4);
      for (const f of paredes) for (const t of f.triangulos) for (const k of s.carroceria.triangulos[t]) expect(Math.abs(s.carroceria.vertices[k][0])).toBeCloseTo(xParede, 3);
      const carroceria = manifold(s.carroceria);
      const meio = ladoDaFatia(carroceria, xParede - 1);
      for (const p of vaos(s.esqueleto)) {
        expect(naSombra(p, meio), `${perfil} meio em ${p}`).toBe(true);
        expect(naSombra(p, s.carroceria.projecoes.lado), `${perfil} borda de fora em ${p}`).toBe(false);
      }
      for (const [nome, r] of Object.entries(s.rodas)) {
        const roda = manifold(r);
        expect(volumeComum(carroceria, roda), `${perfil} ${nome}`).toBe(0);
        roda.delete();
      }
      /* as caixas ficam dentro do resto na frente e na planta: a sombra com elas é a mesma, a menos do arredondamento de float32
         da união (0,0001 mm) */
      const r2 = (aneis) => aneis.map((anel) => anel.map((q) => q.map((v) => Math.round(v * 100) / 100)));
      expect(r2(s.carroceria.projecoesComAsInternas.frente), perfil).toEqual(r2(s.carroceria.projecoes.frente));
      expect(r2(s.carroceria.projecoesComAsInternas.planta), perfil).toEqual(r2(s.carroceria.projecoes.planta));
      carroceria.delete();
    });
  }

  it('acusa o defeito plantado: sem as caixas o fundo aparece pelo arco, e a roda empurrada além da folga cruza a carroceria', () => {
    const P = parametrosDeAntes({});
    const { camadas } = camadasDaFamilia(P);
    const s = carroDeAntes();
    const { A } = s.esqueleto;
    const xParede = xDentroDoPneu(A, P) - folgaDaCaixa(A);
    const partes = Object.entries(camadas).filter(([nome]) => !INTERNAS.includes(nome)).map(([, v]) => manifold(solidoPelasVistas(v)));
    const semCaixas = wasm.Manifold.union(partes);
    for (const m of partes) m.delete();
    const meio = ladoDaFatia(semCaixas, xParede - 1);
    for (const p of vaos(s.esqueleto)) expect(naSombra(p, meio), `${p}`).toBe(false);
    semCaixas.delete();
    const carroceria = manifold(s.carroceria);
    const roda = s.rodas.dianteiraEsq;
    const empurrada = manifold({ vertices: roda.vertices.map(([x, y, z]) => [x - folgaDaCaixa(A) - 10, y, z]), triangulos: roda.triangulos });
    expect(volumeComum(carroceria, empurrada)).toBeGreaterThan(0);
    /* dentro da folga, a roda empurrada até 1 mm da parede não cruza */
    const rente = manifold({ vertices: roda.vertices.map(([x, y, z]) => [x - folgaDaCaixa(A) + 1, y, z]), triangulos: roda.triangulos });
    expect(volumeComum(carroceria, rente)).toBe(0);
    for (const m of [carroceria, empurrada, rente]) m.delete();
  });
});

/* O arco da roda como a vista de lado o mostra: a borda entre o bolsão (as faces que a receita pinta de escuro) e a lataria voltada
   para a folha lateral. Na rodada 2 a parede do fundo do bolsão tinha a cor da lataria e olhava para o mesmo lado, o arco não se lia,
   e o crítico leu nele 735 mm de largura; a sombra da carroceria, que mede o arco sem as caixas de roda, não é o que a vista mostra. */
describe('o arco da roda na vista de lado', () => {
  const s = carroDeAntes();
  const BOLSAO = /:lado\.arco(Dianteiro|Traseiro)$|paredeDaCaixa|fundoDaCaixa|baixoDaCaixa/;
  const centro = (c, t) => [0, 1, 2].map((e) => (c.vertices[t[0]][e] + c.vertices[t[1]][e] + c.vertices[t[2]][e]) / 3);

  it('o bolsão de cada roda é o teto, a parede do fundo e o fundo da caixa, pelo nome das faces, no carro de base e nos cinco perfis', () => {
    for (const perfil of [null, ...Object.keys(CONTRATO_LIDO.perfis)]) {
      const sp = carroDeAntes(perfil ? { perfil } : {});
      const c = sp.carroceria;
      const bolsoes = bolsoesDasRodas(sp.esqueleto.A, sp.esqueleto.cacamba);
      const pelaRegra = c.triangulos.map((t) => noBolsao(centro(c, t), bolsoes));
      const peloNome = c.faceDoTriangulo.map((f) => c.faces[f].nomes.some((n) => BOLSAO.test(n)));
      expect(pelaRegra, perfil ?? 'base').toEqual(peloNome);
      expect(pelaRegra.filter(Boolean).length, perfil ?? 'base').toBeGreaterThan(100);
    }
  });

  it('a borda do bolsão com a lataria fica no gate contra o trecho do arco da folha lateral, com a largura e o alto dela', () => {
    const r = arcoNaVistaDeLado(s);
    expect(r.ok).toBe(true);
    for (const [trecho, a] of Object.entries(r.arcos)) {
      expect(a.arestas, trecho).toBeGreaterThanOrEqual(parametrosDoCarroDeBase().ladosDoArco);
      expect(a.desvio, trecho).toBeLessThanOrEqual(LIMITES.trecho);
      expect(Math.abs(a.largura - a.larguraNaFolha), trecho).toBeLessThanOrEqual(LIMITES.trecho);
      expect(Math.abs(a.alto - a.altoNaFolha), trecho).toBeLessThanOrEqual(LIMITES.trecho);
    }
    /* em cada perfil, contra os contornos da própria família: o arco que a vista de lado mostra e a sombra de lado da carroceria */
    for (const perfil of Object.keys(CONTRATO_LIDO.perfis)) {
      const sp = carroDeAntes({ perfil });
      const lateral = referenciaDaFamilia(sp).lateral;
      const r = arcoNaVistaDeLado(sp, { trechos: lateral });
      expect(r.ok, perfil).toBe(true);
      for (const [trecho, a] of Object.entries(r.arcos)) expect(a.desvio, `${perfil} ${trecho}`).toBeLessThanOrEqual(LIMITES.trecho);
      const sombra = fidelidadeDasVistas({ lado: { trechos: lateral } }, { lado: sp.carroceria.projecoes.lado });
      expect(sombra.ok, perfil).toBe(true);
    }
  });

  /* o pé do arco abaixo do fundo do corpo: no perfil baixo, o pé da frente do arco pela fração do nariz desce a y 188, abaixo da
     soleira, o fundo do corpo na seção, em 217, e a seção o cortava, a 29,43 mm do contorno da família (achado de 2026-12-19). A
     derivação prende a linha de baixo e o pé de cada arco à soleira: nenhum ponto da lateral da família fica abaixo dela, nos perfis
     e nos extremos das faixas. O defeito plantado é a lateral do baixo com o pé de antes, contra o mesmo sólido */
  it('nenhum ponto da lateral da família desce abaixo da soleira, e o pé de antes, no baixo, sai do sólido', () => {
    const pedidos = [...Object.keys(CONTRATO_LIDO.perfis).map((perfil) => ({ perfil })), { alturaDoNariz: 0.75 }, { perfil: 'baixo', alturaDoNariz: 0.75 }, { alturaDaSoleira: 1.2 }, { perfil: 'baixo', alturaDaCauda: 0.8 }];
    for (const pedido of pedidos) {
      const sp = carroDeAntes(pedido);
      const lateral = referenciaDaFamilia(sp).lateral;
      const menor = Math.min(...Object.values(lateral).flat().map(([, y]) => y));
      expect(menor, JSON.stringify(pedido)).toBeCloseTo(sp.esqueleto.A.ySoleira, 6);
      expect(arcoNaVistaDeLado(sp, { trechos: lateral }).ok, JSON.stringify(pedido)).toBe(true);
    }
    const sp = carroDeAntes({ perfil: 'baixo' });
    const { A } = sp.esqueleto;
    const peDeAntes = 0.290909 * A.yNariz;
    expect(peDeAntes).toBeLessThan(A.ySoleira - 25);
    const lateral = referenciaDaFamilia(sp).lateral;
    const arco = lateral.arcoDianteiro;
    /* o pé de antes: o último vértice do arco no círculo, na altura da fração do nariz */
    const zPe = A.zD + Math.sqrt(A.raioDoArco ** 2 - (peDeAntes - A.R) ** 2);
    const plantado = { ...lateral, arcoDianteiro: [...arco.slice(0, -1), [zPe, peDeAntes]], frente: [[zPe, peDeAntes], ...lateral.frente.slice(1)] };
    const r = arcoNaVistaDeLado(sp, { trechos: plantado });
    expect(r.arcos.arcoDianteiro.desvio).toBeGreaterThan(LIMITES.trecho);
    expect(r.arcos.arcoTraseiro.ok).toBe(true);
    const sombra = fidelidadeDasVistas({ lado: { trechos: plantado } }, { lado: sp.carroceria.projecoes.lado }).vistas[0].trechos.find((t) => t.nome === 'arcoDianteiro');
    expect(sombra.desvio).toBeGreaterThan(LIMITES.trecho);
  });

  it('acusa o arco de 735 mm plantado, e o bolsão que não chega à lataria como arco que não aparece', () => {
    const { A } = s.esqueleto;
    const plantado = carroDeAntes({ folgaDoArco: 735 / 2 / A.R - 1 });
    const r = arcoNaVistaDeLado(plantado);
    expect(r.ok).toBe(false);
    for (const a of Object.values(r.arcos)) {
      expect(a.desvio).toBeGreaterThan(LIMITES.trecho);
      expect(a.largura).toBeGreaterThan(730);
    }
    /* sem a lataria voltada para a folha (a vista olhando do outro lado de um carro de uma face só), nenhuma borda: o arco não aparece */
    const semLataria = { ...s, carroceria: { ...s.carroceria, triangulos: s.carroceria.triangulos.filter((t) => noBolsao(centro(s.carroceria, t), bolsoesDasRodas(A))) } };
    const sem = arcoNaVistaDeLado(semLataria);
    expect(sem.ok).toBe(false);
    expect(Object.values(sem.arcos).map((a) => a.arestas)).toEqual([0, 0]);
  });
});
