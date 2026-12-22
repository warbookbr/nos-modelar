/* descrever-partes.js — mede uma peça da Oficina POR NOME de parte, sem Three.js:
   caixa alinhada aos eixos, centro, dimensões e faces de cada parte, e a folga
   ou a interpenetração entre pares de partes. É o lado headless da conferência
   que a foto não dá — foto não tem escala nem gnômon de eixo (ATRITOS-AUTORIA
   A-13), e a resposta certa para "o eixo está em X?" é um número.

   Consome só o estado neutro de `nucleo()` (`V`, `F`, `face.parte`): não conhece
   Three.js, freio, carro nem interface. A caixa do `adaptarThree` é por MALHA e
   depende de Three — esta é por PARTE SEMÂNTICA e roda em qualquer lugar.

   Consumidores: o CLI `tools/modelar/descrever-peca.mjs` (`npm run descrever`)
   e o painel de diagnóstico da bancada — uma verdade só sobre a mesma medida.

   ESCOPO: caixa, dimensão e componentes conexos são observações geométricas
   gerais. Já os rótulos `folga`, `encosta` e `interpenetra` formam uma régua de
   MONTAGEM RÍGIDA, calibrada no freio a disco: um par só pode ser reprovado se
   sua relação funcional esperada estiver declarada. Não é gate universal para
   objetos orgânicos, deformáveis ou propositalmente sobrepostos (pele, folhas,
   pelos, roupas, músculos). Nesses casos a caixa ainda orienta inspeção, mas
   contato exige regra própria de topologia, superfície, silhueta ou pose.

   UMA medida só de relação, medida entre CORPOS. Um corpo é um componente
   conexo da parte (faces ligadas por vértice compartilhado): o `disco` tem dois
   corpos — a pista e o chapéu que recua para dentro —, a `pinca` tem três — a
   ponte e as duas garras. A caixa de cada corpo é comparada com a de cada corpo
   da outra parte, e vence o par que decide: se algum par se invade, a relação é
   `interpenetra` pelo par MAIS invadido; senão, se algum encosta, `encosta`;
   senão `folga`, pelo par mais próximo.

   Por que corpo e não envelope da parte inteira: o envelope mente em peça oca —
   a caixa do `disco` engloba pista e chapéu e acusaria a pastilha interna como
   se estivesse dentro do disco. Por que corpo e não par de FACES: face plana
   alinhada ao eixo tem espessura ZERO na sua normal, então o vão naquele eixo
   nunca é negativo e `interpenetra` fica INALCANÇÁVEL — a medida por face dava
   `encosta` para dois cubos 50% sobrepostos e `folga` para um cubo inteiramente
   engolido por outro. Uma régua que dá o mesmo número para a montagem certa e
   para a errada não é régua. Por isso a medida por par de faces foi removida em
   vez de virar segunda coluna: duas verdades sobre a mesma pergunta é o defeito,
   não a cura.

   A medida da caixa é conservadora, e sempre para o MESMO lado: a caixa de um
   corpo é maior ou igual ao corpo, então `folga` é limite inferior da folga
   real e a sobreposição de caixas pode existir sem que os sólidos se cruzem. A
   garantia que importa é a inversa: `folga` e `encosta` NUNCA escondem invasão
   real — se as caixas estão separadas, os sólidos também estão.

   POR ISSO `interpenetra` SÓ SAI QUANDO O SÓLIDO CONFIRMA. O par cujas caixas
   se sobrepõem é medido de novo pelo MESMO teste de sólidos do contato
   declarado (`auditarParDeSolidos`, parte contra parte): se os sólidos
   `encostam`, a relação sai `encosta`; se estão `separadas` (o vidro sobre uma
   face inclinada, cuja caixa entra na do corpo e cujo sólido só toca o plano),
   sai `folga`, sem distância medida (`distancia: null`); só `interpenetram` —
   ou um sólido que a medida não decide, malha aberta — fica `interpenetra`. A
   caixa não some: `caixa` guarda a relação das caixas e `solido` o estado
   medido nos sólidos, para quem quiser ver os dois.

   Determinismo: nomes ordenados por ponto de código (nunca `localeCompare`, que
   depende do ICU do sistema), faces varridas em ordem de id, pares em ordem
   estável, `Math.sqrt` no lugar de `Math.hypot` (aproximação definida pela
   implementação) e número em precisão fixa na formatação. Nenhuma referência é
   resolvida por índice ou posição; nome inválido, vazio, repetido ou de tipo
   errado FALHA com diagnóstico, nunca vira no-op. */

/* A-20 — PORTAS. `nucleo()` devolve `portas` (Map nome -> {nome, de, passo})
   desde o ciclo "Endereços semânticos v1", mas uma porta que só existe dentro
   do retorno do núcleo continua invisível para quem CONFERE: `npm run descrever`
   e a bancada listavam seis partes e nenhuma porta. O custo disso foi medido —
   para provar que `sel:{porta}` sobrevive a uma transformação,
   `jardineira-integridade.test.ts` teve que marcar cada porta com um material
   próprio e ler a marca de volta, afirmando sobre `f.material` em vez de sobre
   a porta.

   O que esta régua mostra é o que a porta DECLARA: nome, origem estrutural
   (`op:id` mais as chaves de recorte do contrato do gerador) e o passo que a
   publicou. NÃO mostra as faces resolvidas, e isso é decisão, não omissão: a
   resolução depende do momento da citação — a mesma porta resolve conjuntos
   diferentes conforme os passos que rodaram antes —, e o núcleo, de propósito,
   não congela o fim da lista. Nome que promete região e entrega primitiva é
   pior que nome nenhum; aqui a coluna se chama `origem` porque é exatamente
   uma origem, a mesma de `sel:{origem}` e de `origemId`. */

import { CAMPOS_DA_APARENCIA, materialEfetivo, normalizarMaterial } from './material-da-receita.js';
import { baseDaDeclaracao } from './biblioteca-de-materiais.js';
import { sha256Hex } from './assinatura-geometria.js';
import { auditarParDeSolidos, exigirMemoriaDoNeutro, prepararSolido, solidoEmMemoria } from './contato-de-solidos.js';

/** Vão abaixo do qual duas caixas são consideradas encostadas (erro de ponto flutuante). */
export const TOLERANCIA_CONTATO = 1e-9;

/** Ordem canônica dos eixos em toda saída deste módulo. */
export const EIXOS = ['x', 'y', 'z'];

/** Tipos possíveis de relação entre duas partes. */
export const TIPOS_DE_RELACAO = ['folga', 'encosta', 'interpenetra'];
export const ALGORITMO_GEOMETRIA = 'malha-canonica-v1';

