/* subdivisao.js (operação) — gera uma superfície Catmull-Clark com vincos a partir de uma gaiola declarada.
   A geometria sai de `procedural/nucleo/subdivisao.js`, função pura. A receita endereça a gaiola por nome: o vértice é o
   nome de um ponto, a face lista nomes de ponto e o vinco é uma sequência nomeada de pontos; o passo traduz os nomes em
   índices só para chamar a função pura, e nenhum índice de aresta, vértice ou face sai da receita. Com `espessura`, a
   superfície vira a face externa de um sólido fechado por `procedural/nucleo/espessura.js`, e o grito da espessura que
   passa do raio local cita os pontos nomeados da gaiola.

   A SOMBRA. As faces geradas saem lisas com ângulo (`liso`, padrão LISO_PADRAO graus, o mecanismo do passo `liso`), e
   as arestas que descendem de um vinco vivo levam quebra de sombra (`face.quebras`), de modo que a dobra continua aresta
   mesmo onde o diedro cai abaixo do ângulo, nas pontas do vinco. `quebraNosVincos: 'todos'` quebra também nos vincos de
   nitidez fracionária, e `'nenhum'` deixa só o ângulo; `liso: false` devolve as faces chapadas. Só a marca de sombra
   muda: as posições e as faces são as mesmas com qualquer opção.

   A JUNÇÃO. Com `juntar: true`, o passo registra os filhos de cada face da gaiola, por pele, com o `vs` que entregou
   (`st.juncoes`), e `aplicarJuncaoDaSubdivisao`, que o núcleo chama uma vez depois do último passo da receita, junta os
   filhos coplanares que nenhum passo tocou (`juntarFilhosCoplanares`, em `subdivisao.js`). A abertura, o friso e a
   booleana veem a malha uniforme de sempre; só o neutro final sai com a face da gaiola inteira onde ela é plana. Sem
   `juntar`, o passo não registra nada e a saída é a de antes. */
import { subdividirCatmullClark, juntarFilhosCoplanares, espelharGaiolaEmX, costuraEmXExata, ajustarGaiolaAsMedidas, ajustarGaiolaAsMedidasComPeso, nitidezDoVinco, descendenciaDasLinhas, REGULARIZACAO_DE_CURVATURA, ARESTAS_POR_ONDA, ErroDaOnda, ONDA_MINIMA_EM_PASSOS, ONDA_MAXIMA_EM_PASSOS } from '../subdivisao.js';
import { espessarSuperficie, ErroDaEspessura } from '../espessura.js';
import { valorDoLiso } from '../liso-por-angulo.js';

const EXEMPLO_DE_VINCO = "{ nome: 'vincoDaAba', pontos: ['a', 'b', 'c'], nitidez: 0.5 }";
const EXEMPLO_DE_CANTO = "cantos: ['quinaDaTampa']";
const EXEMPLO_DE_MEDIDA = "{ ponto: 'cotaDoTeto', peso: 4 }";
const EXEMPLO_DE_EXATA = "{ ponto: 'alturaDoVao', exata: true }";

/** enderecosPorIndice(argumentos) -> caminhos dos campos de um passo `subdivisao` que endereçam a gaiola por índice
 *  numérico (face, vinco, canto ou medida), para o teste que confere que a receita só usa nomes. Vazio quando a receita
 *  endereça tudo por nome. */
export function enderecosPorIndice(a) {
  const achados = [];
  const olhar = (valor, caminho) => {
    if (typeof valor === 'number') achados.push(caminho);
    else if (Array.isArray(valor)) valor.forEach((v, k) => olhar(v, `${caminho}[${k}]`));
  };
  (a.vertices ?? []).forEach((v, k) => { if (typeof v !== 'string') achados.push(`vertices[${k}]`); });
  olhar(a.faces ?? [], 'faces');
  (a.vincos ?? []).forEach((v, k) => {
    if (v && typeof v === 'object' && !Array.isArray(v)) olhar(v.pontos ?? [], `vincos[${k}].pontos`);
    else olhar(v, `vincos[${k}]`);
  });
  olhar(a.cantos ?? [], 'cantos');
  (a.medidas ?? []).forEach((m, k) => {
    if (m && typeof m === 'object' && !Array.isArray(m)) { if (typeof m.ponto !== 'string') achados.push(`medidas[${k}].ponto`); } else olhar(m, `medidas[${k}]`);
  });
  return achados;
}

const chave = (a, b) => (a < b ? `${a},${b}` : `${b},${a}`);
export const LISO_PADRAO = 30;
const QUEBRAS = ['vivos', 'todos', 'nenhum'];
const citar = (nome) => `'${nome}'`;

