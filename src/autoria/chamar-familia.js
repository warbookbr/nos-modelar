/* chamar-familia.js — a porta de entrada de uma família: `chamar(familia, id, parametros)`.

   Uma família carregada (`definirFamilia`) junta o contrato lido por `lerFamilia`, as composições procedurais que ela
   usa e o `derivar`, uma função pura. `chamar` completa os parâmetros com os padrões, recusa parâmetro desconhecido,
   valor fora do tipo ou da faixa e restrição violada (com o motivo que a família declara), chama o `derivar` e devolve
   a chamada de composição que a receita põe em `CHAMADAS_COMPOSICOES`: `{ id, composicao, argumentos }`. A família com
   `perfis` aceita também `perfil: 'nome'` entre os parâmetros: o perfil preenche os parâmetros que ele cita, e o que o
   chamador escreve vale mais que o perfil. A família com `estilos` aceita ainda `estilo: 'nome'`, que se aplica sobre o perfil
   (`aplicarEstilo`), com as faixas e as restrições dele; sem estilo, ou com `atual`, nada muda. O `derivar` recebe o nome no segundo
   argumento, `{ estilo }`, e `coresDoEstilo` dá as cores que ele declara, para a receita.

   Os parâmetros entram em milímetro, graus ou contagem, como o contrato declara, e a escolha entra pelo nome da opção. O `derivar` recebe esses valores já
   completos e devolve `{ composicao, argumentos }` com os argumentos em metro, porque a composição v1 só substitui
   valores e não converte unidade. A recusa acontece antes de qualquer passo existir, então uma chamada recusada não
   gera malha. O arquivo só depende do contrato da família. */
import { ESTILO_ATUAL, ErroFamilia, PARAMETRO_DE_ESTILO, PARAMETRO_DE_PERFIL, TIPO_ESCOLHA, aplicarEstilo, avaliarRestricao, contratoDoEstilo, escolhasDaFamilia, lerFamilia, textoDaCondicao } from './familia.js';

const ID_DA_CHAMADA = /^[a-z][a-z0-9-]*$/;
const plano = (valor) => valor !== null && typeof valor === 'object' && !Array.isArray(valor);
const lista = (itens) => itens.join(', ');
const comparar = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/* Recusa de uma chamada. É um `ErroFamilia`, então quem já trata o contrato trata também a chamada; `restricao` e
   `motivo` só existem quando a causa é uma restrição da família. */
export class ErroChamadaDeFamilia extends ErroFamilia {
  constructor({ familia, estilo = null, campo, valor, aceito, restricao = null, motivo = null, servem = null }) {
    super({ familia, estilo, campo, valor, aceito });
    this.name = 'ErroChamadaDeFamilia';
    this.restricao = restricao;
    this.motivo = motivo;
    this.servem = servem;
  }
}

/* As amostras da faixa em que se procura o valor que serve: 200 passos iguais, mais o padrão, o ponto médio e o valor de cada perfil,
   onde a faixa estreita que serve costuma estar. Entre a amostra que serve mais perto do pedido e o pedido, a fronteira sai por
   bissecção (no inteiro, até o inteiro vizinho), e o valor dito é o da fronteira na grade decimal mais grossa que fica a até um
   bilionésimo da faixa dela, para não dizer 199.99999999 onde a fronteira é 200. */
const AMOSTRAS_DA_FAIXA = 200;
const PASSOS_DA_BISSECCAO = 60;
const FOLGA_DO_ARREDONDAMENTO = 1e-9;

