/* O nível realista do robô: os 24 ossos comuns com os do pescoço e dos dedos depois, um motor por eixo, peças fechadas dentro do teto, nada atravessando em repouso, com a mão
 * solta e em instantes do andar e do agachar, cada parte na cota dela, o mesmo resultado a cada geração, e a medida de entrada para peça côncava com um defeito plantado.
 * ---
 * defeito: osso comum mudado, motor fora do eixo, peça aberta ou do avesso, peça de um osso que entra noutra, robô acima de 100.000 triângulos, motor com menos de 32 lados ou parte acima da cota, geração que muda de uma vez para outra
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: o nível realista do plano do robô humanoide, pedido em 2026-12-29
 * prova: procedural/familias/corpo-robo/realista.test.mjs, caso "uma peça metida 2 mm na vizinha é achada, e a que passa por dentro do vão de um U não é"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LADOS_DO_MOTOR, ORCAMENTO } from './realista-arranjo.js';
import { entradas, prepararContato } from './realista-contato.js';
import { chapa, cilindro } from './realista-solidos.js';
import { PARTES, contatoDoRealista, foraDoVolume, montarRealista } from './realista.js';
import { montarRobo } from './robo.js';

const ficha = JSON.parse(readFileSync(new URL('./fichas/realista.json', import.meta.url), 'utf8'));
const robo = montarRealista(ficha);
const abertas = (q) => {
  const n = new Map();
  for (const f of q.faces) f.forEach((a, k) => { const b = f[(k + 1) % 3]; n.set(`${a}:${b}`, (n.get(`${a}:${b}`) ?? 0) + 1); });
  return [...n].filter(([id, v]) => v !== 1 || n.get(id.split(':').reverse().join(':')) !== 1).length;
};

describe('o robô realista', () => {
  it('tem os 24 ossos comuns sem mudança, os outros depois, até 60, e um motor por eixo', () => {
    const comuns = montarRobo(ficha).motores.ossos;
    expect(comuns).toHaveLength(24);
    expect(robo.motores.ossos.slice(0, 24)).toEqual(comuns);
    expect(robo.motores.ossos.length).toBeGreaterThan(24); expect(robo.motores.ossos.length).toBeLessThanOrEqual(60);
    const motores = robo.blocos.filter((q) => q.motor);
    expect(motores.map((q) => q.motor.osso).sort()).toEqual(comuns.slice(1).map((o) => o.nome).sort());
    for (const { motor } of motores) {
      const pivo = comuns.find((o) => o.nome === motor.osso).pivo.map((v) => v * 1000);
      expect([0, 1, 2].filter((e) => e !== motor.eixo && Math.abs(motor.centro[e] - pivo[e]) > 1e-6), motor.osso).toEqual([]);
    }
  });

  it('cada motor tem 32 lados ou mais', () => {
    for (const q of robo.blocos.filter((x) => x.motor)) {
      const [a, b] = [0, 1, 2].filter((e) => e !== q.motor.eixo), r = (v) => Math.hypot(v[a] - q.motor.centro[a], v[b] - q.motor.centro[b]);
      expect(new Set(q.vertices.filter((v) => r(v) > q.motor.diametro / 2 - 1e-6).map((v) => `${v[a].toFixed(3)} ${v[b].toFixed(3)}`)).size, q.nome).toBeGreaterThanOrEqual(LADOS_DO_MOTOR);
    }
  });

  it('as peças são fechadas, num osso, e o total cabe em 100.000 triângulos', () => {
    const ossos = new Set(robo.motores.ossos.map((o) => o.nome));
    expect(new Set(robo.blocos.map((q) => q.nome)).size).toBe(robo.blocos.length);
    for (const q of robo.blocos) { expect(ossos.has(q.osso), q.nome).toBe(true); expect(abertas(q), q.nome).toBe(0); }
    expect(robo.blocos.reduce((s, q) => s + q.faces.length, 0)).toBeLessThanOrEqual(100000);
  });

  it('cada parte cabe na cota dela, as cotas somam 100.000 e duas gerações saem iguais', () => {
    const faces = (l) => l.reduce((s, q) => s + q.faces.length, 0);
    expect(Object.values(ORCAMENTO).reduce((s, v) => s + v, 0)).toBe(100000);
    expect(faces(robo.blocos.filter((q) => q.motor))).toBeLessThanOrEqual(ORCAMENTO.motores);
    for (const [nome, parte] of Object.entries(PARTES)) expect(faces(parte(ficha, robo.arranjo)), nome).toBeLessThanOrEqual(ORCAMENTO[nome]);
    expect(JSON.stringify(montarRealista(ficha).blocos)).toBe(JSON.stringify(robo.blocos));
  });

  it('cada parte fica na caixa de cada osso dela', () => {
    expect(Object.keys(PARTES).flatMap((nome) => foraDoVolume(ficha, robo.arranjo, nome))).toEqual([]);
  });

  it('nada atravessa em repouso, com a mão solta nem em instantes do andar e do agachar', () => {
    expect(contatoDoRealista(robo, { quadros: 2, movimentos: ['andar', 'agachar'] })).toEqual([]);
  });
});

describe('a medida de entrada côncava', () => {
  const ossos = robo.motores.ossos;
  const u = { nome: 'u', osso: 'bacia', ...chapa([[-30, 0], [30, 0], [30, 50], [18, 50], [18, 12], [-18, 12], [-18, 50], [-30, 50]], { eixo: 2, de: -10, ate: 10, borda: 2 }) };
  const pino = (x, raio = 6) => ({ nome: 'pino', osso: 'tronco', ...cilindro({ centro: [x, 32, 0], eixo: [0, 0, 1], raio, de: -8, ate: 8, borda: 1 }) });
  const medir = (b) => entradas(prepararContato(ossos, [u, b]), null, null).map((x) => x.mm);

  it('uma peça metida 2 mm na vizinha é achada, e a que passa por dentro do vão de um U não é', () => {
    expect(medir(pino(0))).toEqual([]);
    const [mm] = medir(pino(14));
    expect(mm).toBeGreaterThan(1.5); expect(mm).toBeLessThan(2.3);
  });
});