/* Traduz os vincos nomeados em [a, b, nitidez em níveis] sobre as arestas da gaiola. Devolve { vincos } ou { erro }. */
function vincosPorNome(lista, indiceDoNome, faces, st) {
  if (!Array.isArray(lista)) return { erro: `vincos precisa ser lista de vincos nomeados, como ${EXEMPLO_DE_VINCO}` };
  const arestas = new Set();
  for (const f of faces) for (let k = 0; k < f.length; k++) arestas.add(chave(f[k], f[(k + 1) % f.length]));
  const nomes = new Set(); const dono = new Map(); const vincos = [];
  for (const v of lista) {
    if (Array.isArray(v)) return { erro: `vinco por índice de aresta não é aceito, porque índice não é identidade; declare o vinco pelos pontos nomeados da gaiola, como ${EXEMPLO_DE_VINCO}, com nitidez de 0 a 1 ou 'viva'` };
    if (!v || typeof v !== 'object') return { erro: `cada vinco precisa ser objeto como ${EXEMPLO_DE_VINCO}` };
    if (typeof v.nome !== 'string' || !v.nome) return { erro: `cada vinco precisa de nome, como ${EXEMPLO_DE_VINCO}` };
    const extra = Object.keys(v).filter((k) => !['nome', 'pontos', 'nitidez', 'raio'].includes(k));
    if (extra.length) return { erro: `o vinco ${citar(v.nome)} tem campo desconhecido ${extra.map(citar).join(', ')}; os campos são nome, pontos, nitidez e, opcional, raio` };
    /* `raio` é a declaração do raio pedido (em metro, como as medidas do passo): um número, { de, ate } ou uma lista com um número por ponto da linha.
       Não muda a geometria: quem o realiza são as colunas de apoio que o ajudante de gaiola pôs; ele fica no conteúdo salvo para a medida e a ondulação lerem. */
    if (v.raio != null) {
      const positivo = (x) => { try { const n = st.num(x); return Number.isFinite(n) && n > 0; } catch { return false; } };
      const forma = v.raio;
      const ok = typeof forma === 'object' && !Array.isArray(forma) ? positivo(forma.de) && positivo(forma.ate) && Object.keys(forma).every((k) => k === 'de' || k === 'ate')
        : Array.isArray(forma) ? forma.length === v.pontos?.length - (v.pontos?.length > 2 && v.pontos[0] === v.pontos[v.pontos.length - 1] ? 1 : 0) && forma.every(positivo) : positivo(forma);
      if (!ok) return { erro: `o vinco ${citar(v.nome)} tem raio ${JSON.stringify(forma)}; o raio é um número maior que zero, { de, ate } ou uma lista com um número por ponto da linha` };
    }
    if (nomes.has(v.nome)) return { erro: `o nome de vinco ${citar(v.nome)} aparece mais de uma vez` };
    nomes.add(v.nome);
    if (!Array.isArray(v.pontos) || v.pontos.length < 2 || v.pontos.some((p) => typeof p !== 'string')) return { erro: `o vinco ${citar(v.nome)} precisa de pontos: lista de dois ou mais nomes de ponto da gaiola, em sequência ao longo das arestas` };
    for (const p of v.pontos) if (!indiceDoNome.has(p)) return { erro: `o vinco ${citar(v.nome)} cita o ponto ${citar(p)}, que não é ponto nomeado da gaiola` };
    let s;
    if (v.nitidez === 'viva') s = nitidezDoVinco('viva');
    else {
      if (v.nitidez == null) return { erro: `o vinco ${citar(v.nome)} precisa de nitidez de 0 a 1, ou 'viva'` };
      const x = st.num(v.nitidez);
      if (!Number.isFinite(x) || x < 0 || x > 1) return { erro: `o vinco ${citar(v.nome)} tem nitidez ${x}; a nitidez vai de 0 a 1, ou é 'viva'` };
      s = nitidezDoVinco(x);
      /* o raio declarado é o do filete que as colunas de apoio fazem com a nitidez 0; com nitidez maior a quina fica viva (ou parcial) e o raio salvo diria o que a malha não tem */
      if (v.raio != null && x !== 0) return { erro: `o vinco ${citar(v.nome)} declara raio e nitidez ${x}; o raio é o do filete que as colunas de apoio fazem com a nitidez 0, e com outra nitidez a quina da malha não tem esse raio: tire a nitidez do vinco, ou o raio` };
    }
    if (v.raio != null && v.nitidez === 'viva') return { erro: `o vinco ${citar(v.nome)} declara raio e nitidez 'viva'; o raio é o do filete que as colunas de apoio fazem com a nitidez 0, e a quina viva não tem raio` };
    for (let k = 0; k + 1 < v.pontos.length; k++) {
      const p = v.pontos[k], q = v.pontos[k + 1];
      const a = indiceDoNome.get(p), b = indiceDoNome.get(q);
      const c = chave(a, b);
      if (a === b || !arestas.has(c)) return { erro: `o vinco ${citar(v.nome)} liga ${citar(p)} a ${citar(q)}, que não formam aresta da gaiola` };
      if (dono.has(c)) return { erro: `a aresta ${citar(p)}-${citar(q)} está ${dono.get(c) === v.nome ? `duas vezes no vinco ${citar(v.nome)}` : `nos vincos ${citar(dono.get(c))} e ${citar(v.nome)}`}` };
      dono.set(c, v.nome);
      vincos.push([a, b, s]);
    }
  }
  return { vincos };
}

const EXEMPLO_DE_CURVA = "{ nome: 'cintura', pontos: ['c0', 'c1', 'c2'], continuidade: 'G1' }";
const CONTINUIDADES = ['G1', 'G2'];

/** curvasPorNome(lista, indiceDoNome, faces) -> { curvas: [{ nome, continuidade, vertices }] } ou { erro }
 *  As curvas declaradas da gaiola (`gaiolaPorRede` com `marcarCurvas`): cada uma a sequência de nomes de ponto ao longo das arestas da
 *  gaiola, com a continuidade que a rede declarou nela. Só marcam a malha: nada da geometria muda. O mesmo nome pode vir em mais de uma
 *  entrada, um trecho por entrada. */
export function curvasPorNome(lista, indiceDoNome, faces) {
  if (!Array.isArray(lista)) return { erro: `curvas precisa ser lista de curvas nomeadas, como ${EXEMPLO_DE_CURVA}` };
  const arestas = new Set();
  for (const f of faces) for (let k = 0; k < f.length; k++) arestas.add(chave(f[k], f[(k + 1) % f.length]));
  const curvas = [];
  for (const c of lista) {
    if (!c || typeof c !== 'object' || Array.isArray(c) || typeof c.nome !== 'string' || !c.nome) return { erro: `cada curva precisa ser objeto com nome, como ${EXEMPLO_DE_CURVA}` };
    const extra = Object.keys(c).filter((k) => !['nome', 'pontos', 'continuidade'].includes(k));
    if (extra.length) return { erro: `a curva ${citar(c.nome)} tem campo desconhecido ${extra.map(citar).join(', ')}; os campos são nome, pontos e, opcional, continuidade` };
    if (!Array.isArray(c.pontos) || c.pontos.length < 2 || c.pontos.some((p) => typeof p !== 'string' || !indiceDoNome.has(p))) return { erro: `a curva ${citar(c.nome)} precisa de pontos: lista de dois ou mais nomes de ponto da gaiola, em sequência ao longo das arestas` };
    if (c.continuidade != null && !CONTINUIDADES.includes(c.continuidade)) return { erro: `a curva ${citar(c.nome)} tem continuidade ${JSON.stringify(c.continuidade)}; a continuidade é 'G1' ou 'G2'` };
    const vertices = c.pontos.map((p) => indiceDoNome.get(p));
    for (let k = 1; k < vertices.length; k++) {
      if (!arestas.has(chave(vertices[k - 1], vertices[k]))) return { erro: `a curva ${citar(c.nome)} liga ${citar(c.pontos[k - 1])} a ${citar(c.pontos[k])}, que não formam aresta da gaiola` };
    }
    curvas.push({ nome: c.nome, continuidade: c.continuidade ?? null, vertices });
  }
  return { curvas };
}

/* As curvas declaradas levadas à superfície refinada: cada uma a cadeia dos vértices da pele (os primeiros da malha, antes da espessura) ao
   longo das arestas que descendem dela, com o id de cada vértice no neutro; na simetria, a imagem espelhada de cada curva que sai do plano
   vem junto, com espelho: true. */
