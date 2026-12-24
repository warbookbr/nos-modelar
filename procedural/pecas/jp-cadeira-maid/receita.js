/* jp-cadeira-maid — cadeira de maid café: encosto estofado em coração, almofada redonda com babado, pés redondos e madeira de trás inteira.
 *
 * O encosto fica no lado -z; quem senta olha para +z. O coração tem moldura branca de perfil arredondado, almofada abaulada na
 * frente e atrás, é levemente inclinado e abraça as costas. As madeiras de trás sobem inteiras do chão até a moldura; o laço cobre a
 * ponta de baixo do coração. Referencial: origem no centro do chão, y para cima, x para a direita de quem olha de frente.
 *
 * A cadeia: a TABELA em milímetro; `derivar` calcula os pontos e as faces de cada malha em mm; `TOPO` publica os pontos em metro e
 * `gerarPassos` cita os pontos pelo nome. Cada malha é uma `subdivisao` de nível 0: a gaiola declarada é a superfície final, com a
 * contagem de triângulos escolhida anel a anel, e a sombra lisa (`liso`) faz a curva. */
export const TABELA = {
  /* CORAÇÃO: `base` é a altura da ponta e `zBase` o plano da moldura nela; `abraco` é quanto as laterais avançam em +z. */
  coracao: { largura: 350, altura: 336, base: 584, zBase: -152, inclinacao: 7, abraco: 24, pontos: 32, pesoDaCurva: 80 },
  /* Perfil da moldura e das almofadas: [recuo a partir da borda, saliência na normal do encosto]. */
  moldura: { frente: [[28, 9], [12, 17]], borda: [0, 0], tras: [[18, -13]] },
  estofado: { frente: { ombro: [44, 26], miolo: [60, 32], centro: 38 }, tras: { centro: -20 } },
  /* ASSENTO: anéis [raio, altura] da almofada, de baixo para cima; o babado desce da costura em ondas. */
  assento: { z: 18, lados: 20, costura: [168, 450], aneis: [[180, 458], [184, 473], [176, 489], [152, 499]], coroa: [90, 504], centro: 506, forro: 432 },
  babado: { ondas: 10, crista: 184, vale: 174, barra: 410, sobe: 4 },
  /* PÉ da frente: [raio, altura]; `topo` e `chao` são a distância do eixo do assento em x e em z. Afina para baixo; o anel de 370 prende a sombra do assento no alto. */
  pe: { perfil: [[11, 0], [15.7, 370], [16.5, 430]], topo: 104, chao: 122, lados: 6 },
  /* POSTE de trás: uma madeira só, do chão ao coração, na MESMA malha da moldura. A moldura abre um vão no segmento mais perto de `x` e a
   * madeira nasce da borda dele: sem emenda, a sombra corre contínua. `aneis` é [x, y, z, raio], do chão para cima; `gola` é a
   * concordância, de cima para baixo (os anéis juntos prendem a sombra no encontro): [distância abaixo da moldura, quanto já chegou ao redondo da madeira]. */
  poste: { aneis: [[114, 0, -182, 11], [95, 370, -156, 15.3], [91.5, 440, -151, 15.7], [87.5, 530, -149.5, 14.5]], x: 80, gola: [[12, 0.45], [34, 1]], lados: 6 },
  laco: { v: 11, n: 14, asa: [[4, 8, 6], [36, 23, 13], [66, 28, 6]], sobe: 6, no: [13, 14, 13], fita: { x: 36, y: -60, meia: 11 } },
};

const soma = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const n = Math.hypot(...a); return a.map((v) => v / n); };

/** O lado direito do coração em [u, v] (v = 0 na ponta), da fenda à ponta, em muitos pontos. */
function ladoDenso({ largura, altura }) {
  const N = 1600;
  const cru = Array.from({ length: N + 1 }, (_, i) => { const t = (i / N) * Math.PI, c = (k) => Math.cos(k * t); return [16 * Math.sin(t) ** 3, 13 * c(1) - 5 * c(2) - 2 * c(3) - c(4)]; });
  const alto = Math.max(...cru.map((p) => p[1])), baixo = cru[N][1];
  return cru.map(([x, y]) => [x * largura / 32, (y - baixo) * altura / (alto - baixo)]);
}

