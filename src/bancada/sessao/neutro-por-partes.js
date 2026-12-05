/* neutro-por-partes.js — o neutro do núcleo em arquivos binários por parte, para a página da bancada receber só as partes que mudaram
 * (plano da reconstrução rápida, a malha por diferença). Puro: serve ao Node e ao navegador.
 *
 * O neutro inteiro em texto (`neutro-em-texto.js`) passava de 120 MB na lataria pesada do carro, e a página o lia e o montava inteiro a
 * cada captura, mesmo quando só o pisca tinha mudado. Aqui o neutro vira:
 *   - um arquivo por parte (as faces de `face.parte`, as faces sem parte num grupo à parte, e os vértices que nenhuma face usa noutro),
 *     com as faces em texto exato (o codec de `neutro-em-texto.js`) e as coordenadas dos vértices delas em `Float64Array`. O nome do
 *     arquivo é o resumo do conteúdo (`chave`): a parte igual tem o mesmo arquivo, e a página que já a leu não a lê de novo;
 *   - a cabeça, uma por neutro: os outros campos do neutro (em texto exato, com a descrição de cada um), a lista das partes com a chave,
 *     e a ordem de inserção das faces e dos vértices (`Uint32Array`), para o neutro montado ter os `Map` na mesma ordem do original.
 * A montagem (`montarNeutro`) devolve um neutro igual ao original campo a campo, com objetos novos a cada montagem (o que a página
 * guarda não é o que ela entrega), e com a chave de cada grupo em `CHAVES_DAS_PARTES`, que o adaptador usa para não refazer a malha
 * do grupo de partes que não mudou. */
import { lerNeutroEmTexto, neutroEmTexto } from '../../../procedural/nucleo/planejador/neutro-em-texto.js';

export const FORMATO_DO_NEUTRO_POR_PARTES = 'mecanifica.neutro-por-partes@1';
/* a chave de cada grupo de faces no neutro montado: `Map` nome do grupo -> chave do arquivo */
export const CHAVES_DAS_PARTES = Symbol.for('mecanifica.chavesDasPartes');
export const GRUPO_SEM_PARTE = '\u0000sem-parte';
const GRUPO_DOS_SOLTOS = '\u0000vertices-soltos';
const MAGIA_DA_PARTE = 0x3150_4e4d; /* 'MNP1' */
const MAGIA_DA_CABECA = 0x3143_4e4d; /* 'MNC1' */
const MAGIA_DO_CAMPO = 0x3146_4e4d; /* 'MNF1' */
/* O CAMPO GRANDE FORA DA CABEÇA, LIDO SÓ QUANDO ALGUÉM O PEDE. Na lataria pesada, `procedencia` (55 MB em texto), `origens` (17 MB) e
   `chapas` (9 MB) mudam a cada troca de forma e só a visão de curvatura lê a procedência; a página que não os pede não os lê. O campo
   de mais de `LIMITE_DO_CAMPO_NA_CABECA` caracteres vai a um arquivo próprio, com o nome pelo conteúdo, e o neutro montado o tem como
   propriedade que o lê na primeira leitura (com a mesma enumerabilidade do original) e devolve o mesmo valor dali em diante. */
export const LIMITE_DO_CAMPO_NA_CABECA = 64 * 1024;

/** O grupo de uma face: o nome da parte, ou `GRUPO_SEM_PARTE`. */
export const grupoDaFace = (face) => (typeof face?.parte === 'string' && face.parte !== '' ? face.parte : GRUPO_SEM_PARTE);

const codificador = typeof TextEncoder === 'undefined' ? null : new TextEncoder();
const decodificador = typeof TextDecoder === 'undefined' ? null : new TextDecoder();
const preenchimento = (n) => (8 - (n % 8)) % 8;

/* [magia u32][tamanho do texto u32][texto utf-8][zeros até múltiplo de 8][os números] */
function empacotar(magia, texto, numeros) {
  const bytesDoTexto = codificador.encode(texto);
  const inicio = 8 + bytesDoTexto.length + preenchimento(8 + bytesDoTexto.length);
  const saida = new Uint8Array(inicio + numeros.byteLength);
  const cab = new DataView(saida.buffer);
  cab.setUint32(0, magia, true);
  cab.setUint32(4, bytesDoTexto.length, true);
  saida.set(bytesDoTexto, 8);
  saida.set(new Uint8Array(numeros.buffer, numeros.byteOffset, numeros.byteLength), inicio);
  return saida;
}
function desempacotar(bytes, magia, qual) {
  const vista = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.byteLength < 8 || vista.getUint32(0, true) !== magia) throw new TypeError(`neutro por partes: ${qual} com formato desconhecido`);
  const tamanho = vista.getUint32(4, true);
  const texto = decodificador.decode(bytes.subarray(8, 8 + tamanho));
  const inicio = 8 + tamanho + preenchimento(8 + tamanho);
  return { texto, numeros: bytes.buffer.slice(bytes.byteOffset + inicio, bytes.byteOffset + bytes.byteLength) };
}