/* As amostras de um parâmetro: as da faixa, o padrão, o ponto médio e o valor de cada perfil, sem repetir, em ordem crescente. */
function amostrasDoParametro(contrato, nome) {
  const { tipo, minimo, maximo, padrao, medio } = contrato.parametros[nome];
  const inteiro = tipo === 'inteiro';
  const daFaixa = inteiro && maximo - minimo <= AMOSTRAS_DA_FAIXA
    ? Array.from({ length: maximo - minimo + 1 }, (_, k) => minimo + k)
    : Array.from({ length: AMOSTRAS_DA_FAIXA + 1 }, (_, k) => (inteiro ? Math.round(minimo + ((maximo - minimo) * k) / AMOSTRAS_DA_FAIXA) : minimo + ((maximo - minimo) * k) / AMOSTRAS_DA_FAIXA));
  const dosPerfis = Object.values(contrato.perfis ?? {}).map((perfil) => perfil.parametros?.[nome]);
  const extras = [padrao, medio, ...dosPerfis].filter((v) => Number.isFinite(v) && v >= minimo && v <= maximo && (!inteiro || Number.isInteger(v)));
  return [...new Set([...daFaixa, ...extras])].sort((x, y) => x - y);
}

/* O valor que serve de um parâmetro, com os outros como vieram: { valor, amostras, soEsta }. `serve` confere todas as restrições;
   `soEsta`, quando nenhum valor serve a todas, é o valor mais perto que serve à restrição recusada e a restrição em que ele cai. */
function valorQueServe(contrato, restricao, completos, escolhas, nome) {
  const { tipo, minimo, maximo } = contrato.parametros[nome];
  const pedido = completos[nome];
  const inteiro = tipo === 'inteiro';
  const comValor = (valor) => ({ ...completos, [nome]: valor });
  const serveEsta = (valor) => avaliarRestricao(restricao, comValor(valor), { escolhas }).satisfeita;
  const primeiraQueFalha = (valor) => contrato.restricoes.find((r) => !avaliarRestricao(r, comValor(valor), { escolhas }).satisfeita) ?? null;
  const serve = (valor) => primeiraQueFalha(valor) === null;
  const amostras = amostrasDoParametro(contrato, nome);
  const maisPerto = (filtro) => {
    let melhor = null;
    for (const valor of amostras) if (filtro(valor) && (melhor === null || Math.abs(valor - pedido) < Math.abs(melhor - pedido))) melhor = valor;
    return melhor;
  };
  /* do pedido, que não serve, à amostra que serve: a fronteira por bissecção, e o valor dito arredondado nela */
  const refinar = (aceita, melhor) => {
    let [fora, dentro] = [pedido, melhor];
    if (inteiro) {
      while (Math.abs(dentro - fora) > 1) {
        const meio = Math.trunc((fora + dentro) / 2);
        if (aceita(meio)) dentro = meio; else fora = meio;
      }
      return dentro;
    }
    for (let k = 0; k < PASSOS_DA_BISSECCAO; k += 1) {
      const meio = (fora + dentro) / 2;
      if (aceita(meio)) dentro = meio; else fora = meio;
    }
    const sentido = Math.sign(dentro - fora);
    const ordem = Math.floor(Math.log10(maximo - minimo));
    const folga = (maximo - minimo) * FOLGA_DO_ARREDONDAMENTO;
    for (let casas = 2; casas <= 14; casas += 1) {
      const decimais = Math.max(0, casas - ordem);
      const grade = 10 ** (ordem - casas);
      const candidatos = [Math.round(dentro / grade) * grade, Math.round(dentro / grade) * grade + sentido * grade].map((v) => Number(v.toFixed(Math.min(decimais, 20))));
      const achado = candidatos.find((v) => v >= minimo && v <= maximo && Math.abs(v - dentro) <= folga && aceita(v));
      if (achado !== undefined) return Object.is(achado, -0) ? 0 : achado;
    }
    return Object.is(dentro, -0) ? 0 : dentro;
  };
  const melhor = maisPerto(serve);
  if (melhor !== null) return { valor: refinar(serve, melhor), amostras: amostras.length };
  const desta = maisPerto(serveEsta);
  if (desta === null) return { valor: null, amostras: amostras.length, soEsta: null };
  const valorDesta = refinar(serveEsta, desta);
  const cai = primeiraQueFalha(valorDesta);
  /* a fronteira desta restrição pode servir a todas mesmo sem amostra que sirva: então é ela o valor que serve */
  if (cai === null) return { valor: valorDesta, amostras: amostras.length };
  return { valor: null, amostras: amostras.length, soEsta: { valor: valorDesta, cai: cai.id } };
}

