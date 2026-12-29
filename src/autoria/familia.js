/* familia.js — o contrato `mecanifica.familia@1` e o validador, puros. Os dois imports são do validador das perguntas do crítico
   (`perguntas-do-critico.js`) e da lista das famílias dispensadas dele (`familias-de-pergunta-antiga.js`), também puros.

   Uma família é uma peça paramétrica que a IA usa e varia por parâmetros em milímetro, graus ou contagem, ou por escolha
   entre opções nomeadas. O
   `familia.json` de cada pasta `procedural/familias/<id>/` declara o contrato; este arquivo o lê, recusa o que não
   fecha (com o campo, o valor recebido e o que é aceito) e devolve a leitura normalizada: as mesmas chaves, na mesma
   ordem, qualquer que seja a ordem de entrada. Quem chama a família (`chamar`), deriva os argumentos da composição
   (`derivar`) ou aprova os pontos fica em arquivos próprios; aqui só mora o que a família declara.

   O vocabulário das portas é o do núcleo (`interfaces-montagem.js`): `tipo` é a forma da interface e `papel` é o
   papel dela. A tabela abaixo repete esse vocabulário porque o arquivo não importa nada; o teste da família a confere
   contra o núcleo. O vocabulário das ferramentas é o de `docs/modelar/ferramentas-por-objeto.json`, conferido do
   mesmo modo. */

import { FAMILIAS_DE_PERGUNTA_ANTIGA } from './familias-de-pergunta-antiga.js';
import { lerPergunta } from './perguntas-do-critico.js';

export const FORMATO_FAMILIA = 'mecanifica.familia@1';
export const NIVEIS_DE_FAMILIA = Object.freeze(['componente', 'objeto']);
export const TIPOS_DE_PARAMETRO = Object.freeze(['numero', 'inteiro', 'escolha']);
/* A escolha é um parâmetro de forma pronta: um nome entre opções declaradas, sem unidade nem faixa. Ela não entra na conta
   da restrição; a restrição que só vale para algumas opções as declara em `quando`. */
export const TIPO_ESCOLHA = 'escolha';
export const UNIDADES_DE_PARAMETRO = Object.freeze(['mm', 'graus', 'contagem', 'razao']);
/* O teto de perguntas do crítico por componente da família. Repete `TETO_POR_COMPONENTE` de `perguntas-do-critico.js`; o teste da
   família confere os dois. */
export const TETO_DE_PERGUNTAS_POR_COMPONENTE = 4;

export const PAPEIS_POR_TIPO_DE_PORTA = Object.freeze({
  anel: Object.freeze(['recebe', 'ocupa']),
  cilindro: Object.freeze(['externa', 'interna']),
  padraoFuros: Object.freeze(['recebe', 'ocupa']),
  plano: Object.freeze(['recebe', 'apoia']),
  trilho: Object.freeze(['guia', 'deslizador']),
});
export const TIPOS_DE_PORTA = Object.freeze(Object.keys(PAPEIS_POR_TIPO_DE_PORTA));

/* A conferência com o esboço (`esboco.conferencia`): versão da declaração, os tipos de porta que o esboço sabe dar (anel e
   cilindro: a interface sai do volume), os lados da face do volume onde a porta fica e os tetos de tolerância, que são os do
   `REFINA` (`refinamento-global.js`; o teste confere). */
export const VERSAO_CONFERENCIA_ESBOCO = 1;
export const TIPOS_DE_PORTA_COM_VOLUME = Object.freeze(['anel', 'cilindro']);
export const LADOS_DA_PORTA_NO_VOLUME = Object.freeze(['+x', '-x', '+y', '-y', '+z', '-z']);
export const LIMITE_DA_TOLERANCIA_DO_ENVELOPE_NA_FAMILIA_MM = 50;
export const LIMITE_DA_TOLERANCIA_DA_PORTA_NA_FAMILIA_MM = 5;

export const FERRAMENTAS_DE_FAMILIA = Object.freeze([
  'aerofolio', 'arquitetura', 'arredonda', 'articula', 'atuador', 'barras', 'bobina', 'booleana', 'cabo', 'came',
  'casca', 'chapa', 'deforma', 'elos', 'encaixe', 'engrenagem', 'eixo', 'esqueleto', 'fixador', 'furos', 'gabinete', 'guia',
  'helice', 'lamina', 'loftSuave', 'manopla', 'mola', 'movel', 'nervura', 'pcb', 'perfil', 'polia', 'repete',
  'ressalto', 'rodaPneu', 'rolamento', 'rosca', 'tecido', 'texto', 'textura', 'tubulacao', 'varre', 'vedacao',
].sort());

const CAMPOS_DA_FAMILIA = ['formato', 'id', 'versao', 'nivel', 'parametros', 'restricoes', 'portas', 'ferramentas', 'perguntas', 'esboco', 'perfis', 'estilos', 'aprovacao'];
const CAMPOS_OPCIONAIS = ['esboco', 'perfis', 'estilos', 'aprovacao'];
const CAMPOS_OBRIGATORIOS = CAMPOS_DA_FAMILIA.filter((campo) => !CAMPOS_OPCIONAIS.includes(campo));
const CAMPOS_DO_PERFIL = ['descricao', 'motivo', 'parametros'];
const CAMPOS_OBRIGATORIOS_DO_PERFIL = ['descricao', 'parametros'];
/* A aprovação mecânica por perfis (`"aprovacao": "por-perfis"`): no lugar dos cantos com todos os parâmetros no mínimo e todos no
   máximo, a família aprova cada perfil e, de cada perfil, cada extremo de cada faixa com os outros no perfil
   (`tools/modelar/aprovacao-da-familia.mjs`). Serve à família cujos cantos não são objetos que se constroem; cada perfil diz então
   o `motivo` de estar na aprovação. Sem o campo, a aprovação é pelos três cantos. */
export const APROVACAO_POR_PERFIS = 'por-perfis';
export const MODOS_DE_APROVACAO = Object.freeze([APROVACAO_POR_PERFIS]);
/* O nome reservado da chamada: `chamar(familia, id, { perfil: 'nome', ...ajustes })` parte dos valores do perfil. */
export const PARAMETRO_DE_PERFIL = 'perfil';
/* O estilo muda a aparência do objeto que o perfil diz: `chamar(familia, id, { perfil: 'nome', estilo: 'nome', ...ajustes })`. Cada estilo
   da família troca valores (`parametros`), multiplica os do perfil (`fatores`), os dois também só para alguns objetos (`ajustes`, cada um com o
   seu `quando`), e pode ter as suas `faixas`, as suas `restricoes` e as suas `cores`. `aplicarEstilo` diz a conta, e `contratoDoEstilo`, o
   contrato que vale com ele. `ESTILO_ATUAL` é o nome reservado do objeto sem estilo: pedi-lo é o mesmo que não pedir. */
export const PARAMETRO_DE_ESTILO = 'estilo';
export const ESTILO_ATUAL = 'atual';
const CAMPOS_DO_ESTILO = ['descricao', 'fatores', 'parametros', 'ajustes', 'faixas', 'restricoes', 'cores'];
const CAMPOS_DO_AJUSTE = ['quando', 'fatores', 'parametros'];
const CAMPOS_DA_FAIXA = ['minimo', 'maximo'];
const COR = /^#[0-9a-f]{6}$/;
const CAMPOS_DO_PARAMETRO = ['tipo', 'unidade', 'padrao', 'minimo', 'maximo', 'medio'];
const CAMPOS_DA_ESCOLHA = ['tipo', 'opcoes', 'padrao'];
/* `ajustar`, opcional: os parâmetros numéricos da conta cujo valor que serve a recusa calcula e diz (`conferirParametros`, em
   `chamar-familia.js`), cada um sozinho, com os outros como vieram. */
const CAMPOS_DA_RESTRICAO = ['id', 'quando', 'expressao', 'motivo', 'ajustar'];
const CAMPOS_OBRIGATORIOS_DA_RESTRICAO = ['id', 'expressao', 'motivo'];
const CAMPOS_DA_PORTA = ['id', 'tipo', 'papel'];
const CAMPOS_DO_ESBOCO = ['componente', 'mapa', 'conferencia'];
const CAMPOS_DA_CONFERENCIA = ['versao', 'partes', 'portas', 'tolerancia'];
const CAMPOS_DA_PORTA_DO_ESBOCO = ['porta', 'volume', 'lado'];
const CAMPOS_DA_TOLERANCIA = ['envelope', 'porta'];

const ID_DA_FAMILIA = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const VERSAO = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const NOME_DE_PARAMETRO = /^[a-z][A-Za-z0-9]*$/;
const ID_DA_RESTRICAO = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const IDENTIFICADOR = /^[A-Za-z][A-Za-z0-9_-]*$/;
const NOME_DA_PARTE = /^[a-zA-Z][a-zA-Z0-9]*$/;
const NOME_DO_COMPONENTE = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const NOME_NO_COMPONENTE = /^[A-Za-z][A-Za-z0-9_]*$/;
const ID_DO_PERFIL = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const NOME_DA_OPCAO = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const EXEMPLO_DE_ESCOLHA = `{ "tipo": "escolha", "opcoes": ["nenhum", "labio", "bolha", "caixa"], "padrao": "nenhum" }`;
const exemploDeQuando = (nome, opcao) => `{ "quando": { "${nome}": ["${opcao}"] }, "expressao": "...", "motivo": "..." }`;
/* O valor do mapa do esboço: um parâmetro da família, ou o produto de dois (`a * b`), que leva duas proporções ao milímetro
   do componente (a proporção do aro vezes o diâmetro do pneu). */