/* o vértice vai em binário quando é uma lista de três números; senão o grupo leva os vértices no texto */
const ehPonto = (p) => Array.isArray(p) && p.length === 3 && typeof p[0] === 'number' && typeof p[1] === 'number' && typeof p[2] === 'number' && Object.keys(p).length === 3;

/**
 * Divide o neutro: `{ cabeca(chaves): Uint8Array, partes: [{ grupo, bytes }] }`. `cabeca(chaves)` recebe a chave de cada parte, na ordem
 * de `partes`, porque quem calcula a chave (o resumo dos bytes) é quem grava; `impressao` é a impressão da receita, como no texto.
 */
export function dividirNeutro(neutro, { impressao = null } = {}) {
  const grupos = new Map();
  const grupoDe = (nome) => { let g = grupos.get(nome); if (!g) { g = { nome, faces: [], vids: [], vistos: new Set() }; grupos.set(nome, g); } return g; };
  const indiceDaFace = [];
  for (const [chave, face] of neutro.F) {
    const g = grupoDe(grupoDaFace(face));
    indiceDaFace.push(g);
    g.faces.push([chave, face]);
    for (const v of Array.isArray(face?.vs) ? face.vs : []) if (!g.vistos.has(v)) { g.vistos.add(v); g.vids.push(v); }
  }
  /* o vértice que nenhuma face usa fica num grupo à parte, para o `Map` montado ter todos */
  const usados = new Set();
  for (const g of grupos.values()) for (const v of g.vids) usados.add(v);
  for (const v of neutro.V.keys()) if (!usados.has(v)) { const g = grupoDe(GRUPO_DOS_SOLTOS); g.vids.push(v); g.vistos.add(v); }
  const lista = [...grupos.values()];
  const indiceDoGrupo = new Map(lista.map((g, i) => [g, i]));
  const partes = lista.map((g) => {
    const binario = g.vids.every((v) => ehPonto(neutro.V.get(v)));
    const corpo = { F: new Map(g.faces), vids: g.vids, ...(binario ? {} : { V: new Map(g.vids.map((v) => [v, neutro.V.get(v)])) }) };
    const coordenadas = new Float64Array(binario ? g.vids.length * 3 : 0);
    if (binario) g.vids.forEach((v, i) => { const p = neutro.V.get(v); coordenadas[3 * i] = p[0]; coordenadas[3 * i + 1] = p[1]; coordenadas[3 * i + 2] = p[2]; });
    return { grupo: g.nome, bytes: empacotar(MAGIA_DA_PARTE, neutroEmTexto(corpo), coordenadas) };
  });
  /* a ordem dos vértices: para cada vértice de V, o grupo que o traz (o primeiro, na ordem dos grupos) e a posição nele */
  const ondeEsta = new Map();
  lista.forEach((g, gi) => g.vids.forEach((v, i) => { if (!ondeEsta.has(v)) ondeEsta.set(v, [gi, i]); }));
  const nV = neutro.V.size;
  const numeros = new Uint32Array(indiceDaFace.length + 2 * nV);
  indiceDaFace.forEach((g, i) => { numeros[i] = indiceDoGrupo.get(g); });
  let k = indiceDaFace.length;
  for (const v of neutro.V.keys()) { const [gi, i] = ondeEsta.get(v); numeros[k] = gi; numeros[k + nV] = i; k += 1; }
  /* os outros campos, com a descrição de cada um; V e F ficam como marca, e a montagem os põe de volta com a mesma descrição */
  const resto = {};
  const campos = [];
  for (const nome of Reflect.ownKeys(neutro).filter((n) => typeof n === 'string')) {
    const d = Object.getOwnPropertyDescriptor(neutro, nome);
    if (nome !== 'V' && nome !== 'F' && 'value' in d) {
      const so = {};
      Object.defineProperty(so, 'valor', { value: d.value, enumerable: true });
      const texto = neutroEmTexto(so);
      if (texto.length > LIMITE_DO_CAMPO_NA_CABECA) {
        campos.push({ nome, descricao: { enumerable: d.enumerable, configurable: d.configurable }, bytes: empacotar(MAGIA_DO_CAMPO, texto, new Uint8Array(0)) });
        continue;
      }
    }
    Object.defineProperty(resto, nome, { ...d, value: nome === 'V' || nome === 'F' ? null : d.value });
  }
  const textoDoResto = neutroEmTexto(resto, { impressao });
  const cabeca = (chaves, chavesDosCampos = []) => empacotar(MAGIA_DA_CABECA, JSON.stringify({
    resto: textoDoResto,
    grupos: lista.map((g, i) => ({ nome: g.nome, chave: chaves[i] })),
    campos: campos.map((c, i) => ({ nome: c.nome, descricao: c.descricao, chave: chavesDosCampos[i] })),
    nomes: Reflect.ownKeys(neutro).filter((n) => typeof n === 'string'),
    faces: indiceDaFace.length,
    vertices: nV,
  }), numeros);
  return { cabeca, partes, campos: campos.map(({ nome, bytes }) => ({ nome, bytes })) };
}

