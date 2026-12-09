/* abertura-por-contorno.js (operação) — `aberturaPorContorno`: um vão na chapa pela curva que a receita desenha numa vista, sem
   depender das linhas da gaiola. Plano `docs/modelar/planos/encerrados/2026-11-05-abertura-de-contorno-livre.md`; as medidas da técnica estão
   em `docs/modelar/banco-de-provas/abertura-de-contorno-2026-11-05/README.md`.

   O CONTORNO é o de `curva2d.js` (`{ inicio, trechos }`, com reto, arco, arcoTangente, concordancia e spline), desenhado num plano
   perpendicular ao eixo da `vista` e projetado ao longo dele: na vista 'y' o ponto [u, v] é [x, z], na 'x' é [z, y] e na 'z' é
   [x, y]. O canto vivo é o encontro de dois trechos sem concordância; o arredondado, a concordância de raio declarado no ponto.

   O CORTE é o `subtrair` do núcleo (a booleana da Manifold, em `booleanas.js`), depois da subdivisão: o contorno vira um prisma
   ao longo do eixo da vista, mais longo que a chapa nos dois sentidos, e a booleana o tira da seleção `chapa`, que precisa ser um
   sólido fechado. A lei de identidade é a da booleana: face que o corte não toca fica com id e cantos, face cortada fica com o id no
   maior pedaço, e a parede do vão (o que sobra das laterais do prisma dentro da chapa) ganha id novo no bloco do passo, depois dos
   pedaços. O prisma não fica na peça, e nenhuma face dele entra em `consumidas`.

   A VIZINHANÇA. A booleana solda, confere e remonta toda face que recebe, e a chapa de um corpo tem centenas de milhares delas para um
   vão que ocupa um canto (no furgão, 41 dos 99 s de uma execução eram a booleana da chapa inteira em sete vãos). O `subtrair` recebe
   só o trecho da chapa em volta do vão (`vizinhancaDoVao`): as faces cuja caixa toca a do prisma e as que dividem um vértice com elas,
   de modo que as faces da borda do trecho não tocam o prisma e saem da booleana como entraram. O trecho de uma chapa com espessura
   tem uma volta de borda na pele de fora e outra na de dentro, e a banda (`bandaDaVizinhanca`, um zíper entre as duas voltas) o fecha
   num sólido que a Manifold aceita; dois tetraedros pequenos, nos cantos da caixa da chapa (`andaimeDaCaixa`), fazem a booleana e a
   Manifold medirem seus limiares na caixa da chapa inteira, como antes do recorte (sem eles a grade do furgão saía 5 mm diferente).
   A banda e o andaime saem da peça depois do corte, e o registro guarda a chapa inteira: as faces que a booleana não viu ficam como
   estavam. O trecho que alcança a parede de outro vão, ou a lateral da chapa, onde as peles se juntam e a borda tem uma volta só,
   perde as faces de parede (`soltarParedes`: a face sem pele do outro lado, a até duas espessuras na direção contrária à normal) e a
   banda refaz a parede entre as voltas que sobram. A borda tem número par de voltas, duas por anel de pele (o vão vizinho que o trecho
   envolve deixa quatro): a banda casa cada volta com a mais próxima, a da outra pele, e mede cada par pela aresta e pela espessura
   dele. O trecho que ainda não fecha (a parede toca o prisma, ou tiradas as faces de parede a borda toca a si mesma) engole o tubo de
   parede inteiro do vão vizinho (`absorverTubos`: as faces de parede ligadas às que ele já tem, as de pele que dividem vértice com
   elas, e a face que ficou de fora no meio do trecho, o poço), de modo que a borda corre só pelas peles. O trecho que ainda não fecha
   por uma banda de voltas em pares, o que passa de metade da chapa e a banda torcida (a diagonal dela passa de uma vez e
   meia a hipotenusa da maior aresta da borda com a espessura, e não do porte da borda, que a malha grossa estoura sem que as voltas
   deixem de se corresponder) não recortam, e a booleana vê a chapa inteira, como antes; `vizinhanca` no registro diz qual
   foi e por quê (a chapa de menos de FACES_MINIMAS_PARA_RECORTAR faces também não recorta). O vértice novo da booleana recebe o id na ordem da saída da Manifold, que muda com a malha que ela recebe, e a
   limpeza desempata fusões por id: a malha de um vão recortado pode diferir, por uma fusão a mais ou a menos, da do vão que a
   booleana vê a chapa inteira, na mesma forma até a fusão (a diferença medida no furgão está no plano da vizinhança).

   A LIMPEZA DA COSTURA. A costura passa a décimos de milímetro, ou menos, de vértices e arestas da malha fina, e deixa lasca e
   triângulo sem área junto da borda (medido na fatia 1 em todas as dez posições do contorno). Depois do corte, em três passos:
     - `limparCostura` funde num ponto só a aresta que toca a costura e mede menos que `FRACAO_DA_FUSAO` da maior aresta das faces
       em volta, o canto da costura quase reto, a aresta mais curta da face sem área e, na face de pele fina presa à costura (a
       orelha de dois pontos de cruzamento e um ponto do desenho sobre um arco), a aresta mais curta que corre na costura, de modo
       que o ponto de cruzamento anda sobre o contorno até o vizinho. O vértice que fica é o do contorno desenhado
       (um ponto do polígono), depois o da costura, depois o da malha, de modo que a borda continua sobre o contorno e a malha fina
       em volta só se move pela aresta curta. A fusão só acontece quando não muda a topologia em volta (a aresta tem duas
       faces, os vizinhos comuns são os das faces triangulares que somem) e não vira face nenhuma;
     - `fundirLascas` junta à vizinha a face de pele que ainda sai fina (a ponta de um leque que a booleana abre de um vértice da
       malha para os pontos de um arco), quando o resultado sai convexo e sem canto quase reto;
     - `tirarValenciaDois` tira o vértice que ficou no meio da aresta entre duas faces só.
   A face que some era um pedaço sem área e, se era face de antes do passo, entra em `consumidas`. A lente passa pelos mesmos três.

   O PISO DE SEGMENTOS. O bico se mede contra o desenho, pela tangente dos trechos que o formam: a discretização troca o arco pela
   corda e o bico abre ou fecha meio segmento. A operação compara o ângulo de cada canto vivo do polígono com o de uma referência
   fina (`SEGMENTOS_DA_REFERENCIA` e o dobro dele por quarto de volta e por vão de spline, extrapolados ao limite, porque o erro da
   corda cai com o inverso dos segmentos) e recusa o contorno cujo erro passa de
   `ERRO_MAXIMO_DO_BICO`, o gate de forma do plano, dizendo qual o menor `segmentosArco` (ou `segmentosSpline`) que o mantém abaixo.

   AS RECUSAS, antes de mexer na malha: contorno que não fecha (o fecho implícito de `curva2d` vira um reto que ninguém desenhou),
   que se cruza, que sai da chapa (um ponto fora da projeção dela, ou um lado que cruza a borda dela vista do eixo), que atravessa a
   chapa mais de uma vez (a chapa dobrada sobre si na vista), com segmentos abaixo do piso e com o recuo da lente que o vão não
   comporta (um lado some ou o contorno recuado se cruza).

   A CAMADA (`sentido: '+'` ou `'-'`). Num corpo fechado, como uma carroceria inteira, a reta do eixo atravessa a chapa mais de uma
   vez (a frente e a traseira, vistas pela frente), e sem `sentido` a operação recusa, porque o prisma abriria as duas. Com `sentido`
   ela corta só a camada vista desse lado do eixo ('+' é quem olha de +eixo para -eixo): mede, nos pontos do contorno, nos meios dos
   lados e numa grade de pontos de dentro dele, a profundidade da face de dentro da primeira camada e a da face de fora da camada
   seguinte, e o prisma vai de fora da chapa até o meio do vão entre as duas. A recusa de ponto fora da chapa e a de lado que cruza a
   borda dela valem só para a primeira camada, e a espessura da lente se mede nela. Recusa quando as duas camadas se sobrepõem em
   profundidade, sem plano que passe entre elas em todos os pontos. Pedaço de chapa que fique entre os pontos medidos e mais perto que
   esse plano seria cortado também; a grade de dentro existe para isso, e o contorno que cobre uma região muito acidentada pede
   conferência na bancada.

   A LENTE (`lente: true`). O pedaço retirado sai como sólido próprio, a interseção da chapa com o prisma do contorno recuado
   `recuoDaLente` para dentro do vão (cada lado levado para dentro, cada canto na esquadria: `recuarPoligono`), calculada pela
   Manifold aqui (todas as faces são novas, no bloco do passo, depois da parede) e limpa pela mesma fusão. A pele dela fica sobre a
   da chapa e a volta dela fica além da perna da aba que o friso dobra para dentro do vão; o recuo padrão é RECUO_PADRAO_DA_LENTE
   vezes a espessura da chapa medida pela reta do eixo antes do corte (`espessuraVistaDoEixo`), e o recuo 0 dá a lente do tamanho
   do vão. As faces de pele herdam o liso da chapa; nenhuma herda parte, cor nem material.

   ORIGEM PUBLICADA `{ op: 'aberturaPorContorno', id }`: as faces da chapa cortada, com a parede do vão. `parte: 'parede'` é só a
   parede, `parte: 'lente'` só a lente. O registro guarda também as duas bordas do vão (`borda.fora`, a da face de fora da chapa,
   e `borda.dentro`), como voltas de ids de vértice na ordem do contorno, e a espessura medida nelas; o `friso` lê a borda de fora
   por `superficie: { op: 'aberturaPorContorno', id }` (`bordaDaAbertura`). */
import { somarFacesTocadas } from '../somas-do-rastreio.js';
import { contornoPorTrechos, ErroDeCurva } from '../curva2d.js';
import { diagnosticarContorno } from '../contorno.js';
import { ErroDePerfil, triangularPerfil } from '../perfil2d.js';
import { convexo, fundir, melhorInicio, pedacosConvexos } from '../pedacos-convexos.js';
import { LIMITE_DE_FACE_FINA } from '../topologia.js';
import { comOsPedacosDaDivisao, faceDeAntesDaDivisao } from '../pedacos-da-divisao.js';

/** As vistas: o eixo ao longo do qual o contorno é projetado e os eixos de u e v no plano do desenho. */
export const VISTAS = Object.freeze({ x: Object.freeze({ eixo: 0, u: 2, v: 1 }), y: Object.freeze({ eixo: 1, u: 0, v: 2 }), z: Object.freeze({ eixo: 2, u: 0, v: 1 }) });

/** quadroDaVista(vista) -> { nome, eixo, u, v, local(p), mundo(p) } | null. Nos três eixos, os índices de VISTAS sobre as coordenadas
 *  como estão (local e mundo são a identidade, e a malha sai a mesma de antes). Num vetor [dx, dy, dz], a vista olha ao longo dele: o
 *  desenho fica no plano perpendicular, com u horizontal (perpendicular a y e ao vetor; no vetor vertical, x) e v = d × u, e `local`
 *  leva um ponto a [u, v, w], com w ao longo do vetor; `mundo` faz o inverso. O quadro é ortonormal e direito. */
export function quadroDaVista(vista) {
  if (typeof vista === 'string') {
    if (!Object.hasOwn(VISTAS, vista)) return null;
    const { eixo, u, v } = VISTAS[vista];
    return { nome: `do eixo ${vista}`, eixo, u, v, identidade: true, alinhada: true, local: (p) => p, mundo: (p) => p };
  }
  if (!Array.isArray(vista) || vista.length !== 3 || !vista.every(Number.isFinite)) return null;
  const l = Math.hypot(...vista);
  if (!(l > 0)) return null;
  const d = vista.map((c) => c / l);
  let u = cruz([0, 1, 0], d);
  if (tamanho(u) < 1e-9) u = [1, 0, 0];
  u = u.map((c) => c / tamanho(u));
  const v = cruz(d, u);
  return {
    nome: `da direção [${vista.map((c) => fmt(c)).join(', ')}]`, eixo: 2, u: 0, v: 1, alinhada: d.filter((c) => Math.abs(c) > 1e-12).length === 1, eixos: [u, v, d],
    local: (p) => [ponto(p, u), ponto(p, v), ponto(p, d)],
    mundo: (q) => [0, 1, 2].map((c) => q[0] * u[c] + q[1] * v[c] + q[2] * d[c]),
  };
}
/* um mapa de vértices visto no quadro, com o ponto local guardado na primeira leitura */
const noQuadro = (V, q) => { if (q.identidade) return V; const memo = new Map(); return { get: (v) => { if (!memo.has(v)) { const p = V.get(v); memo.set(v, p && q.local(p)); } return memo.get(v); } }; };
/** O erro máximo do ângulo de um bico vivo, em graus: o gate 2 do plano. */
export const ERRO_MAXIMO_DO_BICO = 2;
/** A aresta da costura mais curta que esta fração da maior aresta das faces em volta é fundida num ponto só. A lasca que
 *  `topologia.js` reprova tem área / maior aresta² abaixo de 0,003, e o triângulo de base b e lados L chega lá com b < 0,006 L. */
export const FRACAO_DA_FUSAO = 0.01;
/** Segmentos por quarto de volta e por vão de spline da referência contra a qual o bico se mede: a corda dela erra 0,02 grau, e
 *  a extrapolação com o dobro tira esse erro. */
export const SEGMENTOS_DA_REFERENCIA = 2048;
const SEGMENTOS_MAXIMOS = 4096;
/** Giro, em graus, a partir do qual um ponto da referência fina é canto vivo. */
const GIRO_DO_CANTO_VIVO = 0.5;
const SEGMENTOS_ARCO_PADRAO = 4;
/** O recuo padrão da lente, em espessuras da chapa: a aba do friso dobra para dentro do vão e a face de fora da perna dela fica a
 *  raio + espessura da borda; com o raio da dobra até uma espessura, a lente recuada 2,5 espessuras fica ao menos meia espessura
 *  além dela. Na peça de teste (2 mm, aba de raio 1 mm) a lente fica a 1,685 mm da aba, e com 3 mm de recuo ainda a cruza no bico. */
export const RECUO_PADRAO_DA_LENTE = 2.5;
/** Distância, em metro, até a qual um vértice da costura é o ponto do polígono desenhado (a Manifold devolve Float32). */
const NO_POLIGONO = 2e-6;
/** Piso, em metro, da distância da borda do vão declarado ao plano x = 0 para a simetria espelhá-lo; a folga é a maior entre ele e a
 *  espessura da chapa. Na cúpula da prova (2 mm, 2026-11-16) a limpeza da costura fundia os dois vãos a 0,2 mm do plano. */
export const FOLGA_DO_PLANO = 1e-3;

/** espelhoDoContorno(vista, quadro, poligono, sentido, num) -> { quadro, poligono, sentido, vista }
 *  O mesmo vão espelhado no plano x = 0, como o passo o corta: nas vistas 'y' e 'z' o u do desenho é x e troca de sinal; na 'x' o
 *  desenho é o mesmo e o sentido se inverte, porque o eixo da vista é o que o espelho troca; na vista por vetor, o vetor com dx
 *  trocado de sinal e cada ponto levado ao quadro dele pelo espelho do ponto no espaço. */
export function espelhoDoContorno(vista, quadro, poligono, sentido, num = (x) => x) {
  if (vista === 'x') return { quadro, poligono: poligono.map((p) => [...p]), sentido: sentido === '+' ? '-' : '+', vista };
  if (typeof vista === 'string') return { quadro, poligono: poligono.map(([u, v]) => [-u, v]), sentido, vista };
  const d = vista.map(num); const dm = [-d[0], d[1], d[2]];
  const qm = quadroDaVista(dm);
  const poligonoM = poligono.map(([u, v]) => { const p = quadro.mundo([u, v, 0]); const l = qm.local([-p[0], p[1], p[2]]); return [l[0], l[1]]; });
  return { quadro: qm, poligono: poligonoM, sentido, vista: dm };
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const soma = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const ponto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const tamanho = (a) => Math.hypot(a[0], a[1], a[2]);
const mm = (x) => Number((x * 1000).toFixed(3));
const graus = (r) => (r * 180) / Math.PI;
const fmt = (x) => String(Number(x.toPrecision(4)));
const texto2 = (p) => `[${mm(p[0])}, ${mm(p[1])}] mm`;

function newell(pts) {
  const n = [0, 0, 0];
  for (let k = 0; k < pts.length; k++) {
    const a = pts[k], b = pts[(k + 1) % pts.length];
    n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]);
  }
  return n;
}
const areaDoPoligono2 = (p) => { let s = 0; for (let k = 0; k < p.length; k++) { const a = p[k], b = p[(k + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
const anguloEntre2 = (u, v) => graus(Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v))))));

/* ---- o desenho: o fecho, o polígono e o piso de segmentos do bico ---- */

/** O ponto em que o último trecho termina, para a recusa do contorno que não fecha (os números já passaram por `contornoPorTrechos`). */
function fimDoContorno(contorno, num) {
  const pt = (p) => [num(p[0]), num(p[1])];
  let atual = pt(contorno.inicio);
  for (const t of contorno.trechos) {
    const [tipo] = Object.keys(t); const corpo = t[tipo];
    if (tipo === 'reto' || tipo === 'arcoTangente') atual = pt(corpo);
    else if (tipo === 'arco') {
      if (corpo.ate != null) atual = pt(corpo.ate);
      else {
        const c = pt(corpo.centro); const a = (num(corpo.angulo) * Math.PI) / 180;
        const d = [atual[0] - c[0], atual[1] - c[1]];
        atual = [c[0] + d[0] * Math.cos(a) - d[1] * Math.sin(a), c[1] + d[0] * Math.sin(a) + d[1] * Math.cos(a)];
      }
    } else if (tipo === 'spline') { const lista = Array.isArray(corpo) ? corpo : corpo.pontos; atual = pt(lista[lista.length - 1]); }
  }
  return atual;
}

/** Os cantos vivos de um polígono de referência fina: índice, ponto e abertura em graus (o ângulo entre os dois lados). */
function cantosVivos(poligono) {
  const n = poligono.length; const cantos = [];
  for (let k = 0; k < n; k++) {
    const p = poligono[k], a = poligono[(k - 1 + n) % n], b = poligono[(k + 1) % n];
    const ida = [p[0] - a[0], p[1] - a[1]], volta = [b[0] - p[0], b[1] - p[1]];
    if (anguloEntre2(ida, volta) > GIRO_DO_CANTO_VIVO) cantos.push({ p, abertura: anguloEntre2([a[0] - p[0], a[1] - p[1]], [b[0] - p[0], b[1] - p[1]]) });
  }
  return cantos;
}

/** Os cantos vivos do desenho, com a abertura extrapolada de duas referências finas (n e 2n): a(∞) ≈ 2 a(2n) − a(n). */
function cantosDoDesenho(contorno, num) {
  const fino = (n) => cantosVivos(contornoPorTrechos(contorno, { num, segmentosArco: n, segmentosSpline: n }));
  const um = fino(SEGMENTOS_DA_REFERENCIA); const dois = fino(2 * SEGMENTOS_DA_REFERENCIA);
  return dois.map((c) => {
    const par = um.find((q) => Math.hypot(q.p[0] - c.p[0], q.p[1] - c.p[1]) <= 1e-8);
    return par ? { p: c.p, abertura: 2 * c.abertura - par.abertura } : c;
  });
}

/** errosDosBicos(contorno, { num, segmentosArco, segmentosSpline }, referencia) -> [{ p, desenhado, discretizado, erro }]
 *  O ângulo de cada canto vivo do polígono que a discretização dá, contra o da referência fina (o desenho). */
export function errosDosBicos(contorno, { num = (x) => x, segmentosArco = SEGMENTOS_ARCO_PADRAO, segmentosSpline } = {}, referencia = null) {
  const ref = referencia ?? cantosDoDesenho(contorno, num);
  const poligono = contornoPorTrechos(contorno, { num, segmentosArco, segmentosSpline });
  const n = poligono.length;
  return ref.map((c) => {
    const k = poligono.findIndex((q) => Math.hypot(q[0] - c.p[0], q[1] - c.p[1]) <= 1e-8);
    if (k < 0) return { p: c.p, desenhado: c.abertura, discretizado: null, erro: 0 };
    const p = poligono[k], a = poligono[(k - 1 + n) % n], b = poligono[(k + 1) % n];
    const discretizado = anguloEntre2([a[0] - p[0], a[1] - p[1]], [b[0] - p[0], b[1] - p[1]]);
    return { p: c.p, desenhado: c.abertura, discretizado, erro: Math.abs(discretizado - c.abertura) };
  });
}

/** pisoDeSegmentos(contorno, opcoes) -> { arco, spline }: o menor segmentosArco (com o segmentosSpline dado) e o menor
 *  segmentosSpline (com o segmentosArco dado) que deixam todo bico vivo abaixo de ERRO_MAXIMO_DO_BICO; null quando nem com
 *  SEGMENTOS_MAXIMOS o campo sozinho chega lá. */