/** Os índices do lado denso que viram ponto da malha: mais juntos onde curva mais; a fenda e a ponta já são quinas e não atraem pontos. */
function escolhidos(lado, { pontos, pesoDaCurva }) {
  const meia = pontos / 2, N = lado.length - 1, peso = [0]; let antes = null;
  for (let i = 1; i <= N; i++) {
    const dx = lado[i][0] - lado[i - 1][0], dy = lado[i][1] - lado[i - 1][1], ang = Math.atan2(dy, dx);
    let gira = antes === null ? 0 : Math.abs(ang - antes); if (gira > Math.PI) gira = 2 * Math.PI - gira;
    antes = ang; peso.push(peso[i - 1] + Math.hypot(dx, dy) + (i > N * 0.12 && i < N * 0.8 ? pesoDaCurva * gira : 0));
  }
  return Array.from({ length: meia + 1 }, (_, k) => (k === meia ? N : peso.findIndex((w) => w >= (k / meia) * peso[N])));
}

/** O lado recuado `d` para dentro, um ponto por índice escolhido, na normal dele. Perto da fenda e da ponta, onde a normal passaria do
 *  eixo da peça, os pontos se espaçam ao longo da linha recuada, sem cruzar para o outro lado. */
function ladoRecuado(lado, indices, d) {
  if (!d) return indices.map((i) => lado[i]);
  const fenda = lado[0][1], linha = [[0, fenda - d, -1]], N = lado.length - 1;
  const normal = (i) => { const [x, y] = unit([lado[Math.min(N, i + 1)][0] - lado[Math.max(0, i - 1)][0], lado[Math.min(N, i + 1)][1] - lado[Math.max(0, i - 1)][1]]); return [y, -x]; };
  const [nx, ny] = normal(1), ate = Math.atan2(ny, nx);
  for (let j = 1; j < 24; j++) { const w = -Math.PI / 2 + (ate + Math.PI / 2) * j / 24; linha.push([d * Math.cos(w), fenda + d * Math.sin(w), 0]); }
  for (let i = 1; i < N; i++) { const [x, y] = normal(i), q = [lado[i][0] + x * d, lado[i][1] + y * d, i]; if (q[0] >= 0 && lado.every((o) => Math.hypot(o[0] - q[0], o[1] - q[1]) > d - 0.3)) linha.push(q); }
  const [p, q] = linha.slice(-2); linha.push([0, q[1] + (q[1] - p[1]) * q[0] / Math.max(1e-6, p[0] - q[0]), N]);
  const ao = [0]; for (let i = 1; i < linha.length; i++) ao.push(ao[i - 1] + Math.hypot(linha[i][0] - linha[i - 1][0], linha[i][1] - linha[i - 1][1]));
  const total = ao.at(-1), n = indices.length - 1, vao = 0.6 * total / n;
  const pos = indices.map((i, k) => (k === 0 ? 0 : k === n ? total : ao[linha.findIndex((l) => l[2] >= i)]));
  for (let k = 1; k < n; k++) pos[k] = Math.max(pos[k], pos[k - 1] + vao);
  for (let k = n - 1; k > 0; k--) pos[k] = Math.min(pos[k], pos[k + 1] - vao);
  return pos.map((t, k) => { if (k === 0) return linha[0].slice(0, 2); const i = Math.max(1, ao.findIndex((x) => x >= t - 1e-9)), f = (t - ao[i - 1]) / Math.max(1e-9, ao[i] - ao[i - 1]); return [0, 1].map((e) => linha[i - 1][e] + (linha[i][e] - linha[i - 1][e]) * f); });
}

/** A volta inteira: da fenda pelo lado direito à ponta e de volta pelo esquerdo, espelhado. */
const volta = (dir) => { const n = dir.length - 1, d = dir.map(([u, v], k) => [k === 0 || k === n ? 0 : u, v]); return [...d, ...d.slice(1, n).reverse().map(([u, v]) => [-u, v])]; };

/** Malha de anéis nomeados. Percorra a superfície sempre no mesmo sentido (abre, faixas, fecha): as faces saem coerentes entre si, e o
 *  sinal do volume decide de uma vez que a normal aponta para fora. */
