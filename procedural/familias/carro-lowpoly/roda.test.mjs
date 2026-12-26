/* A roda com o aro (a escolha `aro` na `calota`), a terceira das opções desenhadas, escolhida pela pessoa: o perfil do desenho em razão do
   pneu, um sólido fechado por roda, a face de fora no plano de antes, e o aro e o piso da caçamba pintados só nas faces deles.
 * ---
 * defeito: roda aberta ou do avesso, anel fora do perfil do desenho, face de fora ou chão deslocados, aro pintado no lado de dentro da roda
 *   oposta ou no flanco, face do aro sem pintura, piso da caçamba pintado na borda, na lateral ou no volume, e carro acima de 2.000 triângulos
 * escopo: [procedural/familias/carro-lowpoly/roda.js, procedural/familias/carro-lowpoly/index.js, procedural/pecas/carro-lowpoly-base/receita.js]
 * camada: lento
 * teto: 30
 * origem: a pessoa escolheu a roda de número 3 e o piso mais escuro, 2026-12-24
 * prova: procedural/familias/carro-lowpoly/roda.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import { gerarPassos, MATERIAIS, MATERIAL_DO_PISO, MATERIAL_DOS_AROS } from '../../pecas/carro-lowpoly-base/receita.js';
import { criarRegistroDeFamilias } from '../index.js';
import { arosDasRodas, carroLowpoly, CONTRATO_LIDO, pisoDaCacamba } from './index.js';
import { FACES_DO_ARO, RAIO_DO_ARO, rodaComAro } from './roda.js';
import { triangulosDaCabine } from './medir-cabine.js';

const PERFIS = Object.keys(CONTRATO_LIDO.perfis);
/* o desenho aprovado, em mm: [x para fora do meio do pneu, raio], com o pneu de raio 305 e largura 200 */
const DESENHO = [[-100, 305], [76, 305], [100, 278], [100, 188], [66, 164], [66, 62], [88, 46]];
const semRepetir = (pares) => [...new Set(pares.map(([x, r]) => `${x.toFixed(1)}/${r.toFixed(1)}`))].sort();
const neutroDe = (perfil, passos = gerarPassos({ perfil })) => executarReceita({ meta: { nome: 'carro' }, MATERIAIS, PASSOS: passos }, criarRegistroDeFamilias()).neutro;
const facesDe = (neutro, parte) => [...neutro.F.values()].filter((f) => f.parte === parte).map((f) => ({ material: f.material, pts: f.vs.map((v) => neutro.V.get(v).map((c) => c * 1000)) }));
const volumeAssinado = ({ vertices: v, triangulos }) => triangulos.reduce((soma, [a, b, c]) => soma + (v[a][0] * (v[b][1] * v[c][2] - v[b][2] * v[c][1]) - v[a][1] * (v[b][0] * v[c][2] - v[b][2] * v[c][0]) + v[a][2] * (v[b][0] * v[c][1] - v[b][1] * v[c][0])) / 6, 0);