export function pisoDeSegmentos(contorno, { num = (x) => x, segmentosArco = SEGMENTOS_ARCO_PADRAO, segmentosSpline } = {}) {
  const ref = cantosDoDesenho(contorno, num);
  const passa = (nA, nS) => errosDosBicos(contorno, { num, segmentosArco: nA, segmentosSpline: nS }, ref).every((e) => e.erro < ERRO_MAXIMO_DO_BICO);
  const menor = (teste) => {
    if (!teste(SEGMENTOS_MAXIMOS)) return null;
    let lo = 1, hi = SEGMENTOS_MAXIMOS;
    while (lo < hi) { const m = (lo + hi) >> 1; if (teste(m)) hi = m; else lo = m + 1; }
    return lo;
  };
  return { arco: menor((n) => passa(n, segmentosSpline)), spline: menor((n) => passa(segmentosArco, n)) };
}

/** A distância do ponto ao triângulo, em 3D. */
function distanciaAoTriangulo(p, a, b, c) {
  const ab = sub(b, a), ac = sub(c, a), ap = sub(p, a);
  const no = (q) => tamanho(sub(p, q));
  const naReta = (u, v) => { const uv = sub(v, u); const l2 = ponto(uv, uv); const t = l2 > 0 ? Math.max(0, Math.min(1, ponto(sub(p, u), uv) / l2)) : 0; return no(soma(u, [uv[0] * t, uv[1] * t, uv[2] * t])); };
  const n = cruz(ab, ac); const l = tamanho(n);
  if (!(l > 0)) return Math.min(naReta(a, b), naReta(b, c), naReta(c, a));
  const N = n.map((x) => x / l); const h = ponto(ap, N);
  const q = sub(p, N.map((x) => x * h));
  const dentro = [[a, b], [b, c], [c, a]].every(([u, v]) => ponto(cruz(sub(v, u), sub(q, u)), N) >= 0);
  if (dentro) return Math.abs(h);
  return Math.min(naReta(a, b), naReta(b, c), naReta(c, a));
}

/* ---- a projeção: a chapa vista do eixo ---- */

/** A chapa vista do eixo da vista: quantas vezes a reta do eixo por cada ponto do contorno atravessa a casca, e se algum lado do
 *  contorno cruza a borda dela (a aresta entre uma face virada para o eixo e outra que não está). Devolve a recusa, ou o plano do
 *  corte da camada, quem está nela e `prevista`: onde a reta de cada ponto do contorno (e do meio de cada lado) cruza a camada que o
 *  vão corta, [u, v, profundidade] no quadro, a borda antes do corte. */
function conferirProjecao(Vmundo, faces, poligono, q, sentido = null) {
  const V = noQuadro(Vmundo, q);
  const { eixo, u: iu, v: iv } = q; const vista = q.nome;
  const proj = (p) => [p[iu], p[iv]];
  const lado = new Map(); const tris = [];
  for (const [fid, vs] of faces) {
    const pts = vs.map((v) => V.get(v));
    const n = newell(pts); const l = tamanho(n);
    const s = l > 0 && Math.abs(n[eixo] / l) > 0.1 ? Math.sign(n[eixo]) : 0;
    lado.set(fid, s);
    if (!s) continue;
    const q = pts.map(proj);
    for (let k = 1; k + 1 < q.length; k++) {
      const t = [q[0], q[k], q[k + 1]]; const w = [pts[0][eixo], pts[k][eixo], pts[k + 1][eixo]];
      const caixa = [Math.min(t[0][0], t[1][0], t[2][0]), Math.min(t[0][1], t[1][1], t[2][1]), Math.max(t[0][0], t[1][0], t[2][0]), Math.max(t[0][1], t[1][1], t[2][1])];
      tris.push({ fid, t, w, caixa });
    }
  }
  /* só os triângulos cuja caixa toca a do contorno podem estar sob um ponto medido (todos ficam dentro dela): num corpo fechado
     de centenas de milhares de faces, medir cada ponto contra a casca inteira custava mais que o corte */
  const caixaDoContorno = [Math.min(...poligono.map((p) => p[0])), Math.min(...poligono.map((p) => p[1])), Math.max(...poligono.map((p) => p[0])), Math.max(...poligono.map((p) => p[1]))];
  const perto = tris.filter(({ caixa }) => !(caixa[2] < caixaDoContorno[0] || caixa[0] > caixaDoContorno[2] || caixa[3] < caixaDoContorno[1] || caixa[1] > caixaDoContorno[3]));
  const camadas = (p) => {
    const profundidades = [];
    for (const { fid, t, w, caixa } of perto) {
      if (p[0] < caixa[0] || p[0] > caixa[2] || p[1] < caixa[1] || p[1] > caixa[3]) continue;
      const d = (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1]);
      if (d === 0) continue;
      const s = ((p[0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (p[1] - t[0][1])) / d;
      const r = ((t[1][0] - t[0][0]) * (p[1] - t[0][1]) - (p[0] - t[0][0]) * (t[1][1] - t[0][1])) / d;
      if (s < -1e-12 || r < -1e-12 || s + r > 1 + 1e-12) continue;
      profundidades.push({ fid, w: w[0] + s * (w[1] - w[0]) + r * (w[2] - w[0]) });
    }
    profundidades.sort((a, b) => a.w - b.w);
    const distintas = [];
    for (const x of profundidades) if (!distintas.length || x.w - distintas[distintas.length - 1] > 1e-7) distintas.push(x.w);
    return distintas;
  };
  const n = poligono.length;
  const doContorno = [];
  for (let k = 0; k < n; k++) doContorno.push(poligono[k], [(poligono[k][0] + poligono[(k + 1) % n][0]) / 2, (poligono[k][1] + poligono[(k + 1) % n][1]) / 2]);
  /* ATÉ ONDE O PONTO PODE IR: do ponto medido que a chapa cobre e fica mais perto do que falhou, anda em linha reta até ele e acha, por bissecção,
     onde a chapa vista do eixo deixa de cobrir; a frase diz esse limite e quantos milímetros o ponto passa dele. Sem ponto coberto, diz isso. */
  let cobertos = null;
  const limiteDe = (p) => {
    cobertos ??= [...doContorno, ...pontosDeDentro(poligono)].filter((q) => camadas(q).length > 0);
    if (!cobertos.length) return 'nenhum ponto medido do contorno cai sobre a chapa nesta vista; o contorno inteiro está fora dela';
    const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const dentro = cobertos.reduce((m, q) => (dist(q, p) < dist(m, p) ? q : m));
    let bom = dentro; let mau = p;
    for (let k = 0; k < 40; k += 1) { const meio = [(bom[0] + mau[0]) / 2, (bom[1] + mau[1]) / 2]; if (camadas(meio).length > 0) bom = meio; else mau = meio; }
    if (dist(bom, dentro) < 1e-6) return `o ponto coberto mais próximo, ${texto2(dentro)}, já está sobre a borda da chapa, e o ponto fica a ${mm(dist(dentro, p))} mm dela`;
    return `na reta de ${texto2(dentro)} até ele, a chapa cobre até ${texto2(bom)}; o ponto passa ${mm(dist(bom, p))} mm desse limite`;
  };
  let corte = null;
  const prevista = [];
  if (!sentido) {
    for (const p of doContorno) {
      const ws = camadas(p); const c = ws.length;
      for (const w of ws) prevista.push([p[0], p[1], w]);
      if (c === 0) return { recusa: `o ponto ${texto2(p)} do contorno fica fora da chapa vista ${vista}: o vão precisa caber inteiro dentro dela (${limiteDe(p)}); traga o contorno para dentro ou troque a vista` };
      if (c > 2) return { recusa: `no ponto ${texto2(p)} do contorno a reta ${vista} atravessa a chapa ${Math.floor(c / 2)} vezes: a chapa se dobra sobre si nesta vista e o corte abriria mais de uma camada; desenhe o contorno numa vista em que a chapa passa uma vez só, ou declare sentido ('+' ou '-') para cortar só a camada vista desse lado do eixo` };
    }
  } else {
    /* a primeira camada vista do lado `sentido`: a face de dentro dela e a de fora da seguinte, em cada ponto medido */
    const sinal = sentido === '+' ? 1 : -1;
    let dentroMaisFundo = Infinity; let seguinteMaisPerto = -Infinity; let ondeDentro = null; let ondeSeguinte = null;
    const medidos = [...doContorno, ...pontosDeDentro(poligono)];
    for (const p of medidos) {
      const ds = camadas(p).map((w) => sinal * w).sort((a, b) => b - a); // do mais perto de quem olha ao mais longe
      if (ds.length === 0) {
        if (medidos.indexOf(p) < doContorno.length) return { recusa: `o ponto ${texto2(p)} do contorno fica fora da chapa vista ${vista}: o vão precisa caber inteiro dentro dela (${limiteDe(p)}); traga o contorno para dentro ou troque a vista` };
        continue;
      }
      const dentro = ds[Math.min(1, ds.length - 1)];
      if (medidos.indexOf(p) < doContorno.length) for (const d of [ds[0], dentro]) prevista.push([p[0], p[1], sinal * d]);
      if (dentro < dentroMaisFundo) { dentroMaisFundo = dentro; ondeDentro = p; }
      if (ds.length > 2 && ds[2] > seguinteMaisPerto) { seguinteMaisPerto = ds[2]; ondeSeguinte = p; }
    }
    if (ondeSeguinte) {
      if (seguinteMaisPerto >= dentroMaisFundo - 1e-6) {
        return { recusa: `com sentido '${sentido}' a primeira camada da chapa e a seguinte se sobrepõem em profundidade: a face de dentro da primeira chega a ${mm(sinal * dentroMaisFundo)} mm na vista ${vista} no ponto ${texto2(ondeDentro)}, e a de fora da seguinte a ${mm(sinal * seguinteMaisPerto)} mm no ponto ${texto2(ondeSeguinte)}, de modo que nenhum plano passa entre elas no vão inteiro (entre os dois pontos citados a profundidade da face de fora da seguinte passa a da face de dentro da primeira em ${mm(seguinteMaisPerto - dentroMaisFundo)} mm: o contorno só cabe onde a face de fora da seguinte fica abaixo da de dentro da primeira); desenhe o contorno onde as camadas ficam separadas ou troque a vista` };
      }
      corte = sinal * (dentroMaisFundo + seguinteMaisPerto) / 2;
    }
  }
  /* a borda da chapa vista do eixo: a aresta entre faces de lados diferentes; com a camada, só as faces dela */
  const naCamada = (vs) => corte == null || vs.some((v) => (sentido === '+' ? V.get(v)[eixo] > corte : V.get(v)[eixo] < corte));
  const donos = new Map();
  for (const [fid, vs] of faces) if (naCamada(vs)) for (let k = 0; k < vs.length; k++) {
    const a = vs[k], b = vs[(k + 1) % vs.length];
    const chave = a < b ? `${a},${b}` : `${b},${a}`;
    if (!donos.has(chave)) donos.set(chave, [a, b, []]);
    donos.get(chave)[2].push(fid);
  }
  const orient = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
  for (const [a, b, fs] of donos.values()) {
    if (fs.length === 2 && lado.get(fs[0]) === lado.get(fs[1])) continue;
    const pa = proj(V.get(a)), pb = proj(V.get(b));
    for (let k = 0; k < n; k++) {
      const c = poligono[k], d = poligono[(k + 1) % n];
      if (orient(pa, pb, c) !== orient(pa, pb, d) && orient(c, d, pa) !== orient(c, d, pb)) {
        const cruz = (pb[0] - pa[0]) * (d[1] - c[1]) - (pb[1] - pa[1]) * (d[0] - c[0]);
        const tt = cruz === 0 ? 0 : ((c[0] - pa[0]) * (d[1] - c[1]) - (c[1] - pa[1]) * (d[0] - c[0])) / cruz;
        const onde = [pa[0] + tt * (pb[0] - pa[0]), pa[1] + tt * (pb[1] - pa[1])];
        return { recusa: `o lado do contorno de ${texto2(c)} a ${texto2(d)} cruza a borda da chapa vista ${vista} em ${texto2(onde)}, a borda que anda de ${texto2(pa)} a ${texto2(pb)}: o vão precisa caber inteiro dentro dela (a borda de um vão aberto antes conta: a chapa não tem material dentro dele, e dois vãos vistos do mesmo eixo precisam de folga entre os contornos); traga o contorno para dentro, afastado da borda e dos vãos vizinhos nesta vista${corte == null ? '' : `; com sentido, a camada é o que fica ${sentido === '+' ? 'acima' : 'abaixo'} do plano a ${mm(corte)} mm no eixo, e uma face da outra camada que passe desse plano fora do contorno também conta como borda: aproxime as camadas do contorno ou desenhe-o onde a outra camada não chega ao plano`}` };
      }
    }
  }
  return { recusa: null, corte, naCamada, prevista };
}

/** Uma grade de pontos de dentro do polígono, 12 por 12 na caixa dele, para a medida da camada ver o meio do vão e não só a borda. */
function pontosDeDentro(poligono, n = 12) {
  const us = poligono.map((p) => p[0]); const vs = poligono.map((p) => p[1]);
  const [u0, u1, v0, v1] = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)];
  const dentro = (p) => {
    let c = false;
    for (let k = 0, j = poligono.length - 1; k < poligono.length; j = k++) {
      const a = poligono[k], b = poligono[j];
      if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  };
  const pts = [];
  for (let i = 1; i < n; i++) for (let j = 1; j < n; j++) { const p = [u0 + ((u1 - u0) * i) / n, v0 + ((v1 - v0) * j) / n]; if (dentro(p)) pts.push(p); }
  return pts;
}

/** espessuraVistaDoEixo(V, faces, poligono, vista) -> metro | null: a espessura da chapa nos pontos do contorno, antes do corte,
 *  pela reta do eixo: a distância entre a primeira e a última vez que ela cruza a casca, vezes o cosseno da normal da face de cima
 *  com o eixo (a espessura medida pela normal, numa chapa de duas faces paralelas). A mediana dos pontos; a lente recuada usa esta
 *  medida no recuo padrão, porque é calculada antes do corte, e o registro guarda também a medida da borda, depois dele. */
export function espessuraVistaDoEixo(Vmundo, faces, poligono, vista) {
  const q = typeof vista === 'object' && vista && 'local' in vista ? vista : quadroDaVista(vista);
  const V = noQuadro(Vmundo, q);
  const { eixo, u: iu, v: iv } = q;
  const tris = [];
  for (const vs of faces.values()) {
    const pts = vs.map((v) => V.get(v));
    const n = newell(pts); const l = tamanho(n);
    if (!(l > 0) || Math.abs(n[eixo] / l) <= 0.1) continue;
    for (let k = 1; k + 1 < pts.length; k++) tris.push({ p: [pts[0], pts[k], pts[k + 1]], cos: Math.abs(n[eixo] / l) });
  }
  const [u0, v0, u1, v1] = [Math.min(...poligono.map((q) => q[0])), Math.min(...poligono.map((q) => q[1])), Math.max(...poligono.map((q) => q[0])), Math.max(...poligono.map((q) => q[1]))];
  const perto = tris.filter(({ p: [a, b, c] }) => !(Math.max(a[iu], b[iu], c[iu]) < u0 || Math.min(a[iu], b[iu], c[iu]) > u1 || Math.max(a[iv], b[iv], c[iv]) < v0 || Math.min(a[iv], b[iv], c[iv]) > v1));
  const medidas = [];
  for (const q of poligono) {
    let baixo = null, alto = null;
    for (const { p: [a, b, c], cos } of perto) {
      const d = (b[iu] - a[iu]) * (c[iv] - a[iv]) - (c[iu] - a[iu]) * (b[iv] - a[iv]);
      if (d === 0) continue;
      const s = ((q[0] - a[iu]) * (c[iv] - a[iv]) - (c[iu] - a[iu]) * (q[1] - a[iv])) / d;
      const r = ((b[iu] - a[iu]) * (q[1] - a[iv]) - (q[0] - a[iu]) * (b[iv] - a[iv])) / d;
      if (s < -1e-12 || r < -1e-12 || s + r > 1 + 1e-12) continue;
      const w = a[eixo] + s * (b[eixo] - a[eixo]) + r * (c[eixo] - a[eixo]);
      if (!baixo || w < baixo.w) baixo = { w, cos };
      if (!alto || w > alto.w) alto = { w, cos };
    }
    if (baixo && alto && alto.w > baixo.w) medidas.push((alto.w - baixo.w) * alto.cos);
  }
  medidas.sort((x, y) => x - y);
  return medidas.length ? medidas[medidas.length >> 1] : null;
}

/** recuarPoligono(poligono, d) -> { poligono, lados } | { erro }: o polígono com cada lado levado `d` para dentro e cada canto no
 *  encontro dos dois lados recuados (a esquadria: o bico vivo continua vivo, com o mesmo ângulo, e entra d / sen(meio ângulo)).
 *  O lado que o recuo encolhe a nada antes de `d` sai, e os vizinhos dele se encontram (o evento de aresta do esqueleto reto, um
 *  de cada vez, do que some primeiro): junto de um bico vivo, o segmento curto do arco que o forma some assim. `lados` diz quantos
 *  saíram. Recusa o recuo que fecha o vão, ou que deixa o polígono recuado se cruzar (o vão estreito demais para ele). */
export function recuarPoligono(poligono, d) {
  if (!(d > 0)) return { poligono: poligono.map((p) => [...p]), lados: 0 };
  const sentido = Math.sign(areaDoPoligono2(poligono));
  const n0 = poligono.length;
  /* cada lado é a reta dele, com a direção e a normal para dentro; o canto i é o encontro dos lados i − 1 e i, linear em d */
  let lados = poligono.map((q, k) => {
    const b = poligono[(k + 1) % n0]; const t = [b[0] - q[0], b[1] - q[1]]; const l = Math.hypot(t[0], t[1]);
    return { q, dir: [t[0] / l, t[1] / l], nor: [(-sentido * t[1]) / l, (sentido * t[0]) / l] };
  });
  const encontro = (A, B, s) => {
    const pa = [A.q[0] + A.nor[0] * s, A.q[1] + A.nor[1] * s], pb = [B.q[0] + B.nor[0] * s, B.q[1] + B.nor[1] * s];
    const den = A.dir[0] * B.dir[1] - A.dir[1] * B.dir[0];
    if (Math.abs(den) < 1e-12) return null;
    const t = ((pb[0] - pa[0]) * B.dir[1] - (pb[1] - pa[1]) * B.dir[0]) / den;
    return [pa[0] + A.dir[0] * t, pa[1] + A.dir[1] * t];
  };
  for (let volta = 0; volta < n0; volta++) {
    const n = lados.length;
    if (n < 3) return { erro: `o recuo de ${mm(d)} mm fecha o vão inteiro` };
    const zero = []; const um = [];
    for (let k = 0; k < n; k++) {
      const A = lados[(k - 1 + n) % n], B = lados[k];
      const c0 = encontro(A, B, 0), c1 = encontro(A, B, 1);
      if (!c0 || !c1) return { erro: `com o recuo de ${mm(d)} mm dois lados paralelos do contorno, perto de ${texto2(B.q)}, se encontram` };
      zero.push(c0); um.push(c1);
    }
    /* o lado k vai do canto k ao canto k + 1, com o comprimento ao longo da direção dele linear em d */
    let sai = -1, primeiro = Infinity;
    for (let k = 0; k < n; k++) {
      const j = (k + 1) % n; const { dir } = lados[k];
      const comprimento = (zero[j][0] - zero[k][0]) * dir[0] + (zero[j][1] - zero[k][1]) * dir[1];
      const taxa = (um[j][0] - zero[j][0] - um[k][0] + zero[k][0]) * dir[0] + (um[j][1] - zero[j][1] - um[k][1] + zero[k][1]) * dir[1];
      if (!(taxa < 0)) continue;
      const quando = -comprimento / taxa;
      if (quando < d && quando < primeiro) { primeiro = quando; sai = k; }
    }
    if (sai < 0) {
      const novo = zero.map((c, k) => [c[0] + (um[k][0] - c[0]) * d, c[1] + (um[k][1] - c[1]) * d]);
      const diagnostico = diagnosticarContorno(novo);
      if (diagnostico || Math.sign(areaDoPoligono2(novo)) !== sentido) return { erro: `com o recuo de ${mm(d)} mm o contorno recuado se cruza${diagnostico ? ` (${diagnostico.mensagem.replace(/\[(-?[\d.e-]+), (-?[\d.e-]+)\]/g, (_, u, v) => texto2([Number(u), Number(v)]))})` : ''}: o vão é estreito demais para ele` };
      return { poligono: novo, lados: n0 - n };
    }
    lados = lados.filter((_, k) => k !== sai);
  }
  return { erro: `o recuo de ${mm(d)} mm fecha o vão inteiro` };
}

/* ---- o prisma ---- */

