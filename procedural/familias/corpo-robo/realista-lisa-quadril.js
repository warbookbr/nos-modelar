/* realista-lisa-quadril.js — o quadril da carcaça lisa: a bacia num bloco escuro, estreito entre as pernas e aberto em cima, e a coxa numa peça clara contínua que sobe até cobrir a frente
   do motor de abrir, com o disco rente no alto. A coxa se divide numa linha só, no meio, onde ela gira; o motor de abrir continua à vista atrás.
   Devolve peças `{ nome, osso, material, vertices, faces, normais }`, em mm no repouso, dos dois lados. */
import { solido } from './carcaca-solidos.js';
import { doisLados } from './realista-partes.js';
import { peleComVao } from './realista-lisa-pele.js';
import { perfil } from './realista-pernas-loft.js';
import { naVolta } from './realista-pernas-pecas.js';
import { aro, casco, chapa, circulo, concha, juntar, parafuso, revolucao, tampa } from './realista-solidos.js';

/* as peças do quadril e da coxa de placas que esta troca; o joelho para baixo continua */
export const SAEM_DO_QUADRIL = new Set(['bacia', 'aros-dos-motores', 'parafusos-da-mesa', 'parafusos-do-miolo', 'colar-do-quadril', 'capa-do-quadril', 'tampa-do-quadril', 'aro-da-tampa-do-quadril', 'aba-do-quadril', 'parafusos-da-capa', 'flange-do-quadril',
  'coxa', 'gola-da-coxa', 'placa-de-cima-da-coxa', 'placa-de-baixo-da-coxa', 'contorno-da-tampa-da-coxa', 'tampa-da-coxa', 'rebaixos-da-coxa', 'parafusos-da-coxa']);

const RAD = Math.PI / 180;
/* o canto das costas da coxa, mais redondo que o da frente */
const COSTAS = 2.3;
/* o ponto da volta da coxa no ângulo `t`: a metade de trás usa o canto das costas, e as duas se encontram retas nos lados */
const naCoxa = (v, t, d = 0) => naVolta(Math.sin(t * RAD) < -1e-9 ? { ...v, e: COSTAS } : v, t, d);

