/* uso-operacoes.js — contratos Agent-First executáveis das operações nativas.
   A tabela descreve como chamar a capacidade; o executor continua decidindo a
   geometria. Os exemplos alimentam também o corpus diferencial R00. */

export const FORMATO_USO_OPERACAO = 'mecanifica.uso-operacao@1';
export const FORMATO_EXEMPLO_OPERACAO = 'mecanifica.exemplo-operacao@1';

const tipos = Object.freeze({
  escalar: { anyOf: [{ type: 'number' }, { type: 'string' }, { type: 'array' }], description: 'Número, nome de PARAM/TOPO ou expressão numérica declarativa.' },
  escalarOuFalso: { anyOf: [{ type: 'number' }, { type: 'string' }, { type: 'array' }, { const: false }], description: 'Número, nome de PARAM/TOPO, expressão numérica declarativa ou false para desligar.' },
  inteiro: { anyOf: [{ type: 'integer' }, { type: 'string' }, { type: 'array' }], description: 'Inteiro ou expressão resolvida para inteiro.' },
  vetor3: { anyOf: [{ type: 'string' }, { type: 'array', minItems: 3, maxItems: 3 }], description: 'Ponto/vetor [x,y,z] ou nome de ponto em PARAMS/TOPO.' },
  texto: { type: 'string', minLength: 1 },
  textoOuLista: { anyOf: [{ type: 'string', minLength: 1 }, { type: 'array', items: { type: 'string', minLength: 1 } }] },
  booleano: { type: 'boolean' },
  eixo: { enum: ['x', 'y', 'z'] },
  eixoOuVetor3: { anyOf: [{ enum: ['x', 'y', 'z'] }, { type: 'array', minItems: 3, maxItems: 3 }], description: "'x', 'y', 'z' ou um vetor [x,y,z] não nulo." },
  cor: { anyOf: [{ type: 'string' }, { type: 'null' }] },
  origemId: { type: 'integer', minimum: 0, description: 'Identidade semântica escolhida pelo autor; não é índice de passo.' },
  idLegado: { type: 'integer', minimum: 0, description: 'Base posicional legada. Prefira origemId para identidade persistida.' },
  origem: { type: 'object', description: 'Origem estrutural semântica publicada por uma operação anterior.' },
  selecao: { type: 'object', description: 'Seleção semântica por tudo, origem, alias, grupo, região ou ids legados aceitos; onde filtra por propriedade geométrica (normal, radial, setor, extremo, tipo) ou escolhe o pedaço conexo que um raio toca (conexo).' },
  listaInteiros: { type: 'array', items: { type: 'integer' } },
  listaTextos: { type: 'array', items: { type: 'string', minLength: 1 } },
  lista: { type: 'array' },
  forma2d: { anyOf: [{ type: 'array' }, { type: 'object' }], description: 'Lista de pontos [u,v] ou forma pronta ({retangulo} ou {circulo}).' },
  objeto: { type: 'object' },
  booleanoOuObjeto: { anyOf: [{ type: 'boolean' }, { type: 'object' }] },
});

function schemaDosArgumentos(nome, campos, obrigatorios) {
  if (!campos || typeof campos !== 'object' || Array.isArray(campos)) throw new TypeError(`uso de '${nome}' exige mapa de campos`);
  for (const [campo, definicao] of Object.entries(campos)) {
    if (!campo || !Array.isArray(definicao) || !tipos[definicao[0]]) throw new TypeError(`uso de '${nome}' tem tipo desconhecido no campo '${campo}'`);
  }
  for (const campo of obrigatorios) if (!Object.hasOwn(campos, campo)) throw new TypeError(`uso de '${nome}' exige campo obrigatório declarado '${campo}'`);
  return {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    $id: `mecanifica.argumentos.${nome}@1`,
    type: 'object',
    additionalProperties: false,
    required: [...obrigatorios],
    properties: Object.fromEntries(Object.entries(campos).map(([campo, [tipo, descricao]]) => [
      campo,
      { ...tipos[tipo], ...(descricao ? { description: descricao } : {}) },
    ])),
  };
}

function congelar(valor) {
  if (valor && typeof valor === 'object' && !Object.isFrozen(valor)) {
    Object.values(valor).forEach(congelar);
    Object.freeze(valor);
  }
  return valor;
}

export function criarContratoUsoOperacao(nome, {
  intencao,
  campos,
  obrigatorios = [],
  passos,
  parametros = {},
  topologia = {},
  materiais = {},
  esqueleto = null,
  aliases = [],
  precondicoes = [],
  limites = [],
  diagnosticos = [],
} = {}) {
  if (typeof nome !== 'string' || !nome || typeof intencao !== 'string' || !intencao) {
    throw new TypeError('uso de operação exige nome e intenção');
  }
  if (!campos || !Array.isArray(passos) || !passos.some(([operacao]) => operacao === nome)) {
    throw new TypeError(`uso de '${nome}' exige campos e exemplo que execute a operação`);
  }
  return congelar({
    formato: FORMATO_USO_OPERACAO,
    intencao,
    schemaArgumentos: schemaDosArgumentos(nome, campos, obrigatorios),
    exemplo: {
      formato: FORMATO_EXEMPLO_OPERACAO,
      PASSOS: passos,
      PARAMS: parametros,
      TOPO: topologia,
      MATERIAIS: materiais,
      ESQUELETO: esqueleto,
      ALIASES: aliases,
    },
    precondicoes: [...precondicoes],
    limites: [...limites],
    diagnosticos: diagnosticos.map(({ quando, acao }) => ({ quando, acao })),
  });
}

/* Confere os argumentos de um passo contra os essenciais do contrato. Devolve a lista de recusas `{ campo, motivo }`, cada uma
   com o passo, o valor e o limite; `resolver` resolve o número do jeito do núcleo (nome de PARAMS, expressão) e pode lançar. */
export function recusasDeEssenciais(nome, args, contrato, resolver, passo = null) {
  const onde = passo === null ? `'${nome}'` : `passo ${passo} ('${nome}')`;
  const presente = (campo) => args[campo] !== undefined && args[campo] !== null;
  const recusas = [];
  for (const entrada of contrato?.essenciais ?? []) {
    if (entrada.some(presente)) continue;
    const campo = entrada[0];
    const quais = entrada.length > 1 ? `um destes: ${entrada.map((c) => `'${c}'`).join(', ')}` : `'${campo}'`;
    recusas.push({ campo, motivo: `${onde}: falta o argumento essencial ${quais}; sem ele a forma não existe, e a operação não assume um padrão` });
  }
  for (const campo of contrato?.positivos ?? []) {
    if (!presente(campo)) continue;
    let valor;
    try { valor = resolver(args[campo]); } catch { continue; } /* o resolvedor recusa com a própria mensagem, adiante */
    if (!(valor > 0)) recusas.push({ campo, motivo: `${onde}: '${campo}' vale ${JSON.stringify(args[campo])}${typeof args[campo] === 'number' ? '' : ` (= ${valor})`}, e precisa ser maior que 0` });
  }
  for (const campo of contrato?.diferentesDeZero ?? []) {
    if (!presente(campo)) continue;
    let valor;
    try { valor = resolver(args[campo]); } catch { continue; }
    if (valor === 0) recusas.push({ campo, motivo: `${onde}: '${campo}' vale ${JSON.stringify(args[campo])}${typeof args[campo] === 'number' ? '' : ` (= ${valor})`}, e precisa ser diferente de 0 (negativo vale, e espelha a forma no eixo)` });
  }
  for (const [campo, minimo] of Object.entries(contrato?.minimos ?? {})) {
    if (!presente(campo)) continue;
    let valor;
    try { valor = resolver(args[campo]); } catch { continue; }
    if (!(valor >= minimo)) recusas.push({ campo, motivo: `${onde}: '${campo}' vale ${JSON.stringify(args[campo])}${typeof args[campo] === 'number' ? '' : ` (= ${valor})`}, abaixo do mínimo de '${nome}', que é ${minimo}` });
  }
  return recusas;
}

const idLegado = ['id', 'idLegado', 'Base de IDs do passo para compatibilidade; prefira origemId.'];
const origemId = ['origemId', 'origemId', 'Identidade estrutural publicada pela operação.'];
const em = ['em', 'vetor3', 'Translação aplicada somente ao que este gerador criou.'];
const eixoCriacao = ['eixo', 'eixo', 'Direção do eixo de revolução; o padrão é y.'];
const selecao = ['sel', 'selecao', 'Seleção semântica; quando ausente, siga o contrato específico da operação.'];
const faces = ['faces', 'listaInteiros', 'Compatibilidade posicional legada; não misture com sel.'];
const cuboBase = (extra = []) => [['cubo', { origemId: 1, larg: 1, alt: 1, prof: 1 }], ...extra];
const origemTopo = { op: 'cubo', id: 1, face: 'topo' };