const VALOR_DO_MAPA = /^([a-z][A-Za-z0-9]*)(?:\s*\*\s*([a-z][A-Za-z0-9]*))?$/;
export const parametrosDoValorDoMapa = (valor) => {
  const achado = VALOR_DO_MAPA.exec(valor);
  return achado ? [achado[1], ...(achado[2] ? [achado[2]] : [])] : null;
};

/* Funções da expressão de restrição, sobre números. Os ângulos entram em graus, como nas expressões da Oficina. */
const GRAUS = 180 / Math.PI;
const FUNCOES = Object.freeze({
  abs: { aridade: 1, calcular: (x) => Math.abs(x) },
  atan2: { aridade: 2, calcular: (y, x) => Math.atan2(y, x) * GRAUS },
  cos: { aridade: 1, calcular: (a) => Math.cos(a / GRAUS) },
  max: { aridade: 2, calcular: (a, b) => Math.max(a, b) },
  min: { aridade: 2, calcular: (a, b) => Math.min(a, b) },
  sin: { aridade: 1, calcular: (a) => Math.sin(a / GRAUS) },
  sqrt: { aridade: 1, calcular: (x) => Math.sqrt(x) },
  tan: { aridade: 1, calcular: (a) => Math.tan(a / GRAUS) },
});
const COMPARADORES = Object.freeze({
  '<': (a, b) => a < b, '<=': (a, b) => a <= b, '>': (a, b) => a > b, '>=': (a, b) => a >= b,
});

export class ErroFamilia extends Error {
  constructor({ familia = null, estilo = null, campo, valor, aceito }) {
    const recebido = valor === undefined ? 'nada (campo ausente)' : JSON.stringify(valor);
    super(`família${familia ? ` '${familia}'` : ''}${estilo ? ` no estilo '${estilo}'` : ''}: ${campo} recebeu ${recebido}; aceito: ${aceito}.`);
    this.name = 'ErroFamilia';
    this.estilo = estilo;
    this.campo = campo;
    this.valor = valor;
    this.aceito = aceito;
  }
}

const comparar = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const plano = (valor) => valor !== null && typeof valor === 'object' && !Array.isArray(valor);
const lista = (itens) => itens.join(', ');
const semZeroNegativo = (n) => (Object.is(n, -0) ? 0 : n);

function congelar(valor) {
  if (valor && typeof valor === 'object' && !Object.isFrozen(valor)) { Object.values(valor).forEach(congelar); Object.freeze(valor); }
  return valor;
}

/* A expressão de restrição: `soma COMPARADOR soma`, com números, nomes de parâmetro, + - * /, parênteses, menos
   unário e as funções fechadas acima. Não avalia JavaScript. Cada restrição compara uma vez; condições compostas
   viram restrições separadas, cada uma com o seu motivo. */
function tokenizar(fonte, recusar) {
  const tokens = [];
  let i = 0;
  while (i < fonte.length) {
    const c = fonte[i];
    if (/\s/.test(c)) { i += 1; continue; }
    const numero = /^\d+(?:\.\d+)?/.exec(fonte.slice(i));
    if (numero) { tokens.push({ tipo: 'numero', valor: Number(numero[0]), posicao: i }); i += numero[0].length; continue; }
    const nome = /^[A-Za-z_][A-Za-z0-9_]*/.exec(fonte.slice(i));
    if (nome) { tokens.push({ tipo: 'nome', valor: nome[0], posicao: i }); i += nome[0].length; continue; }
    const duplo = fonte.slice(i, i + 2);
    if (duplo === '<=' || duplo === '>=') { tokens.push({ tipo: 'comparador', valor: duplo, posicao: i }); i += 2; continue; }
    if (c === '<' || c === '>') { tokens.push({ tipo: 'comparador', valor: c, posicao: i }); i += 1; continue; }
    if ('+-*/(),'.includes(c)) { tokens.push({ tipo: 'simbolo', valor: c, posicao: i }); i += 1; continue; }
    recusar(`o símbolo '${c}' na posição ${i} não existe na expressão`);
  }
  return tokens;
}

/* A expressão compilada, guardada pelo texto: a procura do valor que serve avalia todas as restrições em cada amostra, e compilar a
   cada avaliação custava mais que a conta. Só a compilação que deu certo fica guardada; a que recusa recusa de novo. */
const COMPILADAS = new Map();
function expressaoCompilada(fonte, recusar) {
  if (!COMPILADAS.has(fonte)) COMPILADAS.set(fonte, compilarExpressao(fonte, recusar));
  return COMPILADAS.get(fonte);
}

function compilarExpressao(fonte, recusar) {
  const tokens = tokenizar(fonte, recusar);
  let p = 0;
  const olhar = () => tokens[p];
  const simbolo = (s) => olhar()?.tipo === 'simbolo' && olhar().valor === s;
  const esperar = (s) => { if (!simbolo(s)) recusar(`esperava '${s}' ${olhar() ? `na posição ${olhar().posicao}` : 'no fim da expressão'}`); p += 1; };
  const nomes = new Set();
  function primario() {
    const t = olhar();
    if (!t) return recusar('a expressão acaba antes de um operando');
    if (t.tipo === 'numero') { p += 1; return { no: 'numero', valor: t.valor }; }
    if (t.tipo === 'nome') {
      p += 1;
      if (simbolo('(')) {
        const funcao = FUNCOES[t.valor];
        if (!funcao) return recusar(`a função '${t.valor}' não existe; funções aceitas: ${lista(Object.keys(FUNCOES))}`);
        p += 1;
        const argumentos = [];
        if (!simbolo(')')) { do { argumentos.push(soma()); } while (simbolo(',') && (p += 1)); }
        esperar(')');
        if (argumentos.length !== funcao.aridade) return recusar(`a função '${t.valor}' pede ${funcao.aridade} argumento(s) e recebeu ${argumentos.length}`);
        return { no: 'chamada', nome: t.valor, argumentos };
      }
      nomes.add(t.valor);
      return { no: 'nome', nome: t.valor };
    }
    if (simbolo('(')) { p += 1; const interno = soma(); esperar(')'); return interno; }
    return recusar(`a posição ${t.posicao} não começa um operando ('${t.valor}')`);
  }
  function unario() {
    if (simbolo('-')) { p += 1; return { no: 'negativo', operando: unario() }; }
    return primario();
  }
  function termo() {
    let esquerda = unario();
    while (simbolo('*') || simbolo('/')) { const op = olhar().valor; p += 1; esquerda = { no: 'binario', op, esquerda, direita: unario() }; }
    return esquerda;
  }
  function soma() {
    let esquerda = termo();
    while (simbolo('+') || simbolo('-')) { const op = olhar().valor; p += 1; esquerda = { no: 'binario', op, esquerda, direita: termo() }; }
    return esquerda;
  }
  const esquerda = soma();
  if (olhar()?.tipo !== 'comparador') recusar(`falta o comparador (${lista(Object.keys(COMPARADORES))}); a restrição compara duas somas`);
  const comparador = olhar().valor;
  p += 1;
  const direita = soma();
  if (p < tokens.length) recusar(`sobra '${tokens[p].valor}' na posição ${tokens[p].posicao}; a restrição tem um só comparador`);
  return { comparador, esquerda, direita, nomes: [...nomes].sort(comparar) };
}

function calcular(no, valores) {
  if (no.no === 'numero') return no.valor;
  if (no.no === 'nome') return valores[no.nome];
  if (no.no === 'negativo') return -calcular(no.operando, valores);
  if (no.no === 'chamada') return FUNCOES[no.nome].calcular(...no.argumentos.map((a) => calcular(a, valores)));
  const a = calcular(no.esquerda, valores);
  const b = calcular(no.direita, valores);
  return no.op === '+' ? a + b : no.op === '-' ? a - b : no.op === '*' ? a * b : a / b;
}

/* As opções de cada escolha de uma família lida, `{ nome: [opções] }`: o terceiro argumento de `avaliarRestricao`. */
export const escolhasDaFamilia = (contrato) => Object.fromEntries(Object.entries(contrato.parametros)
  .filter(([, p]) => p.tipo === TIPO_ESCOLHA).map(([nome, p]) => [nome, p.opcoes]));
/* O valor de um parâmetro lido num dos pontos do contrato (`minimo`, `medio`, `maximo` ou `padrao`): a escolha vale o padrão
   em todos, porque não tem faixa. */
export const valorNoPonto = (parametro, ponto) => (parametro.tipo === TIPO_ESCOLHA ? parametro.padrao : parametro[ponto]);
/* A condição que ativou a restrição, como texto: `ombro=caixa e traseira=perua`. */
export const textoDaCondicao = (condicao) => Object.entries(condicao).map(([nome, opcao]) => `${nome}=${opcao}`).join(' e ');