function curvasDaMalha(curvas, gaiola, niveis, idDe) {
  const lista = [];
  for (const c of curvas) {
    lista.push({ ...c, espelho: false });
    if (gaiola.imagem) {
      const imagem = c.vertices.map((k) => gaiola.imagem[k]);
      if (imagem.some((k, j) => k !== c.vertices[j])) lista.push({ ...c, vertices: imagem, espelho: true });
    }
  }
  const cadeias = descendenciaDasLinhas(gaiola.faces, gaiola.vertices.length, niveis, lista.map((c) => c.vertices));
  return lista.map((c, k) => ({ nome: c.nome, continuidade: c.continuidade, espelho: c.espelho, gaiola: c.vertices, vertices: cadeias[k], ids: cadeias[k].map(idDe) }));
}

const EXEMPLO_DE_GRUPO = "{ nome: 'pe', pontos: ['g00', 'g01', 'g10', 'g11'] }";

/** gruposPorNome(lista, declarados, faces) -> { grupos: [[nome, índices das faces da gaiola]] } ou { erro }
 *  Cada grupo é uma lista de nomes de ponto da gaiola, e as faces dele são as da gaiola cujos pontos estão todos na lista; assim
 *  o grupo se declara pelos nomes e nenhum índice de face sai da receita. `gaiolaPorLacos` devolve os grupos prontos, por faixa de
 *  laços e por trecho. */
export function gruposPorNome(lista, declarados, faces) {
  if (!Array.isArray(lista) || !lista.length) return { erro: `grupos precisa ser lista não vazia de grupos nomeados, como ${EXEMPLO_DE_GRUPO}` };
  const indiceDoNome = new Map();
  declarados.forEach((v, k) => { if (typeof v === 'string') indiceDoNome.set(v, k); });
  const vistos = new Set(); const grupos = [];
  for (const g of lista) {
    if (!g || typeof g !== 'object' || Array.isArray(g)) return { erro: `cada grupo precisa ser objeto como ${EXEMPLO_DE_GRUPO}` };
    if (typeof g.nome !== 'string' || !g.nome) return { erro: `cada grupo precisa de nome, como ${EXEMPLO_DE_GRUPO}` };
    const extra = Object.keys(g).filter((k) => k !== 'nome' && k !== 'pontos');
    if (extra.length) return { erro: `o grupo ${citar(g.nome)} tem campo desconhecido ${extra.map(citar).join(', ')}; os campos são nome e pontos` };
    if (['externa', 'interna', 'borda'].includes(g.nome)) return { erro: `o grupo ${citar(g.nome)} tem o nome de uma parte da chapa com espessura; escolha outro nome` };
    if (vistos.has(g.nome)) return { erro: `o nome de grupo ${citar(g.nome)} aparece mais de uma vez` };
    vistos.add(g.nome);
    if (!Array.isArray(g.pontos) || !g.pontos.length || g.pontos.some((p) => typeof p !== 'string')) return { erro: `o grupo ${citar(g.nome)} precisa de pontos: lista de nomes de ponto da gaiola` };
    const dentro = new Set();
    for (const p of g.pontos) {
      if (!indiceDoNome.has(p)) return { erro: `o grupo ${citar(g.nome)} cita o ponto ${citar(p)}, que não é ponto nomeado da gaiola` };
      dentro.add(indiceDoNome.get(p));
    }
    const membros = [];
    faces.forEach((f, k) => { if (f.every((v) => dentro.has(v))) membros.push(k); });
    if (!membros.length) return { erro: `o grupo ${citar(g.nome)} não tem nenhuma face da gaiola com todos os pontos dentro dele` };
    grupos.push([g.nome, membros]);
  }
  return { grupos };
}

/* De qual face da gaiola desce cada face da superfície refinada: o primeiro nível dá uma face por canto de cada face da gaiola, em
   ordem, e cada nível seguinte dá quatro por face, em ordem. */
function donoDasFaces(faces, niveis) {
  if (niveis === 0) return faces.map((_, k) => k);
  let dono = faces.flatMap((f, k) => f.map(() => k));
  for (let n = 1; n < niveis; n++) dono = dono.flatMap((d) => [d, d, d, d]);
  return dono;
}

const MAXIMO_DE_LUGARES = 5;
const arredondar = (x) => Number(x.toPrecision(3));

/* O vinco com `raio` declarado perto dos lugares da espessura: o raio pedido, o raio local que a malha mede ali (a curvatura mínima do filete, cerca de 0,63 do pedido) e o menor pedido que cabe com a espessura. */
function notaDoRaioPedido(vincos, nomes, lugares, espessura, st) {
  if (!Array.isArray(vincos) || !nomes.size || !lugares?.length) return '';
  const medidos = lugares.map((l) => l.raio).filter(Number.isFinite);
  if (!medidos.length) return '';
  const pior = Math.min(...medidos);
  const partes = [];
  for (const v of vincos) {
    if (!v || v.raio == null || !Array.isArray(v.pontos) || !v.pontos.some((p) => nomes.has(p))) continue;
    let valores;
    try { valores = typeof v.raio === 'object' && !Array.isArray(v.raio) ? [st.num(v.raio.de), st.num(v.raio.ate)] : Array.isArray(v.raio) ? v.raio.map((x) => st.num(x)) : [st.num(v.raio)]; } catch { continue; }
    const pedido = Math.min(...valores);
    if (!(pedido > 0) || !(pior > 0)) continue;
    const razao = pior / pedido;
    partes.push(`o vinco '${v.nome}' pede raio ${arredondar(pedido)} (na unidade em que o declarou) e a malha mede raio local ${arredondar(pior)} nele, com a espessura ${arredondar(espessura)}; o menor pedido que cabe com essa espessura é ${arredondar((pedido * espessura) / pior)}, na mesma unidade do pedido`);
  }
  return partes.length ? `; ${partes.join('; ')}` : '';
}

/* Os lugares em que a espessura passa do raio local, com o nome do ponto da gaiola mais perto de cada um. Os vértices
   da malha de índice menor que o número de pontos da gaiola são os pontos da gaiola refinados (o refino mantém o índice),
   e a imagem espelhada de um ponto declarado sai com o nome dele e a marca de espelhada. */
