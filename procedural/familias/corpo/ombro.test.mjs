/* O ombro, o joelho e o pescoço em movimento, e a axila parada: cada caso com a malha de hoje e com o defeito plantado de volta.
 * ---
 * defeito: o ombro sem a boca desenhada, a troca de peso do joelho larga ou a faixa do pescoço alta derrubam ou rasgam a junta no golpe, na corrida ou com a cabeça girada; a boca abre um furo que se vê na axila, ou a folga da axila é lida errada
 * escopo: [procedural/familias/corpo/, procedural/humanoide/vao.js]
 * camada: lento
 * teto: 30
 * origem: fatia 6 dos humanoides com variações, 2026-12-26; de 96 pessoas de largura sorteada passavam 42
 * prova: procedural/familias/corpo/ombro.test.mjs, casos "acusa o ombro de antes", "acusa a boca que leva a parede para longe do braço" e "acusa o peso de antes"
 * --- */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { escolher, resolver } from '../../../tools/movimento/biblioteca.mjs';
import { medirNoClipe } from './conferencia.js';
import { golpeErguido } from '../../../tools/corpo/golpe-erguido.mjs';
import { corpoDeBase } from './corpo-de-base.js';
import { ESQUELETO_DO_CORPO as E } from './esqueleto.js';
import { comEstado, malhaDaFicha } from './ficha.js';
import { normaisDosVertices } from '../../humanoide/contas.js';
import { menorVao } from '../../humanoide/vao.js';
import { cinematicaDireta } from '../../../modulos/movimento/src/index.js';
import { PISOS, TETO_DO_ESTICAO } from './limites.js';
import { deformar, facesCruzadas, juntasDaMalha, lerClipeDoCorpo, medirPostura, posturaDosGiros, prepararEsqueleto, vaoQueSeVe } from './medidas.js';
import { POSES_EXTREMAS } from './poses-extremas.js';

const prep = prepararEsqueleto(E);
/* o golpe-a cobrado da malha é o de braço quase na vertical, que sobe mais que o de hoje */
const clipe = (id) => (id === 'golpe-a' ? golpeErguido() : resolver(escolher([id]))[0].clipe);
const pessoa = (nome, regioes, estado) => {
  const f = JSON.parse(readFileSync(join(process.cwd(), 'procedural/familias/corpo/personagens', `${nome}.json`), 'utf8'));
  /* só as camadas: o que prende a forma aprovada não vale para a ficha mudada aqui */
  for (const c of ['malha', 'cores', 'imagem', 'repouso', 'aceites', 'aprovacao']) delete f[c];
  f.forma = 'sem-aprovacao'; Object.assign(f.camadas.compleicao.regioes, regioes); return estado ? comEstado(f, estado) : f;
};
const pior = (m, id, osso) => medirNoClipe(m, prep, clipe(id), juntasDaMalha(m, E)).juntas.find((j) => j.osso === osso).volume;
const semPesoDoLado = () => { const b = corpoDeBase(); delete b.tubos.find((t) => t.id === 'tronco').secoes.find((s) => s.ponto === 'alto-do-ombro').pesoDoLado; return b; };
const semBoca = (b = corpoDeBase()) => { delete b.tubos.find((t) => t.id === 'braco').inicio.janela.boca; return b; };
/* o ombro de antes: sem a boca desenhada e sem o peso do lado no alto do tronco */
const antigo = () => semBoca(semPesoDoLado());
const joelhoLargo = () => { const b = corpoDeBase(); b.tubos.find((t) => t.id === 'perna').transicoes = { 'canela.E': 0.6 }; return b; };
/* a sorteada 15 do estudo, que caía no joelho vista de longe */
const CORREDORA = { antebraco: 1.06, bacia: 0.9, barriga: 0.92, braco: 1.08, canela: 0.88, cotovelo: 1.16, coxa: 0.92, 'coxa-alta': 0.89, cranio: 0.87, joelho: 1.13, mao: 0.89, ombro: 0.99, panturrilha: 0.95, pe: 0.94, peito: 0.88, pescoco: 0.91, polegar: 0.87, tornozelo: 1.07 };