/**
 * Avalia uma restrição (`{ id, quando?, expressao, motivo }`) sobre os valores dos parâmetros em milímetro, graus ou
 * contagem e, para as escolhas, o nome da opção. Devolve `{ id, satisfeita, esquerda, direita, motivo }`; um lado
 * indefinido (divisão por zero, raiz de negativo) conta como não satisfeita, com `indefinida: true`. A restrição com
 * `quando` ({ escolha: [opções] }) vale quando cada escolha citada está numa das opções listadas, e então o resultado traz
 * `condicao` ({ escolha: opção que a ativou }); fora disso devolve `{ id, satisfeita: true, dispensada: true, motivo }`.
 * A restrição com `quando` pede o terceiro argumento, `{ escolhas }` (`escolhasDaFamilia(contrato)`), para que a opção que
 * não existe seja recusada em vez de dispensar em silêncio. A expressão é compilada e os números conferidos antes da
 * dispensa. Lança `ErroFamilia` se a expressão não for válida ou se faltar ou sobrar valor que ela ou o `quando` cita.
 */
export function avaliarRestricao(restricao, valores, { escolhas } = {}) {
  const id = restricao?.id ?? '?';
  const campo = `restricao '${id}'.expressao`;
  const recusar = (aceito) => { throw new ErroFamilia({ campo, valor: restricao?.expressao, aceito }); };
  if (typeof restricao?.expressao !== 'string') recusar('texto com a expressão');
  const compilada = expressaoCompilada(restricao.expressao, (problema) => recusar(`expressão válida (${problema})`));
  for (const nome of compilada.nomes) {
    if (!plano(valores) || !Number.isFinite(valores[nome])) recusar(`valor finito para o parâmetro '${nome}' em 'valores'`);
  }
  let condicao = null;
  if (restricao.quando !== undefined) {
    const falhar = (alvo, valor, aceito) => { throw new ErroFamilia({ campo: alvo, valor, aceito }); };
    const doQuando = `restricao '${id}'.quando`;
    if (!plano(restricao.quando) || !Object.keys(restricao.quando).length) falhar(doQuando, restricao.quando, `objeto { escolha: [opções] }, por exemplo ${exemploDeQuando('ombro', 'caixa')}`);
    if (!plano(escolhas)) falhar('escolhas', escolhas, `as opções de cada escolha que o 'quando' cita, no terceiro argumento: avaliarRestricao(restricao, valores, { escolhas: escolhasDaFamilia(contrato) }), por exemplo { escolhas: { ${Object.keys(restricao.quando).map((nome) => `${nome}: ["..."]`).join(', ')} } }`);
    condicao = {};
    for (const [nome, listadas] of Object.entries(restricao.quando)) {
      const opcoes = escolhas[nome];
      if (!Array.isArray(opcoes)) falhar(`escolhas.${nome}`, opcoes, `a lista de opções da escolha '${nome}', que a restrição '${id}' cita no 'quando'`);
      if (!Array.isArray(listadas)) falhar(`${doQuando}.${nome}`, listadas, `lista de opções da escolha '${nome}', por exemplo ["${opcoes.at(-1)}"]`);
      const valor = plano(valores) ? valores[nome] : undefined;
      if (!opcoes.includes(valor)) falhar(`valores.${nome}`, valor, `o nome de uma opção da escolha '${nome}' (${lista(opcoes)}), que a restrição '${id}' cita no 'quando'; por exemplo { ${nome}: "${opcoes[0]}" }`);
      condicao[nome] = valor;
    }
    const vale = Object.entries(restricao.quando).every(([nome, listadas]) => listadas.includes(valores[nome]));
    if (!vale) return { id: restricao.id, satisfeita: true, dispensada: true, motivo: restricao.motivo };
  }
  const esquerda = semZeroNegativo(calcular(compilada.esquerda, valores));
  const direita = semZeroNegativo(calcular(compilada.direita, valores));
  const indefinida = !Number.isFinite(esquerda) || !Number.isFinite(direita);
  return {
    id: restricao.id, satisfeita: !indefinida && COMPARADORES[compilada.comparador](esquerda, direita),
    esquerda, direita, ...(indefinida ? { indefinida: true } : {}), ...(condicao ? { condicao } : {}), motivo: restricao.motivo,
  };
}

/**
 * Lê e normaliza uma família. Recusa com `ErroFamilia` (campo, valor recebido e o que é aceito) na primeira
 * divergência e devolve, congelada, a leitura com as mesmas chaves na mesma ordem para o mesmo conteúdo: parâmetros,
 * restrições, portas, ferramentas e perguntas em ordem alfabética. `opcoes.componentes` ({ nome: [parâmetros] })
 * deixa conferir o vínculo com o esboço contra os componentes que existem; sem ele o vínculo só é conferido contra
 * os parâmetros da própria família.
 */