const definicoes = {
  cubo: {
    intencao: 'Criar uma caixa retangular apoiada em y=0.',
    campos: { [idLegado[0]]: idLegado.slice(1), [origemId[0]]: origemId.slice(1), lado: ['escalar', 'Atalho para largura, altura e profundidade.'], larg: ['escalar', 'Largura em x.'], alt: ['escalar', 'Altura em y.'], prof: ['escalar', 'Profundidade em z. Negativa espelha o cubo em z (as faces ficam para dentro); zero é recusado.'], [em[0]]: em.slice(1) },
    passos: [['cubo', { lado: 1 }]], limites: ['Produz seis faces nominais; dimensões não devem ser degeneradas.'],
  },
  cilindro: {
    intencao: 'Criar cilindro fechado com laterais e duas tampas endereçáveis.',
    campos: { [idLegado[0]]: idLegado.slice(1), [origemId[0]]: origemId.slice(1), raio: ['escalar', 'Raio positivo.'], altura: ['escalar', 'Comprimento no eixo.'], lados: ['inteiro', 'Resolução circular, mínimo 3.'], [em[0]]: em.slice(1), [eixoCriacao[0]]: eixoCriacao.slice(1) },
    passos: [['cilindro', { raio: 0.5, altura: 1, lados: 8 }]],
    limites: [
      'lados muda a topologia e precisa caber no bloco de IDs.',
      "{op:'cilindro', id} sem eixo seleciona SÓ AS LATERAIS. As tampas pedem citação própria (tampa:'fundo', tampa:'topo'); sem elas as duas faces ficam sem parte, cinzentas e mudas. `npm run ativar:bancada` conta as faces órfãs e diz esta causa.",
    ],
  },
  esfera: {
    intencao: 'Criar esfera UV apoiada no chão.',
    campos: { [idLegado[0]]: idLegado.slice(1), [origemId[0]]: origemId.slice(1), raio: ['escalar', 'Raio positivo.'], aneis: ['inteiro', 'Divisões polares, mínimo 2.'], lados: ['inteiro', 'Divisões azimutais, mínimo 3.'], [em[0]]: em.slice(1) },
    passos: [['esfera', { raio: 0.5, aneis: 4, lados: 6 }]],
  },
  cone: {
    intencao: 'Criar cone fechado com base circular.',
    campos: { [idLegado[0]]: idLegado.slice(1), [origemId[0]]: origemId.slice(1), raio: ['escalar', 'Raio da base.'], altura: ['escalar', 'Comprimento no eixo.'], lados: ['inteiro', 'Resolução circular.'], [em[0]]: em.slice(1), [eixoCriacao[0]]: eixoCriacao.slice(1) },
    passos: [['cone', { raio: 0.5, altura: 1, lados: 8 }]],
  },
  plano: {
    intencao: 'Criar grade plana no plano xz.',
    campos: { [idLegado[0]]: idLegado.slice(1), [origemId[0]]: origemId.slice(1), largura: ['escalar', 'Extensão em x.'], profundidade: ['escalar', 'Extensão em z.'], seg: ['inteiro', 'Divisões por eixo.'], [em[0]]: em.slice(1) },
    passos: [['plano', { largura: 1, profundidade: 1 }]], limites: ['É superfície aberta, não sólido.'],
  },
  chamferBox: {
    intencao: 'Criar caixa de faces planas com quinas chanfradas.',
    campos: { [idLegado[0]]: idLegado.slice(1), [origemId[0]]: origemId.slice(1), lado: ['escalar', 'Atalho cúbico.'], larg: ['escalar', 'Largura.'], alt: ['escalar', 'Altura.'], prof: ['escalar', 'Profundidade.'], chanfro: ['escalar', 'Recuo das quinas.'], [em[0]]: em.slice(1) },
    passos: [['chamferBox', { larg: 1, alt: 1, prof: 1, chanfro: 0.1 }]], limites: ['Não produz arredondamento suave; mantém painéis planos.'],
  },
  lathe: {
    intencao: 'Revolucionar perfil [raio,y] em torno de um eixo.',
    campos: { [idLegado[0]]: idLegado.slice(1), [origemId[0]]: origemId.slice(1), perfil: ['lista', 'Ao menos dois pontos [raio,y] ou [raio,y,concordancia]. Com furos ou deslocar, o contorno externo da seção. Com espessura, a parede de fora.'], espessura: ['escalar', 'Casca de revolução: o perfil é a parede de FORA (polilinha aberta) e a operação gera a de dentro, deslocada por esta espessura para o lado do volume que o perfil e o eixo fecham, com o sentido decidido por ela. Maior que zero; não vale com furos, deslocar nem superficie.'], lados: ['inteiro', 'Resolução da revolução.'], segmentosCurva: ['inteiro', 'Discretização das concordâncias.'], furos: ['lista', 'Furos da seção: cada um é uma lista de pontos [raio,y], {retangulo: {largura, profundidade, centro?, cantos?}} ou {circulo: {raio, centro?}}, com o centro em [raio,y]. Inteiros dentro da seção.'], deslocar: ['objeto', "Desloca o contorno da seção: {para: 'dentro'|'fora', distancia, canto: 'redondo'|'reto'|'esquadria', limite?}. Dentro recua o externo e aumenta os furos."], segmentosArco: ['inteiro', 'Segmentos por quarto de volta nos círculos e nos cantos redondos (padrão 4).'], segmentosSpline: ['inteiro', 'Segmentos por vão de spline de um furo escrito como {contorno} (padrão 8).'], superficie: ['booleano', 'true declara a casca aberta de propósito: sem ele, a polilinha que não toca o eixo nas duas pontas nem volta ao primeiro ponto é recusada.'], [em[0]]: em.slice(1), [eixoCriacao[0]]: eixoCriacao.slice(1) },
    obrigatorios: ['perfil'], passos: [['lathe', { perfil: [[0.3, 0], [0.3, 1]], lados: 8, superficie: true }]],
    precondicoes: ['Perfil precisa ter ao menos dois pontos e raios não negativos.', 'A polilinha precisa tocar o eixo (raio 0) nas duas pontas ou voltar ao primeiro ponto; senão é recusada, a menos de furos: [] (seção fechada pelo eixo) ou superficie: true (casca aberta declarada).'],
    limites: ['Com furos ou deslocar o perfil é o contorno externo de uma SEÇÃO fechada (o fecho pelo eixo é implícito) e cada contorno do resultado vira um laço; as faixas se enfileiram: o externo e depois os furos, na ordem canônica de perfil2d.js. Raio negativo, furo que encosta na borda e deslocamento que apaga a seção são recusados com campo e valor.'],
  },
  extrusao: {
    intencao: 'Extrudir em y um perfil 2D com furos e deslocamento de contorno (canto redondo, reto ou em esquadria), sem calcular pontos à mão.',
    campos: {
      [idLegado[0]]: idLegado.slice(1), [origemId[0]]: origemId.slice(1),
      perfil: ['forma2d', 'Contorno externo: lista de pontos [u,v], {retangulo: {largura, profundidade, centro?, cantos?}}, {circulo: {raio, centro?}} ou {contorno: {inicio: [u,v], trechos: [...]}}, com trechos {reto: [u,v]}, {arco: {por, ate}} ou {arco: {centro, angulo}}, {arcoTangente: [u,v]}, {concordancia: raio} e {spline: [[u,v], ...]}; fecha sozinho de volta ao inicio. O ponto [u,v] vai para x=u, z=v.'],
      furos: ['lista', 'Furos: lista de formas nas mesmas quatro escritas, todas inteiras dentro do perfil, a mais de 1e-6 da diagonal da borda e dos outros furos.'],
      deslocar: ['objeto', "{para: 'dentro'|'fora', distancia, canto: 'redondo'|'reto'|'esquadria', limite?}. Dentro recua o externo e aumenta os furos; fora faz o contrário. Limite da esquadria em múltiplos da distância (padrão 4)."],
      segmentosArco: ['inteiro', 'Segmentos por quarto de volta nos círculos, nos cantos redondos e nos arcos do contorno por trechos (padrão 4).'],
      segmentosSpline: ['inteiro', 'Segmentos por vão de spline do contorno por trechos (padrão 8).'],
      altura: ['escalar', 'Extensão em y, maior que zero (padrão 1).'],
      [em[0]]: em.slice(1), [eixoCriacao[0]]: ['eixo', 'Direção da extrusão; o padrão é y.'],
    },
    obrigatorios: ['perfil'],
    passos: [['extrusao', { origemId: 1, perfil: { retangulo: { largura: 1, profundidade: 0.6, cantos: 0.1 } }, furos: [{ circulo: { raio: 0.1, centro: [0.2, 0] } }], deslocar: { para: 'dentro', distancia: 0.02, canto: 'redondo' }, altura: 0.2 }]],
    precondicoes: ['Perfil simples, furos inteiros dentro dele, sem encostar na borda nem entre si, e deslocamento que não apague o perfil.'],
    limites: [
      'A origem publica lado (laterais), tampa (fundo ou topo, todas as peças convexas) e parede (externo, furos ou o número do furo).',
      'Um recuo pode partir o perfil em pedaços; cada pedaço sai como contorno próprio, na ordem canônica (menor ponto primeiro).',
      'Furo que encosta na borda é recusado com a distância medida; para abrir o furo na borda, escreva o recorte no contorno externo.',
    ],
  },
  loft: {
    intencao: 'Conectar seções ao longo de um caminho 3D.',
    campos: { [idLegado[0]]: idLegado.slice(1), [origemId[0]]: origemId.slice(1), secoes: ['lista', 'Ao menos duas seções {pos, raio}, {pos, contorno} ou, só na ponta, {pos, aresta: [[u0,w0],[u1,w1]]}, que fecha a ponta numa linha em vez de num ponto.'], lados: ['inteiro', 'Pontos por seção.'], orientacao: ['vetor3', 'Referência explícita do frame local.'], segmentosCurva: ['inteiro', 'Discretização de concordâncias.'] },
    obrigatorios: ['secoes'], passos: [['loft', { secoes: [{ pos: [0, 0, 0], raio: 0.2 }, { pos: [0, 1, 0], raio: 0.2 }], lados: 8 }]],
    precondicoes: ['Seções devem ser ordenadas, válidas e compatíveis com lados.'],
    limites: [
      'Sem seção de raio 0 em cada ponta sai TUBO ABERTO: a lâmina da espada entrou com 24 arestas de borda, e borda reprova no preparo para micropolígono. O polo pode ficar enterrado dentro da peça vizinha; ele existe para fechar, não para aparecer.',
      'Quad só sai PLANO quando as duas seções são SEMELHANTES, mesma razão entre espessura e altura — é o determinante da diagonal, que zera exatamente nesse caso. Lâmina que afila só na largura torce 25% perto da ponta. Subdividir não resolve: de 4 para 16 estações a torção cai só pela metade.',
      'Serve quando a forma É uma seção viajando: cabo, punho, tubo, corrimão, lâmina. Para CHAPA COM CONTORNO — cabeça de machado, aba de maça, guarda recortada — a seção viajando é a ferramenta errada e nenhuma quantidade de estações conserta; use inflate. O polo de raio 0 fecha afinando até virar BICO, e isso apaga o gume.',
    ],
  },
  inflate: {
    intencao: 'Construir volume fechado pelo cruzamento de uma silhueta lateral e uma planta.',
    campos: { [idLegado[0]]: idLegado.slice(1), [origemId[0]]: origemId.slice(1), contornoLado: ['lista', 'Polígono lateral z×y com ao menos três pontos.'], contornoTopo: ['lista', 'Polígono superior z×x com ao menos três pontos.'], modo: ['texto', "'grade' (padrão, aceita cavidades) ou 'secoes' (suave, exige um intervalo por estação)."], divisoes: ['inteiro', 'Resolução da grade ou quantidade de segmentos longitudinais iguais.'], estacoes: ['lista', "Frações 0..1 em ordem crescente, de 0 a 1: põe as estações onde a forma pede, no lugar de partes iguais. Só no modo 'secoes'; exclui divisoes."], lados: ['inteiro', "Pontos por seção no modo 'secoes'."], expoenteSecao: ['escalar', "Expoente positivo da superelipse no modo 'secoes'; 2 produz elipse."], segmentosCurva: ['inteiro', 'Discretização das concordâncias.'] },
    obrigatorios: ['contornoLado', 'contornoTopo'], passos: [['inflate', { contornoLado: [[0, 0], [1, 0], [1, 1], [0, 1]], contornoTopo: [[0, 0], [1, 0], [1, 1], [0, 1]], divisoes: 2 }]],
    limites: [
      "O modo 'grade' é blocky; o modo 'secoes' não representa múltiplos intervalos na mesma estação; não é CSG.",
      "Para chapa com contorno prefira 'secoes': 'grade' é literalmente voxelizado e sai com escada no contorno.",
      'expoenteSecao 2 é elipse e a face sai como travesseiro; foi preciso 12–14 para a face virar chapa de verdade.',
      'Silhueta que termina em ponta única deixa a última estação com altura zero e nascem faces de área nula, que malha:conferir reprova. Use dois pontos no z máximo: fisicamente são o pequeno plano do fio, que todo gume real tem.',
      "Face de inflate só sai plana quando as duas seções vizinhas são SEMELHANTES, a mesma regra do loft. Bloco que vai receber furo pede seção CONSTANTE, e no modo 'grade' não há endereço de face para furar.",
    ],
  },
  publicarPorta: {
    intencao: 'Publicar interface semântica endereçável de uma origem existente.',
    campos: { nome: ['texto', 'ID legado da porta.'], id: ['texto', 'ID semântico atual.'], rotulo: ['texto', 'Rótulo obrigatório quando id é usado.'], de: ['origem', 'Origem geométrica publicada.'], interface: ['objeto', 'Interface mensurável de porta: cilíndrica, anular, plano de apoio, padrão de furos ou trilho.'], deReferencia: ['objeto', "Porta de referência, fora da forma de propósito (o plano de pose que dois lados publicam no mesmo ponto): { motivo: '<texto>' }, motivo obrigatório, só com interface de forma plano. A guarda não a confere contra a forma e a lista à parte; a guarda das etapas cobra a pose identidade do encaixe que a usa."] },
    obrigatorios: ['de'], passos: cuboBase([['publicarPorta', { id: 'topo', rotulo: 'Topo', de: origemTopo }]]),
    precondicoes: ['Use nome ou o par id+rotulo, nunca ambos.'],
  },
  moveV: { intencao: 'Mover um vértice, por seleção que resolva para um só ou por ID posicional.', campos: { v: ['inteiro', 'ID do vértice (legado); não misture com sel.'], [selecao[0]]: ['selecao', "Seleção que resolva para EXATAMENTE um vértice, por exemplo {regiao:{min:[0.4,0.9,0.4],max:[0.6,1.1,0.6]}} em torno do canto. Para vários vértices use transladar."], d: ['vetor3', 'Deslocamento.'] }, passos: cuboBase([['moveV', { sel: { regiao: { min: [-0.6, -0.1, -0.6], max: [-0.4, 0.1, -0.4] } }, d: [0, 0.1, 0] }]]), precondicoes: ['Declare v ou sel, nunca os dois.'], limites: ['sel que resolve para zero ou vários vértices grita com a contagem; uma face ou aresta resolve para os seus cantos e por isso não serve aqui.'] },
  extruda: { intencao: 'Extrudar uma face, por ID posicional ou por seleção que resolva para uma face só.', campos: { face: ['inteiro', 'ID da face (legado); não misture com sel.'], [selecao[0]]: ['selecao', "Seleção que resolva para EXATAMENTE uma face, por exemplo {onde:{normal:{dir:[0,1,0],ate:5}}} dentro de uma origem."], dist: ['escalar', 'Distância assinada.'] }, passos: cuboBase([['extruda', { sel: { origem: { op: 'cubo', id: 1 }, onde: { extremo: { eixo: 'y', lado: 'max' } } }, dist: 0.1 }]]), precondicoes: ['Declare face ou sel, nunca os dois.'], limites: ['Local: só a face escolhida sobe; a seleção que resolve para zero ou várias faces grita.'] },
  mescla: { intencao: 'Fundir vértices em um vértice-alvo, por seleção ou por ID posicional.', campos: { de: ['listaInteiros', 'Vértices removidos (legado); não misture com sel.'], [selecao[0]]: ['selecao', 'Seleção dos vértices que somem: um ou mais. Seleção vazia grita.'], para: ['inteiro', 'Vértice preservado (legado); não misture com selPara.'], selPara: ['selecao', 'Seleção que resolva para EXATAMENTE o vértice preservado.'] }, passos: cuboBase([['mescla', { sel: { regiao: { min: [0.4, -0.1, -0.6], max: [0.6, 0.1, -0.4] } }, selPara: { regiao: { min: [-0.6, -0.1, -0.6], max: [-0.4, 0.1, -0.4] } } }]]), precondicoes: ['Declare de ou sel, e para ou selPara; nunca os dois do mesmo par.'], limites: ['Com id, de vazio volta calado; com sel a seleção vazia grita.', 'Cantos fundidos que deixam a face com menos de 3 cantos distintos a removem.'] },
  moveF: { intencao: 'Mover todos os vértices de uma face, escolhida por seleção que resolva para uma só ou por ID posicional.', campos: { face: ['inteiro', 'ID da face (legado); não misture com sel.'], [selecao[0]]: ['selecao', "Seleção que resolva para EXATAMENTE uma face, por exemplo {origem:{op:'cubo',id:1,face:'topo'}} ou {onde:{extremo:{eixo:'y',lado:'max'}}}."], d: ['vetor3', 'Deslocamento.'] }, passos: cuboBase([['moveF', { sel: { origem: origemTopo }, d: [0, 0.1, 0] }]]), precondicoes: ['Declare face ou sel, nunca os dois.'], limites: ['Os cantos compartilhados com outras faces vão junto. Para mover várias faces use transladar com sel.'] },
  moveA: { intencao: 'Mover os dois vértices de uma aresta, escolhida por seleção que resolva para uma só ou por IDs posicionais.', campos: { a: ['inteiro', 'Primeiro vértice (legado); não misture com sel.'], b: ['inteiro', 'Segundo vértice (legado).'], [selecao[0]]: ['selecao', "Seleção que resolva para EXATAMENTE uma aresta, por exemplo {origem:{op:'cubo',id:1,face:'topo'}, onde:{alvo:'aresta', extremo:{eixo:'z',lado:'max'}}}."], d: ['vetor3', 'Deslocamento.'] }, passos: cuboBase([['moveA', { sel: { origem: { op: 'cubo', id: 1, face: 'fundo' }, onde: { alvo: 'aresta', extremo: { eixo: 'z', lado: 'min' } } }, d: [0, 0.1, 0] }]]), precondicoes: ['Declare a + b ou sel, nunca os dois.'], limites: ['Só onde:{alvo:\'aresta\',…} produz aresta; sel que resolve para zero ou várias grita com a contagem.'] },
  vira: { intencao: 'Inverter o winding de uma ou mais faces, por seleção ou por ID posicional.', campos: { face: ['inteiro', 'ID da face (legado); não misture com sel.'], [selecao[0]]: ['selecao', 'Seleção de uma ou mais faces; cada uma vira por si. Seleção vazia grita.'] }, passos: cuboBase([['vira', { sel: { origem: origemTopo } }]]), precondicoes: ['Declare face ou sel, nunca os dois.'], limites: ['Use somente para corrigir orientação comprovada: virar uma face já consistente quebra o pareamento de arestas.'] },
  apagaFace: { intencao: 'Remover exatamente uma face, preferencialmente por seleção semântica.', campos: { face: ['inteiro', 'ID legado da face.'], [selecao[0]]: selecao.slice(1) }, passos: cuboBase([['apagaFace', { sel: { origem: origemTopo } }]]), precondicoes: ['A seleção precisa resolver exatamente uma face.'] },
  displace: { intencao: 'Deslocar seleção ao longo das normais por ruído determinístico.', campos: { [selecao[0]]: selecao.slice(1), amplitude: ['escalar', 'Desvio máximo.'], frequencia: ['escalar', 'Escala espacial do ruído.'], semente: ['escalar', 'Semente reproduzível.'] }, passos: cuboBase([['displace', { amplitude: 0.01, frequencia: 1, semente: 7 }]]), precondicoes: ['Vértices precisam pertencer a faces com normal calculável.'] },
  encostar: { intencao: 'Posicionar uma seleção em contato direcional com uma referência.', campos: { [selecao[0]]: selecao.slice(1), referencia: ['selecao', 'Seleção imóvel.'], direcao: ['vetor3', 'Direção não nula declarada.'], folga: ['escalar', 'Separação final não negativa.'] }, obrigatorios: ['sel', 'referencia', 'direcao'], passos: [['cubo', { origemId: 1, lado: 1 }], ['cubo', { origemId: 2, lado: 1, em: [0, 0.5, 0] }], ['encostar', { sel: { origem: { op: 'cubo', id: 2 } }, referencia: { origem: { op: 'cubo', id: 1 } }, direcao: [0, 1, 0] }]], limites: ['Não é solver, colisão ou encaixe por extensão.'] },
  transladar: { intencao: 'Transladar malha inteira ou seleção semântica.', campos: { d: ['vetor3', 'Deslocamento.'], [selecao[0]]: selecao.slice(1), [faces[0]]: faces.slice(1) }, passos: cuboBase([['transladar', { d: [0, 0.1, 0] }]]) },
  rotaciona: { intencao: 'Rotacionar malha ou seleção em convenção destra.', campos: { eixo: ['eixo', 'Eixo da rotação.'], graus: ['escalar', 'Ângulo em graus.'], pivo: ['vetor3', 'Pivô; o padrão é o centroide.'], [selecao[0]]: selecao.slice(1), [faces[0]]: faces.slice(1) }, obrigatorios: ['eixo'], passos: cuboBase([['rotaciona', { eixo: 'y', graus: 15 }]]) },
  espelha: { intencao: 'Duplicar faces refletidas, com modo estrutural opcional.', campos: { eixo: ['eixo', 'Normal do plano de espelho.'], pos: ['escalar', 'Posição do plano.'], [selecao[0]]: selecao.slice(1), [faces[0]]: faces.slice(1), origemId: ['origemId', 'Identidade da saída estrutural.'], derivaDe: ['origem', 'Origem completa copiada no modo estrutural.'] }, obrigatorios: ['eixo'], passos: cuboBase([['espelha', { eixo: 'x', origemId: 9, derivaDe: { op: 'cubo', id: 1 }, sel: { origem: { op: 'cubo', id: 1 } } }]]), precondicoes: ['Modo estrutural exige origemId, derivaDe e sel.origem equivalentes.'] },
  arranja: { intencao: 'Criar cópias lineares ou radiais com identidade estrutural.', campos: { modo: ['texto', "'linear' ou 'radial'."], total: ['inteiro', 'Total incluindo a fonte.'], d: ['vetor3', 'Passo linear.'], eixo: ['eixo', 'Eixo radial.'], graus: ['escalar', 'Passo angular.'], volta: ['escalar', 'Arco fechado.'], pivo: ['vetor3', 'Pivô radial.'], origemId: ['origemId', 'Identidade das cópias.'], derivaDe: ['origem', 'Origem-fonte.'], [selecao[0]]: selecao.slice(1), [faces[0]]: faces.slice(1), nomes: ['listaTextos', 'Um nome por cópia, total-1.'], coincidente: ['booleano', "true: modo linear sem d, a cópia NO LUGAR do sólido (geometria coincidente declarada), para servir de ferramenta ou de alvo de mais de uma booleana, que consome o sólido que recebe; cada cópia é um uso, e citá-la depois de consumida grita."] }, obrigatorios: ['modo', 'total'], passos: cuboBase([['arranja', { modo: 'linear', total: 2, d: [2, 0, 0], origemId: 9, derivaDe: { op: 'cubo', id: 1 }, sel: { origem: { op: 'cubo', id: 1 } }, nomes: ['copia'] }]]), precondicoes: ['Modo estrutural requer origemId, derivaDe e seleção da origem completa.'], limites: ['Repetição radial é UMA descrição: seis abas de maça saem de um arranja radial com volta 360 e total 6. Descrever seis abas à mão é seis lugares para errar. Nomeie as cópias, porque posição não é identidade.', 'Com coincidente: true o modo linear duplica o sólido no lugar, sem d: um sólido construído uma vez (o interior de uma casca, uma ferramenta de corte) serve a quantas booleanas pedirem, uma cópia por uso, com total = usos (a fonte é o primeiro) e nomes para citar cada cópia.'] },
  furo: { intencao: 'Abrir um ou vários furos estruturais passantes ou cegos.', campos: { origemId: ['origemId', 'Identidade obrigatória do corte.'], de: ['origem', 'Face de entrada.'], saida: ['origem', 'Face de saída no modo passante.'], profundidade: ['escalar', 'Profundidade no modo cego.'], centro: ['vetor3', 'Centro de um furo.'], centros: ['lista', 'Centros/grupos de vários furos.'], ate: ['vetor3', 'Segundo centro de um rasgo.'], raio: ['escalar', 'Raio positivo.'], lados: ['inteiro', 'Resolução da parede.'], orientacao: ['vetor3', 'Referência no plano da entrada.'] }, obrigatorios: ['origemId', 'de'], passos: [['cilindro', { origemId: 1, raio: 1, altura: 0.5, lados: 12 }], ['furo', { origemId: 9, de: { op: 'cilindro', id: 1, tampa: 'topo' }, saida: { op: 'cilindro', id: 1, tampa: 'fundo' }, centro: [0, 0.5, 0], raio: 0.15, lados: 8, orientacao: [1, 0, 0] }]], precondicoes: ['Declare centro ou centros e exatamente um entre saida e profundidade.'], limites: ['lados precisa ser ≡ 2 (mod 4) — 10, 14 ou 18, nunca múltiplo de 4. A seção começa com um vértice em 0°, então múltiplo de 4 põe outro VÉRTICE no topo, a 90°, e um furo centrado no eixo cai entre duas faces e não cabe em nenhuma. Foi o que destravou o olho do machado depois de lados:16 recusar em todas as estações.', 'de e saida precisam resolver para UMA face, ou para uma REGIÃO plana: as faces vivas coplanares ligadas por aresta, com a mesma cor, material, parte, liso e sólido, como a tampa em leque do `lathe` (`{op:\'lathe\',id,faixa}`) ou a `borda` de um furo anterior. O furo lê a região como uma face de contorno único; região com buraco, que toca a si mesma, não ligada por aresta ou com atributo misturado é recusada, e a face já apagada não conta. O polo do leque, sem outra face, sai da malha. A face precisa ser convexa, grande o bastante e plana. O furo tem de caber na face de entrada E na de saída, e as duas precisam se enxergar: com lados:12 o lado 2 enxerga o 9, e o 2 com o 8 não.', 'A face furada de contorno denso (48 cantos ou mais) é refeita em anéis, sem passar pela repartição antiga: em volta de cada furo, um anel de quadriláteros (um por aresta do furo, as mesmas faces `borda`/`saida` de sempre) até um polígono de apoio, e o resto em triângulos de Delaunay com pontos de reforço numa grade hexagonal, sem vértice novo sobre o contorno da face. A aresta do apoio mais longa que 8 vezes a aresta média é partida (o lado reto de um rasgo). Limites: contorno e anéis de no máximo 1.500 cantos, grade de no máximo 40.000 pontos, e no máximo 4 vezes os triângulos da repartição antiga (contorno + furos·lados + 2·furos − 2). Passando de qualquer um, ou sem espaço para o apoio, a face sai pela repartição de sempre (triângulos longos) e o furo põe em `neutro.avisos` um aviso `repartiçãoAntiga` com o lado e o motivo. Se a face refeita ainda terminar com triângulo fino pela régua, o aviso é `trianguloFino`. Face de menos de 48 cantos fica como era. Com um furo, as retas dos setores levam pontos de reforço a cada passo da grade.', 'Com UM furo na face refeita, a `borda j` (e a `saida j`) cobre o mesmo setor que a repartição antiga dava a ela: o quadrilátero e as faces que ficam entre as retas dos dois cantos da aresta (só na `borda`, nunca no `preenchimento`, que com um furo não existe, como antes), e é um polígono que o furo seguinte aceita como entrada (`de: {op:\'furo\',id,borda:j}`). Com VÁRIOS furos a `borda` cobre só o quadrilátero da aresta (mais o leque, onde a aresta do apoio foi partida) e o resto é `preenchimento`, como antes, e as duas famílias são disjuntas. A `borda j` refeita cobre VÁRIAS faces (o quadrilátero e o setor), então as operações que pedem uma face só (`extruda`, `moveF`, `apagaFace`, `arredondarAresta`) a recusam; use `furo`, `parte`, `pincel` ou outra operação que aceite região. Se a borda do anel sairia torcida ou invertida (furo a menos de 1 mm do contorno, por exemplo), a refeitura recua e o aviso `repartiçãoAntiga` diz isso. Os cantos novos (apoio e reforço) não têm endereço próprio; o total do `preenchimento` e das faces anexadas à borda depende da geometria, enquanto os ids das faces de borda, parede e saída e dos vértices dos anéis seguem 3·lados·k e 2·lados·k.',
      'O furo CONSOME as faces de entrada e saída, que viram a borda anular do corte, e a origem antiga passa a ser recusada inteira. Una as duas origens num ALIAS, ou ponha a peça furada como primeira geometria e use sel:{tudo:true}.'] },
  arredondarAresta: { intencao: 'Substituir uma aresta convexa por múltiplos painéis de raio geométrico.', campos: { origemId: ['origemId', 'Identidade da saída.'], de: ['origem', 'Face que contém a aresta (com aresta); não misture com sel.'], aresta: ['inteiro', 'Índice local da aresta na face de.'], [selecao[0]]: ['selecao', "Em vez de de + aresta: seleção que resolva para EXATAMENTE uma aresta, por exemplo {origem:{op:'cubo',id:1}, onde:{alvo:'aresta', normal:{dir:[0,1,0],ate:5}, extremo:{eixo:'z',lado:'max'}}}."], raio: ['escalar', 'Raio positivo.'], paineis: ['inteiro', 'Quantidade de painéis, mínimo 2.'], cadeia: ['booleanoOuObjeto', "Arredonda de uma vez a cadeia de arestas que continua em tangência a partir da escolhida, até o canto vivo ou até fechar o laço: true ou {ate: graus}, o ângulo máximo entre arestas consecutivas da cadeia (padrão 30)."] }, obrigatorios: ['origemId', 'raio', 'paineis'], passos: cuboBase([['arredondarAresta', { origemId: 9, de: origemTopo, aresta: 0, raio: 0.1, paineis: 2 }]]), precondicoes: ['Declare de + aresta ou sel, nunca os dois.'], limites: ['Cada lado da aresta é uma face convexa ou um grupo de faces coplanares que se tocam por aresta, como a tampa partida de um perfil com furo ou de um contorno por trechos.', 'Num grupo, o raio é conferido contra todos os vértices dele e recusa com o vértice quando não cabe; peça de tampa que uma quina quase reta deixa côncava é partida em peças convexas, e a recusa fica para o que se atravessa ou se inverte. O canto da tampa partida em leque (a chapa com furos vista de cima, com a aresta ao longo da espessura) arredonda; o remate de uma segunda aresta sobre ele pede a tampa partida em outra ordem: arredonde antes as arestas da tampa e depois as do canto. Onde a face de ponta é quase paralela à aresta (borda livre que termina numa concordância do contorno) e o arco não cabe no plano dela, o arco termina na seção perpendicular, com um degrau plano, e a faixa volta a ser citável pela origem sem `painel`.', 'Onde a ponta da aresta já é ponta de uma faixa arredondada ou chanfrada por outra aresta, o canto fecha em esquadria (cantos-arredondados.js): o mesmo raio e o mesmo número de painéis nas arestas do canto, arestas a 90°, e número par de painéis onde três arestas se encontram. Fora disso o passo recusa com a causa e a malha fica como estava.', 'Com sel, a face de apoio é a de menor id entre as que usam a aresta.', 'Numa forma facetada o arco só cabe onde a face da ponta é perpendicular à aresta: o canto da ponta anda no plano do arco, e a face vizinha que não contém esse deslocamento sairia torta. O passo confere as faces que altera antes de escrever e recusa com a face e o desvio (a lateral de um prisma de oito lados, por exemplo); arredonde onde as vizinhas são perpendiculares ou modele o canto arredondado no perfil.', 'Onde a ponta da aresta encontra uma face quase paralela a ela (a faceta de uma concordância que continua a borda em tangência), o arco não cabe no plano da vizinha e termina na seção perpendicular, com um degrau plano: o resultado traz um aviso em neutro.avisos (ref degrau, com a aresta, o motivo e a sugestão) e o descrever o mostra na seção AVISOS DO NÚCLEO e reprova o veredito da peça (guarda:acervo inclusive).', 'cadeia (true, ou {ate: graus}, 30 por padrão) arredonda numa varredura só a aresta escolhida e as que continuam em tangência a partir dela, até um canto vivo (onde a aresta seguinte dobra mais que ate graus) ou até fechar o laço: sem tampa nem degrau nas junções, com o raio podendo passar do comprimento das facetas. A tampa é um grupo de faces coplanares e as paredes são perpendiculares a ela (extrusão reta, furo ou recorte de contorno por trechos); o anel de cada vértice é a seção no plano bissetor das duas arestas vizinhas e a faixa sai aresta por aresta, nos painéis de `{op:\'arredondarAresta\', id}`. Recusa, sem escrever, o diedro diferente de 90°, o raio que passa da altura da parede ou do raio de curvatura de um trecho convexo do contorno (o recorte côncavo não limita), a ponta aguda demais, a ponta em tangência que a cadeia não seguiu, o vértice da tampa mais perto que o raio e a cadeia que volta ao próprio vértice. Arredonde a cadeia antes das arestas do canto.'] },
  filete: { intencao: 'Criar chanfro plano compatível com o filete v1.', campos: { origemId: ['origemId', 'Identidade da saída.'], de: ['origem', 'Face que contém a aresta (com aresta); não misture com sel.'], aresta: ['inteiro', 'Índice local da aresta na face de.'], [selecao[0]]: ['selecao', "Em vez de de + aresta: seleção que resolva para EXATAMENTE uma aresta, por exemplo {origem:{op:'cubo',id:1}, onde:{alvo:'aresta', normal:{dir:[0,1,0],ate:5}, extremo:{eixo:'z',lado:'max'}}}."], raio: ['escalar', 'Recuo do painel.'] }, obrigatorios: ['origemId'], passos: cuboBase([['filete', { origemId: 9, sel: { origem: { op: 'cubo', id: 1 }, onde: { alvo: 'aresta', normal: { dir: [0, 1, 0], ate: 5 }, extremo: { eixo: 'z', lado: 'max' } } }, raio: 0.1 }]]), precondicoes: ['Declare de + aresta ou sel, nunca os dois.'], limites: ['Não é arredondamento multi-painel. O canto de duas arestas chanfradas fecha em esquadria; o de três é recusado, porque o vértice triplo pede um número par de painéis.', 'Numa tampa partida (grupo de faces coplanares) o recuo é conferido contra todos os vértices do grupo e recusa quando não cabe; o canto em leque, a peça de tampa que fica côncava e a ponta oblíqua seguem as regras do `arredondarAresta`.', 'Com sel, a face de apoio é a de menor id entre as que usam a aresta.'] },
  unir: { intencao: 'Fundir dois ou mais sólidos fechados numa superfície fechada só, sem face interna.', campos: { origemId: ['origemId', 'Identidade obrigatória do resultado e da costura.'], solidos: ['lista', 'Duas ou mais seleções, uma por sólido.'], vincarCostura: ['booleano', 'Literal true: as arestas da costura viram quebra de sombra nas faces dos dois lados, e o sombreado liso não atravessa a costura qualquer que seja o ângulo (o cordão de solda, cuja borda encontra o tubo a menos do ângulo do liso dele).'] }, obrigatorios: ['origemId', 'solidos'], passos: [['cubo', { origemId: 1, lado: 1 }], ['cubo', { origemId: 2, lado: 1, em: [0.5, 0.5, 0.5] }], ['unir', { origemId: 9, solidos: [{ origem: { op: 'cubo', id: 1 } }, { origem: { op: 'cubo', id: 2 } }] }]], precondicoes: ['Cada seleção precisa formar um sólido fechado e orientado depois de soldar cantos coincidentes; duas seleções não dividem face.'], limites: ['Face não tocada mantém id e cantos; face cortada mantém o id no maior pedaço convexo; pedaço a mais ganha id novo no bloco do passo; face que some é consumida e a citação dela grita.', 'Cite a costura com {op:\'unir\', id, costura:true}.', 'Resultado vazio grita.', 'O registro da costura (as arestas que o arredondarCostura lê) tem todas as arestas entre faces de sólidos diferentes, também onde a sopa de triângulos da Manifold parte um diedro em dois e o canto do meio é tirado por quase colinear: a aresta que o atravessa continua registrada, ligando os dois vizinhos. Sem isso o registro perdia esses trechos e o arredondarCostura fazia tubo curto com tampa nos restos (dentes no fim do arredondamento, face degenerada). A régua tools/modelar/reguas-de-malha/costura-registrada.mjs compara o registro com a costura geométrica.', 'Dois cantos coincidentes de sólidos diferentes (o canto do aro de um tubo e o polo da tampa de outro, quando a frente de um fica rente à tampa do outro, sem folga) entram na Manifold como um só: a face que o passo mantém inteira passa a apontar o canto de menor id, o mesmo dos pedaços cortados, mas só onde o id antigo deixaria aresta aberta (a peça de prova frente-rente-a-tampa media 4); sem fresta ela mantém os ids de sempre. A troca leva as quebras de sombra pelo mesmo mapa, funde os cantos que ela repete e vale para as quatro operações que passam pelo caminho comum (unir, subtrair, intersectar e arredondarCostura). O portão de casca fechada confere os dois: o ciclo de representantes soldados (que acha o contato não-manifold de dois cubos que só se tocam num canto ou numa aresta) e os ids que o passo escreve; se qualquer um deixar a casca aberta o passo grita. O outro id sai da malha.'] },
  subtrair: { intencao: 'Tirar do primeiro sólido o volume dos demais.', campos: { origemId: ['origemId', 'Identidade obrigatória do resultado e da costura.'], solidos: ['lista', 'Duas ou mais seleções: a primeira é a peça, as demais são tiradas dela.'] }, obrigatorios: ['origemId', 'solidos'], passos: [['cubo', { origemId: 1, lado: 1 }], ['cubo', { origemId: 2, lado: 1, em: [0.5, 0.5, 0.5] }], ['subtrair', { origemId: 9, solidos: [{ origem: { op: 'cubo', id: 1 } }, { origem: { op: 'cubo', id: 2 } }] }]], precondicoes: ['Cada seleção precisa formar um sólido fechado e orientado depois de soldar cantos coincidentes; duas seleções não dividem face.'], limites: ['Face não tocada mantém id e cantos; face cortada mantém o id no maior pedaço convexo; pedaço a mais ganha id novo no bloco do passo; face que some é consumida e a citação dela grita.', 'Cite a costura com {op:\'subtrair\', id, costura:true}.', 'Resultado vazio grita.', 'Subtração que não muda o sólido segue, e o passo põe em neutro.avisos um aviso semEfeito com o motivo, por ferramenta quando há mais de uma (campo ferramenta): o critério é a topologia (a ferramenta não deixou face no resultado), e não o volume, então o furo de 0,1 mm num cubo de 1 m não avisa; a ferramenta sem face avisa mesmo quando outra cortou a peça. A mensagem diz se a ferramenta não toca a peça ou só encosta (as caixas não se sobrepõem), se passa por um vão dela sem cruzá-la, se está dentro do corte de outra, ou se o corte some na precisão da grade (só quando há volume em comum medido sem a grade); o descrever lista o aviso em AVISOS DO NÚCLEO.'] },
  intersectar: { intencao: 'Manter só o volume comum a todos os sólidos.', campos: { origemId: ['origemId', 'Identidade obrigatória do resultado e da costura.'], solidos: ['lista', 'Duas ou mais seleções, uma por sólido.'] }, obrigatorios: ['origemId', 'solidos'], passos: [['cubo', { origemId: 1, lado: 1 }], ['cubo', { origemId: 2, lado: 1, em: [0.5, 0.5, 0.5] }], ['intersectar', { origemId: 9, solidos: [{ origem: { op: 'cubo', id: 1 } }, { origem: { op: 'cubo', id: 2 } }] }]], precondicoes: ['Cada seleção precisa formar um sólido fechado e orientado depois de soldar cantos coincidentes; duas seleções não dividem face.'], limites: ['Face não tocada mantém id e cantos; face cortada mantém o id no maior pedaço convexo; pedaço a mais ganha id novo no bloco do passo; face que some é consumida e a citação dela grita.', 'Cite a costura com {op:\'intersectar\', id, costura:true}.', 'Resultado vazio grita.', 'Interseção que não muda o sólido (nenhuma face do primeiro foi cortada ou consumida e nenhuma face dos outros ficou no resultado: ele está inteiro dentro dos outros; a cavidade de uma casca oca que entra no resultado é mudança e não avisa) segue com o aviso semEfeito em neutro.avisos; a que corta o primeiro não avisa.'] },
  arredondarCostura: { intencao: 'Arredondar com raio declarado as arestas de uma booleana: o encontro côncavo, a borda convexa e as arestas internas da ferramenta.', campos: { origemId: ['origemId', 'Identidade das faces do arredondamento.'], de: ['origem', 'Origem {op,id} de unir, subtrair ou intersectar.'], raio: ['escalar', 'Raio positivo.'], paineis: ['inteiro', 'Faixas do arco, de 2 a 64 (padrão 8).'], regiao: ['objeto', 'Caixa {min,max}: só o trecho da costura curva dentro dela.'], arestas: ['textoOuLista', "'concavas' (padrão), 'convexas', 'internas' (só subtrair), 'todas' ou lista delas."], raioMinimo: ['escalar', 'Onde o raio não cabe (modo curvo), ele diminui até este mínimo.'], aparar: ['objeto', 'Só com regiao: fora da regiao o tubo segue a costura com o anel da última seção medida e é cortado por uma caixa {min,max} ou por {solido: <seleção>}, um molde da receita que o passo consome.'], afinarPontas: ['escalar', 'Comprimento em que o raio cai até sumir na ponta solta de um trecho (modo curvo): o fim da regiao ou o ponto em que o encontro fica plano.'], pularOQueNaoCabe: ['booleano', 'true: onde nenhum raio (nem o raioMinimo) cabe, o tubo se parte e a aresta fica viva ali, em vez de o passo recusar; o aviso naoCabe diz onde (modo curvo).'], limpar: ['escalar', 'true ou a tolerância (padrão: não limpa): as faces finas que o arredondamento deixa no sólido (as do tubo e os pedaços das faces que ele cortou) saem por limparLascas dentro do passo; true usa 0,005 do raio.'] }, obrigatorios: ['origemId', 'de', 'raio'], passos: [['cubo', { origemId: 1, larg: 0.4, alt: 1.2, prof: 0.6 }], ['cubo', { origemId: 2, larg: 1, alt: 0.3, prof: 0.3, em: [0.3, 0.6, 0] }], ['unir', { origemId: 9, solidos: [{ origem: { op: 'cubo', id: 1 } }, { origem: { op: 'cubo', id: 2 } }] }], ['arredondarCostura', { origemId: 10, de: { op: 'unir', id: 9 }, raio: 0.1 }]], limites: ['Sem arestas, só a costura côncava; classe sem aresta grita e diz qual classe existe.', 'Costura entre faces planas: prismas em meia-esquadria. Costura sobre superfície curva facetada: arredondamento por fatias, que termina onde o encontro fica plano e recusa quina da própria costura nas classes novas.', 'Onde três arestas do mesmo tipo se encontram a ponta fica reta.', 'Arredondamento côncavo (modo curvo) que chega à borda de uma face plana que limita o sólido (a tampa de um tubo rente à parede de outro, com o plano deixando o sólido todo de um lado): o raio cai de forma contínua até o maior que cabe antes da borda, ignorando raioMinimo, e o arredondamento some nela, sem aresta aguda nem fatia no plano da face; abaixo de 5% do raio a estação sai. O resultado traz o aviso faceLimite em neutro.avisos.', 'Costura em oito (dois tubos tangentes, com nós de grau 4 nos pontos de tangência), no modo curvo: cada nó é atravessado pelo par de arestas mais reto e cada laço é percorrido inteiro, começando no nó; sem isso o tubo saía partido no meio de um laço, com tampa reta nas duas pontas. Vale só com nós de grau 2 e 4 e laços sem vértice repetido.'] },
  pincel: { intencao: 'Atribuir cor de face ou dabs locais determinísticos.', campos: { modo: ['texto', "'face' ou 'livre'."], [selecao[0]]: selecao.slice(1), [faces[0]]: faces.slice(1), cor: ['cor', 'Cor ou null.'], pontos: ['lista', 'Dabs {f,a,b} no modo livre.'], raio: ['escalar', 'Raio do dab.'], dureza: ['escalar', 'Dureza do dab.'] }, passos: cuboBase([['pincel', { faces: [1], cor: '#123456' }]]) },
  solido: { intencao: 'Marcar faces para renderização sólida.', campos: { [selecao[0]]: selecao.slice(1), [faces[0]]: faces.slice(1) }, passos: cuboBase([['solido', { faces: [1] }]]) },
  liso: { intencao: 'Marcar faces para sombreamento liso.', campos: { [selecao[0]]: selecao.slice(1), [faces[0]]: faces.slice(1), angulo: ['escalar', 'Ângulo limite em graus: quina mais fechada que ele fica nítida, como o smooth by angle do Blender. Sem ele, suaviza tudo o que toca o vértice.'] }, passos: cuboBase([['liso', { faces: [1] }]]) },
  material: { intencao: 'Associar faces a um material declarado em MATERIAIS.', campos: { [selecao[0]]: selecao.slice(1), [faces[0]]: faces.slice(1), usa: ['texto', 'Nome exato em MATERIAIS.'] }, obrigatorios: ['usa'], passos: cuboBase([['material', { faces: [1], usa: 'teste' }]]), materiais: { teste: { cor: '#ffffff' } }, precondicoes: ['O material precisa existir em MATERIAIS.'] },
  parte: { intencao: 'Nomear faces como parte semântica e declarar hierarquia opcional.', campos: { [selecao[0]]: selecao.slice(1), [faces[0]]: faces.slice(1), nome: ['texto', 'Identidade persistida da parte.'], pai: ['texto', 'Parte-pai já declarada.'], pivo: ['vetor3', 'Pivô explícito.'], substituir: ['booleano', 'Literal true permite reatribuição intencional.'], material: ['texto', 'Material declarado em MATERIAIS, aplicado às mesmas faces; equivale a um passo material com a mesma seleção.'] }, obrigatorios: ['nome'], passos: cuboBase([['parte', { faces: [1], nome: 'corpo' }]]), precondicoes: ['Uma face pertence a no máximo uma parte, salvo substituir:true explícito.'] },
  friso: {
    intencao: 'Desenhar nervura, tubo ou friso de perfil declarado ao longo de uma linha nomeada da chapa ou de uma polilinha, ou a aba que dobra a borda livre de um vão.',
    campos: { [origemId[0]]: origemId.slice(1), linha: ['objeto', "Linha nomeada {nome, pontos}. Com superficie, pontos são nomes de ponto da gaiola em sequência ao longo das arestas, como no vinco; sem ela, nomes de ponto de PARAMS/TOPO ou [x,y,z]. Repita o primeiro ponto no fim para fechar a volta. Numa gaiola por gaiolaPorRede, linha(curva, de, ate) dá os nomes ao longo de uma curva nomeada (a fechada inteira, com o primeiro repetido no fim)."], costura: ['objeto', "A costura de um unir anterior como linha: {de:{op:'unir', id}, entre:[a, b]}, com entre os índices dos dois sólidos (sem entre, a costura inteira, se ela junta só dois). A linha é só { nome }, e v segue a bissetriz das duas superfícies em cada ponto. Com perfil {cordao:{largura}}, o perfil é um chanfro desenhado em cada ponto no canto entre as duas superfícies, com um pé em cada uma a meia largura do canto: o cordão de solda, com o sombreado próprio a 12°."], superficie: ['origem', "Origem {op:'subdivisao', id} de um passo anterior: a linha segue os vértices da malha dele sobre as arestas da gaiola (no ponto limite quando ele tem medidas), e v segue a normal da face de fora da chapa. Ou {op:'aberturaPorContorno', id}: a linha é a borda de fora do vão inteira, com linha só { nome }, e v segue a normal da pele em volta."], normal: ['vetor3', 'Só na polilinha, sem superficie: a direção para onde v aponta em todos os pontos.'], helice: ['objeto', "No lugar dos pontos da linha e das normais: { raio, passo, voltas, eixo?, centro?, sentido?, pontosPorVolta?, inicio?, pontas?: { voltas, passo } }, em metro; a linha é a hélice de caminhoHelicoidal, com a normal radial em cada ponto, e linha leva só o nome. O perfil fica com v para fora do eixo, como o fio de uma mola ou o filete de uma rosca."], normais: ['lista', 'Só na polilinha, sem superficie, no lugar de normal: uma direção por ponto da linha (o mesmo número de pontos, com o repetido do fim na linha fechada), para o perfil que gira com a linha, como o filete de uma hélice.'], perfil: ['forma2d', 'Perfil [u, v] em metros: v pela normal, com v = 0 na linha, e u para a esquerda de quem segue a linha; lista de pontos, {retangulo: {largura, profundidade, centro?, cantos?}}, {circulo: {raio, centro?}} ou {contorno}. Na chapa com espessura, a parte de v negativo entra nela, menos que a espessura.'], refinar: ['inteiro', "Só sobre a superficie de um passo subdivisao: níveis a mais, de 0 (padrão) a 4, em que a linha segue a curva da borda livre da superfície limite. A linha de hoje passa pelos vértices da malha da chapa, e o canto arredondado de um vão sai em poucos segmentos retos (a 2 níveis, cerca de 25 graus entre trechos num canto de janela); com `refinar: 2` a linha é a B-spline da borda refinada mais 2 níveis, com os mesmos pontos e normais interpolados pela mesma regra (os cantos declarados e as pontas da linha aberta ficam fixos). Só serve à borda livre de um vão ou do contorno, pelos nomes da gaiola (bordaDoVao), e a linha segue a malha que o passo entregou, pose incluída."], aba: ['objeto', "Em vez de perfil, só sobre a superficie: a aba que dobra a borda livre da chapa para dentro, {largura, angulo, raio} em metros e graus, os três obrigatórios. A linha é a borda de um vão ou do contorno, pelos nomes da gaiola (bordaDoVao da gaiolaPorEstacoes dá a de um vão, e a abertura dele quando o vão tem anéis), em qualquer sentido: o passo acha o lado da chapa. largura é a perna reta depois da dobra, angulo quanto a chapa gira (90 deixa a aba perpendicular) e raio o da face de dentro da dobra, com raio + espessura na de fora; na chapa sem espessura a aba sai PELE, uma superfície aberta sem tampas e sem espessura própria, e raio é o da própria pele. A dobra começa na linha e se estende raio + espessura para o lado do vão. As faces saem lisas a 30 graus, e a dobra, a ponta e a espessura ficam vivas."], ponta: ['textoOuLista', "'aberta' (padrão: tampa plana), 'fechada' (o perfil encolhe em quarto de elipse até um ponto da linha) ou [inicio, fim]; a volta fechada não tem ponta."], fechamento: ['escalar', "Com ponta 'fechada': o comprimento ao longo da linha em que o perfil encolhe; o padrão é a largura do perfil."], segmentosArco: ['inteiro', 'Segmentos por quarto de volta no círculo e nos cantos arredondados do perfil (padrão 4).'], variacao: ['objeto', "A largura (e o ângulo da aba) como função da posição ao longo da linha, por pontos nomeados dela: {largura: [{ponto, valor}, {ponto, antes, depois}], angulo: [...]}, em metros e graus. Entre dois pontos citados o valor anda em reta pelo comprimento de arco; antes do primeiro e depois do último fica o do ponto, e na volta fechada a função dá a volta. Com perfil, largura é a extensão em u do perfil, que escala em u; com aba, largura é a perna reta e angulo o giro da dobra, e os dois mudam por rampa. antes e depois (o degrau de largura entre dois trechos) só valem num canto vivo da linha, a partir de 10 graus de giro, e só com perfil: as duas faixas se cortam no plano que passa pelo ponto, pela normal e pelo encontro das duas bordas de fora (a meia-esquadria), e a junta é um anel só, soldado, sem entalhe nem furo. Sem variacao a malha é a mesma de sempre."] },
    obrigatorios: ['linha'],
    passos: [
      ['subdivisao', { origemId: 1, vertices: ['g00', 'g01', 'g02', 'g10', 'g11', 'g12', 'g20', 'g21', 'g22'], faces: [['g00', 'g01', 'g11', 'g10'], ['g01', 'g02', 'g12', 'g11'], ['g10', 'g11', 'g21', 'g20'], ['g11', 'g12', 'g22', 'g21']], niveis: 1, espessura: 0.002 }],
      ['friso', { origemId: 2, superficie: { op: 'subdivisao', id: 1 }, linha: { nome: 'nervura', pontos: ['g01', 'g11', 'g21'] }, perfil: { retangulo: { largura: 0.006, profundidade: 0.004, centro: [0, 0.001] } } }],
    ],
    parametros: Object.fromEntries([0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => [`g${i}${j}`, [0.1 * i, i === 1 && j === 1 ? 0.01 : 0, 0.1 * j]]))),
    precondicoes: ['Com superficie, o passo subdivisao citado vem antes e gerou malha, e cada par seguido da linha é aresta da gaiola dele; o passo aberturaPorContorno citado vem antes, e a linha é só { nome }, sem pontos nem variacao.', 'Sem superficie, a polilinha declara normal.', 'Declare perfil ou aba, um dos dois; a aba exige superficie e uma linha de arestas de borda livre, e sai sólida na chapa com espessura e pele na chapa sem ela.'],
    limites: [
      'O friso é sólido fechado próprio, que interpenetra a chapa pela parte de v negativo; a receita nomeia as partes e declara o contato (contatos), que contatosDaPeca mede. Não há fusão por booleana com a superfície subdividida.',
      'Sobre a superfície, a linha segue só arestas da gaiola, e cada trecho entre dois vértices da malha é corda da chapa: com medidas, os vértices estão na superfície limite e a corda se afasta dela cerca de passo² / (8 × raio).',
      'Na chapa com espessura, o perfil sem parte abaixo de v = 0 e o que entra mais que a espessura gritam; a folga entre a base reta do perfil e a chapa que curva de lado (cerca de curvatura × (largura/2)² / 2) não é conferida pelo passo, e o perfil precisa entrar mais que ela.',
      'Cada junta põe o perfil no plano bissetor e o estica pela esquadria; a curva fechada demais para a largura do perfil grita com o ponto da gaiola mais perto. Partes distantes do friso que se cruzam não são conferidas.',
      'A variacao com degrau de largura num canto vivo corta as duas faixas pelo mesmo plano e solda a junta num anel só; o degrau fora de um canto (giro abaixo de 10 graus, ponta da linha aberta, ponto no plano de simetria) e o degrau na aba gritam, e a largura muda por rampa nesses casos. Na aba, o número de segmentos do arco é o do maior ângulo da linha.',
      'Na simetria em x da superfície, a linha que toca o plano x = 0 numa ponta continua na imagem espelhada, a que toca nas duas vira volta, e a que não toca ganha a cópia espelhada; o perfil assimétrico emendado pela costura não fica espelhado.',
      'A aba da chapa com espessura é sólido próprio que encosta na parede da borda da chapa, sem fusão: a receita nomeia as partes e declara o contato. Na chapa sem espessura a aba é pele aberta, que continua a borda do vão com as faces orientadas como as da chapa. Ela sai da linha pela normal média das faces da borda, e não pela tangente exata da superfície limite.',
      'A aba que volta por baixo da chapa (ângulo grande com perna longa) e a que atravessa a própria dobra gritam; nas quinas de um vão o perfil estica pela esquadria.',
      'Na borda de uma aberturaPorContorno, o ponto que deixa um trecho mais curto que o recuo da esquadria nas duas pontas dele (com folga de metade) sai da linha, e o friso segue a corda até o canto vivo; na peça de teste a aba fica a no máximo 0,18 mm da borda.',
      "origem publica as faces sem sub-endereço por posição; parte: 'lateral' cita a superfície varrida e 'pontas' as tampas das pontas abertas.",
    ],
  },
  aberturaPorContorno: {
    intencao: 'Abrir na chapa um vão pelo contorno desenhado numa vista, sem depender da gaiola, com a borda para o friso e o pedaço retirado.',
    campos: {
      [origemId[0]]: ['origemId', 'Identidade obrigatória da chapa cortada, da parede e da borda do vão.'],
      chapa: ['selecao', "Seleção do sólido fechado que o vão corta, como { origem: { op: 'subdivisao', id } } de uma chapa com espessura."],
      contorno: ['objeto', 'O contorno do vão, { inicio: [u, v], trechos: [...] } de curva2d (reto, arco, arcoTangente, concordancia e spline), em metros no plano da vista, escrito fechado: o último trecho termina no início. O encontro de dois trechos sem concordância é canto vivo; a concordância de raio declarado arredonda o canto.'],
      vista: ['eixoOuVetor3', "O eixo ao longo do qual o contorno é projetado: na 'y' o ponto [u, v] é [x, z], na 'x' é [z, y] e na 'z' é [x, y]. Ou um vetor [dx, dy, dz], a direção de onde se olha, para o vão que dobra uma quina: o desenho fica no plano perpendicular a ele, com u horizontal (perpendicular a y e ao vetor) e v = vetor × u."],
      segmentosArco: ['inteiro', 'Segmentos por quarto de volta nos arcos e nas concordâncias do contorno (padrão 4); abaixo do piso do bico, o passo grita com o piso.'],
      segmentosSpline: ['inteiro', 'Segmentos por vão de spline do contorno (padrão 8).'],
      lente: ['booleano', "true: o pedaço retirado sai como sólido próprio, citável por { op, id, parte: 'lente' }."],
      recuoDaLente: ['escalar', 'Com lente, quanto a volta dela entra no vão a partir da borda, em metro, para ficar além da perna da aba do friso; padrão 2,5 vezes a espessura da chapa, e 0 dá a lente do tamanho do vão.'],
      sentido: ['texto', "'+' ou '-': num corpo fechado, que a reta do eixo atravessa mais de uma vez (a frente e a traseira de uma carroceria vistas pela frente), corta só a camada vista desse lado do eixo, com o prisma parado entre ela e a seguinte; sem ele, a chapa atravessada duas vezes é recusada."],
      limpezaFina: ['booleano', "true: a limpeza da costura não torna lasca uma face de pele saudável e a face com três cantos alinhados se divide por uma diagonal (o vão que dobra uma quina pede); false: a limpeza de antes. Sem ele, true na vista por vetor oblíqua e false nos eixos x, y e z, para a malha de vãos já aceitos não mudar."],
      simetria: ['texto', "'x': o vão desenhado num lado do plano x = 0 sai também no outro, espelhado, na chapa simétrica (como a de subdivisao com simetria: 'x'), por exemplo { vista: 'y', simetria: 'x', contorno: { inicio: [0.12, -0.04], trechos: [...] } }. Na vista 'x' pede sentido, e o espelho corta o sentido oposto; na vista por vetor, o vetor com dx trocado de sinal. Sem ele, só o vão desenhado, mesmo na chapa com simetria."],
    },
    obrigatorios: ['origemId', 'chapa', 'contorno', 'vista'],
    passos: [
      ['subdivisao', { origemId: 1, vertices: ['g00', 'g01', 'g02', 'g10', 'g11', 'g12', 'g20', 'g21', 'g22'], faces: [['g00', 'g01', 'g11', 'g10'], ['g01', 'g02', 'g12', 'g11'], ['g10', 'g11', 'g21', 'g20'], ['g11', 'g12', 'g22', 'g21']], niveis: 2, espessura: 0.002 }],
      ['aberturaPorContorno', { origemId: 2, chapa: { origem: { op: 'subdivisao', id: 1 } }, vista: 'y', contorno: { inicio: [0.07, 0.08], trechos: [{ reto: [0.13, 0.08] }, { reto: [0.1, 0.13] }, { reto: [0.07, 0.08] }] } }],
    ],
    parametros: Object.fromEntries([0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => [`g${i}${j}`, [0.1 * i, i === 1 && j === 1 ? 0.01 : 0, 0.1 * j]]))),
    precondicoes: ['A chapa é um sólido fechado e orientado, que a reta do eixo da vista atravessa uma vez em cada ponto do contorno.', 'O contorno cabe inteiro dentro da chapa vista do eixo, não se cruza e fecha no início.'],
    limites: [
      'O corte é o subtrair do núcleo, depois da subdivisão: face que o corte não toca fica com id e cantos, face cortada fica com o id no maior pedaço, e a parede do vão ganha id novo no bloco do passo, depois dos pedaços. A costura deixa a borda sobre o polígono do contorno.',
      'Depois do corte, a aresta que toca a costura e mede menos de 1% da maior aresta das faces em volta, e o canto quase reto, são fundidos num ponto só (fica o ponto do contorno, e a malha fina em volta se move menos que isso); a face de pele que ainda sai fina se junta à vizinha quando o resultado sai convexo. A face que some era pedaço sem área, e a face de antes que some entra em consumidas.',
      'O bico vivo se mede contra a tangente dos trechos que o formam: com segmentos de menos, a corda do primeiro segmento abre ou fecha o bico, e acima de 2 graus de erro o passo grita com o piso de segmentosArco (ou segmentosSpline) que o deixa abaixo.',
      'Gritam, antes de mexer na malha: o contorno que não fecha, o que se cruza, o que sai da chapa vista do eixo, o que a chapa dobrada atravessa mais de uma vez, o que fica abaixo do piso do bico e o recuo da lente que o vão não comporta.',
      "A origem sem parte são as faces da chapa cortada, com a parede; parte: 'parede' só a parede; parte: 'lente' o pedaço retirado, com lente: true. O friso segue a borda de fora do vão por superficie: { op: 'aberturaPorContorno', id }.",
      'Dois vãos vistos do mesmo eixo: o contorno do segundo precisa de 0,3 mm ou mais de folga do furo do primeiro (a bateria de 2026-11-06 mediu); abaixo disso a limpeza funde vértices da borda do primeiro e o passo recusa com a medida, e o contorno que toca o furo ou entra nele recusa como contorno que cruza a borda da chapa. Vãos de vistas diferentes só precisam que o do segundo não toque o furo do primeiro visto do eixo dele.',
      'Com sentido, a camada cortada é a que fica de um lado do plano que passa entre as duas, medido nos pontos do contorno e numa grade dentro dele; a outra camada que passe desse plano fora do contorno recusa o vão pela borda, e a recusa diz o plano. A camada do meio de um corpo de três não se alcança.',
      'A limpeza da costura deixa a lasca que não acha como desfazer (na sela de flanco forte, uma face da parede ou da lente com quatro pontos alinhados) e a conta em limpeza.finasRestantes do registro, das faces que a booleana devolveu (limpeza.escopoDasFinas diz se foi o trecho recortado da vizinhança ou a chapa inteira); o gate de malha a acusa. O registro vizinhanca diz se o vão recortou o trecho e por qual caminho (via: direto, paredes soltas ou tubo absorvido, com facesDeTubo), ou o motivo de a booleana ter visto a chapa inteira.',
      'Vão que atravessa a emenda de duas chapas e contorno em três dimensões livre ficam de fora.',
      "Com simetria: 'x', o vão espelhado corta a chapa que o vão declarado deixou, no mesmo passo: a origem sem parte é a chapa com os dois vãos, parede e lente juntam os dois, borda é a do vão declarado e espelho.borda a do outro, e o friso da abertura segue as duas. O vão declarado cuja borda prevista na chapa fica a menos de 1 mm do plano x = 0, ou da espessura da chapa se ela for maior, recusa; na vista 'x' (ou no vetor só em x) a chapa sem o outro lado do plano também recusa, e a simetria sai.",
    ],
  },
  limparLascas: {
    intencao: 'Tirar de uma seleção as faces finas que uma booleana deixou, sem criar vértice nem face e sem mover a superfície além da tolerância.',
    campos: {
      sel: ['selecao', "As faces a limpar, em geral { origem: { op: 'subtrair', id } } logo depois da booleana."],
      tolerancia: ['escalar', 'O quanto a superfície pode sair do lugar, na unidade da peça (0,00001 numa receita em metro).'],
      limite: ['escalar', 'Razão área / maior aresta² abaixo da qual a face é lasca; padrão 0,003.'],
      areaMinima: ['escalar', 'Área, na unidade da peça ao quadrado, abaixo da qual a face é lasca mesmo bem proporcionada (a que a medida de contatos não triangula); padrão 4e-9 vezes o quadrado da meia diagonal da caixa da seleção.'],
    },
    obrigatorios: ['sel', 'tolerancia'],
    passos: [
      ['cubo', { origemId: 1, lado: 1 }],
      ['cubo', { origemId: 2, lado: 1, em: [0.5, 0.5, 0.5] }],
      ['subtrair', { origemId: 9, solidos: [{ origem: { op: 'cubo', id: 1 } }, { origem: { op: 'cubo', id: 2 } }] }],
      ['limparLascas', { sel: { origem: { op: 'subtrair', id: 9 } }, tolerancia: 0.00001 }],
    ],
    precondicoes: ['Vem depois da booleana ou do arredondarCostura cujas faces a seleção cita.'],
    limites: [
      'Troca a diagonal, colapsa a aresta curta ou junta a lasca à vizinha, só dentro da tolerância e com a malha fechada; a que ficar vai para o aviso lascasRestantes.',
      'Não desfaz a lasca que já vinha da entrada (a tira de 0,2 mm de uma concordância de raio 3): ela é do passo da chapa.',
    ],
    diagnosticos: [{ quando: 'O aviso lascasRestantes diz que ficaram faces finas.', acao: 'Rode npm run malha:lascas na receita: a lista traz a parte e o passo de cada uma.' }],
  },
  divisaoPorContorno: {
    intencao: 'Dividir uma chapa em partes pelo contorno desenhado numa vista: as faces são cortadas na curva e a região de dentro vira parte nova, sem sair da peça.',
    campos: {
      chapa: ['selecao', "Seleção das faces que a divisão corta, como { origem: { op: 'subdivisao', id } }."],
      contorno: ['objeto', 'O contorno da parte, { inicio: [u, v], trechos: [...] } de curva2d, em metros no plano da vista, em qualquer sentido.'],
      vista: ['eixoOuVetor3', "O eixo ao longo do qual o contorno é projetado, como na aberturaPorContorno: na 'y' o ponto [u, v] é [x, z], na 'x' é [z, y] e na 'z' é [x, y]; ou um vetor [dx, dy, dz]."],
      nome: ['texto', 'Nome da parte nova, a região de dentro do contorno.'],
      material: ['texto', 'Material da parte nova, de MATERIAIS.'],
      substituir: ['booleano', 'true: a região de dentro sai da parte que já tinha.'],
      sentido: ['texto', "'+' ou '-': no corpo que a reta do eixo atravessa mais de uma vez, divide só a camada vista desse lado."],
      encaixe: ['escalar', 'Fração da aresta (0 a 0,25, padrão 0,05) abaixo da qual o corte usa o vértice ou a aresta que já existe em vez de criar um vértice ao lado; a borda se afasta do contorno no máximo essa fração da maior aresta do triângulo.'],
      segmentosArco: ['inteiro', 'Segmentos por quarto de volta nos arcos e nas concordâncias do contorno (padrão 4).'],
      segmentosSpline: ['inteiro', 'Segmentos por vão de spline do contorno (padrão 8).'],
    },
    obrigatorios: ['chapa', 'contorno', 'vista', 'nome'],
    passos: [
      ['subdivisao', { origemId: 1, vertices: ['g00', 'g01', 'g02', 'g10', 'g11', 'g12', 'g20', 'g21', 'g22'], faces: [['g00', 'g01', 'g11', 'g10'], ['g01', 'g02', 'g12', 'g11'], ['g10', 'g11', 'g21', 'g20'], ['g11', 'g12', 'g22', 'g21']], niveis: 2, espessura: 0.002 }],
      ['divisaoPorContorno', { chapa: { origem: { op: 'subdivisao', id: 1 } }, vista: 'y', nome: 'painel', contorno: { inicio: [0.07, 0.08], trechos: [{ reto: [0.13, 0.08] }, { reto: [0.1, 0.13] }, { reto: [0.07, 0.08] }] } }],
    ],
    parametros: Object.fromEntries([0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => [`g${i}${j}`, [0.1 * i, i === 1 && j === 1 ? 0.01 : 0, 0.1 * j]]))),
    precondicoes: ['O contorno cai inteiro sobre a chapa vista do eixo, não se cruza e não toca nem cruza a borda da chapa nem a parede de um vão.'],
    limites: [
      'A superfície não muda: cada vértice novo fica sobre uma aresta ou sobre um triângulo de antes. A face que o contorno não toca fica com id e cantos, a cortada fica com o id no maior pedaço, e os outros pedaços e os vértices ganham id no bloco do passo. Quem cita a face cortada por origem recebe os pedaços dela, em qualquer gerador, e a seleção pela origem continua cobrindo o objeto inteiro. A face que o contorno só encosta, pelas arestas, fica com id e cantos.',
      'A chapa fechada (com espessura) é cortada nas duas peles da camada. A borda se afasta do contorno no máximo a fração do encaixe da maior aresta do triângulo de antes por onde passa (com faces quadradas, a diagonal).',
      'Gritam, antes de mexer na malha: o contorno que se cruza, o ponto fora da chapa, o que toca ou cruza a borda ou a parede de um vão, a chapa atravessada mais de uma vez sem sentido, o contorno que cabe numa face só, o espinho pelo mesmo vértice, o contorno que corta uma aresta da costura de uma booleana (divida antes dela, ou desloque o contorno), o bico mais estreito que o encaixe (a ponta de até duas vezes o encaixe é aparada sem recusa), o pedaço abaixo do limite de face fina (com a medida) e a região que já é de outra parte sem substituir.',
    ],
    diagnosticos: [{ quando: 'O passo grita que o corte deixaria um pedaço fino.', acao: 'Aumente o encaixe ou desloque o contorno uma fração de milímetro; a mensagem diz a face e o lugar.' }],
  },
  cortarPorPlano: {
    intencao: 'Cortar a malha inteira por um plano e ficar com um lado ou com os dois, cada lado fechado por uma tampa no plano e com nome de parte.',
    campos: {
      ponto: ['vetor3', 'Um ponto do plano.'],
      normal: ['vetor3', "Normal do plano, não nula; o lado 'acima' é para onde ela aponta."],
      ficar: ['texto', "'acima', 'abaixo' ou 'ambos'."],
      nomes: ['objeto', "{ acima, abaixo }: nome de parte de cada lado que fica; obrigatório para os dois lados com ficar 'ambos'."],
    },
    obrigatorios: ['ponto', 'normal', 'ficar'],
    passos: [
      ['cubo', { origemId: 1, larg: 1, alt: 1, prof: 1 }],
      ['cortarPorPlano', { ponto: [0, 0.1, 0], normal: [0, 1, 0], ficar: 'ambos', nomes: { acima: 'superior', abaixo: 'inferior' } }],
    ],
    precondicoes: ['A malha do estado é fechada e orientada, e cada face que o plano cruza é convexa.'],
    limites: [
      'A face inteira de um lado fica com id, cantos e atributos; a face cruzada fica com o id no lado que sobra (o de cima, com ficar ambos) e o pedaço do outro lado ganha id novo com os mesmos atributos, fora das listas de origem. Cada laço do corte vira uma face de tampa por lado, sem material.',
      "Com ficar 'ambos' as partes são cascas separadas: os vértices sobre o plano são duplicados para a de baixo.",
      'Gritam, antes de mexer na malha: a malha aberta, a face cruzada não convexa, o laço dentro de outro laço (corte com furo no plano) e o plano que não deixa nada do lado que fica.',
    ],
    diagnosticos: [{ quando: 'O passo grita que a face cruzada não é convexa.', acao: 'Divida a face antes do corte, ou desloque o plano para não cruzá-la.' }],
  },
  aparar: {
    intencao: 'Aparar um sólido pelo lado de dentro de uma ou mais chapas subdivididas, deixando-o a uma folga da pele de dentro delas.',
    campos: {
      origemId: ['origemId', 'Identidade obrigatória do resultado.'],
      solido: ['selecao', 'O sólido fechado a aparar.'],
      chapa: ['origem', "A subdivisão { op: 'subdivisao', id }, ou uma lista delas (o molde é a união); vale a superfície que o passo guardou, mesmo depois de uma booleana cortá-la."],
      folga: ['escalar', 'Distância, maior ou igual a zero, entre a pele de dentro da chapa e o sólido aparado, na unidade da peça.'],
      fecha: ['objeto', "{ eixo: 'x'|'y'|'z', em }, o plano da tampa que fecha a abertura maior da chapa; uma lista, um plano por chapa."],
      limpar: ['escalar', 'true (o padrão), false ou a tolerância: as faces finas e de área nula que o corte deixa saem por limparLascas dentro do passo; true usa 6e-6 da diagonal do sólido.'],
    },
    obrigatorios: ['origemId', 'solido', 'chapa', 'folga', 'fecha'],
    passos: [
      ['subdivisao', { origemId: 1, vertices: [[-0.5, 0, -0.5], [0.5, 0, -0.5], [0.5, 0, 0.5], [-0.5, 0, 0.5], [-0.4, 1, -0.4], [0.4, 1, -0.4], [0.4, 1, 0.4], [-0.4, 1, 0.4]], faces: [[0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0], [4, 7, 6, 5]], niveis: 2 }],
      ['cubo', { origemId: 2, larg: 1.2, alt: 0.9, prof: 1.2, em: [0, -0.2, 0] }],
      ['aparar', { origemId: 3, solido: { origem: { op: 'cubo', id: 2 } }, chapa: { op: 'subdivisao', id: 1 }, folga: 0.05, fecha: { eixo: 'y', em: 0 } }],
    ],
    precondicoes: ['O sólido é fechado; a chapa tem ao menos uma borda.'],
    limites: [
      'O molde é a pele de dentro deslocada por folga (a esquadria da espessura), com paredes retas até o plano da abertura de maior área e uma tampa plana em cada vão; o resultado é a interseção, com a identidade da intersectar. A origem {op:\'aparar\', id} cita as faces do sólido e as da pele nova.',
      'Recusa a chapa sem borda, o plano que a borda passa de mais que o deslocamento e a folga que passa do raio local.',
    ],
  },
  pesar: { intencao: 'Atribuir peso de osso a vértices, escolhidos por seleção ou por IDs posicionais.', campos: { osso: ['texto', 'Nome em ESQUELETO.'], peso: ['escalar', 'Peso acumulado.'], substitui: ['booleano', 'true: apaga os pesos anteriores dos vértices antes de pesar; sem ele o peso acumula.'], [selecao[0]]: ['selecao', 'Seleção de um ou mais vértices (os cantos de uma face ou aresta entram). Seleção vazia grita.'], vs: ['listaInteiros', 'Vértices afetados (legado); não misture com sel.'], faces: ['listaInteiros', 'Faces cujos vértices são afetados (legado); não misture com sel.'] }, obrigatorios: ['osso'], passos: cuboBase([['pesar', { osso: 'raiz', sel: { tudo: true }, peso: 1 }]]), esqueleto: { ossos: [{ nome: 'raiz' }] }, precondicoes: ['Declare vs/faces ou sel, nunca os dois.'] },
  subdivisao: { intencao: 'Gerar superfície Catmull-Clark com vincos a partir de uma gaiola de vértices e faces.', campos: { [origemId[0]]: origemId.slice(1), vertices: ['lista', 'Vértices da gaiola: nome de ponto de PARAMS (cada nome uma vez), que faces, vincos, cantos e medidas citam, ou [x,y,z] anônimo. A gaiola de uma chapa longa vem de gaiolaPorEstacoes (grade de estações e colunas), a de uma carroceria definida por feições vem de gaiolaPorRede (curvas nomeadas e os retalhos que elas fecham) e a de uma superfície varrida (saia, borda, friso largo, moldura de arco) vem de gaiolaVarrida (uma seção ao longo de um trilho), que devolvem vertices, faces, vincos e cantos (e medidas, as duas primeiras) já em nomes.'], faces: ['lista', 'Faces da gaiola, cada uma a lista dos nomes de ponto em sentido anti-horário visto de fora; o índice de vértice só serve à gaiola anônima.'], vincos: ['lista', "Vincos nomeados {nome, pontos, nitidez, raio?}: pontos é a sequência de nomes de ponto ao longo das arestas da gaiola (repita o primeiro no fim para fechar), e nitidez vai de 0 (liso) a 1 (vivo), ou 'viva'; a nitidez n vira 10 n² níveis de Catmull-Clark, como o vinco do Blender. `raio` (opcional, em metro: número, { de, ate } ou um por ponto) é o raio pedido que as colunas de apoio da gaiola realizam; não muda a geometria e fica salvo para a medida do raio."], cantos: ['listaTextos', 'Nomes de ponto da gaiola que ficam como canto vivo.'], niveis: ['inteiro', 'Níveis de refinamento, 0 a 6.'], borda: ['texto', "'suave' (padrão) ou 'cantos'."], compartilha: ['listaTextos', "Nomes de ponto que esta gaiola divide de propósito com a de um passo `subdivisao` anterior. Sem a declaração, o nome que já é vértice de outro passo recusa o passo, porque duas gaiolas com o mesmo nome de ponto leem a mesma posição."], simetria: ['texto', "'x': a gaiola é a metade x >= 0 e é espelhada antes de subdividir, com a costura lisa."], costuraExata: ['booleano', "Com simetria: 'x', true põe a costura em x = 0 exato, na superfície e na face interna da espessura (sem ele, a face interna fica a 1e-19 m do plano e a solda pelo plano não a acha), por exemplo { simetria: 'x', espessura: 0.002, costuraExata: true }. Padrão false, para a malha das peças aceitas não mudar."], juntar: ['booleano', "true: depois do último passo da receita, os filhos coplanares de cada face da gaiola viram uma face só, nas peles externa e interna (ou na superfície, sem espessura), e sai o vértice que só duas faces juntadas usam. Junta só o grupo que nenhum passo tocou (os filhos existem todos com o vs que este passo entregou, são coplanares a 1e-6 mm, têm os mesmos atributos, a união tem um laço só e nenhuma outra face nem a receita usa os vértices de dentro: curva declarada, peso de osso, destino de fusão); a abertura, o friso e a booleana veem a malha uniforme de sempre, e a face que um deles cortou fica como está. O resumo por pele, com o motivo de cada grupo que não juntou, fica em chapas[].juncao do neutro. Exige niveis maior que zero. Padrão false, para a malha das peças aceitas não mudar."], medidas: ['lista', "Cotas da gaiola: o nome de ponto é cota exata, por onde a superfície limite passa; { ponto, peso } é cota que a superfície aproxima por mínimos quadrados, sem passar por ela, com os pontos em volta presos perto da gaiola declarada (peso 1 pesa o desvio à cota igual ao deslocamento de um ponto da gaiola; quanto maior, mais perto da cota). Os pontos não citados ficam onde foram declarados. Com pesoPadrao, o nome sozinho ganha o peso dele, e a cota exata é { ponto, exata: true }."], pesoPadrao: ['escalar', "Peso das medidas escritas só com o nome de ponto, para a gaiola cujos pontos vêm de leitura de imagem: a cota lida que passa exata por cada ponto copia o erro de leitura em rugas, e com o peso a superfície se aproxima delas (peso 1 serve). Sem pesoPadrao, o nome sozinho é cota exata. A cota de projeto que a peça precisa acertar se escreve { ponto, exata: true }, e a declaração de um ponto (peso ou exata) vence o padrão."], espessura: ['escalar', 'Espessura da chapa: a superfície subdividida vira a face externa, a interna fica a esta distância e a parede fecha as bordas livres e os vãos; o resultado é sólido fechado.'], lado: ['texto', "Com espessura: 'contraNormal' (padrão) põe o material contra a normal das faces, para dentro quando elas são anti-horárias vistas de fora; 'normal' põe a favor. A superfície declarada é sempre a face externa."], liso: ['escalarOuFalso', 'Ângulo em graus do sombreamento liso das faces geradas (padrão 30): aresta com diedro maior que ele divide a sombra, como o passo liso com angulo; false deixa as faces chapadas. Só a marca de sombra muda, nunca a malha.'], quebraNosVincos: ['texto', "Onde a sombra lisa se divide qualquer que seja o ângulo: 'vivos' (padrão), nas arestas que descendem de vinco vivo, que continua dobra nas pontas onde o diedro cai abaixo do ângulo; 'todos', também nos vincos de nitidez fracionária; 'nenhum', só pelo ângulo."], grupos: ['lista', "Grupos de faces da gaiola, {nome, pontos}: pontos é a lista de nomes de ponto da gaiola, e o grupo é o conjunto das faces da gaiola cujos pontos estão todos nela. A origem do passo cita o grupo em `parte` ({ op: 'subdivisao', id, parte: nome }), e a seleção de `parte` recorta a superfície refinada pela gaiola e não por caixa. Só sem espessura e sem simetria; o nome não pode ser externa, interna nem borda. A gaiolaPorLacos devolve os grupos prontos (grupos: [{ nome, lacos: [de, ate], trechos }]) em passo.grupos."], curvas: ['lista', "Curvas declaradas da gaiola, {nome, pontos, continuidade?}: pontos é a sequência de nomes de ponto ao longo das arestas, e continuidade, 'G1' ou 'G2', a que a rede declarou. Só marca: o neutro da chapa (`chapas[k].curvas`) ganha a cadeia dos vértices que descendem de cada curva, também a espelhada, para a medida da emenda ler a curva e não a borda das partes; a malha não muda. A gaiolaPorRede com marcarCurvas: true as devolve em passo.curvas."], regularizacao: ['objeto', "Com medidas, { tipo: 'variacaoDeCurvatura', onda? } troca, no ajuste das cotas, o custo do deslocamento de cada ponto da gaiola pela variação da curvatura normal da superfície limite entre pontos vizinhos da gaiola: a curva de cota exata deixa de ser crista de curvatura contra o miolo, e o ponto sem cota vai para onde a curvatura varia menos. A esfera, o cilindro e o plano têm energia nula. Cada ponto anda só na normal do limite (a cota exata também nas tangentes), e a conta é refeita quatro vezes, cada uma sobre a gaiola da anterior. onda é o comprimento, em metro, em que a energia e a cota de peso 1 pesam o mesmo (padrão: quatro passos da gaiola, a mediana das arestas; fora de 2 a 64 passos, recusa), por exemplo { medidas: ['g11'], regularizacao: { tipo: 'variacaoDeCurvatura', onda: 0.2 } }. Todo ponto da gaiola passa a ser incógnita do ajuste, e a quina declarada (vinco, canto), a borda livre e o vértice extraordinário ficam sem termo próprio. Experimental: a subdivisão com ele custa 1,8 vezes a de sem ele (medido numa lataria de 2.161 a 5.162 pontos na meia gaiola), e ele ainda não serve a receita. Sem o argumento, o ajuste é o de sempre. A gaiolaPorRede com alisarSuperficie o devolve em passo.regularizacao."] }, obrigatorios: ['vertices', 'faces'], passos: [['subdivisao', { vertices: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], faces: [[0, 3, 2, 1]], niveis: 1 }]], limites: ['Sem espessura, é a superfície da gaiola, aberta se a gaiola for aberta; com espessura, é sólido fechado, com as partes externa, interna e borda citáveis por origem.', 'A regra é a do OpenSubdiv no modo uniforme, sem projeção na superfície limite; confere com o Subdivision Surface do Blender com use_limit_surface desligado.', 'Sem medidas, a superfície aproxima a gaiola e não passa pelos pontos; com medidas, só os pontos marcados passam pela superfície limite, e todo vértice da malha entregue vai ao seu ponto limite, de modo que a cota é vértice da malha.', 'Medidas que a superfície limite não separa, ou que movem a gaiola mais de 100 vezes o erro do alvo, gritam com os nomes dos pontos, com peso ou exatas. No sistema singular os nomes são todos os pontos presos na dependência (a base inteira do núcleo), os mesmos em qualquer ordem dos pontos. Com só medidas com peso, sem exata e sem regularizacao, o ganho é limitado por uma cota (a de Varah) sem resolver o sistema por medida, e só a cota acima de 100 faz a conta exata. Com regularizacao e sem exata, o ganho é a estimativa de Hager e Higham, uma soma que o sistema atinge e por isso nunca acima do exato (ganhoEstimado: true), e só a estimativa acima de 10 faz a conta exata.', 'A medida com peso não passa pela cota: o desvio que sobra cai com o peso. O ajuste é esparso e determinístico, bit a bit: o Cholesky com ordenação de grau mínimo quando não há exata, o complemento de Schur quando há exatas e peso, e, quando todas são exatas, o LU esparso que repete a eliminação densa bit a bit, porque esse caminho guarda a saída das fixtures. Medido numa gaiola de prova: com 10.795 incógnitas, toda medida com peso, o ajuste leva 1,8 s; com exatas e peso o ganho exato custa uma resolução por medida, e 3.577 incógnitas com uma exata em cada nove levam 4,6 s.', 'Dado lido de imagem entra com peso: use pesoPadrao (ou leitura na gaiolaPorEstacoes e na gaiolaPorRede) e deixe exata só a cota de projeto.',
      'gaiolaVarrida (procedural/nucleo/gaiola-varrida.js) monta a gaiola de uma seção [u, v], em mm, varrida ao longo de um trilho de segmentos de reta e arco (ou polilinha): as estações são cortes por distância, por fração, por altura ou por cilindro, a ponta pode ser cortada numa altura, o alargamento combina pelo máximo uma segunda superfície em volta de um cilindro, a borda de baixo pode ser rolada, o topo fica aberto e remover tira células pelo nome; devolve vertices, faces, vincos, cantos e pontos (em metro) no formato do passo, e dado ruim grita com o campo.',
      'gaiolaPorRede (procedural/nucleo/gaiola-por-rede.js) monta a gaiola de curvas de feição nomeadas, em mm, e dos retalhos de três a oito lados que elas fecham: as arestas seguem as curvas, o interior é Coons alisado pela normal, os retalhos de três e cinco lados têm um centro extraordinário declarado, a curva vinco vira vinco nomeado e linha(curva) dá a linha nomeada do friso; a curva precisa passar por nós declarados, e a densidade sai de um passo e das divisões que o retalho declara. Com alisarCurvas: { tolerancia, toleranciaPorCurva: { curva: mm } } (mm, 1 por padrão) o ruído dos pontos-chave das curvas digitadas ponto a ponto sai antes de montar a gaiola, pelo resíduo do ajuste polinomial local (a quinta diferença no parâmetro da corda), com os nós fixos bit a bit, nenhum ponto além da tolerância (e da silhueta: { vista, tolerancia }, se declarada), x >= 0 na simetria em x e o deslocamento de cada ponto em alisamentoDasCurvas. A curva de curvatura variável fica onde está quando a amostragem a acompanha: a clotoide, a senoide, a hélice, a seção em quarto de elipse e a elipse com o raio da ponta em sete espaçamentos andam menos de 0,3 mm; a feição que muda num comprimento da ordem do espaçamento (a ponta da elipse de 2000 por 600 com ponto a cada 100 mm) não se distingue do ruído e anda até a tolerância, e pede pontos mais juntos, pontosDuros ou toleranciaPorCurva nela; o círculo pede uns 16 pontos por volta. A curva que bate na tolerância ou anda mais que metade dela sai em avisos (alisamentoNoLimite, alisamentoAndou). Com continuidade: "G1" numa curva compartilhada por dois retalhos a emenda tem tangente comum e a curvatura de cada lado livre: as curvas que a atravessam se juntam no nó com a mesma tangente, a saída emendas traz o ângulo e a razão de curvatura medidos, e a declaração que move a gaiola além de limitesDaEmenda.tolerancia (1 mm) avisa; declare-a por curva, onde a emenda importa ao reflexo, porque em todas as curvas de uma lataria ela soltou saltos de curvatura que o alisamento espalhava. A "G2" é experimental e avisa: muda a forma de toda superfície de dupla curvatura. O vértice extraordinário fica no máximo G1. Com alisarSuperficie: true (ou { onda: mm }) o passo sai com regularizacao e o ajuste das cotas usa a variação da curvatura normal da superfície limite: a curva de cota exata deixa de ser crista de curvatura contra o miolo; o miolo dos retalhos de quatro lados é preenchido pelas curvas vizinhas (a mistura de cada direção usa, de cada lado, a curva seguinte da rede, pelo retalho de quatro lados vizinho; sem a opção o preenchimento é o de sempre), fica sem o alisamento pela normal e tem a cota de peso 0,003 (interior declarado junto troca o peso, e interior: false é recusado); a saída ganha preenchimento, que diz de cada lado se a curva vizinha entrou e, se não, por quê (node tools/modelar/preenchimento-da-rede.mjs <receita> mede qualquer receita com a opção ligada só para medir); a onda vale de 2 a 64 passos da gaiola. Não vale junto com liso nem com curva com continuidade. É experimental e ainda não serve a receita: a forma que ela dá ainda não passou pela prova numa lataria inteira, e o miolo passa a depender da curva seguinte do retalho vizinho, cujo ruído entra nele; o vizinho estreito (a corda que atravessa o retalho acima de 4 vezes a corda até a curva seguinte dele) não entra, porque amplificaria o desvio dessa curva, e a curva com vinco por nome de PARAMS corta o vizinho qualquer que seja o valor. Na chapa lateral de prova a opção deixa dois dos dez retalhos mais longe da forma que sem ela (0,476 contra 0,456 mm e 0,464 contra 0,443). No quarto traseiro de uma lataria, medido como diagnóstico com a energia anterior, ela tirou laços da zebra do quarto e os pôs na porta, no ombro e na tampa, e afastou a chapa até 4,7 mm da pele com a onda padrão (8,6 com 400 mm), porque achata a feição desenhada do comprimento da onda. A curva que sai da forma entre os pontos-chave continua cota exata e deixa crista junto dela: o remédio é o ponto-chave a mais.', 'Vinco e canto por índice gritam com a forma nomeada; par de pontos do vinco que não é aresta da gaiola, ponto inexistente e nome de vinco repetido gritam com os nomes.', 'As faces saem lisas a 30 graus com quebra de sombra nos vincos vivos (face.quebras, que a bancada respeita); o rasterizador das vistas da receita desenha toda face chapada.', 'Com espessura, a espessura que passa do raio de curvatura local do lado do material grita com os pontos nomeados mais perto; no vinco vivo esse raio é a largura da faixa de faces ao lado dele e cai pela metade a cada nível. Partes distantes da chapa a menos de uma espessura uma da outra não são conferidas.'] },
};