/** Lê a cabeça: `{ impressao, grupos: [{ nome, chave }], ler() }`, em que `ler()` dá o resto do neutro e a ordem. */
export function lerCabeca(bytes) {
  const { texto, numeros } = desempacotar(bytes, MAGIA_DA_CABECA, 'cabeça');
  const dado = JSON.parse(texto);
  const lido = lerNeutroEmTexto(dado.resto);
  return { impressao: lido.impressao, grupos: dado.grupos, campos: dado.campos ?? [], nomes: dado.nomes, resto: lido.neutro, faces: dado.faces, vertices: dado.vertices, ordem: new Uint32Array(numeros) };
}

/** As chaves que a cabeça cita (as partes e os campos), sem montar o resto: a varredura da pasta das partes poupa as que uma cabeça usa. */
export function chavesDaCabeca(bytes) {
  const dado = JSON.parse(desempacotar(bytes, MAGIA_DA_CABECA, 'cabeça').texto);
  return [...dado.grupos.map((g) => g.chave), ...(dado.campos ?? []).map((c) => c.chave)];
}

/** Lê o arquivo de um campo grande: o valor dele. */
export function lerCampo(bytes) {
  return lerNeutroEmTexto(desempacotar(bytes, MAGIA_DO_CAMPO, 'campo').texto).neutro.valor;
}

/** Lê o arquivo de uma parte: `{ F: Map, vids, V?: Map, coordenadas: Float64Array }`, que a página guarda e não entrega. */
export function lerParte(bytes) {
  const { texto, numeros } = desempacotar(bytes, MAGIA_DA_PARTE, 'parte');
  const corpo = lerNeutroEmTexto(texto).neutro;
  return { F: corpo.F, vids: corpo.vids, V: corpo.V ?? null, coordenadas: new Float64Array(numeros) };
}

/**
 * O neutro montado da cabeça e das partes lidas (`partes`: `Map` chave -> parte lida). Os objetos saem novos (as faces e os pontos são
 * cópias): a página guarda as partes lidas entre uma captura e a seguinte, e a peça que ela monta não pode alterar o guardado.
 */
export function montarNeutro(cabeca, partes, { campo = () => { throw new Error('neutro por partes: sem leitor de campo'); } } = {}) {
  const grupos = cabeca.grupos.map((g) => {
    const lida = partes.get(g.chave);
    if (!lida) throw new Error(`neutro por partes: falta a parte '${g.nome}' (${g.chave})`);
    return lida;
  });
  const F = new Map();
  const cursores = new Array(grupos.length).fill(0);
  /* uma cópia por grupo (uma chamada só de `structuredClone`, e não uma por face) */
  const entradas = grupos.map((g) => [...structuredClone(g.F)]);
  for (let i = 0; i < cabeca.faces; i += 1) {
    const gi = cabeca.ordem[i];
    const [chave, face] = entradas[gi][cursores[gi]];
    cursores[gi] += 1;
    F.set(chave, face);
  }
  const copiasDeV = grupos.map((g) => (g.V ? structuredClone(g.V) : null));
  const V = new Map();
  const base = cabeca.faces;
  for (let k = 0; k < cabeca.vertices; k += 1) {
    const g = grupos[cabeca.ordem[base + k]];
    const i = cabeca.ordem[base + cabeca.vertices + k];
    const v = g.vids[i];
    V.set(v, g.V ? copiasDeV[cabeca.ordem[base + k]].get(v) : [g.coordenadas[3 * i], g.coordenadas[3 * i + 1], g.coordenadas[3 * i + 2]]);
  }
  const neutro = {};
  const grandes = new Map(cabeca.campos.map((c) => [c.nome, c]));
  /* os campos na ordem do original; a cabeça é lida de novo a cada montagem, e o resto dela não é guardado. O campo grande é lido na
     primeira leitura (`campo(chave)` devolve o valor; cada neutro montado lê o seu). */
  for (const nome of cabeca.nomes) {
    const c = grandes.get(nome);
    if (c) {
      let lido = false;
      let valor;
      Object.defineProperty(neutro, nome, {
        enumerable: c.descricao.enumerable,
        configurable: c.descricao.configurable,
        get() { if (!lido) { valor = campo(c.chave); lido = true; } return valor; },
      });
      continue;
    }
    const d = Object.getOwnPropertyDescriptor(cabeca.resto, nome);
    Object.defineProperty(neutro, nome, { ...d, value: nome === 'V' ? V : nome === 'F' ? F : d.value });
  }
  Object.defineProperty(neutro, CHAVES_DAS_PARTES, { value: new Map(cabeca.grupos.map((g) => [g.nome, g.chave])), enumerable: false });
  return neutro;
}