export function lerFamilia(bruta, opcoes = {}) {
  let familia = plano(bruta) && typeof bruta.id === 'string' ? bruta.id : null;
  const recusar = (campo, valor, aceito) => { throw new ErroFamilia({ familia, campo, valor, aceito }); };
  const objetoCom = (valor, campo, permitidos, obrigatorios = permitidos) => {
    if (!plano(valor)) recusar(campo, valor, `objeto com os campos ${lista(obrigatorios)}`);
    for (const chave of Object.keys(valor)) if (!permitidos.includes(chave)) recusar(`${campo}.${chave}`, valor[chave], `campo conhecido (${lista(permitidos)}); '${chave}' não existe no contrato`);
    for (const chave of obrigatorios) if (!Object.hasOwn(valor, chave)) recusar(`${campo}.${chave}`, undefined, `o campo '${chave}', obrigatório`);
    return valor;
  };
  const texto = (valor, campo, padrao, aceito) => {
    if (typeof valor !== 'string' || !padrao.test(valor)) recusar(campo, valor, aceito);
    return valor;
  };
  const textoLivre = (valor, campo, descricao) => {
    if (typeof valor !== 'string' || !valor.trim()) recusar(campo, valor, `${descricao} não vazio`);
    return valor.trim();
  };
  const uma = (valor, campo, aceitos) => {
    if (!aceitos.includes(valor)) recusar(campo, valor, `um de ${lista(aceitos)}`);
    return valor;
  };

  objetoCom(bruta, 'família', CAMPOS_DA_FAMILIA, CAMPOS_OBRIGATORIOS);
  if (bruta.formato !== FORMATO_FAMILIA) recusar('formato', bruta.formato, `'${FORMATO_FAMILIA}'`);
  const id = texto(bruta.id, 'id', ID_DA_FAMILIA, 'identificador em minúsculas com hífen entre as palavras (o nome da pasta da família)');
  familia = id;
  const versao = texto(bruta.versao, 'versao', VERSAO, 'versão semântica x.y.z');
  const nivel = uma(bruta.nivel, 'nivel', NIVEIS_DE_FAMILIA);

  /* A escolha: opções nomeadas (minúsculas com hífen), ao menos uma, sem repetir, na ordem declarada, que é a ordem em que
     a pessoa as lê e em que as variantes as mostram; o padrão é uma delas. A escolha de uma opção só é o eixo cuja primeira
     forma existe: as outras entram quando tiverem forma, e até lá nenhuma chamada pede o que não se constrói. Sem unidade,
     faixa nem ponto médio: o ponto médio de uma escolha é o padrão. */
  function lerEscolha(p, campo) {
    const semFaixa = { unidade: 'a escolha não tem unidade', minimo: 'a escolha não tem faixa; minimo e maximo só valem para numero e inteiro', maximo: 'a escolha não tem faixa; minimo e maximo só valem para numero e inteiro', medio: 'a escolha não tem ponto médio; o ponto médio dela é o padrão' };
    for (const [chave, porque] of Object.entries(semFaixa)) {
      if (Object.hasOwn(p, chave)) recusar(`${campo}.${chave}`, p[chave], `nada: ${porque}. Uma escolha declara só ${lista(CAMPOS_DA_ESCOLHA)}, por exemplo ${EXEMPLO_DE_ESCOLHA}`);
    }
    objetoCom(p, campo, CAMPOS_DA_ESCOLHA);
    if (!Array.isArray(p.opcoes) || p.opcoes.length < 1) recusar(`${campo}.opcoes`, p.opcoes, `lista com ao menos uma opção nomeada, só as que têm forma construída, por exemplo ["nenhum", "labio", "bolha", "caixa"]`);
    const vistas = new Set();
    /* por índice, e não por forEach, para que o buraco de uma lista esparsa seja lido como ausente e recusado */
    for (let indice = 0; indice < p.opcoes.length; indice += 1) {
      const opcao = p.opcoes[indice];
      if (typeof opcao !== 'string' || !NOME_DA_OPCAO.test(opcao)) recusar(`${campo}.opcoes[${indice}]`, opcao, 'nome de opção em minúsculas com hífen entre as palavras, por exemplo "labio" ou "tres-volumes"');
      if (vistas.has(opcao)) recusar(`${campo}.opcoes[${indice}]`, opcao, `opção que ainda não foi listada; as opções são distintas, e "${opcao}" já está em ${JSON.stringify(p.opcoes)}`);
      vistas.add(opcao);
    }
    if (!p.opcoes.includes(p.padrao)) recusar(`${campo}.padrao`, p.padrao, `uma das opções da escolha: ${lista(p.opcoes)}; por exemplo "${p.opcoes[0]}"`);
    return { tipo: TIPO_ESCOLHA, opcoes: [...p.opcoes], padrao: p.padrao };
  }
  const opcaoDaEscolha = (alvo, nome, valor) => {
    const { opcoes } = parametros[nome];
    if (!opcoes.includes(valor)) recusar(alvo, valor, `uma das opções da escolha '${nome}': ${lista(opcoes)}; por exemplo "${opcoes[0]}"`);
    return valor;
  };

  /* Parâmetros */
  if (!plano(bruta.parametros) || !Object.keys(bruta.parametros).length) recusar('parametros', bruta.parametros, 'objeto com ao menos um parâmetro, indexado pelo nome');
  const parametros = {};
  for (const nome of Object.keys(bruta.parametros).sort(comparar)) {
    const campo = `parametros.${nome}`;
    if (!NOME_DE_PARAMETRO.test(nome) || Object.hasOwn(FUNCOES, nome) || nome === PARAMETRO_DE_PERFIL || nome === PARAMETRO_DE_ESTILO) recusar(campo, nome, `nome começando em minúscula, só letras e dígitos, que não seja função da expressão (${lista(Object.keys(FUNCOES))}) nem '${PARAMETRO_DE_PERFIL}' ou '${PARAMETRO_DE_ESTILO}', os nomes reservados da chamada`);
    if (plano(bruta.parametros[nome]) && bruta.parametros[nome].tipo === TIPO_ESCOLHA) { parametros[nome] = lerEscolha(bruta.parametros[nome], campo); continue; }
    if (plano(bruta.parametros[nome]) && Object.hasOwn(bruta.parametros[nome], 'opcoes')) recusar(`${campo}.opcoes`, bruta.parametros[nome].opcoes, `nada: só o tipo '${TIPO_ESCOLHA}' declara opções, e este parâmetro é '${bruta.parametros[nome].tipo}'; para uma escolha, declare ${EXEMPLO_DE_ESCOLHA}`);
    const p = objetoCom(bruta.parametros[nome], campo, CAMPOS_DO_PARAMETRO);
    const tipo = uma(p.tipo, `${campo}.tipo`, TIPOS_DE_PARAMETRO);
    const unidade = uma(p.unidade, `${campo}.unidade`, UNIDADES_DE_PARAMETRO);
    if ((unidade === 'contagem') !== (tipo === 'inteiro')) recusar(`${campo}.tipo`, tipo, unidade === 'contagem' ? "'inteiro', porque a unidade é contagem" : `'numero', porque a unidade é ${unidade}; só contagem usa 'inteiro'`);
    const numero = (chave) => {
      const valor = p[chave];
      if (!Number.isFinite(valor)) recusar(`${campo}.${chave}`, valor, 'número finito');
      if (tipo === 'inteiro' && !Number.isInteger(valor)) recusar(`${campo}.${chave}`, valor, 'número inteiro, porque o parâmetro é uma contagem');
      return semZeroNegativo(valor);
    };
    const minimo = numero('minimo');
    const maximo = numero('maximo');
    if (!(minimo < maximo)) recusar(`${campo}.minimo`, minimo, `número menor que o máximo (${maximo}); a faixa [${minimo}, ${maximo}] está invertida ou vazia`);
    const dentro = (chave) => {
      const valor = numero(chave);
      if (valor < minimo || valor > maximo) recusar(`${campo}.${chave}`, valor, `número dentro da faixa [${minimo}, ${maximo}]`);
      return valor;
    };
    parametros[nome] = { tipo, unidade, padrao: dentro('padrao'), minimo, maximo, medio: dentro('medio') };
  }
  const nomesDosParametros = Object.keys(parametros);
  const nomesDasEscolhas = nomesDosParametros.filter((nome) => parametros[nome].tipo === TIPO_ESCOLHA);
  const nomesNumericos = nomesDosParametros.filter((nome) => parametros[nome].tipo !== TIPO_ESCOLHA);

  /* A condição da restrição: { escolha: [opções] }, cada escolha da família com uma lista não vazia, sem repetir, das
     opções dela, e que deixa ao menos uma de fora (com todas a condição é sempre verdadeira e sobra). A leitura põe as
     escolhas em ordem alfabética e as opções na ordem que a escolha declara. */
  function lerQuando(quando, campo) {
    const exemplo = nomesDasEscolhas.length ? exemploDeQuando(nomesDasEscolhas[0], parametros[nomesDasEscolhas[0]].opcoes.at(-1)) : `um parâmetro ${EXEMPLO_DE_ESCOLHA} e ${exemploDeQuando('nome', 'caixa')}`;
    if (!plano(quando) || !Object.keys(quando).length) recusar(campo, quando, `objeto { escolha da família: [opções] } com ao menos uma escolha, por exemplo ${exemplo}`);
    const lido = {};
    for (const nome of Object.keys(quando).sort(comparar)) {
      const alvo = `${campo}.${nome}`;
      if (!nomesDasEscolhas.includes(nome)) recusar(alvo, quando[nome], `uma escolha da família: ${nomesDasEscolhas.length ? lista(nomesDasEscolhas) : `a família não declara escolha; declare o parâmetro como ${EXEMPLO_DE_ESCOLHA}`}`);
      const { opcoes } = parametros[nome];
      const itens = quando[nome];
      if (!Array.isArray(itens) || !itens.length) recusar(alvo, itens, `lista com ao menos uma das opções de '${nome}' (${lista(opcoes)}), por exemplo ["${opcoes.at(-1)}"]`);
      for (let indice = 0; indice < itens.length; indice += 1) {
        const opcao = itens[indice];
        opcaoDaEscolha(`${alvo}[${indice}]`, nome, opcao);
        if (itens.indexOf(opcao) !== indice) recusar(`${alvo}[${indice}]`, opcao, `opção citada uma vez só; "${opcao}" já está em ${JSON.stringify(itens)}`);
      }
      if (itens.length === opcoes.length) recusar(alvo, itens, `lista que deixa ao menos uma opção de '${nome}' de fora; com todas (${lista(opcoes)}) a condição vale sempre, então omita '${nome}' do 'quando'`);
      lido[nome] = opcoes.filter((opcao) => itens.includes(opcao));
    }
    return lido;
  }

  /* Restrições */
  function lerRestricoes(brutas, base) {
    if (!Array.isArray(brutas)) recusar(base, brutas, 'lista de restrições (pode ser vazia)');
    const idsDeRestricao = new Set();
    return brutas.map((r, indice) => {
      const campo = `${base}[${indice}]`;
      objetoCom(r, campo, CAMPOS_DA_RESTRICAO, CAMPOS_OBRIGATORIOS_DA_RESTRICAO);
      const idDaRestricao = texto(r.id, `${campo}.id`, ID_DA_RESTRICAO, 'identificador em minúsculas com hífen entre as palavras');
      if (idsDeRestricao.has(idDaRestricao)) recusar(`${campo}.id`, idDaRestricao, 'id que ainda não foi usado por outra restrição');
      idsDeRestricao.add(idDaRestricao);
      const expressao = textoLivre(r.expressao, `${campo}.expressao`, 'texto com a expressão');
      const compilada = compilarExpressao(expressao, (problema) => recusar(`${campo}.expressao`, expressao, `expressão válida (${problema})`));
      for (const nome of compilada.nomes) {
        if (nomesDasEscolhas.includes(nome)) recusar(`${campo}.expressao`, expressao, `só parâmetros numéricos na conta (${lista(nomesNumericos)}); '${nome}' é uma escolha (${lista(parametros[nome].opcoes)}) e entra pela condição 'quando', por exemplo ${exemploDeQuando(nome, parametros[nome].opcoes.at(-1))}`);
        if (!nomesDosParametros.includes(nome)) recusar(`${campo}.expressao`, expressao, `só parâmetros da família; '${nome}' não existe (parâmetros: ${lista(nomesDosParametros)})`);
      }
      const quando = Object.hasOwn(r, 'quando') ? lerQuando(r.quando, `${campo}.quando`) : undefined;
      let ajustar;
      if (Object.hasOwn(r, 'ajustar')) {
        const citados = nomesNumericos.filter((nome) => compilada.nomes.includes(nome));
        if (!Array.isArray(r.ajustar) || !r.ajustar.length) recusar(`${campo}.ajustar`, r.ajustar, `lista não vazia de parâmetros da conta cujo valor que serve a recusa diz: ${lista(citados)}`);
        r.ajustar.forEach((nome, k) => {
          if (!citados.includes(nome)) recusar(`${campo}.ajustar[${k}]`, nome, `parâmetro numérico que a expressão cita: ${lista(citados)}`);
          if (r.ajustar.indexOf(nome) !== k) recusar(`${campo}.ajustar[${k}]`, nome, `parâmetro que ainda não foi listado; '${nome}' já está em ${JSON.stringify(r.ajustar)}`);
        });
        ajustar = [...r.ajustar];
      }
      return {
        id: idDaRestricao, ...(quando ? { quando } : {}), expressao, motivo: textoLivre(r.motivo, `${campo}.motivo`, 'texto com o motivo da recusa'),
        ...(ajustar ? { ajustar } : {}),
      };
    }).sort((a, b) => comparar(a.id, b.id));
  }
  const restricoes = lerRestricoes(bruta.restricoes, 'restricoes');
  const escolhas = Object.fromEntries(nomesDasEscolhas.map((nome) => [nome, parametros[nome].opcoes]));
  const pontos = { padrao: 'o padrão', medio: 'o ponto médio' };
  const valoresNoPonto = (chave) => Object.fromEntries(nomesDosParametros.map((nome) => [nome, valorNoPonto(parametros[nome], chave)]));
  for (const [chave, descricao] of Object.entries(pontos)) {
    const valores = valoresNoPonto(chave);
    restricoes.forEach((restricao) => {
      const resultado = avaliarRestricao(restricao, valores, { escolhas });
      if (!resultado.satisfeita) {
        recusar(`restricoes['${restricao.id}'].expressao`, restricao.expressao, `expressão satisfeita por ${descricao} dos parâmetros (${lista(nomesDosParametros.map((nome) => `${nome}=${valores[nome]}`))}); aí o lado esquerdo vale ${resultado.esquerda} e o direito ${resultado.direita}`);
      }
    });
  }

  /* A restrição condicionada a opções que não são o padrão nunca é calculada no padrão nem no ponto médio. A leitura a confere
     com os números no padrão e no médio e as escolhas em cada combinação das opções do 'quando'; a que nenhuma dessas
     combinações satisfaz fica pendente, e só passa se algum perfil a exercitar (a leitura do perfil já recusa o que a viola). */
  const combinacoes = (quando) => Object.entries(quando).reduce((feitas, [nome, opcoes]) => feitas.flatMap((feita) => opcoes.map((opcao) => ({ ...feita, [nome]: opcao }))), [{}]);
  const pendentes = [];
  for (const restricao of restricoes.filter((r) => r.quando)) {
    const tentativas = Object.entries(pontos).flatMap(([chave, descricao]) => combinacoes(restricao.quando).map((condicao) => ({
      descricao, condicao, resultado: avaliarRestricao(restricao, { ...valoresNoPonto(chave), ...condicao }, { escolhas }),
    })));
    if (!tentativas.some(({ resultado }) => resultado.satisfeita)) pendentes.push({ restricao, tentativa: tentativas[0] });
  }

  /* Portas */
  if (!Array.isArray(bruta.portas)) recusar('portas', bruta.portas, 'lista de portas publicadas (pode ser vazia)');
  const idsDePorta = new Set();
  const portas = bruta.portas.map((porta, indice) => {
    const campo = `portas[${indice}]`;
    objetoCom(porta, campo, CAMPOS_DA_PORTA, ['id']);
    const idDaPorta = texto(porta.id, `${campo}.id`, IDENTIFICADOR, 'identificador com letras, dígitos, hífen e sublinhado, começando por letra, o mesmo que a receita publica');
    if (idsDePorta.has(idDaPorta)) recusar(`${campo}.id`, idDaPorta, 'id que ainda não foi usado por outra porta');
    idsDePorta.add(idDaPorta);
    if (!Object.hasOwn(porta, 'tipo')) recusar(`${campo}.tipo`, undefined, `o tipo da porta, um de ${lista(TIPOS_DE_PORTA)}`);
    if (!TIPOS_DE_PORTA.includes(porta.tipo)) recusar(`${campo}.tipo`, porta.tipo, `um de ${lista(TIPOS_DE_PORTA)}, os tipos de porta do núcleo`);
    if (!Object.hasOwn(porta, 'papel')) recusar(`${campo}.papel`, undefined, `o papel da porta ${porta.tipo}, um de ${lista(PAPEIS_POR_TIPO_DE_PORTA[porta.tipo])}`);
    if (!PAPEIS_POR_TIPO_DE_PORTA[porta.tipo].includes(porta.papel)) recusar(`${campo}.papel`, porta.papel, `um de ${lista(PAPEIS_POR_TIPO_DE_PORTA[porta.tipo])}, os papéis da porta ${porta.tipo}`);
    return { id: idDaPorta, tipo: porta.tipo, papel: porta.papel };
  }).sort((a, b) => comparar(a.id, b.id));

  /* Ferramentas */
  if (!Array.isArray(bruta.ferramentas) || !bruta.ferramentas.length) recusar('ferramentas', bruta.ferramentas, 'lista com ao menos uma ferramenta que a família usa');
  const ferramentas = new Set();
  bruta.ferramentas.forEach((ferramenta, indice) => {
    const aceitas = opcoes.ferramentas ? [...opcoes.ferramentas].sort(comparar) : FERRAMENTAS_DE_FAMILIA;
    if (!aceitas.includes(ferramenta)) recusar(`ferramentas[${indice}]`, ferramenta, `uma ferramenta conhecida: ${lista(aceitas)}`);
    if (ferramentas.has(ferramenta)) recusar(`ferramentas[${indice}]`, ferramenta, 'ferramenta citada uma vez só');
    ferramentas.add(ferramenta);
  });

  /* Perguntas do crítico, por componente */
  if (!plano(bruta.perguntas) || !Object.keys(bruta.perguntas).length) recusar('perguntas', bruta.perguntas, 'objeto com ao menos um componente e as perguntas do crítico sobre ele');
  const perguntas = {};
  for (const componente of Object.keys(bruta.perguntas).sort(comparar)) {
    const campo = `perguntas.${componente}`;
    if (!IDENTIFICADOR.test(componente)) recusar(campo, componente, 'nome de componente com letras, dígitos, hífen e sublinhado, começando por letra');
    const itens = bruta.perguntas[componente];
    if (!Array.isArray(itens) || !itens.length) recusar(campo, itens, 'lista com ao menos uma pergunta');
    if (itens.length > TETO_DE_PERGUNTAS_POR_COMPONENTE) recusar(campo, `${itens.length} perguntas`, `no máximo ${TETO_DE_PERGUNTAS_POR_COMPONENTE} perguntas por componente; o brief do crítico cresce com cada uma, então corte as que o --medidas ou as cinco fixas já cobrem`);
    const vistas = new Set();
    perguntas[componente] = itens.map((pergunta, indice) => {
      const limpa = textoLivre(pergunta, `${campo}[${indice}]`, 'texto com a pergunta');
      if (vistas.has(limpa)) recusar(`${campo}[${indice}]`, pergunta, 'pergunta que ainda não foi feita sobre este componente');
      vistas.add(limpa);
      /* Só confere: o que se guarda é o texto como a família o escreveu, e a leitura continua a mesma. */
      if (!FAMILIAS_DE_PERGUNTA_ANTIGA.includes(bruta.id)) {
        try { lerPergunta(limpa, campo); } catch (erro) { recusar(`${campo}[${indice}]`, pergunta, erro.aceito); }
      }
      return limpa;
    });
  }

  /* A declaração dos pares que o esboço confere (`esboco.conferencia`): parte da família e volume do componente, porta da
     família e volume do componente com o lado da face onde ela fica, e a tolerância do `REFINA`. */
  function lerConferencia(c) {
    const base = 'esboco.conferencia';
    objetoCom(c, base, CAMPOS_DA_CONFERENCIA, ['partes', 'tolerancia']);
    if (Object.hasOwn(c, 'versao') && c.versao !== VERSAO_CONFERENCIA_ESBOCO) recusar(`${base}.versao`, c.versao, `${VERSAO_CONFERENCIA_ESBOCO}, a única versão que esta leitura conhece`);
    if (!plano(c.partes) || !Object.keys(c.partes).length) recusar(`${base}.partes`, c.partes, 'objeto { parte da família: volume do componente } com ao menos um par');
    const partes = {};
    for (const parte of Object.keys(c.partes).sort(comparar)) {
      const campo = `${base}.partes.${parte}`;
      if (!NOME_DA_PARTE.test(parte)) recusar(campo, parte, "nome de parte como o do passo 'parte': letras e dígitos, sem espaço");
      partes[parte] = texto(c.partes[parte], campo, IDENTIFICADOR, 'id de uma forma do componente do esboço (o volume), com letras, dígitos, hífen e sublinhado');
    }
    let ligadas = [];
    if (Object.hasOwn(c, 'portas')) {
      if (!Array.isArray(c.portas) || !c.portas.length) recusar(`${base}.portas`, c.portas, 'lista com ao menos uma porta ligada a volume; omita o campo se nenhuma porta é conferida');
      const vistas = new Set();
      ligadas = c.portas.map((item, indice) => {
        const campo = `${base}.portas[${indice}]`;
        objetoCom(item, campo, CAMPOS_DA_PORTA_DO_ESBOCO);
        const daFamilia = portas.find((p) => p.id === item.porta);
        if (!daFamilia) recusar(`${campo}.porta`, item.porta, `uma porta da família: ${portas.length ? lista(portas.map((p) => p.id)) : 'a família não declara porta'}`);
        if (!TIPOS_DE_PORTA_COM_VOLUME.includes(daFamilia.tipo)) recusar(`${campo}.porta`, item.porta, `porta de tipo ${lista(TIPOS_DE_PORTA_COM_VOLUME)}, os que o volume do esboço dá; '${item.porta}' é ${daFamilia.tipo}`);
        if (vistas.has(item.porta)) recusar(`${campo}.porta`, item.porta, 'porta ligada a um só volume');
        vistas.add(item.porta);
        return {
          porta: item.porta,
          volume: texto(item.volume, `${campo}.volume`, IDENTIFICADOR, 'id de uma forma do componente do esboço (o volume), com letras, dígitos, hífen e sublinhado'),
          lado: uma(item.lado, `${campo}.lado`, LADOS_DA_PORTA_NO_VOLUME),
        };
      }).sort((a, b) => comparar(a.porta, b.porta));
    }
    objetoCom(c.tolerancia, `${base}.tolerancia`, CAMPOS_DA_TOLERANCIA);
    const tolerancia = (chave, limite) => {
      const valor = c.tolerancia[chave];
      if (!Number.isFinite(valor) || valor < 0 || valor > limite) recusar(`${base}.tolerancia.${chave}`, valor, `número de 0 a ${limite} mm`);
      return semZeroNegativo(valor);
    };
    return {
      versao: VERSAO_CONFERENCIA_ESBOCO, partes, ...(ligadas.length ? { portas: ligadas } : {}),
      tolerancia: { envelope: tolerancia('envelope', LIMITE_DA_TOLERANCIA_DO_ENVELOPE_NA_FAMILIA_MM), porta: tolerancia('porta', LIMITE_DA_TOLERANCIA_DA_PORTA_NA_FAMILIA_MM) },
    };
  }

  /* Vínculo opcional com o componente do esboço */
  let esboco;
  if (Object.hasOwn(bruta, 'esboco')) {
    objetoCom(bruta.esboco, 'esboco', CAMPOS_DO_ESBOCO, ['componente', 'mapa']);
    const componente = texto(bruta.esboco.componente, 'esboco.componente', NOME_DO_COMPONENTE, 'nome do componente do esboço, em minúsculas com hífen');
    const doEsboco = opcoes.componentes ? opcoes.componentes[componente] : undefined;
    if (opcoes.componentes && !doEsboco) recusar('esboco.componente', componente, `um componente do esboço: ${lista(Object.keys(opcoes.componentes).sort(comparar))}`);
    if (!plano(bruta.esboco.mapa) || !Object.keys(bruta.esboco.mapa).length) recusar('esboco.mapa', bruta.esboco.mapa, 'objeto { parâmetro do componente: parâmetro da família } com ao menos um par');
    const mapa = {};
    for (const doComponente of Object.keys(bruta.esboco.mapa).sort(comparar)) {
      const campo = `esboco.mapa.${doComponente}`;
      if (!NOME_NO_COMPONENTE.test(doComponente)) recusar(campo, doComponente, 'nome de parâmetro do componente, com letras, dígitos e sublinhado');
      if (doEsboco && !doEsboco.includes(doComponente)) recusar(campo, doComponente, `um parâmetro do componente '${componente}': ${lista([...doEsboco].sort(comparar))}`);
      const daFamilia = bruta.esboco.mapa[doComponente];
      const citados = typeof daFamilia === 'string' ? parametrosDoValorDoMapa(daFamilia) : null;
      if (!citados || !citados.every((nome) => nomesNumericos.includes(nome))) recusar(campo, daFamilia, `um parâmetro da família, ou o produto de dois ('a * b'), entre: ${lista(nomesNumericos)}${nomesDasEscolhas.length ? `; a escolha (${lista(nomesDasEscolhas)}) não vira medida do componente` : ''}`);
      mapa[doComponente] = citados.join(' * ');
    }
    esboco = { componente, mapa };
    if (Object.hasOwn(bruta.esboco, 'conferencia')) esboco.conferencia = lerConferencia(bruta.esboco.conferencia);
  }

  /* Perfis: pontos nomeados da família. Cada um preenche parâmetros e a chamada `{ perfil }` parte deles; o que o perfil
     não cita fica no padrão. Um perfil é uma chamada que a família tem de aceitar, então a leitura o confere inteiro. */
  let perfis;
  const exercitadas = new Set();
  if (Object.hasOwn(bruta, 'perfis')) {
    if (!plano(bruta.perfis) || !Object.keys(bruta.perfis).length) recusar('perfis', bruta.perfis, 'objeto { nome do perfil: { descricao, parametros } } com ao menos um perfil; omita o campo se a família não tem perfis');
    perfis = {};
    for (const nome of Object.keys(bruta.perfis).sort(comparar)) {
      const campo = `perfis.${nome}`;
      if (!ID_DO_PERFIL.test(nome)) recusar(campo, nome, 'identificador em minúsculas com hífen entre as palavras');
      const perfil = objetoCom(bruta.perfis[nome], campo, CAMPOS_DO_PERFIL, CAMPOS_OBRIGATORIOS_DO_PERFIL);
      const descricao = textoLivre(perfil.descricao, `${campo}.descricao`, 'texto com o objeto que o perfil representa');
      const motivo = Object.hasOwn(perfil, 'motivo') ? textoLivre(perfil.motivo, `${campo}.motivo`, 'texto com o porquê de o perfil estar na aprovação') : null;
      if (motivo === null && bruta.aprovacao === APROVACAO_POR_PERFIS) recusar(`${campo}.motivo`, undefined, `texto com o porquê de o perfil estar na aprovação, obrigatório com "aprovacao": "${APROVACAO_POR_PERFIS}", porque o perfil toma o lugar dos cantos`);
      if (!plano(perfil.parametros) || !Object.keys(perfil.parametros).length) recusar(`${campo}.parametros`, perfil.parametros, 'objeto { parâmetro da família: valor } com ao menos um parâmetro');
      const valores = {};
      for (const parametro of Object.keys(perfil.parametros).sort(comparar)) {
        const alvo = `${campo}.parametros.${parametro}`;
        if (!Object.hasOwn(parametros, parametro)) recusar(alvo, perfil.parametros[parametro], `parâmetro da família: ${lista(nomesDosParametros)}`);
        if (parametros[parametro].tipo === TIPO_ESCOLHA) { valores[parametro] = opcaoDaEscolha(alvo, parametro, perfil.parametros[parametro]); continue; }
        const { tipo, unidade, minimo, maximo } = parametros[parametro];
        const valor = perfil.parametros[parametro];
        if (!Number.isFinite(valor) || (tipo === 'inteiro' && !Number.isInteger(valor)) || valor < minimo || valor > maximo) {
          recusar(alvo, valor, `${tipo === 'inteiro' ? 'número inteiro' : 'número'} em ${unidade} dentro da faixa [${minimo}, ${maximo}]`);
        }
        valores[parametro] = semZeroNegativo(valor);
      }
      const completos = Object.fromEntries(nomesDosParametros.map((parametro) => [parametro, Object.hasOwn(valores, parametro) ? valores[parametro] : parametros[parametro].padrao]));
      for (const restricao of restricoes) {
        const resultado = avaliarRestricao(restricao, completos, { escolhas });
        const qual = resultado.condicao ? `a restrição condicionada '${restricao.id}', que vale com ${textoDaCondicao(resultado.condicao)}` : `a restrição '${restricao.id}'`;
        if (!resultado.satisfeita) recusar(`${campo}.parametros`, valores, `parâmetros que satisfaçam ${qual} (${restricao.expressao}; o lado esquerdo vale ${resultado.esquerda} e o direito ${resultado.direita}): ${restricao.motivo}`);
        if (resultado.condicao) exercitadas.add(restricao.id);
      }
      perfis[nome] = { descricao, ...(motivo !== null ? { motivo } : {}), parametros: valores };
    }
  }

  for (const { restricao, tentativa } of pendentes) {
    if (exercitadas.has(restricao.id)) continue;
    const [nome, opcoes] = Object.entries(restricao.quando)[0];
    const citados = nomesNumericos.filter((n) => new RegExp(`\\b${n}\\b`).test(restricao.expressao));
    const exemplo = `"perfis": { "${opcoes[0]}": { "descricao": "...", "parametros": { "${nome}": "${opcoes[0]}"${citados.map((n) => `, "${n}": <valor>`).join('')} } } }`;
    recusar(`restricoes['${restricao.id}'].expressao`, restricao.expressao, `restrição condicionada que alguma chamada satisfaça: com os parâmetros numéricos no padrão ou no ponto médio e ${lista(Object.entries(restricao.quando).map(([n, o]) => `${n} em ${o.join(' ou ')}`))}, nenhuma combinação a satisfaz (com ${tentativa.descricao} e ${textoDaCondicao(tentativa.condicao)}, o lado esquerdo vale ${tentativa.resultado.esquerda} e o direito ${tentativa.resultado.direita}), e nenhum perfil a exercita. Declare um perfil que a ative e a satisfaça, por exemplo ${exemplo}, ou corrija a expressão`);
  }

  /* Estilos: cada um lido no vocabulário da família e conferido em cada perfil (e sem perfil), com as faixas e as restrições dele. */
  const numeroDe = (valor, campo, nome) => {
    if (!Number.isFinite(valor)) recusar(campo, valor, 'número finito');
    if (parametros[nome].tipo === 'inteiro' && !Number.isInteger(valor)) recusar(campo, valor, 'número inteiro, porque o parâmetro é uma contagem');
    return semZeroNegativo(valor);
  };
  function mapaDe(bruto, campo, nomes, ler, exemplo) {
    if (!plano(bruto) || !Object.keys(bruto).length) recusar(campo, bruto, `objeto com ao menos um parâmetro, por exemplo ${exemplo}; omita o campo se ele não muda nada`);
    return Object.fromEntries(Object.keys(bruto).sort(comparar).map((nome) => {
      if (!nomes.includes(nome)) recusar(`${campo}.${nome}`, bruto[nome], `um parâmetro da família entre: ${lista(nomes)}`);
      return [nome, ler(bruto[nome], `${campo}.${nome}`, nome)];
    }));
  }
  const lerTroca = (bruto, campo) => {
    const troca = {
      ...(Object.hasOwn(bruto, 'fatores') ? { fatores: mapaDe(bruto.fatores, `${campo}.fatores`, nomesNumericos, (valor, alvo) => {
        if (!Number.isFinite(valor) || valor <= 0) recusar(alvo, valor, 'fator maior que zero, que multiplica o valor do perfil');
        return valor;
      }, '{ "comprimento": 0.65 }') } : {}),
      ...(Object.hasOwn(bruto, 'parametros') ? { parametros: mapaDe(bruto.parametros, `${campo}.parametros`, nomesDosParametros, (valor, alvo, nome) => (parametros[nome].tipo === TIPO_ESCOLHA ? opcaoDaEscolha(alvo, nome, valor) : numeroDe(valor, alvo, nome)), '{ "lados": 8 }') } : {}),
    };
    const repetido = Object.keys(troca.fatores ?? {}).find((nome) => Object.hasOwn(troca.parametros ?? {}, nome));
    if (repetido) recusar(`${campo}.fatores.${repetido}`, troca.fatores[repetido], `um só: ou o fator sobre o valor do perfil, ou o valor em 'parametros' (${troca.parametros[repetido]})`);
    return troca;
  };
  function lerEstilo(bruto, base) {
    objetoCom(bruto, base, CAMPOS_DO_ESTILO, ['descricao']);
    const lido = { descricao: textoLivre(bruto.descricao, `${base}.descricao`, 'texto com o que o estilo muda na aparência'), ...lerTroca(bruto, base) };
    if (Object.hasOwn(bruto, 'ajustes')) {
      if (!Array.isArray(bruto.ajustes) || !bruto.ajustes.length) recusar(`${base}.ajustes`, bruto.ajustes, 'lista não vazia de ajustes { quando, fatores?, parametros? }; omita o campo se o estilo é o mesmo em todo objeto');
      lido.ajustes = bruto.ajustes.map((ajuste, indice) => {
        const campo = `${base}.ajustes[${indice}]`;
        objetoCom(ajuste, campo, CAMPOS_DO_AJUSTE, ['quando']);
        const { [PARAMETRO_DE_PERFIL]: dosPerfis, ...dasEscolhas } = plano(ajuste.quando) ? ajuste.quando : {};
        if (dosPerfis !== undefined) {
          const alvo = `${campo}.quando.${PARAMETRO_DE_PERFIL}`;
          if (!Array.isArray(dosPerfis) || !dosPerfis.length) recusar(alvo, dosPerfis, 'lista com ao menos um perfil da família');
          dosPerfis.forEach((nome, k) => { if (!Object.hasOwn(perfis ?? {}, nome) || dosPerfis.indexOf(nome) !== k) recusar(`${alvo}[${k}]`, nome, `um perfil da família, citado uma vez só: ${lista(Object.keys(perfis ?? {}))}`); });
        }
        const quando = { ...(dosPerfis === undefined || Object.keys(dasEscolhas).length ? lerQuando(dosPerfis === undefined ? ajuste.quando : dasEscolhas, `${campo}.quando`) : {}), ...(dosPerfis ? { [PARAMETRO_DE_PERFIL]: [...dosPerfis] } : {}) };
        const troca = lerTroca(ajuste, campo);
        if (!Object.keys(troca).length) recusar(campo, ajuste, "ajuste com 'fatores', 'parametros' ou os dois");
        return { quando, ...troca };
      });
    }
    if (Object.hasOwn(bruto, 'faixas')) lido.faixas = mapaDe(bruto.faixas, `${base}.faixas`, nomesNumericos, (faixa, alvo, nome) => {
      objetoCom(faixa, alvo, CAMPOS_DA_FAIXA);
      const [minimo, maximo] = CAMPOS_DA_FAIXA.map((chave) => numeroDe(faixa[chave], `${alvo}.${chave}`, nome));
      if (!(minimo < maximo)) recusar(`${alvo}.minimo`, minimo, `número menor que o máximo (${maximo})`);
      return { minimo, maximo };
    }, '{ "comprimento": { "minimo": 2200, "maximo": 5600 } }');
    if (Object.hasOwn(bruto, 'restricoes')) lido.restricoes = lerRestricoes(bruto.restricoes, `${base}.restricoes`);
    if (Object.hasOwn(bruto, 'cores')) {
      if (!plano(bruto.cores) || !Object.keys(bruto.cores).length) recusar(`${base}.cores`, bruto.cores, 'objeto { material: "#rrggbb" } com ao menos uma cor; omita o campo se o estilo não muda cor');
      lido.cores = Object.fromEntries(Object.keys(bruto.cores).sort(comparar).map((nome) => {
        if (!NOME_DA_PARTE.test(nome)) recusar(`${base}.cores.${nome}`, nome, 'nome do material que a receita declara: letras e dígitos, sem espaço');
        return [nome, texto(bruto.cores[nome], `${base}.cores.${nome}`, COR, 'cor em minúsculas no formato "#rrggbb"')];
      }));
    }
    if (Object.keys(lido).length === 1) recusar(base, bruto, `estilo que muda algo: ao menos um de ${lista(CAMPOS_DO_ESTILO.slice(1))}`);
    return lido;
  }
  let estilos;
  if (Object.hasOwn(bruta, 'estilos')) {
    if (!plano(bruta.estilos) || !Object.keys(bruta.estilos).length) recusar('estilos', bruta.estilos, 'objeto { nome do estilo: { descricao, ... } } com ao menos um estilo; omita o campo se a família não tem estilos');
    estilos = {};
    for (const nome of Object.keys(bruta.estilos).sort(comparar)) {
      if (!ID_DO_PERFIL.test(nome) || nome === ESTILO_ATUAL) recusar(`estilos.${nome}`, nome, `identificador em minúsculas com hífen entre as palavras, que não seja '${ESTILO_ATUAL}', o nome reservado de quem não pede estilo`);
      estilos[nome] = lerEstilo(bruta.estilos[nome], `estilos.${nome}`);
    }
    for (const nome of Object.keys(estilos)) {
      const doEstilo = contratoDoEstilo({ parametros, restricoes, ...(perfis ? { perfis } : {}), estilos }, nome);
      const pontosDoEstilo = { 'sem perfil': Object.fromEntries(nomesDosParametros.map((p) => [p, doEstilo.parametros[p].padrao])), ...Object.fromEntries(Object.entries(doEstilo.perfis ?? {}).map(([perfil, { parametros: valores }]) => [`no perfil '${perfil}'`, valores])) };
      for (const [onde, valores] of Object.entries(pontosDoEstilo)) {
        for (const p of nomesNumericos) {
          const { minimo, maximo } = doEstilo.parametros[p];
          if (valores[p] < minimo || valores[p] > maximo) recusar(`estilos.${nome}`, { [p]: valores[p] }, `estilo que, ${onde}, deixe '${p}' na faixa [${minimo}, ${maximo}]; ajuste o fator ou o valor, ou declare a faixa dele em estilos.${nome}.faixas`);
        }
        for (const restricao of doEstilo.restricoes) {
          const resultado = avaliarRestricao(restricao, valores, { escolhas });
          if (!resultado.satisfeita) recusar(`estilos.${nome}`, estilos[nome].descricao, `estilo que, ${onde}, satisfaça a restrição '${restricao.id}' (${restricao.expressao}; o lado esquerdo vale ${resultado.esquerda} e o direito ${resultado.direita}): ${restricao.motivo}`);
        }
      }
    }
  }

  let aprovacao = null;
  if (Object.hasOwn(bruta, 'aprovacao')) {
    aprovacao = uma(bruta.aprovacao, 'aprovacao', MODOS_DE_APROVACAO);
    if (!perfis) recusar('aprovacao', bruta.aprovacao, `"${APROVACAO_POR_PERFIS}" só com perfis declarados, porque os perfis tomam o lugar dos cantos; declare "perfis" ou omita o campo e aprove pelos três cantos`);
  }

  return congelar({
    formato: FORMATO_FAMILIA, id, versao, nivel, parametros, restricoes, portas,
    ferramentas: [...ferramentas].sort(comparar), perguntas, ...(esboco ? { esboco } : {}), ...(perfis ? { perfis } : {}), ...(estilos ? { estilos } : {}),
    ...(aprovacao ? { aprovacao } : {}),
  });
}