function compararTexto(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function pareceMapa(valor) {
  return Boolean(valor)
    && typeof valor.get === 'function'
    && typeof valor.values === 'function'
    && typeof valor.size === 'number';
}

function exigirNeutro(neutro, quem) {
  if (!pareceMapa(neutro?.V) || !pareceMapa(neutro?.F)) {
    throw new Error(
      `${quem}: estado neutro inválido — esperava o objeto devolvido por nucleo(), `
      + 'com V e F como Map.',
    );
  }
}

function exigirNome(nome, quem) {
  if (typeof nome !== 'string' || nome.trim() === '') {
    throw new Error(
      `${quem}: nome de parte precisa ser texto não vazio, recebi ${JSON.stringify(nome)}.`,
    );
  }
}

function exigirTolerancia(tolerancia, quem) {
  if (!Number.isFinite(tolerancia) || tolerancia < 0) {
    throw new Error(
      `${quem}: tolerância precisa ser um número >= 0, recebi ${JSON.stringify(tolerancia)}.`,
    );
  }
}

function exigirCaixa(caixa, quem) {
  if (!caixa || !Array.isArray(caixa.min) || !Array.isArray(caixa.max)
    || caixa.min.length !== 3 || caixa.max.length !== 3
    || caixa.min.some((v) => !Number.isFinite(v)) || caixa.max.some((v) => !Number.isFinite(v))) {
    throw new Error(`${quem}: esperava caixa com min e max de 3 números finitos.`);
  }
}

/* Vão eixo a eixo entre duas caixas: positivo é folga, negativo é sobreposição. */
function vaosEntre(a, b) {
  return [0, 1, 2].map((k) => Math.max(a.min[k], b.min[k]) - Math.min(a.max[k], b.max[k]));
}

/* Distância euclidiana entre duas caixas a partir do trio de vãos: só os vãos
   POSITIVOS separam. `Math.sqrt` em vez de `Math.hypot` — determinismo. */
function distanciaDe(porEixo) {
  const positivos = porEixo.map((v) => Math.max(v, 0));
  return Math.sqrt(positivos.reduce((soma, v) => soma + v * v, 0));
}

/* Classifica um trio de vãos. O eixo relatado é sempre o do MAIOR vão: em
   `folga` é o que separa as caixas, em `interpenetra` é o de menor profundidade
   — o eixo pelo qual custa menos separá-las. */
function classificar(porEixo, tolerancia) {
  const maior = Math.max(porEixo[0], porEixo[1], porEixo[2]);
  const eixo = EIXOS[porEixo.indexOf(maior)];
  if (maior > tolerancia) {
    return { tipo: 'folga', distancia: distanciaDe(porEixo), eixo, porEixo };
  }
  if (maior < -tolerancia) return { tipo: 'interpenetra', distancia: -maior, eixo, porEixo };
  return { tipo: 'encosta', distancia: 0, eixo, porEixo };
}

/* Corpos de uma parte: componentes conexos por VÉRTICE COMPARTILHADO, via
   union-find. Cada primitiva do núcleo abre um bloco de ids próprio e não
   compartilha vértice com outra, então um corpo é uma primitiva — ou um grupo
   delas costurado de propósito por `unir`/`solda`.

   Determinismo: as faces chegam em ordem de id, a união sempre adota como raiz
   o MENOR índice, e os corpos saem em ordem do menor id de face que os compõe.
   Nada aqui depende da ordem de iteração de Map nem de índice de array como
   referência persistida — o índice existe só dentro desta função. */
function corposDe(faces) {
  const pai = faces.map((_, i) => i);
  const raiz = (i) => {
    let atual = i;
    while (pai[atual] !== atual) { pai[atual] = pai[pai[atual]]; atual = pai[atual]; }
    return atual;
  };
  const unir = (i, j) => {
    const a = raiz(i);
    const b = raiz(j);
    if (a === b) return;
    if (a < b) pai[b] = a; else pai[a] = b;
  };
  const primeiraFaceDoVertice = new Map();
  faces.forEach((face, i) => {
    for (const idVertice of face.vs) {
      const outra = primeiraFaceDoVertice.get(idVertice);
      if (outra === undefined) primeiraFaceDoVertice.set(idVertice, i);
      else unir(i, outra);
    }
  });

  const porRaiz = new Map();
  faces.forEach((face, i) => {
    const r = raiz(i);
    let corpo = porRaiz.get(r);
    if (!corpo) {
      corpo = { faces: 0, ids: [], min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] };
      porRaiz.set(r, corpo);
    }
    corpo.faces++;
    corpo.ids.push(face.id);
    for (let k = 0; k < 3; k++) {
      if (face.min[k] < corpo.min[k]) corpo.min[k] = face.min[k];
      if (face.max[k] > corpo.max[k]) corpo.max[k] = face.max[k];
    }
  });
  /* ordem estável: raiz é o menor índice do corpo, e o índice segue o id da face */
  return [...porRaiz.keys()].sort((a, b) => a - b).map((r) => porRaiz.get(r));
}

/* Uma passada pelo estado neutro: envelope e caixa de cada face, por parte. */
function medirPartes(neutro, quem) {
  exigirNeutro(neutro, quem);
  const acumulado = new Map();
  const facesSemParte = [];

  for (const face of [...neutro.F.values()].sort((a, b) => a.id - b.id)) {
    if (face.parte === undefined || face.parte === null || face.parte === '') {
      facesSemParte.push(face.id);
      continue;
    }
    if (typeof face.parte !== 'string') {
      throw new Error(
        `${quem}: face ${face.id} tem parte de tipo ${typeof face.parte} `
        + `(${JSON.stringify(face.parte)}); identidade de parte precisa ser texto.`,
      );
    }
    let parte = acumulado.get(face.parte);
    if (!parte) {
      parte = {
        nome: face.parte,
        faces: 0,
        min: [Infinity, Infinity, Infinity],
        max: [-Infinity, -Infinity, -Infinity],
        facesMedidas: [],
      };
      acumulado.set(face.parte, parte);
    }

    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    for (const idVertice of face.vs) {
      const ponto = neutro.V.get(idVertice);
      if (!ponto) {
        throw new Error(
          `${quem}: face ${face.id} da parte '${face.parte}' referencia o vértice `
          + `ausente ${idVertice}.`,
        );
      }
      for (let k = 0; k < 3; k++) {
        if (ponto[k] < min[k]) min[k] = ponto[k];
        if (ponto[k] > max[k]) max[k] = ponto[k];
      }
    }
    if (min.some((v) => !Number.isFinite(v))) {
      throw new Error(
        `${quem}: face ${face.id} da parte '${face.parte}' não tem nenhum vértice medível.`,
      );
    }

    parte.faces++;
    parte.facesMedidas.push({ id: face.id, vs: face.vs, min, max });
    for (let k = 0; k < 3; k++) {
      if (min[k] < parte.min[k]) parte.min[k] = min[k];
      if (max[k] > parte.max[k]) parte.max[k] = max[k];
    }
  }

  const partes = new Map();
  for (const nome of [...acumulado.keys()].sort()) {
    const parte = acumulado.get(nome);
    parte.corpos = corposDe(parte.facesMedidas);
    partes.set(nome, parte);
  }
  return { partes, facesSemParte };
}

function projetarCaixa(parte) {
  return {
    nome: parte.nome,
    faces: parte.faces,
    corpos: parte.corpos.length,
    min: parte.min.slice(),
    max: parte.max.slice(),
    centro: parte.min.map((v, k) => (v + parte.max[k]) / 2),
    dimensoes: parte.max.map((v, k) => v - parte.min[k]),
  };
}

/* A impressão da malha não carrega ids, faces ou vértices para o artefato
   persistido. Ela só resume cada parte por SHA-256 de ciclos de coordenadas:
   a rotação/inversão de um ciclo, a ordem de Map e a renumeração dos ids têm a
   mesma forma canônica; mover uma aresta, furo ou ponto interno a altera. */
function numeroGeometrico(valor, quem) {
  if (!Number.isFinite(valor)) throw new Error(`${quem}: coordenada não finita não entra na assinatura geométrica.`);
  return JSON.stringify(Object.is(valor, -0) ? 0 : valor);
}

