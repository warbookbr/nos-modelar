/* memoria-das-medidas.js — a memória das medidas por parte e por par, chaveada pelo conteúdo de cada parte (plano da reconstrução rápida,
 * decisão da pessoa de 2026-12-04 sobre a nova ordem do custo fixo).
 *
 * O `descrever` da lataria pesada do carro leva uns 48 s nas medidas, e quase tudo é por parte (o sólido preparado, a topologia, o resumo
 * geométrico) ou por par de partes (a auditoria do contato, o atravessamento, a distância). Numa troca pequena, como a do pisca, só uma
 * parte muda, e a medida inteira rodava de novo. Aqui cada parte ganha uma chave do conteúdo dela, e cada medida por parte ou por par é
 * guardada sob as chaves das partes que lê: a parte que não mudou não é medida de novo, e o par cujo vizinho mudou é, porque a chave do
 * par leva as duas.
 *
 * A CHAVE DA PARTE É A GEOMETRIA EXATA, COM OS IDS: o nome da parte, e cada face dela na ordem de `neutro.F`, com o id, os ids dos
 * vértices e as três coordenadas de cada vértice, bit a bit (o zero negativo sai diferente do zero). As medidas guardadas leem só isso
 * (a triangulação, as arestas, a contenção, as mensagens com o id da face e o nome), e nada de material ou cor. Uma face com id ou
 * vértice que não é número deixa a parte sem chave, e ela é medida como sempre.
 *
 * O ARMAZÉM vem de quem chama, porque este módulo roda também na página e não conhece disco nem hash: `{ versao, hash(dado), ler(chave),
 * gravar(chave, valor) }`, em que `versao` é a assinatura do código das medidas (a chave que a ignorasse serviria a medida do código
 * velho), `hash` devolve o texto do resumo de um `Float64Array` ou de um texto, e `ler` devolve `undefined` quando não tem a chave. O de
 * disco está em `tools/modelar/armazem-das-medidas.mjs`. */

/** Uma chave por parte do neutro (`Map` nome -> texto), ou `null` para a parte que não se deixa chavear. */
export function chavesDasPartes(neutro, hash) {
  const tamanhos = new Map();
  const semChave = new Set();
  for (const face of neutro.F.values()) {
    const nome = face?.parte;
    if (typeof nome !== 'string' || nome === '') continue;
    if (!Array.isArray(face.vs) || typeof face.id !== 'number' || face.vs.some((v) => typeof v !== 'number')) semChave.add(nome);
    tamanhos.set(nome, (tamanhos.get(nome) ?? 0) + 2 + 4 * (Array.isArray(face.vs) ? face.vs.length : 0));
  }
  const dados = new Map();
  const posicao = new Map();
  for (const [nome, n] of tamanhos) if (!semChave.has(nome)) { dados.set(nome, new Float64Array(n)); posicao.set(nome, 0); }
  for (const face of neutro.F.values()) {
    const dado = dados.get(face?.parte);
    if (!dado) continue;
    let k = posicao.get(face.parte);
    dado[k++] = face.id;
    dado[k++] = face.vs.length;
    for (const v of face.vs) {
      const p = neutro.V.get(v);
      if (!p) { semChave.add(face.parte); break; }
      dado[k++] = v; dado[k++] = p[0]; dado[k++] = p[1]; dado[k++] = p[2];
    }
    posicao.set(face.parte, k);
  }
  const chaves = new Map();
  for (const nome of tamanhos.keys()) chaves.set(nome, semChave.has(nome) ? null : `${hash(`parte\u0000${nome}`)}.${hash(dados.get(nome))}`);
  return chaves;
}

/* o rótulo do corpo (`nome#corpoN`, o de `solidosSobDemanda`) tem a chave da parte e o índice: o corpo sai das faces da parte */
function chaveDoRotulo(memoria, rotulo) {
  const texto = String(rotulo);
  const corpo = /^(.*)#corpo(\d+)$/.exec(texto);
  const base = memoria.chaveDaParte(corpo ? corpo[1] : texto);
  return base ? `${base}#corpo${corpo ? corpo[2] : ''}` : null;
}

/** Dá a uma memória de auditoria (`criarMemoriaDeAuditoria`) o armazém e as chaves das partes do neutro dela. */
export function ligarArmazem(memoria, armazem) {
  if (!armazem) return memoria;
  let chaves = null;
  memoria.armazem = armazem;
  memoria.chaveDaParte = (nome) => { chaves ??= chavesDasPartes(memoria.neutro, armazem.hash); return chaves.get(nome) ?? null; };
  memoria.chaveDoRotulo = (rotulo) => chaveDoRotulo(memoria, rotulo);
  return memoria;
}

/** O valor guardado sob `chave` (com a versão do código), ou o que `calcular` devolve, guardado. Sem armazém, só calcula. */
export function lembrar(armazem, chave, calcular) {
  if (!armazem || !chave) return calcular();
  const completa = `${armazem.versao}|${chave}`;
  const guardado = armazem.ler(completa);
  if (guardado !== undefined) return guardado.valor;
  const valor = calcular();
  armazem.gravar(completa, { valor });
  return valor;
}

/** O número como texto exato (o zero negativo à parte), para entrar numa chave. */
export const numeroNaChave = (x) => (Object.is(x, -0) ? '-0' : String(x));