const arredondarComo = ({ tipo, unidade }, valor) => (tipo === 'inteiro' || unidade === 'mm' ? Math.round(valor) : Number(valor.toFixed(4)));

/**
 * Os valores de um objeto com o estilo: `base` são os valores completos do perfil (ou do padrão), `perfil`, o nome dele, e `pedidos`, os que a
 * chamada traz explícitos, que vencem o estilo e o perfil. O estilo põe os `fatores` (sempre sobre o valor de `base`) e os `parametros`
 * dele, e depois, na ordem, os de cada ajuste cujo `quando` vale; o que vem depois troca o que veio antes. O `quando` olha as escolhas
 * pedidas: quem pede outra traseira recebe o ajuste dela. O produto sai inteiro no milímetro e na contagem, e com quatro casas no resto.
 */
export function aplicarEstilo(contrato, estilo, base, { perfil = null, pedidos = {} } = {}) {
  const valores = { ...base };
  const trocar = ({ fatores = {}, parametros = {} }) => {
    for (const [nome, fator] of Object.entries(fatores)) valores[nome] = arredondarComo(contrato.parametros[nome], base[nome] * fator);
    Object.assign(valores, parametros);
  };
  const { ajustes = [], ...geral } = contrato.estilos[estilo];
  trocar(geral);
  const vale = (quando) => Object.entries(quando).every(([nome, aceitos]) => aceitos.includes(nome === PARAMETRO_DE_PERFIL ? perfil : pedidos[nome] ?? base[nome]));
  for (const ajuste of ajustes) if (vale(ajuste.quando)) trocar(ajuste);
  return { ...valores, ...pedidos };
}

