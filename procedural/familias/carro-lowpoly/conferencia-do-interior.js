/* conferencia-do-interior.js — o que a construção `interior` do carro realista promete, medido nos corpos de `carroRealistaDe`:

   - à vista: dos olhos de quem senta nos quatro lugares, para todos os lados, com as portas fechadas, a primeira coisa que se vê é forro, peça ou
     vidro. Onde se vê a cor da lataria, falta forro; onde se vê a rua sem vidro no meio, há um buraco;
   - uso: as medidas de quem senta e dirige, nas faixas de `USO`, e o volante do lado esquerdo;
   - costura: cada costura de banco corre reta, medida no fundo dela contra a linha que liga as pontas;
   - divisa: na borda da porta, a cor da chapa e a do forro se encontram numa linha só, sempre no mesmo fundo;
   - inteira: cada peça da cabine é um pedaço só;
   - prateleira: no carro sem porta-malas separado, o piso atrás do encosto, que se vê pelo vidro de trás, é uma chapa só, sem recorte, e a parede entre ele e o
     vidro não tem degrau; na picape a parede de trás da cabine também não;
   - forro: a folga entre cada porta e o que há dentro do carro, em todo o curso.

   O que se atravessa e o que ficou solto quem mede é `conferirRealista`, e o curso das portas contra tudo o que fica parado, `conferirPortas`: as duas
   veem as peças da cabine como as outras. Medidas em mm e graus. */
import { distanciaEntre, menorFolga, poseDa } from './conferencia-da-distancia.js';
import { ANGULOS_DO_CURSO } from './conferencia-das-portas.js';
import { PARTES_DO_INTERIOR_REALISTA } from './realista-interior.js';
import { ATE_ONDE_PINTA, eixoDaPorta, girarCorpo, portasDoCarro } from './realista-portas.js';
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
/* o que só a picape mede: o encosto que fica rente à parede de trás da cabine */
const USO_DA_PICAPE = Object.freeze({ encostoAParede: [8, 900, 'o encosto do último banco à parede que separa a cabine da caçamba'] });
const DO_BANCO_DE_TRAS = ['estaturaAtras', 'joelhosAtras'];
/* a folga entre a porta em movimento e a cabine, e o quanto da vista pode ser cor da chapa: a borda da porta da frente, que quem senta atrás vê de raspão
   pelo canto da coluna */
const FOLGA_DA_PORTA = 4;
const DE_RASPAO = 0.0012;
const LADO = 160;
/* o que se procura para cada lado da costura, o quanto ela pode sair da linha e o quanto a divisa das cores pode andar de fundo, em mm */
const VIZINHANCA = 12;
const COSTURA_RETA = 2;
const DIVISA_RETA = 1;