/* ARGUMENTOS ESSENCIAIS por operação, em tabela fora do contrato de uso (o contrato entra na assinatura do registro e no
   catálogo gerado). `essenciais`: cada entrada é um campo, ou uma lista de campos dos quais ao menos um precisa vir; a recusa
   de ausência só vale para argumento SEM padrão. As primitivas têm padrão travado em teste (`raio` 0,5, `altura` 1, `lado` 1,
   `lados` 8...), então declaram em `comPadrao` o que tem padrão e não recusam a ausência. `positivos`: campos numéricos que,
   quando VÊM, precisam ser maiores que zero; é o que o despacho recusa. `semEssenciais`: o motivo de a operação não ter nenhum.
   `prof` do cubo é `diferentesDeZero`, e não positivo, porque o passo 21 de `carro-esportivo-sedan` escreve `prof` negativo (cubo
   espelhado em z, que não dá o mesmo neutro com `prof` positivo). `minimos`: o menor valor que o campo aceita quando vem (`lados` 3). `tools/gates/argumentos-essenciais.mjs` confere que toda operação do núcleo
   sem argumento obrigatório de schema aparece aqui. */
const ESSENCIAIS = {
  cubo: { comPadrao: { lado: 1, larg: 1, alt: 1, prof: 1 }, positivos: ['lado', 'larg', 'alt'], diferentesDeZero: ['prof'] },
  cilindro: { comPadrao: { raio: 0.5, altura: 1, lados: 8 }, positivos: ['raio', 'altura'], minimos: { lados: 3 } },
  esfera: { comPadrao: { raio: 0.5, aneis: 6, lados: 8 }, positivos: ['raio'], minimos: { aneis: 2, lados: 3 } },
  cone: { comPadrao: { raio: 0.5, altura: 1, lados: 8 }, positivos: ['raio', 'altura'], minimos: { lados: 3 } },
  plano: { comPadrao: { largura: 1, profundidade: 1, seg: 1 }, positivos: ['largura', 'profundidade'], minimos: { seg: 1 } },
  chamferBox: { comPadrao: { lado: 1, larg: 1, alt: 1, prof: 1, chanfro: 0.1 }, positivos: ['lado', 'larg', 'alt', 'prof', 'chanfro'] },
  moveV: { semEssenciais: 'o vértice ausente é recusado pela própria operação; `d` ausente é deslocamento zero, lei do moveV/moveF/moveA travada em tools/oficina/oficina.test.ts' },
  extruda: { semEssenciais: 'a face ausente é recusada pela própria operação; `dist` ausente vale 0, padrão antigo que as receitas podem usar' },
  mescla: { semEssenciais: 'o destino ausente é recusado pela própria operação (destino inexistente), e sem origens a mescla não faz nada' },
  moveF: { semEssenciais: 'a face ausente é recusada pela própria operação; `d` ausente é deslocamento zero, lei do moveV/moveF/moveA' },
  moveA: { semEssenciais: 'a aresta ausente é recusada pela própria operação; `d` ausente é deslocamento zero, lei do moveV/moveF/moveA' },
  vira: { semEssenciais: 'a face ausente é recusada pela própria operação (face inexistente)' },
  apagaFace: { semEssenciais: 'a face ausente é recusada pela própria operação (face inexistente)' },
  displace: { semEssenciais: 'amplitude, frequencia e semente têm padrão documentado (0,1; 1; 0)' },
  transladar: { semEssenciais: '`d` ausente é translação zero, lei do transladar travada em tools/oficina/oficina.test.ts; `por` e outras chaves erradas já são recusadas como argumento desconhecido' },
  pincel: { semEssenciais: 'sem sel pinta tudo, e sem cor limpa a cor; ambos são usos válidos' },
  solido: { semEssenciais: 'sem sel marca todas as faces, que é o uso comum' },
  liso: { semEssenciais: 'sem sel e sem angulo liga o sombreamento liso em todas as faces, que é o uso comum' },
};

