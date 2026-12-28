/* conferencia-do-interior.js — o que a construção `interior` do carro realista promete, medido nos corpos de `carroRealistaDe`:

   - à vista: dos olhos de quem senta nos quatro lugares, para todos os lados, com as portas fechadas, a primeira coisa que se vê é forro, peça ou
     vidro. Onde se vê a cor da lataria, falta forro; onde se vê a rua sem vidro no meio, há um buraco;
   - uso: as medidas de quem senta e dirige, nas faixas de `USO`, e o volante do lado esquerdo;
   - inteira: cada peça da cabine é um pedaço só;
   - forro: a folga entre cada porta e o que há dentro do carro, em todo o curso.

   O que se atravessa e o que ficou solto quem mede é `conferirRealista`, e o curso das portas contra tudo o que fica parado, `conferirPortas`: as duas
   veem as peças da cabine como as outras. Medidas em mm e graus. */
import { ANGULOS_DO_CURSO } from './conferencia-das-portas.js';
import { PARTES_DO_INTERIOR_REALISTA } from './realista-interior.js';
import { eixoDaPorta, girarCorpo } from './realista-portas.js';
import { naOficina, solido, unir } from './realista-solidos.js';

/** As faixas de uso, de conhecimento geral de projeto de sedã (nenhuma norma foi consultada), com o que cada uma guarda. */
export const USO = Object.freeze({
  alturaDoAssento: [150, 345, 'do calcanhar ao quadril do motorista: de um esportivo baixo a um sedã alto'],
  deitaDoEncosto: [20, 42, 'a inclinação do encosto da frente'],
  doQuadrilAoPedal: [700, 900, 'a perna do motorista, que o trilho do banco ainda ajusta'],
  doEncostoAoVolante: [480, 680, 'o tronco tem perto de 230 de fundo, e o peito fica a 250 ou mais do volante, por causa da bolsa de ar'],
  coxaAoVolante: [150, 400, 'a coxa tem perto de 150'],
  cabecaNaFrente: [40, 500, 'a folga da cabeça de uma pessoa mediana ao forro do teto'],
  estaturaAtras: [1580, 2600, 'a maior pessoa que senta atrás com a mesma folga'],
  joelhosAtras: [460, 900, 'do quadril de quem vai atrás às costas do banco da frente: a coxa até o joelho'],
});
/* a folga entre a porta em movimento e a cabine, e o quanto da vista pode ser cor da chapa: a borda da porta da frente, que quem senta atrás vê de raspão
   pelo canto da coluna */
const FOLGA_DA_PORTA = 4;
const DE_RASPAO = 0.0012;
const LADO = 160;

/** O que se vê de um ponto, nas seis faces de um cubo: em cada quadradinho, o triângulo mais perto: `[{ quem, material, em }]`. */
export function vistaDe(olho, corpos) {
  const faces = [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]].map(([eixo, sentido]) => ({ eixo, sentido, a: (eixo + 1) % 3, b: (eixo + 2) % 3, perto: new Float64Array(LADO * LADO).fill(0), dono: new Int32Array(LADO * LADO).fill(-1) }));
  const donos = [];
  for (const c of corpos) c.triangulos.forEach((t, i) => {
    const p = t.map((v) => c.vertices[v].map((x, k) => x - olho[k]));
    const id = donos.push([c, i]) - 1;
    for (const f of faces) {
      /* a parte do triângulo à frente do olho, a 2 mm ou mais */
      let pts = p.map((q) => [q[f.eixo] * f.sentido, q[f.a], q[f.b]]);
      if (pts.every((q) => q[0] < 2)) continue;
      if (pts.some((q) => q[0] < 2)) pts = pts.flatMap((q, k) => { const r = pts[(k + 1) % 3]; const u = (2 - q[0]) / (r[0] - q[0]); return [...(q[0] >= 2 ? [q] : []), ...((q[0] >= 2) !== (r[0] >= 2) ? [q.map((v, s) => v + (r[s] - v) * u)] : [])]; });
      const tela = pts.map(([d, x, y]) => [((x / d + 1) / 2) * LADO, ((y / d + 1) / 2) * LADO, 1 / d]);
      for (let k = 1; k + 1 < tela.length; k += 1) {
        const [A, B, C] = [tela[0], tela[k], tela[k + 1]];
        const area = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]);
        if (Math.abs(area) < 1e-9) continue;
        const [x0, x1] = [Math.max(0, Math.ceil(Math.min(A[0], B[0], C[0]) - 0.5)), Math.min(LADO - 1, Math.floor(Math.max(A[0], B[0], C[0]) - 0.5))];
        const [y0, y1] = [Math.max(0, Math.ceil(Math.min(A[1], B[1], C[1]) - 0.5)), Math.min(LADO - 1, Math.floor(Math.max(A[1], B[1], C[1]) - 0.5))];
        for (let y = y0; y <= y1; y += 1) for (let x = x0; x <= x1; x += 1) {
          const [u, v] = [x + 0.5, y + 0.5];
          const w1 = ((u - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (v - A[1])) / area;
          const w2 = ((B[0] - A[0]) * (v - A[1]) - (u - A[0]) * (B[1] - A[1])) / area;
          if (w1 < 0 || w2 < 0 || w1 + w2 > 1) continue;
          const z = A[2] + (B[2] - A[2]) * w1 + (C[2] - A[2]) * w2;
          if (z > f.perto[y * LADO + x]) { f.perto[y * LADO + x] = z; f.dono[y * LADO + x] = id; }
        }
      }
    }
  });
  return faces.flatMap((f) => [...f.dono].map((d, k) => {
    const [x, y] = [(((k % LADO) + 0.5) / LADO) * 2 - 1, ((Math.floor(k / LADO) + 0.5) / LADO) * 2 - 1];
    const em = [0, 0, 0];
    const longe = d < 0 ? 1000 : 1 / f.perto[k];
    em[f.eixo] = f.sentido * longe; em[f.a] = x * longe; em[f.b] = y * longe;
    return { quem: d < 0 ? null : donos[d][0], material: d < 0 ? null : donos[d][0].etiquetas[donos[d][1]].material, em: em.map((v, i) => v + olho[i]) };
  }));
}