const DO_ESTILO = new WeakMap();
/**
 * O contrato que vale com o estilo: as `faixas` e as `restricoes` dele no lugar das da família (a restrição de `id` novo entra a mais), e o
 * padrão e cada perfil com o estilo aplicado, todos os parâmetros escritos. Sem estilo, com o nome reservado `atual`, é o mesmo contrato.
 */
export function contratoDoEstilo(contrato, estilo = ESTILO_ATUAL) {
  if (estilo === ESTILO_ATUAL) return contrato;
  if (!DO_ESTILO.has(contrato)) DO_ESTILO.set(contrato, new Map());
  const feitos = DO_ESTILO.get(contrato);
  if (!feitos.has(estilo)) {
    const { faixas = {}, restricoes = [] } = contrato.estilos[estilo];
    const padroes = Object.fromEntries(Object.entries(contrato.parametros).map(([nome, p]) => [nome, p.padrao]));
    const semPerfil = aplicarEstilo(contrato, estilo, padroes);
    const trocadas = new Set(restricoes.map(({ id }) => id));
    feitos.set(estilo, congelar({
      ...contrato,
      parametros: Object.fromEntries(Object.entries(contrato.parametros).map(([nome, p]) => [nome, { ...p, ...faixas[nome], padrao: semPerfil[nome] }])),
      restricoes: [...contrato.restricoes.filter(({ id }) => !trocadas.has(id)), ...restricoes].sort((a, b) => comparar(a.id, b.id)),
      ...(contrato.perfis ? { perfis: Object.fromEntries(Object.entries(contrato.perfis).map(([perfil, dados]) => [perfil, { ...dados, parametros: aplicarEstilo(contrato, estilo, { ...padroes, ...dados.parametros }, { perfil }) }])) } : {}),
    }));
  }
  return feitos.get(estilo);
}

