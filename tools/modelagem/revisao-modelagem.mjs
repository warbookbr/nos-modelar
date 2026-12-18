/*
 * Revisão de modelagem — núcleo puro do ciclo assistido por IA.
 *
 * O relatório não guarda foto, caminho de máquina, host de desenvolvimento,
 * UUID de runtime, índice de face/corpo/passo nem relógio. A imagem é uma
 * evidência que uma pessoa ou outro agente lê; a verdade estrutural vem da
 * descrição neutra da peça. Assim a mesma descrição e os mesmos números de
 * enquadramento sempre produzem exatamente o mesmo JSON.
 */
import { createHash } from 'node:crypto';
import { CAMPOS_DA_APARENCIA } from '../../src/autoria/material-da-receita.js';
import { compararIntencoes, normalizarIntencaoPeca } from '../../src/autoria/intencao-peca.js';

export const FORMATO_REVISAO = 'mecanifica.revisao-modelagem';
export const FORMATO_CRITICA = 'mecanifica.critica-modelagem';
/* Achados visuais são a forma mínima, independente de peça ou montagem, de
   registrar uma observação que outra execução consegue localizar e comparar.
   A crítica histórica acima continua presa a checklist/revisão por
   compatibilidade; este contrato não conhece esse pacote. */
export const FORMATO_ACHADOS_VISUAIS = 'mecanifica.achados-critica-visual';
export const VERSAO_ACHADOS_VISUAIS = 1;
export const VISTAS_OFICIAIS_CRITICA = ['isometrica', 'frontal', 'traseira', 'direita', 'esquerda', 'superior', 'inferior'];
export const SEVERIDADES_VISUAIS = ['informativa', 'baixa', 'media', 'alta', 'critica'];
export const DECISOES_VISUAIS = ['corrigir', 'aceitar', 'investigar', 'bloquear', 'adiar'];
export const ESTADOS_VISUAIS = ['aberto', 'resolvido', 'bloqueado', 'adiado'];
/* v2 acrescentou aparência; v3 separou id estável de rótulo das portas; v4
   acrescenta a impressão geométrica e aceita intenção opcional sem reescrever
   a evidência histórica — quando ausente, o modelo assinado não ganha chave. */
export const VERSAO = 4;
export const VERSAO_PORTAS = 3;
export const VERSAO_APARENCIA = 2;
export const VERSAO_LEGADA = 1;
export const VISTAS_CANONICAS = ['isometrica', 'frontal', 'direita', 'superior'];
export const CATEGORIAS_CRITICA = ['forma', 'proporcao', 'transicao', 'encaixe', 'material', 'apresentacao'];
export const VIABILIDADES_CRITICA = ['ajuste', 'remodelagem_local', 'capacidade_ausente'];
export const ESTADOS_CRITICA = ['atendido', 'divergente', 'bloqueado_capacidade', 'adiado'];

const UUID = /\b[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\b/i;
const CAMPO_PROIBIDO = /^(uuid|indice|index|passo|timestamp|createdat|updatedat|host)$/i;
/* Fixtures públicas herdadas usam o prefixo `_` (por exemplo `_jardineira`). */
const NOME_SEMANTICO = /^[\p{L}_][\p{L}\p{N}_-]*$/u;
const HASH_SHA256 = /^sha256:[0-9a-f]{64}$/;

function erro(quem, mensagem) {
  throw new Error(`${quem}: ${mensagem}`);
}

function objeto(valor, quem, campo) {
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) erro(quem, `'${campo}' precisa ser objeto.`);
  return valor;
}

function texto(valor, quem, campo, { semantico = false } = {}) {
  if (typeof valor !== 'string' || valor.trim() === '') erro(quem, `'${campo}' precisa ser texto não vazio.`);
  if (UUID.test(valor)) erro(quem, `'${campo}' contém UUID de runtime, que não é identidade persistível.`);
  if (semantico && !NOME_SEMANTICO.test(valor)) {
    erro(quem, `'${campo}' precisa ser nome semântico estável, recebi ${JSON.stringify(valor)}.`);
  }
  return valor;
}

function inteiro(valor, quem, campo) {
  if (!Number.isInteger(valor) || valor < 0) erro(quem, `'${campo}' precisa ser inteiro >= 0.`);
  return valor;
}

/* `origem.id` vem do autor (por exemplo `cone:405` na jardineira), e portanto
   pode ser número. Não é índice de passo, face ou corpo: estes continuam
   proibidos no artefato persistido. Preservar o tipo impede que 405 vire a
   string "405" e mude a assinatura entre a descrição e a revisão. */
function idDeOrigem(valor, quem, campo) {
  if (Number.isInteger(valor) && valor >= 0) return valor;
  return texto(valor, quem, campo, { semantico: true });
}

function numero(valor, quem, campo) {
  if (!Number.isFinite(valor)) erro(quem, `'${campo}' precisa ser número finito.`);
  return Object.is(valor, -0) ? 0 : valor;
}

function vetor(valor, quem, campo) {
  if (!Array.isArray(valor) || valor.length !== 3) erro(quem, `'${campo}' precisa ter três números.`);
  return valor.map((n, i) => numero(n, quem, `${campo}[${i}]`));
}