/** O prisma do contorno ao longo do eixo, de `de` a `ate`: { pontos, faces }, fechado e com as faces para fora. */
function prismaDoContorno(poligono, q, de, ate) {
  const { eixo, u: iu, v: iv } = q;
  const ccw = areaDoPoligono2(poligono) > 0 ? poligono : [...poligono].reverse();
  const N = ccw.length;
  const em3d = (s, w) => { const p = [0, 0, 0]; p[iu] = s[0]; p[iv] = s[1]; p[eixo] = w; return q.mundo(p); };
  const pontos = [...ccw.map((q) => em3d(q, de)), ...ccw.map((q) => em3d(q, ate))];
  const faces = [];
  for (let g = 0; g < N; g++) faces.push([g, (g + 1) % N, N + ((g + 1) % N), N + g]);
  const tampa = triangularPerfil({ componentes: [{ externo: ccw, furos: [] }] });
  for (const [a, b, c] of tampa.triangulos) { faces.push([a, c, b]); faces.push([N + a, N + b, N + c]); }
  /* o sentido certo em (u, v, eixo) pode ser o errado em (x, y, z): o volume com sinal decide */
  let volume = 0;
  for (const f of faces) for (let k = 1; k + 1 < f.length; k++) volume += ponto(pontos[f[0]], cruz(pontos[f[k]], pontos[f[k + 1]]));
  if (volume < 0) for (const f of faces) f.reverse();
  return { pontos, faces };
}

/** Os prismas dos vãos de um passo num sólido só, de componentes separados, para a mesma booleana; o de um vão sai como entrou. */
function juntarSolidos(solidos) {
  if (solidos.length === 1) return solidos[0];
  const pontos = []; const faces = [];
  for (const s of solidos) { const base = pontos.length; pontos.push(...s.pontos); faces.push(...s.faces.map((f) => f.map((k) => base + k))); }
  return { pontos, faces };
}

/* ---- a limpeza da costura ---- */

/** limparCostura({ pos, faces, costura, fixos, fracao }) -> { faces, fundidos, removidas }
 *  `faces` é um Map id -> lista de vértices (a casca inteira em volta da costura), `costura` o conjunto dos vértices da costura e
 *  `fixos` os da costura que são pontos do polígono desenhado. Funde, enquanto houver, a aresta que toca a costura e mede menos que
 *  `fracao` da maior aresta das faces dela, o canto da costura quase reto (o triângulo com os vizinhos abaixo de dez vezes `piso`)
 *  no vizinho mais perto, a aresta mais curta da face sem área e, na face de pele fina (fora de `parede`), a aresta mais curta que
 *  corre na costura; o vértice que fica é o fixo, depois o da costura, depois o de
 *  menor id. Devolve as faces novas (sem as que sumiram), o mapa vértice que saiu -> vértice que ficou e os ids das faces que
 *  sumiram. */
export function limparCostura({ pos, faces, costura, fixos, fracao = FRACAO_DA_FUSAO, piso = 0, parede = new Set(), guardaDeFina = false }) {
  const F = new Map([...faces].map(([id, vs]) => [id, [...vs]]));
  const fundidos = new Map(); const removidas = [];
  const posicao = (v) => pos(v);
  const nivel = (v) => (fixos.has(v) ? 2 : costura.has(v) ? 1 : 0);
  const recusadas = new Set();
  /* as faces de cada vértice, montadas uma vez e mantidas a cada fusão: refazê-las a cada volta custava a casca inteira por
     fusão (no furgão, 18 s das três aberturas), e só as faces do vértice que sai mudam */
  const facesDe = new Map();
  for (const [id, vs] of F) for (const v of vs) { if (!facesDe.has(v)) facesDe.set(v, new Set()); facesDe.get(v).add(id); }
  for (let volta = 0; volta < 10000; volta++) {
    /* só as faces que tocam a costura têm aresta nela */
    const daCostura = new Set();
    for (const v of costura) for (const id of facesDe.get(v) ?? []) daCostura.add(id);
    const arestas = new Map();
    for (const id of daCostura) { const vs = F.get(id); for (let k = 0; k < vs.length; k++) {
      const a = vs[k], b = vs[(k + 1) % vs.length];
      if (!costura.has(a) && !costura.has(b)) continue;
      const chave = a < b ? `${a},${b}` : `${b},${a}`;
      if (!arestas.has(chave)) arestas.set(chave, { a: Math.min(a, b), b: Math.max(a, b), faces: [] });
      arestas.get(chave).faces.push(id);
    } }
    const maiorAresta = (id) => { const vs = F.get(id); let m = 0; for (let k = 0; k < vs.length; k++) m = Math.max(m, tamanho(sub(posicao(vs[k]), posicao(vs[(k + 1) % vs.length])))); return m; };
    const candidatas = [];
    for (const [chave, e] of arestas) {
      if (recusadas.has(chave)) continue;
      const l = tamanho(sub(posicao(e.a), posicao(e.b)));
      const ref = Math.max(...e.faces.map(maiorAresta));
      if (l < fracao * ref) candidatas.push({ chave, l, ...e });
    }
    /* o canto quase reto (o triângulo com os vizinhos abaixo de dez pisos de área), que o adaptador cortaria numa orelha sem
       área, se funde ao vizinho mais perto; a face sem área perde a aresta mais curta */
    if (piso > 0) for (const id of daCostura) {
      const vs = F.get(id);
      const n = vs.length;
      const pares = [];
      if (tamanho(newell(vs.map(posicao))) / 2 < 10 * piso) {
        let k0 = 0; for (let k = 1; k < n; k++) if (tamanho(sub(posicao(vs[k]), posicao(vs[(k + 1) % n]))) < tamanho(sub(posicao(vs[k0]), posicao(vs[(k0 + 1) % n])))) k0 = k;
        pares.push([vs[k0], vs[(k0 + 1) % n]]);
      }
      /* a face fina presa à costura (a orelha de dois pontos de cruzamento e um ponto do desenho sobre um arco) perde a aresta mais
         curta que corre na costura: o ponto de cruzamento anda sobre o contorno até o vizinho */
      if (!parede.has(id) && razaoDaFace(vs.map(posicao)) < 1.5 * LIMITE_DE_FACE_FINA) {
        let melhor = null;
        for (let k = 0; k < n; k++) {
          const a = vs[k], b = vs[(k + 1) % n];
          if (!costura.has(a) || !costura.has(b) || (fixos.has(a) && fixos.has(b))) continue;
          const l = tamanho(sub(posicao(a), posicao(b)));
          if (!melhor || l < melhor.l) melhor = { l, par: [a, b] };
        }
        if (melhor) pares.push(melhor.par);
      }
      for (let k = 0; k < n; k++) {
        const v = vs[k]; if (!costura.has(v) || fixos.has(v)) continue;
        const a = vs[(k - 1 + n) % n], b = vs[(k + 1) % n];
        if (tamanho(cruz(sub(posicao(a), posicao(v)), sub(posicao(b), posicao(v)))) / 2 >= 10 * piso) continue;
        pares.push([v, tamanho(sub(posicao(a), posicao(v))) <= tamanho(sub(posicao(b), posicao(v))) ? a : b]);
      }
      for (const [x, y] of pares) {
        const chave = x < y ? `${x},${y}` : `${y},${x}`;
        if (recusadas.has(chave) || !arestas.has(chave) || candidatas.some((c) => c.chave === chave)) continue;
        candidatas.push({ chave, l: tamanho(sub(posicao(x), posicao(y))), ...arestas.get(chave) });
      }
    }
    candidatas.sort((x, y) => x.l - y.l || x.a - y.a || x.b - y.b);
    let fez = false;
    for (const c of candidatas) {
      /* quem fica: o de nível maior; dois fixos só se fundem quando são o mesmo ponto do desenho (a booleana às vezes deixa dois a
         menos de um mícron), e o empate fica com o menor id */
      const na = nivel(c.a), nb = nivel(c.b);
      if (na === 2 && nb === 2 && !(c.l <= 2 * NO_POLIGONO)) { recusadas.add(c.chave); continue; }
      const [sai, fica] = na > nb ? [c.b, c.a] : nb > na ? [c.a, c.b] : [c.b, c.a];
      if (!fusaoValida(F, facesDe, sai, fica, posicao, parede, guardaDeFina)) { recusadas.add(c.chave); continue; }
      if (!facesDe.has(fica)) facesDe.set(fica, new Set());
      for (const id of [...facesDe.get(sai)]) {
        const vs = F.get(id).map((v) => (v === sai ? fica : v));
        const limpa = vs.filter((v, k) => v !== vs[(k + 1) % vs.length]);
        if (limpa.length < 3) { F.delete(id); removidas.push(id); for (const v of vs) facesDe.get(v)?.delete(id); } else { F.set(id, limpa); facesDe.get(fica).add(id); }
      }
      facesDe.delete(sai);
      fundidos.set(sai, fica);
      for (const [a, b] of fundidos) if (b === sai) fundidos.set(a, fica);
      fez = true;
      break;
    }
    if (!fez) break;
  }
  return { faces: F, fundidos, removidas };
}

/* A fusão de `sai` em `fica` mantém a casca: a aresta tem exatamente duas faces, que a têm em sequência; nenhuma outra face
   tem os dois; os vizinhos comuns são só os terceiros cantos das faces triangulares da aresta; e nenhuma face em volta de `sai`
   vira (a normal dela não inverte nem zera). */
function fusaoValida(F, facesDe, sai, fica, pos, parede = new Set(), guardaDeFina = false) {
  const deSai = facesDe.get(sai) ?? new Set(); const deFica = facesDe.get(fica) ?? new Set();
  const daAresta = [...deSai].filter((id) => deFica.has(id));
  if (daAresta.length !== 2) return false;
  const terceiros = new Set();
  for (const id of daAresta) {
    const vs = F.get(id); const k = vs.indexOf(sai); const n = vs.length;
    if (vs[(k + 1) % n] !== fica && vs[(k - 1 + n) % n] !== fica) return false;
    if (n === 3) terceiros.add(vs.find((v) => v !== sai && v !== fica));
  }
  const vizinhos = (v, deV) => { const s = new Set(); for (const id of deV) { const vs = F.get(id); const k = vs.indexOf(v); s.add(vs[(k + 1) % vs.length]); s.add(vs[(k - 1 + vs.length) % vs.length]); } return s; };
  const nSai = vizinhos(sai, deSai); const nFica = vizinhos(fica, deFica);
  for (const w of nSai) if (w !== fica && nFica.has(w) && !terceiros.has(w)) return false;
  for (const id of deSai) {
    if (deFica.has(id)) continue;
    const vs = F.get(id);
    const antes = newell(vs.map(pos)); const depois = newell(vs.map((v) => pos(v === sai ? fica : v)));
    if (!(ponto(antes, depois) > 0) || !(tamanho(depois) > 1e-6 * tamanho(antes))) return false;
    /* a fusão não pode tornar fina uma face de pele: sobre uma costura reta, fundir um vértice atrás do outro puxa as faces da
       pele em leque (13 triângulos de 12 mm de base por 160 de altura, no vão da quina da caixa) */
    if (guardaDeFina && !parede.has(id) && vs.length <= 4) {
      const r = razaoDaFace(vs.map(pos)); const r2 = razaoDaFace(vs.map((v) => pos(v === sai ? fica : v)));
      if (r >= 1.5 * LIMITE_DE_FACE_FINA && r2 < LIMITE_DE_FACE_FINA) return false;
    }
  }
  return true;
}

/** A face fina, pela conta de `topologia.js`: área / maior aresta². */
function razaoDaFace(pts) {
  let maior = 0;
  for (let k = 0; k < pts.length; k++) maior = Math.max(maior, tamanho(sub(pts[k], pts[(k + 1) % pts.length])));
  return maior > 0 ? tamanho(newell(pts)) / 2 / (maior * maior) : 0;
}

/* O polígono, visto pela própria normal, não cruza a si mesmo (lados não vizinhos não se cortam). */
function poligonoSimples(pts) {
  const n = newell(pts); const l = tamanho(n);
  if (!(l > 0)) return false;
  const N = n.map((x) => x / l);
  const e = Math.abs(N[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
  const U = cruz(e, N); const lu = tamanho(U); const u = U.map((x) => x / lu); const w = cruz(N, u);
  const q = pts.map((p) => [ponto(p, u), ponto(p, w)]);
  const orient = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const m = q.length;
  for (let i = 0; i < m; i++) for (let j = i + 2; j < m; j++) {
    if (i === 0 && j === m - 1) continue;
    const a = q[i], b = q[(i + 1) % m], c = q[j], d = q[(j + 1) % m];
    if (orient(a, b, c) * orient(a, b, d) < 0 && orient(c, d, a) * orient(c, d, b) < 0) return false;
  }
  return true;
}

/** fundirLascas({ pos, faces, costura, parede, limite, preferir, piso }) -> { faces, removidas }
 *  A face de pele que toca a costura e sai fina (área / maior aresta² abaixo de `limite`) se funde à vizinha, pela aresta mais
 *  longa dela primeiro, quando o resultado sai convexo, no sentido da vizinha e sem canto quase reto (o triângulo com os vizinhos
 *  abaixo de dez pisos de área), para nenhuma orelha que o adaptador corta ficar sem área; fica o id que `preferir(a, b)` escolhe.
 *  Os cantos de antes ficam todos, então a casca continua fechada; a lasca que não acha fusão assim fica, e o gate a acusa. */
export function fundirLascas({ pos, faces, costura, parede, limite = 1.5 * LIMITE_DE_FACE_FINA, preferir = (a) => a, piso = 0 }) {
  /* o resultado precisa sair convexo e sem canto quase reto: assim nenhuma orelha que o adaptador corta fica sem área */
  const aceita = (m, referencia) => {
    const pts = m.map(pos); const n = newell(pts);
    /* o sentido de cada pedaço é o da face de origem: um pedaço virado (a diagonal por fora do polígono) não passa */
    if (!(ponto(n, referencia) > 0) || !convexo(pos, m, referencia, 1e-6)) return false;
    for (let k = 0; k < pts.length; k++) if (tamanho(cruz(sub(pts[(k - 1 + pts.length) % pts.length], pts[k]), sub(pts[(k + 1) % pts.length], pts[k]))) / 2 < 10 * piso) return false;
    return true;
  };
  const F = new Map([...faces].map(([id, vs]) => [id, [...vs]]));
  const removidas = [];
  const recusadas = new Set();
  for (let volta = 0; volta < 10000; volta++) {
    const dono = new Map();
    for (const [id, vs] of F) for (let k = 0; k < vs.length; k++) dono.set(`${vs[k]}>${vs[(k + 1) % vs.length]}`, id);
    const lascas = [...F].filter(([id, vs]) => !parede.has(id) && !recusadas.has(id) && vs.some((v) => costura.has(v)) && razaoDaFace(vs.map(pos)) < limite)
      .sort((x, y) => razaoDaFace(x[1].map(pos)) - razaoDaFace(y[1].map(pos)) || x[0] - y[0]);
    let fez = false;
    for (const [id, vs] of lascas) {
      const arestas = vs.map((v, k) => [v, vs[(k + 1) % vs.length]]).sort((p, q) => tamanho(sub(pos(q[0]), pos(q[1]))) - tamanho(sub(pos(p[0]), pos(p[1]))));
      for (const [x, y] of arestas) {
        const outra = dono.get(`${y}>${x}`);
        if (outra == null || parede.has(outra)) continue;
        const m = fundir(F.get(outra), vs);
        if (!m || new Set(m).size !== m.length || !poligonoSimples(m.map(pos)) || !aceita(m, newell(F.get(outra).map(pos)))) continue;
        const fica = preferir(outra, id); const sai = fica === outra ? id : outra;
        F.delete(sai); F.set(fica, melhorInicio(pos, m)); removidas.push(sai);
        fez = true;
        break;
      }
      if (fez) break;
      recusadas.add(id);
    }
    if (!fez) break;
  }
  return { faces: F, removidas };
}

/** tirarValenciaDois(faces) -> { faces, removidas }: o vértice que só duas faces usam, com os mesmos dois vizinhos nas duas, está no
 *  meio da aresta entre elas (as duas dividiriam duas arestas, a dobra que `topologia.js` reprova); ele sai das duas, como na
 *  booleana. A face que fica com menos de três cantos some. `protegidos` são os vértices que outras faces, fora das dadas, também
 *  usam (a borda da vizinhança recortada): a contagem de usos deles está incompleta, e eles ficam. */
export function tirarValenciaDois(faces, protegidos = new Set()) {
  const F = new Map([...faces].map(([id, vs]) => [id, [...vs]]));
  const removidas = [];
  for (let volta = 0; volta < 8; volta++) {
    const usos = new Map();
    for (const [id, vs] of F) for (const v of vs) { if (!usos.has(v)) usos.set(v, []); usos.get(v).push(id); }
    let tirou = false;
    for (const [v, donos] of [...usos].sort((x, y) => x[0] - y[0])) {
      if (donos.length !== 2 || protegidos.has(v) || !donos.every((id) => F.has(id))) continue;
      const vizinhos = donos.map((id) => { const vs = F.get(id); const k = vs.indexOf(v); return new Set([vs[(k - 1 + vs.length) % vs.length], vs[(k + 1) % vs.length]]); });
      if (![...vizinhos[0]].every((w) => vizinhos[1].has(w))) continue;
      for (const id of donos) F.set(id, F.get(id).filter((w) => w !== v));
      tirou = true;
    }
    for (const [id, vs] of [...F]) if (vs.length < 3) { F.delete(id); removidas.push(id); }
    if (!tirou) break;
  }
  return { faces: F, removidas };
}

/** dividirCantosRetos({ pos, faces, limite }) -> Map id -> lista de partes (a primeira fica com o id), só das faces que dividiu.
 *  A face com três cantos seguidos alinhados (o triângulo deles abaixo de `limite` de área) tem de ter o vértice do meio, porque a
 *  vizinha da outra aresta o tem, mas a triangulação do adaptador pode cortar uma orelha sem área ali (float32 deixa de 3e-10 m² de
 *  ruído num lado de 77 mm). Ela se divide por uma diagonal que parte desse canto, em partes sem canto alinhado e do mesmo sentido. */
export function dividirCantosRetos({ pos, faces, limite }) {
  const area = (a, b, c) => tamanho(cruz(sub(pos(b), pos(a)), sub(pos(c), pos(a)))) / 2;
  const divididas = new Map();
  for (const [id, vs] of faces) {
    if (vs.length < 4) continue;
    const ref = newell(vs.map(pos));
    let partes = [vs];
    for (let volta = 0; volta < 16; volta++) {
      let feito = false;
      for (let q = 0; q < partes.length && !feito; q++) {
        const P = partes[q]; const n = P.length;
        if (n < 4) continue;
        for (let k = 0; k < n && !feito; k++) {
          if (!(area(P[(k - 1 + n) % n], P[k], P[(k + 1) % n]) < limite)) continue;
          /* a diagonal de P[k] para o canto dois adiante, ou dois atrás */
          for (const lado of [1, -1]) {
            const at = (j) => P[((k + lado * j) % n + n) % n];
            const orelha = [at(0), at(1), at(2)];
            const resto = [at(0), ...Array.from({ length: n - 2 }, (_, j) => at(j + 2))];
            if (lado < 0) { orelha.reverse(); resto.reverse(); }
            const retos = (f) => f.length === 3 ? (area(f[0], f[1], f[2]) >= limite ? 0 : 3) : f.filter((_, j) => area(f[(j + f.length - 1) % f.length], f[j], f[(j + 1) % f.length]) < limite).length;
            const voltada = (f) => ponto(newell(f.map(pos)), ref) > 0;
            /* a orelha sai sem canto alinhado, e o resto com menos deles que a face de antes (a face de dois cantos alinhados se divide em duas rodadas) */
            if (retos(orelha) || retos(resto) >= retos(P) || !voltada(orelha) || !voltada(resto)) continue;
            partes = [...partes.slice(0, q), resto, orelha, ...partes.slice(q + 1)];
            feito = true;
            break;
          }
        }
      }
      if (!feito) break;
    }
    if (partes.length > 1) divididas.set(id, partes);
  }
  return divididas;
}

/* ---- a interseção da lente, direto na Manifold ---- */

/** O menor e o maior de cada coordenada de uma lista de pontos, em laço: numa chapa de cem mil vértices o `Math.max(...lista)` estoura a pilha. */
function extremosDos(pontos) {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (const p of pontos) for (let c = 0; c < 3; c++) { if (p[c] < min[c]) min[c] = p[c]; if (p[c] > max[c]) max[c] = p[c]; }
  return [min, max];
}

/** A distância, em metro, abaixo da qual a projeção de uma face no desenho conta como tocando o contorno (o prisma): acima do erro
 *  de Float32 e da grade da Manifold, abaixo da folga de 0,3 mm que a operação exige entre dois vãos. */
const TOQUE_NO_PRISMA = 1e-4;

/** projecaoToca(poligonoDaFace, contorno, eps) -> boolean: o polígono 2D da face (um segmento, se a face é paralela ao eixo) cruza o
 *  contorno, está dentro dele, o contém ou chega a `eps` dele. */
function projecaoToca(face, contorno, eps) {
  const dentroDe = (p, poli) => {
    let c = false;
    for (let k = 0, j = poli.length - 1; k < poli.length; j = k++) {
      const a = poli[k], b = poli[j];
      if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  };
  if (face.some((p) => dentroDe(p, contorno)) || contorno.some((p) => dentroDe(p, face))) return true;
  const dPS = (p, a, b) => {
    const ab = [b[0] - a[0], b[1] - a[1]]; const l2 = ab[0] * ab[0] + ab[1] * ab[1];
    const t = l2 > 0 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1]) / l2)) : 0;
    return Math.hypot(p[0] - a[0] - t * ab[0], p[1] - a[1] - t * ab[1]);
  };
  const cruza = (a, b, c, d) => {
    const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
    return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
  };
  for (let i = 0; i < face.length; i++) {
    const a = face[i], b = face[(i + 1) % face.length];
    for (let j = 0; j < contorno.length; j++) {
      const c = contorno[j], d = contorno[(j + 1) % contorno.length];
      if (cruza(a, b, c, d) || dPS(a, c, d) <= eps || dPS(b, c, d) <= eps || dPS(c, a, b) <= eps || dPS(d, a, b) <= eps) return true;
    }
  }
  return false;
}

