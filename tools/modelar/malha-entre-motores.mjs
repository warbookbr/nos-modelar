/* malha-entre-motores.mjs — a impressão sha256 da malha neutra canônica de cada peça do acervo, gerada num motor e comparada com a de outro.
 *
 * POR QUE EXISTE. O núcleo promete a mesma malha para a mesma receita, mas usa `Math.sin` e `Math.cos` (último dígito livre na
 * especificação do JavaScript), roda no Node e no navegador, e a identidade dos pedaços de uma booleana segue a ordem dos triângulos
 * que a Manifold devolve. Esta ferramenta só mede: grava a impressão de cada peça e de cada parte num JSON e diz, entre dois JSON,
 * quais peças e partes divergem e quanto a posição de um vértice se mexeu. Não muda o núcleo, a receita nem as dependências.
 *
 * O QUE SE IMPRIME. `neutroCanonico` do núcleo (vértices e faces em ordem de id, órfãos e fusões), em JSON de números mais curtos que
 * voltam ao mesmo valor: um único bit de uma coordenada muda o texto. A impressão da parte cobre as faces dela com as coordenadas dos
 * vértices e o id da face. O hash é um sha256 escrito aqui em JavaScript puro, o mesmo no Node e no navegador.
 *
 * Os módulos do núcleo entram por importação dinâmica, depois de o gancho da Manifold alternativa (`--manifold`) estar registrado,
 * e os módulos do Node entram só nas funções que os usam, de modo que este arquivo também carrega dentro de uma página do navegador. */

const FORMATO = 'modelar.malha-entre-motores@1';

/* ---------- sha256 em JavaScript puro ---------- */
const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
  0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