function lugaresDaEspessura(lugares, malha, gaiola, declarados, tipo = 'raio', nomesDosLugares = null) {
  const nG = gaiola.vertices.length;
  const origem = gaiola.vertices.map((_, k) => k);
  const espelhado = new Set();
  if (gaiola.imagem) gaiola.imagem.forEach((k, j) => { if (k !== j) { origem[k] = j; espelhado.add(k); } });
  const nome = (j) => (typeof declarados[j] === 'string' ? `'${declarados[j]}'` : `[${gaiola.vertices[j].map(arredondar).join(', ')}]`);
  /* um lugar por ponto declarado, do pior para o melhor; a imagem espelhada não ocupa outro lugar */
  const porPonto = new Map();
  for (const l of lugares) {
    let melhor = 0, dMelhor = Infinity;
    for (let k = 0; k < nG; k++) {
      const p = malha[k]; const d = Math.hypot(p[0] - l.ponto[0], p[1] - l.ponto[1], p[2] - l.ponto[2]);
      if (d < dMelhor) { dMelhor = d; melhor = k; }
    }
    const j = origem[melhor];
    if (!porPonto.has(j)) {
      if (porPonto.size === MAXIMO_DE_LUGARES) continue;
      porPonto.set(j, { l, direto: false, imagem: false });
    }
    porPonto.get(j)[espelhado.has(melhor) ? 'imagem' : 'direto'] = true;
  }
  if (!porPonto.size) return '';
  if (nomesDosLugares) for (const j of porPonto.keys()) if (typeof declarados[j] === 'string') nomesDosLugares.add(declarados[j]);
  const textos = [...porPonto].map(([j, { l, direto, imagem }]) => `${nome(j)}${imagem ? (direto ? ' e a imagem espelhada' : ' espelhado') : ''} (${tipo === 'dobra' ? '' : `raio ${arredondar(l.raio)} `}em [${l.ponto.map(arredondar).join(', ')}])`);
  if (tipo === 'dobra') return `, perto de ${textos.join(', ')} (${lugares.length} vértice(s) da malha ao todo); a superfície sem espessura já tem face virada ali, e nenhuma espessura a corrige: no canto declarado em que a borda faz ângulo côncavo, a face da gaiola com ângulo quase raso no canto se dobra na subdivisão, e um ponto novo da gaiola que parta essa face a desfaz; \`npm run ondulacao\` mostra a face virada`;
  return `, perto de ${textos.join(', ')} (${lugares.length} par(es) de vértices da malha ao todo); reduza a espessura abaixo do raio, abra a curva ali ou troque o lado; no vinco vivo o raio local é a largura da faixa de faces ao lado dele e cai pela metade a cada nível`;
}

/** gaiolaDoPasso(a, { vec, num }) -> { gaiola, declarados, declaradaCheia, medidas, regularizacao } ou { erro: [campo, mensagem] }
 *  A gaiola que o passo `subdivisao` subdivide, resolvida dos argumentos do passo: os nomes traduzidos em índices, a
 *  simetria aplicada (com `imagem`, o índice da imagem espelhada de cada ponto) e, com `medidas`, os pontos ajustados
 *  para a superfície limite passar pelas cotas. `vec` e `num` resolvem ponto e número pelo dicionário da peça. O passo
 *  usa esta função, e uma ferramenta que lê a superfície entregue pode usá-la para saber de que gaiola ela saiu.
 *  Com `medidas`, `declaradaCheia` é a gaiola como foi declarada (com a simetria aplicada, antes do ajuste) e `medidas` a
 *  lista de { indice, peso } da gaiola cheia (peso Infinity para a medida exata, as imagens espelhadas incluídas), que
 *  `operadorDasMedidas` de `subdivisao.js` lê para dizer como a gaiola ajustada acompanha a declarada; sem `medidas`, os
 *  dois são null. `regularizacao` é a do passo como o ajuste a recebeu ({ tipo, onda? }, ou null), o terceiro argumento do operador. */