/** A interseção de dois sólidos { pontos, faces } (faces por índice, fechados e orientados), em pedaços convexos por face de
 *  entrada: { pontos, faces: [{ solido, face, vs }] }. Os pontos são os da saída da Manifold (Float32, em coordenada local). */
function intersecaoNaManifold(wasm, solidos, caixa = null) {
  /* `caixa` é a caixa de [min, max] que fixa o centro e a grade; sem ela, a dos sólidos. A lente de uma chapa recortada à vizinhança
     do vão passa a caixa da chapa inteira, para a grade e as coordenadas da Manifold serem as de antes do recorte. */
  const [min, max] = caixa ?? extremosDos(solidos.flatMap((s) => s.pontos));
  const centro = [0, 1, 2].map((c) => (min[c] + max[c]) / 2);
  const grade = 2 ** Math.floor(Math.log2(Math.max(...[0, 1, 2].map((c) => max[c] - min[c])) * 2 ** -20));
  const local = (p) => [0, 1, 2].map((c) => Math.round((p[c] - centro[c]) / grade) * grade);
  const entradas = []; const manifolds = [];
  try {
    solidos.forEach((s, k) => {
      const tris = []; const ids = [];
      s.faces.forEach((f, j) => { const e = entradas.length; entradas.push({ solido: k, face: j, normal: newell(f.map((v) => s.pontos[v])) }); for (let t = 1; t + 1 < f.length; t++) { tris.push(f[0], f[t], f[t + 1]); ids.push(e); } });
      const props = new Float32Array(s.pontos.length * 3);
      s.pontos.forEach((p, t) => props.set(local(p), t * 3));
      const mesh = new wasm.Mesh({ numProp: 3, vertProperties: props, triVerts: Uint32Array.from(tris), faceID: Uint32Array.from(ids) });
      mesh.merge();
      manifolds.push(new wasm.Manifold(mesh));
      const estado = manifolds[k].status();
      if (estado !== 'NoError') throw new TypeError(`a Manifold recusou o sólido ${k} da lente: ${estado}`);
    });
    const r = wasm.Manifold.intersection(manifolds);
    try {
      if (r.isEmpty()) throw new TypeError('a interseção da chapa com o prisma do contorno saiu vazia');
      const malha = r.getMesh();
      const nP = malha.numProp, VP = malha.vertProperties, TV = malha.triVerts;
      const nV = VP.length / nP;
      const pai = Array.from({ length: nV }, (_, k) => k);
      const raiz = (k) => { while (pai[k] !== k) { pai[k] = pai[pai[k]]; k = pai[k]; } return k; };
      for (let k = 0; k < (malha.mergeFromVert?.length ?? 0); k++) { const a = raiz(malha.mergeFromVert[k]), b = raiz(malha.mergeToVert[k]); if (a !== b) pai[Math.max(a, b)] = Math.min(a, b); }
      const indice = new Map(); const pontos = [];
      const idDe = (j) => { const r0 = raiz(j); if (!indice.has(r0)) { indice.set(r0, pontos.length); pontos.push([VP[r0 * nP] + centro[0], VP[r0 * nP + 1] + centro[1], VP[r0 * nP + 2] + centro[2]]); } return indice.get(r0); };
      const porFace = new Map();
      for (let t = 0; t < TV.length / 3; t++) {
        const tri = [idDe(TV[3 * t]), idDe(TV[3 * t + 1]), idDe(TV[3 * t + 2])];
        if (new Set(tri).size < 3) continue;
        const e = malha.faceID[t];
        if (!porFace.has(e)) porFace.set(e, []);
        porFace.get(e).push(tri);
      }
      const pos = (v) => pontos[v];
      const faces = [];
      /* o pedaço sem área (três pontos da costura numa reta, que a Manifold deixa onde o contorno cruza a diagonal de uma face
         torta) se funde ao vizinho mesmo sem convexidade, com o piso de área da booleana */
      const escala = Math.max(...[0, 1, 2].map((c) => max[c] - min[c]));
      const piso = 2e-9 * escala * escala;
      for (const e of [...porFace.keys()].sort((a, b) => a - b)) {
        const { solido, face, normal } = entradas[e];
        for (const P of pedacosConvexos(pos, porFace.get(e), normal, piso)) faces.push({ solido, face, vs: P });
      }
      return { pontos, faces };
    } finally { r.delete(); }
  } finally { for (const m of manifolds) m.delete(); }
}

/* ---- a vizinhança do vão: o recorte da chapa que a booleana vê ---- */

/** O controle das provas: com `ligado = false` a booleana vê sempre a chapa inteira, a malha de referência contra a qual as provas medem o
 *  recorte. Só um teste pode usá-lo, e o religa no fim: uma receita, que é JS e importa o núcleo, alcançaria este objeto, e o teste
 *  `controle-do-recorte.test.ts` reprova qualquer uso dele fora de arquivo `*.test.*` e deste módulo. */
export const CONTROLE_DO_RECORTE = { ligado: true };

/** A vizinhança só compensa quando é uma parte da chapa: acima desta fração das faces dela, a booleana vê a chapa inteira. */
export const FRACAO_MAXIMA_DA_VIZINHANCA = 0.5;
/** Abaixo deste número de faces a booleana da chapa inteira é barata (uma chapa de cinco mil faces leva uns 0,2 s), e o recorte não
 *  paga o andaime e a banda: a chapa pequena segue sem recorte, com a malha que a operação sempre deu a ela. */
export const FACES_MINIMAS_PARA_RECORTAR = 5000;
/** A folga da caixa do prisma, em fração da maior dimensão dela, dentro da qual uma face é semente da vizinhança. Fica muito acima do erro
 *  de Float32 e de grade da Manifold (2^-20 da caixa), de modo que a face fora da semente não é tocada pela booleana. */
const FOLGA_DA_VIZINHANCA = 1e-3;
/** A diagonal mais longa da banda, em vezes a hipotenusa da maior aresta da borda com a espessura: acima disso as voltas não se correspondem. */
const FOLGA_DA_DIAGONAL = 1.5;
/** Até quantas espessuras, na direção contrária à normal, uma face de pele tem a pele do outro lado; a face sem pele ali é parede. */
const ALCANCE_DA_PELE = 2;
/** Até quantas arestas tem a volta de borda, e quantas faces tem o lado de fora dela, que o trecho fecha como um poço (face que ficou de fora no meio dele). */
const TAMANHO_DO_POCO = 12;
/** O poço é pequeno diante do trecho: o trecho tem no mínimo tantas faces quanto este número de vezes as do lado de fora da volta. */
const FACES_POR_POCO = 20;
/** O cosseno, no máximo, entre a normal de uma face de pele e a da face de pele do outro lado: as duas olham para lados opostos, a menos
 *  da curvatura da chapa entre elas (cerca de 35 graus). */
const COS_DA_PELE_OPOSTA = -0.8;

/** bandaDaVizinhanca(pos, faces) -> { banda, bordas, voltas } | { motivo }
 *  `faces` é um Map id -> vértices de um trecho da chapa, e `pos` dá o ponto de um vértice. A borda do trecho (a aresta cuja
 *  oposta não está nele) de uma chapa com espessura tem duas voltas, a da pele de fora e a da de dentro (quatro, ou mais, em pares, quando
 *  o trecho envolve o anel de outro vão: cada volta se casa com a mais próxima); a banda são os triângulos que
 *  ligam uma à outra, a parede que a chapa teria no recorte, de modo que o trecho e a banda formam um sólido fechado e orientado, que a
 *  booleana aceita. Cada volta anda no sentido em que o trecho a percorre. A banda é um zíper: a partir do par de vértices mais
 *  próximo, avança a volta cuja próxima diagonal sai mais curta. Recusa, com o motivo, a borda que não é de duas voltas simples e a
 *  banda cujas diagonais passam de 1,5 vez a hipotenusa da maior aresta do par de voltas com a espessura (a banda torcida, que ligaria vértices que não se correspondem). */
export function bandaDaVizinhanca(pos, faces) {
  const dirigidas = new Set();
  for (const vs of faces.values()) for (let k = 0; k < vs.length; k++) dirigidas.add(`${vs[k]}>${vs[(k + 1) % vs.length]}`);
  const proximo = new Map(); const bordas = [];
  for (const vs of faces.values()) for (let k = 0; k < vs.length; k++) {
    const a = vs[k], b = vs[(k + 1) % vs.length];
    if (dirigidas.has(`${b}>${a}`)) continue;
    if (proximo.has(a)) return { motivo: `a borda da vizinhança toca a si mesma no vértice ${a}` };
    proximo.set(a, b); bordas.push([a, b]);
  }
  const vistos = new Set(); const voltas = [];
  for (const inicio of [...proximo.keys()].sort((x, y) => x - y)) {
    if (vistos.has(inicio)) continue;
    const volta = []; let c = inicio;
    while (c != null && !vistos.has(c)) { vistos.add(c); volta.push(c); c = proximo.get(c); }
    if (c !== inicio) return { motivo: 'a borda da vizinhança não fecha em voltas simples' };
    voltas.push(volta);
  }
  if (voltas.length < 2 || voltas.length % 2) return { nVoltas: voltas.length, motivo: `a borda da vizinhança tem ${voltas.length} voltas, e não as duas (pele de fora e de dentro) de uma chapa com espessura` };
  const dist = (x, y) => tamanho(sub(pos(x), pos(y)));
  /* cada volta de uma pele tem a sua par na outra: as mais próximas se casam (duas voltas: as duas; o trecho que engole o tubo de
     parede de outro vão tem quatro, as de fora e as de dentro do anel) */
  const pares = []; const usadas = new Set();
  if (voltas.length === 2) pares.push([0, 1, null]);
  else {
    const candidatos = [];
    for (let i = 0; i < voltas.length; i++) for (let j = i + 1; j < voltas.length; j++) {
      let menor = Infinity;
      for (const x of voltas[i]) for (const y of voltas[j]) { const d = dist(x, y); if (d < menor) menor = d; }
      candidatos.push([menor, i, j]);
    }
    candidatos.sort((x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2]);
    for (const [, i, j] of candidatos) if (!usadas.has(i) && !usadas.has(j)) { usadas.add(i); usadas.add(j); pares.push([i, j, null]); }
  }
  const banda = [];
  for (const par of pares) {
    const P = [...voltas[par[0]]].reverse(); const Q = voltas[par[1]];
    let melhor = Infinity; let i0 = 0, j0 = 0;
    for (let i = 0; i < P.length; i++) for (let j = 0; j < Q.length; j++) { const d = dist(P[i], Q[j]); if (d < melhor) { melhor = d; i0 = i; j0 = j; } }
    const n = P.length, m = Q.length;
    let diagonal = 0;
    for (let i = 0, j = 0; i < n || j < m;) {
      const pi = P[(i0 + i) % n], pi1 = P[(i0 + i + 1) % n], qj = Q[(j0 + j) % m], qj1 = Q[(j0 + j + 1) % m];
      const avancaP = i >= n ? false : j >= m ? true : dist(pi1, qj) <= dist(pi, qj1);
      if (avancaP) { banda.push([pi, pi1, qj]); diagonal = Math.max(diagonal, dist(pi1, qj)); i++; } else { banda.push([qj1, qj, pi]); diagonal = Math.max(diagonal, dist(pi, qj1)); j++; }
    }
    /* Um par que se corresponde fica a uma espessura de distância e a uma aresta de deslocamento ao longo da volta: a diagonal do zíper
       passa da maior aresta da borda só pela espessura (`melhor`), e na malha grossa ela é longa sem que as voltas deixem de se
       corresponder. A banda torcida liga vértices a distâncias que a aresta e a espessura não explicam. */
    const nas = new Set([...voltas[par[0]], ...voltas[par[1]]]);
    let aresta = 0;
    for (const [a, b] of bordas) if (nas.has(a)) aresta = Math.max(aresta, dist(a, b));
    const limite = FOLGA_DA_DIAGONAL * Math.hypot(aresta, melhor);
    if (!(diagonal <= limite)) return { motivo: `a banda da vizinhança liga vértices a ${fmt(diagonal * 1000)} mm, mais que ${FOLGA_DA_DIAGONAL} vez a aresta de ${fmt(aresta * 1000)} mm da borda com a espessura de ${fmt(melhor * 1000)} mm: as duas voltas não se correspondem` };
  }
  return { banda, bordas, voltas };
}

/** vizinhancaDoVao({ V, F, idsDaChapa, proximas, pontosDoPrisma }) -> { ids, banda, bordas, voltas } | { motivo }
 *  O trecho da chapa que a booleana do vão precisa ver: as faces cuja caixa toca a do prisma (`proximas` são as que tocam o contorno
 *  na vista, e só entre elas há semente) mais as que dividem um vértice com elas, de modo que as faces da borda do trecho não tocam o
 *  prisma e saem da booleana como entraram. `ids` sai em ordem crescente, de `idsDaChapa`. Recusa o recorte (e a booleana vê a chapa
 *  inteira) quando o trecho passa de FRACAO_MAXIMA_DA_VIZINHANCA da chapa ou não fecha pela banda. Com `espessura` (metro, ou função que a
 *  dá) e `tocaOPrisma(id)`, o trecho que a banda recusa tenta perder as faces de parede (`soltarParedes`) e, se ainda assim não fecha,
 *  engolir o tubo de parede inteiro (`absorverTubos`) antes de recusar; o trecho que a banda aceita mas que tem face de parede segue o mesmo
 *  caminho e, se nenhum fecha, fica com a banda direta. `paredes` diz quais perdeu, `via` por qual caminho fechou ('direto', 'paredes soltas'
 *  ou 'tubo absorvido') e `tubos` quantas faces de tubo engoliu. `indice` é o índice da chapa que o corte traz (`chapaGuardada`); sem ele,
 *  um é montado aqui. */
export function vizinhancaDoVao({ V, F, idsDaChapa, proximas, pontosDoPrisma, caixaDaChapa, espessura = null, tocaOPrisma = null, indice = null }) {
  if (!CONTROLE_DO_RECORTE.ligado) return { motivo: 'o recorte da vizinhança está desligado (controle de prova)' };
  if (idsDaChapa.length < FACES_MINIMAS_PARA_RECORTAR) return { motivo: `a chapa tem ${idsDaChapa.length} faces, menos que as ${FACES_MINIMAS_PARA_RECORTAR} a partir das quais o recorte compensa` };
  const [min, max] = extremosDos(pontosDoPrisma);
  const folga = FOLGA_DA_VIZINHANCA * Math.max(max[0] - min[0], max[1] - min[1], max[2] - min[2]);
  const sementes = new Set(); const verticesDasSementes = new Set();
  for (const [id, vs] of proximas) {
    const [a, b] = extremosDos(vs.map((v) => V.get(v)));
    if (a[0] > max[0] + folga || b[0] < min[0] - folga || a[1] > max[1] + folga || b[1] < min[1] - folga || a[2] > max[2] + folga || b[2] < min[2] - folga) continue;
    sementes.add(id);
    for (const v of vs) verticesDasSementes.add(v);
  }
  if (!sementes.size) return { motivo: 'nenhuma face da chapa toca o prisma do vão' };
  /* as faces da chapa que usam um vértice de semente (as sementes entre elas), pelo índice da chapa e na ordem de `idsDaChapa` */
  indice ??= indiceDaChapa(V, F, idsDaChapa);
  const comVerticeDeSemente = new Set();
  for (const v of verticesDasSementes) for (const id of indice.doVertice.get(v) ?? []) comVerticeDeSemente.add(id);
  let ids = naOrdemDaChapa(indice, comVerticeDeSemente);
  if (ids.length > FRACAO_MAXIMA_DA_VIZINHANCA * idsDaChapa.length) return { motivo: `a vizinhança do vão tem ${ids.length} das ${idsDaChapa.length} faces da chapa, mais que ${FRACAO_MAXIMA_DA_VIZINHANCA * 100}%` };
  const pos = (v) => V.get(v);
  let r = bandaDaVizinhanca(pos, new Map(ids.map((id) => [id, F.get(id).vs])));
  let paredes = []; let via = 'direto'; let tubos = 0;
  /* a classificação de parede roda sempre: o trecho que a banda aceita com face de parede de um vão aberto antes (a borda corre por
     ela, ou ela fica dentro) sai da banda como um sólido que a booleana pode recusar por dentro, e passa pelo mesmo caminho do que a
     banda recusa. Sem parede nenhuma no trecho, a banda direta vale. */
  const e = tocaOPrisma ? (typeof espessura === 'function' ? espessura() : espessura) : null;
  if (e > 0) {
    const ehParede = classificadorDeParede({ V, F, idsDaChapa, espessura: e, indice });
    const comParede = !r.motivo && ids.some((id) => ehParede(id));
    if (r.motivo || comParede) {
      const direto = { ids, r };
      /* o trecho alcançou a parede de outro vão: tirar dela as faces de parede devolve as duas voltas, e a banda refaz a parede */
      const s = soltarParedes({ V, F, ids, idsDaChapa, espessura: e, tocaOPrisma, ehParede });
      let porque = s.motivo;
      if (!s.motivo) {
        const sem = new Set(s.paredes);
        const resto = ids.filter((id) => !sem.has(id));
        const r2 = bandaDaVizinhanca(pos, new Map(resto.map((id) => [id, F.get(id).vs])));
        if (!r2.motivo) { ids = resto; r = r2; paredes = s.paredes; via = 'paredes soltas'; } else porque = `tiradas as ${s.paredes.length} faces de parede, ${r2.motivo}`;
      }
      if (via === 'direto') {
        /* a parede que não sai (a que o corte alcança, ou o tubo inteiro de um vão que a borda atravessa): o trecho a engole */
        const t = absorverTubos({ F, ids, idsDaChapa, ehParede, indice });
        const r3 = t.motivo ? t : bandaDaVizinhanca(pos, new Map(t.ids.map((id) => [id, F.get(id).vs])));
        if (!r3.motivo) { ids = t.ids; r = r3; tubos = t.tubos; via = 'tubo absorvido'; }
        else if (r.motivo) return { ...r, motivo: `${r.motivo}; ${porque}; ${t.motivo ?? `com os ${t.tubos} faces de tubo de parede dentro, ${r3.motivo}`}` };
        else { ids = direto.ids; r = direto.r; }
      }
    }
  }
  if (r.motivo) return r;
  const andaime = andaimeDaCaixa(extremosDos([...new Set(ids.flatMap((id) => F.get(id).vs))].map((v) => V.get(v)).concat(pontosDoPrisma)), extremosDos([...caixaDaChapa, ...pontosDoPrisma]));
  return andaime.motivo ? andaime : { ids, ...r, andaime, paredes, via, tubos };
}

/* ---- o índice da chapa: o que cada corte lê da chapa inteira, montado uma vez e mantido entre os cortes ---- */

/** A chave do `st` da execução sob a qual a operação guarda os índices das chapas que cortou. É um símbolo: a cópia do estado que a
 *  memória de execução guarda enumera os campos de texto e não o leva, de modo que a execução que recomeça de um ponto guardado monta
 *  o índice de novo. Nada fica fora do `st`: outra execução, outra guarda. */
export const GUARDA_DA_CHAPA = Symbol('aberturaPorContorno.guardaDaChapa');
/** Quantas chapas a guarda mantém (a receita que alterna os vãos entre duas chapas não refaz o índice a cada troca). */
const CHAPAS_GUARDADAS = 2;
/** Acima desta fração de faces a refazer, montar o índice de novo custa menos que consertá-lo. */
const FRACAO_MAXIMA_A_REFAZER = 0.25;
/** O teto de faces da guarda: a chapa maior que isto não fica guardada, e a soma das chapas guardadas não passa disto. O índice custa
 *  perto de 1 KB por face (medido numa chapa de 250 mil faces, com a grade) e vive até o fim da execução. As maiores
 *  chapas que as receitas de hoje cortam têm perto de 100 mil faces (medido em 2026-11-26: 103 mil na maior medida, e menos de 124 mil
 *  na outra, que é o total de faces da peça dela); 250 mil dá duas vezes isso e segura a guarda em cerca de 250 MB. O teto de cada execução fica em `guarda.teto`, para a prova poder baixá-lo. */
export const FACES_MAXIMAS_NA_GUARDA = 250000;
/** A face que ocupa mais células que isto na grade do classificador de parede fica numa lista à parte, conferida em toda busca. */
const LIMITE_DE_CELULAS = 512;
const GRANDE = Object.freeze([]);