export function cicloCanonicoDaFace(face, neutro, quem) {
  if (!Array.isArray(face.vs) || face.vs.length < 3) {
    throw new Error(`${quem}: face ${face.id} não tem ciclo geométrico válido.`);
  }
  const pontos = face.vs.map((id) => {
    const ponto = neutro.V.get(id);
    if (!ponto || ponto.length < 3) throw new Error(`${quem}: face ${face.id} cita vértice ausente.`);
    return `[${numeroGeometrico(ponto[0], quem)},${numeroGeometrico(ponto[1], quem)},${numeroGeometrico(ponto[2], quem)}]`;
  });
  const variantes = [];
  for (const sentido of [pontos, [...pontos].reverse()]) {
    for (let inicio = 0; inicio < sentido.length; inicio++) {
      variantes.push([...sentido.slice(inicio), ...sentido.slice(0, inicio)].join(','));
    }
  }
  return variantes.sort(compararTexto)[0];
}

/** Resumo geométrico por parte, invariável a ids e à ordem interna de Map. */
export function geometriaSemantica(neutro, nomes = null, { memoria = null } = {}) {
  const quem = 'geometriaSemantica';
  exigirNeutro(neutro, quem);
  const permitidas = nomes === null ? null : new Set(nomes);
  /* com a memória das medidas, a assinatura da parte cuja chave de conteúdo já tem uma guardada não é refeita */
  const guardadas = new Map();
  if (memoria?.armazem) {
    const versao = memoria.armazem.versao;
    for (const face of neutro.F.values()) {
      const nome = face.parte;
      if (typeof nome !== 'string' || !nome || guardadas.has(nome) || (permitidas && !permitidas.has(nome))) continue;
      const chave = memoria.chaveDaParte(nome);
      const lida = chave ? memoria.armazem.ler(`${versao}|geometria|${chave}`) : undefined;
      guardadas.set(nome, lida === undefined ? (chave ? { chave } : null) : { valor: lida.valor });
    }
  }
  const porParte = new Map();
  for (const face of neutro.F.values()) {
    if (typeof face.parte !== 'string' || !face.parte || (permitidas && !permitidas.has(face.parte))) continue;
    if (guardadas.get(face.parte)?.valor !== undefined) continue;
    const ciclos = porParte.get(face.parte) ?? [];
    ciclos.push(cicloCanonicoDaFace(face, neutro, quem));
    porParte.set(face.parte, ciclos);
  }
  const nomesOrdenados = permitidas ? [...permitidas].sort(compararTexto) : [...porParte.keys()].sort(compararTexto);
  return {
    algoritmo: ALGORITMO_GEOMETRIA,
    partes: nomesOrdenados.map((nome) => {
      const guardada = guardadas.get(nome);
      if (guardada?.valor !== undefined) return { nome, assinatura: guardada.valor };
      const assinatura = `sha256:${sha256Hex((porParte.get(nome) ?? []).sort(compararTexto).join('\n'))}`;
      if (guardada?.chave) memoria.armazem.gravar(`${memoria.armazem.versao}|geometria|${guardada.chave}`, { valor: assinatura });
      return { nome, assinatura };
    }),
  };
}

/* A árvore vem do registro neutro da op `parte`, nunca da posição das caixas
   nem de uma convenção de nome. Um neutro histórico, que só traz `F.parte`,
   continua legível e expõe todas as partes como raízes. */
function hierarquiaDasPartes(neutro, nomes, quem) {
  const registro = neutro.partes ?? {};
  if (!registro || typeof registro !== 'object' || Array.isArray(registro)) {
    throw new Error(`${quem}: registro de partes inválido.`);
  }
  const existentes = new Set(nomes);
  return nomes.map((nome) => {
    const pai = registro[nome]?.pai;
    if (pai === undefined) return { nome, pai: null };
    exigirNome(pai, quem);
    if (!existentes.has(pai)) {
      throw new Error(`${quem}: parte '${nome}' declara pai inexistente '${pai}'.`);
    }
    return { nome, pai };
  });
}

/* Serializa o resto do contrato da origem (tudo além de `op` e `id`) em ordem
   de chave — `tampa=fundo`, `faixa=0`. Ordem por ponto de código, como o resto
   do módulo: o relatório é determinístico e pode virar teste. */
function recorteDe(de) {
  return Object.keys(de)
    .filter((chave) => chave !== 'op' && chave !== 'id')
    .sort()
    .map((chave) => `${chave}=${typeof de[chave] === 'string' ? de[chave] : JSON.stringify(de[chave])}`)
    .join(' ');
}

/**
 * As portas publicadas pela peça, em ordem de id estável: `[{ id, rotulo, op,
 * origemId, recorte, origem, passo }]`. `rotulo` é texto humano independente;
 * `origem` é o texto `op:origemId` mais o recorte do contrato
 * e `passo` é o índice do `publicarPorta` que a declarou.
 *
 * Peça que não publica porta nenhuma devolve lista vazia. `portas` ausente no
 * estado neutro também: é o caso de um neutro montado à mão em teste, não um
 * erro. Já `portas` presente com forma errada FALHA com diagnóstico — o módulo
 * não adivinha formato de contrato.
 */
export function portasPublicadas(neutro) {
  const quem = 'portasPublicadas';
  exigirNeutro(neutro, quem);
  const portas = neutro.portas;
  if (portas === undefined || portas === null) return [];
  if (!pareceMapa(portas)) {
    throw new Error(`${quem}: 'portas' precisa ser o Map devolvido por nucleo(), recebi ${typeof portas}.`);
  }
  return [...portas.entries()].map(([chave, porta]) => {
    const nova = porta?.id !== undefined;
    const legada = porta?.nome !== undefined;
    const id = nova ? porta.id : porta?.nome;
    const rotulo = nova ? porta?.rotulo : porta?.nome;
    if (nova === legada || typeof id !== 'string' || !id || typeof rotulo !== 'string' || !rotulo || chave !== id
      || typeof porta.de !== 'object' || porta.de === null || Array.isArray(porta.de)
      || typeof porta.de.op !== 'string' || porta.de.id === undefined) {
      throw new Error(
        `${quem}: porta ${JSON.stringify(id ?? null)} sem contrato estável {id, rotulo, de:{op,id}, passo}.`,
      );
    }
    const recorte = recorteDe(porta.de);
    return {
      id,
      rotulo,
      op: porta.de.op,
      origemId: porta.de.id,
      recorte,
      origem: `${porta.de.op}:${porta.de.id}${recorte ? ` ${recorte}` : ''}`,
      passo: porta.passo,
      ...(porta.interface === undefined ? {} : { interface: JSON.parse(JSON.stringify(porta.interface)) }),
    };
  });
}

/**
 * Caixa alinhada aos eixos de TODAS as partes da peça, por nome.
 * Devolve `{ caixas, facesSemParte }`: `caixas` é um Map em ordem de nome (ponto
 * de código) de `{ nome, faces, corpos, min, max, centro, dimensoes }`, onde
 * `corpos` é quantos componentes conexos a parte tem; faces sem `parte` não
 * entram em nenhuma caixa e saem em `facesSemParte`, por id.
 */
export function caixasPorParte(neutro) {
  const quem = 'caixasPorParte';
  const { partes, facesSemParte } = medirPartes(neutro, quem);
  const caixas = new Map();
  for (const [nome, parte] of partes) caixas.set(nome, projetarCaixa(parte));
  return { caixas, facesSemParte };
}