export function gaiolaDoPasso(a, { vec, num }) {
  const erro = (campo, mensagem) => ({ erro: [campo, mensagem] });
  let gaiola; let soltos = [];
  let declaradaCheia = null; let medidasLidas = null;
  const declarados = a.vertices ?? [];
  /* Os pontos nomeados da gaiola: o nome endereça o vértice em faces, vincos, cantos e medidas. */
  const indiceDoNome = new Map();
  for (const [k, v] of declarados.entries()) {
    if (typeof v !== 'string') continue;
    if (indiceDoNome.has(v)) return erro('vertices', `o ponto ${citar(v)} aparece mais de uma vez na gaiola`);
    indiceDoNome.set(v, k);
  }
  let faces;
  if (!Array.isArray(a.faces)) return erro('faces', 'faces precisa ser lista de faces, cada uma uma lista de nomes de ponto da gaiola');
  try {
    faces = a.faces.map((f) => {
      if (!Array.isArray(f)) throw new TypeError('cada face precisa ser lista de nomes de ponto da gaiola');
      return f.map((p) => {
        if (typeof p !== 'string') return p;
        if (!indiceDoNome.has(p)) throw new TypeError(`a face [${f.map(citar).join(', ')}] cita o ponto ${citar(p)}, que não é ponto nomeado da gaiola`);
        return indiceDoNome.get(p);
      });
    });
  } catch (e) { return erro('faces', String(e.message)); }
  const traduzidos = vincosPorNome(a.vincos ?? [], indiceDoNome, faces.filter((f) => f.every((x) => Number.isInteger(x))), { num });
  if (traduzidos.erro) return erro('vincos', traduzidos.erro);
  const cantos = [];
  if (a.cantos != null) {
    if (!Array.isArray(a.cantos)) return erro('cantos', `cantos precisa ser lista de nomes de ponto da gaiola, como ${EXEMPLO_DE_CANTO}`);
    for (const c of a.cantos) {
      if (typeof c !== 'string') return erro('cantos', `canto por índice de vértice não é aceito; declare o canto pelo nome do ponto da gaiola, como ${EXEMPLO_DE_CANTO}`);
      if (!indiceDoNome.has(c)) return erro('cantos', `o canto ${citar(c)} não é ponto nomeado da gaiola`);
      cantos.push(indiceDoNome.get(c));
    }
  }
  try {
    const vertices = declarados.map((p) => vec(p));
    gaiola = { vertices, faces, vincos: traduzidos.vincos, cantos };
    const usados = new Set(faces.flat());
    soltos = vertices.map((p, k) => (usados.has(k) ? null : (typeof declarados[k] === 'string' ? `'${declarados[k]}'` : `[${p.join(', ')}]`))).filter((x) => x !== null);
    if (a.simetria === 'x') gaiola = espelharGaiolaEmX(gaiola);
    else if (a.simetria != null) return erro('simetria', "simetria só aceita 'x'");
  } catch (e) { return erro('vertices', String(e.message)); }
  /* Vértice sem face não pertence a nenhuma superfície: grita com o nome do ponto (ou a posição, se foi escrito como
     número), em vez de sair como vértice solto na malha. */
  if (soltos.length) return erro('vertices', `${soltos.length === 1 ? 'o vértice' : 'os vértices'} ${soltos.join(', ')} da gaiola ${soltos.length === 1 ? 'não pertence' : 'não pertencem'} a nenhuma face`);
  /* medidas: nomes de ponto da gaiola que a superfície limite atravessa, ou { ponto, peso } para a cota que a superfície
     só aproxima por mínimos quadrados; os outros pontos ficam onde foram declarados (com peso, perto de onde foram
     declarados). Na simetria em x, a imagem espelhada de um ponto medido também é medida, com o mesmo peso.
     `pesoPadrao` declara que os pontos da gaiola vêm de leitura de imagem: o nome escrito sozinho ganha esse peso em vez de
     ser cota exata, e a cota de projeto que a peça precisa acertar se escreve { ponto, exata: true }. A declaração de um
     ponto (peso ou exata) vence o padrão sobre ele. Sem `pesoPadrao`, o nome sozinho continua a cota exata. */
  /* regularizacao: { tipo: 'variacaoDeCurvatura', onda? } troca, no ajuste das cotas, o custo do deslocamento da gaiola pela energia de
     variação de curvatura da superfície limite; `onda` é comprimento em metro, como os pontos do passo. Vale só com medidas. */
  let regularizacao = null;
  if (a.regularizacao != null) {
    const r = a.regularizacao;
    const exemplo = `{ tipo: '${REGULARIZACAO_DE_CURVATURA}', onda: 0.2 }`;
    if (typeof r !== 'object' || Array.isArray(r)) return erro('regularizacao', `regularizacao precisa ser objeto como ${exemplo}, e veio ${JSON.stringify(r)}`);
    const extra = Object.keys(r).filter((k) => k !== 'tipo' && k !== 'onda');
    if (extra.length) return erro('regularizacao', `regularizacao tem campo desconhecido ${extra.map(citar).join(', ')}; os campos são tipo e onda, como ${exemplo}`);
    if (r.tipo !== REGULARIZACAO_DE_CURVATURA) return erro('regularizacao', `regularizacao.tipo é ${JSON.stringify(r.tipo)}; o único tipo é '${REGULARIZACAO_DE_CURVATURA}', como ${exemplo}`);
    regularizacao = { tipo: REGULARIZACAO_DE_CURVATURA };
    if (r.onda != null) {
      const onda = num(r.onda);
      if (!Number.isFinite(onda) || onda <= 0) return erro('regularizacao', `regularizacao.onda é ${JSON.stringify(r.onda)}; precisa ser comprimento em metro, finito e maior que zero (sem ela, ${ARESTAS_POR_ONDA} arestas medianas da gaiola)`);
      regularizacao.onda = onda;
    }
    if (a.medidas == null) return erro('regularizacao', 'regularizacao vale com medidas: ela é o segundo termo do ajuste das cotas, e sem cota não há ajuste; declare as medidas ou tire regularizacao');
  }
  if (a.medidas != null) {
    if (!Array.isArray(a.medidas) || !a.medidas.length) return erro('medidas', `medidas precisa ser lista não vazia de nomes de ponto da gaiola ou de ${EXEMPLO_DE_MEDIDA}`);
    let pesoPadrao = null;
    if (a.pesoPadrao != null) {
      pesoPadrao = num(a.pesoPadrao);
      if (!Number.isFinite(pesoPadrao) || pesoPadrao <= 0) return erro('pesoPadrao', `pesoPadrao precisa ser número finito maior que zero, e veio ${pesoPadrao}`);
    }
    const lidas = [];
    for (const m of a.medidas) {
      let nome = m; let peso = pesoPadrao ?? Infinity; let declarada = pesoPadrao === null;
      if (m && typeof m === 'object' && !Array.isArray(m)) {
        const extra = Object.keys(m).filter((k) => k !== 'ponto' && k !== 'peso' && k !== 'exata');
        if (extra.length) return erro('medidas', `a medida com peso tem campo desconhecido ${extra.map(citar).join(', ')}; os campos são ponto e peso, como ${EXEMPLO_DE_MEDIDA}, ou ponto e exata, como ${EXEMPLO_DE_EXATA}`);
        if (typeof m.ponto !== 'string') return erro('medidas', `a medida com peso precisa do nome do ponto, como ${EXEMPLO_DE_MEDIDA}`);
        nome = m.ponto; declarada = true;
        if (m.exata != null && m.exata !== true) return erro('medidas', `a medida ${citar(nome)} aceita exata só como true, como ${EXEMPLO_DE_EXATA}`);
        if (m.exata === true) {
          if (m.peso != null) return erro('medidas', `a medida ${citar(nome)} declara exata e peso; a cota exata não tem peso`);
          peso = Infinity;
        } else {
          if (m.peso == null) return erro('medidas', `a medida ${citar(nome)} precisa de peso maior que zero, como ${EXEMPLO_DE_MEDIDA}; para a cota exata, escreva só o nome${pesoPadrao === null ? '' : ' (com pesoPadrao, { ponto, exata: true })'}`);
          peso = num(m.peso);
          if (!Number.isFinite(peso) || peso <= 0) return erro('medidas', `a medida ${citar(nome)} tem peso ${peso}; o peso é número finito maior que zero, e a cota exata se escreve só com o nome${pesoPadrao === null ? '' : ' ou { ponto, exata: true }'}`);
        }
      } else if (typeof m !== 'string') return erro('medidas', `medidas precisa ser lista não vazia de nomes de ponto da gaiola ou de ${EXEMPLO_DE_MEDIDA}`);
      if (!indiceDoNome.has(nome)) return erro('medidas', `a medida '${nome}' não é ponto declarado da gaiola`);
      lidas.push({ indice: indiceDoNome.get(nome), peso, nome, declarada });
    }
    /* o padrão não vence uma declaração sobre o mesmo ponto; duas declarações de pesos diferentes gritam */
    const vistos = new Map();
    for (const m of lidas) {
      const antes = vistos.get(m.nome);
      if (antes?.declarada && !m.declarada) continue;
      if (antes?.declarada && m.declarada && antes.peso !== m.peso) return erro('medidas', `o ponto ${citar(m.nome)} aparece em medidas com pesos diferentes`);
      vistos.set(m.nome, m);
    }
    lidas.splice(0, lidas.length, ...vistos.values());
    const origem = gaiola.vertices.map((_, k) => k);
    if (gaiola.imagem) gaiola.imagem.forEach((k, j) => { origem[k] = j; });
    declaradaCheia = gaiola;
    try {
      if (regularizacao) {
        /* com a regularização o ajuste é o com peso também quando todas as cotas são exatas */
        const marcados = lidas.map(({ indice, peso }) => ({ indice, peso }));
        if (gaiola.imagem) marcados.push(...lidas.map(({ indice, peso }) => ({ indice: gaiola.imagem[indice], peso })));
        medidasLidas = marcados;
        gaiola = { ...gaiola, vertices: ajustarGaiolaAsMedidasComPeso({ ...gaiola, borda: a.borda ?? 'suave' }, marcados, regularizacao).vertices };
      } else if (lidas.every((m) => m.peso === Infinity)) {
        /* só medidas exatas: o caminho de sempre, que a saída das fixtures guarda bit a bit */
        const indices = lidas.map((m) => m.indice);
        const marcados = gaiola.imagem ? [...indices, ...indices.map((k) => gaiola.imagem[k])] : indices;
        medidasLidas = [...new Set(marcados)].map((indice) => ({ indice, peso: Infinity }));
        gaiola = { ...gaiola, vertices: ajustarGaiolaAsMedidas({ ...gaiola, borda: a.borda ?? 'suave' }, marcados).vertices };
      } else {
        const marcados = lidas.map(({ indice, peso }) => ({ indice, peso }));
        if (gaiola.imagem) marcados.push(...lidas.map(({ indice, peso }) => ({ indice: gaiola.imagem[indice], peso })));
        medidasLidas = marcados;
        gaiola = { ...gaiola, vertices: ajustarGaiolaAsMedidasComPeso({ ...gaiola, borda: a.borda ?? 'suave' }, marcados).vertices };
      }
    } catch (e) {
      if (e instanceof ErroDaOnda) return erro('regularizacao', `regularizacao.onda é ${e.onda} m, fora da faixa de ${e.minima} a ${e.maxima} m: de ${ONDA_MINIMA_EM_PASSOS} a ${ONDA_MAXIMA_EM_PASSOS} passos da gaiola, cujo passo (a mediana das arestas) é ${e.passo} m; sem onda, o ajuste usa ${ARESTAS_POR_ONDA} passos`);
      if (!e.indices) return erro('medidas', String(e.message));
      const nomes = [...new Set(e.indices.map((k) => origem[k]))].map((k) => (typeof declarados[k] === 'string' ? `'${declarados[k]}'` : `[${gaiola.vertices[k].join(', ')}]`));
      return erro('medidas', `${e.motivo}: ${nomes.join(', ')}`);
    }
  }
  return { gaiola, declarados, declaradaCheia, medidas: medidasLidas, regularizacao };
}

