/* tabela.js — a tabela de classificação do exportador de receita: por operação do núcleo, se ela cabe direto no vocabulário do
   contrato versão 0 do consumidor (o `nos`), se o exportador a traduz sozinho, ou se é pendência para a IA reescrever a receita.

   É dado declarado e geral: a tabela não conhece peça, família nem objeto. Ela classifica só as operações que a primeira peça medida
   usa e cresce quando outra peça trouxer operação nova; a operação que ela não conhece grita, com o nome (`classificar.js`).

   O contrato versão 0 ainda não foi escrito (fatia 2 do plano `2026-12-21-exportar-receita-para-o-nos`); os grupos abaixo são os que
   o plano e o `nos` combinaram para ele, e o que fica fora. */

export const CLASSES = Object.freeze(['cabe-direto', 'traducao-automatica', 'pendencia']);

/* a operação que nomeia uma peça: cada passo dela, com as faces que tocou, é uma peça para as condições medidas */
export const OPERACAO_QUE_NOMEIA_PECA = 'parte';

/* os sete grupos do vocabulário alvo, pela chave que as entradas citam */
export const GRUPOS_DO_CONTRATO_V0 = Object.freeze({
  geradoras: 'geradoras de superfície em forma fechada: extrusão, revolução, varredura por trilho, transição entre perfis, casca com espessura',
  perfis: 'perfis 2D de retas, arcos e curvas de grau limitado, com quinas marcadas',
  deformadores: 'deformadores em forma fechada: curvar, afilar, torcer, abaular, chanfro ou arredondamento definidos no perfil',
  recortes: 'recortes no domínio da superfície e corte por semiplano',
  repeticao: 'repetição e simetria',
  material: 'material como escolha por peça',
  malhaExplicita: 'malha explícita declarada',
});

/* o que fica fora do vocabulário, pela chave que as entradas citam */
export const FORA_DO_CONTRATO_V0 = Object.freeze({
  booleanaGeral: 'booleana geral entre sólidos',
  esculturaLivre: 'escultura livre',
  simulacao: 'operação por simulação',
  iteracaoPeloDado: 'iteração que depende do dado',
  codigoArbitrario: 'código arbitrário',
});

/* Por nome de operação do registro. `classe` é a de sempre; `excecoes` troca a classe quando uma condição medida vale (as condições
   são as de `CONDICOES`, em `classificar.js`), com o motivo e a reescrita sugerida da pendência. `justificativa` é uma linha. */
export const TABELA_POR_OPERACAO = Object.freeze({
  parte: Object.freeze({
    classe: 'traducao-automatica',
    grupo: 'material',
    justificativa: 'a parte nomeia as faces de um pedaço já gerado; o exportador sabe quais passos geraram essas faces e as agrupa na peça nomeada do contrato, sem a seleção por raio, que o consumidor não executa',
  }),
  material: Object.freeze({
    classe: 'cabe-direto',
    grupo: 'material',
    justificativa: 'o material dado à peça inteira é a escolha por peça do contrato, com o mesmo nome e a mesma entrada de MATERIAIS',
    excecoes: Object.freeze([Object.freeze({
      condicao: 'material-em-parte-da-peca',
      classe: 'pendencia',
      motivo: 'o material cobre só parte das faces de uma peça (o pedaço que um passo `parte` nomeou), e o contrato dá material por peça inteira',
      reescrita: 'separe essas faces numa peça própria, gerada pela operação que as faz e com o material dela, ou dê o material à peça inteira',
    })]),
  }),
  solido: Object.freeze({
    classe: 'traducao-automatica',
    grupo: 'perfis',
    justificativa: 'a marca de face plana no render vira a quina marcada do perfil de cada geradora, que o exportador escreve pela peça marcada',
  }),
});

/* Por categoria do registro, para a operação sem entrada própria. A extensão nativa é código do repositório que o consumidor não roda:
   a peça que ela faz tem de sair de operações do vocabulário. A casca, que é extensão hoje e é geradora do vocabulário, ganha entrada
   própria em TABELA_POR_OPERACAO quando uma peça medida a usar. */
export const TABELA_POR_CATEGORIA = Object.freeze({
  extensao: Object.freeze({
    classe: 'pendencia',
    fora: 'codigoArbitrario',
    justificativa: 'a extensão nativa é código do repositório que emite a malha; o consumidor executa só o vocabulário do contrato',
    motivo: 'extensão nativa: código arbitrário, fora do vocabulário do contrato',
    /* a reescrita é de geometria: soma as sugestões pela técnica que o PLANO declara para a parte */
    comTecnica: true,
    reescrita: 'reescreva a peça com as operações do vocabulário (geradoras, perfis, deformadores, recortes, repetição e simetria), uma peça por parte',
  }),
});

/* A reescrita sugerida pela técnica que o PLANO da receita declara para a parte (`PLANO.partes[].tecnica`): cada termo, sem acento e em
   minúsculas, que aparece no texto da técnica soma a sua sugestão. É ajuda para a IA; quem decide a reescrita é ela, com rodada e
   crítico. */
export const REESCRITA_POR_TECNICA = Object.freeze([
  Object.freeze({ termos: ['intersecao das vistas', 'intersecao pelas vistas'], reescrita: 'a interseção pelas vistas vira varredura de seções: transição entre perfis ao longo do comprimento, com cada seção tirada das vistas na estação dela' }),
  Object.freeze({ termos: ['unidas', 'uniao'], reescrita: 'a união entre sólidos (booleana geral) sai: as camadas viram peças encostadas ou uma só varredura cujas seções já trazem a forma somada' }),
  Object.freeze({ termos: ['recorte', 'sulco'], reescrita: 'o recorte entre sólidos vira recorte no domínio da superfície da face que o recebe, com o contorno no perfil, e o que enche o recorte vira peça própria' }),
  Object.freeze({ termos: ['prisma'], reescrita: 'o prisma vira extrusão do perfil poligonal' }),
]);
