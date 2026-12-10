/* Gerador comum dos três níveis da horta do jogo (rascunho fora dos gates): pegada de 6 por 4 m (placa de terra) igual nos três níveis, origem no centro da base, frente +z.
 * Nível 1: um canteiro simples. Nível 2: dois canteiros arrumados com fileiras. Nível 3: dois canteiros elevados com tubo de irrigação e aspersores. */
import { caixa, arbusto, paraReceita } from './vizinha-base.js';

export const TABELA = { larg: 6000, prof: 4000, placa: 40, cl: 2400, cp: 1200, tabua: 70, raio: 25 };

const moldura = (T, cx, cz, alt, mat) => {
  const hx = T.cl / 2; const hz = T.cp / 2; const t = T.tabua; const y0 = T.placa; const y1 = T.placa + alt;
  return [
    caixa('moldura', mat, [cx - hx, cx + hx], [y0, y1], [cz - hz, cz - hz + t], { forma: 'tábua do fundo' }),
    caixa('moldura', mat, [cx - hx, cx + hx], [y0, y1], [cz + hz - t, cz + hz], { forma: 'tábua da frente' }),
    caixa('moldura', mat, [cx - hx, cx - hx + t], [y0, y1], [cz - hz + t, cz + hz - t], { forma: 'tábua da esquerda' }),
    caixa('moldura', mat, [cx + hx - t, cx + hx], [y0, y1], [cz - hz + t, cz + hz - t], { forma: 'tábua da direita' }),
    caixa('terra', 'terra', [cx - hx + t, cx + hx - t], [y0, y1 - 40], [cz - hz + t, cz + hz - t], { forma: 'terra do canteiro' }),
  ];
};

const plantas = (T, cx, cz, alt, cor, n, raio, h) => Array.from({ length: n }, (_, k) => arbusto('plantas', cor, cx - T.cl / 2 + 300 + k * ((T.cl - 600) / (n - 1)), cz, raio, h)).map((a) => ({ ...a, alt: a.alt, forma: 'planta da fileira' }));
const sobe = (it, y) => ({ ...it, _y: y });

export function itens(T, nivel) {
  const base = [caixa('chao', 'terra', [-T.larg / 2, T.larg / 2], [0, T.placa], [-T.prof / 2, T.prof / 2], { forma: 'placa de terra de 6 por 4 m e 40 mm' })];
  const planta = (cx, cz, yb, cor, n, r, h) => Array.from({ length: n }, (_, k) => arbusto('plantas', cor, cx - T.cl / 2 + 350 + k * ((T.cl - 700) / (n - 1)), cz, r, 2 * (yb + h / 2) / 1)).map((a, i) => ({ ...a, forma: `planta ${i + 1} da fileira` }));
  if (nivel === 1) {
    return [...base, ...moldura(T, 0, 0, 160, 'madeira'), ...planta(0, 0, T.placa + 160 - 40, 'folha', 3, 160, 120)];
  }
  if (nivel === 2) {
    const zs = [-800, 800];
    return [...base, ...zs.flatMap((z) => [...moldura(T, 0, z, 200, 'madeira'), ...planta(0, z - 250, T.placa + 160, 'folha', 4, 150, 100), ...planta(0, z + 250, T.placa + 160, 'folha-escura', 4, 130, 90)])];
  }
  const zs = [-800, 800]; const alt = 520; const yTopo = T.placa + alt - 40;
  const tubo = caixa('tubo', 'carvao', [-2700, 2700], [T.placa + 60, T.placa + 120], [-30, 30], { forma: 'tubo de irrigação entre os canteiros' });
  const asp = [-1800, 0, 1800].map((x) => caixa('aspersor', 'azul', [x - 60, x + 60], [T.placa + 120, T.placa + 330], [-60, 60], { forma: 'aspersor azul sobre o tubo' }));
  return [...base, ...zs.flatMap((z) => [...moldura(T, 0, z, alt, 'madeira-escura'), ...planta(0, z - 250, yTopo, 'folha', 4, 160, 150), ...planta(0, z + 250, yTopo, 'rosa', 4, 130, 120)]), tubo, ...asp];
}

export const MATERIAIS = { terra: { tipo: 'liso', cor: '#76583F' }, madeira: { tipo: 'liso', cor: '#966A4A' }, 'madeira-escura': { tipo: 'liso', cor: '#634632' }, folha: { tipo: 'liso', cor: '#4E7A47' }, 'folha-escura': { tipo: 'liso', cor: '#3A5A38' }, rosa: { tipo: 'liso', cor: '#CF9CA6' }, carvao: { tipo: 'liso', cor: '#2C2B2D' }, azul: { tipo: 'liso', cor: '#3D6FC4' } };

export function receitaHorta(nivel, desc, objeto) {
  const it = itens(TABELA, nivel);
  const r = paraReceita({ nome: `jogo-horta-n${nivel}`, desc, TABELA, itens: it, objeto, escala: { medida: 'largura', milimetros: 6000 }, criterios: ['pegada diferente de 6 por 4 m', 'planta fora do canteiro', 'cor fora da paleta v2'], materiais: MATERIAIS });
  r.TOPO = { origem: 'chão, no centro da placa de 6 por 4 m; y para cima', frenteDaPeca: '+z' };
  return r;
}