describe('o ombro no golpe', () => {
  const estreito = pessoa('pessoa-1', { ombro: 0.85 }, 'zumbi');
  it('o zumbi de ombro estreito fica acima do piso nos dois braços, e a forma parada é a mesma do peso de antes', () => {
    const m = malhaDaFicha(estreito), antes = malhaDaFicha(estreito, { base: semPesoDoLado() });
    expect(pior(m, 'golpe-a', 'braco.D')).toBeGreaterThanOrEqual(PISOS.volume);
    expect(pior(m, 'golpe-b', 'braco.E')).toBeGreaterThanOrEqual(PISOS.volume);
    expect(m.vertices).toEqual(antes.vertices);
    expect(m.pesos).not.toEqual(antes.pesos);
  });
  it('acusa o ombro de antes', () => {
    expect(pior(malhaDaFicha(estreito, { base: antigo() }), 'golpe-a', 'braco.D')).toBeLessThan(PISOS.volume);
  });
  it('os dois lados do anel respondem cada um ao próprio ombro, em espelho', () => {
    const { vertices: V, pesos } = malhaDaFicha(pessoa('pessoa-1', {}));
    const de = (lado) => pesos.flatMap((p, v) => (p.has(`ombro.${lado}`) ? [[Math.abs(V[v][0]), V[v][1], p.get(`ombro.${lado}`)]] : [])).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    expect(de('E').length).toBeGreaterThanOrEqual(3);
    expect(de('D')).toEqual(de('E'));
  });
  it('recusa a regra em tubo que se espelha', () => {
    const b = corpoDeBase(); b.tubos.find((t) => t.id === 'braco').secoes[0].pesoDoLado = { osso: 'ombro.E', de: 'torax', tira: 'pescoco', frente: 1, tras: 0 };
    expect(() => malhaDaFicha(pessoa('pessoa-1', {}), { base: b, explica: false })).toThrow(/pesoDoLado/);
  });
});

/* A dobra que se vê como um rasgo entre a gola e a manga não muda o volume de osso nenhum. Aqui: a maior mudança, contra o repouso, do ângulo entre duas faces
   vizinhas do alto do ombro (aresta a menos de 160 mm do pivô do braço e acima dele), ao longo do golpe. */