export function criarOperacoesSubdivisao({ BLOCO, FAIXA_ESTENDIDA, idDoPasso, confereId, grita, addV, addF, registraOrigem }) {
  return {
  subdivisao(st, a, i) {
    confereId(st, i, 'subdivisao', a);
    if (a.origemId != null && (!Number.isSafeInteger(a.origemId) || a.origemId < 0)) return grita(st, i, 'subdivisao', 'origemId', 'origemId precisa ser inteiro não-negativo');
    const resolvida = gaiolaDoPasso(a, st);
    if (resolvida.erro) return grita(st, i, 'subdivisao', ...resolvida.erro);
    let { gaiola } = resolvida; const { declarados } = resolvida;
    /* O PONTO QUE DOIS PASSOS GRAVAM. O nome de ponto vale um valor só no dicionário da peça: duas gaiolas que dão o mesmo nome a pontos de
       lugares diferentes (dois ajudantes com o mesmo nome, ou o nome de um vinco) leem a mesma posição, e a última a gravar leva a outra junto
       (os para-choques do sedã ganharam um espinho até z 99 sem recusa nenhuma). O ponto que já é vértice de um passo `subdivisao` anterior e
       volta em outro sem `compartilha` para.  */
    if (a.compartilha != null && !(Array.isArray(a.compartilha) && a.compartilha.every((n) => typeof n === 'string'))) return grita(st, i, 'subdivisao', 'compartilha', 'compartilha precisa ser lista de nomes de ponto que este passo divide de propósito com um passo anterior');
    const compartilha = new Set(a.compartilha ?? []);
    for (const nome of compartilha) if (!declarados.includes(nome)) return grita(st, i, 'subdivisao', 'compartilha', `compartilha cita o ponto ${citar(nome)}, que não é vértice deste passo`);
    if (!st.pontosDaGaiola) st.pontosDaGaiola = new Map();
    for (const nome of declarados) {
      if (typeof nome !== 'string') continue;
      const antes = st.pontosDaGaiola.get(nome);
      if (antes && !compartilha.has(nome)) {
        return grita(st, i, 'subdivisao', 'vertices', `o ponto ${citar(nome)} já é vértice do passo ${antes.passo} (subdivisao, origem ${antes.origemId ?? 'sem origemId'}) e volta no passo ${i} (origem ${a.origemId ?? 'sem origemId'}): os dois passos leem a mesma posição do ponto, e se as gaiolas são de lugares diferentes a última a gravar o nome leva a outra junto; dê nomes ou prefixos diferentes às duas, ou declare compartilha: [${citar(nome)}] no passo ${i} se a gaiola divide o ponto de propósito`);
      }
      if (!antes) st.pontosDaGaiola.set(nome, { passo: i, origemId: a.origemId ?? null });
    }
    let espessura = null;
    if (a.espessura != null) {
      espessura = st.num(a.espessura);
      if (!Number.isFinite(espessura) || espessura <= 0) return grita(st, i, 'subdivisao', 'espessura', `a espessura precisa ser maior que zero, e veio ${espessura}`);
      if (a.lado != null && a.lado !== 'contraNormal' && a.lado !== 'normal') return grita(st, i, 'subdivisao', 'lado', `lado precisa ser 'contraNormal' (o material contra a normal das faces, o padrão) ou 'normal', e veio ${JSON.stringify(a.lado)}`);
    } else if (a.lado != null) return grita(st, i, 'subdivisao', 'lado', 'lado só vale com espessura: declare a espessura da chapa');
    let grupos = null;
    if (a.grupos != null) {
      if (espessura !== null) return grita(st, i, 'subdivisao', 'grupos', 'grupos só vale sem espessura: com espessura a origem já tem as partes externa, interna e borda');
      if (a.simetria != null) return grita(st, i, 'subdivisao', 'grupos', 'grupos não vale com simetria: a gaiola espelhada tem faces que o grupo não nomeou');
      const lidos = gruposPorNome(a.grupos, declarados, gaiola.faces);
      if (lidos.erro) return grita(st, i, 'subdivisao', 'grupos', lidos.erro);
      grupos = lidos.grupos;
    }
    let liso = false;
    if (a.liso !== false) {
      const angulo = a.liso == null ? LISO_PADRAO : st.num(a.liso);
      try { liso = valorDoLiso(angulo); } catch { return grita(st, i, 'subdivisao', 'liso', `liso precisa ser ângulo em graus entre 0 e 180 (padrão ${LISO_PADRAO}), ou false para as faces chapadas, e veio ${JSON.stringify(a.liso)}`); }
    }
    const quebra = a.quebraNosVincos ?? 'vivos';
    if (!QUEBRAS.includes(quebra)) return grita(st, i, 'subdivisao', 'quebraNosVincos', `quebraNosVincos precisa ser 'vivos' (o padrão: a sombra se divide nos vincos vivos), 'todos' (também nos de nitidez fracionária) ou 'nenhum', e veio ${JSON.stringify(quebra)}`);
    if (liso === false && a.quebraNosVincos != null) return grita(st, i, 'subdivisao', 'quebraNosVincos', 'quebraNosVincos só vale com as faces lisas; com liso: false toda aresta já divide a sombra');
    if (a.costuraExata != null && a.costuraExata !== true && a.costuraExata !== false) return grita(st, i, 'subdivisao', 'costuraExata', `costuraExata só aceita true (a costura da simetria sai em x = 0 exato, também na face interna da espessura) ou false, e veio ${JSON.stringify(a.costuraExata)}`);
    if (a.costuraExata === true && a.simetria !== 'x') return grita(st, i, 'subdivisao', 'costuraExata', "costuraExata só vale com simetria: 'x', porque a costura é a do plano x = 0 da gaiola espelhada; declare a simetria ou tire costuraExata");
    let curvasDeclaradas = null;
    if (a.curvas != null) {
      const nomes = new Map();
      declarados.forEach((v, k) => { if (typeof v === 'string') nomes.set(v, k); });
      const lidas = curvasPorNome(a.curvas, nomes, gaiola.faces);
      if (lidas.erro) return grita(st, i, 'subdivisao', 'curvas', lidas.erro);
      curvasDeclaradas = lidas.curvas;
    }
    if (a.juntar != null && a.juntar !== true && a.juntar !== false) return grita(st, i, 'subdivisao', 'juntar', `juntar só aceita true (os filhos coplanares de cada face da gaiola viram uma face só depois do último passo da receita) ou false, e veio ${JSON.stringify(a.juntar)}`);
    if (a.juntar === true && !(Math.trunc(st.num(a.niveis ?? 2)) > 0)) return grita(st, i, 'subdivisao', 'juntar', 'juntar precisa de niveis maior que zero: com nível 0 a superfície é a própria gaiola e não há filho para juntar');
    let r;
    let gruposDaGaiola = null;
    try {
      /* Com medidas, a malha entregue vai à superfície limite: sem isso o ponto medido ficaria a centímetros da malha de
         nível finito, e a cota não apareceria na peça. Sem medidas, a malha é a do nível pedido, como no oráculo. */
      r = subdividirCatmullClark({ ...gaiola, niveis: Math.trunc(st.num(a.niveis ?? 2)), borda: a.borda ?? 'suave', aoLimite: a.medidas != null, comVincos: true });
    } catch (e) { return grita(st, i, 'subdivisao', 'gaiola', String(e.message)); }
    if (grupos) {
      /* a superfície refinada, antes da espessura, tem as faces em ordem de descendência; a de cada grupo é a que desce de uma face dele */
      const dono = donoDasFaces(gaiola.faces, Math.trunc(st.num(a.niveis ?? 2)));
      if (dono.length !== r.faces.length) return grita(st, i, 'subdivisao', 'grupos', `a superfície refinada tem ${r.faces.length} faces e a descendência da gaiola ${dono.length}`);
      gruposDaGaiola = Object.fromEntries(grupos.map(([nome, membros]) => { const m = new Set(membros); return [nome, dono.flatMap((d, k) => (m.has(d) ? [k] : []))]; }));
    }
    /* as arestas da superfície em que a sombra se divide; com espessura, a face interna repete cada uma a nS vértices */
    const nS = r.vertices.length;
    /* a superfície refinada, antes da espessura: `aparar` (booleanas.js) a lê para deslocar a pele de dentro, mesmo depois de uma booleana ter cortado a chapa */
    const pele = { vertices: r.vertices, faces: r.faces };
    const quebras = liso === false || quebra === 'nenhum' ? [] : r.vincos.filter(([, , viva]) => quebra === 'todos' || viva).map(([p, q]) => [p, q]);
    let partes = null;
    if (espessura !== null) {
      /* A superfície subdividida é a face externa, e nela ficam as medidas; a interna e a parede das bordas livres e dos
         vãos são derivadas. Quando a espessura passa do raio local, o grito cita os pontos nomeados da gaiola mais perto
         de onde a face interna se dobra. */
      try {
        const s = espessarSuperficie({ vertices: r.vertices, faces: r.faces, espessura, lado: a.lado ?? 'contraNormal' });
        r = s; partes = s.partes;
      } catch (e) {
        if (!(e instanceof ErroDaEspessura)) return grita(st, i, 'subdivisao', 'espessura', String(e.message));
        const nomesDosLugares = new Set();
        const lugaresTexto = lugaresDaEspessura(e.lugares, r.vertices, gaiola, declarados, e.tipo, nomesDosLugares);
        return grita(st, i, 'subdivisao', 'espessura', `${e.motivo}${lugaresTexto}${notaDoRaioPedido(a.vincos, nomesDosLugares, e.lugares, espessura, st)}`);
      }
    }
    /* a costura da simetria em x = 0 exato: sem isso a face interna da espessura sai a 1e-19 m do plano, e quem solda pelo plano não a acha */
    if (a.costuraExata === true) {
      r = { ...r, vertices: costuraEmXExata(r.vertices, nS, espessura !== null).vertices };
      pele.vertices = espessura === null ? r.vertices : costuraEmXExata(pele.vertices, nS).vertices;
    }
    const limite = BLOCO + FAIXA_ESTENDIDA;
    if (r.vertices.length > limite || r.faces.length > limite) return grita(st, i, 'subdivisao', 'niveis', `a subdivisão gera ${r.vertices.length} vértices e ${r.faces.length} faces, acima do limite do passo (${limite})`);
    /* a junção: os filhos de cada face da gaiola, por pele, com o `vs` entregue; só os grupos de mais de um filho. Calculado antes de gravar a malha, para a recusa não deixar o passo pela metade. */
    let gruposDaJuncao = null;
    if (a.juntar === true) {
      const dono = donoDasFaces(gaiola.faces, Math.trunc(st.num(a.niveis ?? 2)));
      const peles = partes ? [['externa', partes.externa], ['interna', partes.interna]] : [['superficie', r.faces.map((_, k) => k)]];
      gruposDaJuncao = [];
      for (const [nome, indices] of peles) {
        if (indices.length !== dono.length) return grita(st, i, 'subdivisao', 'juntar', `juntar: contagem trocada entre a pele ${nome} (${indices.length}) e os filhos da gaiola (${dono.length})`);
        const porFace = new Map();
        indices.forEach((k, j) => { const lista = porFace.get(dono[j]); if (lista) lista.push(k); else porFace.set(dono[j], [k]); });
        const grupos = [];
        for (const filhos of porFace.values()) if (filhos.length > 1) grupos.push({ ids: filhos.map((k) => idDoPasso(i, k)), vs: filhos.map((k) => r.faces[k].map((v) => idDoPasso(i, v)).join(',')).join(';') });
        gruposDaJuncao.push({ passo: i, pele: nome, grupos });
      }
    }
    r.vertices.forEach((p, k) => addV(st, idDoPasso(i, k), p));
    const facesSaida = r.faces.map((f, k) => { const id = idDoPasso(i, k); addF(st, id, f.map((v) => idDoPasso(i, v))); return id; });
    if (liso !== false) {
      const naQuebra = new Set(quebras.map(([p, q]) => chave(p, q)));
      if (espessura !== null) for (const [p, q] of quebras) naQuebra.add(chave(p + nS, q + nS));
      r.faces.forEach((f, k) => {
        const face = st.F.get(facesSaida[k]); face.liso = liso;
        if (!naQuebra.size) return;
        const daFace = [];
        for (let j = 0; j < f.length; j++) {
          const p = f[j], q = f[(j + 1) % f.length];
          if (naQuebra.has(chave(p, q))) { const ip = idDoPasso(i, p), iq = idDoPasso(i, q); daFace.push(ip < iq ? [ip, iq] : [iq, ip]); }
        }
        if (daFace.length) face.quebras = daFace;
      });
    }
    if (a.origemId != null) {
      const daChapa = partes ? Object.fromEntries(Object.entries(partes).map(([nome, lista]) => [nome, lista.map((k) => facesSaida[k])])) : {};
      const contrato = { faces: facesSaida, espessura: partes !== null, ...daChapa };
      if (gruposDaGaiola) contrato.grupos = Object.fromEntries(Object.entries(gruposDaGaiola).map(([nome, lista]) => [nome, lista.map((k) => facesSaida[k])]));
      registraOrigem(st, i, 'subdivisao', a.origemId, contrato);
    }
    /* A gaiola da chapa, para a conferência dos vãos (`src/autoria/molduras-do-vao.js`) achar as aberturas pela borda livre dela:
       os nomes, as faces por índice da gaiola cheia (a simetria aplicada), as posições, os níveis e a imagem espelhada. Só leitura;
       nada disto entra na malha nem na forma canônica. Os vincos, os cantos e a borda completam a gaiola para o oráculo da superfície
       limite (`superficieLimite` de `subdivisao.js`), e `curvas`, com o campo do passo, é a marca das arestas que descendem de cada curva
       declarada, para a medida da emenda ler a curva, e não a borda entre as partes. */
    const indiceDoNome = new Map();
    declarados.forEach((v, k) => { if (typeof v === 'string') indiceDoNome.set(v, k); });
    if (gruposDaJuncao) (st.juncoes ??= []).push(...gruposDaJuncao);
    (st.chapas ??= []).push({
      passo: i, origemId: a.origemId ?? null, declarados: declarados.map((v) => (typeof v === 'string' ? v : null)), indiceDoNome,
      faces: gaiola.faces.map((f) => [...f]), vertices: gaiola.vertices.map((p) => [...p]), nVertices: gaiola.vertices.length,
      niveis: Math.trunc(st.num(a.niveis ?? 2)), simetria: a.simetria ?? null, imagem: gaiola.imagem ?? null,
      pele, espessura, lado: a.lado ?? 'contraNormal',
      vincos: gaiola.vincos.map((v) => [...v]), cantos: [...(gaiola.cantos ?? [])], borda: a.borda ?? 'suave',
      ...(curvasDeclaradas ? { curvas: curvasDaMalha(curvasDeclaradas, gaiola, Math.trunc(st.num(a.niveis ?? 2)), (k) => idDoPasso(i, k)) } : {}),
    });
  }
  };
}