/** O que se vê de um ponto, nas seis faces de um cubo: em cada quadradinho, o triângulo mais perto: `[{ quem, material, em }]`. */
export function vistaDe(olho, corpos) {
  const faces = [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]].map(([eixo, sentido]) => ({ eixo, sentido, a: (eixo + 1) % 3, b: (eixo + 2) % 3, perto: new Float64Array(LADO * LADO).fill(0), dono: new Int32Array(LADO * LADO).fill(-1) }));
  const donos = [];
  for (const c of corpos) c.triangulos.forEach((t, i) => {
    const p = t.map((v) => c.vertices[v].map((x, k) => x - olho[k]));
    const id = donos.push([c, i]) - 1;
    for (const f of faces) {
      /* a parte do triângulo à frente do olho, a 2 mm ou mais */
      const { eixo, sentido, a, b } = f;
      const [d0, d1, d2] = [p[0][eixo] * sentido, p[1][eixo] * sentido, p[2][eixo] * sentido];
      if (d0 < 2 && d1 < 2 && d2 < 2) continue;
      /* inteiro fora de um dos quatro lados da face */
      const fora = (k) => (p[0][k] > d0 && p[1][k] > d1 && p[2][k] > d2) || (-p[0][k] > d0 && -p[1][k] > d1 && -p[2][k] > d2);
      if (fora(a) || fora(b)) continue;
      let pts = p.map((q) => [q[eixo] * sentido, q[a], q[b]]);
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

/** O quanto o fundo de uma costura se afasta da reta entre as pontas dela, em mm: em 25 cortes, o ponto mais baixo da face de cima perto da linha. A costura
    que some, sem os lados mais altos que o fundo, dá `Infinity`. */
export function desvioDaCostura({ vertices, triangulos }, { linha: [a, b], ao, fora }) {
  const ponto = (p, q) => p.reduce((s, v, k) => s + v * q[k], 0);
  const L = Math.hypot(...b.map((v, k) => v - a[k]));
  const w = b.map((v, k) => (v - a[k]) / L);
  /* cada vértice no quadro da costura: ao longo dela, atravessado e para fora do estofado */
  const V = vertices.map((p) => { const d = p.map((v, k) => v - a[k]); return [ponto(d, w), ponto(d, ao), ponto(d, fora)]; });
  const perto = triangulos.map((t) => t.map((v) => V[v])).filter((t) => t.some(([, s, h]) => Math.abs(s) < 40 && Math.abs(h) < 60));
  let pior = 0;
  for (let i = 0; i < 25; i += 1) {
    const u = L * (0.02 + (0.96 * i) / 24);
    const perfil = Array(2 * VIZINHANCA + 1).fill(-Infinity);
    for (const t of perto) {
      const corte = t.flatMap((p, k) => { const q = t[(k + 1) % 3]; if ((p[0] > u) === (q[0] > u)) return []; const f = (u - p[0]) / (q[0] - p[0]); return [[1, 2].map((e) => p[e] + (q[e] - p[e]) * f)]; });
      if (corte.length < 2) continue;
      const [p, q] = corte.sort((x, y) => x[0] - y[0]);
      /* a face de cima, a cada milímetro para os lados */
      for (let s = Math.max(-VIZINHANCA, Math.ceil(p[0])); s <= Math.min(VIZINHANCA, q[0]); s += 1) { const h = q[0] - p[0] > 1e-9 ? p[1] + ((q[1] - p[1]) * (s - p[0])) / (q[0] - p[0]) : Math.max(p[1], q[1]); perfil[s + VIZINHANCA] = Math.max(perfil[s + VIZINHANCA], h); }
    }
    const fundo = Math.min(...perfil);
    if (!(Math.min(Math.max(...perfil.slice(0, VIZINHANCA)), Math.max(...perfil.slice(VIZINHANCA + 1))) - fundo > 2)) return Infinity;
    /* o fundo é achatado: vale o meio do trecho a até 0,2 mm do ponto mais baixo */
    const baixos = perfil.flatMap((h, k) => (h - fundo < 0.2 ? [k - VIZINHANCA] : []));
    pior = Math.max(pior, Math.hypot((baixos[0] + baixos.at(-1)) / 2, fundo));
  }
  return pior;
}

/** Entre que fundos, contados da chapa, a cor dela encontra a do forro na borda de uma porta: `[de, até]`, sem o 1% mais raso nem o mais
    fundo da linha, que são os cantos. */
export function divisaDaCor({ vertices, triangulos, etiquetas }, naChapa) {
  const materiais = new Map();
  triangulos.forEach((t, i) => t.forEach((a, k) => { const b = t[(k + 1) % 3]; const chave = a < b ? `${a} ${b}` : `${b} ${a}`; materiais.set(chave, `${materiais.get(chave) ?? ''}|${etiquetas[i].material}`); }));
  const trechos = [];
  for (const [chave, lados] of materiais) {
    if (!lados.includes('lataria') || !lados.includes('plastico')) continue;
    const [p, q] = chave.split(' ').map((v) => vertices[+v]);
    const funda = -naChapa(...p.map((v, k) => (v + q[k]) / 2));
    /* mais fundo que isto a divisa é outra, a do batente e a da cabine */
    if (funda < 1.3 * ATE_ONDE_PINTA) trechos.push([funda, Math.hypot(...p.map((v, k) => v - q[k]))]);
  }
  trechos.sort((a, b) => a[0] - b[0]);
  const inteira = trechos.reduce((s, t) => s + t[1], 0);
  const em = (parte) => { let s = 0; for (const [funda, l] of trechos) { s += l; if (s >= parte * inteira) return funda; } return NaN; };
  return [em(0.01), em(0.99)];
}

/* a face deitada menor que isto, em mm², é a beira de um recorte */
const DEGRAU = 400;
/** A área das faces deitadas do forro entre a prateleira e o pé do vidro de trás, em mm²: um degrau na parede de trás da cabine, que se vê pelo vidro. */
export function degrauAcimaDaPrateleira({ vertices, triangulos, etiquetas }, { y, z }, peDoVidro, meia) {
  let area = 0;
  for (const [i, t] of triangulos.entries()) {
    const [p, q, r] = t.map((v) => vertices[v]);
    if (etiquetas[i].material !== 'plastico' || ![p, q, r].every((a) => a[1] > y + 10 && a[1] < peDoVidro + 5 && a[2] < z)) continue;
    if (Math.abs(p[0] + q[0] + r[0]) > 3 * 0.72 * meia) continue;
    const [u, w] = [q, r].map((a) => a.map((v, k) => v - p[k]));
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    if (n[1] > 0.9 * Math.hypot(...n)) area += Math.hypot(...n) / 2;
  }
  return area;
}

/* o que sobra virado para baixo na beira de um recorte da parede de trás, em mm²: até 770 nas três picapes, e de 4.500 a 17.600 com o degrau que se via pelo vidro */
const DEGRAU_DA_PAREDE = 1500;
/** A área das faces do forro viradas para baixo na parede de trás da cabine da picape, do piso ao pé do vidro, em mm²: um degrau pendurado nela. */
export function degrauDaParede({ vertices, triangulos, etiquetas }, { A, baseTampa: [zPe, yPe] }) {
  let area = 0;
  for (const [i, t] of triangulos.entries()) {
    const [p, q, r] = t.map((v) => vertices[v]);
    if (etiquetas[i].material !== 'plastico' || ![p, q, r].every((a) => a[1] > A.ySoleira + 150 && a[1] < yPe - 20 && a[2] > zPe - 60 && a[2] < zPe + 130)) continue;
    const [u, w] = [q, r].map((a) => a.map((v, k) => v - p[k]));
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    if (n[1] < -0.5 * Math.hypot(...n)) area += Math.hypot(...n) / 2;
  }
  return area;
}

/* até onde a prateleira se procura atrás do encosto, que passa do carro mais comprido, e o quanto a parede do lado e a de trás entram da chapa, em mm */
const [DA_PRATELEIRA, DO_LADO_A_PAREDE] = [2500, 110];
/** Onde a prateleira tem buraco: de cima, a cada 25 mm, o primeiro ponto da carroceria abaixo da altura dela. */
export function buracosDaPrateleira({ vertices, triangulos }, { y, z }, naChapa) {
  const buracos = [];
  const perto = triangulos.map((t) => t.map((v) => vertices[v])).filter((t) => Math.min(...t.map((p) => p[2])) < z && Math.max(...t.map((p) => p[2])) > z - DA_PRATELEIRA);
  for (let c = z - 12.3; c > z - DA_PRATELEIRA; c -= 25) {
    /* só a face que passa por esta linha, com sobra, pode estar debaixo de um ponto dela */
    const naLinha = perto.filter(([p, q, r]) => Math.min(p[2], q[2], r[2]) < c + 10 && Math.max(p[2], q[2], r[2]) > c - 10);
    for (let a = -900.7; a < 900; a += 25) {
      if (naChapa(a, y, c) > -DO_LADO_A_PAREDE) continue;
      let alto = -Infinity;
      for (const [p, q, r] of naLinha) {
        const area = (q[0] - p[0]) * (r[2] - p[2]) - (r[0] - p[0]) * (q[2] - p[2]);
        if (Math.abs(area) < 1e-9) continue;
        const u = ((a - p[0]) * (r[2] - p[2]) - (r[0] - p[0]) * (c - p[2])) / area;
        const w = ((q[0] - p[0]) * (c - p[2]) - (a - p[0]) * (q[2] - p[2])) / area;
        if (u < 0 || w < 0 || u + w > 1) continue;
        const h = p[1] + (q[1] - p[1]) * u + (r[1] - p[1]) * w;
        if (h < y + 5 && h > alto) alto = h;
      }
      if (alto < y - 2) buracos.push([a, alto, c]);
    }
  }
  return buracos;
}

/** Confere o interior e devolve `{ medidas, defeitos }`. */
export const conferirInterior = (carro) => naOficina(() => {
  const corpos = carro.fechados ?? carro.corpos;
  const { olhos, volante, costuras, prateleira, semBancoDeTras = false, ...uso } = carro.usoDoInterior;
  const [defeitos, medidas] = [[], { uso, vista: {}, folgaDaPorta: {} }];
  /* a cabine sem porta de trás pode não ter banco de trás, e então as medidas de quem senta lá não existem; com porta de trás, o banco é devido */
  if (semBancoDeTras !== !corpos.some((c) => c.nome === 'bancoDeTras')) defeitos.push(`uso: o carro ${semBancoDeTras ? 'diz não ter banco de trás, e tem' : 'devia ter banco de trás, e não tem'}`);
  if (semBancoDeTras && carro.eixos.traseira) defeitos.push('uso: há porta de trás e nenhum banco atrás dela');
  const daVez = { ...USO, ...(carro.esqueleto.cacamba ? USO_DA_PICAPE : {}) };
  for (const [nome, [de, ate, guarda]] of Object.entries(daVez)) if (!(semBancoDeTras && DO_BANCO_DE_TRAS.includes(nome)) && !(uso[nome] >= de && uso[nome] <= ate)) defeitos.push(`uso: ${nome} é ${Math.round(uso[nome])}, fora de ${de} a ${ate} (${guarda})`);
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

  medidas.costuras = {};
  for (const [nome, linhas] of Object.entries(costuras)) {
    const banco = corpos.find((c) => c.nome === nome);
    const dela = linhas.map((costura) => desvioDaCostura(banco, costura));
    medidas.costuras[nome] = Math.max(...dela);
    if (!(medidas.costuras[nome] <= COSTURA_RETA)) defeitos.push(`costura: a ${dela.indexOf(medidas.costuras[nome]) + 1}ª de ${nome} sai ${medidas.costuras[nome].toFixed(1)} mm da linha dela, e o limite é ${COSTURA_RETA}`);
  }
  medidas.divisa = {};
  for (const c of corpos.filter((q) => q.parte === 'portas')) {
    const [de, ate] = divisaDaCor(c, carro.campo.carro);
    medidas.divisa[c.nome] = [de, ate];
    if (!(ate - de <= DIVISA_RETA)) defeitos.push(`divisa: em ${c.nome} a cor da chapa acaba entre ${de.toFixed(1)} e ${ate.toFixed(1)} mm de fundo, e a linha pode andar ${DIVISA_RETA}`);
  }

  if (carro.esqueleto.cacamba) {
    medidas.degrauDaParede = degrauDaParede(corpos.find((c) => c.nome === 'carroceria'), carro.esqueleto);
    if (medidas.degrauDaParede > DEGRAU_DA_PAREDE) defeitos.push(`parede de trás: ${Math.round(medidas.degrauDaParede)} mm² de degrau pendurado embaixo do vidro de trás`);
  }
  if (prateleira) {
    const buracos = buracosDaPrateleira(corpos.find((c) => c.nome === 'carroceria'), prateleira, carro.campo.carro);
    medidas.buracosDaPrateleira = buracos.length;
    const vidro = corpos.find((c) => c.nome === 'vidroTraseiro').vertices;
    medidas.degrau = degrauAcimaDaPrateleira(corpos.find((c) => c.nome === 'carroceria'), prateleira, Math.min(...vidro.map((p) => p[1])), Math.max(...corpos.find((c) => c.nome === 'carroceria').vertices.map((p) => p[0])));
    if (medidas.degrau > DEGRAU) defeitos.push(`prateleira: ${Math.round(medidas.degrau)} mm² de degrau entre ela e o pé do vidro de trás`);
    if (buracos.length) defeitos.push(`prateleira: ${buracos.length} lugares dela estão abaixo de ${Math.round(prateleira.y)} mm, como ${Math.round(buracos[buracos.length >> 1][1])} perto de (${buracos[buracos.length >> 1].map(Math.round).join(', ')})`);
  }

  const deDentro = corpos.filter((c) => PARTES_DO_INTERIOR_REALISTA.includes(c.parte));
  const solidos = deDentro.map((c) => solido(c, { material: c.parte }));
  deDentro.forEach((c, i) => { const n = solidos[i].pedacos().length; if (n !== 1) defeitos.push(`inteira: ${c.nome} tem ${n} pedaços`); });
  const tudo = unir(solidos);
  for (const porta of portasDoCarro(carro.eixos)) {
    const [daPorta, eixo] = [corpos.filter((c) => c.porta === porta && c.parte === 'portas'), eixoDaPorta(carro.eixos, porta)];
    const { folga, i } = menorFolga(ANGULOS_DO_CURSO.length,
      (k, ate) => distanciaEntre({ corpos: daPorta, pose: poseDa(eixo, ANGULOS_DO_CURSO[k]) }, { corpos: deDentro }, ate),
      (k, ate) => unir(daPorta.map((c) => solido(girarCorpo(c, eixo, ANGULOS_DO_CURSO[k]), { material: c.parte }))).m.minGap(tudo.m, ate), 60);
    const livre = { folga, graus: ANGULOS_DO_CURSO[i] };
    medidas.folgaDaPorta[porta] = livre;
    if (livre.folga < FOLGA_DA_PORTA) defeitos.push(`forro: a porta ${porta} chega a ${livre.folga.toFixed(2)} mm do que há na cabine, a ${livre.graus} graus`);
  }
  return { medidas, defeitos };
});