/* o registro de uma face no índice: uma cópia da lista de vértices (para saber, depois, se ela mudou), os pontos (os mesmos vetores de
   `V`) e a caixa; a normal só quando a grade a pede */
function registroDaFace(V, F, id, ordem) {
  const vs = [...F.get(id).vs]; const pts = vs.map((v) => V.get(v)); const [a, b] = extremosDos(pts);
  return { id, vs, pts, a, b, n: undefined, celulas: null, ordem, fora: false };
}

/** indiceDaChapa(V, F, idsDaChapa) -> índice
 *  O que os passos do corte perguntam à chapa inteira, montado numa passada: `regs`, o registro de cada face na ordem de `idsDaChapa`
 *  (a caixa dela, para achar as faces que tocam a caixa do contorno na vista sem reler os mapas da peça); `doVertice`, as faces de cada
 *  vértice, na mesma ordem; e, quando o classificador de parede a pede, a grade das faces (`gradeDoIndice`). */
export function indiceDaChapa(V, F, idsDaChapa) {
  const regs = new Array(idsDaChapa.length); const porId = new Map(); const doVertice = new Map();
  for (let k = 0; k < idsDaChapa.length; k++) {
    const g = registroDaFace(V, F, idsDaChapa[k], k);
    regs[k] = g; porId.set(g.id, g);
    for (const v of g.vs) { const l = doVertice.get(v); if (l) l.push(g.id); else doVertice.set(v, [g.id]); }
  }
  return { V, F, ids: idsDaChapa, regs, porId, doVertice, grade: null, passo: null, eventos: null };
}

/* os ids de um conjunto de faces da chapa, na ordem em que a chapa os tem */
const naOrdemDaChapa = (indice, conjunto) => [...conjunto].sort((x, y) => indice.porId.get(x).ordem - indice.porId.get(y).ordem);

function porNaGrade(grade, g) {
  if (g.n === undefined) { const n = newell(g.pts); const l = tamanho(n); g.n = l > 0 ? [n[0] / l, n[1] / l, n[2] / l] : null; }
  g.celulas = null;
  if (!g.n) return;
  const cel = (x) => Math.floor(x / grade.celula);
  const [i0, j0, k0, i1, j1, k1] = [cel(g.a[0]), cel(g.a[1]), cel(g.a[2]), cel(g.b[0]), cel(g.b[1]), cel(g.b[2])];
  if ((i1 - i0 + 1) * (j1 - j0 + 1) * (k1 - k0 + 1) > LIMITE_DE_CELULAS) { grade.grandes.push(g); g.celulas = GRANDE; return; }
  g.celulas = [];
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (let k = k0; k <= k1; k++) {
    const c = `${i},${j},${k}`; const lista = grade.mapa.get(c); if (lista) lista.push(g); else grade.mapa.set(c, [g]);
    g.celulas.push(c);
  }
}
function tirarDaGrade(grade, g) {
  if (g.celulas === GRANDE) grade.grandes.splice(grade.grandes.indexOf(g), 1);
  else for (const c of g.celulas ?? []) { const lista = grade.mapa.get(c); lista.splice(lista.indexOf(g), 1); if (!lista.length) grade.mapa.delete(c); }
  g.celulas = null;
}

/** A grade das faces da chapa, de células de 25 espessuras, montada na primeira vez que o classificador de parede a pede e mantida
 *  enquanto a espessura pedida fica entre metade e o dobro da que a montou. A grade só apressa a busca: cada face está em toda célula
 *  que a caixa dela toca, e quem pergunta confere a caixa e o raio de cada candidata, de modo que a resposta é a mesma com células de
 *  qualquer tamanho. A face de área nula não entra. */
function gradeDoIndice(indice, espessura) {
  const celula = 25 * espessura;
  const atual = indice.grade;
  if (atual && celula >= atual.celula / 2 && celula <= atual.celula * 2) return atual;
  const grade = { celula, mapa: new Map(), grandes: [] };
  for (const g of indice.regs) porNaGrade(grade, g);
  indice.grade = grade;
  return grade;
}

/* tira uma face do índice, e a põe (lida de novo dos mapas da peça); as faces de cada vértice ficam em ordem crescente de id, que é a
   ordem da chapa no índice guardado */
function tirarDoIndice(indice, g) {
  g.fora = true; indice.porId.delete(g.id);
  for (const v of g.vs) { const l = indice.doVertice.get(v); l.splice(l.indexOf(g.id), 1); if (!l.length) indice.doVertice.delete(v); }
  if (indice.grade) tirarDaGrade(indice.grade, g);
}
function porNoIndice(indice, id, ordem) {
  const g = registroDaFace(indice.V, indice.F, id, ordem);
  indice.porId.set(id, g);
  for (const v of g.vs) {
    const l = indice.doVertice.get(v);
    if (!l) { indice.doVertice.set(v, [id]); continue; }
    let k = l.length; while (k > 0 && l[k - 1] > id) k--;
    l.splice(k, 0, id);
  }
  if (indice.grade) porNaGrade(indice.grade, g);
  return g;
}

/** porEmDia(indice, st, i, idsDaChapa) -> número de faces refeitas | null
 *  Leva o índice guardado num corte anterior ao estado da chapa no passo `i`, ou devolve null quando ele não serve (e nada nele muda).
 *  A CHAVE DE VALIDADE é a procedência da execução (`st.procedencia.passos`): ao fim de cada passo o despacho do núcleo registra os
 *  vértices e as faces cuja entrada o passo criou, apagou ou alterou. O índice guarda o passo em que foi posto em dia e quantos
 *  registros a procedência tinha então, e só serve quando os registros seguintes são exatamente os dos passos dali até o anterior a
 *  `i`, um por passo e em ordem (o passo que saiu sem registro, um mapa de vértices ou de faces que não é mais o mesmo objeto, ou outro
 *  corte no mesmo passo invalidam). Cada face cuja lista de vértices um desses passos mudou, e cada face com um vértice que mudou, é lida
 *  de novo; a que saiu da chapa sai do índice e a que entrou entra. `idsDaChapa` precisa estar em ordem crescente, como o `abrir` a entrega. */
function porEmDia(indice, st, i, idsDaChapa) {
  const eventos = st.procedencia?.passos;
  if (indice.V !== st.V || indice.F !== st.F || !Array.isArray(eventos) || !Number.isInteger(indice.passo)) return null;
  const n = i - indice.passo;
  if (!(n >= 1) || eventos.length !== indice.eventos + n) return null;
  for (let k = 0; k < n; k++) {
    const e = eventos[indice.eventos + k];
    if (e?.passo !== indice.passo + k || !Array.isArray(e.saidas?.faces) || !Array.isArray(e.saidas?.vertices)) return null;
  }
  /* quem saiu e quem entrou, pela intercalação das duas listas em ordem */
  const velhos = indice.ids; const saem = []; const entram = [];
  let p = 0;
  for (let k = 0; k < idsDaChapa.length; k++) {
    const id = idsDaChapa[k];
    if (k > 0 && !(id > idsDaChapa[k - 1])) return null;
    while (p < velhos.length && velhos[p] < id) saem.push(velhos[p++]);
    if (p < velhos.length && velhos[p] === id) p++; else entram.push(id);
  }
  while (p < velhos.length) saem.push(velhos[p++]);
  const refazer = new Set();
  for (let k = 0; k < n; k++) {
    const { faces, vertices } = eventos[indice.eventos + k].saidas;
    /* a face cuja entrada mudou só nos atributos (a parte, o material, o liso) fica como está: o índice só lê os vértices dela */
    for (const f of faces) {
      const g = indice.porId.get(f);
      if (!g) continue;
      const vs = st.F.get(f)?.vs;
      if (!vs || vs.length !== g.vs.length || vs.some((v, k) => v !== g.vs[k])) refazer.add(f);
    }
    for (const v of vertices) { const l = indice.doVertice.get(v); if (l) for (const f of l) refazer.add(f); }
  }
  for (const id of saem) refazer.delete(id);
  const mexidas = saem.length + entram.length + refazer.size;
  if (mexidas > FRACAO_MAXIMA_A_REFAZER * idsDaChapa.length) return null;
  for (const id of saem) tirarDoIndice(indice, indice.porId.get(id));
  for (const id of refazer) { const velho = indice.porId.get(id); tirarDoIndice(indice, velho); indice.regs[velho.ordem] = porNoIndice(indice, id, velho.ordem); }
  for (const id of entram) porNoIndice(indice, id, 0);
  if (saem.length || entram.length) {
    const antigos = indice.regs; const regs = new Array(idsDaChapa.length);
    let q = 0;
    for (let k = 0; k < idsDaChapa.length; k++) {
      const id = idsDaChapa[k];
      while (q < antigos.length && antigos[q].id < id) q++;
      const g = q < antigos.length && antigos[q].id === id && !antigos[q].fora ? antigos[q] : indice.porId.get(id);
      g.ordem = k; regs[k] = g;
    }
    indice.regs = regs;
  }
  indice.ids = idsDaChapa;
  return entram.length + refazer.size;
}

/** chapaGuardada(st, i, idsDaChapa) -> índice
 *  O índice da chapa para o corte do passo `i`: o que a execução guardou num corte anterior da mesma chapa, posto em dia (`porEmDia`), ou
 *  um novo; `reaproveitado` diz qual. Fica em `st[GUARDA_DA_CHAPA]`, com a conta de quantos foram montados, reaproveitados e de quantas
 *  faces foram refeitas. Entre as vagas, serve a primeira que tem uma face da chapa pedida e que `porEmDia` aceita; a que ele recusa sai.
 *  A procedência diz o que mudou até o fim do passo anterior, e não o que este passo já fez: o índice guardado só é reaproveitado quando
 *  o despacho do núcleo está contando os `set` e `delete` deste passo (`st.tocadosV` e `st.tocadosF`, que ele instala para a operação do
 *  próprio núcleo) e a conta está em zero. A operação chamada por outro caminho (um registro que troca a função, o retrato completo, um
 *  `st` sem procedência) monta um índice novo a cada corte, como antes da guarda.
 *  O TETO. A chapa com mais faces que `guarda.teto` (FACES_MAXIMAS_NA_GUARDA) não fica guardada, e as vagas mais antigas saem enquanto a
 *  soma das faces guardadas passa dele.
 *  DE QUE A MALHA PASSA A DEPENDER. No retrato 'rapido' a procedência de um passo do núcleo sai da declaração de escrita dele
 *  (`ESCRITA_DAS_OPERACOES`, em `nucleo.js`, e as somas de `somas-do-rastreio.js`), que antes da guarda só decidia a procedência: a
 *  declaração que deixa de fora uma face ou um vértice que o passo mudou deixa o índice velho nela, e o corte seguinte lê a chapa de
 *  antes. No retrato 'conferido' o registro vem da conta completa, e o despacho já recusa a declaração que diverge dela; com a leitura
 *  registrada (`st.leitura`, a leitura 'conferido'), o corte compara o índice reaproveitado com um montado do zero e recusa a divergência
 *  (`divergenciaDoIndice`, em `cortar`).
 *  A LEITURA OBSERVADA ENCOLHE. O corte que reaproveita o índice não lê mais cada face e cada vértice da chapa dos mapas da peça, e o
 *  registro de leitura do passo (`planejador/leitura-do-passo.js`) passa a ver só o que foi refeito e o trecho cortado. A declaração de
 *  leitura da operação (`LEITURA_DAS_OPERACOES`, em `planejador/leitura-declarada.js`) precisa continuar `malha` nos dois mapas: o
 *  resultado depende da chapa inteira, pela guarda, mesmo quando o passo não a relê. */
export function chapaGuardada(st, i, idsDaChapa) {
  const guarda = (st[GUARDA_DA_CHAPA] ??= { chapas: [], montados: 0, reaproveitados: 0, facesRefeitas: 0, teto: FACES_MAXIMAS_NA_GUARDA });
  const eventos = st.procedencia?.passos;
  const passoIntocado = st.tocadosV instanceof Set && st.tocadosF instanceof Set && st.tocadosV.size === 0 && st.tocadosF.size === 0;
  const meio = idsDaChapa[idsDaChapa.length >> 1];
  let indice = null;
  for (let k = 0; passoIntocado && !indice && k < guarda.chapas.length;) {
    const candidato = guarda.chapas[k];
    if (!(candidato.porId.has(idsDaChapa[0]) || candidato.porId.has(meio) || candidato.porId.has(idsDaChapa[idsDaChapa.length - 1]))) { k++; continue; }
    guarda.chapas.splice(k, 1);
    const refeitas = porEmDia(candidato, st, i, idsDaChapa);
    if (refeitas != null) { indice = candidato; guarda.reaproveitados += 1; guarda.facesRefeitas += refeitas; }
  }
  const reaproveitado = indice !== null;
  if (!indice) { indice = indiceDaChapa(st.V, st.F, idsDaChapa); guarda.montados += 1; }
  indice.reaproveitado = reaproveitado;
  indice.passo = Array.isArray(eventos) ? i : null;
  indice.eventos = Array.isArray(eventos) ? eventos.length : null;
  /* a vaga da frente é a deste corte; as mais antigas saem primeiro, e a chapa que sozinha passa do teto sai também */
  guarda.chapas.unshift(indice);
  guarda.chapas.length = Math.min(guarda.chapas.length, CHAPAS_GUARDADAS);
  let soma = 0; for (const c of guarda.chapas) soma += c.ids.length;
  while (soma > guarda.teto) soma -= guarda.chapas.pop().ids.length;
  return indice;
}

/** divergenciaDoIndice(indice, V, F, idsDaChapa) -> texto | null
 *  A primeira diferença entre o índice (reaproveitado) e um montado agora dos mapas da peça: os registros na ordem da chapa (a lista
 *  de vértices, os vetores dos pontos, a caixa), as faces de cada vértice e, se o índice tem grade, as faces de cada célula dela. É a
 *  conferência do modo de leitura registrada; null quando não há diferença. */
export function divergenciaDoIndice(indice, V, F, idsDaChapa) {
  const novo = indiceDaChapa(V, F, idsDaChapa);
  const igual = (x, y) => x.length === y.length && x.every((v, k) => v === y[k]);
  if (indice.regs.length !== novo.regs.length || indice.porId.size !== novo.porId.size) return `o índice tem ${indice.regs.length} faces e a chapa tem ${novo.regs.length}`;
  for (let k = 0; k < novo.regs.length; k++) {
    const g = indice.regs[k], n = novo.regs[k];
    if (g.id !== n.id || g.fora || indice.porId.get(n.id) !== g) return `na posição ${k} da chapa o índice tem a face ${g.id} e a chapa tem a ${n.id}`;
    if (!igual(g.vs, n.vs)) return `a face ${n.id} está no índice com os vértices [${g.vs.join(', ')}] e na peça com [${n.vs.join(', ')}]`;
    if (!igual(g.pts, n.pts) || !igual(g.a, n.a) || !igual(g.b, n.b)) return `a face ${n.id} está no índice com os pontos de antes de um vértice dela mudar`;
  }
  if (indice.doVertice.size !== novo.doVertice.size) return `o índice tem ${indice.doVertice.size} vértices com face e a chapa tem ${novo.doVertice.size}`;
  for (const [v, l] of novo.doVertice) if (!igual(indice.doVertice.get(v) ?? [], l)) return `o vértice ${v} está no índice com as faces [${(indice.doVertice.get(v) ?? []).join(', ')}] e na peça com [${l.join(', ')}]`;
  if (indice.grade) {
    const grade = { celula: indice.grade.celula, mapa: new Map(), grandes: [] };
    for (const g of novo.regs) porNaGrade(grade, g);
    const faces = (lista) => lista.map((g) => g.id).sort((x, y) => x - y).join(',');
    if (indice.grade.mapa.size !== grade.mapa.size || faces(indice.grade.grandes) !== faces(grade.grandes)) return `a grade do índice tem ${indice.grade.mapa.size} células e a da chapa tem ${grade.mapa.size}`;
    for (const [c, l] of grade.mapa) if (faces(indice.grade.mapa.get(c) ?? []) !== faces(l)) return `a célula ${c} da grade do índice não tem as faces que a chapa tem ali`;
  }
  return null;
}

/** chapaVistaDoEixo(indice, quadro, [u0, v0, u1, v1], caixa) -> { wMin, wMax, perto }
 *  A chapa vista do eixo do quadro: a profundidade dela (o menor e o maior w dos vértices), os registros das faces cuja caixa na vista
 *  toca o retângulo do contorno, na ordem da chapa, e, em `caixa` ([min, max], se dada), a caixa da chapa no espaço. Nos três eixos a
 *  caixa de cada face já está no índice; no quadro por vetor cada ponto é levado ao quadro pela mesma conta de `quadro.local`. */
function chapaVistaDoEixo(indice, q, [u0, v0, u1, v1], caixa) {
  const { eixo: e, u: qu, v: qv } = q;
  let wMin = Infinity, wMax = -Infinity; const perto = [];
  const min = caixa?.[0], max = caixa?.[1];
  if (q.identidade) {
    for (const g of indice.regs) {
      const a = g.a, b = g.b;
      if (caixa) for (let c = 0; c < 3; c++) { if (a[c] < min[c]) min[c] = a[c]; if (b[c] > max[c]) max[c] = b[c]; }
      if (a[e] < wMin) wMin = a[e]; if (b[e] > wMax) wMax = b[e];
      if (!(b[qu] < u0 - 1e-9 || a[qu] > u1 + 1e-9 || b[qv] < v0 - 1e-9 || a[qv] > v1 + 1e-9)) perto.push(g);
    }
    return { wMin, wMax, perto };
  }
  const E = q.eixos ?? null;
  for (const g of indice.regs) {
    let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
    for (const p of g.pts) {
      if (caixa) for (let c = 0; c < 3; c++) { if (p[c] < min[c]) min[c] = p[c]; if (p[c] > max[c]) max[c] = p[c]; }
      let w, lu, lv;
      if (E) { w = ponto(p, E[e]); lu = ponto(p, E[qu]); lv = ponto(p, E[qv]); } else { const l = q.local(p); w = l[e]; lu = l[qu]; lv = l[qv]; }
      if (w < wMin) wMin = w; if (w > wMax) wMax = w;
      if (lu < a0) a0 = lu; if (lu > a1) a1 = lu; if (lv < b0) b0 = lv; if (lv > b1) b1 = lv;
    }
    if (!(a1 < u0 - 1e-9 || a0 > u1 + 1e-9 || b1 < v0 - 1e-9 || b0 > v1 + 1e-9)) perto.push(g);
  }
  return { wMin, wMax, perto };
}

/** classificadorDeParede({ V, F, idsDaChapa, espessura, indice }) -> (id) => boolean
 *  Diz se uma face da chapa é parede (de outro vão ou da lateral da chapa) e não pele: uma face de pele tem do outro lado da chapa, na
 *  direção contrária à da normal e a até ALCANCE_DA_PELE espessuras, uma face de normal oposta; a parede tem ali o miolo da chapa.
 *  A busca da pele oposta passa pela grade do índice da chapa (`gradeDoIndice`; sem `indice`, um é montado aqui), e a face de área nula
 *  não é parede. A função devolvida vale enquanto o índice não é posto em dia de novo. */
export function classificadorDeParede({ V, F, idsDaChapa, espessura, indice = indiceDaChapa(V, F, idsDaChapa) }) {
  const alcance = ALCANCE_DA_PELE * espessura;
  const grade = gradeDoIndice(indice, espessura);
  const cel = (x) => Math.floor(x / grade.celula);
  const tem = (f, g, c, fim) => {
    if (g.id === f.id || ponto(g.n, f.n) > COS_DA_PELE_OPOSTA) return false;
    if (g.a[0] > Math.max(c[0], fim[0]) || g.b[0] < Math.min(c[0], fim[0]) || g.a[1] > Math.max(c[1], fim[1]) || g.b[1] < Math.min(c[1], fim[1]) || g.a[2] > Math.max(c[2], fim[2]) || g.b[2] < Math.min(c[2], fim[2])) return false;
    const d = [-f.n[0], -f.n[1], -f.n[2]];
    for (let k = 1; k + 1 < g.pts.length; k++) {
      const t = raioNoTriangulo(c, d, g.pts[0], g.pts[k], g.pts[k + 1]);
      if (t != null && t <= alcance) return true;
    }
    return false;
  };
  const memo = new Map();
  return (id) => {
    if (memo.has(id)) return memo.get(id);
    const f = indice.porId.get(id); let parede = false;
    if (f?.n) {
      const d = [-f.n[0], -f.n[1], -f.n[2]];
      const c = [0, 1, 2].map((k) => f.pts.reduce((s, p) => s + p[k], 0) / f.pts.length);
      const fim = [c[0] + d[0] * alcance, c[1] + d[1] * alcance, c[2] + d[2] * alcance];
      let pele = grade.grandes.some((g) => tem(f, g, c, fim));
      for (let i = cel(Math.min(c[0], fim[0])); !pele && i <= cel(Math.max(c[0], fim[0])); i++) for (let j = cel(Math.min(c[1], fim[1])); !pele && j <= cel(Math.max(c[1], fim[1])); j++) for (let k = cel(Math.min(c[2], fim[2])); !pele && k <= cel(Math.max(c[2], fim[2])); k++) {
        for (const g of grade.mapa.get(`${i},${j},${k}`) ?? []) if (tem(f, g, c, fim)) { pele = true; break; }
      }
      parede = !pele;
    }
    memo.set(id, parede);
    return parede;
  };
}

