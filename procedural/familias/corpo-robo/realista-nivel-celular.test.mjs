/* O nível de celular do robô realista: os 24 ossos comuns, um motor por eixo no lugar do realista, o teto de triângulos e vértices, nenhuma peça em outra nem solta e a silhueta perto da do realista.
 * ---
 * defeito: osso mudado, motor fora do lugar, peça aberta, nível acima de 1.800 triângulos ou 2.250 vértices, peça de um osso que entra noutra, casca solta, silhueta que se afasta da do realista, geração que muda de uma vez para outra
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: os níveis de detalhe do plano do robô humanoide, 2026-12-30
 * prova: procedural/familias/corpo-robo/realista-nivel-celular.test.mjs, casos "a cintura descida 5 mm é achada dentro do motor" e "sem o tronco a silhueta deixa de bater"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { pecasSoltas } from './realista-conferencia.js';
import { TETO, montarNivelCelular } from './realista-nivel-celular.js';
import { contatoDoRealista, montarRealista, verticesDoExportado } from './realista.js';
import { montarRobo } from './robo.js';

const ficha = JSON.parse(readFileSync(new URL('./fichas/realista.json', import.meta.url), 'utf8'));
const robo = montarNivelCelular(ficha), realista = montarRealista(ficha);
const abertas = (q) => {
  const n = new Map();
  for (const f of q.faces) f.forEach((a, k) => { const b = f[(k + 1) % 3]; n.set(`${a}:${b}`, (n.get(`${a}:${b}`) ?? 0) + 1); });
  return [...n].filter(([id, v]) => v !== 1 || n.get(id.split(':').reverse().join(':')) !== 1).length;
};
/* a sombra das peças em repouso no plano da altura com o eixo `e` (0 é de frente, 2 é de lado), em quadros de 3 mm */
function sombra(pecas, e) {
  const lado = 3, L = 270, A = 440, m = new Uint8Array(L * A);
  for (const q of pecas) for (const face of q.faces) {
    const t = face.map((i) => [q.vertices[i][e] / lado + L / 2, q.vertices[i][1] / lado]);
    const faixa = (k, max) => [Math.max(0, Math.floor(Math.min(...t.map((p) => p[k])))), Math.min(max - 1, Math.floor(Math.max(...t.map((p) => p[k]))))];
    const [x0, x1] = faixa(0, L), [y0, y1] = faixa(1, A);
    for (let y = y0; y <= y1; y += 1) for (let x = x0; x <= x1; x += 1) {
      const s = [0, 1, 2].map((i) => { const a = t[i], b = t[(i + 1) % 3]; return (b[0] - a[0]) * (y + 0.5 - a[1]) - (b[1] - a[1]) * (x + 0.5 - a[0]); });
      if ((s.every((v) => v >= 0) || s.every((v) => v <= 0)) && s.some((v) => v !== 0)) m[y * L + x] = 1;
    }
  }
  return m;
}
/* a parte comum das duas sombras sobre a união delas */
const comum = (a, b) => a.reduce((s, v, i) => s + (v & b[i]), 0) / a.reduce((s, v, i) => s + (v | b[i]), 0);

describe('o nível de celular do realista', () => {
  it('tem os 24 ossos comuns e um motor por eixo, no centro, eixo, diâmetro e espessura do realista', () => {
    expect(robo.motores.ossos).toEqual(montarRobo(ficha).motores.ossos);
    expect(robo.motores.ossos).toHaveLength(24);
    const motores = robo.blocos.filter((q) => q.motor);
    expect(motores.map((q) => q.motor.osso).sort()).toEqual(robo.motores.ossos.slice(1).map((o) => o.nome).sort());
    for (const q of motores) expect(q.motor, q.nome).toEqual({ osso: q.motor.osso, ...realista.arranjo.motores[q.motor.osso] });
  });

  it('cabe no teto, com peças fechadas, cada uma num osso, dois materiais, a altura da ficha e a mesma saída duas vezes', () => {
    const ossos = new Set(robo.motores.ossos.map((o) => o.nome));
    expect(new Set(robo.blocos.map((q) => q.nome)).size).toBe(robo.blocos.length);
    for (const q of robo.blocos) { expect(ossos.has(q.osso), q.nome).toBe(true); expect(abertas(q), q.nome).toBe(0); }
    expect(robo.blocos.reduce((s, q) => s + q.faces.length, 0)).toBeLessThanOrEqual(TETO.triangulos);
    expect(verticesDoExportado(robo.blocos)).toBeLessThanOrEqual(TETO.vertices);
    expect([...new Set(robo.blocos.map((q) => q.material))].sort()).toEqual(['prata', 'preto']);
    const alturas = robo.blocos.flatMap((q) => q.vertices.map((v) => v[1]));
    expect(Math.max(...alturas)).toBeCloseTo(ficha.altura, 0); expect(Math.min(...alturas)).toBeCloseTo(0, 0);
    expect(JSON.stringify(montarNivelCelular(ficha).blocos)).toBe(JSON.stringify(robo.blocos));
  });

  it('não tem casca solta nem peça de um osso dentro de outra nos oito movimentos', () => {
    expect(pecasSoltas(robo.blocos)).toEqual([]);
    expect(contatoDoRealista(robo, { quadros: 6 })).toEqual([]);
  });

  it('a cintura descida 5 mm é achada dentro do motor', () => {
    const pecas = robo.blocos.map((q) => (q.nome === 'cintura' ? { ...q, vertices: q.vertices.map(([x, y, z]) => [x, y - 5, z]) } : q));
    const [pior] = contatoDoRealista(robo, { pecas, movimentos: ['parado'] });
    expect([pior.a, pior.b]).toContain('cintura');
    expect(pior.mm).toBeGreaterThan(1);
  });

  it('a silhueta em repouso bate com a do realista de frente e de lado', () => {
    expect(comum(sombra(robo.blocos, 0), sombra(realista.blocos, 0))).toBeGreaterThan(0.89);
    expect(comum(sombra(robo.blocos, 2), sombra(realista.blocos, 2))).toBeGreaterThan(0.86);
  });

  it('sem o tronco a silhueta deixa de bater', () => {
    const sem = robo.blocos.filter((q) => q.nome !== 'tronco');
    expect(comum(sombra(sem, 0), sombra(realista.blocos, 0))).toBeLessThan(0.89);
  });
});