export function quadrilLiso(f, a) {
  const { p, folga: g, motores } = a, x = p.ladoDoQuadril, Q = p.quadril;
  const inclinar = motores['quadril-inclinar.E'], abrir = motores['quadril-abrir.E'], cintura = motores.tronco, joelho = motores['canela.E'];
  const meio = [], esquerdo = [];
  const doMeio = (nome, material, q) => meio.push({ nome, osso: 'bacia', material, ...q });
  const um = (nome, osso, material, q) => esquerdo.push({ nome, osso: `${osso}.E`, material, ...q });

  /* ---- bacia: o miolo guarda os motores de inclinar; acima das pernas ela abre em ombros, e a mesa segura a coluna da cintura ---- */
  const teto = cintura.centro[1] - cintura.espessura / 2 + 0.3, miolo = inclinar.centro[0] + inclinar.espessura / 2 + 0.5;
  doMeio('bacia', 'borracha', concha({ borda: 4, lados: 36, passos: 2, sulcos: [{ h: Q - 18, largura: 2.4, fundo: 1.6 }], secoes: [
    { h: Q - 52, a: 27, b: 36, r: 12, cb: 2 }, { h: Q - 38, a: 36, b: 48, r: 13, cb: 2 }, { h: Q - 24, a: miolo, b: 53, r: 12, cb: 2 }, { h: Q + 44, a: miolo, b: 55, r: 12, cb: 2 }, { h: Q + 52, a: miolo + 2.5, b: 55.5, r: 12, cb: 2 },
    { h: Q + 62, a: 57, b: 57, r: 12, cb: 2 }, { h: Q + 67, a: 63, b: 57.5, r: 12, cb: 2 }, { h: Q + 72, a: 64.5, b: 57.5, r: 12, cb: 2 }, { h: teto - 9, a: 62, b: 56.5, r: 12, cb: 2 }, { h: teto, a: 58, b: 52, r: 12, cb: 1 },
  ] }));
  doMeio('aros-dos-motores', 'preto', juntar([-1, 1].map((s) => aro({ centro: [s * (miolo + 0.3), Q, 0], eixo: [1, 0, 0], raio: 37.2, dentro: 34.8, largura: 4.4, n: 28 }))));
  /* a placa da frente, um escudo que afina para baixo, e a de trás, com a tampa de serviço */
  const escudo = (w0, w1, y0, y1, c) => [[-w0 + c, y0], [w0 - c, y0], [w0, y0 + c], [w1, y1 - 16], [w1 - 8, y1], [-w1 + 8, y1], [-w1, y1 - 16], [-w0, y0 + c]];
  doMeio('contorno-da-placa-da-bacia', 'preto', chapa(escudo(19, 29, Q - 38, Q + 60, 6), { eixo: 2, de: 40, ate: 61, borda: 1.5 }));
  doMeio('placa-da-bacia', 'borracha', chapa(escudo(15.5, 25.5, Q - 34, Q + 56, 5), { eixo: 2, de: 50, ate: 67.5, borda: 5 }));
  /* atrás, a saída de ar dos motores: a moldura baixa com quatro aletas */
  doMeio('moldura-de-tras-da-bacia', 'borracha', chapa([[-27, Q - 20], [-22, Q - 25], [22, Q - 25], [27, Q - 20], [27, Q + 30], [22, Q + 35], [-22, Q + 35], [-27, Q + 30]], { eixo: 2, de: -58, ate: -44, borda: 3 }));
  doMeio('aletas-da-bacia', 'preto', juntar([0, 1, 2, 3].map((i) => chapa([[-19, Q - 15 + 12 * i], [19, Q - 15 + 12 * i], [19, Q - 9 + 12 * i], [-19, Q - 9 + 12 * i]], { eixo: 2, de: -60.2, ate: -52, borda: 1.8 }))));
  doMeio('parafusos-da-bacia', 'preto', juntar([-1, 1].flatMap((s) => [[46, Q + 76, 59], [33.5, Q + 6, 56]].map(([dx, y, z]) => parafuso({ centro: [s * dx, y, z], eixo: [0, 0, 1], raio: 2.6 })))));

  /* ---- a coxa: a mesma volta do quadril até abaixo do joelho; acima do motor de abrir ela fecha em arco, em volta do eixo dele ---- */
  const J = p.joelho, corte = J + 184, folgaDoCorte = 2, raioDoArco = 50, alto = Q + 47, fundoDaCapa = -24;
  const linhas = perfil([
    /* altura, dentro, fora, trás, frente, canto */
    [J - 28, 25, 24.8, 20, 47, 3.7], [J, 25.8, 25.6, 20, 50.5, 3.5], [J + 24, 26, 25.8, 22, 51.5, 3.3], [J + 46, 29.4, 29.2, 27, 50.5, 2.8], [J + 72, 33.2, 33.8, 34, 49.4, 2.7], [J + 100, 35.8, 37.8, 39, 49.4, 2.6], [J + 150, 37.8, 44, 44.5, 52.5, 2.6], [corte, 38.6, 47, 46.5, 54.4, 2.7],
    [Q - 80, 39.6, 50.4, 47, 55.2, 3], [Q - 43, 39.8, 52.4, 47, 55, 3.4], [Q, 41, 52.6, 46, 55, 3.8], [Q + 26, 41, 51.5, 45, 54.6, 4], [alto, 41, 50, 45, 47, 3.6],
  ]);
  const volta = (h, entra = 0) => {
    const [um_, ua, vm, va, e] = linhas(h), k = h > Q ? Math.sqrt(1 - ((h - Q) / raioDoArco) ** 2) : 1;
    return { u: x, v: 0, um: Math.max(3, um_ * k - entra), ua: Math.max(3, ua * k - entra), vm: vm - entra, va: va - entra, e };
  };
  /* a frente desce sobre o joelho, e atrás a coxa se abre em curva: o tambor escuro fica à vista e a canela dobra */
  um('coxa', 'coxa', 'prata', peleComVao({ x, C: J, vao: joelho.diametro / 2 - 0.4, base: J - 28, curva: J + 58, topo: corte - folgaDoCorte, fora: 28, aberto: 8, frente: true, borda: 1.2, passos: 5,
    sobe: (u, h) => 9 * Math.min(1, Math.abs(u) / 24) ** 3 * Math.max(0, 1 - (h - J + 28) / 44) ** 2,
    secao: (h, entra) => { const v = { ...volta(h, entra), u: 0 }; return { em: (t) => { const [u, w] = naCoxa(v, -t); return [u, -w]; }, fundo: v.vm }; } }));
  um('anel-da-coxa', 'coxa', 'borracha', revolucao([[36.6, corte - folgaDoCorte - 4], [36.6, corte - 0.8]], { centro: [x, 0, 0], eixo: [0, 1, 0], n: 36 }));
  um('quadril', 'quadril-abrir', 'prata', capaDoQuadril({ volta, corte, alto, Q, x, raio: abrir.diametro / 2 + g + 0.2, frente: abrir.espessura / 2 + g + 0.5, fundo: fundoDaCapa }));
  um('aro-da-tampa-do-quadril', 'quadril-abrir', 'preto', aro({ centro: [x + 3, Q - 2, 54.9], eixo: [0, 0, 1], raio: 28, dentro: 26.8, largura: 2, borda: 0.3, n: 32 }));
  um('tampa-do-quadril', 'quadril-abrir', 'prata', tampa({ centro: [x + 3, Q - 2, 54.9], eixo: [0, 0, 1], raio: 26.8, altura: 0.9, borda: 0.7, sulco: 0, n: 32 }));
  /* a faixa de serviço por fora e atrás: três pontos rentes numa linha só */
  um('pontos-da-coxa', 'coxa', 'preto', juntar([J + 74, J + 112, J + 150].map((h) => { const t = -32, [px, pz] = naCoxa(volta(h), t, -0.2); return parafuso({ centro: [px, h, pz], eixo: [Math.cos(t * RAD), 0, Math.sin(t * RAD)], raio: 2.4, saliencia: 0.5, n: 10 }); })));

  /* ---- o eixo de inclinar, à vista entre a bacia e o motor de abrir ---- */
  um('flange-do-quadril', 'quadril-inclinar', 'preto', revolucao([[32.2, miolo + 2], [33, miolo + 2.8], [33, x - abrir.diametro / 2 + 3.2], [32.2, x - abrir.diametro / 2 + 4]], { centro: [0, Q, 0], eixo: [1, 0, 0], n: 32 }));
  /* o mancal: abraça a ponta de trás do motor de abrir e desce num braço até o flange, para se ver o que o segura */
  const R = abrir.diametro / 2, dentro = x - R - 1.5;
  um('mancal-do-quadril', 'quadril-inclinar', 'borracha', chapa(casco([...circulo([x, Q], R + 2, 32), [dentro, Q - 28], [dentro, Q + 28]]), { eixo: 2, de: -abrir.espessura / 2 - 5, ate: fundoDaCapa - g, borda: 2.5 }));
  return [...meio, ...doisLados(esquerdo)];
}