for (const [nome, { essenciais = [], positivos = [], comPadrao = {}, diferentesDeZero = [], minimos = {}, semEssenciais = null }] of Object.entries(ESSENCIAIS)) {
  const campos = definicoes[nome]?.campos ?? {};
  for (const campo of [...essenciais.flat(), ...positivos, ...diferentesDeZero, ...Object.keys(minimos), ...Object.keys(comPadrao)]) {
    if (!Object.hasOwn(campos, campo)) throw new TypeError(`essenciais de '${nome}' cita o campo '${campo}', que não está nos campos`);
  }
  if (semEssenciais && (essenciais.length || positivos.length)) throw new TypeError(`'${nome}' declara essenciais e diz que não tem`);
}

/** Os essenciais de uma operação do núcleo, ou null quando a tabela não a conhece. A forma é `{ essenciais, positivos, comPadrao, semEssenciais }`, com as entradas de `essenciais` sempre em lista. */
export function essenciaisDaOperacao(nome) {
  const bruto = Object.hasOwn(ESSENCIAIS, nome) ? ESSENCIAIS[nome] : null;
  if (!bruto) return null;
  return congelar({
    essenciais: (bruto.essenciais ?? []).map((entrada) => (Array.isArray(entrada) ? [...entrada] : [entrada])),
    positivos: [...(bruto.positivos ?? [])],
    comPadrao: { ...(bruto.comPadrao ?? {}) },
    diferentesDeZero: [...(bruto.diferentesDeZero ?? [])],
    minimos: { ...(bruto.minimos ?? {}) },
    semEssenciais: bruto.semEssenciais ?? null,
  });
}

/** Os nomes das operações que a tabela cobre, para o gate. */
export function operacoesComEssenciais() { return Object.keys(ESSENCIAIS); }

const contratos = Object.fromEntries(Object.entries(definicoes).map(([nome, definicao]) => [
  nome,
  criarContratoUsoOperacao(nome, definicao),
]));

export function usoDaOperacao(nome) {
  return contratos[nome] ?? null;
}

export function usosDasOperacoes() {
  return congelar(Object.fromEntries(Object.entries(contratos)));
}