/* O valor que serve de cada parâmetro de `restricao.ajustar` e o que a recusa diz dele. */
function procurarValores(contrato, restricao, completos, escolhas) {
  const achados = Object.fromEntries((restricao.ajustar ?? []).map((nome) => [nome, valorQueServe(contrato, restricao, completos, escolhas, nome)]));
  return { servem: Object.fromEntries(Object.entries(achados).map(([nome, { valor }]) => [nome, valor])), achados };
}

/**
 * O valor que serve de cada parâmetro de `restricao.ajustar`, um de cada vez, com os outros como vieram em `completos`: o mais perto
 * do valor pedido, dentro da faixa do parâmetro, que satisfaz todas as restrições do contrato, e não só a recusada. Devolve
 * `{ nome: valor }`, com `null` quando nenhuma amostra da faixa serve a todas. Determinística: amostra a faixa em pontos fixos (com
 * o padrão, o ponto médio e os perfis) e refina a fronteira por bissecção, no inteiro até o inteiro mais perto.
 */
export function valoresQueServem(contrato, restricao, completos, escolhas = escolhasDaFamilia(contrato)) {
  return procurarValores(contrato, restricao, completos, escolhas).servem;
}

const textoDosQueServem = (achados, completos, contrato) => Object.entries(achados).map(([nome, { valor, amostras, soEsta }]) => {
  if (valor !== null) return `${nome} ${valor} (veio ${completos[nome]})`;
  const { minimo, maximo } = contrato.parametros[nome];
  const faixa = `em ${amostras} amostras da faixa [${minimo}, ${maximo}] (veio ${completos[nome]})`;
  return soEsta
    ? `${nome} nenhum que sirva a todas as restrições achado ${faixa}: o mais perto que serve a esta, ${soEsta.valor}, cai em '${soEsta.cai}'`
    : `${nome} nenhum achado ${faixa}`;
}).join(', ');

function congelarFundo(valor) {
  if (valor && typeof valor === 'object' && !Object.isFrozen(valor)) { Object.values(valor).forEach(congelarFundo); Object.freeze(valor); }
  return valor;
}
const copiar = (valor) => JSON.parse(JSON.stringify(valor));

/**
 * Carrega uma família: valida o contrato (`lerFamilia`) e confere que as composições e o `derivar` existem.
 * `composicoes` são as composições procedurais da família (formato `mecanifica.composicao-procedural@1`); o `derivar`
 * só pode escolher entre elas. Devolve `{ contrato, composicoes, derivar }`, congelada.
 *
 * `extensoes`, opcional, são as extensões nativas que a família traz (`{ manifesto, implementacao }`, o formato de
 * `procedural/nucleo/extensoes.js`): a operação que gera a forma que nenhuma composição de valores fixos descreve, como o sólido
 * cuja malha muda de topologia com os parâmetros. O registro de famílias e a aprovação as registram ao lado das nativas, e as
 * composições da família as citam pelo nome da operação. A família sem extensões sai sem o campo.
 *
 * `esqueleto`, opcional, é o ESQUELETO que a receita declara ao chamar uma família de malha com ossos; a aprovação executa com ele.
 */
