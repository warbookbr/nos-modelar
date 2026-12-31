/* 9-ombro.mjs — varre os pesos dos anéis do deltoide e do ombro, medindo o golpe-a. Registro do ensaio de 2026-12-26: não roda daqui. */
import { clipes, comRegioes, juntasDaMalha, malha, noInstante, sorteada, vol, E } from './lib.mjs';
import { juntaFixa, volumeFixo } from './janela.mjs';
const G = clipes['golpe-a'];
const braco = (p) => p.tubos.find((t) => t.id === 'braco'), tronco = (p) => p.tubos.find((t) => t.id === 'tronco');
const s = (p, n) => braco(p).secoes.find((x) => x.ponto === n);
const V = {
  hoje: {},
  'delt meio .25': { perfil: (p) => { s(p, 'deltoide').pesos = { 'meio-braco.E': 0.25, 'braco.E': 0.75 }; } },
  'delt meio .5': { perfil: (p) => { s(p, 'deltoide').pesos = { 'meio-braco.E': 0.5, 'braco.E': 0.5 }; } },
  'ombro torax .25': { perfil: (p) => { s(p, 'ombro').pesos = { 'meio-braco.E': 0.75, torax: 0.25 }; } },
  'ombro braco .25': { perfil: (p) => { s(p, 'ombro').pesos = { 'meio-braco.E': 0.75, 'braco.E': 0.25 }; } },
  'ombro em .06': { perfil: (p) => { s(p, 'ombro').em = 0.08; } },
  'delt em .33': { perfil: (p) => { s(p, 'deltoide').em = 0.33; } },
  'delt em .22': { perfil: (p) => { s(p, 'deltoide').em = 0.22; } },
  'suaviza 0 do braco->2': { perfil: (p) => { braco(p).suaviza = 2; } },
};
const casos = [['vivo', comRegioes(0, {}), comRegioes(0, {})], ['zumbi', comRegioes(0, {}, 'zumbi'), comRegioes(0, {}, 'zumbi')], ['z ombro.85', comRegioes(0, { ombro: 0.85 }, 'zumbi'), comRegioes(0, {}, 'zumbi')], ['sort7', sorteada(7, 'zumbi'), comRegioes(1, {}, 'zumbi')]];
const t = 0.40;
for (const [n, v] of Object.entries(V)) console.log(n.padEnd(22), casos.map(([c, f, r]) => { try { const m = malha(f, v), ref = malha(r); return `${c} ${vol(noInstante(m, G, t), 'braco.D').toFixed(3)}/${volumeFixo(m, juntaFixa(ref, 'braco.D'), G, t).toFixed(3)}`; } catch (x) { return `${c} ${x.message.slice(0, 40)}`; } }).join(' | '));