/**
 * Caixa de UMA parte, pelo nome semântico.
 * Nome ausente, vazio ou inexistente falha nomeando as partes disponíveis.
 */
export function caixaDaParte(neutro, nome) {
  const quem = 'caixaDaParte';
  exigirNeutro(neutro, quem);
  exigirNome(nome, quem);
  const { caixas } = caixasPorParte(neutro);
  const caixa = caixas.get(nome);
  if (!caixa) {
    throw new Error(
      `${quem}: a peça não tem parte '${nome}'. Partes disponíveis: `
      + `${[...caixas.keys()].join(', ') || '(nenhuma)'}.`,
    );
  }
  return caixa;
}

/**
 * Caixa de cada CORPO de uma parte — os componentes conexos que a relação entre
 * partes compara, em ordem estável (menor id de face primeiro). É a medida que
 * explica o número: `disco` tem dois corpos (pista e chapéu) e é por isso que a
 * pastilha interna aparece com folga em vez de dentro do disco.
 * Nome ausente, vazio ou inexistente falha nomeando as partes disponíveis.
 */
export function corposDaParte(neutro, nome) {
  const quem = 'corposDaParte';
  exigirNeutro(neutro, quem);
  exigirNome(nome, quem);
  const { partes } = medirPartes(neutro, quem);
  const parte = partes.get(nome);
  if (!parte) {
    throw new Error(
      `${quem}: a peça não tem parte '${nome}'. Partes disponíveis: `
      + `${[...partes.keys()].join(', ') || '(nenhuma)'}.`,
    );
  }
  return parte.corpos.map((corpo) => ({
    faces: corpo.faces,
    min: corpo.min.slice(),
    max: corpo.max.slice(),
  }));
}

/**
 * Relação entre DUAS CAIXAS, eixo a eixo.
 * `porEixo[k]` é o vão no eixo: positivo é folga, negativo é sobreposição.
 * `tipo` é `folga` (separadas; `distancia` é a distância entre as caixas),
 * `encosta` (tocam-se dentro da tolerância) ou `interpenetra` (`distancia` é a
 * MENOR profundidade que separa as duas).
 */
export function relacaoEntreCaixas(a, b, { tolerancia = TOLERANCIA_CONTATO } = {}) {
  const quem = 'relacaoEntreCaixas';
  exigirCaixa(a, quem);
  exigirCaixa(b, quem);
  exigirTolerancia(tolerancia, quem);
  return { a: a.nome ?? null, b: b.nome ?? null, ...classificar(vaosEntre(a, b), tolerancia) };
}

/* Relação entre duas partes, medida CORPO A CORPO (componente conexo contra
   componente conexo) com o MESMO `classificar` de `relacaoEntreCaixas` — uma
   verdade só sobre a mesma pergunta.

   O par que decide: contato (`maior <= tolerância`) vence folga sempre, porque
   invasão em qualquer par de corpos é invasão entre as partes; entre os de
   contato vence o de menor `maior`, isto é, o MAIS interpenetrado; entre os de
   folga vence o mais próximo. Empate é resolvido pela ordem dos corpos (o
   primeiro vence, por comparação estrita), e essa ordem vem do menor id de
   face — a saída não depende da ordem de iteração. */
function relacaoEntrePartes(a, b, tolerancia) {
  let contato = null;
  let folga = null;
  for (const corpoA of a.corpos) {
    for (const corpoB of b.corpos) {
      const porEixo = vaosEntre(corpoA, corpoB);
      const maior = Math.max(porEixo[0], porEixo[1], porEixo[2]);
      if (maior <= tolerancia) {
        if (!contato || maior < contato[0]) contato = [maior, porEixo];
      } else {
        const distancia = distanciaDe(porEixo);
        if (!folga || distancia < folga[0]) folga = [distancia, porEixo];
      }
    }
  }
  const vencedor = contato ?? folga;
  if (!vencedor) {
    throw new Error(
      `relacaoEntrePartes: '${a.nome}' ou '${b.nome}' não tem nenhum corpo para comparar.`,
    );
  }
  return { a: a.nome, b: b.nome, ...classificar(vencedor[1], tolerancia) };
}

/* Os sólidos das partes, preparados sob demanda: uma parte só vira sólido quando um par dela tem caixas que se sobrepõem. Cada parte leva as faces dela
   e os vértices que essas faces usam, a mesma decomposição de `solidosPorParte` (contatos-da-peca.js). Malha que o preparo recusa vira `null`: a relação
   fica como a das caixas, nunca como folga inventada. */
function solidosSobDemanda(neutro, memoria = null) {
  const facesPorParte = new Map();
  for (const face of neutro.F.values()) {
    if (typeof face.parte !== 'string' || face.parte === '') continue;
    if (!facesPorParte.has(face.parte)) facesPorParte.set(face.parte, []);
    facesPorParte.get(face.parte).push(face);
  }
  const prontos = new Map();
  const motivos = new Map();
  const solidoDe = (nome) => {
    if (!prontos.has(nome)) {
      let solido = null;
      try {
        solido = solidoEmMemoria(memoria, neutro, nome, () => {
          const V = new Map();
          const F = new Map();
          for (const face of facesPorParte.get(nome) ?? []) {
            F.set(face.id, face);
            for (const id of face.vs ?? []) if (!V.has(id)) V.set(id, neutro.V.get(id));
          }
          return prepararSolido({ V, F }, undefined, nome);
        });
      } catch (erro) { solido = null; motivos.set(nome, erro.message); }
      prontos.set(nome, solido);
    }
    return prontos.get(nome);
  };
  /* o motivo de a parte não ter virado sólido, para o relato dizer qual face e por que em vez de só "inconclusivo" */
  solidoDe.motivo = (nome) => {
    const s = solidoDe(nome);
    return s?.inconclusivo ? `${nome}: ${s.inconclusivo}` : motivos.get(nome) ? `${nome}: ${motivos.get(nome)}` : null;
  };
  /* o sólido de UM corpo da parte (indice na ordem de `corposDe`), com o mesmo cuidado e a mesma memória de `solidoDe` */
  const prontosDosCorpos = new Map();
  const motivosDosCorpos = new Map();
  solidoDe.corpo = (nome, indice, corpo) => {
    const chave = `${nome}#corpo${indice}`;
    if (!prontosDosCorpos.has(chave)) {
      let solido = null;
      try {
        solido = solidoEmMemoria(memoria, neutro, chave, () => {
          const V = new Map();
          const F = new Map();
          for (const id of corpo.ids) {
            const face = neutro.F.get(id);
            F.set(face.id, face);
            for (const v of face.vs ?? []) if (!V.has(v)) V.set(v, neutro.V.get(v));
          }
          return prepararSolido({ V, F }, undefined, chave);
        });
      } catch (erro) { solido = null; motivosDosCorpos.set(chave, erro.message); }
      prontosDosCorpos.set(chave, solido);
    }
    return prontosDosCorpos.get(chave);
  };
  solidoDe.motivoDoCorpo = (nome, indice) => {
    const chave = `${nome}#corpo${indice}`;
    const s = prontosDosCorpos.get(chave);
    return s?.inconclusivo ? `${nome} corpo ${indice}: ${s.inconclusivo}` : motivosDosCorpos.get(chave) ? `${nome} corpo ${indice}: ${motivosDosCorpos.get(chave)}` : null;
  };
  return solidoDe;
}