/** soltarParedes({ V, F, ids, idsDaChapa, espessura, tocaOPrisma, ehParede }) -> { paredes } | { motivo }
 *  As faces do trecho `ids` que são parede de outro vão (ou a lateral da chapa) e não pele (ver `classificadorDeParede`).
 *  Recusa o trecho sem parede nenhuma (o que impede as duas voltas é outra coisa) e o que tem parede que toca o prisma, porque então o
 *  vão corta a parede e ela tem de entrar na booleana. `tocaOPrisma(id)` diz se a face toca o prisma do vão. */
export function soltarParedes({ V, F, ids, idsDaChapa, espessura, tocaOPrisma, ehParede = classificadorDeParede({ V, F, idsDaChapa, espessura }) }) {
  const paredes = ids.filter((id) => ehParede(id));
  if (!paredes.length) return { motivo: 'o trecho não tem face de parede para tirar' };
  const toca = paredes.find((id) => tocaOPrisma(id));
  if (toca != null) return { motivo: `a face de parede ${toca} toca o prisma do vão, e então o corte a alcança` };
  return { paredes };
}

/** absorverTubos({ F, ids, idsDaChapa, ehParede }) -> { ids, tubos } | { motivo }
 *  O vão vizinho deixa na chapa um tubo de parede que liga as duas peles, e o trecho que o alcança pela metade tem a borda com voltas
 *  que passam de uma pele à outra pela parede. Aqui o trecho engole o tubo inteiro: das faces de parede que já tem, segue pelas que
 *  dividem um vértice com elas e são parede, e leva junto as faces de pele que dividem um vértice com o tubo, de modo que a borda
 *  do trecho volta a correr só pelas peles, longe do tubo; a parede que a borda ainda alcança entra na rodada seguinte. Recusa quando
 *  o trecho passa de FRACAO_MAXIMA_DA_VIZINHANCA da chapa. `ids` sai em ordem crescente. */
export function absorverTubos({ F, ids, idsDaChapa, ehParede, indice = null }) {
  /* as faces de cada vértice da chapa: as do índice da chapa, quando o corte o traz, ou montadas aqui, na ordem de `idsDaChapa` */
  let daFace = indice?.doVertice;
  if (!daFace) { daFace = new Map(); for (const id of idsDaChapa) for (const v of F.get(id).vs) { const l = daFace.get(v); if (l) l.push(id); else daFace.set(v, [id]); } }
  const trecho = new Set(ids); const tubos = new Set(); let fila = [];
  const semear = (id) => { if (tubos.has(id)) return; tubos.add(id); trecho.add(id); fila.push(id); };
  for (const id of ids) if (ehParede(id)) semear(id);
  for (let rodada = 0; ; rodada++) {
    for (let k = 0; k < fila.length; k++) {
      for (const v of F.get(fila[k]).vs) for (const n of daFace.get(v)) { trecho.add(n); if (ehParede(n)) semear(n); }
      if (trecho.size > FRACAO_MAXIMA_DA_VIZINHANCA * idsDaChapa.length) return { motivo: `o tubo de parede do vão vizinho leva a vizinhança a mais que ${FRACAO_MAXIMA_DA_VIZINHANCA * 100}% das ${idsDaChapa.length} faces da chapa` };
    }
    fila = [];
    /* a parede que a borda ainda alcança: a face do outro lado de uma aresta de borda */
    const dirigidas = new Set();
    for (const id of trecho) { const vs = F.get(id).vs; for (let k = 0; k < vs.length; k++) dirigidas.add(`${vs[k]}>${vs[(k + 1) % vs.length]}`); }
    for (const id of trecho) {
      const vs = F.get(id).vs;
      for (let k = 0; k < vs.length; k++) {
        const a = vs[k], b = vs[(k + 1) % vs.length];
        if (dirigidas.has(`${b}>${a}`)) continue;
        for (const n of daFace.get(b)) if (!trecho.has(n) && F.get(n).vs.some((v, q, vsn) => v === b && vsn[(q + 1) % vsn.length] === a) && ehParede(n)) semear(n);
      }
    }
    if (!fila.length || rodada > 50) break;
  }
  /* o poço: a volta de borda pequena (uma face, ou poucas, que ficou de fora no meio do trecho) fecha com as faces do outro lado dela */
  for (let rodada = 0; rodada < 5; rodada++) {
    const proximo = new Map(); const dirigidas = new Set();
    for (const id of trecho) { const vs = F.get(id).vs; for (let k = 0; k < vs.length; k++) dirigidas.add(`${vs[k]}>${vs[(k + 1) % vs.length]}`); }
    for (const id of trecho) { const vs = F.get(id).vs; for (let k = 0; k < vs.length; k++) { const a = vs[k], b = vs[(k + 1) % vs.length]; if (!dirigidas.has(`${b}>${a}`)) proximo.set(a, b); } }
    const vistos = new Set(); let tampou = false;
    for (const inicio of [...proximo.keys()].sort((x, y) => x - y)) {
      if (vistos.has(inicio)) continue;
      const volta = []; let c = inicio;
      while (c != null && !vistos.has(c)) { vistos.add(c); volta.push(c); c = proximo.get(c); }
      if (c !== inicio || volta.length > TAMANHO_DO_POCO) continue;
      const fora = new Set();
      for (let k = 0; k < volta.length; k++) {
        const a = volta[k], b = volta[(k + 1) % volta.length];
        for (const n of daFace.get(b)) if (!trecho.has(n) && F.get(n).vs.some((v, q, vsn) => v === b && vsn[(q + 1) % vsn.length] === a)) fora.add(n);
      }
      if (!fora.size || fora.size > TAMANHO_DO_POCO || FACES_POR_POCO * fora.size > trecho.size) continue;
      for (const n of fora) trecho.add(n);
      tampou = true;
    }
    if (!tampou) break;
  }
  return { ids: indice ? naOrdemDaChapa(indice, trecho) : idsDaChapa.filter((id) => trecho.has(id)), tubos: tubos.size };
}

/** A distância ao longo do raio (origem o, direção d) até o triângulo abc, ou null (Möller-Trumbore, só para a frente). */
function raioNoTriangulo(o, d, a, b, c) {
  const e1 = sub(b, a), e2 = sub(c, a); const p = cruz(d, e2); const det = ponto(e1, p);
  if (Math.abs(det) < 1e-18) return null;
  const s = sub(o, a); const u = ponto(s, p) / det;
  if (u < -1e-9 || u > 1 + 1e-9) return null;
  const q = cruz(s, e1); const v = ponto(d, q) / det;
  if (v < -1e-9 || u + v > 1 + 1e-9) return null;
  const t = ponto(e2, q) / det;
  return t > 1e-12 ? t : null;
}

/** andaimeDaCaixa(caixaNova, caixaVelha) -> { pontos, faces } | { motivo }
 *  Os limiares da booleana (a grade da Manifold, a solda dos vértices novos, o piso de área, o teto da correção) são frações da caixa
 *  dos sólidos que ela recebe. O trecho da vizinhança tem caixa menor que a da chapa, e a malha do corte mudaria com ela (no furgão, a
 *  grade ganhava 5 mm). Para a booleana ver a caixa de antes, o sólido ganha dois tetraedros pequenos, um em cada canto da caixa velha, sem
 *  nada em comum com o trecho: eles só alargam a caixa, saem da booleana como entraram e saem da peça depois. Sem andaime
 *  quando as caixas são a mesma; recusa quando um canto da caixa velha cai junto do trecho. */
export function andaimeDaCaixa(nova, velha) {
  const [minN, maxN] = nova; const [minV, maxV] = velha;
  if ([0, 1, 2].every((c) => minN[c] <= minV[c] && maxN[c] >= maxV[c])) return { pontos: [], faces: [] };
  const lado = Math.max(maxV[0] - minV[0], maxV[1] - minV[1], maxV[2] - minV[2]);
  /* a face do tetraedro tem de passar do piso de área da booleana (2e-9 do quadrado da caixa) com folga */
  const e = 2e-3 * lado;
  const pontos = []; const faces = [];
  for (const [canto, sinal] of [[minV, 1], [maxV, -1]]) {
    const n = pontos.length;
    const p = [canto, [canto[0] + sinal * e, canto[1], canto[2]], [canto[0], canto[1] + sinal * e, canto[2]], [canto[0], canto[1], canto[2] + sinal * e]];
    const [lo, hi] = extremosDos(p);
    if ([0, 1, 2].every((c) => lo[c] <= maxN[c] + e && hi[c] >= minN[c] - e)) return { motivo: `o canto ${texto2([canto[0], canto[1]])} da caixa da chapa fica junto do trecho da vizinhança, e o andaime que fixa a caixa da booleana tocaria nele` };
    const f = [[0, 2, 1], [0, 1, 3], [0, 3, 2], [1, 2, 3]].map((q) => q.map((k) => k + n));
    if (sinal < 0) for (const q of f) q.reverse();
    pontos.push(...p); faces.push(...f);
  }
  return { pontos, faces };
}

/* ---- as bordas do vão ---- */

/** As voltas de borda entre a parede e o resto da casca, cada uma uma lista de vértices; `faces` é a casca, `parede` o conjunto
 *  das faces da parede. Cada volta segue a aresta no sentido em que a face que não é parede a percorre. */
function voltasDaBorda(faces, parede) {
  const proximo = new Map();
  for (const [id, vs] of faces) {
    if (parede.has(id)) continue;
    for (let k = 0; k < vs.length; k++) proximo.set(`${vs[k]}>${vs[(k + 1) % vs.length]}`, [vs[k], vs[(k + 1) % vs.length]]);
  }
  const seguinte = new Map();
  for (const [id, vs] of faces) {
    if (!parede.has(id)) continue;
    for (let k = 0; k < vs.length; k++) {
      const a = vs[k], b = vs[(k + 1) % vs.length];
      if (proximo.has(`${b}>${a}`)) seguinte.set(b, a);
    }
  }
  const vistos = new Set(); const voltas = [];
  for (const inicio of [...seguinte.keys()].sort((a, b) => a - b)) {
    if (vistos.has(inicio)) continue;
    const volta = []; let c = inicio;
    while (c != null && !vistos.has(c)) { vistos.add(c); volta.push(c); c = seguinte.get(c); }
    if (c !== inicio) return null;
    voltas.push(volta);
  }
  return voltas;
}

/* ---- a operação ---- */