const sub = (a, b) => a.map((x, e) => x - b[e]);
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const esc = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function dobraDoAlto(m, id, lado) {
  const pivo = E.ossos.find((o) => o.nome === `braco.${lado}`).pivo.map((x) => x * 1000); const lados = new Map();
  for (const f of m.faces) f.forEach((a, k) => { const b = f[(k + 1) % 3]; const chave = a < b ? `${a}-${b}` : `${b}-${a}`; (lados.get(chave) ?? lados.set(chave, []).get(chave)).push({ f, a, b, c: f[(k + 2) % 3] }); });
  const arestas = [...lados.values()].filter((p) => { if (p.length !== 2) return false; const meio = [0, 1, 2].map((e) => (m.vertices[p[0].a][e] + m.vertices[p[0].b][e]) / 2); return meio[1] > pivo[1] && Math.hypot(...sub(meio, pivo)) < 160; });
  const angulo = (V, [x, y]) => {
    const [na, nb] = [x.f, y.f].map((f) => { const n = cruz(sub(V[f[1]], V[f[0]]), sub(V[f[2]], V[f[0]])); const t = Math.hypot(...n) || 1; return n.map((v) => v / t); });
    const g = (Math.acos(Math.max(-1, Math.min(1, esc(na, nb)))) * 180) / Math.PI; return esc(na, sub(V[y.c], V[x.a])) > 0 ? g : -g;
  };
  const c = clipe(id); const leitura = lerClipeDoCorpo(prep, c); const parado = arestas.map((a) => angulo(m.vertices, a)); let pior = 0;
  for (let k = 0; k <= 24; k++) { const V = deformar(m, prep, leitura.postura((leitura.duracao ?? c.duracao) * k / 24)); arestas.forEach((a, i) => { pior = Math.max(pior, Math.abs(angulo(V, a) - parado[i])); }); }
  return pior;
}
describe('a dobra entre a gola e a manga com o braço erguido', () => {
  const f = pessoa('zumbi-b', {}); const novo = malhaDaFicha(f); const antes = malhaDaFicha(f, { base: antigo() });
  it('o Zumbi B fica abaixo de 115 graus nos dois golpes de braço erguido', () => {
    expect(dobraDoAlto(novo, 'golpe-a', 'D')).toBeLessThan(115);
    expect(dobraDoAlto(novo, 'golpe-b', 'E')).toBeLessThan(115);
  });
  /* de ombro e peito largos o ponto de lado fica mais longe do pescoço: se ele guardar peso do pescoço, o rasgo volta nele e não no Zumbi B */
  it('o zumbi de ombro largo também fica abaixo', () => {
    const largo = malhaDaFicha(pessoa('zumbi-b', { barriga: 1.1, braco: 0.9, coxa: 1.17, ombro: 1.15, peito: 1.13, pescoco: 0.88 }));
    expect(dobraDoAlto(largo, 'golpe-a', 'D')).toBeLessThan(115);
  });
  it('acusa o ombro de antes', () => {
    expect(dobraDoAlto(antes, 'golpe-a', 'D')).toBeGreaterThan(180);
    expect(dobraDoAlto(antes, 'golpe-b', 'E')).toBeGreaterThan(115);
  });
});
/* as pessoas: com a boca desenhada a dobra cai nos dois golpes, e sem ela o golpe-a rasga */
describe.each(['pessoa-1', 'pessoa-2'])('a dobra entre a gola e a manga da %s', (nome) => {
  const f = pessoa(nome, {}); const novo = malhaDaFicha(f); const antes = malhaDaFicha(f, { base: antigo() });
  it('no golpe-a fica bem abaixo da do ombro de antes', () => { expect(dobraDoAlto(novo, 'golpe-a', 'D')).toBeLessThan(150); expect(dobraDoAlto(antes, 'golpe-a', 'D')).toBeGreaterThan(200); });
  it('no golpe-b fica abaixo de 80 graus, e sem a boca passa disso', () => { expect(dobraDoAlto(novo, 'golpe-b', 'E')).toBeLessThan(80); expect(dobraDoAlto(antes, 'golpe-b', 'E')).toBeGreaterThan(80); });
});

/* o laço existe para o golpe-b de perto, e não vai para a versão de longe */
describe('o laço da boca', () => {
  const f = pessoa('zumbi-b', {});
  const semLaco = () => { const b = corpoDeBase(); const janela = b.tubos.find((t) => t.id === 'braco').inicio.janela; const { laco, ...boca } = janela.boca; janela.boca = boca; return b; };
  it('segura o volume do braço no golpe-b de perto, e sem ele o braço cede', () => {
    expect(pior(malhaDaFicha(f), 'golpe-b', 'braco.E')).toBeGreaterThan(0.875);
    expect(pior(malhaDaFicha(f, { base: semLaco() }), 'golpe-b', 'braco.E')).toBeLessThan(0.86);
  });
  it('fica fora da versão de longe, e de perto acrescenta 36 triângulos', () => {
    const faces = (detalhe, base) => malhaDaFicha(f, { detalhe, explica: false, ...(base ? { base } : {}) }).faces.length;
    expect(faces('longe')).toBe(faces('longe', semLaco()));
    expect(faces('perto') - faces('perto', semLaco())).toBe(36);
  });
});

