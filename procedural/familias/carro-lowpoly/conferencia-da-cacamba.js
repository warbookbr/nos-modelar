/* conferencia-da-cacamba.js — o que a caçamba da picape de lataria curva promete, medido nos triângulos prontos da carroceria e comparado com as medidas do
   contrato (`E.cacamba`), sem ler nada de quem a desenha:

   - tampada: de cima, em cada ponto do vão, a primeira coisa que se toca é o piso, na altura dele, ou o volume da roda, até a altura dele;
   - furada: embaixo do piso e do volume, e atrás de cada parede, há chapa; o raio que não acha nada, ou acha uma face pelas costas, vê o fundo do carro;
   - fina: a chapa em volta do vão tem espessura, na borda, no corpo da parede, no piso e por cima da caixa de roda;
   - quina: a borda tem o canto quebrado dos dois lados;
   - linha: a tampa de trás tem a linha dela dos dois lados, e a cabine se separa da caçamba por outra.

   Medidas em mm. Não mede se a forma agrada: isso é a imagem e a pessoa. */

/** Os limites: o quanto o piso pode andar da altura dele, frisos incluídos, o quanto o pé redondo das paredes sobe no canto de trás, e as menores espessuras. `borda` vale logo abaixo do canto; `parede`, no resto dela, onde a caixa da lanterna e
    o puxador entram; `arco`, sobre a caixa da roda. `quina` é o quanto cada lado da borda entra, a 1 mm do alto dela: no canto vivo, nada. */
export const LIMITES_DA_CACAMBA = Object.freeze({ piso: 6, peRedondo: 22, borda: 40, bordaAte: 170, parede: 8, chao: 20, arco: 20, quina: 1 });
const CORES = ['lataria', 'mascara', 'bolsao'];
/* da parede do contrato para dentro, em mm: o canto redondo do vão e o quanto a parede acompanha a chapa */
const DO_CANTO = 90;

/* todas as faces que uma reta paralela a um eixo atravessa: `[{ t, contra, material }]`, por `t`; `contra` diz se a face olha contra o sentido do eixo */
function leitor({ vertices, triangulos, etiquetas }) {
  const faces = triangulos.map((t, i) => ({ p: t.map((v) => vertices[v]), material: etiquetas[i].material }));
  return (eixo, [a, b]) => {
    const [u, v] = [(eixo + 1) % 3, (eixo + 2) % 3];
    const saida = [];
    for (const { p: [p, q, r], material } of faces) {
      if ((p[u] > a && q[u] > a && r[u] > a) || (p[u] < a && q[u] < a && r[u] < a) || (p[v] > b && q[v] > b && r[v] > b) || (p[v] < b && q[v] < b && r[v] < b)) continue;
      const area = (q[u] - p[u]) * (r[v] - p[v]) - (r[u] - p[u]) * (q[v] - p[v]);
      if (Math.abs(area) < 1e-9) continue;
      const s = ((a - p[u]) * (r[v] - p[v]) - (r[u] - p[u]) * (b - p[v])) / area;
      const w = ((q[u] - p[u]) * (b - p[v]) - (a - p[u]) * (q[v] - p[v])) / area;
      if (s < 0 || w < 0 || s + w > 1) continue;
      saida.push({ t: p[eixo] + (q[eixo] - p[eixo]) * s + (r[eixo] - p[eixo]) * w, contra: area < 0, material });
    }
    return saida.sort((x, y) => x.t - y.t);
  };
}
const passos = (a, b, passo) => { const n = Math.max(1, Math.ceil((b - a) / passo)); return Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.47)) / n); };