/**
 * A parte de cima da coxa, numa malha só. Abaixo do motor de abrir é a volta inteira; dali para cima sobra o que passa na frente dele e a aba de fora, que o contorna em arco a `raio` do eixo
 * e fecha em cima. O lado de dentro fica aberto para o eixo de inclinar.
 */
function capaDoQuadril({ volta, corte, alto, Q, x, raio, frente, fundo }) {
  const K = 28, A = 7, B = 5, C = 2, borda = 3.5, pe = 1.2;
  const graus = (v, meia, e) => Math.asin(Math.min(1, (v / meia) ** (e / 2))) / RAD;
  /* o caminho de fora, da ponta de trás da aba até o canto de dentro da frente, e a volta por trás */
  const anel = (h, entra, cortado, atras = 0) => {
    const v = volta(h, entra), zb = fundo + entra;
    /* os dois ângulos valem na altura toda, para a face de fora não ter emenda onde o corte começa */
    const ta = -graus(-zb, v.vm, COSTAS), tb = 180 - graus(frente + entra * 0.3, v.va, v.e);
    const fora = Array.from({ length: K }, (_, i) => naCoxa(v, ta + ((tb - ta) * i) / (K - 1)));
    const n = A + B + C;
    if (!cortado) return [...fora, ...Array.from({ length: n }, (_, i) => naCoxa(v, tb + ((360 + ta - tb) * (i + 1)) / (n + 1), -atras * Math.sin((Math.PI * (i + 1)) / (n + 1)) ** 0.5))];
    const w = Math.sqrt(Math.max(0, raio ** 2 - (h - Q) ** 2)), de = fora.at(-1), ate = fora[0], q1 = [Math.min(x + w, ate[0] - 1), frente + entra * 0.3], q2 = [q1[0], zb];
    const reta = (a, b, m) => Array.from({ length: m }, (_, i) => a.map((c, e) => c + ((b[e] - c) * (i + 1)) / m));
    return [...fora, ...reta(de, q1, A), ...reta(q1, q2, B), ...reta(q2, ate, C + 1).slice(0, C)];
  };
  const niveis = [];
  for (const t of [0, 30, 60, 90]) niveis.push([corte + pe * (1 - Math.cos(t * RAD)), pe * (1 - Math.sin(t * RAD)), false]);
  const base = Q - raio;
  for (let i = 1; i < 5; i += 1) niveis.push([corte + pe + ((base - 4 - corte - pe) * i) / 5, 0, false]);
  /* a beirada de trás arredonda antes do corte */
  for (const [d, atras] of [[4, 0], [1.6, 0.9], [0.4, 3.2]]) niveis.push([base - d, 0, false, atras]);
  /* pelo ângulo em volta do eixo, para o arco sair redondo */
  for (let t = 0; t <= 156; t += 13) niveis.push([Q - raio * Math.cos(t * RAD), 0, true]);
  for (const t of [90, 60, 30, 0]) niveis.push([alto - borda * (1 - Math.cos(t * RAD)), borda * (1 - Math.sin(t * RAD)), true]);
  const aneis = niveis.map(([h, entra, cortado, atras]) => anel(h, entra, cortado, atras).map(([a, b]) => [a, h, b]));
  const n = aneis[0].length, V = aneis.flat(), F = [];
  for (let k = 0; k + 1 < aneis.length; k += 1) for (let i = 0; i < n; i += 1) {
    const j = (i + 1) % n, q = k * n, s = q + n;
    F.push([q + i, s + j, q + j], [q + i, s + i, s + j]);
  }
  /* as tampas em leque: a de cima parte do canto do L, de onde se vê o contorno inteiro */
  const ultimo = (aneis.length - 1) * n, meio = V.push([x, corte, 0]) - 1, topo = V.push([x + 2, alto, frente + 2.5]) - 1;
  for (let i = 0; i < n; i += 1) { const j = (i + 1) % n; F.push([meio, i, j], [topo, ultimo + j, ultimo + i]); }
  return solido(V, F, 40);
}