/* O schema JSON da estrutura, gerado das mesmas tabelas que o validador usa. Ele confere forma e vocabulário; as
   relações (faixa, padrão dentro da faixa, restrição que cita parâmetro, padrão que viola restrição) ficam em
   `lerFamilia`, como nos outros contratos. */
const textoNaoVazio = () => ({ type: 'string', minLength: 1, pattern: '\\S' });
const objetoFechado = (properties, required = Object.keys(properties)) => ({ type: 'object', additionalProperties: false, required, properties });
const numeroDoParametro = (tipo) => ({ type: tipo === 'inteiro' ? 'integer' : 'number' });

const mapaNoSchema = (valor, nomes = NOME_DE_PARAMETRO) => ({ type: 'object', minProperties: 1, propertyNames: { pattern: nomes.source }, additionalProperties: valor });
const QUANDO_NO_SCHEMA = mapaNoSchema({ type: 'array', minItems: 1, uniqueItems: true, items: { type: 'string', pattern: NOME_DA_OPCAO.source } });
const RESTRICOES_NO_SCHEMA = {
  type: 'array',
  items: objetoFechado({
    id: { type: 'string', pattern: ID_DA_RESTRICAO.source },
    quando: QUANDO_NO_SCHEMA,
    expressao: textoNaoVazio(), motivo: textoNaoVazio(),
    ajustar: { type: 'array', minItems: 1, uniqueItems: true, items: { type: 'string', pattern: NOME_DE_PARAMETRO.source } },
  }, CAMPOS_OBRIGATORIOS_DA_RESTRICAO),
};
const VALORES_NO_SCHEMA = mapaNoSchema({ oneOf: [{ type: 'number' }, { type: 'string', pattern: NOME_DA_OPCAO.source }] });
const TROCA_NO_SCHEMA = { fatores: mapaNoSchema({ type: 'number', exclusiveMinimum: 0 }), parametros: VALORES_NO_SCHEMA };