function novaMalha(nome, liso) {
  const pontos = {}, faces = [], grupos = [], vincos = [], seguinte = (a, i) => a[(i + 1) % a.length];
  return {
    anel: (r, lista) => lista.map((p, i) => { const id = `${nome}_${r}${i}`; pontos[id] = p; return id; }),
    abre: (c, a) => a.forEach((p, i) => faces.push([seguinte(a, i), p, c])),
    fecha: (a, c) => a.forEach((p, i) => faces.push([p, seguinte(a, i), c])),
    faixa: (a, b) => a.forEach((p, i) => faces.push([p, seguinte(a, i), seguinte(b, i), b[i]])),
    /* entre um anel de 2n e um de n pontos: três triângulos por par, espelhados em torno do eixo da peça */
    reduz: (a, b) => b.forEach((q, i) => { const r = seguinte(b, i), u = a[2 * i], v = a[2 * i + 1], w = a[(2 * i + 2) % a.length]; faces.push([u, v, q], [v, r, q], [v, w, r]); }),
    dobra: (a, b) => a.forEach((q, i) => { const r = seguinte(a, i), u = b[2 * i], v = b[2 * i + 1], w = b[(2 * i + 2) % b.length]; faces.push([v, u, q], [v, q, r], [w, v, r]); }),
    /* abre um vão de um segmento em duas faixas seguidas (a-b e b-c) e devolve a borda, no sentido das faces tiradas */
    vao(a, b, c, i) {
      const j = (i + 1) % a.length;
      for (const f of [[a[i], a[j], b[j], b[i]], [b[i], b[j], c[j], c[i]]]) faces.splice(faces.findIndex((g) => g.join() === f.join()), 1);
      return [a[i], a[j], b[j], c[j], c[i], b[i]];
    },
    ponto: (id) => pontos[id],
    face: (...f) => faces.push(f),
    /* anéis seguidos, com as duas pontas tampadas */
    solido(aneis) { this.face(...[...aneis[0]].reverse()); aneis.slice(1).forEach((a, i) => this.faixa(aneis[i], a)); this.face(...aneis.at(-1)); },
    grupo: (g, ...listas) => grupos.push({ nome: g, pontos: [...new Set(listas.flat())] }),
    /* costura entre duas peças de pano ou madeira: a sombra se divide nela */
    costura: (g, a) => vincos.push({ nome: `${nome}_${g}`, pontos: [...a, a[0]], nitidez: 'viva' }),
    pronta() {
      const ids = Object.keys(pontos), meio = ids.reduce((s, k) => soma(s, pontos[k], 1 / ids.length), [0, 0, 0]);
      let vol = 0;
      for (const f of faces) for (let i = 1; i + 1 < f.length; i++) { const [a, b, c] = [f[0], f[i], f[i + 1]].map((k) => soma(pontos[k], meio, -1)), n = cruz(b, c); vol += a[0] * n[0] + a[1] * n[1] + a[2] * n[2]; }
      if (vol < 0) faces.forEach((f) => f.reverse());
      return { nome, liso, pontos, faces, grupos: grupos.length ? grupos : null, vincos };
    },
  };
}