export function criarOperacoesAberturaPorContorno(servicos) {
  const { BLOCO, FAIXA_ESTENDIDA, BASE_ESTENDIDA, idDoPasso, grita, addV, addF, registraOrigem, resolverSelecao, textoDeclaracoes, subtrair, manifoldCarregada, erroDaCargaDaManifold } = servicos;
  const OP = 'aberturaPorContorno';
  const localDe = (i, id) => {
    if (id >= i * BLOCO && id < (i + 1) * BLOCO) return id - i * BLOCO;
    const base = BASE_ESTENDIDA + i * FAIXA_ESTENDIDA;
    return id >= base && id < base + FAIXA_ESTENDIDA ? BLOCO + id - base : null;
  };
  const proximoLocal = (ids, i, exceto = null) => { let m = -1; for (const id of ids) { if (exceto?.has(id)) continue; const k = localDe(i, id); if (k != null && k > m) m = k; } return m + 1; };

  /* A operação publicada tem a assinatura de todas, `(st, a, i)`; o corte é de `cortar`. */
  function abrir(st, a, i) {
    if (a.origemId == null) return grita(st, i, OP, 'origemId', `${OP} é sempre estrutural: origemId é obrigatório (a chapa cortada, a parede e a borda do vão são citadas por ele)`);
    if (!Number.isSafeInteger(a.origemId) || a.origemId < 0) return grita(st, i, OP, 'origemId', 'origemId precisa ser inteiro não-negativo');
    const declaracoes = st.declaracoesOrigem.get(a.origemId) ?? [];
    if (declaracoes.length > 1) return grita(st, i, OP, 'origemId', textoDeclaracoes(a.origemId, declaracoes));
    if (a.chapa == null) return grita(st, i, OP, 'chapa', "chapa é a seleção do sólido fechado que o vão corta, como { origem: { op: 'subdivisao', id } } de uma chapa com espessura");
    const quadro = quadroDaVista(Array.isArray(a.vista) ? a.vista.map((x) => st.num(x)) : a.vista);
    if (!quadro) return grita(st, i, OP, 'vista', `vista precisa ser 'x', 'y' ou 'z', o eixo ao longo do qual o contorno é projetado (na 'y' o ponto [u, v] é [x, z], na 'x' é [z, y] e na 'z' é [x, y]), ou um vetor [dx, dy, dz] não nulo, a direção de onde se olha (o desenho fica no plano perpendicular a ele, com u horizontal); veio ${JSON.stringify(a.vista)}`);
    const contorno = a.contorno;
    if (!contorno || typeof contorno !== 'object' || Array.isArray(contorno)) return grita(st, i, OP, 'contorno', 'contorno precisa ser { inicio: [u, v], trechos: [...] }, o de curva2d (reto, arco, arcoTangente, concordancia e spline), em metros na vista');
    let segmentosArco; let segmentosSpline;
    try {
      segmentosArco = a.segmentosArco == null ? SEGMENTOS_ARCO_PADRAO : st.num(a.segmentosArco);
      segmentosSpline = a.segmentosSpline == null ? undefined : st.num(a.segmentosSpline);
    } catch (e) { return grita(st, i, OP, 'segmentosArco', String(e.message)); }
    for (const [campo, n] of [['segmentosArco', segmentosArco], ['segmentosSpline', segmentosSpline]]) {
      if (n != null && (!Number.isInteger(n) || n < 1 || n > SEGMENTOS_MAXIMOS)) return grita(st, i, OP, campo, `${campo} precisa ser inteiro de 1 a ${SEGMENTOS_MAXIMOS}, e veio ${n}`);
    }
    if (a.sentido != null && a.sentido !== '+' && a.sentido !== '-') return grita(st, i, OP, 'sentido', `sentido só aceita '+' ou '-', o lado do eixo da vista de onde se olha a camada que o vão corta, num corpo que a reta do eixo atravessa mais de uma vez; veio ${JSON.stringify(a.sentido)}`);
    const sentido = a.sentido ?? null;
    if (a.limpezaFina != null && typeof a.limpezaFina !== 'boolean') return grita(st, i, OP, 'limpezaFina', 'limpezaFina só aceita true (a limpeza da costura não torna fina uma face de pele e divide a face com canto alinhado) ou false (a limpeza de antes); sem ela, true na vista por vetor oblíqua e false nos eixos x, y e z (e no vetor paralelo a um deles)');
    /* a limpeza fina: a fusão da costura recusa o que torna lasca uma face de pele saudável, e a face com três cantos alinhados se
       divide por uma diagonal. Na vista por vetor, o vão da quina precisa dela; nos eixos fica desligada por padrão, porque muda a
       malha de vãos já aceitos (no furgão, 2026-11-06, a grade ganhava 53 faces); declare true para adotá-la */
    const limpezaFina = a.limpezaFina ?? !quadro.alinhada;
    if (a.lente != null && typeof a.lente !== 'boolean') return grita(st, i, OP, 'lente', 'lente só aceita true (o pedaço retirado sai como sólido próprio) ou false');
    let recuoDeclarado = null;
    if (a.recuoDaLente != null) {
      if (!a.lente) return grita(st, i, OP, 'recuoDaLente', 'recuoDaLente recua a lente para dentro do vão, e o passo não declarou lente: true; declare a lente ou tire o recuo');
      try { recuoDeclarado = st.num(a.recuoDaLente); } catch (e) { return grita(st, i, OP, 'recuoDaLente', String(e.message)); }
      if (!Number.isFinite(recuoDeclarado) || recuoDeclarado < 0) return grita(st, i, OP, 'recuoDaLente', `recuoDaLente é a distância, em metro e zero ou mais, de que a volta da lente entra no vão a partir da borda; veio ${a.recuoDaLente}`);
    }
    const num = (x) => st.num(x);

    // ---- o desenho ----
    let poligono;
    try { poligono = contornoPorTrechos(contorno, { campo: 'contorno', num, segmentosArco, segmentosSpline }); } catch (e) {
      if (e instanceof ErroDeCurva) return grita(st, i, OP, e.campo, `${e.message}`);
      throw e;
    }
    const inicio = [num(contorno.inicio[0]), num(contorno.inicio[1])];
    const fim = fimDoContorno(contorno, num);
    const folga = Math.hypot(fim[0] - inicio[0], fim[1] - inicio[1]);
    if (folga > 1e-9) return grita(st, i, OP, 'contorno', `o contorno não fecha: o último trecho termina em ${texto2(fim)}, a ${mm(folga)} mm do início ${texto2(inicio)}, e o vão fecharia por um reto que ninguém desenhou; termine o último trecho no início (por exemplo { reto: inicio }, ou o arco que volta a ele)`);
    const diagnostico = diagnosticarContorno(poligono);
    if (diagnostico) return grita(st, i, OP, 'contorno', `o contorno se cruza: ${diagnostico.mensagem.replace(/\[(-?[\d.e-]+), (-?[\d.e-]+)\]/g, (_, u, v) => texto2([Number(u), Number(v)]))}; o vão precisa de um contorno simples, que não toque a si mesmo`);
    const erros = errosDosBicos(contorno, { num, segmentosArco, segmentosSpline });
    const pior = erros.reduce((m, e) => (e.erro > (m?.erro ?? -1) ? e : m), null);
    if (pior && pior.erro >= ERRO_MAXIMO_DO_BICO) {
      const piso = pisoDeSegmentos(contorno, { num, segmentosArco, segmentosSpline });
      const conserto = piso.arco != null
        ? `o piso deste contorno é segmentosArco ${piso.arco}${segmentosSpline != null ? ` (com segmentosSpline ${segmentosSpline})` : ''}`
        : piso.spline != null ? `o piso deste contorno é segmentosSpline ${piso.spline} (com segmentosArco ${segmentosArco})` : 'nem segmentosArco nem segmentosSpline sozinhos chegam lá; suba os dois';
      return grita(st, i, OP, 'segmentosArco', `o bico em ${texto2(pior.p)} sai com ${fmt(pior.discretizado)} graus contra ${fmt(pior.desenhado)} desenhados (diferença de ${fmt(pior.erro)}, acima dos ${ERRO_MAXIMO_DO_BICO} graus do gate de forma): a corda do primeiro segmento da curva que forma o bico se afasta da tangente dela; ${conserto}`);
    }

    /* A SIMETRIA. Com `simetria: 'x'`, o vão declarado num lado do plano x = 0 sai também no outro: o mesmo contorno, espelhado, corta
       a chapa que o primeiro corte deixou, pela mesma vista espelhada (na vista 'x', o sentido oposto; na vista por vetor, o vetor
       com dx trocado de sinal). Sem a declaração, o passo corta só o vão desenhado, como sempre, mesmo na chapa com simetria. */
    if (a.simetria != null && a.simetria !== 'x') return grita(st, i, OP, 'simetria', `simetria só aceita 'x' (o vão declarado num lado do plano x = 0 sai também no outro, espelhado), e veio ${JSON.stringify(a.simetria)}`);
    const simetria = a.simetria ?? null;
    if (simetria && a.vista === 'x' && sentido === null) return grita(st, i, OP, 'sentido', "com simetria: 'x' na vista 'x', o prisma do contorno atravessa o plano de simetria e o vão espelhado é o mesmo prisma; declare sentido ('+' ou '-'), o lado da chapa que o vão declarado corta, e a simetria corta o outro");

    // ---- a chapa vista do eixo ----
    const wasm = manifoldCarregada();
    if (!wasm) return grita(st, i, OP, null, `${OP} precisa da biblioteca Manifold, que não carregou: ${erroDaCargaDaManifold()?.message ?? 'motivo desconhecido'}`);
    const antes = st.orfaos.length;
    const selecao = resolverSelecao(st, a.chapa, OP, i);
    if (st.orfaos.length > antes) return;
    const idsDaChapa = [...selecao.faces].sort((x, y) => x - y);
    if (!idsDaChapa.length) return grita(st, i, OP, 'chapa', 'a seleção da chapa não tem face nenhuma');
    const vaos = [{ quadro, poligono, sentido, vista: a.vista }];
    /* o vão que chega perto do plano recusa antes do corte, em `cortar`, pela borda prevista na chapa */
    if (simetria) vaos.push(espelhoDoContorno(a.vista, quadro, poligono, sentido, (x) => st.num(x)));
    const corte = cortar(st, a, i, { wasm, limpezaFina, recuoDeclarado, idsDaChapa, vaos });
    if (corte?.ok) registraOrigem(st, i, OP, a.origemId, corte.registro);
  }

  /* O corte de um vão: o prisma do polígono na vista, a booleana sobre a chapa (ou o trecho dela em volta), a limpeza da costura e as
     bordas. Devolve { ok, registro } para o passo registrar a origem, ou o grito. `chapaInteiraPor` é só da rede: o motivo com que o
     vão, recusado no trecho recortado, é refeito na chapa inteira. */
  function cortar(st, a, i, { wasm, limpezaFina, recuoDeclarado, idsDaChapa, vaos }, chapaInteiraPor = null) {
    /* `vaos` é o vão desenhado e, com a simetria, o espelhado: { quadro, poligono, sentido, vista } cada um. Os dois prismas vão juntos
       à mesma booleana, porque os ids dos vértices novos são os do bloco do passo, e as bordas se separam pelo lado do plano. */
    const { quadro, poligono, vista } = vaos[0];
    const { eixo, u: iu, v: iv } = quadro;
    const minDaChapa = [Infinity, Infinity, Infinity], maxDaChapa = [-Infinity, -Infinity, -Infinity];
    const lidos = [];
    /* o índice da chapa: o da execução, posto em dia pelo que os passos desde o último corte mudaram, ou montado agora */
    const chapa = chapaGuardada(st, i, idsDaChapa);
    /* com a leitura do passo registrada (a leitura 'conferido'), o índice reaproveitado é conferido contra um montado do zero: a
       diferença é de um passo que mudou a chapa sem que a procedência dissesse */
    if (st.leitura && chapa.reaproveitado) {
      const diferenca = divergenciaDoIndice(chapa, st.V, st.F, idsDaChapa);
      if (diferenca) {
        delete st[GUARDA_DA_CHAPA];
        return grita(st, i, OP, 'chapa', `o índice da chapa guardado por um corte anterior não confere com a chapa de agora: ${diferenca}. Algum passo antes deste mudou a chapa sem que a procedência registrasse a face ou o vértice: a declaração de escrita da operação dele (ESCRITA_DAS_OPERACOES, em nucleo.js) ou a soma do que ela altera no lugar (somas-do-rastreio.js) deixa a mudança de fora. O vão não foi cortado; conserte a declaração, e não a receita`);
      }
    }
    /* os dois vãos vistos do mesmo eixo, de lados opostos (a vista 'x', ou o vetor só em x): a direção de onde cada um olha, com o
       sentido, é oposta à do outro, e os dois prismas cobrem a mesma região do desenho */
    const deOndeOlha = (vao) => { const l = [0, 0, 0]; l[vao.quadro.eixo] = vao.sentido === '-' ? -1 : 1; return vao.quadro.mundo(l); };
    const mesmoEixo = vaos.length > 1 && ponto(deOndeOlha(vaos[0]), deOndeOlha(vaos[1])) < -1 + 1e-9;
    let distanciaAoPlano = null; let ladoDoDeclarado = 1;
    for (const [k, vao] of vaos.entries()) {
      const q = vao.quadro; const P = vao.poligono;
      const { eixo: e, u: qu, v: qv } = q;
      const Vq = noQuadro(st.V, q);
      /* a chapa vista do eixo: a profundidade dela, a caixa dela, e as faces que tocam a caixa do contorno na vista, as únicas que a
         conferência da projeção e a espessura medem (nenhuma outra face cruza um ponto nem um lado do contorno). Sai do índice da
         chapa, que guarda a caixa de cada face, e não de uma passada pelos mapas da peça */
      const [u0, v0, u1, v1] = [Math.min(...P.map((p) => p[0])), Math.min(...P.map((p) => p[1])), Math.max(...P.map((p) => p[0])), Math.max(...P.map((p) => p[1]))];
      const { wMin, wMax, perto } = chapaVistaDoEixo(chapa, q, [u0, v0, u1, v1], k === 0 ? [minDaChapa, maxDaChapa] : null);
      const proximas = new Map();
      for (const g of perto) proximas.set(g.id, st.F.get(g.id).vs);
      const projecao = conferirProjecao(st.V, proximas, P, q, vao.sentido);
      if (projecao.recusa) return grita(st, i, OP, 'contorno', k === 0 ? projecao.recusa : `no vão espelhado pela simetria: ${projecao.recusa}`);
      if (mesmoEixo && projecao.corte == null) return grita(st, i, OP, 'simetria', `com simetria: 'x' na vista ${q.nome}, o vão espelhado é visto do mesmo eixo que o declarado, do lado oposto, e a reta do eixo atravessa a chapa uma vez só nos pontos do contorno: a chapa não tem o outro lado do plano x = 0, e o prisma espelhado seria o mesmo do declarado; tire a simetria do passo (o vão declarado já é o único desta chapa nesta vista)`);
      if (k === 0 && vaos.length > 1) {
        /* A FOLGA DO PLANO. A borda prevista (onde a reta de cada ponto do contorno cruza a camada que o vão corta) fica a mais da maior
           entre 1 mm e a espessura da chapa do plano x = 0: mais perto, a limpeza da costura funde as bordas dos dois vãos (medido na
           cúpula da prova, 2026-11-16: a 0,2 mm do plano os dois vãos se fundiam, de 0,3 mm em diante saíam separados) */
        const xs = projecao.prevista.map(([pu, pv, w]) => { const l = [0, 0, 0]; l[qu] = pu; l[qv] = pv; l[e] = w; return q.mundo(l)[0]; });
        const xMin = Math.min(...xs), xMax = Math.max(...xs);
        const folgaDoPlano = Math.max(FOLGA_DO_PLANO, espessuraVistaDoEixo(st.V, projecao.corte == null ? proximas : new Map([...proximas].filter(([, vs]) => projecao.naCamada(vs))), P, q) ?? 0);
        distanciaAoPlano = xMin > 0 ? xMin : xMax < 0 ? -xMax : 0; ladoDoDeclarado = xMin > 0 ? 1 : -1;
        if (!(xMin > folgaDoPlano || xMax < -folgaDoPlano)) return grita(st, i, OP, 'simetria', `com simetria: 'x', o vão declarado precisa ficar de um lado só do plano x = 0, a mais de ${mm(folgaDoPlano)} mm dele (a maior entre ${mm(FOLGA_DO_PLANO)} mm e a espessura da chapa: mais perto, a limpeza da costura funde as bordas dos dois vãos), e a borda prevista na chapa vai de x ${mm(xMin)} a ${mm(xMax)} mm; afaste o contorno do plano, ou, se o vão toca ou cruza o plano, desenhe-o inteiro sem simetria`);
      }
      const margem = 0.25 * (wMax - wMin) + 1e-3;
      /* com a camada, o prisma vai de fora da chapa, do lado de quem olha, até o plano entre a primeira camada e a seguinte */
      let de = projecao.corte != null && vao.sentido === '+' ? projecao.corte : wMin - margem;
      let ate = projecao.corte != null && vao.sentido === '-' ? projecao.corte : wMax + margem;
      /* na vista 'x' com simetria os dois prismas param no mesmo plano entre as camadas: cada um recua um milésimo da profundidade da
         chapa, para não dividirem a tampa na booleana */
      if (mesmoEixo && projecao.corte != null) { const recuo = 1e-3 * (wMax - wMin); if (vao.sentido === '+') de += recuo; else ate -= recuo; }
      const facesDaCamada = projecao.corte == null ? proximas : new Map([...proximas].filter(([, vs]) => projecao.naCamada(vs)));
      let prismaDoVao;
      try { prismaDoVao = prismaDoContorno(P, q, de, ate); } catch (e) {
        if (e instanceof ErroDePerfil) return grita(st, i, OP, 'contorno', e.message);
        throw e;
      }
      lidos.push({ ...vao, Vq, proximas, de, ate, facesDaCamada, prisma: prismaDoVao });
    }
    const { facesDaCamada } = lidos[0];
    const proximas = lidos.length === 1 ? lidos[0].proximas : new Map(lidos.flatMap((l) => [...l.proximas]));
    const prisma = juntarSolidos(lidos.map((l) => l.prisma));
    /* o piso de área da booleana, 2e-9 do quadrado do tamanho da chapa: o canto e a face abaixo de dez pisos se fundem */
    const escala = Math.max(...[0, 1, 2].map((c) => maxDaChapa[c] - minDaChapa[c]));
    const piso = 2e-9 * escala * escala;
    /* o piso da divisão é o do gate de malha, que mede a área do triângulo contra o maior raio da peça inteira, e não da chapa: 2e-9 dele */
    /* só a limpeza fina divide faces, e só ela percorre os vértices da peça inteira atrás do raio */
    let pisoDaDivisao = 0;
    if (limpezaFina) { let raioDaPeca = 0; for (const p of st.V.values()) raioDaPeca = Math.max(raioDaPeca, Math.hypot(p[0], p[1], p[2])); pisoDaDivisao = 2e-9 * raioDaPeca * raioDaPeca; }

    /* A VIZINHANÇA. A booleana solda, confere e remonta toda face que recebe, e a chapa de um corpo tem centenas de milhares delas
       para um vão que ocupa um canto: ela recebe só o trecho da chapa em volta do vão, fechado por uma banda que liga as duas peles
       (e que sai da peça depois), e o resto da chapa fica como está, com os mesmos ids. Quando o trecho não fecha por uma banda de
       duas voltas, ou passa de metade da chapa, a booleana vê a chapa inteira, como antes. */
    const topo = BLOCO + FAIXA_ESTENDIDA;
    /* a face toca o prisma quando a projeção dela no desenho encosta no contorno (o prisma atravessa a chapa de lado a lado) */
    const espessuraDaChapa = () => espessuraVistaDoEixo(st.V, facesDaCamada, poligono, quadro);
    const tocaOPrisma = (id) => lidos.some(({ proximas: perto, quadro: q, Vq, poligono: P }) => {
      const vs = perto.get(id);
      return vs != null && projecaoToca(vs.map((v) => { const l = q.identidade ? st.V.get(v) : Vq.get(v); return [l[q.u], l[q.v]]; }), P, TOQUE_NO_PRISMA);
    });
    const viz = chapaInteiraPor ? { motivo: chapaInteiraPor } : vizinhancaDoVao({ V: st.V, F: st.F, idsDaChapa, proximas, pontosDoPrisma: prisma.pontos, caixaDaChapa: [minDaChapa, maxDaChapa], espessura: espessuraDaChapa, tocaOPrisma, indice: chapa });
    const recortada = !viz.motivo;
    const idsPerto = recortada ? viz.ids : idsDaChapa;
    /* no fim da faixa do passo, abaixo do prisma: a banda e as faces do andaime (e os vértices dele), que saem da peça depois do corte */
    const nAndaime = recortada ? viz.andaime.faces.length : 0;
    const nDaBanda = recortada ? viz.banda.length + nAndaime : 0;
    const idPB = (g) => idDoPasso(i, topo - prisma.faces.length - nDaBanda + g);
    const idPA = (g) => idDoPasso(i, topo - prisma.pontos.length - (recortada ? viz.andaime.pontos.length : 0) + g);
    const idsDaBanda = recortada ? Array.from({ length: nDaBanda }, (_, g) => idPB(g)) : [];
    const tirarBanda = () => {
      for (const f of idsDaBanda) { st.F.delete(f); st.consumidas.delete(f); st.pedacosDe.delete(f); }
      if (recortada) viz.andaime.pontos.forEach((_, g) => st.V.delete(idPA(g)));
    };
    /* a cópia da vizinhança antes do corte, para a lente: o trecho da chapa e a banda */
    const vsDaVizinhanca = [...idsPerto.map((id) => [...st.F.get(id).vs]), ...(recortada ? viz.banda : [])];
    const vertDaVizinhanca = [...new Set(vsDaVizinhanca.flat())].sort((x, y) => x - y);
    const indiceDaVizinhanca = new Map(vertDaVizinhanca.map((v, k) => [v, k]));
    /* com o andaime da caixa, para a Manifold medir a tolerância dela na caixa da chapa inteira, como antes do recorte */
    const andaimeDaLente = recortada ? viz.andaime : { pontos: [], faces: [] };
    const copia = a.lente ? {
      pontos: [...vertDaVizinhanca.map((v) => [...st.V.get(v)]), ...andaimeDaLente.pontos],
      faces: [...vsDaVizinhanca.map((vs) => vs.map((v) => indiceDaVizinhanca.get(v))), ...andaimeDaLente.faces.map((f) => f.map((k) => vertDaVizinhanca.length + k))],
      liso: [...idsPerto.map((id) => st.F.get(id).liso), ...(recortada ? viz.banda : []).map(() => undefined), ...andaimeDaLente.faces.map(() => undefined)],
    } : null;

    /* a lente sai da Manifold aqui, antes de o corte mexer na peça: a recusa dela não deixa a chapa cortada pela metade */
    const noPoligono = (P, qd = quadro) => (p) => { const l = qd.local(p); return P.some((q) => Math.hypot(l[qd.u] - q[0], l[qd.v] - q[1]) <= NO_POLIGONO); };
    const noDesenhoDe = lidos.map((l) => noPoligono(l.poligono, l.quadro));
    const noDesenho = noDesenhoDe.length === 1 ? noDesenhoDe[0] : (p) => noDesenhoDe.some((f) => f(p));
    let lenteCalculada = null;
    let recuoDaLente = null;
    if (copia) {
      /* a lente recuada: a interseção da chapa com o prisma do contorno recuado, de modo que a volta dela fica além da perna da
         aba que o friso dobra na borda, e a pele dela continua sobre a da chapa */
      if (recuoDeclarado != null) recuoDaLente = recuoDeclarado;
      else {
        const e = espessuraVistaDoEixo(st.V, facesDaCamada, poligono, quadro);
        if (e == null) return grita(st, i, OP, 'recuoDaLente', 'a espessura da chapa no contorno não se mede pela reta do eixo, e o recuo padrão da lente depende dela; declare recuoDaLente em metro');
        recuoDaLente = RECUO_PADRAO_DA_LENTE * e;
      }
      const recuados = lidos.map((l) => recuarPoligono(l.poligono, recuoDaLente));
      const recuado = recuados[0];
      if (recuado.erro) return grita(st, i, OP, 'recuoDaLente', `a lente não cabe no vão: ${recuado.erro}; reduza recuoDaLente (o recuo de 0 deixa a lente do tamanho do vão)`);
      const naoCabe = recuados.find((x) => x.erro);
      if (naoCabe) return grita(st, i, OP, 'recuoDaLente', `a lente não cabe no vão espelhado pela simetria: ${naoCabe.erro}; reduza recuoDaLente`);
      let r;
      try { const prismaDaLente = recuoDaLente > 0 ? juntarSolidos(lidos.map((l, k) => prismaDoContorno(recuados[k].poligono, l.quadro, l.de, l.ate))) : prisma; r = intersecaoNaManifold(wasm, [copia, prismaDaLente], extremosDos([minDaChapa, maxDaChapa, ...prismaDaLente.pontos])); } catch (e) { return grita(st, i, OP, 'lente', `a lente não saiu: ${e.message}`); }
      const facesL = new Map(r.faces.map((f, k) => [k, f.vs]));
      const paredeL = new Set(r.faces.map((f, k) => (f.solido === 1 ? k : -1)).filter((k) => k >= 0));
      const costuraL = new Set([...paredeL].flatMap((k) => facesL.get(k)));
      const naVoltaDe = lidos.map((l, k) => noPoligono(recuados[k].poligono, l.quadro));
      const naVoltaDaLente = naVoltaDe.length === 1 ? naVoltaDe[0] : (p) => naVoltaDe.some((f) => f(p));
      const fixosL = new Set([...costuraL].filter((v) => naVoltaDaLente(r.pontos[v])));
      const limpaL0 = limparCostura({ pos: (v) => r.pontos[v], faces: facesL, costura: costuraL, fixos: fixosL, piso, parede: paredeL, guardaDeFina: limpezaFina });
      const limpaL = tirarValenciaDois(fundirLascas({ pos: (v) => r.pontos[v], faces: limpaL0.faces, costura: costuraL, parede: paredeL, piso }).faces);
      /* a face da lente com três cantos alinhados se divide como a da chapa; a parte nova leva a face de origem da primeira */
      const origemDaParte = new Map();
      if (limpezaFina) {
        let proxima = Math.max(-1, ...limpaL.faces.keys()) + 1;
        for (const [k, partes] of dividirCantosRetos({ pos: (v) => r.pontos[v], faces: limpaL.faces, limite: pisoDaDivisao })) {
          limpaL.faces.set(k, partes[0]);
          for (const vs of partes.slice(1)) { limpaL.faces.set(proxima, vs); origemDaParte.set(proxima, k); proxima++; }
        }
      }
      lenteCalculada = { r, limpaL, origemDaParte };
    }

    // ---- o corte: o prisma entra no fim da faixa do passo, a booleana o tira da chapa, e ele sai ----
    const idPV = (g) => idDoPasso(i, topo - prisma.pontos.length + g);
    const idPF = (g) => idDoPasso(i, topo - prisma.faces.length + g);
    prisma.pontos.forEach((p, g) => addV(st, idPV(g), p));
    prisma.faces.forEach((f, g) => addF(st, idPF(g), f.map(idPV)));
    if (recortada) {
      viz.andaime.pontos.forEach((p, g) => addV(st, idPA(g), p));
      [...viz.banda, ...viz.andaime.faces.map((f) => f.map(idPA))].forEach((vs, g) => addF(st, idPB(g), vs));
    }
    const doPrisma = new Set(prisma.faces.map((_, g) => idPF(g)));
    const tirarPrisma = () => {
      for (const f of doPrisma) { st.F.delete(f); st.consumidas.delete(f); }
      for (let g = 0; g < prisma.pontos.length; g++) st.V.delete(idPV(g));
      tirarBanda();
    };
    const antesDoCorte = st.orfaos.length;
    /* a chapa vai à booleana pelas faces já resolvidas, e não pela seleção de novo: resolvida aqui, uma seleção que pega a peça
       inteira (`tudo`) pegaria também o prisma */
    subtrair(st, { origemId: a.origemId, solidos: [{ f: [...idsPerto, ...idsDaBanda] }, { f: [...doPrisma] }] }, i);
    if (st.orfaos.length > antesDoCorte) {
      /* a rede: o trecho recortado que a booleana recusa por dentro não deixa a peça órfã, o vão é refeito na chapa inteira com o motivo no registro */
      if (recortada) {
        const recusa = st.orfaos[antesDoCorte].motivo;
        st.orfaos.length = antesDoCorte;
        tirarPrisma();
        return cortar(st, a, i, { wasm, limpezaFina, recuoDeclarado, idsDaChapa, vaos }, `a booleana recusou o trecho recortado (${recusa.slice(0, 160)}), e o vão foi refeito na chapa inteira`);
      }
      for (const o of st.orfaos.slice(antesDoCorte)) { o.op = OP; o.ref = o.ref === 'solidos' || o.ref === 'solidos[0]' ? 'chapa' : o.ref; o.motivo = `o corte da chapa pela booleana recusou: ${o.motivo}`; }
      tirarPrisma();
      return;
    }
    const registros = st.origens.get(a.origemId);
    const doCorte = registros.pop();
    if (!registros.length) st.origens.delete(a.origemId);
    for (const f of doPrisma) st.consumidas.delete(f);
    for (let g = 0; g < prisma.pontos.length; g++) st.V.delete(idPV(g));
    /* a banda existiu só para a booleana ver um sólido fechado: sai da peça, e das faces do corte */
    tirarBanda();
    const daBanda = new Set(idsDaBanda);
    doCorte.faces = doCorte.faces.filter((f) => !daBanda.has(f));

    /* a parede: o que sobrou das laterais do prisma (a face que guardou o id dele e os pedaços dela), com id novo depois dos pedaços */
    const daParede = (f) => doPrisma.has(f) || doPrisma.has(st.pedacosDe.get(f));
    let proximaFace = proximoLocal(st.F.keys(), i, doPrisma);
    const renumerada = new Map();
    for (const f of doCorte.faces.filter((id) => doPrisma.has(id)).sort((x, y) => x - y)) {
      const face = st.F.get(f); const novo = idDoPasso(i, proximaFace++);
      st.F.delete(f); face.id = novo; st.F.set(novo, face); renumerada.set(f, novo);
    }
    const facesDoCorte = doCorte.faces.map((f) => renumerada.get(f) ?? f);
    const parede = new Set(doCorte.faces.filter(daParede).map((f) => renumerada.get(f) ?? f));
    for (const [pedaco, pai] of [...st.pedacosDe]) if (doPrisma.has(pai)) st.pedacosDe.delete(pedaco);

    // ---- a limpeza da costura ----
    const costura = new Set([...parede].flatMap((f) => st.F.get(f).vs));
    const fixos = new Set([...costura].filter((v) => noDesenho(st.V.get(v))));
    const posDaPeca = (v) => st.V.get(v);
    const limpa = limparCostura({ pos: posDaPeca, faces: new Map(facesDoCorte.map((f) => [f, st.F.get(f).vs])), costura, fixos, piso, parede, guardaDeFina: limpezaFina });
    const antesDaFusao = new Map([...limpa.fundidos.keys()].map((v) => [v, [...st.V.get(v)]]));
    /* na fusão de lascas fica a face de antes do passo, que guarda a identidade; entre duas do mesmo tipo, a vizinha */
    const lascas = fundirLascas({ pos: posDaPeca, faces: limpa.faces, costura, parede, piso, preferir: (outra, lasca) => (localDe(i, outra) != null && localDe(i, lasca) == null ? lasca : outra) });
    const valencia = tirarValenciaDois(lascas.faces, new Set(recortada ? viz.voltas.flat() : []));
    /* o rastreio declarado do retrato: abaixo só as faces de `valencia.faces` (e as que se dividem a partir delas) têm o `vs` reescrito no lugar; o que se cria, apaga ou renumera o despacho vê pelo mapa. Esta soma e a da booleana de dentro (`nucleoBooleano`, que soma os operandos dela) se COBREM: as faces reescritas aqui são operando da booleana ou criadas neste passo, então tirar só uma das duas não muda o resultado e tirar as duas faz a chapa de prova reprovar (teste de injeção em `rastreio-ataque.test.ts`). */
    somarFacesTocadas(st, 'abertura', valencia.faces.keys());
    const tocados = new Set([...limpa.faces.values(), ...facesDoCorte.map((f) => st.F.get(f).vs)].flat());
    for (const f of [...limpa.removidas, ...lascas.removidas, ...valencia.removidas]) {
      st.F.delete(f); parede.delete(f); st.pedacosDe.delete(f);
      if (localDe(i, f) == null) st.consumidas.set(f, { passo: i, op: OP });
    }
    for (const [f, vs] of valencia.faces) {
      const face = st.F.get(f);
      if (face.vs.length !== vs.length || face.vs.some((v, k) => v !== vs[k])) { face.vs = melhorInicio(posDaPeca, vs); face.tinta = []; }
    }
    /* o canto alinhado que a limpeza não pode fundir (o vértice da vizinha) divide a face por uma diagonal, para o adaptador não cortar nele uma orelha sem área */
    let divisoes = 0;
    for (const [f, partes] of limpezaFina ? dividirCantosRetos({ pos: posDaPeca, faces: valencia.faces, limite: pisoDaDivisao }) : []) {
      const face = st.F.get(f);
      face.vs = melhorInicio(posDaPeca, partes[0]); face.tinta = [];
      for (const vs of partes.slice(1)) {
        const novo = idDoPasso(i, proximaFace++);
        addF(st, novo, melhorInicio(posDaPeca, vs));
        const nf = st.F.get(novo);
        nf.cor = face.cor; nf.material = face.material; nf.parte = face.parte; nf.liso = face.liso; nf.solido = face.solido;
        if (st.parteAtribuidaEm?.has(f)) st.parteAtribuidaEm.set(novo, st.parteAtribuidaEm.get(f));
        (st.pedacosDe ??= new Map()).set(novo, f);
        if (parede.has(f)) parede.add(novo);
        facesDoCorte.push(novo);
        divisoes++;
      }
    }
    /* só as faces do corte usam um vértice tocado, a não ser os da borda da vizinhança, que a face de fora dela também usa e que a face
       da borda, que a booleana não tocou, mantém */
    const usados = new Set(); for (const f of facesDoCorte) { const face = st.F.get(f); if (face) for (const v of face.vs) usados.add(v); }
    for (const v of tocados) if (!usados.has(v)) st.V.delete(v);
    /* a costura deste vão a menos que a fusão de uns décimos de milímetro da borda de um vão aberto antes: a limpeza funde os vértices
       dela, a borda registrada do outro vão perde vértices (o friso nela quebra) e a tira de chapa entre os dois sai lasca */
    for (const antes of st.aberturas ?? []) {
      const perdidos = [...antes.borda.fora, ...antes.borda.dentro].filter((v) => !st.V.has(v)).length;
      if (perdidos) return grita(st, i, OP, 'contorno', `a costura deste vão chega tão perto da borda do vão do passo ${antes.passo} que a limpeza fundiu ${perdidos} vértices dela e a borda dele ficou sem os pontos que registrou: a folga entre os dois vãos medida na bateria (2026-11-06) é de 0,3 mm no mínimo, e abaixo de 1 mm a tira de chapa entre eles já é fina; afaste o contorno do vão vizinho, ou desenhe os dois como um vão só`);
    }
    const facesPerto = facesDoCorte.filter((f) => st.F.has(f)).sort((x, y) => x - y);
    /* a borda da vizinhança saiu da booleana como entrou: cada aresta dela está nas faces do corte, e o recorte não deixou fenda */
    if (recortada) {
      const arestas = new Set();
      for (const f of facesPerto) { const vs = st.F.get(f).vs; for (let k = 0; k < vs.length; k++) arestas.add(`${vs[k]}>${vs[(k + 1) % vs.length]}`); }
      const perdidas = viz.bordas.filter(([x, y]) => !arestas.has(`${x}>${y}`)).length;
      if (perdidas) return grita(st, i, OP, 'chapa', `o corte alcançou a borda da vizinhança recortada da chapa (${perdidas} arestas dela mudaram, de ${viz.bordas.length}) e abriu uma fenda entre o trecho cortado e o resto da chapa; o vão passa da vizinhança que a operação recorta, e o recorte deveria ter coberto o prisma com folga`);
    }
    /* a chapa cortada inteira: o que a booleana não viu, como estava, e o trecho cortado */
    const dentroDaVizinhanca = new Set(idsPerto);
    const facesDaChapaCortada = recortada ? [...idsDaChapa.filter((f) => !dentroDaVizinhanca.has(f)), ...facesPerto].sort((x, y) => x - y) : facesPerto;
    /* o quanto a fusão mexeu na superfície: a distância de cada vértice que saiu às faces que ficaram em volta do que ficou */
    let desvioDaFusao = 0;
    for (const [sai, p] of antesDaFusao) {
      const fica = limpa.fundidos.get(sai);
      let d = Infinity;
      for (const f of facesPerto) {
        const vs = st.F.get(f).vs;
        if (!vs.includes(fica)) continue;
        for (let k = 1; k + 1 < vs.length; k++) d = Math.min(d, distanciaAoTriangulo(p, st.V.get(vs[0]), st.V.get(vs[k]), st.V.get(vs[k + 1])));
      }
      if (Number.isFinite(d)) desvioDaFusao = Math.max(desvioDaFusao, d);
    }

    // ---- as bordas: a de fora é a que encosta na face externa de uma chapa por subdivisão, ou a voltada para o eixo ----
    const casca = new Map(facesPerto.map((f) => [f, st.F.get(f).vs]));
    const voltas = voltasDaBorda(casca, parede);
    const nVoltas = 2 * lidos.length;
    if (lidos.length > 1 && (!voltas || voltas.length !== nVoltas)) return grita(st, i, OP, 'simetria', `com simetria: 'x', o corte deixou ${voltas ? `${voltas.length} borda${voltas.length === 1 ? '' : 's'}` : 'uma borda que não fecha'} em vez das quatro dos dois vãos: a borda prevista do vão declarado fica a ${mm(distanciaAoPlano ?? 0)} mm do plano x = 0, e a limpeza da costura juntou as bordas dele às do vão espelhado; afaste o contorno do plano, ou desenhe o vão inteiro sem simetria`);
    if (!voltas || voltas.length !== nVoltas) return grita(st, i, OP, 'chapa', `o corte deixou ${voltas ? `${voltas.length} borda${voltas.length === 1 ? '' : 's'}` : 'uma borda que não fecha'} em vez das duas de uma chapa (a de fora e a de dentro); confira que a chapa é uma chapa com espessura que o contorno atravessa uma vez`);
    const externas = new Set();
    for (const regs of st.origens.values()) for (const r of regs) if (r.op === 'subdivisao' && Array.isArray(r.externa)) for (const f of r.externa) externas.add(f);
    const raizDe = (f) => { let x = f; while (st.pedacosDe.has(x)) x = st.pedacosDe.get(x); return x; };
    const facesDaVolta = (volta) => { const s = new Set(volta); return facesPerto.filter((f) => !parede.has(f) && st.F.get(f).vs.some((v) => s.has(v))); };
    const naExterna = (volta) => facesDaVolta(volta).some((f) => externas.has(raizDe(f)));
    /* com a simetria, cada volta é do vão cujo desenho ela segue (na vista 'x' e no vetor só em x os dois desenhos coincidem, e decide
       o lado do plano, o da borda prevista do declarado) */
    const voltasDe = lidos.map(() => []);
    if (lidos.length === 1) voltasDe[0].push(...voltas);
    else {
      for (const volta of voltas) {
        const xm = volta.reduce((t, v) => t + st.V.get(v)[0], 0) / volta.length;
        const conta = noDesenhoDe.map((f) => volta.filter((v) => f(st.V.get(v))).length);
        const k = conta[0] !== conta[1] ? (conta[0] > conta[1] ? 0 : 1) : ((xm > 0) === (ladoDoDeclarado > 0) ? 0 : 1);
        voltasDe[k].push(volta);
      }
      const torta = voltasDe.findIndex((vs) => vs.length !== 2);
      if (torta >= 0) return grita(st, i, OP, 'simetria', `o corte com simetria deixou ${voltasDe[0].length} bordas no vão declarado e ${voltasDe[1].length} no espelhado, em vez de duas em cada; o vão declarado precisa ficar de um lado só do plano x = 0, sem tocar o espelho dele`);
      for (const [k, vs] of voltasDe.entries()) {
        const xs = vs.flat().map((v) => st.V.get(v)[0]);
        const xMin = Math.min(...xs), xMax = Math.max(...xs);
        if (!(xMin > 0 || xMax < 0)) return grita(st, i, OP, 'simetria', `com simetria: 'x', a borda do vão ${k === 0 ? 'declarado' : 'espelhado'} vai de x ${mm(xMin)} a ${mm(xMax)} mm e toca o plano x = 0; o vão que toca ou cruza o plano sai inteiro do contorno desenhado sem simetria`);
      }
    }
    const bordas = [];
    for (const [k, l] of lidos.entries()) {
      const q = l.quadro; const P = l.poligono; const { u: qu, v: qv } = q;
      const paraOEixo = (volta) => facesDaVolta(volta).reduce((s, f) => s + newell(st.F.get(f).vs.map((v) => q.local(st.V.get(v))))[q.eixo], 0);
      let [fora, dentro] = voltasDe[k];
      const ef = naExterna(fora), ed = naExterna(dentro);
      if (ef !== ed ? ed : paraOEixo(dentro) > paraOEixo(fora)) [fora, dentro] = [dentro, fora];
      /* cada volta começa no ponto do início do desenho e anda no sentido em que ele foi desenhado */
      const sentidoDesenhado = Math.sign(areaDoPoligono2(P));
      const ordenar = (volta) => {
        const pl = volta.map((v) => { const x = q.local(st.V.get(v)); return [x[qu], x[qv]]; });
        let lista = Math.sign(areaDoPoligono2(pl)) === sentidoDesenhado ? [...volta] : [...volta].reverse();
        const j = lista.findIndex((v) => { const x = q.local(st.V.get(v)); return Math.hypot(x[qu] - P[0][0], x[qv] - P[0][1]) <= NO_POLIGONO; });
        if (j > 0) lista = [...lista.slice(j), ...lista.slice(0, j)];
        return lista;
      };
      fora = ordenar(fora); dentro = ordenar(dentro);
      /* a espessura, medida pela normal da pele de fora entre os pontos do desenho das duas bordas */
      const espessuras = [];
      for (const v of fora) {
        if (!fixos.has(v)) continue;
        const p = st.V.get(v);
        const pl = q.local(p);
        const par = dentro.find((w) => { if (!fixos.has(w)) return false; const x = q.local(st.V.get(w)); return Math.hypot(x[qu] - pl[qu], x[qv] - pl[qv]) <= NO_POLIGONO; });
        if (par == null) continue;
        const n = facesPerto.filter((f) => !parede.has(f) && st.F.get(f).vs.includes(v)).reduce((s, f) => soma(s, newell(st.F.get(f).vs.map((x) => st.V.get(x)))), [0, 0, 0]);
        if (tamanho(n) > 0) espessuras.push(Math.abs(ponto(sub(p, st.V.get(par)), n)) / tamanho(n));
      }
      espessuras.sort((x, y) => x - y);
      bordas.push({ fora, dentro, espessura: espessuras.length ? espessuras[espessuras.length >> 1] : null });
    }
    const { fora, dentro, espessura } = bordas[0];

    // ---- a lente, calculada antes do corte e posta na peça depois da parede ----
    const lente = [];
    if (lenteCalculada) {
      const { r, limpaL, origemDaParte } = lenteCalculada;
      const usadosL = [...new Set([...limpaL.faces.values()].flat())].sort((x, y) => x - y);
      const base = proximoLocal(st.V.keys(), i);
      if (base + usadosL.length > topo || proximaFace + limpaL.faces.size > topo) return grita(st, i, OP, 'lente', `a lente estoura o bloco e a faixa estendida de ids do passo (${topo})`);
      const idV = new Map(usadosL.map((v, k) => [v, idDoPasso(i, base + k)]));
      for (const v of usadosL) addV(st, idV.get(v), r.pontos[v]);
      for (const [k, vs] of [...limpaL.faces].sort((x, y) => x[0] - y[0])) {
        const id = idDoPasso(i, proximaFace++);
        addF(st, id, melhorInicio((v) => r.pontos[v], vs).map((v) => idV.get(v)));
        const origem = r.faces[origemDaParte.get(k) ?? k];
        if (origem.solido === 0) st.F.get(id).liso = copia.liso[origem.face];
        lente.push(id);
      }
    }

    /* as faces finas (a lasca da topologia) que a limpeza não achou como desfazer, nas faces que a booleana devolveu (o trecho recortado,
       ou a chapa inteira quando ela a viu toda) e na lente: o gate de malha as acusa, e o registro diz quantas ficaram para quem lê;
       `limpeza.escopoDasFinas` diz se a conta é do 'trecho' ou da 'chapa' */
    const finasRestantes = [...facesPerto, ...lente].filter((f) => st.F.has(f) && razaoDaFace(st.F.get(f).vs.map((v) => st.V.get(v))) < LIMITE_DE_FACE_FINA).length;
    const vizinhanca = { recortada, faces: idsPerto.length, daChapa: idsDaChapa.length, ...(recortada ? { via: viz.via, facesDeTubo: viz.tubos } : { motivo: viz.motivo }) };
    const limpeza = { verticesFundidos: limpa.fundidos.size, desvioDaFusao, facesSemArea: limpa.removidas.length + valencia.removidas.length, lascas: lascas.removidas.length, divisoes, finasRestantes, escopoDasFinas: recortada ? 'trecho' : 'chapa' };
    (st.aberturas ??= []).push({ passo: i, origemId: a.origemId, vista, borda: { fora: [...fora], dentro: [...dentro] }, espessura, parede: [...parede].sort((x, y) => x - y), lente: [...lente], recuoDaLente, vizinhanca, limpeza: { ...limpeza } });
    const registro = {
      faces: facesDaChapaCortada, parede: [...parede].sort((x, y) => x - y), lente, borda: { fora, dentro }, espessura, vista, passo: i, lenteDeclarada: !!a.lente, recuoDaLente, vizinhanca,
      /* o que a limpeza fez na chapa: vértices fundidos e o quanto a superfície saiu do lugar deles, faces que sumiram e lascas */
      limpeza,
    };
    if (lidos.length > 1) {
      /* o vão espelhado: a borda dele, e a parede e a lente do lado dele do plano (a origem sem parte e as partes juntam os dois) */
      const lado = Math.sign(bordas[1].fora.reduce((t, v) => t + st.V.get(v)[0], 0));
      const doLado = (f) => Math.sign(st.F.get(f).vs.reduce((t, v) => t + st.V.get(v)[0], 0)) === lado;
      const espelho = { borda: { fora: bordas[1].fora, dentro: bordas[1].dentro }, espessura: bordas[1].espessura, vista: lidos[1].vista, parede: registro.parede.filter(doLado), lente: lente.filter(doLado) };
      st.aberturas.at(-1).parede = registro.parede.filter((f) => !doLado(f));
      st.aberturas.at(-1).lente = lente.filter((f) => !doLado(f));
      st.aberturas.push({ passo: i, origemId: a.origemId, vista: espelho.vista, espelho: true, borda: { fora: [...espelho.borda.fora], dentro: [...espelho.borda.dentro] }, espessura: espelho.espessura, parede: espelho.parede, lente: espelho.lente, recuoDaLente, vizinhanca, limpeza: { ...limpeza } });
      registro.simetria = 'x'; registro.espelho = espelho;
    }
    return { ok: true, registro };
  }

  return {
  aberturaPorContorno(st, a, i) { return abrir(st, a, i); },
  };
}