/* o fundo visto através da axila, de frente e parado, nos dois braços */
function vaoDeFrente(m) {
  const postura = lerClipeDoCorpo(prep, clipe('parado')).postura(0); const V = deformar(m, prep, postura); const { posicoes } = cinematicaDireta(prep, postura);
  return ['D', 'E'].flatMap((lado) => { const p = posicoes[prep.indice.get(`braco.${lado}`)].map((x) => x * 1000); return [0, 0.13, 0.26].map((cima) => vaoQueSeVe(V, m.faces, [p[0], p[1] - 40, p[2]], { cima })); }).reduce((s, x) => s + x, 0);
}
describe('a axila vista de frente', () => {
  const f = pessoa('zumbi-b', {});
  it('o Zumbi B parado não deixa ver o fundo entre o braço e o tronco', () => { expect(vaoDeFrente(malhaDaFicha(f))).toBe(0); });
  it('acusa a boca que leva a parede para longe do braço', () => {
    /* os valores do primeiro desenho da boca, que abriam um furo de um dedo no braço esquerdo */
    const b = corpoDeBase(); const janela = b.tubos.find((t) => t.id === 'braco').inicio.janela;
    janela.boca = { ...janela.boca,
      contorno: { desliza: [0.17, 0.2092, -0.0952, -0.032], x: [0.0018, 0.2787, 0.0602, 0.4473], y: [0.0155, -0.1048, 0.1368, -0.1174], paraOsso: [0.372, 0.662, 0.379, 0.108], paraAnel: [0.17, -0.089, 0.061, 0.116] },
      anel: { abre: [-0.0834, -0.046, -0.157, -0.1011], avanca: [0.0036, 0.0443, 0.0203, 0.5252], paraOsso: [-0.07, -0.114, 0.256, 0.154] },
      laco: { desde: 0.15, em: [0.406, -0.102, -0.041, -0.174], paraAnel: [0.322, -0.129, -0.066, -0.046], estufa: [-0.0342, 0.1471, 0.1186, 0.1899] } };
    expect(vaoDeFrente(malhaDaFicha(f, { base: b }))).toBeGreaterThan(200);
  });
});

/* a folga da axila no corpo largo sem roupa, pela medida das pessoas. A parede do tronco em volta da boca segue um pouco o braço, e continua sendo parede */
describe('a folga da axila medida com a boca que segue o braço', () => {
  const corpoLargo = (mexe) => {
    const f = pessoa('pessoa-1', {}); for (const k of Object.keys(f.camadas.compleicao.regioes)) f.camadas.compleicao.regioes[k] = 1.15; f.camadas.roupa = { pecas: [] };
    const b = corpoDeBase(); const sec = (tubo, ponto) => b.tubos.find((t) => t.id === tubo).secoes.find((s) => s.ponto === ponto);
    const { largura, frente, tras } = sec('braco', 'barra-da-manga'); Object.assign(sec('braco', 'boca-da-manga'), { largura, frente, tras }); sec('tronco', 'axila').largura *= 0.95; b.relevos = []; mexe?.(b);
    return malhaDaFicha(f, { base: b, explica: false });
  };
  const folga = (m, o) => menorVao({ vertices: m.vertices, faces: m.faces, normais: normaisDosVertices(m.vertices, m.faces), pesos: m.pesos.map((p) => [...p]) }, E, { entre: 'braco.E', ...o }).mm;
  /* uma boca que joga a parede mais para o braço que a de hoje: aqui, contar qualquer peso no braço tira a parede da medida */
  const pesada = (b) => { const janela = b.tubos.find((t) => t.id === 'braco').inicio.janela; janela.boca = { ...janela.boca,
    contorno: { desliza: [0.163, 0.251, -0.0344, -0.0111], x: [0.0131, 0.22, 0.0013, 0.3647], y: [0.0728, -0.1015, 0.1087, -0.0419], paraOsso: [0.3788, 0.7283, 0.3636, 0.0266], paraAnel: [0.1351, 0.175, 0.0251, 0.1164] },
    anel: { abre: [-0.1266, -0.0493, -0.1389, -0.1298], avanca: [-0.105, 0.1281, -0.0091, 0.4779], paraOsso: [-0.031, -0.1221, 0.2843, -0.1133] },
    laco: { soPerto: true, desde: 0.15, em: [0.3946, -0.1074, -0.0297, -0.1031], paraAnel: [0.3403, 0.0522, -0.1529, 0.2518], estufa: [-0.012, 0.0508, 0.119, 0.1664] } }; };
  it('lê 12,8 mm sem a boca desenhada e 6,3 mm com ela, que aproxima a parede do braço', () => {
    expect(folga(corpoLargo(semBoca))).toBeCloseTo(12.8, 1);
    expect(folga(corpoLargo())).toBeCloseTo(6.3, 1);
    expect(folga(corpoLargo(pesada))).toBeCloseTo(10, 0);
  });
  it('acusa a medida que deixa de ver a parede por qualquer peso no braço', () => { expect(folga(corpoLargo(pesada), { peso: 0 })).toBeGreaterThan(50); });
});