/** Confere a caçamba e devolve `{ medidas, defeitos }`; vazia no carro que não a tem. */
export function conferirCacamba(carro) {
  const { esqueleto: { A, cacamba, luzes } } = carro;
  if (!cacamba) return { medidas: {}, defeitos: [] };
  const L = LIMITES_DA_CACAMBA;
  const { x, zTras, zFrente, piso, borda, volume, linhaDaCabine } = cacamba;
  const cruza = leitor((carro.fechados ?? carro.corpos).find((c) => c.parte === 'carroceria'));
  const achados = { tampada: [], furada: [], fina: [], quina: [], linha: [] };
  const medidas = { lugares: 0, chao: Infinity, arco: Infinity, parede: Infinity, borda: [Infinity, 0], quina: Infinity };
  const em = (...p) => `(${p.map(Math.round).join(', ')})`;

  /* de cima: o piso e os volumes das rodas. A beira do volume, de 30 mm, é a quina dela, e o alto pode estar em qualquer altura até a do contrato */
  const [z0, z1] = [zTras + DO_CANTO, zFrente - DO_CANTO / 2];
  for (const z of passos(z0, z1, 55)) for (const a of passos(-x + DO_CANTO / 2, x - DO_CANTO / 2, 55)) {
    const pilha = cruza(1, [z, a]).reverse();
    const [cima, baixo] = pilha;
    medidas.lugares += 1;
    const [noVolume, naBeira] = [30, -30].map((d) => Math.abs(a) > volume.x + d && z > volume.zTras + d && z < volume.zFrente - d);
    /* no canto de trás a tampa e o lado se juntam em curva, e o pé redondo deles chega mais para dentro */
    const noCanto = Math.abs(a) > x - 1.5 * DO_CANTO && z < zTras + 2 * DO_CANTO;
    const ate = (naBeira ? volume.y : piso) + (noCanto ? L.peRedondo : L.piso);
    if (!cima || cima.t < piso - L.piso || cima.contra || !CORES.includes(cima.material)) { achados.furada.push(`o piso em ${em(a, piso, z)}`); continue; }
    if (cima.t > ate) { achados.tampada.push(`${em(a, cima.t, z)}, e ali o vão vai até ${Math.round(ate)} mm`); continue; }
    if (!baixo) { achados.furada.push(`embaixo do piso em ${em(a, piso, z)}`); continue; }
    const qual = noVolume ? 'arco' : 'chao';
    medidas[qual] = Math.min(medidas[qual], cima.t - baixo.t);
    if (cima.t - baixo.t < L[qual]) achados.fina.push(`${noVolume ? 'o volume da roda' : 'o piso'} tem ${(cima.t - baixo.t).toFixed(1)} mm em ${em(a, cima.t, z)}`);
  }

  /* de dentro para cada lado: a parede, o que há atrás dela e a espessura até a face de fora. `sentido` é o do raio no `eixo` */
  const paraFora = (eixo, sentido, onde, de) => {
    const lista = cruza(eixo, onde).filter(({ t }) => (t - de) * sentido > 0);
    const [dentro, fora] = sentido > 0 ? lista : lista.reverse();
    return dentro && fora ? { grossa: Math.abs(fora.t - dentro.t), aFavor: dentro.contra === (sentido > 0), material: dentro.material, t: dentro.t } : null;
  };
  const alto = Math.max(volume.y, piso) + 25;
  const lados = [
    ...passos(z0, z1, 70).flatMap((z) => [1, -1].map((s) => ({ nome: 'a parede do lado', eixo: 0, s, onde: (y) => [y, z], ponto: (y, t) => [t, y, z], de: 0 }))),
    ...passos(-x + DO_CANTO, x - DO_CANTO, 70).flatMap((a) => [['a tampa', -1], ['a parede da frente', 1]].map(([nome, s]) => ({ nome, eixo: 2, s, onde: (y) => [a, y], ponto: (y, t) => [a, y, t], de: (zTras + zFrente) / 2 }))),
  ];
  for (const { nome, eixo, s, onde, ponto, de } of lados) {
    for (const y of [alto, (alto + borda) / 2, borda - 45]) {
      const p = paraFora(eixo, s, onde(y), de);
      if (!p || !p.aFavor || !CORES.includes(p.material)) { achados.furada.push(`${nome} em ${em(...ponto(y, p?.t ?? de))}`); continue; }
      const naBorda = y === borda - 45;
      /* a parede da frente segue até a cabine: só o mínimo vale nela */
      if (naBorda && nome !== 'a parede da frente') medidas.borda = [Math.min(medidas.borda[0], p.grossa), Math.max(medidas.borda[1], p.grossa)];
      medidas.parede = Math.min(medidas.parede, p.grossa);
      if (p.grossa < (naBorda ? L.borda : L.parede)) achados.fina.push(`${nome} tem ${p.grossa.toFixed(1)} mm em ${em(...ponto(y, p.t))}`);
      else if (naBorda && nome !== 'a parede da frente' && p.grossa > L.bordaAte) achados.fina.push(`${nome} tem ${p.grossa.toFixed(1)} mm em ${em(...ponto(y, p.t))}, e o vão some nela`);
    }
    if (nome === 'a parede da frente') continue;
    const [cheia, noAlto] = [borda - 45, borda - 1].map((y) => paraFora(eixo, s, onde(y), de));
    if (!cheia || !noAlto) continue;
    /* o quanto o lado de dentro e o de fora entram na borda, 1 mm antes do alto dela */
    const porDentro = Math.abs(cheia.t - noAlto.t);
    const quebra = Math.min(porDentro, cheia.grossa - noAlto.grossa - porDentro);
    medidas.quina = Math.min(medidas.quina, quebra);
    if (quebra < L.quina) achados.quina.push(`${nome} em ${em(...ponto(borda, noAlto.t))}`);
  }

  /* as linhas: um raio de fora cai no fundo escuro da fresta */
  const naFresta = (eixo, sentido, ondes) => ondes.some((onde) => { const lista = cruza(eixo, onde); return (sentido > 0 ? lista[0] : lista.at(-1))?.material === 'bolsao'; });
  const emVolta = (v) => [-2, -1, 0, 1, 2].map((d) => v + d * 0.9);
  const xDaTampa = luzes.traseira.pecas.find((p) => !p.centro).x[0] - 40;
  const yLinha = [luzes.traseira.yAte + 40, borda - 60];
  for (const lado of [1, -1]) {
    for (const y of yLinha) if (!naFresta(2, 1, emVolta(lado * xDaTampa).map((a) => [a, y]))) achados.linha.push(`a da tampa, em ${em(lado * xDaTampa, y, zTras)}`);
    const [zL, yPe] = linhaDaCabine[0];
    for (const y of [Math.max(yPe + 40, A.R + A.raioDoArco), borda - 70]) if (!naFresta(0, -lado, emVolta(zL).map((z) => [y, z]))) achados.linha.push(`a da cabine, em ${em(lado * A.meiaLargura, y, zL)}`);
  }
  const frase = { tampada: 'há chapa por cima do vão', furada: 'por dentro se vê o vão do corpo ou uma face pelas costas', fina: 'a chapa em volta do vão', quina: 'a borda não tem o canto quebrado', linha: 'falta a linha' };
  return { medidas, defeitos: Object.entries(achados).filter(([, l]) => l.length).map(([nome, l]) => `caçamba ${nome}: ${frase[nome]}, em ${l.length} lugares, como ${l[l.length >> 1]}`) };
}