/** Confere o interior e devolve `{ medidas, defeitos }`. */
export const conferirInterior = (carro) => naOficina(() => {
  const corpos = carro.fechados ?? carro.corpos;
  const { olhos, volante, ...uso } = carro.usoDoInterior;
  const [defeitos, medidas] = [[], { uso, vista: {}, folgaDaPorta: {} }];
  for (const [nome, [de, ate, guarda]] of Object.entries(USO)) if (!(uso[nome] >= de && uso[nome] <= ate)) defeitos.push(`uso: ${nome} é ${Math.round(uso[nome])}, fora de ${de} a ${ate} (${guarda})`);
  const oVolante = corpos.find((c) => c.nome === 'volante');
  const meio = oVolante.vertices.reduce((s, p) => s + p[0], 0) / oVolante.vertices.length;
  if (!(meio > 150) || Math.abs(meio - volante) > 30) defeitos.push(`uso: o volante está em x ${Math.round(meio)}, e o lado do motorista é o esquerdo, em x ${Math.round(volante)}`);

  /* sem quem vê não se vê o avesso do próprio banco: os olhos ficam fora de toda peça */
  for (const [lugar, olho] of Object.entries(olhos)) {
    const vista = vistaDe(olho, corpos);
    const ruins = vista.filter(({ quem, material }) => !quem || material === 'lataria');
    medidas.vista[lugar] = ruins.length / vista.length;
    if (ruins.length / vista.length > DE_RASPAO) {
      const [pior] = ruins.slice(ruins.length >> 1);
      defeitos.push(`à vista: de ${lugar}, ${((100 * ruins.length) / vista.length).toFixed(2)}% do que se vê é lataria ou rua sem vidro, como ${pior.quem?.nome ?? 'a rua'} em (${pior.em.map(Math.round).join(', ')})`);
    }
  }

  const deDentro = corpos.filter((c) => PARTES_DO_INTERIOR_REALISTA.includes(c.parte));
  const solidos = deDentro.map((c) => solido(c, { material: c.parte }));
  deDentro.forEach((c, i) => { const n = solidos[i].pedacos().length; if (n !== 1) defeitos.push(`inteira: ${c.nome} tem ${n} pedaços`); });
  const tudo = unir(solidos);
  for (const porta of ['dianteiraEsq', 'traseiraEsq', 'dianteiraDir', 'traseiraDir']) {
    let livre = { folga: Infinity };
    const daPorta = corpos.filter((c) => c.porta === porta && c.parte === 'portas');
    for (const g of ANGULOS_DO_CURSO) { const folga = unir(daPorta.map((c) => solido(girarCorpo(c, eixoDaPorta(carro.eixos, porta), g), { material: c.parte }))).m.minGap(tudo.m, 60); if (folga < livre.folga) livre = { folga, graus: g }; }
    medidas.folgaDaPorta[porta] = livre;
    if (livre.folga < FOLGA_DA_PORTA) defeitos.push(`forro: a porta ${porta} chega a ${livre.folga.toFixed(2)} mm do que há na cabine, a ${livre.graus} graus`);
  }
  return { medidas, defeitos };
});