export function derivar(T) {
  const malhas = [], C = T.coracao, giro = C.inclinacao * Math.PI / 180, ny = Math.sin(giro), nz = Math.cos(giro);
  /* Ponto do encosto: u de lado, v subindo da ponta do coração, n para a frente na normal dele. */
  const encosto = (u, v, n) => [u, C.base + v * nz + n * ny, C.zBase - v * ny + n * nz + C.abraco * (u / (C.largura / 2)) ** 2];
  const lateral = ladoDenso(C), indices = escolhidos(lateral, C), borda = volta(indices.map((i) => lateral[i])), meio = C.altura * 0.5;
  {
    const M = novaMalha('coracao', 100), F = T.estofado.frente, A = T.estofado.tras;
    const recuo = (r, [d, n]) => M.anel(r, volta(ladoRecuado(lateral, indices, d)).map(([u, v]) => encosto(u, v, n)));
    /* o miolo tem metade dos pontos: um sim, um não, da mesma volta recuada */
    const miolo = (r, [d, n]) => M.anel(r, volta(ladoRecuado(lateral, indices.filter((_, i) => i % 2 === 0), d)).map(([u, v]) => encosto(u, v, n)));
    const p = M.anel('centroFrente', [encosto(0, meio, F.centro)]), g = miolo('mioloFrente', F.miolo), o = recuo('ombro', F.ombro);
    const a = recuo('dentroFrente', T.moldura.frente[0]), b = recuo('cristaFrente', T.moldura.frente[1]), c = recuo('borda', T.moldura.borda);
    const d = recuo('cristaTras', T.moldura.tras[0]), q = M.anel('centroTras', [encosto(0, meio, A.centro)]);
    M.abre(p[0], g); M.dobra(g, o); M.faixa(o, a); M.faixa(a, b); M.faixa(b, c); M.faixa(c, d); M.fecha(d, q[0]);
    /* as madeiras de trás nascem da moldura: os seis pontos da borda do vão descem e viram o hexágono da madeira */
    const W = T.poste, n = c.length, madeira = [];
    const perto = Array.from({ length: n / 2 }, (_, i) => i).filter((i) => i > n / 6).sort((i, j) => Math.abs((M.ponto(c[i])[0] + M.ponto(c[i + 1])[0]) / 2 - W.x) - Math.abs((M.ponto(c[j])[0] + M.ponto(c[j + 1])[0]) / 2 - W.x))[0];
    for (const [s, nome, i] of [[1, 'posteD', perto], [-1, 'posteE', n - 1 - perto]]) {
      const beira = M.vao(b, c, d, i), alto = beira.map(M.ponto), eixo = alto.reduce((q, p) => soma(q, p, 1 / alto.length), [0, 0, 0]);
      /* ângulo de cada canto do hexágono: o giro e o sentido que menos torcem a madeira em relação à borda do vão */
      const canto = (sentido, giro) => alto.map((_, k) => sentido * 2 * Math.PI * k / W.lados + giro);
      const torce = (ws) => alto.reduce((e, p, k) => e + Math.hypot(p[0] - eixo[0] - 14 * Math.sin(ws[k]), p[2] - eixo[2] - 14 * Math.cos(ws[k])), 0);
      const ws = [1, -1].flatMap((g) => Array.from({ length: 12 }, (_, k) => canto(g, k * Math.PI / 6))).sort((e, f) => torce(e) - torce(f))[0];
      const pe = W.aneis.map(([x, y, z, raio]) => [s * x, y, z, raio]), fim = pe.at(-1);
      const gola = W.gola.map(([desce, chega], g) => alto.map((p, k) => {
        const y = p[1] + (eixo[1] - p[1]) * chega ** 2 * 0.7 - desce, f = (y - fim[1]) / (eixo[1] - fim[1]);
        const redondo = [fim[0] + (eixo[0] - fim[0]) * f + fim[3] * Math.sin(ws[k]), fim[2] + (eixo[2] - fim[2]) * f + fim[3] * Math.cos(ws[k])];
        return [p[0] + (redondo[0] - p[0]) * chega, y, p[2] + (redondo[1] - p[2]) * chega];
      }));
      const descida = [...gola, ...pe.slice().reverse().map(([x, y, z, raio]) => ws.map((w) => [x + raio * Math.sin(w), y, z + raio * Math.cos(w)]))];
      const aneis = [beira, ...descida.map((lista, k) => M.anel(`${nome}${k}_`, lista))];
      aneis.slice(1).forEach((q, k) => M.faixa(aneis[k], q)); M.face(...aneis.at(-1));
      madeira.push(...aneis.slice(1).flat()); M.costura(`sola${nome}`, aneis.at(-1));
    }
    M.costura('costuraFrente', a); M.costura('costuraTras', d);
    M.grupo('estofadoFrente', p, g, o, a); M.grupo('moldura', a, b, c, d, madeira); M.grupo('estofadoTras', d, q);
    malhas.push(M.pronta());
  }
  {
    const M = novaMalha('assento', 179), S = T.assento, B = T.babado, barra = 4 * B.ondas;
    const roda = (n, f) => Array.from({ length: n }, (_, i) => { const [r, y] = f(i), w = 2 * Math.PI * i / n; return [r * Math.sin(w), y, S.z + r * Math.cos(w)]; });
    const onda = (i) => (1 + Math.cos(i * Math.PI / 2)) / 2;
    const forro = M.anel('forro', [[0, S.forro, S.z]]), saia = M.anel('barra', roda(barra, (i) => [B.vale + (B.crista - B.vale) * onda(i), B.barra + B.sobe * (1 - onda(i))]));
    const costura = M.anel('costura', roda(S.lados, () => S.costura)), aneis = [costura, ...S.aneis.map((q, k) => M.anel(`anel${k}_`, roda(S.lados, () => q)))];
    const coroa = M.anel('coroa', roda(S.lados / 2, () => S.coroa)), topo = M.anel('topo', [[0, S.centro, S.z]]);
    M.abre(forro[0], saia); M.reduz(saia, costura); aneis.slice(1).forEach((a, i) => M.faixa(aneis[i], a)); M.reduz(aneis.at(-1), coroa); M.fecha(coroa, topo[0]);
    M.costura('costura', costura); M.costura('bainha', saia);
    M.grupo('assento', forro, saia); M.grupo('babado', saia, costura); M.grupo('almofada', ...aneis, coroa, topo);
    malhas.push(M.pronta());
  }
  const P = T.pe, yTopo = P.perfil.at(-1)[1];
  for (const [sx, sz, nome] of [[-1, 1, 'peFrenteE'], [1, 1, 'peFrenteD']]) {
    const M = novaMalha(nome, 80);
    const aneis = P.perfil.map(([r, y], i) => { const q = P.chao + (P.topo - P.chao) * y / yTopo; return M.anel(`s${i}_`, Array.from({ length: P.lados }, (_, k) => { const w = 2 * Math.PI * k / P.lados + Math.atan2(sx, sz); return [sx * q + r * Math.sin(w), y, T.assento.z + sz * q + r * Math.cos(w)]; })); });
    M.solido(aneis);
    malhas.push(M.pronta());
  }
  {
    const L = T.laco, [ox, oy, oz] = encosto(0, L.v, L.n), em = (x, y, z) => [ox + x, oy + y, oz + z];
    for (const [s, nome] of [[-1, 'lacoE'], [1, 'lacoD']]) {
      const M = novaMalha(nome, 75), fundo = L.asa.length - 1;
      const aneis = L.asa.map(([x, a, e], i) => { const y = L.sobe * i / fundo; return M.anel(`s${i}_`, [[a, 0], [0, e], [-a, 0], [0, -e]].map(([v, w]) => em(s * x, y + v, w))); });
      M.solido(aneis);
      malhas.push(M.pronta());
    }
    for (const [s, nome] of [[-1, 'fitaE'], [1, 'fitaD']]) {
      const M = novaMalha(nome, 75), f = L.fita, [dx, dy] = unit([f.x, f.y]);
      const alto = M.anel('alto', [em(s * 1, -3, -1), em(s * 9, 0, -1), em(s * 5, -1, 6)]), baixo = M.anel('baixo', [em(s * (f.x + dy * f.meia), f.y - dx * f.meia, -3), em(s * (f.x - dy * f.meia), f.y + dx * f.meia, -3), em(s * f.x, f.y, 4)]);
      M.solido([alto, baixo]);
      malhas.push(M.pronta());
    }
    const M = novaMalha('lacoNo', 75), [a, b, e] = L.no;
    const anel = (r, k, z) => M.anel(r, [[0, 1], [1, 0.45], [0.7, -0.9], [-0.7, -0.9], [-1, 0.45]].map(([u, v]) => em(u * a * k, v * b * k, z)));
    const tras = anel('tras', 1, -4), frente = anel('frente', 0.72, e), p = M.anel('meio', [em(0, 0, e + 3)]);
    M.face(...[...tras].reverse()); M.faixa(tras, frente); M.fecha(frente, p[0]);
    malhas.push(M.pronta());
  }
  return malhas;
}