describe('o joelho na corrida', () => {
  const f = pessoa('pessoa-2', CORREDORA);
  const longe = (opcoes) => pior(malhaDaFicha(f, { detalhe: 'longe', ...opcoes }), 'perseguir-a', 'canela.E');
  it('a corredora fica acima do piso de longe', () => { expect(longe()).toBeGreaterThanOrEqual(PISOS.volume); });
  it('acusa o peso de antes', () => { expect(longe({ base: joelhoLargo() })).toBeLessThan(PISOS.volume); });
});

/* a faixa em que o peso passa do pescoço para a cabeça desce com a largura que a base do pescoço tem depois da compleição. Sem descer, o pescoço largo estica a pele além
   do teto; descida demais, o queixo caído entra no peito com a cabeça abaixada */
describe('o pescoço com a cabeça girada, abaixada e correndo', () => {
  const SEM_DESCER = { centro: -10, frente: 20 }; const TODA = { centro: -20, frente: 30 };
  const com = (nome, largura, regiao = 1) => { const f = pessoa(nome, { pescoco: regiao }); f.camadas.cabeca.pescoco.largura = largura; return f; };
  const postura = (id) => posturaDosGiros(prep, POSES_EXTREMAS.find((p) => p.id === id).giros);
  const esticao = (f, troca) => { const m = malhaDaFicha(f, { explica: false, ...(troca ? { troca } : {}) }); const j = juntasDaMalha(m, E); return Math.max(medirPostura(m, prep, postura('cabeca-girada'), j, { cruzamento: false }).esticao, medirNoClipe(m, prep, clipe('perseguir-b'), j).esticao); };
  const queixo = (f, troca) => { const m = malhaDaFicha(f, { explica: false, ...(troca ? { troca } : {}) }); return facesCruzadas(deformar(m, prep, postura('cabeca-baixa')), m.faces).length; };
  it.each([['pessoa-1', 106, 1], ['pessoa-1', 112, 1], ['pessoa-1', 100, 1.3], ['pessoa-1', 106, 1.2], ['pessoa-2', 122, 1.2]])('%s com rosto de %i e pescoço %f estica abaixo do teto', (nome, largura, regiao) => {
    expect(esticao(com(nome, largura, regiao))).toBeLessThanOrEqual(TETO_DO_ESTICAO);
  });
  it('acusa a faixa que não desce, no médio e no grosso', () => {
    expect(esticao(com('pessoa-1', 112), SEM_DESCER)).toBeGreaterThan(TETO_DO_ESTICAO);
    expect(esticao(com('pessoa-1', 106, 1.2), SEM_DESCER)).toBeGreaterThan(TETO_DO_ESTICAO);
  });
  it.each([['pessoa-1', 85], ['pessoa-1', 106], ['pessoa-1', 112], ['pessoa-2', 122]])('%s com rosto de %i não enfia o queixo no peito', (nome, largura) => {
    expect(queixo(com(nome, largura))).toBe(0);
  });
  it('acusa a faixa descida em toda largura', () => {
    for (const [nome, largura] of [['pessoa-1', 85], ['pessoa-1', 112], ['pessoa-2', 122]]) expect(queixo(com(nome, largura), TODA), `${nome} ${largura}`).toBeGreaterThan(0);
  });
});
