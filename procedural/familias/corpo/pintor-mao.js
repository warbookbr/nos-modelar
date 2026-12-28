/* pintor-mao.js — o que se pinta só na mão de dedos: a sombra da palma, que passa por graus porque cada dedo dobra para um lado e a troca seca de tom cairia em degrau na raiz deles,
   a unha, a ponta escurecida do morto e o sangue, que desce de cada ponta até um lugar do dedo e não atravessa o vão para o vizinho. Os pontos são os da malha da ficha. */
import { cobertura, degrauSuave, misturarCor, multiplicarCor, ruido3, sorteado } from '../../../modulos/textura/src/pintura.js';
import { cruz, escalar, menos, soma, tamanho, unitario, vezes } from './pintor-lugares.js';

const UNHA_VIVA = [240, 200, 182], UNHA_MORTA = [58, 50, 40];
/* depois do punho, em quantos milímetros a sombra do corpo dá lugar à da mão */
const PASSAGEM = 30;

export function pintorDaMao({ malha, lugares, morte, semente }) {
  const meio = (vs) => vezes(vs.map((v) => malha.vertices[v]).reduce(soma), 1 / vs.length); const maos = {}, dedos = new Map();
  for (const lado of ['E', 'D']) {
    const punho = lugares.pivo(`mao.${lado}`), eixo = unitario(menos(punho, lugares.pivo(`antebraco.${lado}`))); const s = lado === 'E' ? 1 : -1, costas = [-s * eixo[1], s * eixo[0], 0];
    maos[lado] = { punho, eixo, costas }; const id = (t) => (lado === 'E' ? t : `${t}*`);
    const poe = (nome, aneis, ponta, dorso, k) => {
      const centro = meio(aneis.at(-1).vs), u = unitario(menos(ponta, centro)), D = unitario(menos(dorso, vezes(u, escalar(dorso, u))));
      const raio = aneis.at(-1).vs.reduce((r, v) => r + tamanho(menos(malha.vertices[v], centro)), 0) / aneis.at(-1).vs.length;
      dedos.set(`${nome}.${lado}`, { centro, ponta, u, D, de: cruz(u, D), raio, longo: tamanho(menos(ponta, meio(aneis[0].vs))), k });
    };
    const ramos = [...new Set(malha.aneis.map((a) => a.tubo).filter((t) => t.startsWith(`${id('braco')}/`)))];
    ramos.forEach((t, k) => { const l = malha.aneis.filter((a) => a.tubo === t); poe(t.split('/')[1], l, malha.vertices[l.at(-1).ponta], costas, k); });
    const p = malha.aneis.filter((a) => a.tubo === id('polegar') && !a.costura);
    if (ramos.length && p.length > 1) { const [a, b] = [p.at(-2), p.at(-1)].map((x) => meio(x.vs)); poe('polegar', p, soma(b, vezes(unitario(menos(b, a)), 3)), soma(vezes(costas, 0.8), [0, 0, 0.6]), 4); }
  }
  const temDedos = dedos.size > 0;
  const dedoDe = (ilha) => dedos.get(ilha) ?? dedos.get(ilha.replace('ponta-do-', ''));
  const doLado = (p) => maos[p[0] >= 0 ? 'E' : 'D'];
  /* de 0 no punho a 1 na mão, só no braço e nos dedos: a canela também fica adiante do punho, no rumo do braço */
  const quanto = (p, ilha) => (temDedos && (ilha.startsWith('braco.') || dedoDe(ilha)) ? Math.min(1, Math.max(0, escalar(menos(p, doLado(p).punho), doLado(p).eixo) / PASSAGEM)) : 0);
  return {
    temDedos, maos,
    /** Quanto da sombra de baixo do corpo o ponto leva, dado o que ele levaria na regra do corpo. */
    sombra({ p, n, ilha }, doCorpo) { const m = quanto(p, ilha); if (!m) return doCorpo; return doCorpo * (1 - m) + m * 0.85 * degrauSuave(0.25, -0.75, escalar(n, doLado(p).costas)); },
    /** A unha e a ponta do dedo, por cima da pele. */
    pontas({ p, ilha, w }, cor, sombra) {
      const d = temDedos && dedoDe(ilha); if (!d) return cor; const q = menos(p, d.centro), ao = escalar(q, d.u), morto = morte > 0.3; let r = cor;
      if (morto) r = misturarCor(r, multiplicarCor(sombra, [0.72, 0.68, 0.66]), 0.75 * degrauSuave(0.62, 0.1, tamanho(menos(p, d.ponta)) / d.longo));
      /* só pela posição, e não pela face: o corte da imagem passa pela ponta, e a unha tem de ter a mesma cor dos dois lados dele */
      const alto = degrauSuave(-0.05, 0.35, escalar(q, d.D) / d.raio); if (alto > 0) { const x = escalar(q, d.de) / (d.raio * 0.72), y = (ao + 1.5) / 7.5; r = misturarCor(r, morto ? UNHA_MORTA : UNHA_VIVA, (morto ? 0.8 : 0.45) * alto * cobertura((Math.sqrt(x * x + y * y) - 1) * d.raio * 0.72, Math.min(w, 1.8))); }
      return r;
    },
    /** O sangue do dedo, `{ fresco, seco }`: só do lado da palma, da ponta para a raiz, até um lugar que muda de dedo a dedo, com a beira torta e quase todo seco. Em volta da ponta
     * inteira, de longe ele se lia como esmalte de unha. */
    sangue({ p, n, ilha, w }, forca) {
      const d = temDedos && dedoDe(ilha); if (!d) return null; const lado = p[0] >= 0 ? 0 : 1;
      const ate = d.longo * (1.3 * sorteado(semente, lado, d.k, 51) - 0.3) * (0.45 + forca); if (ate <= 0) return null; const palma = degrauSuave(0.15, -0.35, escalar(n, d.D)), a = tamanho(menos(p, d.ponta)) + (ruido3(p[0] / 9, p[1] / 9, p[2] / 9, semente + 52) - 0.5) * 12;
      return { fresco: palma * cobertura(a - ate, w), seco: palma * cobertura(a - ate * 0.8, w) };
    },
  };
}