const m = (mm) => mm / 1000;

/* Família de partes: o nome da parte começa pelo da família; com grupos, cada grupo de faces tem o material dele. */
const FAMILIA = [
  ['coracao', { estofadoFrente: 'rotulo-rosa', moldura: 'branco', estofadoTras: 'rotulo-rosa' }, 'encosto em coração: moldura de perfil arredondado com estofado abaulado na frente e atrás, inclinado e curvo em planta, com as madeiras de trás na mesma malha'],
  ['assento', { assento: 'branco', babado: 'branco', almofada: 'rotulo-rosa' }, 'almofada redonda abaulada, com saia de ondas suaves e fundo'],
  ['pe', 'branco', 'pé da frente redondo, que afina para baixo, levemente aberto'],
  ['laco', 'rotulo-vermelho', 'laço de duas asas estofadas e nó'],
  ['fita', 'rotulo-vermelho', 'ponta de fita caída do nó'],
];
const familia = (nome) => FAMILIA.find(([f]) => nome.startsWith(f));

/** Os PASSOS: uma malha por passo, com a sombra lisa, a parte e o material de cada grupo de faces. */
export function gerarPassos(T) {
  return derivar(T).flatMap((M, i) => {
    const id = i + 1, sel = { origem: { op: 'subdivisao', id } }, material = familia(M.nome)[1];
    return [
      ['subdivisao', { origemId: id, vertices: Object.keys(M.pontos), faces: M.faces, niveis: 0, liso: M.liso, ...(M.vincos.length ? { vincos: M.vincos } : {}), ...(M.grupos ? { grupos: M.grupos } : {}) }],
      ['parte', { nome: M.nome, sel }],
      ...(M.grupos ? M.grupos.map((g) => ['material', { sel: { origem: { op: 'subdivisao', id, parte: g.nome } }, usa: material[g.nome] }]) : [['material', { sel, usa: material }]]),
    ];
  });
}