/* O mesmo veredito da parte inteira, refeito CORPO A CORPO. A parte inteira falha quando dois corpos dela se sobrepõem (a contagem de
   cruzamentos do raio se anula) ou quando um corpo de malha aberta a torna inconclusiva mesmo longe da outra parte. Só entram os pares
   de corpos cujas caixas se tocam dentro da tolerância; interpenetrar em qualquer um vence, depois encostar, depois um inconclusivo que
   toca; sem nenhum par que toque, ou com todos conclusivos separados, `separadas`. A ordem dos corpos é a de `corposDe`. */
function veredictoPorCorpo(a, b, solidoDe, tolerancia, memoria) {
  let interpenetra = false;
  let encosta = false;
  const motivos = [];
  let inconclusivo = false;
  a.corpos.forEach((corpoA, ia) => {
    b.corpos.forEach((corpoB, ib) => {
      const porEixo = vaosEntre(corpoA, corpoB);
      if (Math.max(porEixo[0], porEixo[1], porEixo[2]) > tolerancia) return;
      const sa = solidoDe.corpo(a.nome, ia, corpoA);
      const sb = solidoDe.corpo(b.nome, ib, corpoB);
      let estado = 'inconclusivo';
      let diagnosticos = [];
      if (sa && sb) {
        try {
          const medida = auditarParDeSolidos(sa, sb, tolerancia, { memoria });
          estado = medida.estado;
          diagnosticos = medida.diagnosticos ?? [];
        } catch { estado = 'inconclusivo'; }
      }
      if (estado === 'interpenetram') interpenetra = true;
      else if (estado === 'encostam') encosta = true;
      else if (estado !== 'separadas') {
        inconclusivo = true;
        const rotulo = `${a.nome} corpo ${ia} x ${b.nome} corpo ${ib}`;
        /* o motivo do corpo que não virou sólido basta; o diagnóstico do par entra só quando os dois corpos viraram sólido */
        const doCorpo = [solidoDe.motivoDoCorpo(a.nome, ia), solidoDe.motivoDoCorpo(b.nome, ib)].filter(Boolean);
        for (const m of doCorpo.length ? doCorpo : diagnosticos.map((d) => `${rotulo}: ${d}`)) if (!motivos.includes(m)) motivos.push(m);
      }
    });
  });
  /* o par de corpos que toca e não se decide pesa antes do encosto: sem ele não se pode dizer que as partes só encostam */
  if (interpenetra) return { estado: 'interpenetram' };
  if (inconclusivo) return { estado: 'inconclusivo', motivos };
  if (encosta) return { estado: 'encostam' };
  return { estado: 'separadas' };
}

/* A relação da caixa, corrigida pelo sólido quando a caixa diz `interpenetra`. */
function relacaoConfirmadaPorSolido(relacao, solidoDe, tolerancia, memoria = null, partes = null) {
  const { tipo, distancia, eixo, porEixo } = relacao;
  const caixa = { tipo, distancia, eixo };
  if (tipo !== 'interpenetra') return { ...relacao, caixa };
  const sa = solidoDe(relacao.a);
  const sb = solidoDe(relacao.b);
  let estado = 'inconclusivo';
  if (sa && sb) {
    try { estado = auditarParDeSolidos(sa, sb, tolerancia, { memoria }).estado; } catch { estado = 'inconclusivo'; }
  }
  /* a parte inteira que interpenetra ou não decide pode estar errada por corpos que se sobrepõem ou por um corpo aberto longe: refaz corpo a corpo */
  let porCorpo = null;
  if (partes && estado !== 'encostam') {
    const inteira = estado;
    porCorpo = veredictoPorCorpo(partes[0], partes[1], solidoDe, tolerancia, memoria);
    estado = porCorpo.estado;
    /* a medida por corpo que só confirma a da parte inteira não declara nada, salvo o motivo do corpo que a deixa inconclusiva */
    if (estado === inteira && !(estado === 'inconclusivo' && porCorpo.motivos.length)) porCorpo = null;
  }
  const marca = porCorpo ? { porCorpo: true } : {};
  if (estado === 'encostam') return { ...relacao, tipo: 'encosta', distancia: 0, caixa, solido: estado, ...marca };
  if (estado === 'separadas') return { ...relacao, tipo: 'folga', distancia: null, porEixo, caixa, solido: estado, ...marca };
  /* o par que a medida não decide diz por quê: a parte e o motivo (a face degenerada, a malha aberta) de cada sólido inconclusivo */
  if (estado === 'inconclusivo') {
    const motivos = porCorpo ? porCorpo.motivos : [solidoDe.motivo?.(relacao.a), solidoDe.motivo?.(relacao.b)].filter(Boolean);
    return { ...relacao, caixa, solido: estado, ...marca, ...(motivos.length ? { motivoDoSolido: motivos } : {}) };
  }
  return { ...relacao, caixa, solido: estado, ...marca };
}

function selecionarNomes(partes, filtro, quem) {
  if (filtro === undefined || filtro === null) return [...partes.keys()];
  if (!Array.isArray(filtro)) {
    throw new Error(`${quem}: 'partes' precisa ser uma lista de nomes, recebi ${typeof filtro}.`);
  }
  if (filtro.length === 0) {
    throw new Error(`${quem}: lista de partes vazia — peça as partes pelo nome ou omita o filtro.`);
  }
  const vistos = new Set();
  for (const nome of filtro) {
    exigirNome(nome, quem);
    if (vistos.has(nome)) throw new Error(`${quem}: a parte '${nome}' foi pedida mais de uma vez.`);
    if (!partes.has(nome)) {
      throw new Error(
        `${quem}: a peça não tem parte '${nome}'. Partes disponíveis: `
        + `${[...partes.keys()].join(', ') || '(nenhuma)'}.`,
      );
    }
    vistos.add(nome);
  }
  /* a ordem da saída é a da peça, não a que o autor digitou: relatório estável. */
  return [...partes.keys()].filter((nome) => vistos.has(nome));
}

/* `metalicidade` é opcional como as demais propriedades numéricas: receitas
   antigas não a declaram e continuam com a aparência persistida que já tinham;
   quando presente, porém, ela precisa entrar na descrição para que trocar
   metal por plástico seja observável pela assinatura/diff. */
const PROPRIEDADES_DE_MATERIAL = CAMPOS_DA_APARENCIA;

/* A revisão não precisa nem pode guardar uma face por id. Ela guarda a
   DISTRIBUIÇÃO de acabamentos dentro de cada parte semântica: material
   efetivamente aplicado, cor de pincel, sombreamento e pintura livre. Assim
   duas execuções com outra ordem interna de faces dão a mesma descrição, mas
   trocar só a aspereza, uma cor ou um dab continua sendo uma alteração visível
   e rastreável. */
function pinturaDaFace(face, quem) {
  if (!Array.isArray(face.tinta)) return [];
  return face.tinta.map((pintura) => {
    if (!pintura || typeof pintura !== 'object' || Array.isArray(pintura)
      || !Number.isFinite(pintura.a) || !Number.isFinite(pintura.b)
      || !Number.isFinite(pintura.raio) || !Number.isFinite(pintura.dureza)
      || (pintura.cor !== null && pintura.cor !== undefined && typeof pintura.cor !== 'string')) {
      throw new Error(`${quem}: pintura da face não tem estado persistível.`);
    }
    return {
      a: Object.is(pintura.a, -0) ? 0 : pintura.a,
      b: Object.is(pintura.b, -0) ? 0 : pintura.b,
      cor: pintura.cor ?? null,
      raio: Object.is(pintura.raio, -0) ? 0 : pintura.raio,
      dureza: Object.is(pintura.dureza, -0) ? 0 : pintura.dureza,
    };
  });
}