export function definirFamilia({ contrato, composicoes, derivar, extensoes, esqueleto }, opcoes = {}) {
  const lido = lerFamilia(contrato, opcoes);
  const recusar = (campo, valor, aceito) => { throw new ErroFamilia({ familia: lido.id, campo, valor, aceito }); };
  if (!Array.isArray(composicoes) || !composicoes.length) recusar('composicoes', composicoes, 'lista com ao menos uma composição procedural da família');
  const ids = new Set();
  for (const composicao of composicoes) {
    if (!plano(composicao) || typeof composicao.id !== 'string' || !plano(composicao.parametros ?? {})) recusar('composicoes', composicao, 'composição procedural com id e parâmetros');
    if (ids.has(composicao.id)) recusar('composicoes', composicao.id, 'composição citada uma vez só');
    ids.add(composicao.id);
  }
  if (typeof derivar !== 'function') recusar('derivar', derivar, 'função pura (parametros em mm) => { composicao, argumentos em metro }');
  if (extensoes !== undefined) {
    if (!Array.isArray(extensoes) || !extensoes.length) recusar('extensoes', extensoes, 'lista não vazia de extensões nativas { manifesto, implementacao }; omita o campo se a família não traz operação própria');
    const nomes = new Set();
    for (const extensao of extensoes) {
      const nome = extensao?.manifesto?.operacao?.nome;
      if (!plano(extensao) || typeof nome !== 'string' || typeof extensao.implementacao !== 'function') recusar('extensoes', extensao, 'extensão nativa { manifesto, implementacao } com o nome da operação em manifesto.operacao.nome');
      if (nomes.has(nome)) recusar('extensoes', nome, 'operação citada uma vez só');
      nomes.add(nome);
    }
  }
  /* o ESQUELETO da receita que chama a família: com ele, a aprovação executa a malha com os pesos, e o hash os vê */
  if (esqueleto !== undefined && !(plano(esqueleto) && Array.isArray(esqueleto.ossos) && esqueleto.ossos.length)) recusar('esqueleto', esqueleto, 'ESQUELETO { ossos: [...] } da receita que chama a família; omita o campo se a malha não tem ossos');
  return Object.freeze({
    contrato: lido, composicoes: Object.freeze([...composicoes]), derivar, ...(extensoes ? { extensoes: Object.freeze([...extensoes]) } : {}), ...(esqueleto ? { esqueleto } : {}),
  });
}

/** O nome do estilo que os parâmetros pedem, `atual` quando nenhum; recusa o que a família não declara, dizendo os que ela tem. */
export function estiloPedido(contrato, brutos = {}) {
  const nome = brutos[PARAMETRO_DE_ESTILO];
  if (nome === undefined || nome === ESTILO_ATUAL) return ESTILO_ATUAL;
  if (typeof nome !== 'string' || !Object.hasOwn(contrato.estilos ?? {}, nome)) {
    throw new ErroChamadaDeFamilia({ familia: contrato.id, campo: `parametros.${PARAMETRO_DE_ESTILO}`, valor: nome, aceito: contrato.estilos ? `um estilo da família: ${lista([ESTILO_ATUAL, ...Object.keys(contrato.estilos)])}` : `'${ESTILO_ATUAL}' ou nada: a família não declara estilos` });
  }
  return nome;
}

/**
 * As cores que o estilo declara, `{ material: '#rrggbb' }`, com as de `trocas` no lugar das dele: a receita as põe nos seus materiais. O
 * estilo `atual` não declara cor, e devolve só as trocas. Recusa a troca de material que o estilo não pinta e a cor fora do formato.
 */