const topoDe = (T) => Object.fromEntries(derivar(T).flatMap((M) => Object.entries(M.pontos).map(([k, p]) => [k, p.map(m)])));

/* Encaixes de propósito: a ponta de uma parte fica escondida dentro da outra, e nenhuma face visível fica rente a outra. */
const encaixe = (par, mm, motivo) => ({ par, motivo, penetracaoMaxima: m(mm) });
const CONTATOS = [
  ...['peFrenteE', 'peFrenteD'].map((p) => encaixe([p, 'assento'], 30, 'o topo do pé entra no fundo do assento, escondido pelo babado')),
  ...['E', 'D'].flatMap((l) => [
    encaixe([`laco${l}`, 'lacoNo'], 14, 'a asa do laço sai de dentro do nó'),
    encaixe([`fita${l}`, 'lacoNo'], 14, 'a ponta de fita sai de dentro do nó'),
    encaixe([`fita${l}`, `laco${l}`], 14, 'a fita e a asa se cruzam escondidas no nó'),
  ]),
  encaixe(['coracao', 'assento'], 30, 'as madeiras de trás abraçam a beira do assento'),
  encaixe(['lacoNo', 'coracao'], 14, 'o nó do laço assenta na frente da ponta do coração'),
];

const receita = {
  meta: { nome: 'jp-cadeira-maid', desc: 'cadeira branca de café com encosto estofado em coração, almofada redonda com babado, pés redondos e laço' },
  PARAMS: TABELA,
  MATERIAIS: {
    branco: { tipo: 'liso', cor: '#F2EFE6' },
    'rotulo-vermelho': { tipo: 'liso', cor: '#D2685A' },
    'rotulo-rosa': { tipo: 'liso', cor: '#E8A9AE' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z', ...topoDe(TABELA) },
  PLANO: {
    categoria: 'moveis',
    objeto: 'cadeira branca de café com encosto estofado em coração, almofada redonda com babado, pés redondos e laço',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura do coração', milimetros: TABELA.coracao.largura },
    partes: derivar(TABELA).map(({ nome }) => ({ nome, forma: familia(nome)[2], tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['coração com quina na silhueta fora da fenda e da ponta', 'babado em zigue-zague', 'parte flutuando ou ponta de madeira à mostra', 'camadas visíveis a menos de 4 mm uma da outra', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