function propriedadesPersistiveisDoMaterial(material, nome, quem) {
  if (!material || typeof material !== 'object' || Array.isArray(material)) {
    throw new Error(`${quem}: material '${nome}' efetivamente usado não tem declaração persistível.`);
  }
  const propriedades = {};
  for (const chave of PROPRIEDADES_DE_MATERIAL) {
    if (!Object.hasOwn(material, chave)) continue;
    const valor = material[chave];
    if (chave === 'relevo') {
      /* o relevo persiste completo (tipo, escala e intensidade já com os padrões do tipo), para declarar só o tipo e declarar o
         padrão por extenso serem a mesma revisão */
      const relevo = normalizarMaterial(nome, { relevo: valor }).relevo;
      /* o composto persiste como lista, cada item com a região */
      propriedades.relevo = Array.isArray(relevo)
        ? relevo.map((r) => (r.regiao ? { ...r, regiao: { ...r.regiao, ...(r.regiao.faixa ? { faixa: [...r.regiao.faixa] } : {}) } } : { ...r }))
        : { ...relevo };
    } else if (chave === 'cor' || chave === 'mistura' || chave === 'tomDoVidro') {
      if (typeof valor !== 'string' || valor === '') throw new Error(`${quem}: material '${nome}.${chave}' precisa ser texto não vazio.`);
      propriedades[chave] = valor;
    } else if (chave === 'semLuz') {
      if (typeof valor !== 'boolean') throw new Error(`${quem}: material '${nome}.semLuz' precisa ser booleano.`);
      propriedades[chave] = valor;
    } else {
      if (!Number.isFinite(valor)) throw new Error(`${quem}: material '${nome}.${chave}' precisa ser número finito.`);
      propriedades[chave] = Object.is(valor, -0) ? 0 : valor;
    }
  }
  return propriedades;
}

function aparenciaSemantica(neutro, nomes, quem) {
  const catalogo = neutro.materiais ?? {};
  if (!catalogo || typeof catalogo !== 'object' || Array.isArray(catalogo)) {
    throw new Error(`${quem}: materiais do estado neutro precisam ser um dicionário.`);
  }
  const escolhidas = new Set(nomes);
  const porParte = new Map(nomes.map((nome) => [nome, new Map()]));
  const materiaisUsados = new Set();
  for (const face of [...neutro.F.values()].sort((a, b) => a.id - b.id)) {
    if (!escolhidas.has(face.parte)) continue;
    const material = face.material ?? null;
    if (material !== null && (typeof material !== 'string' || material === '' || !Object.hasOwn(catalogo, material))) {
      throw new Error(`${quem}: face da parte '${face.parte}' cita material sem declaração persistível.`);
    }
    if (face.cor !== null && face.cor !== undefined && typeof face.cor !== 'string') {
      throw new Error(`${quem}: cor da face da parte '${face.parte}' não é persistível.`);
    }
    const acabamento = {
      material,
      cor: face.cor ?? null,
      liso: Boolean(face.liso),
      pinturas: pinturaDaFace(face, quem),
    };
    const chave = JSON.stringify(acabamento);
    const mapa = porParte.get(face.parte);
    const anterior = mapa.get(chave);
    mapa.set(chave, anterior ? { ...anterior, faces: anterior.faces + 1 } : { ...acabamento, faces: 1 });
    if (material !== null) materiaisUsados.add(material);
  }
  return {
    materiais: [...materiaisUsados].sort(compararTexto).map((nome) => ({
      nome,
      propriedades: propriedadesPersistiveisDoMaterial(catalogo[nome], nome, quem),
    })),
    partes: nomes.map((nome) => ({
      nome,
      coberturas: [...porParte.get(nome).values()].sort((a, b) => compararTexto(JSON.stringify(a), JSON.stringify(b))),
    })),
  };
}

/**
 * Descrição mensurável e determinística de uma peça: totais, caixa por parte
 * (em ordem de nome) e a relação de cada par de partes (em ordem estável).
 * `partes` filtra o relatório por nome; nome desconhecido, repetido ou vazio
 * falha com diagnóstico.
 */
export function descreverPeca(neutro, { partes = null, tolerancia = TOLERANCIA_CONTATO, memoria = null } = {}) {
  const quem = 'descreverPeca';
  exigirTolerancia(tolerancia, quem);
  exigirMemoriaDoNeutro(memoria, neutro, quem);
  const medido = medirPartes(neutro, quem);
  const nomes = selecionarNomes(medido.partes, partes, quem);
  const escolhidas = nomes.map((nome) => medido.partes.get(nome));
  const hierarquia = hierarquiaDasPartes(neutro, [...medido.partes.keys()], quem);

  const relacoes = [];
  const solidoDe = solidosSobDemanda(neutro, memoria);
  for (let i = 0; i < escolhidas.length; i++) {
    for (let j = i + 1; j < escolhidas.length; j++) {
      relacoes.push(relacaoConfirmadaPorSolido(relacaoEntrePartes(escolhidas[i], escolhidas[j], tolerancia), solidoDe, tolerancia, memoria, [escolhidas[i], escolhidas[j]]));
    }
  }

  const orfaos = Array.isArray(neutro.orfaos) ? neutro.orfaos : [];
  /* as portas NÃO são filtradas por `partes`: elas endereçam origem estrutural,
     não parte semântica, e esconder uma porta porque o autor filtrou o
     relatório por outra parte faria a régua mentir sobre o contrato da peça. */
  const portas = portasPublicadas(neutro);
  /* Material também é uma propriedade semântica do estado neutro. A contagem
     mede nomes efetivamente usados por faces (não o dicionário de possibilidades
     do arquivo), para que um orçamento de revisão confira o que a peça entrega. */
  const materiais = new Set(
    [...neutro.F.values()]
      .map((face) => face.material)
      .filter((material) => typeof material === 'string' && material !== ''),
  );
  const aparencia = aparenciaSemantica(neutro, nomes, quem);
  /* O material efetivo de cada material usado pelas partes escolhidas, com a origem de cada campo (padrão, base ou receita).
     Fica fora de `aparencia`, que é o contrato persistido da revisão, para as revisões gravadas não mudarem. */
  const catalogo = neutro.materiais ?? {};
  const materiaisEfetivos = aparencia.materiais.map(({ nome }) => {
    /* a declaração que saiu de `comBase` diz a base e os ajustes; as demais valem inteiras como receita */
    const daBiblioteca = baseDaDeclaracao(catalogo[nome]);
    const { valores, origem } = daBiblioteca
      ? materialEfetivo(nome, daBiblioteca.ajustes, { base: daBiblioteca.base })
      : materialEfetivo(nome, catalogo[nome]);
    return { nome, campos: Object.keys(valores).map((campo) => ({ campo, valor: valores[campo], origem: origem[campo] })) };
  });
  /* O que um passo fez de diferente do pedido, ou deixou de defeito visível, sem falhar: `neutro.avisos` (o raio que o
     `arredondarCostura` reduziu, o arredondamento que terminou em degrau). Não filtrados por `partes`: o aviso é do passo. */
  const avisos = (Array.isArray(neutro.avisos) ? neutro.avisos : []).map((aviso) => ({ ...aviso }));
  return {
    totais: {
      partes: escolhidas.length,
      partesNaPeca: medido.partes.size,
      faces: neutro.F.size,
      vertices: neutro.V.size,
      facesSemParte: medido.facesSemParte.length,
      orfaos: orfaos.length,
      portas: portas.length,
      materiais: materiais.size,
    },
    filtrado: partes !== null && partes !== undefined,
    facesSemParte: medido.facesSemParte.slice(),
    partes: escolhidas.map(projetarCaixa),
    hierarquia,
    relacoes,
    portas,
    aparencia,
    materiaisEfetivos,
    geometria: geometriaSemantica(neutro, nomes, { memoria }),
    avisos,
  };
}