export const SCHEMA_FAMILIA = congelar({
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: FORMATO_FAMILIA,
  ...objetoFechado({
    formato: { const: FORMATO_FAMILIA },
    id: { type: 'string', pattern: ID_DA_FAMILIA.source },
    versao: { type: 'string', pattern: VERSAO.source },
    nivel: { enum: [...NIVEIS_DE_FAMILIA] },
    parametros: {
      type: 'object', minProperties: 1, propertyNames: { pattern: NOME_DE_PARAMETRO.source },
      additionalProperties: {
        oneOf: [
          objetoFechado({
            tipo: { const: 'numero' }, unidade: { enum: UNIDADES_DE_PARAMETRO.filter((unidade) => unidade !== 'contagem') },
            padrao: numeroDoParametro('numero'), minimo: numeroDoParametro('numero'), maximo: numeroDoParametro('numero'), medio: numeroDoParametro('numero'),
          }),
          objetoFechado({
            tipo: { const: 'inteiro' }, unidade: { const: 'contagem' },
            padrao: numeroDoParametro('inteiro'), minimo: numeroDoParametro('inteiro'), maximo: numeroDoParametro('inteiro'), medio: numeroDoParametro('inteiro'),
          }),
          objetoFechado({
            tipo: { const: TIPO_ESCOLHA },
            opcoes: { type: 'array', minItems: 1, uniqueItems: true, items: { type: 'string', pattern: NOME_DA_OPCAO.source } },
            padrao: { type: 'string', pattern: NOME_DA_OPCAO.source },
          }),
        ],
      },
    },
    restricoes: RESTRICOES_NO_SCHEMA,
    portas: {
      type: 'array',
      items: { oneOf: TIPOS_DE_PORTA.map((tipo) => objetoFechado({
        id: { type: 'string', pattern: IDENTIFICADOR.source }, tipo: { const: tipo }, papel: { enum: [...PAPEIS_POR_TIPO_DE_PORTA[tipo]] },
      })) },
    },
    ferramentas: { type: 'array', minItems: 1, uniqueItems: true, items: { enum: [...FERRAMENTAS_DE_FAMILIA] } },
    perguntas: {
      type: 'object', minProperties: 1, propertyNames: { pattern: IDENTIFICADOR.source },
      additionalProperties: { type: 'array', minItems: 1, maxItems: TETO_DE_PERGUNTAS_POR_COMPONENTE, uniqueItems: true, items: textoNaoVazio() },
    },
    esboco: objetoFechado({
      componente: { type: 'string', pattern: NOME_DO_COMPONENTE.source },
      mapa: {
        type: 'object', minProperties: 1, propertyNames: { pattern: NOME_NO_COMPONENTE.source },
        additionalProperties: { type: 'string', pattern: VALOR_DO_MAPA.source },
      },
      conferencia: objetoFechado({
        versao: { const: VERSAO_CONFERENCIA_ESBOCO },
        partes: {
          type: 'object', minProperties: 1, propertyNames: { pattern: NOME_DA_PARTE.source },
          additionalProperties: { type: 'string', pattern: IDENTIFICADOR.source },
        },
        portas: {
          type: 'array', minItems: 1,
          items: objetoFechado({
            porta: { type: 'string', pattern: IDENTIFICADOR.source }, volume: { type: 'string', pattern: IDENTIFICADOR.source }, lado: { enum: [...LADOS_DA_PORTA_NO_VOLUME] },
          }),
        },
        tolerancia: objetoFechado({
          envelope: { type: 'number', minimum: 0, maximum: LIMITE_DA_TOLERANCIA_DO_ENVELOPE_NA_FAMILIA_MM },
          porta: { type: 'number', minimum: 0, maximum: LIMITE_DA_TOLERANCIA_DA_PORTA_NA_FAMILIA_MM },
        }),
      }, ['partes', 'tolerancia']),
    }, ['componente', 'mapa']),
    perfis: {
      type: 'object', minProperties: 1, propertyNames: { pattern: ID_DO_PERFIL.source },
      additionalProperties: objetoFechado({
        descricao: textoNaoVazio(),
        motivo: textoNaoVazio(),
        parametros: {
          type: 'object', minProperties: 1, propertyNames: { pattern: NOME_DE_PARAMETRO.source },
          additionalProperties: { oneOf: [{ type: 'number' }, { type: 'string', pattern: NOME_DA_OPCAO.source }] },
        },
      }, CAMPOS_OBRIGATORIOS_DO_PERFIL),
    },
    estilos: mapaNoSchema(objetoFechado({
      descricao: textoNaoVazio(), ...TROCA_NO_SCHEMA,
      ajustes: { type: 'array', minItems: 1, items: objetoFechado({ quando: QUANDO_NO_SCHEMA, ...TROCA_NO_SCHEMA }, ['quando']) },
      faixas: mapaNoSchema(objetoFechado({ minimo: { type: 'number' }, maximo: { type: 'number' } })),
      restricoes: RESTRICOES_NO_SCHEMA,
      cores: mapaNoSchema({ type: 'string', pattern: COR.source }, NOME_DA_PARTE),
    }, ['descricao']), ID_DO_PERFIL),
    aprovacao: { enum: [...MODOS_DE_APROVACAO] },
  }, CAMPOS_OBRIGATORIOS),
});