function compararTexto(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function chavesExatas(valor, permitidas, quem, campo) {
  for (const chave of Object.keys(valor)) {
    if (CAMPO_PROIBIDO.test(chave) || !permitidas.includes(chave)) {
      erro(quem, `'${campo}.${chave}' não é permitido: revisão não persiste identidade posicional, runtime ou relógio.`);
    }
  }
}

function chavesObrigatorias(valor, permitidas, quem, campo) {
  chavesExatas(valor, permitidas, quem, campo);
  const ausentes = permitidas.filter((chave) => !Object.hasOwn(valor, chave));
  if (ausentes.length) erro(quem, `'${campo}' precisa declarar: ${ausentes.join(', ')}.`);
}

/** Serialização canônica independente da ordem de inserção de objetos. */
export function jsonCanonico(valor) {
  if (valor === null || typeof valor === 'boolean' || typeof valor === 'string') return JSON.stringify(valor);
  if (typeof valor === 'number') {
    if (!Number.isFinite(valor)) throw new Error('jsonCanonico: número não finito não pode ser persistido.');
    return JSON.stringify(Object.is(valor, -0) ? 0 : valor);
  }
  if (Array.isArray(valor)) return `[${valor.map(jsonCanonico).join(',')}]`;
  if (valor && typeof valor === 'object') {
    return `{${Object.keys(valor).sort(compararTexto).map((chave) => `${JSON.stringify(chave)}:${jsonCanonico(valor[chave])}`).join(',')}}`;
  }
  throw new Error(`jsonCanonico: tipo não serializável ${typeof valor}.`);
}

function assinatura(valor) {
  return `sha256:${createHash('sha256').update(jsonCanonico(valor), 'utf8').digest('hex')}`;
}

function temIdentidadeProibida(valor, caminho = 'raiz') {
  if (typeof valor === 'string') {
    if (UUID.test(valor)) return `${caminho} contém UUID de runtime`;
    if (/^(?:[a-z]:\\|\\\\|\/)/i.test(valor) || /^data:/i.test(valor)) return `${caminho} contém caminho ou binário local`;
    return null;
  }
  if (Array.isArray(valor)) {
    for (let i = 0; i < valor.length; i++) {
      const achado = temIdentidadeProibida(valor[i], `${caminho}[${i}]`);
      if (achado) return achado;
    }
  } else if (valor && typeof valor === 'object') {
    for (const [chave, filho] of Object.entries(valor)) {
      if (CAMPO_PROIBIDO.test(chave)) return `${caminho}.${chave} é identidade posicional, runtime ou relógio`;
      const achado = temIdentidadeProibida(filho, `${caminho}.${chave}`);
      if (achado) return achado;
    }
  }
  return null;
}

function caixa(valor, quem, campo) {
  objeto(valor, quem, campo);
  chavesExatas(valor, ['nome', 'faces', 'corpos', 'min', 'max', 'centro', 'dimensoes'], quem, campo);
  const min = vetor(valor.min, quem, `${campo}.min`);
  const max = vetor(valor.max, quem, `${campo}.max`);
  const centro = vetor(valor.centro, quem, `${campo}.centro`);
  const dimensoes = vetor(valor.dimensoes, quem, `${campo}.dimensoes`);
  for (let i = 0; i < 3; i++) {
    if (min[i] > max[i]) erro(quem, `'${campo}' tem mínimo maior que máximo no eixo ${i}.`);
    if (dimensoes[i] < 0) erro(quem, `'${campo}.dimensoes' não pode ser negativa.`);
  }
  return {
    nome: texto(valor.nome, quem, `${campo}.nome`, { semantico: true }),
    faces: inteiro(valor.faces, quem, `${campo}.faces`),
    corpos: inteiro(valor.corpos, quem, `${campo}.corpos`),
    min, max, centro, dimensoes,
  };
}

function relacao(valor, partes, quem, campo) {
  objeto(valor, quem, campo);
  chavesExatas(valor, ['a', 'b', 'tipo', 'distancia', 'eixo', 'porEixo'], quem, campo);
  const a = texto(valor.a, quem, `${campo}.a`, { semantico: true });
  const b = texto(valor.b, quem, `${campo}.b`, { semantico: true });
  if (a === b || !partes.has(a) || !partes.has(b)) erro(quem, `'${campo}' referencia parte inexistente ou repetida.`);
  if (!['folga', 'encosta', 'interpenetra'].includes(valor.tipo)) erro(quem, `'${campo}.tipo' é desconhecido.`);
  if (!['x', 'y', 'z'].includes(valor.eixo)) erro(quem, `'${campo}.eixo' precisa ser x, y ou z.`);
  const [primeira, segunda] = [a, b].sort(compararTexto);
  return { a: primeira, b: segunda, tipo: valor.tipo, distancia: numero(valor.distancia, quem, `${campo}.distancia`), eixo: valor.eixo, porEixo: vetor(valor.porEixo, quem, `${campo}.porEixo`) };
}

function portaDaDescricao(valor, quem, campo) {
  objeto(valor, quem, campo);
  /* A descrição traz `passo` para leitura humana; a revisão o descarta.
     `interface`, ao contrário, é contrato geométrico público já resolvido
     pelo descritor e precisa continuar disponível para a revisão. */
  for (const chave of Object.keys(valor)) {
    if (!['id', 'rotulo', 'op', 'origemId', 'recorte', 'origem', 'passo', 'interface'].includes(chave)) erro(quem, `'${campo}.${chave}' não é reconhecido.`);
  }
  const porta = {
    id: texto(valor.id, quem, `${campo}.id`, { semantico: true }),
    rotulo: texto(valor.rotulo, quem, `${campo}.rotulo`),
    op: texto(valor.op, quem, `${campo}.op`, { semantico: true }),
    origemId: idDeOrigem(valor.origemId, quem, `${campo}.origemId`),
    recorte: typeof valor.recorte === 'string' ? valor.recorte : '',
    origem: texto(valor.origem, quem, `${campo}.origem`),
    ...(valor.interface === undefined ? {} : { interface: interfaceDaDescricao(valor.interface, quem, `${campo}.interface`) }),
  };
  if (temIdentidadeProibida(porta)) erro(quem, `${campo} contém identidade proibida.`);
  return porta;
}

/* A revisão não resolve nem interpreta a interface: essa transformação já foi
   feita pelo núcleo antes de a descrição ser publicada. Aqui validamos o
   contrato serializável oficial e o copiamos integralmente para que a
   assinatura e a comparação detectem mudanças de encaixe. */
function interfaceDaDescricao(valor, quem, campo) {
  objeto(valor, quem, campo);
  const forma = texto(valor.forma, quem, `${campo}.forma`, { semantico: true });
  const camposPorForma = {
    cilindro: ['forma', 'papel', 'eixo', 'centro', 'raio', 'inicio', 'fim', 'referencia', 'mao'],
    anel: ['forma', 'papel', 'eixo', 'centro', 'raioInterno', 'raioExterno', 'inicio', 'fim', 'parte', 'mao'],
  };
  const permitidas = camposPorForma[forma];
  if (!permitidas) erro(quem, `'${campo}.forma' não é reconhecida.`);
  chavesExatas(valor, permitidas, quem, campo);
  const eixo = vetor(valor.eixo, quem, `${campo}.eixo`);
  if (eixo.every((n) => n === 0)) erro(quem, `'${campo}.eixo' não pode ser nulo.`);
  const centro = vetor(valor.centro, quem, `${campo}.centro`);
  const inicio = numero(valor.inicio, quem, `${campo}.inicio`);
  const fim = numero(valor.fim, quem, `${campo}.fim`);
  if (!(fim > inicio)) erro(quem, `'${campo}' exige fim > inicio.`);
  const extras = {
    ...(valor.referencia === undefined ? {} : { referencia: vetor(valor.referencia, quem, `${campo}.referencia`) }),
    ...(valor.mao === undefined ? {} : { mao: valor.mao }),
  };
  if (extras.mao !== undefined && extras.mao !== 'espelhada') erro(quem, `'${campo}.mao' só aceita 'espelhada'.`);
  if (forma === 'cilindro') {
    if (!['interna', 'externa'].includes(valor.papel)) erro(quem, `'${campo}.papel' precisa ser interna ou externa.`);
    const raio = numero(valor.raio, quem, `${campo}.raio`);
    if (!(raio > 0)) erro(quem, `'${campo}.raio' precisa ser > 0.`);
    return { forma, papel: valor.papel, eixo, centro, raio, inicio, fim, ...extras };
  }
  if (!['recebe', 'ocupa'].includes(valor.papel)) erro(quem, `'${campo}.papel' precisa ser recebe ou ocupa.`);
  const raioInterno = numero(valor.raioInterno, quem, `${campo}.raioInterno`);
  const raioExterno = numero(valor.raioExterno, quem, `${campo}.raioExterno`);
  if (raioInterno < 0 || !(raioExterno > raioInterno)) erro(quem, `'${campo}' exige 0 <= raioInterno < raioExterno.`);
  const parte = valor.parte === undefined ? {} : { parte: texto(valor.parte, quem, `${campo}.parte`, { semantico: true }) };
  return { forma, papel: valor.papel, eixo, centro, raioInterno, raioExterno, inicio, fim, ...parte, ...extras };
}

/* O formato de revisão até v2 chamava a chave da porta de `nome` e reutilizava
   `id` para a origem geométrica. É ambíguo, mas permanece legível para que uma
   revisão já assinada continue auditável exatamente como foi gravada. */
function portaLegadaDaDescricao(valor, quem, campo) {
  objeto(valor, quem, campo);
  for (const chave of Object.keys(valor)) {
    if (!['nome', 'op', 'id', 'recorte', 'origem', 'passo'].includes(chave)) erro(quem, `'${campo}.${chave}' não é reconhecido.`);
  }
  const porta = {
    nome: texto(valor.nome, quem, `${campo}.nome`, { semantico: true }),
    op: texto(valor.op, quem, `${campo}.op`, { semantico: true }),
    id: idDeOrigem(valor.id, quem, `${campo}.id`),
    recorte: typeof valor.recorte === 'string' ? valor.recorte : '',
    origem: texto(valor.origem, quem, `${campo}.origem`),
  };
  if (temIdentidadeProibida(porta)) erro(quem, `${campo} contém identidade proibida.`);
  return porta;
}

/* Opcional para preservar revisões anteriores que não gravavam metalicidade;
   quando declarada, participa do modelo canônico e portanto da assinatura e
   do diff de aparência. */
const PROPRIEDADES_MATERIAL = CAMPOS_DA_APARENCIA;

function relevoGravado(entrada, quem, campo, composto) {
  objeto(entrada, quem, campo);
  chavesExatas(entrada, ['tipo', 'escala', 'intensidade', 'projecao', 'eixo', 'desenho', ...(composto ? ['regiao'] : [])], quem, campo);
  const relevo = {
    tipo: texto(entrada.tipo, quem, `${campo}.tipo`),
    escala: numero(entrada.escala, quem, `${campo}.escala`),
    intensidade: numero(entrada.intensidade, quem, `${campo}.intensidade`),
    projecao: texto(entrada.projecao, quem, `${campo}.projecao`),
    eixo: texto(entrada.eixo, quem, `${campo}.eixo`),
    ...(Object.hasOwn(entrada, 'desenho') ? { desenho: texto(entrada.desenho, quem, `${campo}.desenho`) } : {}),
  };
  if (composto && Object.hasOwn(entrada, 'regiao')) {
    const r = entrada.regiao;
    objeto(r, quem, `${campo}.regiao`);
    chavesExatas(r, ['lado', 'faixa'], quem, `${campo}.regiao`);
    relevo.regiao = {
      ...(Object.hasOwn(r, 'lado') ? { lado: texto(r.lado, quem, `${campo}.regiao.lado`) } : {}),
      ...(Object.hasOwn(r, 'faixa') ? { faixa: [numero(r.faixa?.[0], quem, `${campo}.regiao.faixa[0]`), numero(r.faixa?.[1], quem, `${campo}.regiao.faixa[1]`)] } : {}),
    };
  }
  return relevo;
}

function propriedadesMaterial(valor, quem, campo) {
  objeto(valor, quem, campo);
  chavesExatas(valor, PROPRIEDADES_MATERIAL, quem, campo);
  const resultado = {};
  for (const chave of PROPRIEDADES_MATERIAL) {
    if (!Object.hasOwn(valor, chave)) continue;
    const entrada = valor[chave];
    if (chave === 'relevo') {
      /* o relevo composto vem em lista, cada item com a região; o relevo simples segue como objeto */
      resultado.relevo = Array.isArray(entrada)
        ? entrada.map((item, i) => relevoGravado(item, quem, `${campo}.relevo[${i}]`, true))
        : relevoGravado(entrada, quem, `${campo}.relevo`, false);
    } else if (chave === 'cor' || chave === 'mistura' || chave === 'tomDoVidro') resultado[chave] = texto(entrada, quem, `${campo}.${chave}`);
    else if (chave === 'semLuz') {
      if (typeof entrada !== 'boolean') erro(quem, `'${campo}.${chave}' precisa ser booleano.`);
      resultado[chave] = entrada;
    } else resultado[chave] = numero(entrada, quem, `${campo}.${chave}`);
  }
  return resultado;
}

function pintura(valor, quem, campo) {
  objeto(valor, quem, campo);
  chavesExatas(valor, ['a', 'b', 'cor', 'raio', 'dureza'], quem, campo);
  return {
    a: numero(valor.a, quem, `${campo}.a`),
    b: numero(valor.b, quem, `${campo}.b`),
    cor: valor.cor === null ? null : texto(valor.cor, quem, `${campo}.cor`),
    raio: numero(valor.raio, quem, `${campo}.raio`),
    dureza: numero(valor.dureza, quem, `${campo}.dureza`),
  };
}

function cobertura(valor, quem, campo) {
  objeto(valor, quem, campo);
  chavesExatas(valor, ['material', 'cor', 'liso', 'pinturas', 'faces'], quem, campo);
  const material = valor.material === null ? null : texto(valor.material, quem, `${campo}.material`, { semantico: true });
  const cor = valor.cor === null ? null : texto(valor.cor, quem, `${campo}.cor`);
  if (typeof valor.liso !== 'boolean') erro(quem, `'${campo}.liso' precisa ser booleano.`);
  if (!Array.isArray(valor.pinturas)) erro(quem, `'${campo}.pinturas' precisa ser lista.`);
  const pinturas = valor.pinturas.map((item, i) => pintura(item, quem, `${campo}.pinturas[${i}]`));
  return { material, cor, liso: valor.liso, pinturas, faces: inteiro(valor.faces, quem, `${campo}.faces`) };
}

function aparenciaDaDescricao(valor, partes, quem, campo = 'descrição.aparencia') {
  objeto(valor, quem, campo);
  chavesExatas(valor, ['materiais', 'partes'], quem, campo);
  if (!Array.isArray(valor.materiais) || !Array.isArray(valor.partes)) erro(quem, `'${campo}.materiais' e '${campo}.partes' precisam ser listas.`);
  const materiais = valor.materiais.map((item, i) => {
    objeto(item, quem, `${campo}.materiais[${i}]`);
    chavesExatas(item, ['nome', 'propriedades'], quem, `${campo}.materiais[${i}]`);
    return {
      nome: texto(item.nome, quem, `${campo}.materiais[${i}].nome`, { semantico: true }),
      propriedades: propriedadesMaterial(item.propriedades, quem, `${campo}.materiais[${i}].propriedades`),
    };
  }).sort((a, b) => compararTexto(a.nome, b.nome));
  if (new Set(materiais.map((item) => item.nome)).size !== materiais.length) erro(quem, `'${campo}.materiais' repete nome.`);
  const nomesDeMaterial = new Set(materiais.map((item) => item.nome));
  const porParte = new Map(partes.map((parte) => [parte.nome, parte]));
  const aparenciaPartes = valor.partes.map((item, i) => {
    objeto(item, quem, `${campo}.partes[${i}]`);
    chavesExatas(item, ['nome', 'coberturas'], quem, `${campo}.partes[${i}]`);
    const nome = texto(item.nome, quem, `${campo}.partes[${i}].nome`, { semantico: true });
    const parte = porParte.get(nome);
    if (!parte) erro(quem, `'${campo}.partes[${i}]' cita parte inexistente '${nome}'.`);
    if (!Array.isArray(item.coberturas) || item.coberturas.length === 0) erro(quem, `'${campo}.partes[${i}].coberturas' precisa cobrir as faces da parte.`);
    const coberturas = item.coberturas.map((c, j) => cobertura(c, quem, `${campo}.partes[${i}].coberturas[${j}]`));
    const totalFaces = coberturas.reduce((soma, c) => soma + c.faces, 0);
    if (totalFaces !== parte.faces) erro(quem, `'${campo}.partes[${i}].coberturas' não cobre as ${parte.faces} faces da parte.`);
    for (const itemCobertura of coberturas) {
      if (itemCobertura.material !== null && !nomesDeMaterial.has(itemCobertura.material)) {
        erro(quem, `'${campo}.partes[${i}]' usa material não declarado '${itemCobertura.material}'.`);
      }
    }
    return { nome, coberturas: coberturas.sort((a, b) => compararTexto(jsonCanonico(a), jsonCanonico(b))) };
  }).sort((a, b) => compararTexto(a.nome, b.nome));
  if (aparenciaPartes.length !== partes.length || new Set(aparenciaPartes.map((item) => item.nome)).size !== partes.length) {
    erro(quem, `'${campo}.partes' precisa cobrir cada parte semântica exatamente uma vez.`);
  }
  const materiaisUsados = new Set(aparenciaPartes.flatMap((parte) => parte.coberturas.map((item) => item.material).filter(Boolean)));
  if (materiaisUsados.size !== materiais.length || [...materiaisUsados].some((nome) => !nomesDeMaterial.has(nome))) {
    erro(quem, `'${campo}.materiais' precisa conter exatamente os materiais efetivamente usados.`);
  }
  const resultado = { materiais, partes: aparenciaPartes };
  if (temIdentidadeProibida(resultado)) erro(quem, `${campo} contém identidade proibida.`);
  return resultado;
}

function geometriaDaDescricao(valor, partes, quem, campo = 'descrição.geometria') {
  objeto(valor, quem, campo);
  chavesObrigatorias(valor, ['algoritmo', 'partes'], quem, campo);
  if (valor.algoritmo !== 'malha-canonica-v1') erro(quem, `'${campo}.algoritmo' não é suportado.`);
  if (!Array.isArray(valor.partes)) erro(quem, `'${campo}.partes' precisa ser lista.`);
  const porNome = new Set(partes.map((parte) => parte.nome));
  const impressao = valor.partes.map((item, i) => {
    objeto(item, quem, `${campo}.partes[${i}]`);
    chavesObrigatorias(item, ['nome', 'assinatura'], quem, `${campo}.partes[${i}]`);
    const nome = texto(item.nome, quem, `${campo}.partes[${i}].nome`, { semantico: true });
    if (!porNome.has(nome)) erro(quem, `'${campo}.partes[${i}]' cita parte inexistente '${nome}'.`);
    const assinaturaGeometrica = texto(item.assinatura, quem, `${campo}.partes[${i}].assinatura`);
    if (!/^sha256:[a-f0-9]{64}$/.test(assinaturaGeometrica)) {
      erro(quem, `'${campo}.partes[${i}].assinatura' precisa ser SHA-256 hexadecimal.`);
    }
    return { nome, assinatura: assinaturaGeometrica };
  }).sort((a, b) => compararTexto(a.nome, b.nome));
  if (impressao.length !== partes.length || new Set(impressao.map((item) => item.nome)).size !== partes.length) {
    erro(quem, `'${campo}.partes' precisa cobrir cada parte semântica exatamente uma vez.`);
  }
  const resultado = { algoritmo: valor.algoritmo, partes: impressao };
  if (temIdentidadeProibida(resultado)) erro(quem, `${campo} contém identidade proibida.`);
  return resultado;
}

/** Projeta a descrição neutra para o contrato persistível da revisão. */
function projetarModeloDaDescricao(descricao, { incluirGeometria = true } = {}) {
  const quem = 'modeloDaDescricao';
  objeto(descricao, quem, 'descrição');
  for (const campo of ['totais', 'partes', 'relacoes', 'portas', 'aparencia', ...(incluirGeometria ? ['geometria'] : [])]) {
    if (!(campo in descricao)) erro(quem, `descrição não tem '${campo}'. Use descreverPeca().`);
  }
  const totaisEntrada = objeto(descricao.totais, quem, 'descrição.totais');
  if (inteiro(totaisEntrada.facesSemParte, quem, 'descrição.totais.facesSemParte') !== 0
    || inteiro(totaisEntrada.orfaos, quem, 'descrição.totais.orfaos') !== 0) {
    erro(quem, 'a peça tem faces sem identidade ou órfãos; ela não pode gerar revisão assistida.');
  }
  if (!Array.isArray(descricao.partes) || !Array.isArray(descricao.relacoes) || !Array.isArray(descricao.portas)) {
    erro(quem, 'partes, relacoes e portas precisam ser listas.');
  }
  const partes = descricao.partes.map((parte, i) => caixa(parte, quem, `descrição.partes[${i}]`)).sort((a, b) => compararTexto(a.nome, b.nome));
  const nomes = new Set();
  for (const parte of partes) {
    if (nomes.has(parte.nome)) erro(quem, `parte '${parte.nome}' foi declarada duas vezes.`);
    nomes.add(parte.nome);
  }
  const relacoes = descricao.relacoes.map((item, i) => relacao(item, nomes, quem, `descrição.relacoes[${i}]`))
    .sort((a, b) => compararTexto(`${a.a}\u0000${a.b}`, `${b.a}\u0000${b.b}`));
  const pares = new Set();
  for (const item of relacoes) {
    const chave = [item.a, item.b].sort(compararTexto).join('\u0000');
    if (pares.has(chave)) erro(quem, `a relação entre '${item.a}' e '${item.b}' aparece mais de uma vez.`);
    pares.add(chave);
  }
  const portas = descricao.portas.map((porta, i) => portaDaDescricao(porta, quem, `descrição.portas[${i}]`))
    .sort((a, b) => compararTexto(a.id, b.id));
  const idsPorta = new Set();
  for (const porta of portas) {
    if (idsPorta.has(porta.id)) erro(quem, `porta '${porta.id}' foi declarada duas vezes.`);
    idsPorta.add(porta.id);
  }
  const totais = {
    partes: inteiro(totaisEntrada.partes, quem, 'descrição.totais.partes'),
    faces: inteiro(totaisEntrada.faces, quem, 'descrição.totais.faces'),
    vertices: inteiro(totaisEntrada.vertices, quem, 'descrição.totais.vertices'),
    portas: inteiro(totaisEntrada.portas, quem, 'descrição.totais.portas'),
  };
  if (totais.partes !== partes.length || totais.portas !== portas.length) {
    erro(quem, 'contagens de partes ou portas divergem da descrição detalhada.');
  }
  const aparencia = aparenciaDaDescricao(descricao.aparencia, partes, quem);
  const intencao = normalizarIntencaoPeca(descricao.intencao, { quem });
  const modelo = { totais, partes, relacoes, portas, aparencia };
  /* Nulo/ausente não entra no modelo: revisões antigas conservam exatamente a
     assinatura que já tinham. Uma intenção declarada, porém, é parte da
     autoria observada e assina junto com a geometria/aparência. */
  if (intencao !== null) modelo.intencao = intencao;
  return incluirGeometria ? { ...modelo, geometria: geometriaDaDescricao(descricao.geometria, partes, quem) } : modelo;
}

export function modeloDaDescricao(descricao) {
  return projetarModeloDaDescricao(descricao);
}

/** Identidade determinística do estado modelado, útil também quando uma
 * tentativa visual é recusada antes de existir uma revisão publicável. */
export function assinaturaModeloDaDescricao(descricao) {
  return assinatura(modeloDaDescricao(descricao));
}

export function rotaCanonica(peca, vista) {
  texto(peca, 'rotaCanonica', 'peca', { semantico: true });
  if (!VISTAS_CANONICAS.includes(vista)) erro('rotaCanonica', `vista '${vista}' não é canônica.`);
  const params = new URLSearchParams({ peca, projecao: 'ortografica' });
  if (vista !== 'isometrica') params.set('vista', vista);
  return `bancada.html?${params.toString()}`;
}

function enquadramento(valor, quem, campo) {
  objeto(valor, quem, campo);
  chavesExatas(valor, ['valida', 'area', 'largura', 'altura', 'cortado'], quem, campo);
  if (typeof valor.valida !== 'boolean' || typeof valor.cortado !== 'boolean') erro(quem, `'${campo}' precisa declarar valida e cortado booleanos.`);
  const resultado = {
    valida: valor.valida,
    area: numero(valor.area, quem, `${campo}.area`),
    largura: numero(valor.largura, quem, `${campo}.largura`),
    altura: numero(valor.altura, quem, `${campo}.altura`),
    cortado: valor.cortado,
  };
  if (resultado.area < 0 || resultado.area > 1 || resultado.largura < 0 || resultado.largura > 1 || resultado.altura < 0 || resultado.altura > 1) {
    erro(quem, `'${campo}' tem ocupação fora do intervalo 0..1.`);
  }
  if (!resultado.valida || resultado.cortado) erro(quem, `'${campo}' não passou o gate de enquadramento da bancada.`);
  return resultado;
}

function vistasCanonicas(peca, vistas, quem) {
  if (!Array.isArray(vistas) || vistas.length !== VISTAS_CANONICAS.length) {
    erro(quem, `precisa receber exatamente as ${VISTAS_CANONICAS.length} vistas canônicas.`);
  }
  const porNome = new Map();
  for (const [i, vista] of vistas.entries()) {
    objeto(vista, quem, `vistas[${i}]`);
    chavesExatas(vista, ['nome', 'rota', 'enquadramento'], quem, `vistas[${i}]`);
    const nome = texto(vista.nome, quem, `vistas[${i}].nome`, { semantico: true });
    if (!VISTAS_CANONICAS.includes(nome) || porNome.has(nome)) erro(quem, `vista '${nome}' é desconhecida ou repetida.`);
    const rota = rotaCanonica(peca, nome);
    if (vista.rota !== undefined && vista.rota !== rota) {
      erro(quem, `'vistas[${i}].rota' não é a rota canônica esperada; host e estado implícito não entram na revisão.`);
    }
    porNome.set(nome, { nome, rota, enquadramento: enquadramento(vista.enquadramento, quem, `vistas[${i}].enquadramento`) });
  }
  return VISTAS_CANONICAS.map((nome) => porNome.get(nome));
}

/** Constrói uma revisão persistível. Não lê arquivo, navegador nem relógio. */
export function construirRevisao({ peca, descricao, vistas }) {
  const quem = 'construirRevisao';
  const nomePeca = texto(peca, quem, 'peca', { semantico: true });
  const modelo = modeloDaDescricao(descricao);
  return {
    formato: FORMATO_REVISAO,
    versao: VERSAO,
    peca: nomePeca,
    assinaturaModelo: assinatura(modelo),
    modelo,
    vistas: vistasCanonicas(nomePeca, vistas, quem),
  };
}

function modeloPersistido(valor, quem, versao) {
  objeto(valor, quem, 'modelo');
  const camposModelo = versao === VERSAO_LEGADA
    ? ['totais', 'partes', 'relacoes', 'portas']
    : versao === VERSAO
      ? ['totais', 'partes', 'relacoes', 'portas', 'aparencia', 'geometria', 'intencao']
      : ['totais', 'partes', 'relacoes', 'portas', 'aparencia'];
  chavesExatas(valor, camposModelo, quem, 'modelo');
  const totais = objeto(valor.totais, quem, 'modelo.totais');
  chavesExatas(totais, ['partes', 'faces', 'vertices', 'portas'], quem, 'modelo.totais');
  const descricao = {
    totais: { ...totais, facesSemParte: 0, orfaos: 0 },
    partes: valor.partes,
    relacoes: valor.relacoes,
    portas: (valor.portas ?? []).map((porta) => ({ ...porta })),
  };
  if (versao <= VERSAO_APARENCIA) {
    /* v1 não assinava aparência; v2 ainda usava a porta ambígua nome/id.
       Ambas permanecem válidas como evidência histórica, sem reescrever a
       forma que sua assinatura original cobria. */
    if (!Array.isArray(valor.partes) || !Array.isArray(valor.relacoes) || !Array.isArray(valor.portas)) {
      erro(quem, 'modelo legado tem partes, relacoes ou portas fora de lista.');
    }
    const partes = valor.partes.map((parte, i) => caixa(parte, quem, `modelo.partes[${i}]`)).sort((a, b) => compararTexto(a.nome, b.nome));
    const nomes = new Set();
    for (const parte of partes) {
      if (nomes.has(parte.nome)) erro(quem, `parte '${parte.nome}' foi declarada duas vezes.`);
      nomes.add(parte.nome);
    }
    const relacoes = valor.relacoes.map((item, i) => relacao(item, nomes, quem, `modelo.relacoes[${i}]`))
      .sort((a, b) => compararTexto(`${a.a}\u0000${a.b}`, `${b.a}\u0000${b.b}`));
    const pares = new Set();
    for (const item of relacoes) {
      const chave = `${item.a}\u0000${item.b}`;
      if (pares.has(chave)) erro(quem, `a relação entre '${item.a}' e '${item.b}' aparece mais de uma vez.`);
      pares.add(chave);
    }
    const portas = descricao.portas.map((porta) => portaLegadaDaDescricao(porta, quem, 'modelo.portas[]')).sort((a, b) => compararTexto(a.nome, b.nome));
    const nomesPorta = new Set(portas.map((porta) => porta.nome));
    if (nomesPorta.size !== portas.length) erro(quem, 'modelo legado repete porta.');
    const totaisLegados = {
      partes: inteiro(totais.partes, quem, 'modelo.totais.partes'),
      faces: inteiro(totais.faces, quem, 'modelo.totais.faces'),
      vertices: inteiro(totais.vertices, quem, 'modelo.totais.vertices'),
      portas: inteiro(totais.portas, quem, 'modelo.totais.portas'),
    };
    if (totaisLegados.partes !== partes.length || totaisLegados.portas !== portas.length) {
      erro(quem, 'contagens de partes ou portas divergem da descrição detalhada.');
    }
    if (versao === VERSAO_LEGADA) return { totais: totaisLegados, partes, relacoes, portas };
    descricao.aparencia = valor.aparencia;
    return {
      totais: totaisLegados, partes, relacoes, portas,
      aparencia: aparenciaDaDescricao(descricao.aparencia, partes, quem),
    };
  }
  descricao.aparencia = valor.aparencia;
  descricao.intencao = valor.intencao ?? null;
  /* A entrada persistida não aceita `passo`; ela é reidratada só para reutilizar
     a projeção da descrição e a validação detalhada. `interface` é a exceção:
     trata-se do contrato público já resolvido e deve sobreviver ao ciclo. */
  for (const porta of descricao.portas) {
    chavesExatas(porta, ['id', 'rotulo', 'op', 'origemId', 'recorte', 'origem', 'interface'], quem, 'modelo.portas[]');
  }
  if (versao === VERSAO_PORTAS) return projetarModeloDaDescricao(descricao, { incluirGeometria: false });
  descricao.geometria = valor.geometria;
  return modeloDaDescricao(descricao);
}

/** Valida e canonicaliza uma revisão que veio de JSON. */
export function validarRevisao(revisao) {
  const quem = 'validarRevisao';
  objeto(revisao, quem, 'revisão');
  chavesExatas(revisao, ['formato', 'versao', 'peca', 'assinaturaModelo', 'modelo', 'vistas'], quem, 'revisão');
  if (revisao.formato !== FORMATO_REVISAO || ![VERSAO_LEGADA, VERSAO_APARENCIA, VERSAO_PORTAS, VERSAO].includes(revisao.versao)) erro(quem, 'formato ou versão não suportados.');
  const peca = texto(revisao.peca, quem, 'peca', { semantico: true });
  const modelo = modeloPersistido(revisao.modelo, quem, revisao.versao);
  const assinaturaModelo = assinatura(modelo);
  if (revisao.assinaturaModelo !== assinaturaModelo) erro(quem, 'assinaturaModelo não corresponde ao modelo canônico.');
  const vistas = vistasCanonicas(peca, revisao.vistas, quem);
  return { formato: FORMATO_REVISAO, versao: revisao.versao, peca, assinaturaModelo, modelo, vistas };
}

function textoObjetivo(valor, quem, campo) {
  const resultado = texto(valor, quem, campo);
  if (resultado.length < 12 || /deixar mais realista/i.test(resultado)) {
    erro(quem, `'${campo}' não é uma observação verificável.`);
  }
  return resultado;
}

function hashVisual(valor, quem, campo) {
  if (valor === null) return null;
  texto(valor, quem, campo);
  if (!HASH_SHA256.test(valor)) erro(quem, `'${campo}' precisa ser sha256 em hexadecimal minúsculo.`);
  return valor;
}

function vistasOficiaisCritica(valor, quem) {
  if (!Array.isArray(valor) || valor.length === 0) erro(quem, 'vistasOficiais precisa ser uma lista não vazia.');
  const vistas = valor.map((vista, i) => texto(vista, quem, `vistasOficiais[${i}]`, { semantico: true }));
  if (new Set(vistas).size !== vistas.length) erro(quem, 'vistasOficiais não pode repetir nomes.');
  return new Set(vistas);
}

function alvoVisual(valor, quem, campo) {
  objeto(valor, quem, campo);
  chavesObrigatorias(valor, ['tipo', 'id'], quem, campo);
  return {
    tipo: texto(valor.tipo, quem, `${campo}.tipo`, { semantico: true }),
    id: texto(valor.id, quem, `${campo}.id`, { semantico: true }),
  };
}

function evidenciaVisual(valor, quem, campo) {
  if (valor === undefined || valor === null) return null;
  objeto(valor, quem, campo);
  chavesExatas(valor, ['tipo', 'hash'], quem, campo);
  if (!Object.hasOwn(valor, 'tipo')) erro(quem, `'${campo}' precisa declarar: tipo.`);
  const tipo = texto(valor.tipo, quem, `${campo}.tipo`, { semantico: true });
  if (!['imagem', 'render', 'referencia', 'comparacao'].includes(tipo)) {
    erro(quem, `'${campo}.tipo' precisa ser imagem, render, referencia ou comparacao.`);
  }
  if (Object.hasOwn(valor, 'hash') && valor.hash === null) erro(quem, `'${campo}.hash' não pode ser nulo; omita o hash quando a evidência não o tiver.`);
  return { tipo, ...(valor.hash === undefined ? {} : { hash: hashVisual(valor.hash, quem, `${campo}.hash`) }) };
}

function vinculoVisual(valor, quem, campo) {
  objeto(valor, quem, campo);
  chavesObrigatorias(valor, ['antes', 'depois'], quem, campo);
  const antes = hashVisual(valor.antes, quem, `${campo}.antes`);
  const depois = hashVisual(valor.depois, quem, `${campo}.depois`);
  if (antes === null && depois === null) erro(quem, `'${campo}' precisa vincular antes ou depois a uma assinatura.`);
  return { antes, depois };
}

/**
 * Valida um achado visual sem abrir navegador, ler arquivo ou conhecer o
 * domínio da peça. O resultado é canônico: campos opcionais ausentes viram
 * ausência estável (e a lista de achados é ordenada por alvo/vista/texto).
 */
export function validarAchadoVisual(achado, { vistasOficiais = VISTAS_OFICIAIS_CRITICA } = {}) {
  const quem = 'validarAchadoVisual';
  const oficiais = vistasOficiaisCritica(vistasOficiais, quem);
  objeto(achado, quem, 'achado');
  chavesExatas(achado, ['alvo', 'vista', 'severidade', 'observacao', 'evidencia', 'decisao', 'estado', 'vinculo'], quem, 'achado');
  for (const campo of ['alvo', 'vista', 'severidade', 'observacao', 'decisao', 'estado', 'vinculo']) {
    if (!Object.hasOwn(achado, campo)) erro(quem, `'achado' precisa declarar: ${campo}.`);
  }
  const alvo = alvoVisual(achado.alvo, quem, 'achado.alvo');
  const vista = texto(achado.vista, quem, 'achado.vista', { semantico: true });
  if (!oficiais.has(vista)) erro(quem, `vista oficial desconhecida '${vista}'.`);
  if (!SEVERIDADES_VISUAIS.includes(achado.severidade)) erro(quem, "'achado.severidade' é inválida.");
  if (!DECISOES_VISUAIS.includes(achado.decisao)) erro(quem, "'achado.decisao' é inválida.");
  if (!ESTADOS_VISUAIS.includes(achado.estado)) erro(quem, "'achado.estado' é inválido.");
  return {
    alvo,
    vista,
    severidade: achado.severidade,
    observacao: textoObjetivo(achado.observacao, quem, 'achado.observacao'),
    evidencia: evidenciaVisual(achado.evidencia, quem, 'achado.evidencia'),
    decisao: achado.decisao,
    estado: achado.estado,
    vinculo: vinculoVisual(achado.vinculo, quem, 'achado.vinculo'),
  };
}

/** Valida/canonicaliza o documento neutro de achados visuais reexecutáveis. */
export function validarCriticaVisual(critica, { vistasOficiais = VISTAS_OFICIAIS_CRITICA } = {}) {
  const quem = 'validarCriticaVisual';
  objeto(critica, quem, 'crítica visual');
  chavesObrigatorias(critica, ['formato', 'versao', 'achados'], quem, 'crítica visual');
  chavesExatas(critica, ['formato', 'versao', 'achados'], quem, 'crítica visual');
  if (critica.formato !== FORMATO_ACHADOS_VISUAIS || critica.versao !== VERSAO_ACHADOS_VISUAIS) {
    erro(quem, 'formato ou versão não suportados.');
  }
  if (!Array.isArray(critica.achados)) erro(quem, "'achados' precisa ser lista.");
  const itens = critica.achados.map((achado) => validarAchadoVisual(achado, { vistasOficiais }));
  const identidades = new Set();
  for (const achado of itens) {
    const identidade = `${achado.alvo.tipo}\u0000${achado.alvo.id}\u0000${achado.vista}\u0000${achado.observacao}`;
    if (identidades.has(identidade)) erro(quem, 'achados repetem o mesmo alvo, vista e observação.');
    identidades.add(identidade);
  }
  itens.sort((a, b) => {
    const chaveA = `${a.alvo.tipo}\u0000${a.alvo.id}\u0000${a.vista}\u0000${a.observacao}`;
    const chaveB = `${b.alvo.tipo}\u0000${b.alvo.id}\u0000${b.vista}\u0000${b.observacao}`;
    return compararTexto(chaveA, chaveB);
  });
  return { formato: FORMATO_ACHADOS_VISUAIS, versao: VERSAO_ACHADOS_VISUAIS, achados: itens };
}

/**
 * Valida uma crítica contra a revisão que ela leu. `checklist` é a lista dos
 * ids semânticos do briefing; o núcleo não precisa conhecer o pacote inteiro.
 */
export function validarCritica(critica, revisao, checklist) {
  const quem = 'validarCritica';
  const base = validarRevisao(revisao);
  if (!Array.isArray(checklist)) erro(quem, 'checklist precisa ser lista de ids semânticos.');
  const itensChecklist = new Set(checklist.map((id, i) => texto(id, quem, `checklist[${i}]`, { semantico: true })));
  if (itensChecklist.size !== checklist.length) erro(quem, 'checklist tem id repetido.');
  objeto(critica, quem, 'crítica');
  chavesObrigatorias(critica, ['formato', 'versao', 'peca', 'assinaturaModelo', 'itens', 'estadosChecklist', 'obsoleta'], quem, 'crítica');
  if (critica.formato !== FORMATO_CRITICA || critica.versao !== base.versao) erro(quem, 'formato ou versão não suportados.');
  if (critica.peca !== base.peca) erro(quem, 'a crítica aponta para outra peça.');
  if (critica.assinaturaModelo !== base.assinaturaModelo) erro(quem, 'a crítica não pertence à assinatura desta revisão.');
  if (critica.obsoleta !== false) erro(quem, 'crítica atual precisa declarar obsoleta: false.');
  if (!Array.isArray(critica.itens) || critica.itens.length > 5) erro(quem, 'a crítica precisa ter no máximo cinco itens.');
  const partes = new Set(base.modelo.partes.map((parte) => parte.nome));
  const vistas = new Set(base.vistas.map((vista) => vista.nome));
  const vistos = new Set();
  const itens = critica.itens.map((item, i) => {
    objeto(item, quem, `itens[${i}]`);
    chavesObrigatorias(item, ['checklist', 'parte', 'regiao', 'vista', 'categoria', 'evidencia', 'aceite', 'viabilidade'], quem, `itens[${i}]`);
    const chave = texto(item.checklist, quem, `itens[${i}].checklist`, { semantico: true });
    if (!itensChecklist.has(chave)) erro(quem, `itens[${i}] cita checklist inexistente '${chave}'.`);
    if (vistos.has(chave)) erro(quem, `checklist '${chave}' foi criticado mais de uma vez.`);
    vistos.add(chave);
    const parte = item.parte === null || item.parte === undefined ? null : texto(item.parte, quem, `itens[${i}].parte`, { semantico: true });
    const regiao = item.regiao === null || item.regiao === undefined ? null : texto(item.regiao, quem, `itens[${i}].regiao`, { semantico: true });
    if (!parte && !regiao) erro(quem, `itens[${i}] precisa apontar parte ou região.`);
    if (parte && !partes.has(parte)) erro(quem, `itens[${i}] cita parte inexistente '${parte}'.`);
    const vista = texto(item.vista, quem, `itens[${i}].vista`, { semantico: true });
    if (!vistas.has(vista)) erro(quem, `itens[${i}] cita vista inexistente '${vista}'.`);
    if (!CATEGORIAS_CRITICA.includes(item.categoria)) erro(quem, `itens[${i}].categoria é inválida.`);
    if (!VIABILIDADES_CRITICA.includes(item.viabilidade)) erro(quem, `itens[${i}].viabilidade é inválida.`);
    return {
      checklist: chave, parte, regiao, vista, categoria: item.categoria,
      evidencia: textoObjetivo(item.evidencia, quem, `itens[${i}].evidencia`),
      aceite: textoObjetivo(item.aceite, quem, `itens[${i}].aceite`),
      viabilidade: item.viabilidade,
    };
  });
  if (!Array.isArray(critica.estadosChecklist) || critica.estadosChecklist.length !== checklist.length) {
    erro(quem, 'estadosChecklist precisa cobrir exatamente todos os itens do checklist.');
  }
  const estadosVistos = new Set();
  const estadosChecklist = critica.estadosChecklist.map((item, i) => {
    objeto(item, quem, `estadosChecklist[${i}]`);
    chavesObrigatorias(item, ['checklist', 'estado'], quem, `estadosChecklist[${i}]`);
    const chave = texto(item.checklist, quem, `estadosChecklist[${i}].checklist`, { semantico: true });
    if (!itensChecklist.has(chave)) erro(quem, `estadosChecklist[${i}] cita checklist inexistente '${chave}'.`);
    if (estadosVistos.has(chave)) erro(quem, `estadosChecklist repete checklist '${chave}'.`);
    estadosVistos.add(chave);
    if (!ESTADOS_CRITICA.includes(item.estado)) erro(quem, `estadosChecklist[${i}].estado é inválido.`);
    return { checklist: chave, estado: item.estado };
  });
  for (const chave of itensChecklist) {
    if (!estadosVistos.has(chave)) erro(quem, `estadosChecklist não cobre checklist '${chave}'.`);
  }
  if (estadosChecklist.some((item, i) => item.checklist !== checklist[i])) {
    erro(quem, 'estadosChecklist precisa seguir a ordem do checklist do briefing.');
  }
  const divergentes = new Set(estadosChecklist.filter((item) => item.estado === 'divergente').map((item) => item.checklist));
  if (divergentes.size !== vistos.size || [...divergentes].some((chave) => !vistos.has(chave))) {
    erro(quem, 'cada estado divergente precisa ter exatamente um item de crítica, e nenhum outro item pode ser crítico.');
  }
  return {
    formato: FORMATO_CRITICA,
    versao: base.versao,
    peca: base.peca,
    assinaturaModelo: base.assinaturaModelo,
    itens,
    estadosChecklist,
    obsoleta: false,
  };
}

/** Não muta a crítica anterior; não inventa data de obsolescência. */
export function marcarCriticaObsoleta(critica, assinaturaAtual) {
  objeto(critica, 'marcarCriticaObsoleta', 'crítica');
  texto(assinaturaAtual, 'marcarCriticaObsoleta', 'assinaturaAtual');
  return { ...critica, obsoleta: critica.assinaturaModelo !== assinaturaAtual };
}

function porNome(lista, chave) {
  return new Map(lista.map((item) => [chave(item), item]));
}

function mudarMapas(anterior, atual, chave) {
  const a = porNome(anterior, chave);
  const b = porNome(atual, chave);
  const adicionadas = [...b.keys()].filter((k) => !a.has(k)).sort(compararTexto);
  const removidas = [...a.keys()].filter((k) => !b.has(k)).sort(compararTexto);
  const alteradas = [...a.keys()].filter((k) => b.has(k) && jsonCanonico(a.get(k)) !== jsonCanonico(b.get(k)))
    .sort(compararTexto)
    .map((k) => ({ chave: k, anterior: a.get(k), atual: b.get(k) }));
  return { adicionadas, removidas, alteradas };
}

/** Diff estrutural: nenhuma inferência por pixels nem hash de PNG. */
export function compararRevisoes(revisaoAnterior, revisaoAtual, criticaAnterior = null) {
  const anterior = validarRevisao(revisaoAnterior);
  const atual = validarRevisao(revisaoAtual);
  if (anterior.peca !== atual.peca) throw new Error('compararRevisoes: só compara revisões da mesma peça.');
  const partes = mudarMapas(anterior.modelo.partes, atual.modelo.partes, (item) => item.nome);
  const relacoes = mudarMapas(anterior.modelo.relacoes, atual.modelo.relacoes, (item) => [item.a, item.b].sort(compararTexto).join('\u0000'));
  const portas = mudarMapas(anterior.modelo.portas, atual.modelo.portas, (item) => item.id ?? item.nome);
  const aparencia = {
    materiais: mudarMapas(anterior.modelo.aparencia?.materiais ?? [], atual.modelo.aparencia?.materiais ?? [], (item) => item.nome),
    partes: mudarMapas(anterior.modelo.aparencia?.partes ?? [], atual.modelo.aparencia?.partes ?? [], (item) => item.nome),
  };
  const intencao = compararIntencoes(anterior.modelo.intencao ?? null, atual.modelo.intencao ?? null);
  const geometriaPartes = mudarMapas(
    anterior.modelo.geometria?.partes ?? [], atual.modelo.geometria?.partes ?? [], (item) => item.nome,
  );
  const geometria = {
    algoritmo: {
      anterior: anterior.modelo.geometria?.algoritmo ?? null,
      atual: atual.modelo.geometria?.algoritmo ?? null,
    },
    partes: geometriaPartes,
    mudou: JSON.stringify(anterior.modelo.geometria ?? null) !== JSON.stringify(atual.modelo.geometria ?? null),
  };
  const contagens = Object.keys(anterior.modelo.totais).sort(compararTexto)
    .filter((campo) => anterior.modelo.totais[campo] !== atual.modelo.totais[campo])
    .map((campo) => ({ campo, anterior: anterior.modelo.totais[campo], atual: atual.modelo.totais[campo] }));
  const modeloMudou = anterior.assinaturaModelo !== atual.assinaturaModelo;
  return {
    formato: 'mecanifica.comparacao-revisao',
    versao: VERSAO,
    peca: anterior.peca,
    anterior: anterior.assinaturaModelo,
    atual: atual.assinaturaModelo,
    modeloMudou,
    partes,
    /* A caixa é a própria parte; expô-la separada deixa explícito o que mudou. */
    caixas: {
      adicionadas: partes.adicionadas.map((nome) => atual.modelo.partes.find((parte) => parte.nome === nome)),
      removidas: partes.removidas.map((nome) => anterior.modelo.partes.find((parte) => parte.nome === nome)),
      alteradas: partes.alteradas.filter(({ anterior: a, atual: b }) => jsonCanonico(a.min) !== jsonCanonico(b.min) || jsonCanonico(a.max) !== jsonCanonico(b.max) || jsonCanonico(a.centro) !== jsonCanonico(b.centro) || jsonCanonico(a.dimensoes) !== jsonCanonico(b.dimensoes)),
    },
    relacoes,
    portas,
    aparencia,
    intencao,
    geometria,
    contagens,
    criticaAnterior: criticaAnterior === null ? null : marcarCriticaObsoleta(criticaAnterior, atual.assinaturaModelo),
  };
}