/** aplicarJuncaoDaSubdivisao(st) -> o resumo da junção, ou null quando nenhum passo declarou `juntar: true`.
 *  O núcleo a chama uma vez, depois do último passo da receita: aplica `juntarFilhosCoplanares` aos grupos que os passos subdivisao com
 *  `juntar: true` registraram em `st.juncoes`. O que a receita deixa em outro lugar do estado e a junção não pode apagar fica protegido:
 *  os vértices das curvas declaradas da chapa, os que levam peso de osso e os que uma fusão (`merges`) deixou como destino. O resumo por
 *  pele (os grupos e o motivo de cada um que não juntou) fica em `chapas[].juncao`; `st.origens` segue citando os filhos que saíram. */
export function aplicarJuncaoDaSubdivisao(st) {
  if (!st.juncoes?.length) return null;
  const protegidos = new Set();
  for (const chapa of st.chapas ?? []) for (const c of chapa.curvas ?? []) for (const id of c.ids) protegidos.add(id);
  const pesados = new Set(st.pesos?.keys() ?? []);
  for (const v of pesados) protegidos.add(v);
  for (const m of st.merges ?? []) protegidos.add(m.para);
  const r = juntarFilhosCoplanares(st, st.juncoes.flatMap((j) => j.grupos), { protegidos, bloqueiam: pesados });
  let k = 0;
  for (const j of st.juncoes) {
    const resumo = { grupos: j.grupos.length, juntados: 0, incompletos: 0, tintas: 0, atributosDiferentes: 0, naoCoplanares: 0, semLaco: 0, usadosPorFora: 0, protegidos: 0, facesTiradas: 0 };
    const juntados = [];
    for (const g of j.grupos) { const destino = r.destinos[k++]; resumo[destino]++; if (destino === 'juntados') { resumo.facesTiradas += g.ids.length - 1; juntados.push({ ids: g.ids, vs: g.vs }); } }
    const chapa = st.chapas.find((c) => c.passo === j.passo);
    if (chapa) {
      (chapa.juncao ??= {})[j.pele] = resumo;
      /* os filhos de cada grupo que juntou, com o id e o `vs` de antes: `malhaAntesDaJuncao` (subdivisao.js) refaz a malha sem a junção por eles */
      if (juntados.length) (chapa.juncao.filhos ??= []).push(...juntados);
    }
  }
  /* a posição de cada vértice que saiu fica na chapa de onde ele veio (`chapas[].juncao.tirados`, id -> [x,y,z]): as réguas que leem a chapa
     pelo id do vértice medem a malha de antes da junção, que tem a mesma forma */
  if (r.tirados.size) {
    const donos = st.juncoes.map((j) => { const ids = new Set(); for (const g of j.grupos) for (const v of g.vs.split(/[,;]/)) ids.add(Number(v)); return ids; });
    for (const [id, pos] of r.tirados) {
      const k = donos.findIndex((ids) => ids.has(id));
      const chapa = k < 0 ? null : st.chapas.find((c) => c.passo === st.juncoes[k].passo);
      if (chapa) ((chapa.juncao ??= {}).tirados ??= {})[id] = pos;
    }
  }
  return r;
}
