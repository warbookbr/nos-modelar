/* O peso do ombro, do joelho e do pescoço em movimento: três pessoas que caíam, cada uma com o peso de hoje e com o de antes plantado de volta.
 * ---
 * defeito: o anel de cima do tronco sem peso no ombro, a troca de peso do joelho larga ou a faixa do pescoço alta derrubam a junta abaixo do piso no golpe, na corrida ou com a cabeça girada, numa ficha que a faixa aceita
 * escopo: [procedural/familias/corpo/]
 * camada: lento
 * teto: 30
 * origem: fatia 6 dos humanoides com variações, 2026-12-26; de 96 pessoas de largura sorteada passavam 42
 * prova: procedural/familias/corpo/ombro.test.mjs, casos "acusa o peso de antes"
 * --- */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { clipesDoZumbi } from '../../../tools/corpo/biblioteca.mjs';
import { medirNoClipe } from './conferencia.js';
import { corpoDeBase } from './corpo-de-base.js';
import { ESQUELETO_DO_CORPO as E } from './esqueleto.js';
import { comEstado, malhaDaFicha } from './ficha.js';
import { PISOS, TETO_DO_ESTICAO } from './limites.js';
import { deformar, facesCruzadas, juntasDaMalha, lerClipeDoCorpo, medirPostura, posturaDosGiros, prepararEsqueleto } from './medidas.js';
import { POSES_EXTREMAS } from './poses-extremas.js';

const prep = prepararEsqueleto(E);
const clipe = (id) => clipesDoZumbi().find((r) => r.clipe.id === id).clipe;
const pessoa = (nome, regioes, estado) => {
  const f = JSON.parse(readFileSync(join(process.cwd(), 'procedural/familias/corpo/personagens', `${nome}.json`), 'utf8'));
  /* só as camadas: o que prende a forma aprovada não vale para a ficha mudada aqui */
  for (const c of ['malha', 'cores', 'imagem', 'repouso', 'aceites', 'aprovacao']) delete f[c];
  f.forma = 'sem-aprovacao'; Object.assign(f.camadas.compleicao.regioes, regioes); return estado ? comEstado(f, estado) : f;
};
const pior = (m, id, osso) => medirNoClipe(m, prep, clipe(id), juntasDaMalha(m, E)).juntas.find((j) => j.osso === osso).volume;
const semPesoDoLado = () => { const b = corpoDeBase(); delete b.tubos.find((t) => t.id === 'tronco').secoes.find((s) => s.ponto === 'alto-do-ombro').pesoDoLado; return b; };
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
  it('acusa o peso de antes', () => {
    expect(pior(malhaDaFicha(estreito, { base: semPesoDoLado() }), 'golpe-a', 'braco.D')).toBeLessThan(PISOS.volume);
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
  const f = pessoa('zumbi-b', {}); const novo = malhaDaFicha(f); const antes = malhaDaFicha(f, { base: semPesoDoLado() });
  it('o Zumbi B fica abaixo de 115 graus nos dois golpes de braço erguido', () => {
    expect(dobraDoAlto(novo, 'golpe-a', 'D')).toBeLessThan(115);
    expect(dobraDoAlto(novo, 'golpe-b', 'E')).toBeLessThan(115);
  });
  /* de ombro e peito largos o ponto de lado fica mais longe do pescoço: se ele guardar peso do pescoço, o rasgo volta nele e não no Zumbi B */
  it('o zumbi de ombro largo também fica abaixo', () => {
    const largo = malhaDaFicha(pessoa('zumbi-b', { barriga: 1.1, braco: 0.9, coxa: 1.17, ombro: 1.15, peito: 1.13, pescoco: 0.88 }));
    expect(dobraDoAlto(largo, 'golpe-a', 'D')).toBeLessThan(115);
  });
  it('acusa o peso de antes', () => {
    expect(dobraDoAlto(antes, 'golpe-a', 'D')).toBeGreaterThan(180);
    expect(dobraDoAlto(antes, 'golpe-b', 'E')).toBeGreaterThan(115);
  });
});
/* as pessoas: no golpe-a a dobra cai muito; no golpe-b, do lado esquerdo, ela ficou pior que a de antes (84 graus), porque o ponto de trás do anel fica no tórax e o do
   lado vai para o ombro. Consertar isso muda o peso do Zumbi B, que a pessoa já aceitou; até ela decidir, o teto segura o que há */
describe.each(['pessoa-1', 'pessoa-2'])('a dobra entre a gola e a manga da %s', (nome) => {
  const f = pessoa(nome, {}); const novo = malhaDaFicha(f); const antes = malhaDaFicha(f, { base: semPesoDoLado() });
  it('no golpe-a fica bem abaixo da do peso de antes', () => { expect(dobraDoAlto(novo, 'golpe-a', 'D')).toBeLessThan(150); expect(dobraDoAlto(antes, 'golpe-a', 'D')).toBeGreaterThan(200); });
  it('no golpe-b piora, até o teto', () => { expect(dobraDoAlto(antes, 'golpe-b', 'E')).toBeLessThan(90); expect(dobraDoAlto(novo, 'golpe-b', 'E')).toBeLessThan(120); });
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
