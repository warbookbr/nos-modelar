/* O nível de computador do robô realista: os 24 ossos comuns, até 4.500 triângulos, 5.400 vértices no arquivo e três materiais, peças fechadas num osso só, sem casca solta, sem vão nas emendas e sem peça entrando noutra; os quatro movimentos de braço e de agachar estão em realista-nivel-perto-abaixado.test.mjs.
 * ---
 * defeito: nível acima do teto, material a mais, osso de dedo no esqueleto, peça aberta ou do avesso, casca solta, vão que deixa ver através de uma emenda, peça de um osso que entra noutra, geração que muda de uma vez para outra
 * escopo: [procedural/familias/corpo-robo/, tools/corpo-robo/exportar.mjs]
 * camada: rapido
 * teto: 12
 * origem: o nível de computador do plano do robô humanoide, seção "Níveis de detalhe"
 * prova: procedural/familias/corpo-robo/realista-nivel-perto.test.mjs, caso "o pescoço da mão subido 4 mm entra no motor do punho e é achado"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contagens, exportarRobo } from '../../../tools/corpo-robo/exportar.mjs';
import { pecasSoltas, vaosNasEmendas } from './realista-conferencia.js';
import { entradas, prepararContato } from './realista-contato.js';
import { MATERIAIS_DO_NIVEL, montarNivelPerto } from './realista-nivel-perto.js';
import { contatoDoRealista, verticesDoExportado } from './realista.js';
import { montarRobo } from './robo.js';

const ficha = JSON.parse(readFileSync(new URL('./fichas/realista.json', import.meta.url), 'utf8'));
const robo = montarNivelPerto(ficha);
const abertas = (q) => {
  const n = new Map();
  for (const f of q.faces) f.forEach((a, k) => { const b = f[(k + 1) % 3]; n.set(`${a}:${b}`, (n.get(`${a}:${b}`) ?? 0) + 1); });
  return [...n].filter(([id, v]) => v !== 1 || n.get(id.split(':').reverse().join(':')) !== 1).length;
};
/* o volume com sinal: positivo quando as faces olham para fora */
const volume = ({ vertices: V, faces }) => faces.reduce((s, [a, b, c]) => {
  const [p, q, r] = [V[a], V[b], V[c]];
  return s + (p[0] * (q[1] * r[2] - q[2] * r[1]) - p[1] * (q[0] * r[2] - q[2] * r[0]) + p[2] * (q[0] * r[1] - q[1] * r[0])) / 6;
}, 0);

describe('o robô realista no nível de computador', () => {
  it('leva os 24 ossos comuns sem mudança e os motores dele nos mesmos eixos', () => {
    expect(robo.motores.ossos).toEqual(montarRobo(ficha).motores.ossos);
    expect(robo.blocos.filter((q) => q.motor).map((q) => q.motor.osso)).toEqual(robo.motores.ossos.slice(1).map((o) => o.nome));
  });

  it('cabe no teto contado no arquivo exportado: uma malha, três materiais', () => {
    const c = contagens(exportarRobo(robo).bytes);
    expect(c.triangulos).toBeLessThanOrEqual(4500);
    expect(c.vertices).toBeLessThanOrEqual(5400);
    expect(c.vertices).toBe(verticesDoExportado(robo.blocos));
    expect(c).toMatchObject({ malhas: 1, materiais: MATERIAIS_DO_NIVEL.length, ossos: 24, clipes: 8 });
  });

  it('tem cada peça fechada, virada para fora, num osso que existe, e sai igual a cada geração', () => {
    const nomes = new Set(robo.motores.ossos.map((o) => o.nome));
    expect(robo.blocos.filter((q) => abertas(q) || volume(q) <= 0 || !nomes.has(q.osso) || !MATERIAIS_DO_NIVEL.includes(q.material)).map((q) => q.nome)).toEqual([]);
    expect(montarNivelPerto(ficha).blocos).toEqual(robo.blocos);
  });

  it('não tem casca solta nem vão que deixe ver através das emendas', () => {
    expect(pecasSoltas(robo.blocos)).toEqual([]);
    expect(vaosNasEmendas(robo).filter((v) => v.vazados)).toEqual([]);
  });

  it('não tem peça de um osso entrando noutra parado, ao andar e ao virar', () => {
    expect(contatoDoRealista(robo, { quadros: 6, movimentos: ['parado', 'andar', 'andar-lento', 'virar'] })).toEqual([]);
  });

  it('o pescoço da mão subido 4 mm entra no motor do punho e é achado', () => {
    const par = robo.blocos.filter((q) => q.nome === 'pescoco-da-mao.E' || q.nome === 'motor-mao.E');
    const medir = (l) => entradas(prepararContato(robo.motores.ossos, l), null, null);
    expect(medir(par)).toEqual([]);
    const subido = par.map((q) => (q.motor ? q : { ...q, vertices: q.vertices.map(([x, y, z]) => [x, y + 4, z]) }));
    expect(medir(subido)).toHaveLength(1);
  });
});