export function coresDoEstilo(contrato, estilo = ESTILO_ATUAL, trocas = {}) {
  const nome = estiloPedido(contrato, { [PARAMETRO_DE_ESTILO]: estilo });
  const cores = nome === ESTILO_ATUAL ? null : contrato.estilos[nome].cores ?? {};
  const recusar = (campo, valor, aceito) => { throw new ErroChamadaDeFamilia({ familia: contrato.id, estilo: nome === ESTILO_ATUAL ? null : nome, campo, valor, aceito }); };
  if (!plano(trocas)) recusar('cores', trocas, 'objeto { material: "#rrggbb" }');
  for (const [material, cor] of Object.entries(trocas)) {
    if (cores && !Object.hasOwn(cores, material)) recusar(`cores.${material}`, cor, `um material que o estilo pinta: ${lista(Object.keys(cores))}`);
    if (typeof cor !== 'string' || !/^#[0-9a-f]{6}$/i.test(cor)) recusar(`cores.${material}`, cor, 'cor no formato "#rrggbb"');
  }
  return { ...cores, ...trocas };
}

/**
 * Completa e confere os parâmetros de uma chamada contra o contrato lido (`lerFamilia`), sem chamar o `derivar`: devolve os
 * parâmetros completos ou recusa com `ErroChamadaDeFamilia`, com as mesmas mensagens do `chamar`. Serve à família que gera a
 * forma fora de uma composição procedural e quer a mesma porta de entrada.
 */
export function conferirParametros(daFamilia, brutos) {
  let estilo = ESTILO_ATUAL;
  const recusar = (campo, valor, aceito, extra) => { throw new ErroChamadaDeFamilia({ familia: daFamilia.id, estilo: estilo === ESTILO_ATUAL ? null : estilo, campo, valor, aceito, ...extra }); };
  if (!plano(brutos)) recusar('parametros', brutos, 'objeto { nome do parâmetro: valor }');
  estilo = estiloPedido(daFamilia, brutos);
  /* com estilo, as faixas, as restrições, o padrão e os perfis são os dele */
  const contrato = contratoDoEstilo(daFamilia, estilo);
  const nomes = Object.keys(contrato.parametros);
  /* o perfil é o ponto de partida: o valor vem do chamador, senão do perfil, senão do padrão do contrato */
  const nomesDosPerfis = Object.keys(contrato.perfis ?? {});
  let doPerfil = {};
  if (brutos[PARAMETRO_DE_PERFIL] !== undefined) {
    const nome = brutos[PARAMETRO_DE_PERFIL];
    if (!nomesDosPerfis.length) recusar(`parametros.${PARAMETRO_DE_PERFIL}`, nome, 'nada: a família não declara perfis');
    if (typeof nome !== 'string' || !Object.hasOwn(contrato.perfis, nome)) recusar(`parametros.${PARAMETRO_DE_PERFIL}`, nome, `um perfil da família: ${lista(nomesDosPerfis)}`);
    doPerfil = contrato.perfis[nome].parametros;
  }
  for (const nome of Object.keys(brutos).sort(comparar)) {
    if (nome === PARAMETRO_DE_PERFIL || nome === PARAMETRO_DE_ESTILO) continue;
    if (!Object.hasOwn(contrato.parametros, nome)) recusar(`parametros.${nome}`, brutos[nome], `parâmetro conhecido da família: ${lista(nomes)}${nomesDosPerfis.length ? `, ou '${PARAMETRO_DE_PERFIL}' (${lista(nomesDosPerfis)})` : ''}${contrato.estilos ? `, ou '${PARAMETRO_DE_ESTILO}' (${lista([ESTILO_ATUAL, ...Object.keys(contrato.estilos)])})` : ''}`);
  }
  if (estilo !== ESTILO_ATUAL) {
    /* o ajuste do estilo olha as escolhas pedidas, e não só as do perfil */
    const perfil = brutos[PARAMETRO_DE_PERFIL] ?? null;
    const base = Object.fromEntries(nomes.map((nome) => [nome, daFamilia.perfis?.[perfil]?.parametros[nome] ?? daFamilia.parametros[nome].padrao]));
    doPerfil = aplicarEstilo(daFamilia, estilo, base, { perfil, pedidos: Object.fromEntries(nomes.filter((nome) => brutos[nome] !== undefined).map((nome) => [nome, brutos[nome]])) });
  }
  const completos = {};
  for (const nome of nomes) {
    const { tipo, unidade, padrao, minimo, maximo, opcoes } = contrato.parametros[nome];
    const valor = brutos[nome] !== undefined ? brutos[nome] : (Object.hasOwn(doPerfil, nome) ? doPerfil[nome] : padrao);
    if (tipo === TIPO_ESCOLHA) {
      if (!opcoes.includes(valor)) recusar(`parametros.${nome}`, valor, `uma das opções da escolha '${nome}': ${lista(opcoes)}; por exemplo { ${nome}: "${opcoes.at(-1)}" }`);
      completos[nome] = valor;
      continue;
    }
    if (typeof valor !== 'number' || !Number.isFinite(valor)) recusar(`parametros.${nome}`, valor, `número finito em ${unidade}, entre ${minimo} e ${maximo}`);
    if (tipo === 'inteiro' && !Number.isInteger(valor)) recusar(`parametros.${nome}`, valor, `número inteiro (contagem), entre ${minimo} e ${maximo}`);
    if (valor < minimo || valor > maximo) recusar(`parametros.${nome}`, valor, `valor em ${unidade} dentro da faixa [${minimo}, ${maximo}]`);
    completos[nome] = Object.is(valor, -0) ? 0 : valor;
  }
  const escolhas = escolhasDaFamilia(contrato);
  for (const restricao of contrato.restricoes) {
    const resultado = avaliarRestricao(restricao, completos, { escolhas });
    if (resultado.satisfeita) continue;
    const citados = Object.fromEntries(nomes.filter((nome) => Object.hasOwn(restricao.quando ?? {}, nome) || new RegExp(`\\b${nome}\\b`).test(restricao.expressao)).map((nome) => [nome, completos[nome]]));
    const condicionada = resultado.condicao ? `restrição condicionada, que vale com ${textoDaCondicao(resultado.condicao)}: ` : '';
    const procura = restricao.ajustar ? procurarValores(contrato, restricao, completos, escolhas) : null;
    const servem = procura?.servem ?? null;
    const queServem = procura ? `; o valor que serve, mais perto do que veio, de cada parâmetro sozinho com os outros como vieram: ${textoDosQueServem(procura.achados, completos, contrato)}` : '';
    recusar(`restricao '${restricao.id}'`, citados, `${condicionada}${restricao.expressao} (o lado esquerdo vale ${resultado.esquerda} e o direito ${resultado.direita}${queServem}): ${restricao.motivo}`, { restricao: restricao.id, motivo: restricao.motivo, ...(servem ? { servem } : {}) });
  }
  return completos;
}

/**
 * Chama a família: devolve a chamada de composição `{ id, composicao, argumentos }` para `CHAMADAS_COMPOSICOES`.
 * `id` identifica a chamada dentro da receita (minúsculas, dígitos e hífen). `parametros` traz só o que difere dos
 * padrões, em milímetro, graus ou contagem. Recusa com `ErroChamadaDeFamilia` (campo, valor e o que é aceito) o
 * estilo e o parâmetro desconhecidos, o valor fora do tipo ou da faixa, a restrição violada e o `derivar` que devolve algo que a
 * família não declara. Determinística: os mesmos parâmetros dão a mesma chamada.
 */
export function chamar(familia, id, parametros = {}) {
  if (!plano(familia) || !plano(familia.contrato) || typeof familia.derivar !== 'function') {
    throw new ErroFamilia({ campo: 'familia', valor: familia, aceito: 'família carregada por definirFamilia' });
  }
  const { contrato, composicoes, derivar } = familia;
  const recusar = (campo, valor, aceito) => { throw new ErroChamadaDeFamilia({ familia: contrato.id, campo, valor, aceito }); };
  if (typeof id !== 'string' || !ID_DA_CHAMADA.test(id)) recusar('id', id, 'id da chamada em minúsculas, dígitos e hífen, começando por letra');
  const completos = conferirParametros(contrato, parametros);

  const derivado = derivar(congelarFundo({ ...completos }), { estilo: estiloPedido(contrato, parametros) });
  if (!plano(derivado)) recusar('derivar', derivado, 'objeto { composicao, argumentos }');
  const alvo = composicoes.find((composicao) => composicao.id === derivado.composicao);
  if (!alvo) recusar('derivar.composicao', derivado.composicao, `uma composição da família: ${lista(composicoes.map((c) => c.id))}`);
  if (!plano(derivado.argumentos)) recusar('derivar.argumentos', derivado.argumentos, 'objeto com os argumentos da composição, em metro');
  const declarados = Object.keys(alvo.parametros ?? {});
  for (const nome of Object.keys(derivado.argumentos)) {
    if (!declarados.includes(nome)) recusar(`derivar.argumentos.${nome}`, derivado.argumentos[nome], `argumento de '${alvo.id}': ${lista(declarados)}`);
  }
  for (const nome of declarados) {
    if (!Object.hasOwn(derivado.argumentos, nome) && !Object.hasOwn(alvo.parametros[nome], 'padrao')) recusar(`derivar.argumentos.${nome}`, undefined, `o argumento '${nome}' de '${alvo.id}', obrigatório`);
  }
  return { id, composicao: alvo.id, argumentos: copiar(derivado.argumentos) };
}