/** bordaDaAbertura(st, origem, { espelho }) -> { pontos, normais, faces, cadeia, espessura, passo, temEspelho } | { erro }
 *  A borda de fora do vão que o passo `aberturaPorContorno` da origem abriu, como o `friso` a lê: os pontos da volta na posição
 *  de agora, a normal de cada um (a soma das normais das faces de pele em volta), as faces de pele que tocam a volta (para o lado
 *  da chapa) e a volta de ids, com o primeiro repetido no fim. Com `espelho: true`, a do vão espelhado do passo com simetria
 *  (`registro.espelho`); `temEspelho` diz se o passo tem esse vão. */
export function bordaDaAbertura(st, origem, { espelho = false } = {}) {
  if (!origem || typeof origem !== 'object' || Object.keys(origem).some((k) => k !== 'op' && k !== 'id')) return { erro: "a superfície de uma abertura é { op: 'aberturaPorContorno', id }, sem parte: a aba segue a borda de fora do vão" };
  const declaracoes = st.declaracoesOrigem.get(origem.id) ?? [];
  if (declaracoes.length !== 1 || declaracoes[0].op !== 'aberturaPorContorno') return { erro: `nenhum passo aberturaPorContorno declara a origem ${origem.id}${declaracoes.length > 1 ? ' sozinho' : ''}` };
  const registro = (st.origens.get(origem.id) ?? []).find((r) => r.op === 'aberturaPorContorno');
  if (!registro) return { erro: `o passo aberturaPorContorno da origem ${origem.id} ainda não foi executado ou gritou; ele precisa vir antes do friso` };
  if (espelho && !registro.espelho) return { erro: `o passo aberturaPorContorno da origem ${origem.id} não tem vão espelhado (simetria: 'x')` };
  const parede = new Set(comOsPedacosDaDivisao(st, registro.parede));
  const volta = espelho ? registro.espelho.borda.fora : registro.borda.fora;
  const naVolta = new Set(volta);
  const daChapa = comOsPedacosDaDivisao(st, registro.faces);
  const pele = daChapa.filter((f) => st.F.has(f) && !parede.has(f) && st.F.get(f).vs.some((v) => naVolta.has(v)));
  /* a face de pele que a divisão por contorno cortou entra na normal inteira, por todos os pedaços dela: a soma dá a normal da face de antes */
  const pedacosDaFace = daChapa === registro.faces ? null : new Map();
  if (pedacosDaFace) for (const f of daChapa) if (st.F.has(f) && !parede.has(f)) { const r = faceDeAntesDaDivisao(st, f); if (!pedacosDaFace.has(r)) pedacosDaFace.set(r, []); pedacosDaFace.get(r).push(f); }
  const pontos = []; const normais = [];
  for (const v of volta) {
    const p = st.V.get(v);
    if (!p) return { erro: `o vértice ${v} da borda do vão não existe mais; o friso lê a borda como o passo ${registro.passo} a deixou` };
    const tocam = pele.filter((f) => st.F.get(f).vs.includes(v));
    const n = (pedacosDaFace ? [...new Set(tocam.map((f) => faceDeAntesDaDivisao(st, f)))].flatMap((r) => pedacosDaFace.get(r)) : tocam).reduce((s, f) => soma(s, newell(st.F.get(f).vs.map((x) => st.V.get(x)))), [0, 0, 0]);
    pontos.push(p); normais.push(n);
  }
  return { pontos, normais, faces: pele.map((f) => st.F.get(f).vs), cadeia: [...volta, volta[0]], espessura: espelho ? registro.espelho.espessura : registro.espessura, passo: registro.passo, temEspelho: !!registro.espelho };
}

/** alturaDaMalha(vertices, faces) -> (x, z) => y: a altura da malha onde a vertical por (x, z) a cruza, pela face que contém o
 *  ponto visto de cima (cada face em leque a partir do primeiro canto). Para a superfície de uma chapa sem dobra sobre si, que a
 *  vertical cruza uma vez só; a peça de teste a usa para medir a borda do vão contra a chapa sem vão. */
export function alturaDaMalha(vertices, faces) {
  const tris = [];
  for (const f of faces) for (let k = 1; k + 1 < f.length; k++) tris.push([vertices[f[0]], vertices[f[k]], vertices[f[k + 1]]]);
  return (x, z) => {
    for (const [a, b, c] of tris) {
      const d = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]);
      if (d === 0) continue;
      const s = ((x - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (z - a[2])) / d;
      const t = ((b[0] - a[0]) * (z - a[2]) - (x - a[0]) * (b[2] - a[2])) / d;
      if (s >= -1e-12 && t >= -1e-12 && s + t <= 1 + 1e-12) return a[1] + s * (b[1] - a[1]) + t * (c[1] - a[1]);
    }
    throw new TypeError(`abertura por contorno: o ponto [${x}, ${z}] fica fora da chapa vista de cima`);
  };
}