/** Número em precisão fixa, com `-0` normalizado — a mesma disciplina do gabarito. */
export function fixo(numero, casas = 6) {
  if (!Number.isFinite(numero)) return String(numero);
  const texto = numero.toFixed(casas);
  return /^-0(\.0*)?$/.test(texto) ? texto.slice(1) : texto;
}

function tabela(colunas, linhas) {
  const larguras = colunas.map((coluna, i) => Math.max(
    coluna.titulo.length,
    ...linhas.map((linha) => String(linha[i]).length),
  ));
  const montar = (celulas) => celulas
    .map((valor, i) => (colunas[i].direita
      ? String(valor).padStart(larguras[i])
      : String(valor).padEnd(larguras[i])))
    .join('  ')
    .trimEnd();
  return [montar(colunas.map((coluna) => coluna.titulo)), ...linhas.map(montar)];
}

/**
 * Relatório em texto, determinístico: a mesma descrição dá sempre a mesma
 * string, com precisão fixa e ordem estável — pode virar teste.
 */
/* Quantas `folga` o modo resumido mostra antes de contar o resto. Cinco porque o
   que interessa numa folga é ela ser MENOR do que se esperava — a folga grande
   entre duas partes distantes é geometria trivial, não achado. */
const FOLGAS_NO_RESUMO = 5;

