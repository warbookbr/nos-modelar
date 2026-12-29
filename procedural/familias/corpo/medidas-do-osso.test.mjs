/* medidas-do-osso.test.mjs — a pele ao longo do osso: a ficha de membro fino e junta grossa passa, a recusa diz o osso e a altura
 * e as medidas servem outro esqueleto. Os defeitos plantados são de `defeitos.test.mjs`, e as fichas salvas são conferidas em `ficha.test.mjs`.
 * ---
 * defeito: peso solto, anel estrangulado ou diferente do par, pele dobrada sobre si ou membro achatado no meio do osso que a conferência da ficha deixa passar
 * escopo: [procedural/familias/corpo/]
 * camada: lento
 * teto: 120
 * origem: a pele do meio do braço formava um degrau no correr e no golpe, e nenhuma medida de junta a olhava, 2026-12-29
 * prova: procedural/familias/corpo/medidas-do-osso.test.mjs, caso "serve outro esqueleto"
 * --- */
import { describe, expect, it } from 'vitest';
import { clipesDoZumbi } from '../../../tools/corpo/biblioteca.mjs';
import { lerSalva, nomesSalvos } from '../../../tools/corpo/fichas.mjs';
import { conferirFicha } from './conferencia.js';
import { ESQUELETO_DO_CORPO as E } from './esqueleto.js';
import { comEstado } from './ficha.js';
import { recusasDoOsso } from './limites.js';
import { pesoSolto } from './medidas-do-osso.js';
import { prepararEsqueleto } from './medidas.js';

const prep = prepararEsqueleto(E); const CLIPES = clipesDoZumbi().map((r) => r.clipe);
const teto = { timeout: 120000 };

/* dentro da faixa declarada: membro fino com junta grossa, que é o caráter do zumbi */
const FINAS = [
  ['pernas 0,8', 'pessoa-1', { 'coxa-alta': 0.85, coxa: 0.8, joelho: 1.1, panturrilha: 0.8, canela: 0.8, tornozelo: 1.1 }],
  ['antebraço 0,75', 'pessoa-1', { cotovelo: 1.05, antebraco: 0.75, mao: 1, polegar: 1 }],
  ['pernas 0,75', 'pessoa-2', { 'coxa-alta': 0.8, coxa: 0.75, joelho: 1.1, panturrilha: 0.75, canela: 0.75, tornozelo: 1.1 }],
];
const fina = (nome, regioes) => { const { malha: _, cores: __, imagem: ___, repouso: ____, aceites: _____, aprovacao: ______, ...f } = structuredClone(lerSalva(nome)); Object.assign(f.camadas.compleicao.regioes, regioes); return comEstado({ ...f, forma: 'sem-aprovacao' }, 'zumbi'); };

describe('a pele ao longo do osso', () => {
  it.each(FINAS)('passa o zumbi de junta grossa e %s, nas poses e nos 13 movimentos', teto, (_, nome, regioes) => { expect(conferirFicha(fina(nome, regioes), { clipes: CLIPES })).toEqual([]); });
  it('a recusa do clipe diz o osso, a altura, o clipe e o instante', () => {
    const pior = { osso: 'braco.E', area: 3793, dobra: 0.62, ondeDobra: 0.45, emDobra: 0.125, largura: 0.55, ondeLargura: 0.4, emLargura: 0.25 };
    expect(recusasDoOsso('correr-a', [pior])).toEqual(['correr-a, braco.E a 45% do comprimento: pele dobrada sobre si, 0.62 seções (3793 mm²), acima de 0.25, em 0.13 s', 'correr-a, braco.E a 40% do comprimento: largura 0.55 da do repouso, abaixo de 0.65, em 0.25 s']);
  });
  it('a exceção da dobra vale só na pose braco-190 e nos braços', () => {
    const dobra = (onde, osso, d = 0.3) => recusasDoOsso(onde, [{ osso, area: 1, dobra: d, ondeDobra: 0.2, largura: null }]).length;
    expect([dobra('braco-190', 'braco.E'), dobra('braco-190', 'braco.D'), dobra('braco-190', 'coxa.E'), dobra('ombro-150', 'braco.E'), dobra('braco-190', 'braco.E', 0.4)]).toEqual([0, 0, 1, 1, 1]);
  });
  it('serve outro esqueleto: um cano de dois ossos com nomes quaisquer', () => {
    const e = { ossos: [{ nome: 'x', pai: null, pivo: [0, 0, 0] }, { nome: 'y', pai: 'x', pivo: [0, 1, 0] }, { nome: 'z', pai: 'y', pivo: [0, 2, 0] }] }; const V = [], F = [], n = 8, k = 21;
    for (let i = 0; i < k; i += 1) for (let j = 0; j < n; j += 1) V.push([50 * Math.cos((j * Math.PI) / 4), i * 100, 50 * Math.sin((j * Math.PI) / 4)]); for (let i = 0; i + 1 < k; i += 1) for (let j = 0; j < n; j += 1) { const a = i * n + j, b = i * n + ((j + 1) % n); F.push([a, a + n, b], [b, a + n, b + n]); }
    const pesos = V.map((p) => new Map(p[1] < 900 ? [['x', 1]] : p[1] > 1100 ? [['y', 1]] : [['x', 0.5], ['y', 0.5]])); expect(pesoSolto({ vertices: V, faces: F, pesos }, e).ilhas).toEqual([]);
    pesos[4 * n] = new Map([['y', 0.3], ['x', 0.7]]); const [i] = pesoSolto({ vertices: V, faces: F, pesos }, e).ilhas; expect([i.osso, i.vertice, i.pontos, i.lugar.osso]).toEqual(['y', 4 * n, 1, 'x']); expect(i.alto).toBeCloseTo(0.3); expect(i.lugar.t).toBeCloseTo(0.4);
  });
  it('as medidas não nomeiam osso, corpo nem clipe', async () => {
    const { readFileSync } = await import('node:fs'); const s = readFileSync(new URL('./medidas-do-osso.js', import.meta.url), 'utf8'); for (const n of [...E.ossos.map((o) => o.nome), ...CLIPES.map((c) => c.id), ...nomesSalvos()]) expect(s.includes(`'${n}'`), n).toBe(false);
  });
});