/** sha256 em hexadecimal de um texto, lido como UTF-8. */
export function sha256(texto) {
  const dados = new TextEncoder().encode(texto);
  const total = Math.ceil((dados.length + 9) / 64) * 64;
  const bloco = new Uint8Array(total);
  bloco.set(dados);
  bloco[dados.length] = 0x80;
  const vista = new DataView(bloco.buffer);
  vista.setUint32(total - 8, Math.floor((dados.length * 8) / 0x100000000));
  vista.setUint32(total - 4, (dados.length * 8) >>> 0);
  const h = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
  const w = new Uint32Array(64);
  const rotacao = (x, n) => (x >>> n) | (x << (32 - n));
  for (let inicio = 0; inicio < total; inicio += 64) {
    for (let i = 0; i < 16; i++) w[i] = vista.getUint32(inicio + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = rotacao(w[i - 15], 7) ^ rotacao(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotacao(w[i - 2], 17) ^ rotacao(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i++) {
      const t1 = (hh + (rotacao(e, 6) ^ rotacao(e, 11) ^ rotacao(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) >>> 0;
      const t2 = ((rotacao(a, 2) ^ rotacao(a, 13) ^ rotacao(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
      hh = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    h[0] += a; h[1] += b; h[2] += c; h[3] += d; h[4] += e; h[5] += f; h[6] += g; h[7] += hh;
  }
  return [...h].map((x) => x.toString(16).padStart(8, '0')).join('');
}

/* ---------- a impressão de uma malha ---------- */
/* O zero negativo e o infinito saem distintos no texto; sem isto o JSON os confundiria com 0 e null. */
const substituir = (_chave, valor) => {
  if (typeof valor === 'number') {
    if (Object.is(valor, -0)) return '-0';
    if (!Number.isFinite(valor)) return `n:${valor}`;
  }
  return valor;
};

/** A impressão de um neutro: `{ total, faces, vertices, partes: { nome: sha256 } }` e, com `posicoes`, as coordenadas para medir desvio. */
export function impressaoDaMalha(neutro, neutroCanonico, { posicoes = false } = {}) {
  const canonico = neutroCanonico(neutro);
  const total = sha256(JSON.stringify(canonico, substituir));
  const ponto = new Map(canonico.V.map((linha) => [linha[0], linha.slice(1, 4)]));
  const porParte = new Map();
  for (const linha of canonico.F) {
    const parte = typeof linha[linha.length - 1] === 'string' ? linha[linha.length - 1] : '';
    if (!porParte.has(parte)) porParte.set(parte, []);
    porParte.get(parte).push(linha);
  }
  const partes = {};
  const idsDasPartes = {};
  for (const nome of [...porParte.keys()].sort()) {
    const linhas = porParte.get(nome);
    partes[nome === '' ? '(sem parte)' : nome] = sha256(JSON.stringify(linhas.map((l) => [l[0], l[1].map((id) => ponto.get(id) ?? null)]), substituir));
    if (posicoes) idsDasPartes[nome === '' ? '(sem parte)' : nome] = [...new Set(linhas.flatMap((l) => l[1]))].sort((a, b) => a - b);
  }
  const saida = { total, faces: canonico.F.length, vertices: canonico.V.length, partes };
  if (posicoes) {
    saida.posicoes = canonico.V.flatMap((l) => [l[0], l[1], l[2], l[3]]);
    saida.verticesDasPartes = idsDasPartes;
  }
  return saida;
}

/* ---------- a geração ---------- */
const receitaDoModulo = (modulo) => {
  const achada = Object.values(modulo ?? {}).find((v) => v && typeof v === 'object' && (Array.isArray(v.PASSOS) || Array.isArray(v.CHAMADAS_COMPOSICOES)));
  return modulo?.default ?? achada ?? modulo;
};

/** `entradas`: lista de `{ nome, carregar }`, em que `carregar()` devolve o módulo da receita. Devolve o objeto `pecas` do JSON. */
export async function imprimirPecas(entradas, { posicoes = false, aoMedir = null } = {}) {
  const { executarReceita } = await import('../../src/autoria/executar-receita.js');
  const { neutroCanonico } = await import('../../procedural/nucleo/nucleo.js');
  const pecas = {};
  for (const { nome, carregar } of [...entradas].sort((a, b) => (a.nome < b.nome ? -1 : a.nome > b.nome ? 1 : 0))) {
    const t0 = Date.now();
    try {
      const receita = receitaDoModulo(await carregar());
      const { neutro } = executarReceita(receita);
      pecas[nome] = impressaoDaMalha(neutro, neutroCanonico, { posicoes });
    } catch (erro) {
      pecas[nome] = { erro: String(erro?.message ?? erro).split('\n')[0].slice(0, 200) };
    }
    aoMedir?.(nome, Date.now() - t0, pecas[nome]);
  }
  return pecas;
}

/* ---------- a comparação ---------- */
const relatarVertices = (a, b, ids = null) => {
  if (!a.posicoes || !b.posicoes) return null;
  const pa = new Map(), pb = new Map();
  for (let i = 0; i < a.posicoes.length; i += 4) pa.set(a.posicoes[i], a.posicoes.slice(i + 1, i + 4));
  for (let i = 0; i < b.posicoes.length; i += 4) pb.set(b.posicoes[i], b.posicoes.slice(i + 1, i + 4));
  let maior = 0, comuns = 0, soDeUm = 0;
  for (const id of ids ?? pa.keys()) {
    const x = pa.get(id), y = pb.get(id);
    if (!x || !y) { soDeUm++; continue; }
    comuns++;
    for (let k = 0; k < 3; k++) maior = Math.max(maior, Math.abs(x[k] - y[k]));
  }
  /* sem vértice em comum (os ids foram renumerados) o desvio não se mede por id */
  return comuns === 0 || soDeUm > 0 ? { desvio: soDeUm > 0 ? null : maior, comuns, soDeUm } : { desvio: maior, comuns, soDeUm };
};

/** Compara dois JSON gerados. Devolve `{ pecas: [{ nome, situacao, partes, desvio }], resumo }`. */
export function compararImpressoes(a, b) {
  const nomes = [...new Set([...Object.keys(a.pecas ?? {}), ...Object.keys(b.pecas ?? {})])].sort();
  const pecas = [];
  const resumo = { comparadas: 0, iguais: 0, divergem: 0, erro: 0, soEmUm: 0, partesDivergentes: 0 };
  for (const nome of nomes) {
    const x = a.pecas?.[nome], y = b.pecas?.[nome];
    if (!x || !y) { resumo.soEmUm++; pecas.push({ nome, situacao: 'so-em-um', onde: x ? 'primeiro' : 'segundo' }); continue; }
    resumo.comparadas++;
    if (x.erro || y.erro) {
      if (x.erro && y.erro && x.erro === y.erro) { resumo.iguais++; pecas.push({ nome, situacao: 'igual', erro: x.erro }); }
      else { resumo.erro++; pecas.push({ nome, situacao: 'erro', primeiro: x.erro ?? null, segundo: y.erro ?? null }); }
      continue;
    }
    if (x.total === y.total) { resumo.iguais++; pecas.push({ nome, situacao: 'igual' }); continue; }
    resumo.divergem++;
    const nomesDePartes = [...new Set([...Object.keys(x.partes), ...Object.keys(y.partes)])].sort();
    const partes = [];
    for (const parte of nomesDePartes) {
      if (x.partes[parte] === y.partes[parte]) continue;
      const medida = relatarVertices(x, y, x.verticesDasPartes?.[parte] ?? null);
      partes.push({ parte, situacao: !x.partes[parte] || !y.partes[parte] ? 'so-em-um' : 'diverge', desvio: medida?.desvio ?? null });
    }
    resumo.partesDivergentes += partes.length;
    const medida = relatarVertices(x, y);
    pecas.push({
      nome, situacao: 'diverge', faces: [x.faces, y.faces], vertices: [x.vertices, y.vertices], partes,
      desvio: medida?.desvio ?? null,
      desvioNota: medida ? (medida.soEmUm > 0 ? `${medida.soEmUm} vértices sem par pelo id (topologia ou numeração mudou)` : null) : 'posições não gravadas',
    });
  }
  return { pecas, resumo };
}

export function formatarComparacao({ pecas, resumo }) {
  const linhas = [`${resumo.comparadas} peças comparadas: ${resumo.iguais} iguais, ${resumo.divergem} divergem, ${resumo.erro} com erro só de um lado, ${resumo.soEmUm} só em um dos arquivos; ${resumo.partesDivergentes} partes divergentes.`];
  for (const p of pecas) {
    if (p.situacao === 'igual') continue;
    if (p.situacao === 'so-em-um') { linhas.push(`${p.nome}: só no ${p.onde} arquivo`); continue; }
    if (p.situacao === 'erro') { linhas.push(`${p.nome}: erro ${p.primeiro ?? '(nenhum)'} | ${p.segundo ?? '(nenhum)'}`); continue; }
    const desvio = p.desvio == null ? `desvio n/d${p.desvioNota ? ` (${p.desvioNota})` : ''}` : `maior desvio ${p.desvio.toExponential(3)} m`;
    linhas.push(`${p.nome}: diverge, faces ${p.faces.join(' → ')}, ${desvio}`);
    for (const q of p.partes) linhas.push(`    parte ${q.parte}: ${q.situacao}${q.desvio == null ? '' : `, desvio ${q.desvio.toExponential(3)} m`}`);
  }
  return linhas.join('\n');
}

export function cabecalho(extra = {}) {
  const motor = typeof process !== 'undefined' && process.versions?.node ? { motor: 'node', versao: process.versions.node, v8: process.versions.v8 }
    : { motor: 'navegador', agente: typeof navigator !== 'undefined' ? navigator.userAgent : null };
  return { formato: FORMATO, ...motor, ...extra };
}

/* ---------- a linha de comando (só no Node) ---------- */
const AJUDA = `malha-entre-motores — a impressão sha256 da malha de cada peça do acervo, e a comparação entre dois motores

Uso:
  node tools/modelar/malha-entre-motores.mjs gerar [--saida=<arquivo>] [--pecas=a,b] [--exceto=a,b] [--posicoes] [--motor=node|chromium] [--manifold=<pasta>]
  node tools/modelar/malha-entre-motores.mjs comparar <a.json> <b.json> [--json]

  gerar            executa cada peça do acervo (procedural/pecas) e grava a impressão da malha dela e de cada parte
  --pecas=<lista>  só estas peças (nomes como o caminho sob procedural/pecas, separados por vírgula)
  --exceto=<lista> pula estas peças
  --posicoes       grava também as coordenadas dos vértices, para o comparar medir o desvio de posição
  --motor=chromium roda o mesmo gerador dentro do Chromium, numa página servida pelo vite do projeto
  --manifold=<p>   usa a manifold-3d instalada em <p>/node_modules em vez da do projeto (só no Node)
  --saida=<arq>    onde gravar o JSON (padrão: a saída padrão)
  comparar         diz quais peças e partes divergem entre dois JSON e o maior desvio de posição, quando ambos têm posições
  --json           imprime o resultado do comparar em JSON
  --ajuda          este texto

Só mede: não muda o núcleo, a receita nem as dependências. O comparar sai 0 mesmo com divergência; quem conduz lê a tabela.`;

async function receitasDoAcervo() {
  const { readdirSync } = await import('node:fs');
  const { join, relative, resolve } = await import('node:path');
  const { fileURLToPath } = await import('node:url');
  const pasta = resolve(fileURLToPath(new URL('../../procedural/pecas', import.meta.url)));
  const achadas = [];
  const varrer = (dir) => {
    let entradas;
    try { entradas = readdirSync(dir, { withFileTypes: true }); } catch { return; }
    if (entradas.some((e) => e.isFile() && e.name === 'receita.js')) achadas.push(join(dir, 'receita.js'));
    for (const e of entradas) if (e.isDirectory() && e.name !== 'referencias' && e.name !== 'rodadas') varrer(join(dir, e.name));
  };
  varrer(pasta);
  return achadas.sort().map((arquivo) => ({ nome: relative(pasta, join(arquivo, '..')).replaceAll('\\', '/'), arquivo }));
}

export function lerArgumentos(argv) {
  const o = { comando: null, posicionais: [], posicoes: false, json: false, motor: 'node' };
  const conhecidas = ['saida', 'pecas', 'exceto', 'posicoes', 'motor', 'manifold', 'json', 'ajuda'];
  for (const a of argv) {
    if (!a.startsWith('--')) { if (!o.comando) o.comando = a; else o.posicionais.push(a); continue; }
    const [nome, ...resto] = a.slice(2).split('=');
    const valor = resto.join('=');
    if (!conhecidas.includes(nome)) throw new Error(`malha-entre-motores: opção desconhecida --${nome}. Aceitas: ${conhecidas.map((c) => `--${c}`).join(', ')}`);
    if (['posicoes', 'json', 'ajuda'].includes(nome)) { if (valor) throw new Error(`malha-entre-motores: --${nome} não leva valor`); o[nome] = true; continue; }
    if (!valor) throw new Error(`malha-entre-motores: --${nome} pede um valor (--${nome}=...)`);
    o[nome] = ['pecas', 'exceto'].includes(nome) ? valor.split(',').filter(Boolean) : valor;
  }
  if (o.motor !== 'node' && o.motor !== 'chromium') throw new Error(`malha-entre-motores: --motor aceita node ou chromium, recebeu ${o.motor}`);
  return o;
}

async function registrarManifoldAlternativa(pasta) {
  const { register } = await import('node:module');
  const { pathToFileURL } = await import('node:url');
  const { resolve } = await import('node:path');
  const base = pathToFileURL(`${resolve(pasta)}/`).href;
  const gancho = `export async function resolve(especificador, contexto, proximo) {
    if (especificador === 'manifold-3d') return proximo(especificador, { ...contexto, parentURL: ${JSON.stringify(`${base}package.json`)} });
    return proximo(especificador, contexto);
  }`;
  register(`data:text/javascript,${encodeURIComponent(gancho)}`, import.meta.url);
}

async function versaoDaManifold() {
  const { readFileSync, existsSync } = await import('node:fs');
  const { dirname, join } = await import('node:path');
  const { fileURLToPath } = await import('node:url');
  let dir = dirname(fileURLToPath(import.meta.resolve('manifold-3d')));
  while (!existsSync(join(dir, 'package.json')) || JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).name !== 'manifold-3d') {
    const acima = dirname(dir);
    if (acima === dir) return null;
    dir = acima;
  }
  return JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).version;
}

function filtrar(receitas, { pecas, exceto }) {
  let lista = receitas;
  if (pecas) {
    const faltam = pecas.filter((p) => !receitas.some((r) => r.nome === p));
    if (faltam.length) throw new Error(`malha-entre-motores: peça fora do acervo: ${faltam.join(', ')}`);
    lista = lista.filter((r) => pecas.includes(r.nome));
  }
  if (exceto) lista = lista.filter((r) => !exceto.includes(r.nome));
  return lista;
}

async function gerarNoNode(o) {
  const { pathToFileURL } = await import('node:url');
  if (o.manifold) await registrarManifoldAlternativa(o.manifold);
  const lista = filtrar(await receitasDoAcervo(), o);
  const t0 = Date.now();
  const pecas = await imprimirPecas(
    lista.map((r) => ({ nome: r.nome, carregar: () => import(/* @vite-ignore */ pathToFileURL(r.arquivo).href) })),
    { posicoes: o.posicoes, aoMedir: (nome, ms) => process.stderr.write(`${nome} ${ms} ms\n`) },
  );
  return { ...cabecalho({ manifold: await versaoDaManifold().catch(() => null) }), tempoMs: Date.now() - t0, pecas };
}

async function gerarNoChromium(o) {
  const { createRequire } = await import('node:module');
  const { fileURLToPath } = await import('node:url');
  const { resolve, relative } = await import('node:path');
  const raiz = resolve(fileURLToPath(new URL('../..', import.meta.url)));
  const lista = filtrar(await receitasDoAcervo(), o);
  const { createServer } = await import('vite');
  const { chromium } = createRequire(import.meta.url)('playwright');
  const { lancarChromium } = await import('./navegador.mjs');
  const servidor = await createServer({ root: raiz, base: '/', logLevel: 'error', server: { port: 0, host: '127.0.0.1' } });
  await servidor.listen();
  const porta = servidor.httpServer.address().port;
  const navegador = await lancarChromium(chromium);
  try {
    const pagina = await navegador.newPage();
    pagina.on('pageerror', (e) => process.stderr.write(`pageerror: ${e.message}\n`));
    await pagina.goto(`http://127.0.0.1:${porta}/LICENSE`);
    const t0 = Date.now();
    const entradas = lista.map((r) => ({ nome: r.nome, url: `/${relative(raiz, r.arquivo).replaceAll('\\', '/')}` }));
    /* o texto roda como módulo na página; assim o `import` dinâmico não passa pelo empacotamento da função do Playwright */
    const roteiro = `(async () => {
      const ferramenta = await import('/tools/modelar/malha-entre-motores.mjs');
      const es = ${JSON.stringify(entradas)};
      return { pecas: await ferramenta.imprimirPecas(es.map((e) => ({ nome: e.nome, carregar: () => import(e.url) })), { posicoes: ${o.posicoes ? 'true' : 'false'} }), cab: ferramenta.cabecalho() };
    })()`;
    const pecas = await pagina.evaluate(roteiro);
    return { ...pecas.cab, tempoMs: Date.now() - t0, manifold: await versaoDaManifold().catch(() => null), pecas: pecas.pecas };
  } finally {
    await navegador.close();
    await servidor.close();
  }
}

async function principal() {
  let o;
  try { o = lerArgumentos(process.argv.slice(2)); } catch (e) { console.error(e.message); process.exit(2); }
  const { readFileSync, writeFileSync } = await import('node:fs');
  if (o.ajuda || !o.comando) { console.log(AJUDA); process.exit(o.ajuda ? 0 : 2); }
  if (o.comando === 'gerar') {
    const resultado = await (o.motor === 'chromium' ? gerarNoChromium(o) : gerarNoNode(o));
    const texto = `${JSON.stringify(resultado)}\n`;
    if (o.saida) writeFileSync(o.saida, texto); else process.stdout.write(texto);
    const n = Object.keys(resultado.pecas).length, erros = Object.values(resultado.pecas).filter((p) => p.erro).length;
    process.stderr.write(`${n} peças impressas (${erros} com erro) em ${resultado.tempoMs} ms\n`);
    process.exit(0);
  }
  if (o.comando === 'comparar') {
    if (o.posicionais.length !== 2) { console.error('malha-entre-motores: comparar pede dois arquivos JSON'); process.exit(2); }
    const [a, b] = o.posicionais.map((f) => JSON.parse(readFileSync(f, 'utf8')));
    const r = compararImpressoes(a, b);
    console.log(o.json ? JSON.stringify(r, null, 2) : formatarComparacao(r));
    process.exit(0);
  }
  console.error(`malha-entre-motores: comando desconhecido ${o.comando} (gerar ou comparar)`);
  process.exit(2);
}

if (typeof process !== 'undefined' && process.argv?.[1] && import.meta.url.startsWith('file:')) {
  const { pathToFileURL } = await import('node:url');
  if (import.meta.url === pathToFileURL(process.argv[1]).href) await principal();
}