export function formatarDescricao(descricao, { peca = null, casas = 6, resumo = false, materiais = false } = {}) {
  const quem = 'formatarDescricao';
  if (!descricao?.totais || !Array.isArray(descricao.partes) || !Array.isArray(descricao.relacoes)) {
    throw new Error(`${quem}: esperava a descrição devolvida por descreverPeca().`);
  }
  if (!Number.isInteger(casas) || casas < 0 || casas > 12) {
    throw new Error(`${quem}: 'casas' precisa ser inteiro entre 0 e 12, recebi ${JSON.stringify(casas)}.`);
  }
  for (const relacao of descricao.relacoes) {
    if (!TIPOS_DE_RELACAO.includes(relacao.tipo)) {
      throw new Error(`${quem}: relação de tipo desconhecido ${JSON.stringify(relacao.tipo)}.`);
    }
  }
  const n = (valor) => fixo(valor, casas);
  const t = descricao.totais;

  const linhas = [];
  if (peca !== null) linhas.push(`peça: ${peca}`);
  linhas.push(
    `partes: ${t.partes}${descricao.filtrado ? ` de ${t.partesNaPeca}` : ''}`
    + `   faces: ${t.faces}   vértices: ${t.vertices}`
    + `   faces sem identidade: ${t.facesSemParte}   órfãos: ${t.orfaos}`
    + `   portas: ${t.portas ?? 0}`,
  );
  linhas.push(`unidades do modelo, ${casas} casa(s) decimal(is)`);
  linhas.push('');

  /* Só aparece quando há aviso, para a saída das peças sem ele continuar a mesma. */
  const avisos = Array.isArray(descricao.avisos) ? descricao.avisos : [];
  if (avisos.length) {
    linhas.push(`AVISOS DO NÚCLEO (${avisos.length}) — a peça fecha, mas um passo fez diferente do pedido ou deixou um defeito visível`);
    for (const aviso of avisos) {
      linhas.push(`  passo ${aviso.passo} (${aviso.op}${aviso.ref ? `, ${aviso.ref}` : ''}): ${aviso.motivo}`);
      if (aviso.sugestao) linhas.push(`    sugestão: ${aviso.sugestao}`);
    }
    linhas.push('');
  }

  /* Só com `materiais`, para a saída de sempre não mudar: cada campo do material efetivo, com o valor e de onde veio. */
  if (materiais) {
    const efetivos = Array.isArray(descricao.materiaisEfetivos) ? descricao.materiaisEfetivos : [];
    linhas.push('MATERIAL EFETIVO — valor de cada campo e a origem (padrao, base ou receita)');
    if (!efetivos.length) linhas.push('(nenhum material usado)');
    for (const material of efetivos) {
      linhas.push(`material ${material.nome}`);
      linhas.push(...tabela([{ titulo: 'campo' }, { titulo: 'valor' }, { titulo: 'origem' }],
        material.campos.map(({ campo, valor, origem }) => [campo, valor === null ? '—' : (typeof valor === 'object' ? JSON.stringify(valor) : String(valor)), origem])));
    }
    linhas.push('');
  }

  linhas.push('HIERARQUIA DE PARTES — pai semântico declarado, não transformação herdada');
  const hierarquia = Array.isArray(descricao.hierarquia) ? descricao.hierarquia : [];
  /* No resumo, a parte na raiz não ganha linha: numa peça de 64 partes todas na raiz eram 64 linhas iguais
     que o agente lia sem decidir nada (achado de 2026-11-05). Só a parte com pai aparece, e a raiz vira contagem. */
  const naRaiz = hierarquia.filter((item) => !item.pai).length;
  const linhasHierarquia = (resumo ? hierarquia.filter((item) => item.pai) : hierarquia)
    .map((item) => [item.nome, item.pai ?? '— raiz —']);
  if (!hierarquia.length) linhas.push('(nenhuma parte)');
  else {
    if (linhasHierarquia.length) linhas.push(...tabela([{ titulo: 'parte' }, { titulo: 'pai' }], linhasHierarquia));
    if (resumo && naRaiz) linhas.push(`${naRaiz} parte(s) na raiz${linhasHierarquia.length ? ', fora as de cima' : ''}; a lista inteira sai com --completo.`);
  }
  linhas.push('');

  linhas.push('CAIXA POR PARTE — envelope da parte inteira, alinhado aos eixos');
  linhas.push('corpos: componentes conexos da parte — é corpo a corpo que a relação abaixo é medida.');
  const colunasCaixa = [
    { titulo: 'parte' },
    { titulo: 'faces', direita: true },
    { titulo: 'corpos', direita: true },
    { titulo: 'eixo', direita: true },
    { titulo: 'min', direita: true },
    { titulo: 'max', direita: true },
    { titulo: 'centro', direita: true },
    { titulo: 'dimensão', direita: true },
  ];
  /* Três linhas por parte, uma por eixo, é a forma completa — e é onde a leitura
     cresce sem trazer decisão: onze partes viram trinta e três linhas. No resumo,
     uma linha por parte com as três dimensões juntas responde a pergunta que se
     faz de fato ("do tamanho de quê é isso?"), e o canto em que a caixa começa
     diz se ela nasceu no lugar; max e centro por eixo ficam na tabela completa, para quem foi medir um encaixe. */
  const linhasCaixa = [];
  if (resumo) {
    for (const parte of descricao.partes) {
      linhasCaixa.push([
        parte.nome, parte.faces, parte.corpos,
        `${n(parte.dimensoes[0])} × ${n(parte.dimensoes[1])} × ${n(parte.dimensoes[2])}`,
        `${n(parte.min[0])} · ${n(parte.min[1])} · ${n(parte.min[2])}`,
      ]);
    }
  } else {
    for (const parte of descricao.partes) {
      for (let k = 0; k < 3; k++) {
        linhasCaixa.push([
          parte.nome, parte.faces, parte.corpos, EIXOS[k],
          n(parte.min[k]), n(parte.max[k]), n(parte.centro[k]), n(parte.dimensoes[k]),
        ]);
      }
    }
  }
  const colunasEfetivas = resumo
    ? [{ titulo: 'parte' }, { titulo: 'faces', direita: true }, { titulo: 'corpos', direita: true }, { titulo: 'dimensões (x × y × z)', direita: true }, { titulo: 'começa em (x · y · z)', direita: true }]
    : colunasCaixa;
  linhas.push(...(linhasCaixa.length ? tabela(colunasEfetivas, linhasCaixa) : ['(nenhuma parte)']));
  linhas.push('');

  linhas.push('RELAÇÃO ENTRE PARTES — medida corpo a corpo, pelo par de corpos que decide');
  if (resumo) linhas.push('vão por eixo: positivo é folga, negativo é sobreposição; a legenda inteira sai com --completo.');
  else linhas.push(
    'vão por eixo: positivo é folga, negativo é sobreposição, e é sempre o da caixa. '
    + 'distância: em `folga` é a distância entre os corpos; em `interpenetra` é a menor '
    + 'profundidade que separa as caixas dos dois. relação: das caixas, e corrigida pelo '
    + 'sólido quando as caixas se sobrepõem — `interpenetra` só sai se os sólidos se cruzam '
    + '(ou se a medida de sólidos não decide); sólidos que só se tocam saem `encosta`, e '
    + 'sólidos afastados saem `folga` sem distância (—). caixa: o que as caixas diziam. '
    + '`folga` e `encosta` nunca escondem invasão real.',
  );
  const colunasRelacao = [
    { titulo: 'a' },
    { titulo: 'b' },
    { titulo: 'relação' },
    { titulo: 'caixa' },
    { titulo: 'eixo', direita: true },
    { titulo: 'distância', direita: true },
    { titulo: 'vão x', direita: true },
    { titulo: 'vão y', direita: true },
    { titulo: 'vão z', direita: true },
  ];
  /* A tabela de relações é O(n²) em partes: 11 partes dão 55 linhas, uma máquina
     de 40 daria 780. Numa peça real, a esmagadora maioria é `folga` entre partes
     que nunca se encostariam — geometria trivial ocupando a leitura inteira.
     Medido na cadeira: 44 das 58 linhas.

     O resumo mantém tudo que é FATO DE CONTATO (`interpenetra` e `encosta`) e as
     folgas MENORES, que são as que podem ser um contato que não fechou. O resto
     vira uma linha de contagem, e a tabela inteira continua a um argumento de
     distância. Nada é descartado: o dado estruturado devolvido por
     `descreverPeca()` continua completo, e é dele que os gates vivem. */
  const relacoesMostradas = resumo
    ? (() => {
      const contato = descricao.relacoes.filter((r) => r.tipo !== 'folga');
      /* a folga sem distância (sólidos afastados com as caixas se sobrepondo) vem antes: é a mais próxima que existe */
      const folgas = descricao.relacoes.filter((r) => r.tipo === 'folga')
        .sort((a, b) => (a.distancia ?? 0) - (b.distancia ?? 0));
      return { itens: [...contato, ...folgas.slice(0, FOLGAS_NO_RESUMO)], omitidas: Math.max(0, folgas.length - FOLGAS_NO_RESUMO) };
    })()
    : { itens: descricao.relacoes, omitidas: 0 };

  const linhasRelacao = relacoesMostradas.itens.map((relacao) => [
    relacao.a, relacao.b, relacao.tipo, relacao.caixa?.tipo ?? relacao.tipo, relacao.eixo, relacao.distancia === null ? '—' : n(relacao.distancia),
    n(relacao.porEixo[0]), n(relacao.porEixo[1]), n(relacao.porEixo[2]),
  ]);
  linhas.push(...(linhasRelacao.length ? tabela(colunasRelacao, linhasRelacao) : ['(nenhum par)']));
  if (relacoesMostradas.omitidas > 0) {
    linhas.push(
      `… e mais ${relacoesMostradas.omitidas} folga(s) maiores, omitidas pelo resumo.`
      + ' Para a tabela completa: --completo.',
    );
  }
  linhas.push('');

  /* A-20: a porta publicada aparece onde se confere. Sem esta seção, a única
     forma de saber que a peça publicou `peDoCaule` era ler o arquivo. */
  linhas.push('PORTAS PUBLICADAS — endereço semântico que a peça oferece a quem a cita');
  linhas.push(
    'origem: o que a porta DECLARA (op:id e o recorte do contrato do gerador), não as '
    + 'faces resolvidas — a resolução depende de quais passos já rodaram quando a porta é '
    + 'citada, então congelar o fim da lista faria a porta mentir sobre os passos anteriores.',
  );
  const portas = Array.isArray(descricao.portas) ? descricao.portas : [];
  const colunasPorta = [
    { titulo: 'rótulo' },
    { titulo: 'id estável' },
    { titulo: 'origem' },
    { titulo: 'passo', direita: true },
    { titulo: 'interface' },
  ];
  const linhasPorta = portas.map((porta) => [
    porta.rotulo,
    porta.id,
    porta.origem,
    porta.passo,
    porta.interface
      ? porta.interface.forma === 'anel'
        ? `${porta.interface.forma} ${porta.interface.papel} r=${n(porta.interface.raioInterno)}…${n(porta.interface.raioExterno)} axial=${n(porta.interface.inicio)}…${n(porta.interface.fim)}`
        : porta.interface.forma === 'cilindro'
          ? `${porta.interface.forma} ${porta.interface.papel} r=${n(porta.interface.raio)} axial=${n(porta.interface.inicio)}…${n(porta.interface.fim)}`
          : porta.interface.forma === 'plano'
            ? `${porta.interface.forma} ${porta.interface.papel} ext=${Array.isArray(porta.interface.extensao) ? `${n(porta.interface.extensao[0])}×${n(porta.interface.extensao[1])}` : `${n(porta.interface.largura)}×${n(porta.interface.comprimento)}`}${porta.interface.classeAjuste ? ` aj=${porta.interface.classeAjuste}` : ''}`
            : porta.interface.forma === 'padraoFuros'
              ? `${porta.interface.forma} ${porta.interface.papel} n=${porta.interface.centros?.length ?? porta.interface.quantidade} d=${n(porta.interface.diametro)}${porta.interface.classeAjuste ? ` aj=${porta.interface.classeAjuste}` : ''}`
              : porta.interface.forma === 'trilho'
                ? `${porta.interface.forma} ${porta.interface.papel} ${n(porta.interface.perfil?.largura ?? porta.interface.largura)}×${n(porta.interface.perfil?.altura ?? porta.interface.altura)} curso=${n(porta.interface.curso)}${porta.interface.classeAjuste ? ` aj=${porta.interface.classeAjuste}` : ''}`
                : `${porta.interface.forma} ${porta.interface.papel}`
      : '—',
  ]);
  linhas.push(...(linhasPorta.length ? tabela(colunasPorta, linhasPorta) : ['(nenhuma porta publicada)']));

  return `${linhas.join('\n')}\n`;
}