describe('a roda do carro low poly', () => {
  it('em cada perfil, cada roda é um sólido de 164 triângulos com os anéis do desenho na razão do pneu, a face de fora no plano de antes e um vértice no chão, e o carro fica em até 2.000', () => {
    for (const perfil of PERFIS) {
      const s = carroLowpoly({ perfil });
      const lisa = carroLowpoly({ perfil, aro: 'liso' });
      const { A, p } = s.esqueleto;
      const xFora = A.meiaLargura - p.recuoDaRoda;
      expect(triangulosDaCabine(s).carro, perfil).toBeLessThanOrEqual(2000);
      /* fora da roda, a escolha do aro não muda o carro */
      expect(s.carroceria, perfil).toEqual(lisa.carroceria);
      for (const [nome, r] of Object.entries(s.rodas)) {
        const [xc, yc, zc] = r.centro;
        const meia = xFora - Math.abs(xc);
        expect([r.fechado, r.numeroDeTriangulos], `${perfil} ${nome}`).toEqual([true, 164]);
        expect(volumeAssinado(r), `${perfil} ${nome}`).toBeGreaterThan(0);
        const aneis = semRepetir(r.vertices.map(([x, y, z]) => [Math.sign(xc) * x - Math.abs(xc), Math.hypot(y - yc, z - zc)]));
        expect(aneis, `${perfil} ${nome}`).toEqual(semRepetir(DESENHO.map(([x, raio]) => [(x * meia) / 100, (raio * A.R) / 305])));
        const eixo = (corpo, e) => [Math.min, Math.max].map((f) => Number(f(...corpo.vertices.map((v) => v[e])).toFixed(3)));
        for (const e of [0, 1, 2]) expect(eixo(r, e), `${perfil} ${nome} ${e}`).toEqual(eixo(lisa.rodas[nome], e));
      }
    }
    /* defeito plantado: sem o espelho dos triângulos, a roda do lado direito sai do avesso */
    const doLado = (sx) => rodaComAro({ centro: [sx * 600, 300, 0], sx, raio: 300, meiaLargura: 100, lados: 12 });
    const direita = doLado(-1);
    expect(volumeAssinado(direita)).toBeGreaterThan(0);
    expect(volumeAssinado({ ...direita, triangulos: doLado(1).triangulos })).toBeLessThan(0);
  });

  it('o material do aro cai nas faces da borda, da calota e do miolo, e só nelas, com qualquer número de lados e largura de pneu; o liso não tem aro', () => {
    const noAro = ({ pts }, { A, p }) => {
      const xc = A.meiaBitola;
      const meia = A.meiaLargura - p.recuoDaRoda - xc;
      return pts.every(([x, y, z]) => Math.abs(x) > xc + 0.5 * meia && Math.min(...[A.zD, A.zT].map((zc) => Math.hypot(y - A.R, z - zc))) <= RAIO_DO_ARO * A.R + 0.01);
    };
    for (const t of [...PERFIS.map((perfil) => ({ perfil })), { perfil: 'base', ladosDoPneu: 8, larguraPneu: 0.45 }, { perfil: 'base', ladosDoPneu: 24 }]) {
      const { esqueleto } = carroLowpoly(t);
      const faces = facesDe(neutroDe(null, gerarPassos(t)), 'rodas');
      const n = esqueleto.p.ladosDoPneu;
      expect(faces.filter((f) => f.material === MATERIAL_DOS_AROS), JSON.stringify(t)).toHaveLength(4 * (7 * n - 2));
      for (const f of faces) expect(f.material === MATERIAL_DOS_AROS, JSON.stringify(t)).toBe(noAro(f, esqueleto));
    }
    expect(FACES_DO_ARO).toHaveLength(4);
    expect(arosDasRodas({ perfil: 'base', aro: 'liso' })).toEqual([]);
    /* defeito plantado: sem o raio que vem de fora, o lado de dentro da roda oposta entra na pintura */
    const soltos = gerarPassos({ perfil: 'base' }).map(([op, a]) => (op === 'material' && a.usa === MATERIAL_DOS_AROS ? [op, { ...a, sel: { ...a.sel, onde: { ...a.sel.onde, conexo: undefined } } }] : [op, a]));
    const { esqueleto } = carroLowpoly({ perfil: 'base' });
    expect(facesDe(neutroDe(null, soltos), 'rodas').filter((f) => f.material === MATERIAL_DOS_AROS && !noAro(f, esqueleto)).length).toBeGreaterThan(0);
  });

  it('o piso da caçamba, e só ele, tem o material escuro; os outros perfis não têm piso', () => {
    for (const perfil of PERFIS) {
      const { cacamba } = carroLowpoly({ perfil }).esqueleto;
      const faces = facesDe(neutroDe(perfil), 'carroceria');
      const pintadas = faces.filter((f) => f.material === MATERIAL_DO_PISO);
      if (!cacamba) { expect([pisoDaCacamba({ perfil }), pintadas.length], perfil).toEqual([null, 0]); continue; }
      const noPiso = ({ pts }) => pts.every(([x, y, z]) => Math.abs(y - cacamba.piso) < 0.01 && Math.abs(x) <= cacamba.x + 0.01 && z >= cacamba.zTras - 0.01 && z <= cacamba.zFrente + 0.01);
      for (const f of faces) expect(f.material === MATERIAL_DO_PISO, perfil).toBe(noPiso(f));
      /* a área pintada é a do piso inteiro: o vão menos os dois volumes */
      const area = pintadas.reduce((soma, { pts: [a, b, c] }) => soma + Math.abs((b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2])) / 2, 0);
      const { x, zTras, zFrente, volume } = cacamba;
      const doVolume = Math.min(volume.zFrente, zFrente) - Math.max(volume.zTras, zTras);
      expect(area / (2 * x * (zFrente - zTras) - 2 * (x - volume.x) * doVolume), perfil).toBeCloseTo(1, 4);
    }
    /* o piso é mais escuro que a lataria e não é o preto do bolsão */
    const luz = (cor) => [1, 3, 5].reduce((soma, i) => soma + parseInt(cor.slice(i, i + 2), 16), 0);
    expect(luz(MATERIAIS[MATERIAL_DO_PISO].cor)).toBeLessThan(luz(MATERIAIS.lataria.cor));
    expect(luz(MATERIAIS[MATERIAL_DO_PISO].cor)).toBeGreaterThan(luz(MATERIAIS.bolsao.cor));
  });
});
