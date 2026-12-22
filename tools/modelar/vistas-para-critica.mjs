#!/usr/bin/env node
/* vistas-para-critica.mjs — monta, numa chamada, o pacote que a crítica visual precisa receber: as imagens e o pedido pronto.
 *
 * POR QUE ELE EXISTE. A skill do laço manda despachar o crítico "com a imagem
 * de referência, as vistas renderizadas e os critérios", e nunca diz qual
 * comando produz essas vistas. Sem o nome do comando escrito, quem conduz pega
 * a primeira captura que responde, e foi assim que uma crítica desta casa foi
 * feita sobre a tela da bancada, com o objeto ocupando um quarto do quadro e
 * cercado de botões. O crítico deu como ausente um flange que existia na malha.
 *
 * O PACOTE TEM DUAS CAMADAS. As quatro vistas do objeto inteiro respondem
 * proporção e silhueta. Uma vista isolada por parte responde outra pergunta,
 * que nenhuma medida alcança: se aquela parte tem a forma e a técnica que o
 * plano prometeu. O punho desta casa foi prometido com forquilha vazada de
 * lado a lado e entregue maciço; pontos, contatos e `guarda:acervo` passaram
 * todos, e só a vista isolada mostrou.
 *
 * A LISTA DE PARTES VEM DO PLANO, e não da malha. Parte prometida e não
 * entregue precisa aparecer no pacote como ausência, e uma lista tirada da
 * malha entregaria só o que existe, que é justamente o que não se quer
 * perguntar.
 *
 * O PEDIDO VEM DA FERRAMENTA. Quem conduzia o laço escrevia a mão, a cada rodada, o pedido ao crítico: dezenas de caminhos de imagem, a
 * promessa de cada parte copiada do `PLANO`, os critérios, as perguntas e o limite de 240 caracteres dos campos do veredito, e numa
 * rodada esqueceu as vistas do avião montado. Agora `pedido.md`, com a cópia do crítico em `para-o-critico/`, sai pronto da receita, na ordem alvo, referências,
 * modelo, montado, sobreposição, partes, critérios e perguntas, com o lado de onde cada vista olha. Ele não conta como a peça foi feita.
 *
 * O QUE MAIS A PASTA TRAZ, quando a receita permite:
 *  - o alvo, quando ela declara `REFINA.esboco`: a composta da unidade do esboço aprovado que tem mais das formas ligadas, guardada com
 *    as formas resolvidas que o `REFINA.esboco` aponta (`alvos` do `.formas.json`). Até 2026-11-05 a composta saía na hora, da cópia do
 *    `.esboco.json` pela ferramenta do esboço antigo, para nunca ser de uma versão anterior do esboço; o esboço antigo saiu, as formas
 *    resolvidas e a composta foram gravadas juntas, do mesmo arquivo, e por isso a imagem é a da versão das formas que a conferência mede;
 *  - as vistas montadas, quando a peça é uma instância de `<objeto>/montagem.json`: as etapas já construídas juntas, com o quadro na
 *    caixa da peça. Duas vezes o crítico errou por ver a peça pequena demais no conjunto: leu um degrau na junta do capô, e a deriva
 *    mais grossa do que é;
 *  - a sobreposição dos cortes do modelo com os do sólido do esboço (`sobreposicao-de-cortes.mjs`), que foi o que desfez esses dois erros;
 *  - a vista em corte de cada encaixe com uma vizinha da montagem (`corte-<instância>-<vizinha>.png`), tirada da malha sem navegador,
 *    com a folga medida escrita: no máximo quatro, os de menor folga;
 *  - no pedido, a referência que vale para cada vista do modelo; o pedido é a ficha do crítico na etapa
 *    `criticar` do Cérebro, e não leva nada das rodadas da peça: o ponto que se repete aparece a quem conduz, no `--acao`;
 *  - a luz rasante e a curvatura da lataria, quando a peça é de lataria (`src/autoria/lataria.js`): o amassado largo e raso e a quina
 *    que ondula passam por todas as medidas e pela vista comum, e por decisão da pessoa em 2026-10-30 a peça de lataria não fecha a
 *    rodada de forma sem as duas no pacote. Desde 2026-11-16 (plano do reflexo, fatia 6, decidido pela pessoa pela paridade medida) elas
 *    saem da bancada (`superficieDaBancada`, de `vistas-de-superficie.mjs`), nas vistas de frente, de lado, de cima e de três quartos do
 *    Blender, sem a vista em que a chapa aparece de quina, e `MODELAR_BLENDER` não é mais exigido; com `--com-blender` o Blender roda
 *    também, como conferência para quem conduz, fora do pedido. A imagem de luz rasante com menos de 25 % da peça iluminada
 *    (`LIMIAR_DA_LUZ_RASANTE`, medida no PNG pela regra do Blender) sai do pedido, dita nele com a vista, o azimute e a fração, e sem
 *    nenhuma que passe o pacote é recusado: a luz que vinha de um lado que a câmera não via já chegou ao crítico como uma imagem preta
 *    com traços de borda.
 *  - a zebra e a pintura da bancada, também na peça de lataria (plano do reflexo, 2026-11-16): capturadas com `--visao` e `--enquadrar`
 *    nas quatro vistas do conjunto, a zebra com a listra deitada e em pé (`--angulo-da-zebra=90`), sem a vista em que a chapa aparece
 *    de quina, com a leitura curta da faixa refletida
 *    (`LEITURA_DO_REFLEXO`, a versão do guia de leitura em `PARE-E-ANALISE.md` que cabe no pedido);
 *  - o contorno medido sobre o modelo (`contorno-sobreposto.png`), quando a peça tem `*.contornos.json` citado no plano, ao lado de uma
 *    imagem citada ou na pasta dela: a vista ortográfica com a linha do contorno posta no referencial da peça pela câmera, pela prancha de
 *    `prancha-de-referencia.mjs` (`prancharContorno`), e no objeto de várias partes pela pose da instância na montagem, só com as regiões
 *    de nome da instância ou de uma parte (plano de comparar com a referência, fatia 5);
 *  - o pedido por perguntas fechadas (`pedido-fechado-a.md` e `pedido-fechado-b.md`, com `perguntas-fechadas.json`), sobre as mesmas
 *    imagens em duas ordens, ao lado do `pedido.md` de hoje (fatia 6 do mesmo plano): cada resposta é `sim`, `não` ou `não dá para ver`
 *    citando a imagem, a forma prometida de cada parte chega em afirmações sem medida nem contagem (`afirmacoesDaForma`), a que muda
 *    entre as ordens sai como não verificável e tira metade do peso, e a nota sai das respostas por `REGRA_DA_NOTA`;
 *    `--juntar=<pasta>` lê as duas respostas, `--notas` dá a variação das notas do pedido de hoje, e `--refazer-pedidos=<pasta>`
 *    refaz os pedidos pelo `dados-do-pedido.json` da pasta, sem capturar;
 *
 * A pasta traz ainda o `pacote.json`, com a impressão do texto da receita que o pacote mostra e as imagens de superfície: é por ele
 * que o registro da rodada sabe se o crítico de peça de lataria recebeu as duas vistas da versão medida.
 *
 * UMA PASTA POR RODADA (2026-11-18, plano das ferramentas das rodadas, fatia 4). O pacote inteiro, com as capturas da bancada, mora na
 * pasta de `--saida` ou em `tools/bancadas/out/critica-<peça>/rodada-NN/`, fora do git, com NN o número da próxima rodada a registrar;
 * ficam essa pasta e a da rodada anterior. O `pacote.json` grava a rodada, a resolução de cada tipo de imagem (`RESOLUCAO_POR_TIPO`, a
 * mesma em todas as rodadas) e, de cada imagem, a resolução medida no PNG e a câmera. `--antes-e-depois=<imagem>` põe a imagem da rodada
 * anterior e a desta lado a lado, com o nome de cada uma, e recusa quando a anterior não existe ou a câmera ou a resolução diferem.
 *
 * A luz rasante que não alcança a peça (cuba aberta em cima vista de cima) não derruba o pacote: a da bancada já sobe sozinha do plano da
 * imagem quando a vista pede, e a imagem que fica abaixo do limiar sai do pedido com uma frase (na conferência do Blender, a vista é
 * refeita com a luz mais alta, 20, 30 e 45 graus); só sem nenhuma imagem de luz rasante o pacote é recusado. A vista montada em que as outras peças tapam a peça em
 * foco (menos de 5 % da silhueta dela visível, medido pela malha) também sai do pedido, dita nele.
 *
 * `--referencia=<caminho absoluto da imagem>[@<vista>]`, repetível, traz uma imagem de fora do repositório (foto de terceiro não entra nele)
 * para a seção de referências do pedido, com a vista a que vale (frontal, direita, esquerda, traseira, superior, inferior, isometrica); o
 * caminho não é gravado em arquivo versionado.
 *
 * A MEDIÇÃO VEM ANTES DA CAPTURA (2026-11-12): `medirReceita`, a mesma medição que `rodada-de-modelagem.mjs --registrar` e `--acao` usam, roda
 * primeiro, e a receita que reprova não monta pacote: sai com erro, o relatório da medição e o comando `--acao`. O pacote de receita que passa
 * diz isso, com o hash medido, no relatório e no `pedido.md`. `--sem-medir` monta o pacote mesmo assim, para quem só quer as imagens, e o
 * diz nos dois. A medição entra em `dependencias.medirReceita`.
 *
 * O PACOTE PADRÃO E O COMPLETO (2026-11-26, plano do laço mais rápido, fatia 3). Sem opção sai o pacote padrão, umas dez imagens mais a
 * vista isolada das partes cuja malha ou promessa difere da impressão das partes que a última rodada julgada pelo crítico gravou, e das
 * partes citadas nos defeitos dela; o pedido diz o que entrou e o que ficou de fora, sem citar receita nem rodada nem o que já foi
 * julgado. `--completo` monta o pacote de antes. A regra está junto de `PACOTE_PADRAO`, mais abaixo.
 *
 * Uso: node tools/modelar/vistas-para-critica.mjs <peça> [--saida=<pasta da rodada>] [--prazo=<segundos de carga por captura>] [--sem-medir] [--completo] [--com-blender]
 *      [--referencia=<caminho absoluto da imagem>[@<vista>] [--orientacao-da-referencia=<texto>]]... [--ajuda]
 *      node tools/modelar/vistas-para-critica.mjs <peça> --antes-e-depois=<imagem> [--pacote-atual=<pasta>] [--pacote-anterior=<pasta>]
 *
 * `--orientacao-da-referencia=<texto>` diz em palavras como a imagem da `--referencia` anterior está girada ou espelhada (foto em
 * diagonal, por exemplo); o pedido a escreve no lugar da frase dos eixos. Sem ela, o pedido avisa que a referência externa pode estar
 * girada ou espelhada e que a correspondência de lados não foi declarada. */
import { avisoDoLugar } from '../cerebro/fora-do-lugar.mjs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { VISTA_DO_ESBOCO, ladoDaVistaDaBancada, linhaDaVista } from './lados-das-vistas.mjs';
import { colar, dePng, paraPng } from './leitura-por-regioes.mjs';
import { nomeiaPessoa } from './quem-decidiu.mjs';
import { defeitoDoTextoDeQuem, FORMATO_DE_QUEM } from '../../src/autoria/laco-de-modelagem.js';
import { prepararSolido } from '../../src/autoria/contato-de-solidos.js';
import { doAmbiente } from '../ambiente.mjs';
import { avisarReferenciasLocaisAusentes, avisoDasReferenciasIgnoradas, mensagemDeReferenciasAusentes, referenciasDoPlano, referenciasSemLeitura } from './referencias-do-plano.mjs';
import { lerContornos, vistaDoMesmoOlho } from './comparar-contornos.mjs';
import { contornosDaPeca } from './contorno-da-peca.mjs';
import { motivoDaOrigem } from './guardas/origem-dos-contornos.mjs';
import {
  FOLGA_DA_SILHUETA_PX, LIMITE_DA_COBERTURA, VISTAS_DO_CONTORNO, aoReferencialDaPeca, encontrosDoAnel, ladosEmTexto, pontoDoContorno, prancharContorno,
  VISTAS_DA_PRANCHA, prancharDesenhadas, vistaNaPeca,
} from './prancha-de-referencia.mjs';
import { normalizarPlanoDeModelagem } from '../../src/autoria/plano-de-modelagem.js';
import { lerPergunta } from '../../src/autoria/perguntas-do-critico.js';
import { textoDoAfastamento } from '../../src/autoria/refinamento-global.js';
import { lerArgumentos } from './argumentos.mjs';
import { abrirCapturaCompartilhada, olharBancada } from './olhar-bancada.mjs';
import { importarReceita, receitaDoModulo } from './importar-receita.mjs';
import { blocoDasPerguntas, perguntasDaPecaArquivo } from './perguntas-da-peca.mjs';
import { resolverCaminhoReceita } from './resolver-caminho-receita.mjs';
import {
  FORMATO_DO_MANIFESTO, LADO_DA_VISTA_DE_SUPERFICIE, LIMIAR_DA_LUZ_RASANTE, MANIFESTO_DO_PACOTE, MINIMO_DE_QUINA, PASTA_DA_SUPERFICIE, RES_DA_SUPERFICIE, SAIDA_PADRAO, comandoDasVistasDoBlender, exigirLuzNaSuperficie, gravarManifesto, imagensEscuras,
  impressaoDoTexto, pastaDaRodada, superficieDaBancada, superficieDaPecaMedida, vistasDeSuperficie,
} from './vistas-de-superficie.mjs';

const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));

/* Quadro alto por padrão. Peça de máquina costuma ser mais alta que larga, e
   num quadro 16 por 9 a silhueta vertical sai cortada ou minúscula — a própria
   checagem de câmera da bancada reclama disso. */
export const RES_CONJUNTO = '1100x1450';
export const RES_PARTE = '900x900';
export const VISTAS_DO_CONJUNTO = 'isometrica,frontal,direita,superior';
export const VISTAS_DA_PARTE = 'direita,isometrica';
/* A VISTA DE PERTO (`dePerto` da parte no PLANO): a feição de poucos milímetros que o plano promete (o raio de 6 mm numa barra de
   1,7 m) ocupa menos de dois pontos de imagem na vista isolada da parte, e o crítico não a vê. Cada entrada vira uma captura com a
   câmera mirando o ponto, ortográfica e quadrada, com a parte selecionada e as vizinhas visíveis (`--modo=contexto`). Sem `distancia`
   no plano, a câmera fica a 220 mm: o campo de 38 graus tem então uns 150 mm de lado em volta do ponto. */
export const RES_DE_PERTO = '900x900';
export const VISTA_DE_PERTO = 'isometrica';
export const DISTANCIA_DE_PERTO_MM = 220;
/** O lado, em mm, do quadro quadrado de uma vista de perto à `distanciaMm` (o campo de 38 graus de `olhar-bancada.mjs`). */
export const campoDePertoMm = (distanciaMm) => Math.round(2 * distanciaMm * Math.tan((19 * Math.PI) / 180));
export const VISTAS_DO_ARAME = 'isometrica,traseira';
/* O REFLEXO DA BANCADA NA PEÇA DE LATARIA (plano do reflexo, fatia 5): a zebra e a pintura (`src/bancada/visoes/`), capturadas com
   `--visao` e `--enquadrar`, nas quatro vistas do conjunto. A chapa vista de quina sai como um traço (a chapa de prova de frente para
   +z ocupa 3 % da largura na vista direita e 2 % da altura na superior, depois de enquadrada), e a imagem em que a peça ocupa menos de
   `MINIMO_DO_REFLEXO` do quadro em um dos lados sai do pedido, dita nele; a mesma regra vale para a luz rasante e a curvatura
   (`MINIMO_DE_QUINA`), que também saem da bancada. */
/* A zebra vai em duas direções: a listra deitada (0 grau, a do Blender) lê a chapa inclinar para cima e para baixo, e a em pé
   (`--angulo-da-zebra=90`) lê a inclinação para os lados; nas chapas de calibração sem giro, a deitada não vê o vinco, a quebra nem a
   onda em pé, e a em pé os mostra (estudo de leitura, fatia 7). Cada captura tem a chave do pacote, a visão e o ângulo da listra. */
export const CAPTURAS_DO_REFLEXO = Object.freeze([
  Object.freeze({ chave: 'zebra', visao: 'zebra', anguloDaZebra: null }),
  Object.freeze({ chave: 'zebra-em-pe', visao: 'zebra', anguloDaZebra: 90 }),
  Object.freeze({ chave: 'pintura', visao: 'pintura', anguloDaZebra: null }),
]);
export const VISOES_DO_REFLEXO = Object.freeze(CAPTURAS_DO_REFLEXO.map((c) => c.chave));
export const VISTAS_DO_REFLEXO = VISTAS_DO_CONJUNTO;
export const RES_DO_REFLEXO = '900x900';
export const MINIMO_DO_REFLEXO = MINIMO_DE_QUINA;
/* A pasta da conferência do Blender (`--com-blender`), dentro da pasta da rodada. */
export const PASTA_DA_CONFERENCIA_DO_BLENDER = 'conferencia-do-blender';
/* As vistas do conjunto montado, com o quadro na peça: as seis que o conjunto da peça sozinha tem, mais a de baixo, em quadro mais
   quadrado que o da bancada, porque o quadro fecha na caixa da peça e a folga da forma dela é que decide o que sobra. A de baixo
   entrou porque o alojamento do trem do nariz, que abre para baixo, só se confirmava nos cortes. */
export const VISTAS_MONTADAS = ['isometrica', 'frontal', 'traseira', 'direita', 'esquerda', 'superior', 'inferior'];
export const QUADRO_MONTADO = Object.freeze({ largura: 1200, altura: 1000 });
/* O prazo da captura montada: seis vistas do avião inteiro até a peça, com o servidor e o navegador subindo junto, passam dos 45 s que a
   captura de uma vista de teste tem de padrão, e estouraram com dois pacotes rodando ao mesmo tempo. */
export const PRAZO_DA_CAPTURA_MONTADA_MS = 240_000;

/* O PACOTE PADRÃO E O COMPLETO (plano do laço mais rápido, fatia 3, 2026-11-26). O pacote da lataria do carro tinha 57 imagens, e o da
   fuselagem do avião, de treze partes, 46, quase todas iguais às da rodada anterior. Sem opção, o pacote é o padrão: as seis vistas da
   peça sozinha, a malha em arame de três quartos e em raio X de trás, na instância de montagem a vista montada isométrica e a ortogonal em que mais
   área da peça aparece e o corte de todo encaixe que encosta ou cruza (`encaixesDoPadrao`, mais os que a receita declara em `CRITICA.cortes`),
   e a vista isolada só das partes cuja malha ou promessa difere da última rodada que o crítico julgou e das que o veredito dela cita num
   defeito (`partesComVistaIsolada`). A peça de lataria, que a receita
   declara (`src/autoria/lataria.js`), leva a curvatura, a luz rasante e a zebra numa vista só, a de três quartos. O que a receita
   declara para comparar com a referência (o alvo, a sobreposição, a prancha, o contorno, as vistas de perto das partes que entram) não
   muda. `--completo` monta o pacote de antes, com tudo. A pessoa aprovou o conjunto padrão em 2026-11-26.

   A BASE DA COMPARAÇÃO É A IMPRESSÃO GRAVADA, E NÃO A CÓPIA DA RECEITA EXECUTADA DE NOVO. A primeira versão executava
   `rodadas/receita-NN.js` com os módulos de hoje: a cópia importa os módulos vivos, e a mudança feita numa ferramenta ou num módulo ao
   lado saía igual dos dois lados e a parte ficava sem vista. Agora o pacote grava a impressão de cada parte no `pacote.json`
   (`impressaoDasPartes`), o registro do veredito a confere contra a receita medida e a grava na rodada, e o pacote seguinte compara com
   o que a rodada gravou. A rodada julgada que não a gravou (as registradas até 2026-11-26) não serve de base, e todas as partes entram. */
export const PACOTE_PADRAO = 'padrao';
export const PACOTE_COMPLETO = 'completo';
export const VISTAS_DO_ARAME_NO_PADRAO = 'isometrica';
export const MONTADAS_DO_PADRAO = 2;
export const VISTAS_DO_REFLEXO_NO_PADRAO = 'isometrica';
export const VISTAS_DE_SUPERFICIE_NO_PADRAO = Object.freeze(['tresquartos']);
export const comandoDoCompleto = (peca) => `npm run vistas:critica -- ${peca} --completo`;

/** O nome sob o qual entram, na impressão, as faces que não dizem de que parte são. */
export const SEM_PARTE = '(sem parte)';
const sha256De = (texto) => createHash('sha256').update(texto).digest('hex');

/**
 * A impressão da malha de cada parte de uma receita executada (`neutro`): `Map(parte → sha256)`. Entram as coordenadas dos vértices de
 * cada face e o que a face carrega além deles (o liso, a cor, o material), em ordem que não depende do número dos vértices nem da
 * ordem das faces: o passo acrescentado antes de uma parte renumera a malha dela sem mudá-la. Entra também a declaração, em
 * `materiais` (o `MATERIAIS` da receita), de cada material que as faces da parte citam: a face guarda só o nome dele, e a cor trocada
 * na declaração muda o que a imagem mostra. As faces sem parte entram juntas, sob `SEM_PARTE`.
 */
export function impressoesDasPartes(neutro, { materiais = null } = {}) {
  const porParte = new Map();
  const usados = new Map();
  for (const face of neutro?.F?.values?.() ?? []) {
    const parte = typeof face.parte === 'string' && face.parte ? face.parte : SEM_PARTE;
    /* o número da face e o dos vértices saem: são da ordem em que a malha foi feita, e não da forma dela */
    const { vs = [], id: _numero, ...resto } = face;
    if (!porParte.has(parte)) { porParte.set(parte, []); usados.set(parte, new Set()); }
    porParte.get(parte).push(`${vs.map((id) => (neutro.V.get(id) ?? []).join(',')).join(';')}|${JSON.stringify(resto)}`);
    if (typeof face.material === 'string') usados.get(parte).add(face.material);
  }
  return new Map([...porParte].map(([nome, linhas]) => {
    const declarados = [...usados.get(nome)].sort().filter((m) => materiais?.[m] !== undefined).map((m) => `material ${m}=${JSON.stringify(materiais[m])}`);
    return [nome, sha256De([...linhas.sort(), ...declarados].join('\n'))];
  }));
}

/**
 * A impressão das partes que o pacote grava no `pacote.json` e o registro do veredito grava na rodada: `{ malhas: { parte: sha256 },
 * promessas: { parte: sha256 } }`, com as partes em ordem de nome. `malhas` é `impressoesDasPartes`, e `promessas` a impressão do que
 * o `plano` normalizado promete para cada parte. É o resultado da receita executada, de modo que a mudança num módulo que ela importa
 * aparece aqui mesmo com o texto da receita igual. Puro.
 */
export function impressaoDasPartes(neutro, { materiais = null, plano = null } = {}) {
  const emOrdem = (pares) => Object.fromEntries([...pares].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
  return {
    malhas: emOrdem(impressoesDasPartes(neutro, { materiais })),
    promessas: emOrdem((plano?.partes ?? []).map((p) => [p.nome, sha256De(JSON.stringify(p))])),
  };
}

/** Se `v` tem a forma de `impressaoDasPartes`: os dois dicionários de nome para sha256, e nada além deles. */
export function ehImpressaoDasPartes(v) {
  const dicionario = (d) => Boolean(d) && typeof d === 'object' && !Array.isArray(d) && Object.values(d).every((h) => typeof h === 'string' && /^[0-9a-f]{64}$/.test(h));
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).sort().join() === 'malhas,promessas' && dicionario(v.malhas) && dicionario(v.promessas);
}

/** As partes em que duas impressões diferem, na malha ou na promessa, em ordem de nome; vazia quando são a mesma. Puro. */
export function partesQueDiferem(a, b) {
  const nomes = new Set();
  for (const campo of ['malhas', 'promessas']) {
    for (const nome of new Set([...Object.keys(a?.[campo] ?? {}), ...Object.keys(b?.[campo] ?? {})])) if (a?.[campo]?.[nome] !== b?.[campo]?.[nome]) nomes.add(nome);
  }
  return [...nomes].sort();
}

/**
 * A impressão das partes da receita do arquivo `caminho`, executada pelo cache por passo (a medição da rodada já a deixou lá): é a que
 * o pacote grava e a que o registro do veredito confere. `malha` troca a execução no teste. A receita que não executa sozinha lança.
 */
export async function impressaoDasPartesDaReceita(caminho, { receita = null, malha = null } = {}) {
  const rec = receita ?? receitaDoModulo(await importarReceita(caminho));
  const executar = malha ?? (async (arquivo, r) => {
    const executada = (await (await import('./entrada-de-medida.mjs')).executarComCachePorPasso(arquivo, r)).executada;
    return executada.neutro ?? executada;
  });
  let plano = null;
  try { plano = normalizarPlanoDeModelagem(rec?.PLANO); } catch { plano = null; }
  return impressaoDasPartes(await executar(caminho, rec), { materiais: rec?.MATERIAIS ?? null, plano });
}

/**
 * As partes do plano que levam vista isolada no pacote padrão: `{ comVista: [{ nome, porque }], semVista: [nomes] }`. `atual` e `base`
 * são `impressaoDasPartes` da receita de agora e a que a última rodada julgada gravou; sem `base`, todas entram. Entra a parte cuja
 * malha difere ('malha'), a que tem promessa diferente ('promessa'), a que a base não tinha ('nova'), a que a malha de agora não tem
 * ('ausente': a parte prometida e não entregue aparece como ausência na vista isolada) e a que o veredito da rodada da base cita num
 * defeito ('defeito', de `citadas`): o crítico apontou algo nela, e a vista isolada é onde ele confere, mesmo sem mudança; se o defeito cita um nome que não é parte do plano, todas entram ('defeito-sem-parte'). Puro.
 *
 * A COMPANHIA. Só com as que mudaram, a lista das vistas isoladas dizia ao crítico onde houve correção. Cada uma traz a seguinte dela no plano
 * que ficou igual ('companhia'), até `LIMITE_DA_COMPANHIA`, para o pedido não separar as duas sem levar a peça inteira.
 */
export const LIMITE_DA_COMPANHIA = 2;
export function partesComVistaIsolada(partes, atual, base = null, { citadas = [] } = {}) {
  if (!base) return { comVista: partes.map((nome) => ({ nome, porque: 'sem-base' })), semVista: [] };
  /* o defeito que cita um nome que não é parte do plano não diz qual parte ver: todas entram */
  if (citadas.some((c) => !partes.includes(c))) return { comVista: partes.map((nome) => ({ nome, porque: 'defeito-sem-parte' })), semVista: [] };
  const comVista = [];
  const semVista = [];
  for (const nome of partes) {
    const agora = atual.malhas[nome] ?? null;
    const antes = base.malhas[nome] ?? null;
    const porque = agora === null ? 'ausente' : antes === null ? 'nova' : agora !== antes ? 'malha'
      : (atual.promessas[nome] ?? null) !== (base.promessas[nome] ?? null) ? 'promessa' : citadas.includes(nome) ? 'defeito' : null;
    if (porque) comVista.push({ nome, porque }); else semVista.push(nome);
  }
  const companhia = new Set();
  for (const { nome } of comVista) {
    if (companhia.size === LIMITE_DA_COMPANHIA) break;
    const depois = partes.indexOf(nome) + 1;
    const seguinte = [...partes.slice(depois), ...partes.slice(0, depois)].find((p) => semVista.includes(p) && !companhia.has(p));
    if (seguinte) companhia.add(seguinte);
  }
  const todas = [...comVista, ...[...companhia].map((nome) => ({ nome, porque: 'companhia' }))];
  return { comVista: todas.sort((a, b) => partes.indexOf(a.nome) - partes.indexOf(b.nome)), semVista: semVista.filter((p) => !companhia.has(p)) };
}

/** As partes que o veredito de uma rodada cita em `defeitos[].parte`, sem repetição. O defeito sem parte não cita nenhuma. */
export function partesCitadasNosDefeitos(veredito) {
  return [...new Set((Array.isArray(veredito?.defeitos) ? veredito.defeitos : []).map((d) => d?.parte).filter((p) => typeof p === 'string' && p))];
}

/** O registro de uma rodada (`rodada-NN.json` da pasta das rodadas), ou null quando falta ou não se lê. */
export function registroDaRodada(pasta, numero) {
  try { return JSON.parse(readFileSync(join(pasta, `rodada-${String(numero).padStart(2, '0')}.json`), 'utf8')); } catch { return null; }
}

/** A última rodada registrada com veredito do crítico numa pasta de rodadas: o número dela, ou null. O registro ilegível fica fora. */
export function ultimaRodadaJulgada(pasta) {
  if (!existsSync(pasta)) return null;
  let ultima = null;
  for (const nome of readdirSync(pasta).filter((n) => /^rodada-\d{2}\.json$/.test(n)).sort()) {
    try {
      const j = JSON.parse(readFileSync(join(pasta, nome), 'utf8'));
      if (j?.veredito) ultima = Number.isInteger(j.numero) ? j.numero : Number(nome.slice(7, 9));
    } catch { /* fica fora */ }
  }
  return ultima;
}

/** A fração visível de uma medida de vista montada, que é a fração ou `{ visivel, areaVisivel }`; null sem medida. */
const fracaoDaMedida = (m) => (typeof m === 'number' ? m : typeof m?.visivel === 'number' ? m.visivel : null);

/* Duas vistas montadas em que a área visível da peça difere menos que isto valem como empate, e fica a que vem antes na ordem das
   vistas: na fuselagem do avião a de lado, a de cima e a de baixo diferem 12 %, e a de lado é a que se compara com a referência. */
export const EMPATE_DA_AREA_MONTADA = 0.2;

/**
 * As vistas montadas do pacote padrão, pelas medidas da peça em foco (`{ [vista]: fração }` ou `{ [vista]: { visivel, areaVisivel } }`):
 * a isométrica, quando a peça aparece nela, e as ortogonais em que mais área da peça aparece (a peça comprida mostra mais de lado que
 * de frente), até `quantas`. Sem a área, vale a fração visível. A vista em que a peça aparece menos que `minimo` da silhueta dela não
 * entra; a sem medida vale depois das medidas; e entre as que ficam a menos de `EMPATE_DA_AREA_MONTADA` da maior, a que vem antes em
 * `vistas`. Puro.
 */
export function montadasDoPadrao(medidas, { vistas = VISTAS_MONTADAS, quantas = MONTADAS_DO_PADRAO, minimo = VISIVEL_MINIMO_DA_PECA_EM_FOCO, empate = EMPATE_DA_AREA_MONTADA } = {}) {
  const fracao = (v) => fracaoDaMedida(medidas?.[v]);
  const peso = (v) => (typeof medidas?.[v]?.areaVisivel === 'number' ? medidas[v].areaVisivel : fracao(v) ?? -1);
  const cabem = vistas.filter((v) => fracao(v) === null || fracao(v) >= minimo);
  const escolhidas = cabem.filter((v) => v === 'isometrica');
  const resto = cabem.filter((v) => v !== 'isometrica');
  while (escolhidas.length < quantas && resto.length) {
    const maior = Math.max(...resto.map(peso));
    const proxima = resto.find((v) => (maior > 0 ? peso(v) >= maior * (1 - empate) : peso(v) === maior));
    escolhidas.push(proxima);
    resto.splice(resto.indexOf(proxima), 1);
  }
  return escolhidas.slice(0, quantas);
}

/* A pergunta de forma que o alvo vindo do esboço pede: ele passou por dois críticos com o para-brisa saliente, e só a pessoa o viu. */
/* As partes que o `REFINA.esboco` declara afastadas do esboço de propósito (deslocamento ou alongamento, com o motivo), em texto para o
   pedido: o crítico do trem do nariz mediu como defeito a descida de 17 mm que a pessoa tinha decidido, porque o pedido não a dizia. */
export function afastamentosDeclarados(declarado) {
  if (!declarado?.ligadas) return [];
  return Object.entries(declarado.ligadas)
    .map(([parte, ligada]) => ({ parte, texto: typeof ligada === 'object' && !Array.isArray(ligada) ? textoDoAfastamento(ligada) : '' }))
    .filter(({ texto }) => texto)
    .sort((a, b) => a.parte.localeCompare(b.parte));
}

/* As partes que o `REFINA.novas` declara, pedidas além do esboço: o alvo não as tem, e o crítico precisa saber que não são sobra. */
export function novasDeclaradas(receita) {
  const novas = receita?.REFINA?.novas;
  if (!novas) return [];
  const lista = Array.isArray(novas) ? novas : Object.entries(novas).map(([parte, motivo]) => ({ parte, motivo }));
  return lista.map(({ parte, motivo }) => ({ parte, texto: `parte nova, que o alvo não tem; motivo: ${motivo}` }));
}

export const PERGUNTA_DO_ALVO = 'Onde o alvo difere da referência real, em silhueta ou em forma?';
export const LIMITE_DO_VEREDITO = 240;

/* As imagens velhas da peça saem antes de cada pacote. A vista de trás sem
   arame não era gerada aqui, e a de uma captura antiga ficava na pasta com o
   mesmo nome: em 2026-09-24 três ajustes do ombro foram julgados sobre ela sem
   ninguém perceber que era mais velha que a receita. */
export function prefixoDaPeca(peca) {
  return `bancada-${peca.replace(/[\\/]/g, '-')}-`;
}

function apagarImagensAntigas(peca, pasta) {
  const prefixo = prefixoDaPeca(peca);
  for (const nome of readdirSync(pasta)) {
    if (nome.startsWith(prefixo) && nome.endsWith('.png')) rmSync(join(pasta, nome));
  }
}

/* A pasta da rodada de uma peça (`critica-<peça>` ao lado das capturas da bancada) mora em `vistas-de-superficie.mjs`, que o registro
   da rodada lê sem carregar a captura. */
export { pastaDaRodada };

/* Só o que esta ferramenta grava na pasta da rodada sai antes de cada pacote, e nunca a pasta inteira: `--saida` pode ser uma pasta
   que tem mais coisa. Imagem velha ali é imagem julgada sem ninguém perceber que é mais velha que a receita. */
function limparPastaDaRodada(pasta) {
  if (!existsSync(pasta)) return;
  rmSync(join(pasta, 'pedido.md'), { force: true });
  for (const ordem of ORDENS_DO_PEDIDO) rmSync(join(pasta, arquivoDoPedidoFechado(ordem)), { force: true });
  rmSync(join(pasta, ARQUIVO_DAS_PERGUNTAS_FECHADAS), { force: true });
  rmSync(join(pasta, MANIFESTO_DO_PACOTE), { force: true });
  rmSync(join(pasta, 'alvo'), { recursive: true, force: true });
  rmSync(join(pasta, PASTA_DA_SUPERFICIE), { recursive: true, force: true });
  rmSync(join(pasta, PASTA_DA_CONFERENCIA_DO_BLENDER), { recursive: true, force: true });
  rmSync(join(pasta, PASTA_DO_ANTES_E_DEPOIS), { recursive: true, force: true });
  rmSync(join(pasta, ARQUIVO_DOS_DADOS_DO_PEDIDO), { force: true });
  for (const nome of readdirSync(pasta)) {
    if (/^(etapas|sobreposicao|corte)-.*\.png$/.test(nome) || /^(prancha-desenhada|contorno-sobreposto)[-.].*\.(png|json|svg)$/.test(nome)) rmSync(join(pasta, nome));
  }
}

/* ---------- a pasta por rodada, a resolução e a câmera de cada imagem, e o antes e depois ----------
 *
 * Até 2026-11-18 as capturas da bancada iam todas para `tools/bancadas/out/` e o resto do pacote para `critica-<peça>/`, e a rodada
 * seguinte sobrescrevia as duas: nas rodadas 6 e 7 do quarto traseiro do carro quem conduzia copiou as imagens à mão para comparar o
 * antes e o depois na mesma câmera, e `--saida` levava só `superficie/` e os pedidos. Agora o pacote inteiro mora numa pasta só, a de
 * `--saida` ou `critica-<peça>/rodada-NN/`, com NN o número da próxima rodada a registrar (o mesmo que `rodada-de-modelagem.mjs` dá ao
 * registro, e é dessa pasta que `--registrar` lê o `pacote.json`). Ficam a pasta desta rodada e a da anterior; as mais antigas saem, e só
 * pastas `rodada-NN` de dentro da pasta da própria peça. O `pacote.json` diz, de cada imagem, a resolução medida no PNG e a câmera
 * (a vista, a projeção, o que foi selecionado, a visão, a luz e o enquadramento que a bancada mediu), e `--antes-e-depois=<imagem>` monta
 * as duas rodadas lado a lado, recusando quando a anterior não existe ou a câmera ou a resolução diferem. */
export const PASTA_DO_ANTES_E_DEPOIS = 'antes-e-depois';
const PASTA_NUMERADA = /^rodada-(\d{2,})$/;
const nomeDaPastaNumerada = (numero) => `rodada-${String(numero).padStart(2, '0')}`;
/* A RESOLUÇÃO É FIXA POR TIPO DE IMAGEM, a mesma em todas as rodadas: a captura do pacote não aceita outra, porque duas rodadas em
   resoluções diferentes não se comparam ponto a ponto. */
export const RESOLUCAO_POR_TIPO = Object.freeze({
  conjunto: RES_CONJUNTO, arame: RES_CONJUNTO, 'raio-x': RES_CONJUNTO, parte: RES_PARTE, 'de-perto': RES_DE_PERTO,
  reflexo: RES_DO_REFLEXO, superficie: RES_DA_SUPERFICIE, montada: `${QUADRO_MONTADO.largura}x${QUADRO_MONTADO.altura}`,
});
const VISOES_DA_SUPERFICIE = Object.freeze(['luz-rasante', 'curvatura']);
/** O tipo de uma captura da bancada, pelas opções dela: é ele que escolhe a resolução em `RESOLUCAO_POR_TIPO`. */
export function tipoDaCaptura(opcoes) {
  if (opcoes.visao) return VISOES_DA_SUPERFICIE.includes(opcoes.visao) ? 'superficie' : 'reflexo';
  if (opcoes.mirar) return 'de-perto';
  if (opcoes.selecionadas) return 'parte';
  if (opcoes.arame === 'raio-x') return 'raio-x';
  if (opcoes.arame) return 'arame';
  return 'conjunto';
}

/** A largura e a altura de um PNG, lidas do cabeçalho; `null` quando o arquivo não é PNG. */
export function resolucaoDoPng(buffer) {
  if (!buffer || buffer.length < 24 || buffer.readUInt32BE(0) !== 0x89504e47 || buffer.toString('latin1', 12, 16) !== 'IHDR') return null;
  return { largura: buffer.readUInt32BE(16), altura: buffer.readUInt32BE(20) };
}
const resolucaoDoArquivo = (arquivo) => { try { return resolucaoDoPng(readFileSync(arquivo)); } catch { return null; } };
const emTexto = (r) => (r ? `${r.largura}x${r.altura}` : 'sem resolução lida');

/* A câmera de uma imagem capturada: o que da chamada decide de onde e como a bancada olha, a luz que a visão de luz rasante escolheu
   e o enquadramento medido. Só o que foi pedido entra, para duas rodadas com as mesmas opções darem o mesmo texto. */
const CAMPOS_DA_CAMERA = Object.freeze(['projecao', 'revisar', 'enquadrar', 'selecionadas', 'modo', 'focar', 'arame', 'visao', 'anguloDaZebra', 'azimute', 'mirar', 'distancia']);
function cameraDaCaptura(opcoes, resposta, indice, vista) {
  const camera = { vista };
  for (const campo of CAMPOS_DA_CAMERA) if (opcoes[campo] !== undefined && opcoes[campo] !== null && opcoes[campo] !== false) camera[campo] = opcoes[campo];
  const luz = opcoes.visao === 'luz-rasante' ? resposta?.resultado?.visao?.dados : null;
  if (Number.isFinite(Number(luz?.azimute)) && opcoes.azimute == null) camera.azimuteDaLuz = Number(luz.azimute);
  if (Number.isFinite(Number(luz?.elevacao))) camera.elevacaoDaLuz = Number(luz.elevacao);
  const e = resposta?.resultado?.vistas?.[indice]?.enquadramento ?? null;
  if (e) camera.enquadramento = { largura: e.largura, altura: e.altura, area: e.area, cortado: Boolean(e.cortado) };
  return camera;
}

/* As capturas da bancada saem em `tools/bancadas/out/`, que é de todas as peças. Cada uma é levada para a pasta do pacote logo depois de
   feita, e a resposta passa a dizer o caminho novo, que é o que o pedido e o manifesto citam. */
function levarParaAPasta(resposta, pasta) {
  const arquivos = resposta?.resultado?.arquivos;
  if (!Array.isArray(arquivos) || !arquivos.length) return resposta;
  const levados = arquivos.map((arquivo) => {
    if (typeof arquivo !== 'string' || !existsSync(arquivo) || resolve(dirname(arquivo)) === pasta) return arquivo;
    const destino = join(pasta, basename(arquivo));
    copyFileSync(arquivo, destino);
    rmSync(arquivo);
    return destino;
  });
  return { ...resposta, resultado: { ...resposta.resultado, arquivos: levados } };
}

const relativoAoPacote = (pasta, arquivo) => relative(pasta, arquivo).split(/[\\/]/).join('/');
function pngsDaPasta(pasta, sob = '') {
  if (!existsSync(join(pasta, sob))) return [];
  return readdirSync(join(pasta, sob), { withFileTypes: true }).flatMap((e) => {
    const nome = sob ? `${sob}/${e.name}` : e.name;
    if (e.isDirectory()) return e.name === PASTA_DO_ANTES_E_DEPOIS ? [] : pngsDaPasta(pasta, nome);
    return e.name.toLowerCase().endsWith('.png') ? [nome] : [];
  }).sort();
}

/**
 * As imagens do pacote para o `pacote.json`: `[{ arquivo, tipo, vista, resolucao, pedida?, camera }]`, com `arquivo` relativo à pasta do
 * pacote, `resolucao` medida no PNG e `pedida` a resolução do tipo. Entram as capturas da bancada (`capturas`, como `capturar` as
 * anota), as vistas de superfície, as montadas e a conferência do Blender; toda outra imagem da pasta entra como `outra`, sem câmera.
 */
export function imagensDoPacote({ pasta, peca, capturas = [], superficie = null, montada = null, conferenciaDoBlender = null }) {
  const imagens = new Map();
  const por = (arquivo, dado) => {
    const nome = relativoAoPacote(pasta, arquivo);
    if (nome.startsWith('..') || isAbsolute(nome)) return;
    imagens.set(nome, { arquivo: nome, ...dado, resolucao: resolucaoDoArquivo(arquivo) });
  };
  for (const { tipo, opcoes, resposta } of capturas) {
    arquivosDe(resposta).forEach((arquivo, i) => {
      const vista = resposta?.resultado?.vistas?.[i]?.nome ?? vistaDoArquivo(arquivo, peca) ?? 'vista';
      por(arquivo, { tipo, vista, pedida: RESOLUCAO_POR_TIPO[tipo], camera: cameraDaCaptura(opcoes, resposta, i, vista) });
    });
  }
  const daSuperficie = (lida, tipo) => {
    for (const { arquivo, vista, azimute, elevacao } of lida?.rasante ?? []) {
      por(arquivo, { tipo, vista, camera: { vista, visao: 'luz-rasante', ...(azimute != null ? { azimuteDaLuz: azimute } : {}), ...(elevacao != null ? { elevacaoDaLuz: elevacao } : {}) } });
    }
    for (const { arquivo, vista } of lida?.curvatura ?? []) por(arquivo, { tipo, vista, camera: { vista, visao: 'curvatura' } });
  };
  daSuperficie(superficie, 'superficie');
  daSuperficie(conferenciaDoBlender, 'blender');
  (montada?.arquivos ?? []).forEach((arquivo, i) => {
    const e = montada.enquadramentos?.[i] ?? {};
    por(arquivo, {
      tipo: 'montada', vista: e.vista ?? 'vista', pedida: RESOLUCAO_POR_TIPO.montada,
      camera: { vista: e.vista ?? 'vista', foco: montada.instancia, ...(e.largura != null ? { enquadramento: { largura: e.largura, altura: e.altura, cortado: Boolean(e.cortado) } } : {}) },
    });
  });
  for (const nome of pngsDaPasta(pasta)) if (!imagens.has(nome)) imagens.set(nome, { arquivo: nome, tipo: 'outra', vista: null, camera: null, resolucao: resolucaoDoArquivo(join(pasta, nome)) });
  return [...imagens.values()];
}

/** Os pacotes numerados de uma peça, em ordem: `[{ numero, pasta }]`, só as pastas `rodada-NN` de dentro de `pastaDaPeca`. */
export function pacotesDaPeca(pastaDaPeca) {
  if (!existsSync(pastaDaPeca)) return [];
  return readdirSync(pastaDaPeca, { withFileTypes: true })
    .filter((e) => e.isDirectory() && PASTA_NUMERADA.test(e.name))
    .map((e) => ({ numero: Number(PASTA_NUMERADA.exec(e.name)[1]), pasta: join(pastaDaPeca, e.name) }))
    .sort((a, b) => a.numero - b.numero);
}

/**
 * Ficam o pacote da rodada `numero` e o da anterior (o de maior número abaixo dela); os mais antigos são apagados, e nada fora das pastas
 * `rodada-NN` de `pastaDaPeca` é tocado. A pasta de número maior que `numero` (a peça que perdeu registros de rodada) não é apagada, e
 * volta em `adiante` para o aviso. Devolve `{ anterior, apagadas, adiante }`.
 */
export function apagarPacotesAntigos(pastaDaPeca, numero) {
  const todos = pacotesDaPeca(pastaDaPeca);
  const abaixo = todos.filter((p) => p.numero < numero);
  const anterior = abaixo.at(-1) ?? null;
  const apagadas = abaixo.slice(0, -1);
  for (const { pasta } of apagadas) rmSync(pasta, { recursive: true, force: true });
  return { anterior, apagadas, adiante: todos.filter((p) => p.numero > numero) };
}

const comandoDoAntesEDepois = (peca, imagem = '<imagem>') => `npm run vistas:critica -- ${peca} --antes-e-depois=${imagem}`;

function lerPacote(pasta, papel, peca) {
  const arquivo = join(pasta, MANIFESTO_DO_PACOTE);
  const refazer = `Gere o pacote com \`npm run vistas:critica -- ${peca}\` e peça o antes e depois de novo.`;
  if (!existsSync(arquivo)) throw new Error(`o antes e depois recebeu como pacote ${papel} a pasta ${pasta}, que não tem ${MANIFESTO_DO_PACOTE}; esperado o pacote que o vistas:critica grava. ${refazer}`);
  let dado;
  try { dado = JSON.parse(readFileSync(arquivo, 'utf8')); } catch (erro) { throw new Error(`o antes e depois recebeu ${arquivo}, que não é JSON válido (${erro.message}); esperado o manifesto do pacote ${papel}. ${refazer}`); }
  if (dado?.formato !== FORMATO_DO_MANIFESTO || !Array.isArray(dado.imagens)) {
    throw new Error(`o pacote ${papel} em ${pasta} não lista as imagens com a resolução e a câmera (foi gravado antes de 2026-11-18, ou não é o manifesto do pacote); esperado \`imagens\` no ${MANIFESTO_DO_PACOTE}. ${refazer}`);
  }
  if (dado.peca !== peca) throw new Error(`o pacote ${papel} em ${pasta} é da peça '${dado.peca}', e o antes e depois foi pedido para '${peca}'; esperado dois pacotes da mesma peça. Rode \`${comandoDoAntesEDepois(dado.peca)}\`, ou aponte a pasta certa em --pacote-${papel}=<pasta>.`);
  return dado;
}

/**
 * As duas pastas do antes e depois de uma peça: as dadas, ou as duas de maior número em `critica-<peça>/`. Recusa quando não há
 * pacote numerado e quando só há um.
 */
export function pastasDoAntesEDepois(peca, { atual = null, anterior = null, base = SAIDA_PADRAO } = {}) {
  if (atual && anterior) return { atual: resolve(atual), anterior: resolve(anterior) };
  const pastaDaPeca = pastaDaRodada(peca, base);
  const numerados = pacotesDaPeca(pastaDaPeca);
  const aAtual = atual ? { pasta: resolve(atual), numero: null } : numerados.at(-1) ?? null;
  if (!aAtual) throw new Error(`o antes e depois de '${peca}' não achou pacote em ${pastaDaPeca} (nenhuma pasta rodada-NN); esperado o pacote desta rodada e o da anterior. Gere o desta com \`npm run vistas:critica -- ${peca}\`, ou aponte os dois com --pacote-atual=<pasta> e --pacote-anterior=<pasta>.`);
  const aAnterior = anterior ? { pasta: resolve(anterior) } : numerados.filter((p) => p.pasta !== aAtual.pasta && (aAtual.numero === null || p.numero < aAtual.numero)).at(-1) ?? null;
  if (!aAnterior) {
    throw new Error(`o antes e depois de '${peca}' achou só o pacote de ${aAtual.pasta}, e a anterior não existe em ${pastaDaPeca}; esperado dois pacotes, o desta rodada e o da anterior. `
      + `A anterior passa a existir quando a rodada for registrada e \`npm run vistas:critica -- ${peca}\` gravar a seguinte; para comparar com um pacote guardado em outra pasta, use \`${comandoDoAntesEDepois(peca)} --pacote-anterior=<pasta>\`.`);
  }
  return { atual: aAtual.pasta, anterior: aAnterior.pasta };
}

const semEnquadramento = (camera) => Object.fromEntries(Object.entries(camera ?? {}).filter(([campo]) => campo !== 'enquadramento'));
const textoDaCamera = (camera) => JSON.stringify(Object.fromEntries(Object.entries(semEnquadramento(camera)).sort(([a], [b]) => a.localeCompare(b))));
const ocupacao = (e) => (e ? `${Math.round(e.largura * 100)} % da largura e ${Math.round(e.altura * 100)} % da altura` : null);
const MARGEM_DO_PAR = 16;
const FAIXA_DO_PAR = 64;
const FUNDO_DO_PAR = [255, 255, 255];
/* a diferença de ocupação do quadro, em fração do quadro, acima da qual o relatório avisa que a escala das duas imagens difere */
export const FOLGA_DO_ENQUADRAMENTO = 0.01;

/**
 * O antes e depois de uma imagem: a do pacote `anterior` à esquerda e a do `atual` à direita, cada uma com o nome da pasta e a receita
 * dela escritos em cima, gravadas em `<atual>/antes-e-depois/<imagem>`. `imagem` é o nome da imagem no `pacote.json` (relativo à
 * pasta) ou um trecho dele que só uma imagem tenha. Recusa a imagem que não existe ou é ambígua, a que a anterior não tem, e a câmera
 * ou a resolução que diferem entre as duas. Devolve `{ arquivo, imagem, antes, depois, enquadramento, avisos }`.
 */
export function antesEDepois(peca, { atual, anterior, imagem }) {
  const depois = lerPacote(atual, 'atual', peca);
  const antes = lerPacote(anterior, 'anterior', peca);
  const pedido = String(imagem ?? '').trim();
  const exata = depois.imagens.filter((i) => i.arquivo === pedido);
  const candidatas = exata.length ? exata : depois.imagens.filter((i) => pedido && i.arquivo.includes(pedido));
  const lista = (imagens) => imagens.map((i) => `  ${i.arquivo}`).join('\n');
  if (!candidatas.length) throw new Error(`o antes e depois recebeu a imagem "${pedido}", que o pacote atual (${atual}) não tem; esperado o nome de uma destas, ou um trecho que só uma tenha:\n${lista(depois.imagens)}\nRode \`${comandoDoAntesEDepois(peca)}\` com uma delas.`);
  if (candidatas.length > 1) throw new Error(`o antes e depois recebeu "${pedido}", que casa com ${candidatas.length} imagens do pacote atual; esperado um trecho que só uma tenha:\n${lista(candidatas)}\nRode \`${comandoDoAntesEDepois(peca)}\` com o nome inteiro de uma delas.`);
  const [a] = candidatas;
  const b = antes.imagens.find((i) => i.arquivo === a.arquivo);
  if (!b) throw new Error(`o antes e depois recebeu a imagem ${a.arquivo}, e o pacote anterior (${anterior}) não tem imagem com esse nome: a rodada anterior não capturou essa vista, ou a capturou com outro nome e outra câmera numa versão anterior da ferramenta (as vistas da peça sozinha ganharam o enquadramento e o sufixo -enquadrado em 2026-11-26); esperado uma imagem que as duas rodadas tenham. Rode \`${comandoDoAntesEDepois(peca)}\` com outra.`);
  if (textoDaCamera(a.camera) !== textoDaCamera(b.camera)) {
    throw new Error(`o antes e depois de ${a.arquivo} recebeu duas câmeras diferentes: a anterior foi tirada com ${textoDaCamera(b.camera)} e a atual com ${textoDaCamera(a.camera)}; esperado a mesma câmera nas duas, porque imagens de câmeras diferentes lado a lado mostram a mudança da câmera como se fosse da peça. `
      + `Gere os dois pacotes com a mesma versão da ferramenta (\`npm run vistas:critica -- ${peca}\`).`);
  }
  if (!a.resolucao || !b.resolucao || a.resolucao.largura !== b.resolucao.largura || a.resolucao.altura !== b.resolucao.altura) {
    throw new Error(`o antes e depois de ${a.arquivo} recebeu duas resoluções diferentes: a anterior tem ${emTexto(b.resolucao)} e a atual ${emTexto(a.resolucao)}; esperado a mesma resolução nas duas (a do tipo '${a.tipo}'${a.pedida ? `, ${a.pedida}` : ''}). `
      + `Gere os dois pacotes com a mesma versão da ferramenta (\`npm run vistas:critica -- ${peca}\`).`);
  }
  const lados = [{ dado: antes, pasta: anterior, papel: 'antes' }, { dado: depois, pasta: atual, papel: 'depois' }].map(({ dado, pasta, papel }) => {
    const arquivo = join(pasta, a.arquivo);
    if (!existsSync(arquivo)) throw new Error(`o antes e depois recebeu ${a.arquivo}, que o ${MANIFESTO_DO_PACOTE} de ${pasta} cita e não existe mais no disco; esperado a imagem na pasta do pacote. Gere o pacote de novo com \`npm run vistas:critica -- ${peca}\`.`);
    return { papel, pasta, nome: basename(pasta), receita: String(dado.receita ?? '').replace(/^sha256:/, '').slice(0, 8), arquivo, im: dePng(readFileSync(arquivo)) };
  });
  const largura = lados.reduce((soma, l) => soma + l.im.largura, 0) + 3 * MARGEM_DO_PAR;
  const altura = FAIXA_DO_PAR + Math.max(...lados.map((l) => l.im.altura)) + MARGEM_DO_PAR;
  const im = tela(largura, altura, FUNDO_DO_PAR);
  escreverNoCorte(im, `${peca}: ${a.arquivo}`, MARGEM_DO_PAR, 10);
  let x = MARGEM_DO_PAR;
  for (const l of lados) {
    escreverNoCorte(im, `${l.papel}: ${l.nome}${l.receita ? ` (receita ${l.receita})` : ''}`, x, 36, l.papel === 'antes' ? [150, 60, 20] : [20, 90, 150]);
    colar(im, l.im, x, FAIXA_DO_PAR);
    x += l.im.largura + MARGEM_DO_PAR;
  }
  const destino = join(atual, PASTA_DO_ANTES_E_DEPOIS, a.arquivo);
  mkdirSync(dirname(destino), { recursive: true });
  writeFileSync(destino, paraPng(im));
  const eA = b.camera?.enquadramento ?? null;
  const eD = a.camera?.enquadramento ?? null;
  const avisos = [];
  if (eA && eD && (Math.abs(eA.largura - eD.largura) > FOLGA_DO_ENQUADRAMENTO || Math.abs(eA.altura - eD.altura) > FOLGA_DO_ENQUADRAMENTO)) {
    avisos.push(`a peça ocupava ${ocupacao(eA)} do quadro antes e ocupa ${ocupacao(eD)} depois: a bancada enquadra pela caixa da peça, a caixa mudou, e a escala das duas imagens não é a mesma.`);
  }
  return {
    arquivo: destino, imagem: a.arquivo, resolucao: a.resolucao, camera: semEnquadramento(a.camera),
    antes: { pasta: anterior, nome: lados[0].nome, receita: antes.receita ?? null, enquadramento: eA },
    depois: { pasta: atual, nome: lados[1].nome, receita: depois.receita ?? null, enquadramento: eD },
    avisos,
  };
}

/** O relatório do antes e depois, em texto. */
export function relatorioDoAntesEDepois(peca, feito) {
  const linhas = [`vistas:critica — antes e depois de ${peca}`, '', `  ${feito.arquivo}`,
    `  imagem: ${feito.imagem}, ${emTexto(feito.resolucao)} cada lado, câmera ${JSON.stringify(feito.camera)}`,
    `  antes (à esquerda): ${feito.antes.pasta}, receita ${feito.antes.receita ?? 'não dita'}${feito.antes.enquadramento ? `; a peça ocupa ${ocupacao(feito.antes.enquadramento)} do quadro` : ''}`,
    `  depois (à direita): ${feito.depois.pasta}, receita ${feito.depois.receita ?? 'não dita'}${feito.depois.enquadramento ? `; a peça ocupa ${ocupacao(feito.depois.enquadramento)} do quadro` : ''}`];
  for (const aviso of feito.avisos) linhas.push('', `AVISO: ${aviso}`);
  return `${linhas.join('\n')}\n`;
}

export function partesDoPlano(receita) {
  const partes = receita?.PLANO?.partes;
  if (!Array.isArray(partes) || partes.length === 0) return [];
  return partes.map((parte) => parte?.nome).filter((nome) => typeof nome === 'string' && nome);
}

/* ---------- o lado de onde cada vista olha ---------- */

/** Onde a vista da bancada olha, em texto ("olha de +x e vê o lado direito; ..."), ou null para uma vista que não existe; a frase e a
    tabela das vistas moram em `lados-das-vistas.mjs`, que a prancha modelo e foto também usa. */
export const ladoDaVista = ladoDaVistaDaBancada;

/** A vista de uma captura da bancada, pelo nome do arquivo (`bancada-<peça>-<vista>[-opções].png`), ou null se não achar. */
export function vistaDoArquivo(arquivo, peca) {
  let nome = basename(arquivo);
  const prefixo = prefixoDaPeca(peca);
  if (nome.startsWith(prefixo)) nome = nome.slice(prefixo.length);
  return /^(isometrica|frontal|traseira|direita|esquerda|superior|inferior)(?=-|\.png$)/.exec(nome)?.[1]
    ?? /-(isometrica|frontal|traseira|direita|esquerda|superior|inferior)(?=-|\.png$)/.exec(nome)?.[1] ?? null;
}

/** O que a composta do esboço mostra, na ordem da grade: isométrica e frontal em cima, lateral e superior embaixo. */
export const VISTAS_DA_COMPOSTA = ['isometrica', 'frontal', 'lateral', 'superior'];

/* ---------- a escolha da unidade do alvo ---------- */

/**
 * A unidade do esboço que o alvo desenha: a que tem mais das formas que o `REFINA.esboco` liga, lida em `dados` (a saída de
 * `formasDoEsboco`, onde cada forma traz a `unidade` em que o esboço a declarou). Empate de contagem vai para o nome que vem primeiro.
 * `ids` são as formas ligadas. Devolve `{ unidade, contagem, semUnidade, ausentes }`: `unidade` é null quando nenhuma forma ligada
 * declara unidade (então o alvo é o esboço inteiro), `contagem` diz quantas formas ligadas cada unidade tem, `semUnidade` os ids
 * ligados que não declaram unidade e `ausentes` os que a opção não tem.
 */
export function unidadeDoAlvo(dados, ids) {
  const porId = new Map((dados?.formas ?? []).map((forma) => [forma.id, forma]));
  const contagem = {};
  const semUnidade = [];
  const ausentes = [];
  for (const id of ids) {
    const forma = porId.get(id);
    if (!forma) { ausentes.push(id); continue; }
    if (typeof forma.unidade === 'string' && forma.unidade) contagem[forma.unidade] = (contagem[forma.unidade] ?? 0) + 1;
    else semUnidade.push(id);
  }
  const unidade = Object.entries(contagem).sort(([a, n], [b, m]) => (m - n) || (a < b ? -1 : a > b ? 1 : 0))[0]?.[0] ?? null;
  return { unidade, contagem, semUnidade, ausentes };
}

/* ---------- as referências do plano ---------- */

/* As imagens que `PLANO.referencias` cita moram em `referencias-do-plano.mjs`, que o `descrever-peca` também lê sem carregar a captura. */
export { avisoDasReferenciasIgnoradas, referenciasDoPlano, referenciasSemLeitura };

/* ---------- o pedido ---------- */

const lista = (itens) => itens.map((item) => `- ${item}`);
const mm = (n) => String(n).replace('.', ',');

/* ---------- a referência que vale para cada vista ---------- */

/* O lado de onde uma referência olha, pelo nome do arquivo: as palavras do nome, sem acento, em que cada lado tem os nomes que o
   acervo usa (`frente.ia.png`, `carcaca-lado.ia.png`, `tras.ia.png`, `cima.ia.png`). Nome com dois lados, ou com nenhum, não diz. O
   crítico do protetor comparou a vista de lado com as fotos de frente e de trás, porque o pedido listava as referências sem dizer de
   que lado cada uma olha nem qual vale para cada vista do modelo. */
export const LADOS_DA_REFERENCIA = Object.freeze({
  frontal: 'frontal', frente: 'frontal', traseira: 'traseira', traseiro: 'traseira', tras: 'traseira', lateral: 'lateral', lado: 'lateral',
  superior: 'superior', topo: 'superior', cima: 'superior', inferior: 'inferior', baixo: 'inferior',
});
/* os lados que só a declaração dá: direita e esquerda pelo nome confundiriam o lado do objeto com o da vista */
export const LADOS_DECLARAVEIS = Object.freeze(['frontal', 'traseira', 'lateral', 'direita', 'esquerda', 'superior', 'inferior', 'isometrica']);
const semAcento = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** O lado de uma referência pelo nome do arquivo (um de `LADOS_DA_REFERENCIA`), ou null. */
export function ladoDoNome(caminho) {
  const achados = new Set(semAcento(basename(String(caminho))).split(/[^a-z]+/).map((p) => LADOS_DA_REFERENCIA[p]).filter(Boolean));
  return achados.size === 1 ? [...achados][0] : null;
}

const BANCADA_DA_VISTA_DO_ESBOCO = Object.freeze(Object.fromEntries(Object.entries(VISTA_DO_ESBOCO).map(([b, e]) => [e, b])));
const OPOSTA_DA_BANCADA = Object.freeze({ frontal: 'traseira', traseira: 'frontal', direita: 'esquerda', esquerda: 'direita', superior: 'inferior', inferior: 'superior' });

/** As vistas do modelo que olham do mesmo lado que a referência de `lado`, `{ mesma, oposta }` em nomes da bancada, com a orientação
 *  do esboço quando há: a frente do objeto em -z põe a referência de frente na vista traseira da bancada. */
export function vistasDaReferencia(lado, orientacao = null) {
  let mesma;
  if (lado === 'frontal' || lado === 'traseira') {
    const frente = BANCADA_DA_VISTA_DO_ESBOCO[vistaDoMesmoOlho('frontal', orientacao).vista];
    mesma = lado === 'frontal' ? frente : OPOSTA_DA_BANCADA[frente];
  } else if (lado === 'lateral') {
    mesma = BANCADA_DA_VISTA_DO_ESBOCO[vistaDoMesmoOlho('lateral', orientacao).vista];
  } else if (LADOS_DECLARAVEIS.includes(lado)) {
    mesma = lado;
  } else {
    return null;
  }
  return { mesma, oposta: OPOSTA_DA_BANCADA[mesma] ?? null };
}

/* O olho de uma imagem de referência: o lado que ela declara ou que o nome diz, com o texto da vista do modelo que olha do mesmo lado,
   ou nada quando nenhum dos dois diz. */
function olhoDaReferencia({ caminho, lado = null }, orientacao) {
  const vistas = vistasDaReferencia(lado ?? ladoDoNome(caminho), orientacao);
  return vistas ? ladoDaVista(vistas.mesma, orientacao) : null;
}

/**
 * Para cada vista do modelo em `vistas`, as referências que olham do mesmo lado e as que olham do lado oposto, e os contornos em mm
 * que medem aquele lado: `[{ vista, mesmas: [nome], opostas: [nome], contornos: [{ arquivo, deImagem }] }]`. `referencias` são
 * `{ caminho, lado? }`; `contornos` são `{ arquivo, lado, deImagem }`.
 */
export function referenciasPorVista(vistas, referencias, contornos = [], orientacao = null) {
  const lados = referencias.map((r) => ({ nome: basename(r.caminho), vistas: vistasDaReferencia(r.lado ?? ladoDoNome(r.caminho), orientacao) }));
  const deContorno = contornos.map((c) => ({ ...c, vistas: vistasDaReferencia(c.lado, orientacao) })).filter((c) => c.vistas);
  return vistas.map((vista) => ({
    vista,
    mesmas: lados.filter((l) => l.vistas?.mesma === vista).map((l) => l.nome),
    opostas: lados.filter((l) => l.vistas?.oposta === vista).map((l) => l.nome),
    contornos: deContorno.filter((c) => c.vistas.mesma === vista || (c.lado === 'lateral' && c.vistas.oposta === vista))
      .map(({ arquivo, deImagem }) => ({ arquivo, deImagem })),
  }));
}

function linhaDaReferenciaPorVista({ vista, mesmas, opostas, contornos }) {
  const nomes = (l) => l.map((n) => `\`${n}\``).join(', ');
  const partes = [];
  if (mesmas.length) partes.push(`compare com ${nomes(mesmas)}`);
  if (opostas.length) partes.push(`${nomes(opostas)} ${opostas.length > 1 ? 'olham' : 'olha'} do lado oposto e vale${opostas.length > 1 ? 'm' : ''} só para o contorno, espelhado, e não para o que só existe de um lado`);
  const semImagem = !mesmas.length && !opostas.length;
  for (const { arquivo, deImagem } of contornos) {
    partes.push(deImagem
      ? `a medida deste lado vem dos contornos em mm de \`${basename(arquivo)}\`, tirados de \`${basename(deImagem)}\`, e não da proporção da imagem`
      : semImagem
        ? `nenhuma imagem do pacote olha deste lado, e a referência dele são os contornos em mm de \`${basename(arquivo)}\`, tirados de uma imagem deste lado que não vai no pacote: a medida deste lado vem deles, e não da proporção de uma imagem`
        : `a medida deste lado vem dos contornos em mm de \`${basename(arquivo)}\`, tirados de uma imagem deste lado que não vai no pacote, e não da proporção de uma imagem`);
  }
  if (semImagem && !contornos.length) {
    partes.push(vista === 'isometrica'
      ? 'nenhuma referência olha deste lado; use esta vista para a forma em volume, sem comparar medida com as referências'
      : 'nenhuma referência olha deste lado; não compare esta vista com as referências de outro lado');
  } else if (semImagem) {
    partes.push('não compare esta vista com as imagens de outro lado');
  }
  return `${vista}: ${partes.join('; ')}.`;
}

/** Os contornos em mm que medem um lado do objeto: os citados no plano (`*.contornos.json`), os que acompanham uma imagem citada (o
 *  mesmo nome, com `.contornos.json` no lugar da extensão) e, na pasta das imagens citadas, os que não acompanham imagem nenhuma e
 *  dizem o lado no nome. `citadas` são os caminhos absolutos que o plano cita e que não são imagem. Devolve `[{ arquivo, lado, deImagem }]`. */
export function contornosDasReferencias({ imagens = [], citadas = [], existe = existsSync, listar = readdirSync } = {}) {
  const achados = new Map();
  const juntar = (arquivo, lado, deImagem) => { if (lado && !achados.has(arquivo)) achados.set(arquivo, { arquivo, lado, deImagem }); };
  for (const arquivo of citadas) if (arquivo.endsWith('.contornos.json')) juntar(arquivo, ladoDoNome(arquivo), null);
  for (const imagem of imagens) {
    const irmao = imagem.replace(/\.[a-z0-9]+$/i, '.contornos.json');
    if (irmao !== imagem && existe(irmao)) juntar(irmao, ladoDoNome(imagem), imagem);
  }
  for (const pasta of [...new Set(imagens.map((i) => dirname(i)))].sort()) {
    let nomes;
    try { nomes = listar(pasta); } catch { continue; }
    for (const nome of [...nomes].map(String).sort()) {
      if (!nome.endsWith('.contornos.json')) continue;
      const base = join(pasta, nome.slice(0, -'.contornos.json'.length));
      if (['.png', '.jpg', '.jpeg', '.webp'].some((ext) => existe(`${base}${ext}`))) continue;
      juntar(join(pasta, nome), ladoDoNome(nome), null);
    }
  }
  return [...achados.values()];
}

/**
 * O pedido ao crítico, em Markdown, de dados já resolvidos. Puro: não lê arquivo nem roda captura.
 *
 * `peca` é o nome da peça; `plano` o `PLANO` normalizado (ou null); `orientacao` a do esboço (ou null); `alvo` é
 * `{ imagem, unidade }` quando a receita refina um esboço (e null sem); `referencias` as imagens `{ caminho }`; `modelo` as imagens
 * do conjunto `{ arquivo, vista }` e `arame` as da malha `{ arquivo, vista, tipo }`; `montado` é `{ instancia, imagens: [{ arquivo,
 * vista }] }` ou null; `sobreposicao` é `{ arquivos, notas }` ou null; `partes` são `{ nome, imagens: [{ arquivo, vista }], caixaMm? }` (a caixa em mm, x y z, da malha executada) na ordem do
 * plano; `perguntas` as perguntas específicas da peça; `superficie` é `{ rasante: [{ arquivo, vista, azimute, iluminada }], curvatura: [{ arquivo,
 * vista }] }` na peça de lataria, ou null; `contornos` os contornos em mm de um lado (`contornosDasReferencias`); `encaixes` os cortes nos
 * encaixes com as vizinhas (`cortesDosEncaixes`).
 */
export function montarPedido(dados) {
  return secoesDoPedido(dados).flatMap((s) => s.linhas).join('\n');
}

/** As seções do pedido, `[{ chave, linhas }]`, na ordem do pedido de hoje; o pedido por perguntas fechadas (`montarPedidoFechado`) as
 *  reordena. Com `fechado`, a seção das partes não pede a linha por parte, porque a forma prometida vira pergunta fechada. */
export function secoesDoPedido({ peca, plano = null, orientacao = null, alvo = null, afastamentos = [], referencias = [], naoConstruidas = [], aceitas = [], modelo = [], arame = [], montado = null, sobreposicao = null, partes = [], perguntas = [], superficie = null, reflexo = null, contornos = [], contornoSobreposto = null, encaixes = [], medicao = null, pranchaDesenhada = null, referenciasFora = [], pacote = null }, { fechado = false } = {}) {
  const imagem = ({ arquivo, vista, tipo }) => `${vista}${tipo ? `, ${tipo}` : ''}: ${arquivo}`;
  /* O lado de cada vista é dito uma vez, em Modelo, e vale pelo nome para o modelo, o montado e as partes: dito junto de cada imagem,
     o mesmo texto longo se repetia mais de vinte vezes na peça de onze partes. */
  const vistasDoPedido = vistasUsadas({ modelo, arame, montado, partes });
  const S = [];
  let L = [];
  const abrir = (chave) => { L = []; S.push({ chave, linhas: L }); };
  abrir('cabecalho');
  L.push(`# Pedido ao crítico visual: ${peca}`, '', 'Abra com `Read` cada imagem citada abaixo e olhe; não leia nenhum outro arquivo. Todos os caminhos são absolutos.', '');

  if (medicao) L.push(`Medição da receita: ${medicao.passou ? `passou (${medicao.sha256})` : `NÃO FEITA: ${medicao.motivo}`}.`, '');

  /* o pacote padrão diz o que trouxe e por quê, e o que deixou de fora; o completo não tem o que dizer, e o pedido dele é o de sempre */
  if (pacote?.tipo === PACOTE_PADRAO) {
    L.push(
      'Este pedido traz o conjunto padrão de imagens da peça, e não todas as que ela pode ter. Entraram:', '',
      ...lista(pacote.entrou), '',
      'Ficaram de fora:', '',
      ...lista(pacote.fora), '',
      'O que ficou de fora não é ausência nem defeito. Julgue pelo que veio; a pergunta que depender de uma imagem que não veio se responde `não dá para ver`, dizendo qual imagem faltou.', '',
    );
  }

  if (plano) {
    abrir('objeto');
    L.push('## Objeto', '', plano.objeto, '', `Escala: ${plano.escala.medida}, ${mm(plano.escala.milimetros)} mm.`, '');
  }

  abrir('alvo');
  L.push('## Alvo', '');
  if (alvo) {
    L.push(
      `O alvo é a composta ${alvo.unidade ? `da unidade \`${alvo.unidade}\`` : 'do esboço inteiro'} do esboço aprovado: as quatro vistas numa imagem de duas por duas, sem legenda, `
      + `a isométrica e a frontal em cima, a lateral e a superior embaixo. ${fechado ? 'As perguntas fechadas de forma comparam o modelo a ela' : 'A nota do veredito é a fidelidade do modelo a ela'}, e \`alvo\` do veredito leva este caminho:`,
      '', `- ${alvo.imagem}`, '', 'De onde cada vista da composta olha:', '',
      ...lista(VISTAS_DA_COMPOSTA.map((vista) => `${vista}: ${linhaDaVista(vista, orientacao).slice(vista.length + 2)}`)),
    );
    if (afastamentos.length) {
      L.push(
        '', 'A pessoa decidiu que estas partes se afastam do alvo de propósito, e a receita o declara. O afastamento dito aqui não é defeito; '
        + 'julgue o resto da forma delas contra o alvo, e aponte só a diferença que passa do que está declarado. Os vetores estão em mm, '
        + 'no quadro do esboço, com y para cima:', '',
        ...lista(afastamentos.map(({ parte, texto }) => `${parte}: ${texto}`)),
      );
    }
  } else {
    L.push(pranchaDesenhada
      ? `A receita não refina um esboço aprovado, e o alvo é a prancha desenhada da seção seguinte, que está na mesma escala do modelo: \`alvo\` do veredito leva o caminho do desenho que o plano cita, no repositório (as imagens da seção seguinte ficam fora dele, e o registro da rodada as recusa como alvo): ${pranchaDesenhada.linhas.map((l) => l.caminho).join(' ou ')}.`
      : referencias.length
      ? 'A receita não refina um esboço aprovado, e o alvo é a referência da seção seguinte: `alvo` do veredito leva o caminho da imagem de referência que você comparou.'
      : 'A receita não refina um esboço aprovado e o pedido não traz imagem de referência: `alvo` do veredito leva o texto `sem alvo: <motivo>`, com o motivo em uma frase. Não ponha ali o caminho do pedido nem de qualquer imagem do pacote.');
  }
  L.push('');

  abrir('referencias');
  L.push('## Referências', '');
  if (referencias.length) {
    L.push(
      alvo
        ? 'O objeto real, em outra escala que o modelo e sem a divisão em partes. A nota não é contra elas: elas servem à pergunta de forma sobre onde o alvo difere da referência real, mais abaixo.'
        : 'O objeto real, em outra escala que o modelo e sem a divisão em partes.',
      '',
      ...lista(referencias.map((referencia) => {
        const olho = olhoDaReferencia(referencia, orientacao);
        const externa = referencia.externa ? ` (referência externa, trazida por quem conduz${referencia.lado ? `; vale para a vista ${referencia.lado}` : ''})` : '';
        /* a orientação dita por quem conduz vale no lugar da frase dos eixos, que supõe a imagem olhando reto pela vista */
        const dita = referencia.orientacaoDita;
        const lado = dita
          ? ` (orientação da imagem, dita por quem conduz: ${dita}. Gire a imagem mentalmente para essa orientação antes de comparar com o modelo, e confira dorso, gume, frente e fundo por ela, e não pela posição na imagem)`
          : olho
            ? ` (o olho da imagem: ${olho})`
            : '';
        const aviso = referencia.externa && !dita
          ? ' (aviso: esta referência externa pode estar girada ou espelhada em relação à vista, e a correspondência de lados não foi declarada; não conclua inversão de lados só pela posição na imagem, e diga no veredito o que você presumiu)'
          : '';
        return `${basename(referencia.caminho)}: ${referencia.caminho}${externa}${lado}${aviso}`;
      })),
    );
  } else {
    L.push(pranchaDesenhada ? 'O plano não cita foto nem imagem de referência além da prancha desenhada, que tem a seção seguinte.' : 'O plano não cita imagem de referência.');
  }
  if (naoConstruidas.length) {
    L.push(
      '', 'Referências que a receita NÃO constrói (outra variante ou alternativa descartada; o plano as declara em `referenciasNaoConstruidas`). Não compare o modelo com elas e não cobre defeito por diferir delas:', '',
      ...lista(naoConstruidas.map((c) => `${basename(c)}: não construída`)),
    );
  }
  if (aceitas.length) {
    L.push('', 'Diferenças da referência que fazem parte do combinado. A forma dita aqui é a que vale: não é defeito e não baixa a nota; aponte só o que passar dela:', '', ...lista(aceitas.map(({ parte, texto }) => `${parte}: ${texto}`)));
  }
  if (referenciasFora.length) {
    L.push('', `O plano cita também ${referenciasFora.join(', ')}, que não é imagem nem prancha desenhada e por isso não entra neste pedido: você não o lê, e a pergunta que dependa dele se responde \`não dá para ver\`.`);
  }
  L.push('');
  if (referencias.length || contornos.length) {
    L.push(
      'A referência que vale para cada vista do modelo. Compare cada vista só com a referência que olha do mesmo lado: a imagem de outro '
      + 'lado mostra outro contorno, e a largura de uma vista de frente não é o comprimento de uma vista de lado.', '',
      ...lista(referenciasPorVista(vistasDoPedido, referencias, contornos, orientacao).map(linhaDaReferenciaPorVista)), '',
    );
  }

  if (pranchaDesenhada) { abrir('prancha'); L.push(...secaoDaPranchaDesenhada(pranchaDesenhada, { orientacao, alvo })); }

  if (contornoSobreposto) { abrir('contorno'); L.push(...secaoDoContornoSobreposto(contornoSobreposto)); }

  abrir('modelo');
  L.push(
    '## Modelo', '',
    'As vistas do modelo, do conjunto montado e de cada parte olham, pelo nome, destes lados:', '',
    ...lista(vistasDoPedido.map((vista) => `${vista}: ${ladoDaVista(vista, orientacao)}`)), '',
    'As vistas da peça sozinha, em projeção ortográfica, para a proporção e a silhueta:', '',
    ...lista(modelo.map(imagem)), '',
    'A malha em arame e em raio X, para a topologia que a sombra esconde:', '',
    ...lista(arame.map(imagem)), '',
  );

  if (superficie) { abrir('superficie'); L.push(...secaoDaSuperficie(superficie)); }
  if (reflexo && VISOES_DO_REFLEXO.some((v) => reflexo[v]?.imagens?.length)) { abrir('reflexo'); L.push(...secaoDoReflexo(reflexo)); }

  if (montado) {
    abrir('montado');
    L.push(
      '## Montado', '',
      `O objeto montado até aqui, com a peça \`${montado.instancia}\` no centro do quadro, grande, e as outras peças ao redor, só para dar o contexto e a posição dela. O quadro fecha na caixa da peça, com uma folga, e as vistas olham dos lados descritos em Modelo:`, '',
      ...lista(montado.imagens.map(imagem)), '',
      ...(montado.fora?.length ? [`Ficaram de fora, porque as outras peças tapam a peça em foco: ${montado.fora.map((f) => `${f.vista} (a peça aparece em ${String(Math.round(f.visivel * 100))} % da silhueta dela)`).join(', ')}.`, ''] : []),
    );
  }

  if (encaixes.length) { abrir('encaixes'); L.push(...secaoDosEncaixes(encaixes)); }

  if (sobreposicao) {
    abrir('sobreposicao');
    L.push(
      '## Sobreposição', '',
      'Os cortes planos do modelo sobre os do sólido do alvo, na mesma escala: o alvo em vermelho grosso e o modelo em azul fino por cima, três cortes por eixo, cada um visto de frente, '
      + 'com a escala e uma barra de comprimento conhecido escritas no painel. Onde só o vermelho aparece, o alvo tem linha que o modelo não tem, e onde só o azul aparece, o contrário. '
      + 'Cada painel tem a escala dele: converta a diferença em pixels pela escala escrita antes de dar o tamanho dela.', '',
      ...lista(sobreposicao.arquivos.map((arquivo) => `${basename(arquivo, '.png').replace('sobreposicao-', 'cortes em ')}: ${arquivo}`)), '',
    );
    for (const nota of sobreposicao.notas ?? []) L.push(`Fora da sobreposição: ${nota}.`, '');
  }

  const semVista = pacote?.partesSemVista ?? [];
  if (partes.length || semVista.length) {
    abrir('partes');
    L.push('## Partes', '');
    if (semVista.length) {
      /* só quais têm vista e onde as outras aparecem: o pedido não diz por quê, nem que a parte sem vista está certa */
      L.push(`${partes.length ? 'Só as partes abaixo têm vista isolada neste pedido' : 'Nenhuma parte tem vista isolada neste pedido'}. Sem vista isolada: ${semVista.map((n) => `\`${n}\``).join(', ')}. Elas aparecem nas vistas da peça inteira, em Modelo, e se julgam por essas vistas como as outras: a falta da vista isolada não é ausência da parte e não diz que ela está certa.`, '');
    }
  }
  if (partes.length) {
    L.push(`Uma vista isolada de cada parte, olhando dos lados descritos em Modelo, com a forma e a técnica que o plano prometeu para ela. ${fechado ? 'A forma prometida de cada parte é perguntada, afirmação por afirmação, nas perguntas fechadas, mais abaixo. ' : 'Diga, em uma linha por parte, se a forma que você vê é a prometida; parte prometida que não aparece na imagem é ausência. '}Feição menor que uns 10 mm só se julga pela vista de perto, quando a parte a traz; sem ela, a imagem isolada não a mostra e você não aponta defeito nem aprova a feição.`, '');
    for (const { nome, imagens, caixaMm = null, dePerto = [] } of partes) {
      const prometida = plano?.partes.find((p) => p.nome === nome);
      L.push(`### ${nome}`, '');
      /* no pedido fechado a forma prometida chega como afirmações nas perguntas, sem a medida e a contagem que a imagem não mostra */
      if (prometida) L.push(...(fechado ? [] : [`Forma prometida: ${prometida.forma}`, '']), `Técnica prometida: ${prometida.tecnica}`, '');
      if (caixaMm) L.push(`Caixa da parte na malha executada: ${caixaMm.map((n) => mmTexto(n).replace(' mm', '')).join(' por ')} mm (x, y, z); a vista isolada não tem escala, e o tamanho e a espessura da parte se julgam por esta caixa.`, '');
      L.push(...lista(imagens.map(imagem)), '');
      if (dePerto.length) {
        L.push('Vistas de perto, com a câmera mirando o ponto, a parte e as vizinhas visíveis, em projeção ortográfica:', '',
          ...lista(dePerto.map((d) => `de perto, ${d.oQue}: ponto [${d.ponto.map((n) => String(Math.round(n * 100) / 100).replace('.', ',')).join('; ')}] mm (x, y, z da peça), a imagem cobre ${d.campoMm} mm de largura: ${d.arquivo}`)), '');
      }
    }
  }

  if (plano?.criteriosDeReprovacao?.length) {
    abrir('criterios');
    L.push('## Critérios de reprovação', '', ...lista(plano.criteriosDeReprovacao), '');
  }

  const bloco = blocoDasPerguntas(perguntas);
  if (bloco) { abrir('perguntas'); L.push('## Perguntas', '', bloco, ''); }


  abrir('veredito');
  L.push('## Veredito', '', `No veredito em JSON, \`onde\`, \`evidencia\` e \`observacao\` têm até ${LIMITE_DO_VEREDITO} caracteres cada, porque o registro recusa o mais longo; o detalhe vai no texto da resposta.`, '');
  return S;
}

/* ---------- a forma prometida em afirmações que se veem ----------
 *
 * Na medida do item 8 (2026-11-17, cinco pares de respostas sobre o pacote da bicicleta), as perguntas que mudaram de resposta entre
 * as ordens eram quase todas compostas e traziam número que a imagem não mostra: "pinhão de 16 dentes", "pneu de 48 mm de largura e
 * 42 mm de altura", "dois trechos retos e dois enrolamentos". O crítico respondia `não` porque não contava os dentes, ou `sim` porque
 * a forma geral estava lá, e a resposta dependia da ordem. A contagem e a medida em milímetro são do `descrever`, que as mede; a
 * pergunta fechada fica com o que a imagem mostra. `semMedidas` tira do texto a medida com unidade, a coordenada (`x 202,9 a 233,3`),
 * o intervalo de números e a contagem antes do nome (`36 raios` vira `raios`, `de 16 dentes` vira `com dentes`), e
 * `afirmacoesDaForma` parte o que sobra nas vírgulas, nos dois-pontos e nos pontos e vírgulas de fora dos parênteses, juntando ao
 * vizinho o pedaço de uma palavra de conteúdo ("superior", "com sulcos") e o de até duas que só qualifica o anterior ("no movimento
 * central", "achatados e afunilados"), porque sozinhos eles não são afirmação. O que vem antes dos
 * dois-pontos é o nome da forma (`garfo reto`, `tubos redondos`), vira a primeira afirmação e vai entre parênteses nas outras. */
const NUM = String.raw`-?\d+(?:[.,]\d+)?`;
const FORA_DE_PALAVRA = String.raw`(?![\p{L}\d])`;
const ANTES_DO_NUMERO = String.raw`(?:(?:de|em|com|por|a|à|até|entre|uns|umas|cerca de|perto de|mais de|menos de|quase)\s+)*`;
const DIMENSAO = String.raw`(?:largura|meia[- ]largura|altura|diâmetro|espessura|raio|comprimento|profundidade|perna|faixa|chapa|folga|recuo|parede|aba|passo)`;
const DE_DIMENSAO = String.raw`(?:de|da|do)\s+${DIMENSAO}${FORA_DE_PALAVRA}`;
const UMA_MEDIDA = String.raw`${ANTES_DO_NUMERO}${NUM}(?:\s*(?:por|a|até|e|x|,)\s*${NUM})*\s*(?:(?:mm|cm|m|graus?|°|%)${FORA_DE_PALAVRA}(?:\s+${DE_DIMENSAO})?|${DE_DIMENSAO})`;
const MEDIDAS = new RegExp(String.raw`(?<![\p{L}\d])${UMA_MEDIDA}(?:\s*(?:,\s*|e\s+|ou\s+)${UMA_MEDIDA})*`, 'gu');
const UMA_COORDENADA = String.raw`${ANTES_DO_NUMERO}(?:centro\s+em\s+)?[xyz]\s+${NUM}(?:\s*(?:a|até)\s*${NUM})?${FORA_DE_PALAVRA}`;
const COORDENADAS = new RegExp(String.raw`(?<![\p{L}\d])${UMA_COORDENADA}(?:\s*(?:,\s*|e\s+)${UMA_COORDENADA})*`, 'gu');
const INTERVALOS = new RegExp(String.raw`(?<![\p{L}\d])${ANTES_DO_NUMERO}${NUM}(?:\s*(?:a|até|e|,)\s*${NUM})+${FORA_DE_PALAVRA}`, 'gu');
const CONTAGEM = String.raw`(?:\d+|dois|duas|três|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|quinze|vinte|trinta|quarenta)`;
/* a contagem é a que vem antes de um nome: "30 da boca" e "380 entre" são posição, e saem com os números soltos */
const NAO_E_NOME = String.raw`(?:e|ou|de|da|do|das|dos|a|o|as|os|à|ao|em|no|na|nos|nas|entre|até|com|por|para|sobre|sob)(?!\p{L})`;
const CONTAGENS = new RegExp(String.raw`(?<![\p{L}\d])(de\s+)?${CONTAGEM}\s+(?=\p{L})(?!${NAO_E_NOME})`, 'gu');
const NUMEROS_SOLTOS = new RegExp(String.raw`(?<![\p{L}\d])${ANTES_DO_NUMERO}${NUM}${FORA_DE_PALAVRA}`, 'gu');
const PALAVRA_PENDENTE = /\s+(?:e|ou|de|da|do|dos|das|em|a|à|até|com|por|entre|centro em)$/u;


/** O texto sem medida com unidade, coordenada, intervalo de números nem contagem antes do nome, com a pontuação arrumada. Puro. */
export function semMedidas(texto) {
  let t = String(texto)
    .replace(COORDENADAS, ' ')
    .replace(MEDIDAS, ' ')
    .replace(INTERVALOS, ' ')
    .replace(CONTAGENS, (_, de) => (de ? 'com ' : ''))
    .replace(NUMEROS_SOLTOS, ' ');
  t = t.replace(/\s+/g, ' ').replace(/\(\s+/g, '(').replace(/\s+([,;:)])/g, '$1').replace(/\(\s*[,;:]?\s*\)/g, '');
  for (let antes = null; antes !== t;) {
    antes = t;
    t = t.replace(/([,;:])\s*[,;]/g, '$1').replace(/\s+(?:e|ou|de|da|do|dos|das|em|a|à|até|com|por|entre)(?=[,;:)])/gu, '').replace(/([,;:(])\s*(?:e|ou)\s+(?=[,;:)])/gu, '$1');
  }
  return t.replace(/\s+([,;:)])/g, '$1').replace(/^[\s,;:]+|[\s,;:]+$/g, '').replace(/\s+/g, ' ');
}

/* parte o texto nos separadores dados, só fora dos parênteses */
function partirForaDosParenteses(texto, separadores) {
  const pedacos = [];
  let profundidade = 0;
  let atual = '';
  for (const c of texto) {
    if (c === '(') profundidade += 1;
    if (c === ')') profundidade = Math.max(0, profundidade - 1);
    if (profundidade === 0 && separadores.includes(c)) { pedacos.push(atual); atual = ''; } else atual += c;
  }
  pedacos.push(atual);
  return pedacos;
}

const limparPedaco = (p) => {
  let t = p.trim().replace(/^(?:e|ou)\s+/u, '');
  while (PALAVRA_PENDENTE.test(t)) t = t.replace(PALAVRA_PENDENTE, '');
  return t.trim();
};

/* as palavras que não contam para o tamanho de uma afirmação, e as que abrem um pedaço que só qualifica o anterior */
const PALAVRAS_VAZIAS = new Set(['e', 'ou', 'de', 'da', 'do', 'das', 'dos', 'a', 'o', 'as', 'os', 'à', 'ao', 'aos', 'às', 'no', 'na', 'nos', 'nas', 'em', 'um',
  'uma', 'uns', 'umas', 'com', 'sem', 'por', 'para', 'pelo', 'pela', 'sob', 'sobre', 'entre', 'até', 'dele', 'dela', 'num', 'numa', 'que', 'se', 'cada']);
const ABRE_QUALIFICACAO = /^(?:de|da|do|das|dos|no|na|nos|nas|em|com|sem|sob|sobre|entre|até|dentro|fora|acima|abaixo|atrás|junto|ao|à|para|pelo|pela|por|num|numa|cada|\p{L}+(?:ad|id)[oa]s?|\p{L}+ndo)$/u;
const conteudo = (texto) => (String(texto).toLowerCase().match(/\p{L}+/gu) ?? []).filter((p) => !PALAVRAS_VAZIAS.has(p)).length;
const qualifica = (texto) => ABRE_QUALIFICACAO.test(String(texto).toLowerCase().match(/\p{L}+/u)?.[0] ?? '');

/** Quantas palavras de conteúdo um pedaço precisa para ser afirmação sozinho: duas, e três quando ele abre qualificando o anterior
 *  (`no movimento central`, `achatados e afunilados`); o menor junta-se ao vizinho. */
export const PALAVRAS_DA_AFIRMACAO = Object.freeze({ nome: 2, qualificacao: 3 });

const sozinho = (p) => conteudo(p) >= (qualifica(p) ? PALAVRAS_DA_AFIRMACAO.qualificacao : PALAVRAS_DA_AFIRMACAO.nome);

/**
 * A forma prometida de uma parte em afirmações simples, sem medida nem contagem: `{ nome, afirmacoes }`. `nome` é o que vem antes dos
 * primeiros dois-pontos, ou null; ele é a primeira afirmação quando tem duas palavras de conteúdo. Sem nada que se veja (a forma só de
 * medidas), devolve `afirmacoes: []`. Puro e determinístico.
 */
export function afirmacoesDaForma(forma) {
  const limpo = semMedidas(String(forma).replace(/[.\s]+$/, ''));
  const [cabeca, ...resto] = partirForaDosParenteses(limpo, [':']);
  const nome = resto.length ? limparPedaco(cabeca) || null : null;
  const corpo = resto.length ? resto.join(',') : cabeca;
  const pedacos = partirForaDosParenteses(corpo, [',', ';']).map(limparPedaco).filter((p) => conteudo(p) > 0);
  const afirmacoes = [];
  let pendente = null;
  for (const p of pedacos) {
    const juntado = pendente ? `${pendente}, ${p}` : p;
    if (sozinho(juntado) && (pendente || !afirmacoes.length || sozinho(p))) { afirmacoes.push(juntado); pendente = null; }
    else if (afirmacoes.length && !pendente) afirmacoes[afirmacoes.length - 1] = `${afirmacoes.at(-1)}, ${p}`;
    else pendente = juntado;
  }
  if (pendente) {
    if (afirmacoes.length) afirmacoes[afirmacoes.length - 1] = `${afirmacoes.at(-1)}, ${pendente}`;
    else if (conteudo(pendente) >= PALAVRAS_DA_AFIRMACAO.nome) afirmacoes.push(pendente);
  }
  if (nome && conteudo(nome) >= PALAVRAS_DA_AFIRMACAO.nome) afirmacoes.unshift(nome);
  return { nome, afirmacoes: [...new Set(afirmacoes)] };
}

/* ---------- o pedido por perguntas fechadas, em duas ordens ----------
 *
 * O crítico do selim da bicicleta deu 5, 7, 5, 6, 7 e 5 em rodadas que mudavam pouco, e a nota do ombro do braço oscilou um ponto nas
 * três versões do pacote. Os trabalhos que estabilizaram o juiz visual trocaram a nota livre por perguntas fechadas, cada resposta
 * apontando a imagem, mostraram as imagens em duas ordens e só aceitaram o veredito que se manteve nas duas (plano de comparar com a
 * referência, fatia 6, pela pesquisa em `modulos/pesquisa/novidades-2026-11/agentes-de-ia-para-cad.md`). As perguntas saem do que a
 * receita já declara, e não de texto novo: a forma prometida de cada parte do `PLANO`, a referência do mesmo lado de cada vista, a
 * composta do alvo quando há, e cada critério de reprovação. A resposta é `sim`, `não` ou `não dá para ver`; a pergunta que muda de
 * resposta entre as duas ordens sai como "não verificável", e não como defeito; e a nota sai das respostas por `REGRA_DA_NOTA`.
 *
 * A pergunta de sim ou não convida o crítico a confirmar o que leu (é por isso que `perguntas-do-critico.js` recusa essa forma nas
 * perguntas abertas da família). Três coisas respondem a isso aqui: cada `sim` e `não` cita a imagem e diz o que ela mostra, as duas
 * polaridades se misturam (o `sim` de um critério é defeito, o `não` de uma pergunta de forma é defeito), e a ordem B inverte as seções
 * de imagem e a lista de perguntas, para a resposta que só vem da posição cair em "não verificável".
 *
 * O pedido de hoje (`pedido.md`) continua igual e é o que o laço despacha; os dois pedidos fechados saem ao lado dele, sobre as mesmas
 * imagens, para a variação se medir nos dois com o mesmo pacote (item 8 do gate de saída). */
export const FORMATO_DAS_PERGUNTAS_FECHADAS = 'mecanifica.perguntas-fechadas@1';
export const ARQUIVO_DAS_PERGUNTAS_FECHADAS = 'perguntas-fechadas.json';
export const ORDENS_DO_PEDIDO = Object.freeze(['a', 'b']);
export const arquivoDoPedidoFechado = (ordem) => `pedido-fechado-${ordem}.md`;
export const RESPOSTA_SIM = 'sim';
export const RESPOSTA_NAO = 'não';
export const NAO_DA_PARA_VER = 'não dá para ver';
export const NAO_VERIFICAVEL = 'não verificável';
export const RESPOSTAS_FECHADAS = Object.freeze([RESPOSTA_SIM, RESPOSTA_NAO, NAO_DA_PARA_VER]);
/* o grupo diz o peso do defeito na regra: o critério de reprovação é defeito estrutural, a forma é defeito de proporção ou de forma */
export const GRUPOS_DAS_PERGUNTAS = Object.freeze({
  forma: Object.freeze({ titulo: 'Perguntas de forma', defeitoSe: RESPOSTA_NAO, peso: 'defeito de forma' }),
  criterio: Object.freeze({ titulo: 'Perguntas dos critérios de reprovação', defeitoSe: RESPOSTA_SIM, peso: 'defeito estrutural' }),
});
/* A regra da nota, desde a medida do item 8 (2026-11-17). A anterior (9 com um defeito de forma, 8 com dois ou mais, 7, 6 e 5 pelos
   critérios) saturou: nas dez respostas da bicicleta, com dois, três ou quatro defeitos de forma, a nota foi 8 em todas, e a regra não
   separava o pacote de dois defeitos do de dez. Agora cada defeito tira o seu peso e nada satura até 0. Cada vista com referência, a
   composta do alvo e cada parte valem um ponto, repartido igualmente entre as perguntas delas, para a parte de muitas afirmações não
   pesar nem oscilar mais que a de uma; o primeiro defeito de critério tira 3, que mantém o teto de 7 da regra anterior para a peça com
   defeito estrutural, e cada um dos seguintes tira 1, que mantém o 6 e o 5 dela sem defeito de forma. */
export const PONTOS_DO_CRITERIO = Object.freeze({ primeiro: 3, seguinte: 1 });
export const REGRA_DA_NOTA = 'conte como defeito o `sim` de uma pergunta de critério de reprovação e o `não` de uma pergunta de forma; '
  + '`não dá para ver` não conta. Cada defeito de forma tira o que a pergunta diz entre parênteses: cada vista com referência, a composta '
  + 'do alvo e cada parte valem um ponto, repartido igualmente entre as perguntas delas. O primeiro defeito de critério tira 3 pontos e '
  + 'cada um dos seguintes tira 1. A nota é 10 menos o que os defeitos tiram, com uma casa decimal, e não fica abaixo de 0.';

/* as vistas que o pedido usa, pelo nome da bancada, na ordem do `VISTA_DO_ESBOCO`: as mesmas que a seção Modelo descreve */
function vistasUsadas({ modelo = [], arame = [], montado = null, partes = [] }) {
  const usadas = new Set([...modelo, ...arame, ...(montado?.imagens ?? []), ...partes.flatMap((p) => p.imagens)].map((i) => i.vista));
  return Object.keys(VISTA_DO_ESBOCO).filter((vista) => usadas.has(vista));
}

/**
 * As perguntas fechadas de um pedido, dos mesmos dados de `montarPedido`: `[{ id, grupo, origem, texto, defeitoSe, peso }]`, numeradas
 * `P1`, `P2`... na ordem A (forma antes de critério). Cada parte do `PLANO` dá uma pergunta por afirmação de `afirmacoesDaForma`, sem
 * medida nem contagem, e as perguntas de uma parte têm a mesma `origem` e dividem o ponto dela (`peso`); o critério de reprovação vale 1 e
 * sai sem medida, ou como está quando a medida é tudo o que ele diz. Puro e determinístico.
 */
export function perguntasFechadas(dados) {
  const { plano = null, alvo = null, referencias = [], orientacao = null } = dados;
  const brutas = [];
  if (alvo) brutas.push({ grupo: 'forma', origem: 'alvo', texto: 'Nas vistas do modelo que olham do mesmo lado que as da composta do alvo, a silhueta e o lugar de cada parte seguem os da composta?' });
  for (const l of dados.pranchaDesenhada?.linhas ?? []) brutas.push({ grupo: 'forma', origem: `prancha:${l.vista}`, texto: `Na vista ${l.vista} do modelo, a silhueta segue a da prancha desenhada \`${basename(l.caminho)}\`, que está na mesma escala em mm?` });
  for (const { vista, mesmas } of referenciasPorVista(vistasUsadas(dados), referencias, [], orientacao)) {
    if (!mesmas.length) continue;
    brutas.push({ grupo: 'forma', origem: `referencia:${vista}`, texto: `Na vista ${vista} do modelo, a silhueta e o lugar de cada parte seguem os de ${mesmas.map((n) => `\`${n}\``).join(' e ')}?` });
  }
  for (const { nome, forma } of plano?.partes ?? []) {
    const { nome: daForma, afirmacoes } = afirmacoesDaForma(forma);
    if (!afirmacoes.length) { brutas.push({ grupo: 'forma', origem: `parte:${nome}`, texto: `A parte \`${nome}\` aparece nas imagens?` }); continue; }
    for (const afirmacao of afirmacoes) {
      const contexto = daForma && afirmacao !== daForma ? ` (${daForma})` : '';
      brutas.push({ grupo: 'forma', origem: `parte:${nome}`, texto: `A parte \`${nome}\`${contexto} mostra isto nas imagens: ${afirmacao}?` });
    }
  }
  for (const [i, criterio] of (plano?.criteriosDeReprovacao ?? []).entries()) {
    const limpo = semMedidas(criterio.replace(/[.\s]+$/, ''));
    const texto = conteudo(limpo) >= PALAVRAS_DA_AFIRMACAO.nome ? limpo : criterio.replace(/[.\s]+$/, '');
    brutas.push({ grupo: 'criterio', origem: `criterio:${i + 1}`, texto: `As imagens mostram isto: ${texto}?` });
  }
  const porOrigem = new Map();
  for (const p of brutas) porOrigem.set(p.origem, (porOrigem.get(p.origem) ?? 0) + 1);
  return brutas.map((p, i) => Object.freeze({
    id: `P${i + 1}`, ...p, defeitoSe: GRUPOS_DAS_PERGUNTAS[p.grupo].defeitoSe, peso: p.grupo === 'forma' ? 1 / porOrigem.get(p.origem) : 1,
  }));
}

/** O peso de cada pergunta, `Map(id → peso)`: o `peso` gravado, ou, nas perguntas gravadas antes dele, o ponto da origem repartido
 *  entre as perguntas de forma dela e 1 no critério. */
export function pesosDasPerguntas(perguntas) {
  const porOrigem = new Map();
  for (const p of perguntas) if (p.grupo === 'forma') porOrigem.set(p.origem, (porOrigem.get(p.origem) ?? 0) + 1);
  return new Map(perguntas.map((p) => [p.id, Number.isFinite(p.peso) ? p.peso : p.grupo === 'forma' ? 1 / porOrigem.get(p.origem) : 1]));
}

const umaCasa = (x) => Math.round(x * 10) / 10;
const pesoTexto = (peso) => String(Math.round(peso * 100) / 100).replace('.', ',');

/** A nota pela `REGRA_DA_NOTA`, do que os defeitos de forma tiram e de quantos defeitos de critério há (os dois podem ser fracionários
 *  na junção das ordens). */
export function notaPelaRegra(forma, criterio) {
  const tira = forma + PONTOS_DO_CRITERIO.primeiro * Math.min(criterio, 1) + PONTOS_DO_CRITERIO.seguinte * Math.max(0, criterio - 1);
  return Math.max(0, umaCasa(10 - tira));
}

/* a ordem das seções de imagem em cada ordem: a A é a de hoje (referência antes do modelo); a B põe o modelo antes e a referência depois */
const SECOES_DA_ORDEM = Object.freeze({
  a: Object.freeze(['cabecalho', 'objeto', 'alvo', 'referencias', 'prancha', 'contorno', 'modelo', 'superficie', 'reflexo', 'montado', 'encaixes', 'sobreposicao', 'partes']),
  b: Object.freeze(['cabecalho', 'objeto', 'modelo', 'superficie', 'reflexo', 'montado', 'encaixes', 'sobreposicao', 'partes', 'prancha', 'contorno', 'alvo', 'referencias']),
});
/* as seções que o pedido fechado troca: os critérios viram perguntas, e as perguntas abertas e o veredito vão no fim */
const SECOES_DO_FIM = Object.freeze(['criterios', 'perguntas', 'veredito']);

function secaoDasPerguntasFechadas(perguntas, ordem) {
  const grupos = Object.keys(GRUPOS_DAS_PERGUNTAS);
  const L = [
    '## Perguntas fechadas', '',
    'Responda a cada pergunta com `sim`, `não` ou `não dá para ver`, olhando só as imagens deste pedido. `sim` e `não` citam a imagem em que você '
    + 'viu e dizem o que ela mostra, sem repetir a pergunta; `não dá para ver` vale quando nenhuma imagem mostra o que a pergunta pede, e não se '
    + 'adivinha. Responda cada pergunta pelo que a imagem mostra, e não pela resposta de outra pergunta. Cada pergunta de parte faz uma afirmação '
    + 'sobre a forma dela: se a imagem mostra a feição diferente ou sem ela, a resposta é `não`, e a evidência diz qual.', '',
    'Medida não se responde a olho. As perguntas não trazem contagem nem medida em milímetro, que se medem na malha, fora deste pedido: não conte '
    + 'dentes, raios, elos nem lados, e não estime tamanho, ângulo ou espessura pela imagem. A diferença que só uma medida diria não é `não`; '
    + 'o `não` é a feição que a imagem mostra ausente ou com outra forma.', '',
  ];
  const pesos = pesosDasPerguntas(perguntas);
  for (const grupo of ordem === 'b' ? [...grupos].reverse() : grupos) {
    const doGrupo = perguntas.filter((p) => p.grupo === grupo);
    if (!doGrupo.length) continue;
    const { titulo, defeitoSe, peso } = GRUPOS_DAS_PERGUNTAS[grupo];
    const linha = (p) => `${p.id}. ${p.texto}${grupo === 'forma' ? ` (o \`${defeitoSe}\` tira ${pesoTexto(pesos.get(p.id))})` : ''}`;
    L.push(`${titulo} (\`${defeitoSe}\` é ${peso}):`, '', ...lista((ordem === 'b' ? [...doGrupo].reverse() : doGrupo).map(linha)), '');
  }
  return L;
}

function secaoDoVereditoFechado() {
  return [
    '## Respostas e veredito', '',
    'Depois do texto da resposta e antes do veredito em JSON, escreva as respostas num bloco cercado que abre com ```respostas: uma lista JSON com '
    + 'um objeto por pergunta fechada, todas, na ordem em que vieram acima, assim:', '',
    '```respostas',
    '[',
    '  { "id": "P1", "resposta": "não", "imagem": "<o nome do arquivo em que você viu>", "evidencia": "o que essa imagem mostra" },',
    `  { "id": "P2", "resposta": "${NAO_DA_PARA_VER}" }`,
    ']',
    '```', '',
    `A nota do veredito sai das respostas, por esta regra, e não da impressão do conjunto: ${REGRA_DA_NOTA} `
    + 'Cada resposta que aponta defeito entra também na lista de defeitos do veredito, com o número da pergunta no começo da evidência (`P3: ...`).', '',
    `No veredito em JSON, que fecha a resposta depois do bloco das respostas, \`onde\`, \`evidencia\` e \`observacao\` têm até ${LIMITE_DO_VEREDITO} caracteres cada, porque o registro recusa o mais longo; o detalhe vai no texto da resposta.`, '',
  ];
}

/**
 * O pedido por perguntas fechadas numa das duas ordens (`ORDENS_DO_PEDIDO`), em Markdown, dos mesmos dados de `montarPedido`, com as
 * perguntas de `perguntasFechadas(dados)`. A ordem A tem as seções de imagem na ordem de hoje e as perguntas de P1 em diante; a B põe o
 * modelo, o montado e as partes antes do alvo e das referências, e as perguntas de trás para a frente, com os mesmos números. Os
 * critérios de reprovação saem da sua seção porque viraram perguntas. Puro.
 */
export function montarPedidoFechado(dados, ordem, perguntas = perguntasFechadas(dados)) {
  if (!ORDENS_DO_PEDIDO.includes(ordem)) throw new Error(`ordem do pedido fechado '${ordem}' desconhecida; aceito ${ORDENS_DO_PEDIDO.join(' e ')}.`);
  const secoes = secoesDoPedido(dados, { fechado: true });
  const conhecidas = new Set([...SECOES_DA_ORDEM.a, ...SECOES_DO_FIM]);
  const nova = secoes.find((s) => !conhecidas.has(s.chave));
  /* uma seção nova do pedido de hoje que a ordem não põe em lugar nenhum sairia calada do pedido fechado */
  if (nova) throw new Error(`a seção '${nova.chave}' do pedido não tem lugar nas ordens do pedido fechado; ponha-a em SECOES_DA_ORDEM.`);
  const de = (chave) => secoes.filter((s) => s.chave === chave).flatMap((s) => s.linhas);
  const L = SECOES_DA_ORDEM[ordem].flatMap(de);
  L.push(...secaoDasPerguntasFechadas(perguntas, ordem));
  const abertas = de('perguntas');
  if (abertas.length) {
    L.push(abertas[0], '', 'Estas perguntas são abertas e não entram na regra da nota; o defeito estrutural que uma delas revelar entra na lista de defeitos.', ...abertas.slice(1));
  }
  L.push(...secaoDoVereditoFechado());
  return L.join('\n');
}

/* ---------- a leitura das respostas e a junção das duas ordens ---------- */

/** A resposta fechada normalizada (`sim`, `não`, `não dá para ver`), ou null. "não aparece nas vistas", a frase do agente, vale como
 *  `não dá para ver`. */
export function normalizarResposta(texto) {
  const t = semAcento(String(texto ?? '')).trim().replace(/[.!]+$/, '').replace(/\s+/g, ' ');
  if (t === 'sim') return RESPOSTA_SIM;
  if (t === 'nao') return RESPOSTA_NAO;
  if (t === 'nao da para ver' || t === 'nao aparece nas vistas') return NAO_DA_PARA_VER;
  return null;
}

/**
 * As respostas fechadas de uma resposta do crítico: o último bloco ```respostas, lido como lista JSON. Devolve
 * `{ respostas: { [id]: resposta }, semImagem: [id] }`, com `semImagem` os `sim` e `não` que não citaram imagem. Recusa o bloco que
 * falta ou não é lista JSON, o id desconhecido ou repetido, a resposta fora das três e a pergunta sem resposta, dizendo qual.
 */
export function lerRespostasFechadas(texto, perguntas, onde = 'a resposta') {
  const blocos = [...String(texto).matchAll(/```respostas[^\n]*\n([\s\S]*?)```/g)];
  if (!blocos.length) throw new Error(`${onde} não traz o bloco \`\`\`respostas que o pedido fechado pede antes do veredito.`);
  let lista;
  try { lista = JSON.parse(blocos.at(-1)[1]); } catch (erro) { throw new Error(`${onde}: o bloco \`\`\`respostas não é JSON (${erro.message}).`); }
  if (!Array.isArray(lista)) throw new Error(`${onde}: o bloco \`\`\`respostas é ${typeof lista}; aceito uma lista de { id, resposta, imagem, evidencia }.`);
  const ids = new Set(perguntas.map((p) => p.id));
  const respostas = {};
  const semImagem = [];
  for (const [i, item] of lista.entries()) {
    const id = item?.id;
    if (!ids.has(id)) throw new Error(`${onde}: respostas[${i}] tem id ${JSON.stringify(id)}, que não é pergunta deste pedido (${[...ids].join(', ')}).`);
    if (Object.hasOwn(respostas, id)) throw new Error(`${onde}: a pergunta ${id} foi respondida duas vezes.`);
    const resposta = normalizarResposta(item.resposta);
    if (!resposta) throw new Error(`${onde}: ${id} respondeu ${JSON.stringify(item.resposta)}; aceito ${RESPOSTAS_FECHADAS.map((r) => `"${r}"`).join(', ')}.`);
    respostas[id] = resposta;
    if (resposta !== NAO_DA_PARA_VER && !(typeof item.imagem === 'string' && item.imagem.trim())) semImagem.push(id);
  }
  const faltam = perguntas.filter((p) => !Object.hasOwn(respostas, p.id)).map((p) => p.id);
  if (faltam.length) throw new Error(`${onde}: sem resposta para ${faltam.join(', ')}; o pedido fechado pede todas.`);
  return { respostas, semImagem };
}

/** A nota pela `REGRA_DA_NOTA`, de `{ [id]: resposta }` (as três respostas ou `NAO_VERIFICAVEL`, que não conta): `{ nota, tira: { forma,
 *  criterio }, criterio, forma, naoVerificaveis, naoDaParaVer }`, com os ids de cada caso. */
export function notaDasRespostas(perguntas, respostas) {
  const r = { criterio: [], forma: [], naoVerificaveis: [], naoDaParaVer: [] };
  const pesos = pesosDasPerguntas(perguntas);
  const tira = { forma: 0, criterio: 0 };
  for (const p of perguntas) {
    const dada = respostas[p.id];
    if (dada === NAO_VERIFICAVEL) r.naoVerificaveis.push(p.id);
    else if (dada === NAO_DA_PARA_VER) r.naoDaParaVer.push(p.id);
    else if (dada === p.defeitoSe) { r[p.grupo].push(p.id); tira[p.grupo] += pesos.get(p.id); }
  }
  return { nota: notaPelaRegra(tira.forma, tira.criterio), tira, ...r };
}

/**
 * Junta as respostas das duas ordens: a pergunta com a mesma resposta nas duas fica com ela, e a que muda sai `NAO_VERIFICAVEL`. A nota
 * das duas juntas conta cada pergunta pela média das duas ordens: o defeito dado nas duas tira o peso inteiro, e o dado numa só tira a
 * metade. Contar a não verificável como sem defeito, como a junção fazia até 2026-11-17, subia a nota quando muitas perguntas mudavam
 * (a repetição 1 da bicicleta teve seis e deu 10 com as duas ordens em 8): tirar a pergunta tirava o defeito. Pela média, a nota das
 * duas é a média das notas das ordens (abaixo dela só quando uma ordem dá dois defeitos de critério ou mais e a outra nenhum, pelo
 * primeiro defeito de critério tirar mais), nunca acima, e a pergunta não verificável não vira defeito inteiro.
 */
export function juntarOrdens(perguntas, a, b) {
  const linhas = perguntas.map((p) => ({ id: p.id, a: a[p.id], b: b[p.id], final: a[p.id] === b[p.id] ? a[p.id] : NAO_VERIFICAVEL }));
  const finais = Object.fromEntries(linhas.map((l) => [l.id, l.final]));
  const pesos = pesosDasPerguntas(perguntas);
  const tira = { forma: 0, criterio: 0 };
  for (const p of perguntas) tira[p.grupo] += pesos.get(p.id) * ((a[p.id] === p.defeitoSe) + (b[p.id] === p.defeitoSe)) / 2;
  return {
    linhas, ...notaDasRespostas(perguntas, finais), nota: notaPelaRegra(tira.forma, tira.criterio), tira,
    porOrdem: { a: notaDasRespostas(perguntas, a).nota, b: notaDasRespostas(perguntas, b).nota },
  };
}

/** A nota que o crítico escreveu no veredito JSON que fecha a resposta, ou null; tolerante, porque só serve à medida da variação. */
export function notaEscrita(texto) {
  const cauda = String(texto).trim().replace(/```\s*$/, '').trim();
  for (let i = cauda.indexOf('{'); i !== -1; i = cauda.indexOf('{', i + 1)) {
    try {
      const lido = JSON.parse(cauda.slice(i));
      if (lido && typeof lido === 'object' && !Array.isArray(lido) && Number.isFinite(lido.nota)) return lido.nota;
    } catch { /* este `{` não abre o JSON final */ }
  }
  return null;
}

/** A variação de uma lista de notas: `{ notas, minimo, maximo, amplitude, media, desvio }`, o desvio padrão da população. */
export function variacaoDasNotas(notas) {
  const n = notas.length;
  if (!n) return { notas, minimo: null, maximo: null, amplitude: null, media: null, desvio: null };
  const media = notas.reduce((s, x) => s + x, 0) / n;
  const desvio = Math.sqrt(notas.reduce((s, x) => s + (x - media) ** 2, 0) / n);
  const arred = (x) => Math.round(x * 100) / 100;
  return { notas, minimo: Math.min(...notas), maximo: Math.max(...notas), amplitude: arred(Math.max(...notas) - Math.min(...notas)), media: arred(media), desvio: arred(desvio) };
}

/** As perguntas cuja resposta final mudou entre repetições (`juntadas` de `juntarOrdens`): `[{ id, contagem: { resposta: n } }]`. */
export function respostasQueMudaram(perguntas, juntadas) {
  return perguntas.flatMap((p) => {
    const contagem = {};
    for (const j of juntadas) {
      const final = j.linhas.find((l) => l.id === p.id).final;
      contagem[final] = (contagem[final] ?? 0) + 1;
    }
    return Object.keys(contagem).length > 1 ? [{ id: p.id, contagem }] : [];
  });
}

/** O arquivo `perguntas-fechadas.json` do pacote, como objeto: o formato, a peça, a regra, os pedidos das duas ordens e as perguntas. */
export function dadoDasPerguntasFechadas({ peca, perguntas, pedidos }) {
  return { formato: FORMATO_DAS_PERGUNTAS_FECHADAS, peca, regra: REGRA_DA_NOTA, pedidos, perguntas };
}

/** Lê o `perguntas-fechadas.json` de uma pasta de rodada (ou o arquivo dado), recusando outro formato. */
export function lerPerguntasFechadas(caminho, { ler = (f) => readFileSync(f, 'utf8'), existe = existsSync } = {}) {
  const arquivo = caminho.endsWith('.json') ? caminho : join(caminho, ARQUIVO_DAS_PERGUNTAS_FECHADAS);
  if (!existe(arquivo)) throw new Error(`não achei ${arquivo}; ele sai do pacote do crítico (\`node tools/modelar/vistas-para-critica.mjs <peça> --saida=<pasta>\`).`);
  const dado = JSON.parse(ler(arquivo));
  if (dado?.formato !== FORMATO_DAS_PERGUNTAS_FECHADAS || !Array.isArray(dado.perguntas)) throw new Error(`${arquivo} tem formato ${JSON.stringify(dado?.formato)}; aceito ${FORMATO_DAS_PERGUNTAS_FECHADAS}.`);
  return { arquivo, ...dado };
}

/* Os dados do pedido ficam na pasta da rodada desde 2026-11-17, para o pedido mudar sem refazer as capturas: o pacote da bicicleta leva
   uns 8 minutos, e mudar a pergunta ou a regra só precisa dos mesmos dados com o texto novo (`--refazer-pedidos`). */
export const ARQUIVO_DOS_DADOS_DO_PEDIDO = 'dados-do-pedido.json';
export const FORMATO_DOS_DADOS_DO_PEDIDO = 'mecanifica.dados-do-pedido@1';

/**
 * Grava numa pasta de rodada os dados do pedido, o `pedido.md`, os dois pedidos fechados e o `perguntas-fechadas.json`, todos dos mesmos
 * dados. Na pasta numerada de uma rodada, os caminhos devolvidos são os da cópia do crítico, sem o número. Devolve `{ pedido, pedidosFechados: { a, b, perguntas, quantas } }`, com os caminhos.
 */
export function gravarPedidos(pasta, dados) {
  writeFileSync(join(pasta, ARQUIVO_DOS_DADOS_DO_PEDIDO), `${JSON.stringify({ formato: FORMATO_DOS_DADOS_DO_PEDIDO, dados }, null, 2)}\n`, 'utf8');
  const pedido = join(pasta, 'pedido.md');
  writeFileSync(pedido, montarPedido(dados), 'utf8');
  /* os dois pedidos por perguntas fechadas, sobre as mesmas imagens, e as perguntas que a junção das respostas lê */
  const fechadas = perguntasFechadas(dados);
  const pedidos = Object.fromEntries(ORDENS_DO_PEDIDO.map((ordem) => {
    const arquivo = join(pasta, arquivoDoPedidoFechado(ordem));
    writeFileSync(arquivo, montarPedidoFechado(dados, ordem, fechadas), 'utf8');
    return [ordem, arquivo];
  }));
  const perguntas = join(pasta, ARQUIVO_DAS_PERGUNTAS_FECHADAS);
  writeFileSync(perguntas, `${JSON.stringify(dadoDasPerguntasFechadas({ peca: dados.peca, perguntas: fechadas, pedidos }), null, 2)}\n`, 'utf8');
  const doCritico = PASTA_NUMERADA.test(basename(pasta)) ? copiaDoCritico(pasta, dados, fechadas) : null;
  return { pedido: doCritico?.pedido ?? pedido, pedidosFechados: { ...pedidos, ...doCritico?.pedidos, perguntas, quantas: fechadas.length } };
}

/* O número no nome da pasta conta ao crítico quantas rodadas a peça já teve. Ele recebe os mesmos pedidos e as mesmas imagens numa pasta ao lado,
   sem número, refeita a cada pacote; a da rodada segue sendo a que o registro confere e a pessoa abre. */
export const PASTA_DO_CRITICO = 'para-o-critico';
function copiaDoCritico(pasta, dados, fechadas) {
  const destino = join(dirname(pasta), PASTA_DO_CRITICO);
  rmSync(destino, { recursive: true, force: true });
  mkdirSync(destino, { recursive: true });
  const trocar = (valor) => {
    if (Array.isArray(valor)) return valor.map(trocar);
    if (valor && typeof valor === 'object') return Object.fromEntries(Object.entries(valor).map(([k, v]) => [k, trocar(v)]));
    if (typeof valor !== 'string') return valor;
    if (valor.startsWith(`${pasta}/`) && existsSync(valor) && statSync(valor).isFile()) {
      const novo = join(destino, relative(pasta, valor));
      mkdirSync(dirname(novo), { recursive: true });
      copyFileSync(valor, novo);
      return novo;
    }
    return valor.replaceAll(pasta, destino);
  };
  const trocados = trocar(dados);
  const gravar = (nome, texto) => { const arquivo = join(destino, nome); writeFileSync(arquivo, texto, 'utf8'); return arquivo; };
  return {
    pedido: gravar('pedido.md', montarPedido(trocados)),
    pedidos: Object.fromEntries(ORDENS_DO_PEDIDO.map((ordem) => [ordem, gravar(arquivoDoPedidoFechado(ordem), montarPedidoFechado(trocados, ordem, fechadas))])),
  };
}

/** Refaz os pedidos de uma pasta de rodada pelos dados que o pacote gravou nela, sem capturar nada; recusa a pasta sem eles. */
export function refazerPedidos(pasta, { ler = (f) => readFileSync(f, 'utf8'), existe = existsSync } = {}) {
  const arquivo = join(pasta, ARQUIVO_DOS_DADOS_DO_PEDIDO);
  if (!existe(arquivo)) throw new Error(`não achei ${arquivo}; ele sai do pacote do crítico desde 2026-11-17, e a pasta de antes só se refaz pelo pacote inteiro (\`node tools/modelar/vistas-para-critica.mjs <peça> --saida=${pasta}\`).`);
  const lido = JSON.parse(ler(arquivo));
  if (lido?.formato !== FORMATO_DOS_DADOS_DO_PEDIDO || !lido.dados?.peca) throw new Error(`${arquivo} tem formato ${JSON.stringify(lido?.formato)}; aceito ${FORMATO_DOS_DADOS_DO_PEDIDO}.`);
  return gravarPedidos(pasta, lido.dados);
}

/* A seção da superfície da peça de lataria. As vistas têm os nomes e os lados das do Blender (`vistas_padrao` de `tools/blender/comum.py`),
   ditos aqui pelos eixos, e não pelos da bancada; desde a fatia 6 do plano do reflexo as imagens saem da bancada (`fonte: 'bancada'`),
   com a altura da luz que ela escolhe em cada vista. */
function secaoDaSuperficie({ rasante, curvatura, faixa = null, semLuz = [], fonte = null, fora = [] }) {
  const vistas = Object.keys(LADO_DA_VISTA_DE_SUPERFICIE).filter((v) => [...rasante, ...curvatura].some((i) => i.vista === v));
  const grau = (n) => `${String(n).replace('.', ',')} graus`;
  /* a faixa dos vincos que a forma desenha sai em ocre e fora da escala (`curvatura-da-lataria.py --vincos`): o crítico precisa saber
     que ali a cor não mede defeito, e que a dobra pedida não entra na escala */
  const textoDaFaixa = faixa
    ? ` Em ocre, a faixa de ${String(faixa.larguraMm).replace('.', ',')} mm de cada lado dos vincos que a forma desenha (${faixa.vincos.join(', ')}): `
      + 'é a dobra pedida, fica fora da escala e não é defeito; a escala é a do resto da chapa.'
    : '';
  const daBancada = fonte === 'bancada';
  const altura = (elevacao) => {
    if (!elevacao) return '';
    return daBancada ? `, com a luz a ${grau(elevacao)} do plano da imagem`
      : `, com a luz a ${grau(elevacao)} do plano da imagem, mais alta que nas outras, porque a luz mais baixa não alcançava a peça nesta vista`;
  };
  const deQuina = fora.length
    ? [`Ficaram de fora desta seção, porque a peça aparece de quina e ocupa menos de ${String(Math.round(MINIMO_DE_QUINA * 100))} % do quadro num dos lados: ${fora.map((f) => f.vista).join(', ')}.`, '']
    : [];
  const luz = [
    (daBancada
      ? 'A luz rasante: a peça em material fosco, sem luz de ambiente, sob um sol baixo sobre o plano da imagem, de duas direções a 90 graus '
        + 'uma da outra, escolhidas em cada vista para a luz cair no lado da peça que a câmera vê; a luz sobe do plano da imagem só o que a '
        + 'vista pede para alcançar a chapa sem estourar, e a altura vai dita em cada imagem. O painel '
      : 'A luz rasante: a peça em material fosco, sem luz de ambiente, sob um sol a poucos graus do plano da imagem, de duas direções, '
        + 'escolhidas em cada vista para a luz cair no lado da peça que a câmera vê. O painel ')
    + 'liso sai com brilho que muda devagar, e um relevo de um ou dois milímetros sai como mancha clara de um lado e escura do outro. '
    + 'A faixa preta atrás de uma peça saliente é a sombra dela, e o painel visto de lado sai escuro.', '',
    ...lista(rasante.map(({ arquivo, vista, azimute, elevacao }) => `${vista}, a luz correndo na direção de ${grau(azimute)} da imagem (0 para a direita, 90 para cima)${altura(elevacao)}: ${arquivo}`)), '',
    ...semLuz.flatMap(({ texto }) => [`Sem imagem: ${texto}`, '']),
  ];
  /* A peça de emenda sombreada leva só a luz rasante: o que ela mostra é a sombra suave que sobe sobre o encontro de dois sólidos
     fundidos, com degrau, quina ou risco que o sombreamento esconde nas vistas de Modelo. */
  if (!curvatura.length) {
    return [
      '## Superfície', '',
      'A peça tem sombreamento suave sobre a emenda de sólidos fundidos, e esta vista mostra o que a sombra das vistas de Modelo esconde: '
      + 'o degrau de sombra, a quina que sobra onde devia haver curva e o risco ao longo do encontro. Diga onde a sombra degrada, quebra ou '
      + 'desenha uma aresta que a forma não pede. As vistas desta seção olham destes lados, no quadro da peça:', '',
      ...lista(vistas.map((v) => `${v}: ${LADO_DA_VISTA_DE_SUPERFICIE[v]}`)), '',
      ...luz,
      ...deQuina,
    ];
  }
  return [
    '## Superfície', '',
    'A peça é de chapa, e estas duas vistas mostram o que a sombra das vistas de Modelo esconde: o amassado largo e raso, a ondulação de um '
    + 'painel que devia ser liso e a quina que não corre por igual. Diga onde a chapa afunda, abaula ou ondula sem que a forma peça. As vistas '
    + 'desta seção olham destes lados, no quadro da peça:', '',
    ...lista(vistas.map((v) => `${v}: ${LADO_DA_VISTA_DE_SUPERFICIE[v]}`)), '',
    ...luz,
    'A curvatura média da chapa: branco onde ela é plana, vermelho onde abaula para fora e azul onde afunda, na escala escrita em cada '
    + 'imagem; cinza claro são as peças que não são a chapa, e cinza escuro a faixa junto da borda e das dobras vivas, sem dado. Uma mancha '
    + `azul cercada de vermelho num painel que devia ser liso é um afundamento.${textoDaFaixa}`, '',
    ...lista(curvatura.map(({ arquivo, vista }) => `${vista}: ${arquivo}`)), '',
    ...deQuina,
  ];
}

/* A seção do reflexo da peça de lataria: a zebra, nas duas direções da listra, e a pintura da bancada, com a leitura curta da faixa. As vistas têm os nomes e os lados
   da bancada, os de Modelo. A leitura curta (`LEITURA_DO_REFLEXO`) é a do guia `docs/modelar/usar/PARE-E-ANALISE.md#ler-o-reflexo`,
   medida nas chapas de calibração (`tools/fixtures/reflexo-calibracao/`, estudo em
   `docs/modelar/banco-de-provas/reflexo-na-bancada-2026-11-15/`): o que cada defeito faz com a faixa e o que a zebra não vê. */
export const LEITURA_DA_FAIXA = 'Faixa reta e contínua é chapa boa; faixa torta, amontoada ou quebrada é defeito.';
export const LEITURA_DO_REFLEXO = Object.freeze([
  'A faixa refletida lê a direção da chapa, e não a altura: ela anda onde a superfície inclina, e passa reta onde a chapa só sobe ou desce sem inclinar.',
  `${LEITURA_DA_FAIXA} Num painel liso o espaçamento das faixas muda devagar, sem degrau.`,
  'Degrau, com as duas folhas paralelas e uma mais alta: na linha a faixa pode dar um passo curto para o lado, mas dos dois lados ela segue na mesma direção e com o mesmo espaçamento, e um traço fino corre ao longo da linha. Se dos dois lados a faixa muda de direção ou de espaçamento, é vinco, e não degrau.',
  'Vinco, a chapa dobrando numa linha: a faixa se parte nessa linha e continua deslocada do outro lado, como dentes ou um X. Com listra fina o salto pode passar de uma listra inteira e parecer pequeno; a listra larga diz o tamanho.',
  'Quebra de curvatura, o raio mudando numa linha sem dobra: a faixa não se parte; ela faz um cotovelo na linha e fica mais apertada de um lado que do outro.',
  'Ondulação: a faixa serpenteia em ondas regulares por toda a área; quanto maior a onda, mais a faixa entorta, até se dobrar em ziguezague e as listras se multiplicarem. Duas ou mais linhas de cotovelo ou de salto, paralelas e com o mesmo espaçamento entre si, são as cristas de uma onda, e não vários vincos ou quebras; vinco e quebra são uma linha só.',
  'Amassado: a faixa se curva em volta de um disco, ou o disco aparece com a cor invertida.',
  'A zebra vem em duas direções, e uma vê o que a outra não vê: a listra deitada (0 grau) lê a chapa inclinar para cima e para baixo, e a em pé (90 graus), para os lados. Uma linha de defeito ou uma onda que corre na mesma direção da listra quase não muda a faixa; na outra direção aparece. Leia as duas antes de dizer que a chapa está lisa.',
  'A pintura mostra o mesmo pela borda clara da caixa de luz; de frente ela serrilha na ondulação e dobra no vinco, mas de três quartos e de cima quase não mostra a ondulação.',
  'Para cada defeito, diga o tipo, a linha ou a área na chapa (centro, diagonal, borda, canto) e as imagens em que o viu.',
]);
/** A seção Reflexo do pedido; exportada para a prova cega da leitura (`docs/modelar/banco-de-provas/reflexo-na-bancada-2026-11-15/`). */
export function secaoDoReflexo(reflexo) {
  const imagem = ({ arquivo, vista }) => `${vista}: ${arquivo}`;
  const fora = (r) => (r?.fora?.length
    ? [`Ficaram de fora, porque a peça aparece de quina e ocupa menos de ${String(Math.round(MINIMO_DO_REFLEXO * 100))} % do quadro num dos lados: ${r.fora.map((f) => f.vista).join(', ')}.`, '']
    : []);
  const L = [
    '## Reflexo', '',
    'A peça é de chapa, e estas vistas da bancada a mostram por reflexo, com a peça enchendo o quadro e olhando dos lados descritos em '
    + 'Modelo. Como ler:', '',
    ...lista(LEITURA_DO_REFLEXO), '',
  ];
  const emPe = reflexo['zebra-em-pe'];
  if (reflexo.zebra?.imagens?.length || emPe?.imagens?.length) {
    L.push('A zebra: listras pretas e brancas de um ambiente distante refletidas na chapa, sem sombra. Num painel liso a listra corre reta '
      + 'ou em curva suave e com a largura parelha; onde ela entorta, se estreita em leque, se amontoa ou se parte, a chapa afunda, ondula ou '
      + 'dobra ali.', '');
    if (reflexo.zebra?.imagens?.length) L.push('Com a listra deitada (0 grau):', '', ...lista(reflexo.zebra.imagens.map(imagem)), '', ...fora(reflexo.zebra));
    if (emPe?.imagens?.length) L.push('Com a listra em pé (90 graus):', '', ...lista(emPe.imagens.map(imagem)), '', ...fora(emPe));
  }
  if (reflexo.pintura?.imagens?.length) {
    L.push('A pintura: verniz brilhante sobre base escura, sob caixas de luz de estúdio, como a foto de um carro. O reflexo claro das caixas '
      + 'corre pela chapa em faixa; faixa reta e contínua é chapa boa, e a faixa torta, amontoada ou quebrada, ou uma mancha clara ou escura '
      + 'num painel liso, é defeito.', '', ...lista(reflexo.pintura.imagens.map(imagem)), '', ...fora(reflexo.pintura));
  }
  return L;
}

/* a pasta das rodadas da peça: ao lado da receita em `receita.js`, ou no histórico antigo */
function pastaDasRodadas(peca, caminho) {
  return caminho.endsWith('receita.js') ? join(dirname(caminho), 'rodadas') : join(REPO, 'tmp/rodadas', peca);
}

/* ---------- o contorno medido sobre o modelo ----------
 *
 * O crítico do selim da bicicleta deu 5, 7, 5, 6, 7 e 5 em rodadas que mudavam pouco, julgando a olho contra fotos pequenas, e disse a
 * espessura o dobro da que batia com a foto ponto a ponto quando medida. Quando a peça tem contorno medido, o pacote leva a vista do
 * modelo com a linha desse contorno por cima, no lugar em mm que o referencial da peça dá (`prancharContorno`), para o crítico julgar a
 * diferença medida e não só a impressão. Os contornos são os que o pedido já cita por lado (`contornosDasReferencias`) e os da pasta da
 * peça que o veredito confere (`contornosDaPeca`). O contorno de um objeto de várias partes está no mundo da montagem: ele vai ao
 * referencial da peça pela pose da instância, e só as regiões com o nome da instância ou de uma parte do plano são desenhadas, porque a
 * silhueta do objeto inteiro afogaria a peça. */
export const ARQUIVO_DO_CONTORNO_SOBREPOSTO = 'contorno-sobreposto.png';
/* o contorno sem mmPorPx não diz o tamanho do px da referência; a folga do encontro supõe 1,6 mm por px, a do braço robótico */
const FOLGA_SEM_ESCALA_MM_POR_PX = 1.6;

/**
 * Os contornos a sobrepor, de dados já lidos. `contornos` são `[{ arquivo, lado }]`; `lidos` dá o `lerContornos` de cada arquivo (ou o
 * erro de leitura); `nomes` são a instância e as partes do plano; `pose` a da instância no mundo da montagem (ou null, peça sozinha);
 * `orientacao` a do esboço. Devolve `{ entradas: [{ vista, rotulo, arquivo, aneis: [{ nome, pontosMm }] }], fora: [texto] }`, com
 * `pontosMm` já no referencial da peça. Puro.
 */
export function contornosParaSobrepor({ contornos = [], lidos = new Map(), nomes = [], pose = null, deObjeto = false, orientacao = null }) {
  const entradas = [];
  const fora = [];
  const nomesDaPeca = new Set(nomes);
  for (const { arquivo, lado, regioes: pedidas = null } of contornos) {
    const nome = basename(arquivo);
    if (!VISTAS_DO_CONTORNO.includes(lado)) { fora.push(`${nome} fica fora do contorno sobreposto: o lado ${lado ?? 'sem nome'} não é um dos que o contorno em mm mede (${VISTAS_DO_CONTORNO.join(', ')}).`); continue; }
    const lido = lidos.get(arquivo);
    if (!lido || lido instanceof Error) { fora.push(`${nome} fica fora do contorno sobreposto: ${lido?.message ?? 'não foi lido'}.`); continue; }
    const mundo = vistasDaReferencia(lado, orientacao)?.mesma;
    const vista = mundo ? vistaNaPeca(mundo, pose) : null;
    if (!vista) { fora.push(`${nome} fica fora do contorno sobreposto: a pose da peça na montagem gira o olho da vista ${mundo ?? lado} para fora de um eixo.`); continue; }
    /* as regiões pedidas por nome (`--regioes-do-contorno`) são as únicas desenhadas, sem a silhueta: no selim da bicicleta a silhueta
       e as quinze partes afogariam a linha da parte em julgamento */
    const faltam = (pedidas ?? []).filter((n) => !Object.hasOwn(lido.regioes, n));
    if (faltam.length) { fora.push(`${nome} fica fora do contorno sobreposto: não tem a região ${faltam.join(', ')} (tem ${Object.keys(lido.regioes).sort().join(', ')}).`); continue; }
    const regioes = Object.entries(lido.regioes).filter(([n]) => (pedidas ? pedidas.includes(n) : nomesDaPeca.has(n))).sort(([a], [b]) => a.localeCompare(b));
    const escolhidas = [...(deObjeto || pedidas ? [] : [['silhueta', lido.silhueta]]), ...regioes];
    if (!escolhidas.length) {
      fora.push(`${nome} fica fora do contorno sobreposto: é contorno do objeto, e nenhuma região dele tem o nome da instância ou de uma parte do plano (${[...nomesDaPeca].join(', ') || 'nenhum'}).`);
      continue;
    }
    /* o trecho da região que divide fronteira com outra região do mapa é encontro, não silhueta: no ombro do braço robótico o anel da
       cintura tapa o pé, e dois críticos leram o lado de baixo do contorno, 33 mm acima do pé do modelo, como defeito */
    const folgaMm = FOLGA_DA_SILHUETA_PX * (lido.mmPorPx ?? FOLGA_SEM_ESCALA_MM_POR_PX);
    const aneis = escolhidas.map(([n, forma]) => ({
      nome: n,
      pontosMm: forma.aneis.map((anel) => anel.map((p) => aoReferencialDaPeca(pontoDoContorno(lado, p), pose))),
      ...(n === 'silhueta' ? {} : {
        encontros: forma.aneis.map((anel) => encontrosDoAnel(anel, {
          silhueta: lido.silhueta.aneis, folgaMm,
          vizinhas: Object.fromEntries(Object.entries(lido.regioes).filter(([outra]) => outra !== n).map(([outra, f]) => [outra, f.aneis])),
        })),
      }),
    }));
    entradas.push({ vista, arquivo, rotulo: `o contorno ${lado} de ${nome}${pose ? ', posto no referencial da peça pela pose dela na montagem' : ''}`, aneis });
  }
  return { entradas, fora };
}

/* O CONTORNO DE FORA DO REPOSITÓRIO. O contorno tirado de uma foto de terceiro fica em `tmp/`, ao lado dela, e nem o plano nem a pasta
 * da peça o citam; `--contorno` o traz ao pacote como `--referencia` traz a foto. Só entra o contorno que diz de onde veio a imagem
 * (`imagem.caminho` ou `imagem.foraDoRepositorio`, que `npm run contorno` grava e a guarda do acervo confere) e cuja imagem ainda há
 * quem tenha: o de referência encerrada vale como registro do que se mediu, e foi um desses, no ombro do braço robótico, que os críticos
 * leram como defeito. */

/**
 * Os contornos dados por `--contorno=<caminho>[@<lado>]`, lidos e conferidos antes da captura. `regioes[i]` é a lista de regiões a desenhar
 * do i-ésimo (`--regioes-do-contorno`), ou null para as de sempre. Devolve `[{ arquivo, lado, regioes?, externo: true }]`; recusa com
 * o que veio, o que se esperava e como consertar.
 */
export function lerContornosExternos(valores, { regioes = [], existe = existsSync, ler = (f) => readFileSync(f, 'utf8') } = {}) {
  const vistos = new Set();
  return valores.map((bruto, i) => {
    const texto = String(bruto);
    const arroba = texto.lastIndexOf('@');
    const temLado = arroba > 0 && !texto.slice(arroba).includes('/');
    const dado = temLado ? texto.slice(0, arroba) : texto;
    if (!dado) throw new Error(`--contorno=${texto}: falta o caminho do *.contornos.json.`);
    const arquivo = resolve(dado);
    const lado = temLado ? texto.slice(arroba + 1) : ladoDoNome(arquivo);
    if (!VISTAS_DO_CONTORNO.includes(lado)) {
      throw new Error(`--contorno=${texto}: ${temLado ? `o lado '${lado}'` : 'o nome do arquivo não diz o lado, e'} não é um dos que o contorno em mm mede (${VISTAS_DO_CONTORNO.join(', ')}); diga o lado com --contorno=${dado}@lateral.`);
    }
    if (!existe(arquivo)) throw new Error(`--contorno=${texto}: ${arquivo} não existe.`);
    if (vistos.has(arquivo)) throw new Error(`--contorno: ${arquivo} veio mais de uma vez.`);
    vistos.add(arquivo);
    let json;
    try { json = JSON.parse(ler(arquivo)); } catch (erro) { throw new Error(`--contorno=${texto}: ${arquivo} não é JSON (${erro.message}).`); }
    const lido = lerContornos(json, basename(arquivo));
    const origem = motivoDaOrigem(json, arquivo);
    if (origem) throw new Error(`--contorno=${texto}: o contorno não entra sem a declaração de origem da imagem: ${origem}.`);
    if (json.imagem?.foraDoRepositorio?.encerrada === true) {
      throw new Error(`--contorno=${texto}: imagem.foraDoRepositorio.encerrada é true (${json.imagem.foraDoRepositorio.motivo}): o contorno de uma referência encerrada é registro do que se mediu e não entra como medida; tire o contorno de novo de uma imagem que ainda exista.`);
    }
    const pedidas = regioes[i] ?? null;
    if (pedidas) {
      const faltam = pedidas.filter((n) => !Object.hasOwn(lido.regioes, n));
      if (faltam.length) throw new Error(`--regioes-do-contorno de ${basename(arquivo)}: a região ${faltam.join(', ')} não existe no contorno; ele tem ${Object.keys(lido.regioes).sort().join(', ')}.`);
    }
    return { arquivo, lado, ...(pedidas ? { regioes: pedidas } : {}), externo: true };
  });
}

/** A lista de `--regioes-do-contorno=<nome>[,<nome>]...`, sem repetição nem nome vazio. */
export function lerRegioesDoContorno(texto) {
  const nomes = String(texto).split(',').map((n) => n.trim());
  if (!nomes.length || nomes.some((n) => !n)) throw new Error(`--regioes-do-contorno=${texto}: esperava nomes de região separados por vírgula, como --regioes-do-contorno=selim,canote.`);
  if (new Set(nomes).size !== nomes.length) throw new Error(`--regioes-do-contorno=${texto}: uma região veio mais de uma vez.`);
  return nomes;
}

/* SÓ A PEÇA EM MODELAGEM RECEBE O CONTORNO. Em 2026-11-17 o pacote do ombro do braço robótico desenhou e citou como medida
 * `frontal.contornos.json`, resto de uma foto que saiu do repositório, sobre uma peça que a pessoa já tinha aceitado: o contorno não
 * correspondia à peça aprovada e os críticos leram a diferença como defeito. O sinal gravado de peça aprovada é a etapa fixa no
 * registro de etapas da montagem (`<montagem>.etapas.json`, que só `etapas-da-montagem.mjs --fixar` escreve, com o aceite da pessoa), lido pela impressão do aceite;
 * a peça sozinha, fora de montagem, não grava aprovação nenhuma e continua recebendo o contorno. */

/** O registro de etapas ao lado da montagem com o estado de cada etapa, pela leitura pela impressão do aceite (mede a montagem de agora); null sem registro. */
export async function registroDasEtapasMedido(montagem) {
  const arquivo = montagem?.arquivo;
  if (!arquivo || !existsSync(arquivo.replace(/\.json$/, '.etapas.json'))) return null;
  const { registroComEstado } = await import('./etapas-da-montagem.mjs');
  return registroComEstado(arquivo);
}

/**
 * A etapa fixa da peça, do registro de etapas já lido: `{ instancia, por }` quando toda instância da peça (`montagem.instancias`, de
 * `montagemDaPeca`) está fixa no registro, ou null (peça sozinha, sem registro, ou alguma instância aberta ou quebrada). Puro.
 */
export function etapaFixaDaPeca(montagem, registro) {
  if (!montagem?.instancias?.length || !Array.isArray(registro?.etapas)) return null;
  const etapas = montagem.instancias.map((id) => registro.etapas.find((e) => e?.instancia === id));
  if (etapas.some((e) => e?.estado !== 'fixa')) return null;
  return { instancia: etapas[0].instancia, por: etapas[0].aceite?.por ?? null };
}

/** O motivo, para o pedido, de os contornos de uma peça com a etapa fixa ficarem fora do pacote. */
export function motivoDaEtapaFixa(fixa, contornos, arquivoDaMontagem) {
  const nomes = [...new Set(contornos.map((c) => basename(c.arquivo)))].join(', ');
  /* o pedido não conta ao crítico o aceite nem que a peça foi aprovada (revisão de 2026-11-26): diz só o que ficou fora */
  void fixa; void arquivoDaMontagem;
  return `${nomes} ${contornos.length > 1 ? 'ficam' : 'fica'} fora do pacote, sem desenho nem citação como medida.`;
}

/** A pose da instância no mundo da montagem resolvida, como `cortesDosEncaixes` a resolve; null se a instância ainda não está construída. */
export async function poseDaInstancia(montagem) {
  const [{ receitasDaMontagem, montagemAteAGeometria }, { lerMontagemPersistida }, { resolverMontagemPersistida }, { carregadoresDeReceitas }] = await Promise.all([
    import('./etapas-da-montagem.mjs'), import('../../src/autoria/ler-montagem-persistida.js'),
    import('../../src/autoria/resolver-montagem-persistida.js'), import('./peca-com-parametros.mjs'),
  ]);
  const dado = JSON.parse(readFileSync(montagem.arquivo, 'utf8'));
  const lida = lerMontagemPersistida(dado);
  const receitas = await receitasDaMontagem(lida);
  const { dado: parcial, construidas } = montagemAteAGeometria(dado, lida, receitas);
  if (!construidas.includes(montagem.instancia)) return null;
  const resolvida = await resolverMontagemPersistida(parcial, carregadoresDeReceitas(receitas));
  return (resolvida.instancias ?? []).find((i) => i.id === montagem.instancia)?.poseMundo ?? null;
}

const textoDoEncontro = (e) => (e
  ? ` (tracejado: ${mm(e.comprimentoMm)} mm de encontro com ${e.vizinhas.join(', ')}, não é borda da peça${e.ladosDaCaixa.length ? `; ${ladosEmTexto(e.ladosDaCaixa)}` : ''})`
  : '');

/* ---------- a prancha desenhada em mm que o plano cita ---------- */

/** A vista da bancada que uma prancha `<lado>.prancha.svg` mostra: a que `CRITICA.referencias` declara para o arquivo ou, sem declaração,
 *  a do lado no nome (`lateral` e `lateral-direita` valem pelo mesmo `ladoDoNome`; sem orientação o `lateral` olha de -x, a vista esquerda);
 *  `presumida` diz que ninguém declarou. `null` quando o lado não é uma vista de eixo. */
export function vistaDaPranchaDesenhada(caminho, critica = { referencias: {} }, orientacao = null) {
  const declarado = critica.referencias?.[basename(caminho)] ?? null;
  const lado = declarado ?? ladoDoNome(caminho);
  const vista = lado ? vistasDaReferencia(lado, orientacao)?.mesma ?? null : null;
  return vista && VISTAS_DA_PRANCHA.includes(vista) ? { vista, presumida: declarado === null } : null;
}

/** Abaixo desta fração da silhueta do modelo dentro do contorno do desenho, o pedido e o aviso dizem que o lado ou o giro podem estar errados. */
export const LIMITE_DA_COBERTURA_DA_PRANCHA = LIMITE_DA_COBERTURA;

/** As imagens e as linhas da prancha desenhada, ou os motivos de não haver. `pranchas` são os `.prancha.svg` que o plano cita e a
 *  pasta da rodada recebe o que sai (uma captura da bancada dá `lado` e `sobreposta`). Falhar aqui não derruba o pacote, mas o motivo vai
 *  ao aviso e ao pedido: nunca silêncio. */
export async function pranchaDoPlano({ pranchas, peca, pasta, critica, orientacao, prancharDesenhadas: pranchar, prazoDeCargaMs = null }) {
  const fora = [];
  const entradas = [];
  for (const caminho of pranchas) {
    const v = vistaDaPranchaDesenhada(caminho, critica, orientacao);
    if (!v) { fora.push(`${basename(caminho)}: o lado dela não é uma vista ortográfica de eixo (${VISTAS_DA_PRANCHA.join(', ')}); declare-o em CRITICA.referencias.`); continue; }
    if (entradas.some((e) => e.vista === v.vista)) { fora.push(`${basename(caminho)}: outra prancha já cobre a vista ${v.vista}.`); continue; }
    const declarada = critica.pranchas?.[basename(caminho)] ?? {};
    entradas.push({ caminho, ...v, girar: declarada.girar ?? 0, referencial: declarada.referencial });
  }
  if (!entradas.length) return { feita: null, fora };
  let r;
  try {
    r = await pranchar({
      peca, pranchas: entradas.map(({ caminho, vista, girar, referencial }) => ({ caminho, vista, girar, referencial })),
      saida: join(pasta, 'prancha-desenhada-lado.png'), disposicao: 'lado', sobreposta: join(pasta, 'prancha-desenhada-sobreposta.png'),
      ...(prazoDeCargaMs ? { prazoDeCargaMs } : {}),
    });
  } catch (erro) {
    fora.push(`a prancha desenhada não saiu: ${erro.message}`);
    return { feita: null, fora };
  }
  for (const m of r.recusadas ?? []) fora.push(`prancha recusada, ${m}`);
  const outra = r.sobreposta ?? r.tambem ?? null;
  const imagens = [{ disposicao: 'lado', arquivo: r.arquivo, json: r.json }, ...(outra ? [{ disposicao: 'sobreposta', arquivo: outra.arquivo, json: outra.json }] : [])];
  const linhas = (r.lidas ?? []).map((l) => {
    const entrada = entradas.find((e) => e.caminho === l.caminho);
    return { vista: l.vista, caminho: l.caminho, presumida: entrada?.presumida ?? false, girar: entrada?.girar ?? 0, alinhamento: l.alinhamento ?? null, larguraMm: l.larguraMm ?? null, alturaMm: l.alturaMm ?? null };
  });
  for (const l of linhas) {
    const a = l.alinhamento;
    if (a?.tipo === 'centro') fora.push(`${basename(l.caminho)}: o desenho não foi sobreposto pelas coordenadas em mm, e saiu alinhado pelo centro das extensões (${a.motivo ?? 'sem origem em mm'}); a sobreposição dessa vista só vale se o modelo for a peça inteira do desenho.`);
    if (a?.tipo === 'coordenadas' && a.contornoAberto) {
      fora.push(`${basename(l.caminho)}: o contorno do desenho não fecha (quase nada da imagem fica dentro dele): a cobertura da silhueta não se mede, e a conferência do lado e do giro não vale; feche o contorno no desenho.`);
    } else if (a?.tipo === 'coordenadas' && typeof a.cobertura === 'number' && a.cobertura < LIMITE_DA_COBERTURA_DA_PRANCHA) {
      fora.push(`${basename(l.caminho)}: só ${Math.round(a.cobertura * 100)}% da silhueta do modelo cai dentro do contorno do desenho (o limite é ${Math.round(LIMITE_DA_COBERTURA_DA_PRANCHA * 100)}%): o lado declarado ou o giro (${l.girar} graus) podem estar errados, ou o modelo está fora do desenho.`);
    }
  }
  return { feita: { linhas, imagens, fora }, fora };
}

function secaoDaPranchaDesenhada({ linhas, imagens, fora = [] }, { orientacao = null, alvo = null } = {}) {
  const L = [
    '## Prancha desenhada', '',
    'O plano cita uma prancha desenhada: o desenho cotado da silhueta, em mm no referencial da peça, e não uma foto nem o objeto real em outra escala. '
    + 'As imagens abaixo põem o modelo e o desenho na mesma escala em mm, na vista do modelo que olha do mesmo lado que o desenho. '
    + 'Quando a linha da vista diz que o desenho foi recortado pela caixa do modelo, as duas imagens mostram o mesmo trecho em coordenadas do mesmo referencial, mesmo que o modelo seja só uma parte do objeto (o quarto traseiro de um carro inteiro, por exemplo), e a régua de cada painel é em mm desse referencial, com o zero na origem. '
    + 'Em `lado` o modelo fica à esquerda e o desenho à direita; em `sobreposta` o modelo translúcido cobre o desenho. '
    + 'Onde as coordenadas não valem, a linha da vista diz que o alinhamento saiu pelo centro das extensões e por quê, e então a sobreposição só vale se o modelo for a peça inteira do desenho. '
    + 'A silhueta do modelo sai da prancha onde um contorno passa do outro, e a diferença se lê em mm pela régua do painel, e não pela impressão de proporção; o plano não declara uma tolerância, e quem julga o tamanho que importa é você, dizendo os mm. '
    + 'Da imagem do desenho foram tirados as cotas, os textos, as linhas de eixo, de curva de caráter, de corte e as marcas, que são anotação; valem as linhas do contorno, dos painéis e dos vidros.',
    alvo ? 'Esta prancha é medida em mm além do alvo do esboço, e não o substitui: a nota continua contra o alvo, e a silhueta fora da prancha entra como defeito.' : '',
    '',
    ...lista(imagens.map((i) => `${i.disposicao}: ${i.arquivo}`)), '',
    'O desenho de cada vista, que é o arquivo do repositório que o plano cita, e a vista do modelo que o compara:', '',
    ...lista(linhas.map((l) => `${l.caminho}: vista ${l.vista} do modelo (${ladoDaVista(l.vista, orientacao)})${l.larguraMm ? `; o desenho mede ${mm(l.larguraMm)} x ${mm(l.alturaMm)} mm` : ''}${l.alinhamento?.tipo === 'coordenadas' ? `; recortado pela caixa do modelo (${(l.alinhamento.caixaMm ?? []).join(', ')} mm: h mín, v mín, h máx, v máx) e sobreposto pelas coordenadas${typeof l.alinhamento.cobertura === 'number' ? `; ${Math.round(l.alinhamento.cobertura * 100)}% da silhueta do modelo cai dentro do contorno do desenho` : ''}` : l.alinhamento?.tipo === 'centro' ? `; alinhado pelo centro das extensões, e não pelas coordenadas: ${l.alinhamento.motivo ?? 'sem origem em mm'}` : ''}${l.girar ? `; o desenho foi girado ${l.girar} graus no sentido horário, para olhar do mesmo lado que a vista` : ''}${l.presumida ? '; o lado do desenho não foi declarado e a vista saiu do nome do arquivo: se os dois contornos aparecerem espelhados, diga no veredito o que você presumiu' : ''}`)), '',
  ].filter((linha, i, todas) => !(linha === '' && todas[i - 1] === ''));
  for (const f of fora) L.push(`Fora da prancha desenhada: ${f}`, '');
  return L;
}

function secaoDoContornoSobreposto({ arquivo, linhas = [], fora = [] }) {
  if (!arquivo) {
    return ['## Contorno medido sobre o modelo', '', 'Nenhum contorno medido foi desenhado sobre o modelo neste pacote.', '', ...fora.flatMap((f) => [`Fora do contorno sobreposto: ${f}`, ''])];
  }
  const L = [
    '## Contorno medido sobre o modelo', '',
    'A vista ortográfica do modelo com a linha do contorno tirado da referência por cima, em mm, posta no lugar que o referencial da peça dá, '
    + 'pela mesma câmera que dá a escala da vista; a régua do painel é em mm. Não há alinhamento por centro: onde a linha e a silhueta do modelo '
    + 'não coincidem, a diferença de posição ou de tamanho é medida, e a legenda dá a extensão de cada uma. Julgue proporção, silhueta e espessura '
    + 'por esta imagem antes de julgá-las pela referência a olho; o que a linha não traça (detalhe interno, cor) continua na referência.', '',
    'O trecho tracejado do contorno de uma região é encontro com outra região do mapa: ali, na referência, outra parte encosta na peça ou a tapa, '
    + 'e a linha marca onde a região da imagem acaba, não a borda da peça contra o fundo. Esse trecho não serve de medida, e a distância entre ele e '
    + 'o modelo não é defeito; só o trecho cheio é silhueta. Quando um lado da caixa do contorno cai no encontro, a extensão e o canto daquele lado '
    + 'também não medem a peça.', '',
    `- contorno sobreposto: ${arquivo}`, '',
  ];
  for (const l of linhas) {
    L.push(...lista([`vista ${l.vista}, ${l.rotulo}: modelo ${l.modelo.extensaoMm.map(mm).join(' x ')} mm; ${l.contornos.map((c) => `contorno ${c.nome} ${c.extensaoMm.map(mm).join(' x ')} mm, canto de baixo à esquerda a ${c.cantoMenosModeloMm.map(mm).join(' e ')} mm do canto do modelo${textoDoEncontro(c.encontro)}`).join('; ')}`]));
  }
  if (linhas.length) L.push('');
  for (const f of fora) L.push(`Fora do contorno sobreposto: ${f}`, '');
  return L;
}

/* ---------- a vista em corte nos encaixes ---------- */

/* Cinco vezes o crítico leu como peça atravessando outra, ou solta, um encaixe que a auditoria da montagem mede como livre: o assento
   do eixo a 0,5 mm do teto do entalhe do chassi, o pneu e a carcaça, a camisa do cilindro no rebaixo do painel, os montantes no
   canal, o banco sobre a tampa. As vistas montadas não decidem a profundidade. Cada encaixe da peça com uma vizinha ganha uma imagem
   em corte, tirada da malha sem navegador, no plano que passa pelos dois pontos mais próximos das duas peças e que fica o mais perto
   possível de um plano de eixo, com a peça e a vizinha em cores diferentes e a folga medida escrita. */
export const LIMITE_DE_CORTES = 4;
/* a vizinha a até esta distância da peça entra como encaixe mesmo sem declaração: o pneu e a carcaça não têm relação na montagem */
export const ALCANCE_DO_ENCAIXE_MM = 25;
/* abaixo disto a folga é contato: as malhas se tocam ou se cruzam */
export const FOLGA_DE_CONTATO_MM = 0.01;
export const COR_DA_PECA = Object.freeze({ linha: [200, 90, 10], fundo: [246, 196, 150] });
export const COR_DA_VIZINHA = Object.freeze({ linha: [30, 70, 190], fundo: [165, 192, 240] });
const COR_DO_CRUZAMENTO = [150, 80, 170];
const COR_DA_FOLGA = [210, 0, 40];
const FUNDO_DO_CORTE = [250, 250, 248];
const MM_POR_METRO = 1000;

const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul3 = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norma3 = (a) => Math.hypot(a[0], a[1], a[2]);
const unit3 = (a) => { const n = norma3(a); return n > 0 ? mul3(a, 1 / n) : [0, 0, 0]; };

/** Os triângulos de uma instância resolvida (`neutro` em metro, `pose` do mundo), em mm no mundo. */
export function triangulosNoMundo(neutro, pose, rotulo = 'peça') {
  const solido = prepararSolido(neutro, pose, rotulo);
  return (solido.triangulos ?? []).map((t) => t.map((p) => mul3(p, MM_POR_METRO)));
}

function caixaDe(triangulos) {
  const min = [Infinity, Infinity, Infinity]; const max = [-Infinity, -Infinity, -Infinity];
  for (const t of triangulos) for (const p of t) for (let k = 0; k < 3; k++) { if (p[k] < min[k]) min[k] = p[k]; if (p[k] > max[k]) max[k] = p[k]; }
  return { min, max };
}
const crescer = (c, d) => ({ min: c.min.map((x) => x - d), max: c.max.map((x) => x + d) });
const cruzar = (a, b) => ({ min: a.min.map((x, k) => Math.max(x, b.min[k])), max: a.max.map((x, k) => Math.min(x, b.max[k])) });
const vazia = (c) => c.min.some((x, k) => x > c.max[k]);
const tocaCaixa = (t, c) => [0, 1, 2].every((k) => Math.min(t[0][k], t[1][k], t[2][k]) <= c.max[k] && Math.max(t[0][k], t[1][k], t[2][k]) >= c.min[k]);

/** O ponto do triângulo `t` mais perto de `p` (Ericson, Real-Time Collision Detection, 5.1.5). */
export function pontoMaisPertoNoTriangulo(p, [a, b, c]) {
  const ab = sub3(b, a); const ac = sub3(c, a); const ap = sub3(p, a);
  const d1 = dot3(ab, ap); const d2 = dot3(ac, ap);
  if (d1 <= 0 && d2 <= 0) return a;
  const bp = sub3(p, b); const d3 = dot3(ab, bp); const d4 = dot3(ac, bp);
  if (d3 >= 0 && d4 <= d3) return b;
  const vc = d1 * d4 - d3 * d2;
  if (vc <= 0 && d1 >= 0 && d3 <= 0) return add3(a, mul3(ab, d1 / (d1 - d3)));
  const cp = sub3(p, c); const d5 = dot3(ab, cp); const d6 = dot3(ac, cp);
  if (d6 >= 0 && d5 <= d6) return c;
  const vb = d5 * d2 - d1 * d6;
  if (vb <= 0 && d2 >= 0 && d6 <= 0) return add3(a, mul3(ac, d2 / (d2 - d6)));
  const va = d3 * d6 - d5 * d4;
  if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) return add3(b, mul3(sub3(c, b), (d4 - d3) / ((d4 - d3) + (d5 - d6))));
  const den = 1 / (va + vb + vc);
  return add3(a, add3(mul3(ab, vb * den), mul3(ac, vc * den)));
}

/** O ponto em que o segmento `a`-`b` fura o triângulo `t` (Möller e Trumbore), ou null. */
export function arestaFuraTriangulo(a, b, [p0, p1, p2]) {
  const dir = sub3(b, a);
  const e1 = sub3(p1, p0); const e2 = sub3(p2, p0);
  const h = cross3(dir, e2); const det = dot3(e1, h);
  if (Math.abs(det) < 1e-12 * norma3(dir) * norma3(e1) * norma3(e2)) return null;
  const f = 1 / det; const sv = sub3(a, p0);
  const u = f * dot3(sv, h);
  if (u < 0 || u > 1) return null;
  const q = cross3(sv, e1); const v = f * dot3(dir, q);
  if (v < 0 || u + v > 1) return null;
  const t = f * dot3(e2, q);
  return t > 1e-9 && t < 1 - 1e-9 ? add3(a, mul3(dir, t)) : null;
}

/* As amostras de um lado: os vértices, o meio de cada aresta e o centro de cada triângulo, sem repetir. */
function amostras(triangulos) {
  const vistos = new Map();
  const juntar = (p) => { const chave = `${p[0].toFixed(4)},${p[1].toFixed(4)},${p[2].toFixed(4)}`; if (!vistos.has(chave)) vistos.set(chave, p); };
  for (const [a, b, c] of triangulos) {
    juntar(a); juntar(b); juntar(c);
    juntar(mul3(add3(a, b), 0.5)); juntar(mul3(add3(b, c), 0.5)); juntar(mul3(add3(c, a), 0.5));
    juntar(mul3(add3(add3(a, b), c), 1 / 3));
  }
  return [...vistos.values()];
}

/* De cada amostra de `de`, o triângulo de `para` mais perto, por uma grade de lado `alcance` sobre a região. */
function maisPertoDeUmLado(de, para, regiaoDe, regiaoPara, alcance) {
  const celula = (p) => p.map((x, k) => Math.floor((x - regiaoPara.min[k]) / alcance));
  const grade = new Map();
  para.forEach((t, i) => {
    const lo = celula([0, 1, 2].map((k) => Math.max(regiaoPara.min[k], Math.min(t[0][k], t[1][k], t[2][k]))));
    const hi = celula([0, 1, 2].map((k) => Math.min(regiaoPara.max[k], Math.max(t[0][k], t[1][k], t[2][k]))));
    for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) {
      const chave = `${x},${y},${z}`;
      if (!grade.has(chave)) grade.set(chave, []);
      grade.get(chave).push(i);
    }
  });
  let melhor = null;
  const visto = new Int32Array(para.length).fill(-1);
  /* a aresta de um lado que fura um triângulo do outro: as duas peças se cruzam ali, e nenhuma amostra perto da costura acha isso */
  let marca = 0;
  const visto2 = new Int32Array(para.length).fill(-1);
  const arestas = new Map();
  for (const t of de) for (let i = 0; i < 3; i++) {
    const a = t[i]; const b = t[(i + 1) % 3];
    const chave = [a, b].map((p) => p.map((x) => x.toFixed(4)).join(',')).sort().join(' ');
    if (!arestas.has(chave)) arestas.set(chave, [a, b]);
  }
  for (const [a, b] of arestas.values()) {
    marca += 1;
    const passos = Math.max(1, Math.ceil(norma3(sub3(b, a)) / (alcance / 2)));
    for (let s = 0; s <= passos; s++) {
      const p = add3(a, mul3(sub3(b, a), s / passos));
      if (!p.every((x, k) => x >= regiaoPara.min[k] - alcance && x <= regiaoPara.max[k] + alcance)) continue;
      const [cx, cy, cz] = celula(p);
      for (let x = cx - 1; x <= cx + 1; x++) for (let y = cy - 1; y <= cy + 1; y++) for (let z = cz - 1; z <= cz + 1; z++) {
        for (const i of grade.get(`${x},${y},${z}`) ?? []) {
          if (visto2[i] === marca) continue;
          visto2[i] = marca;
          const furo = arestaFuraTriangulo(a, b, para[i]);
          if (furo && (melhor === null || melhor.d > 0)) melhor = { d: 0, de: furo, para: furo, triangulo: para[i] };
        }
      }
    }
  }
  if (melhor?.d === 0) return melhor;
  amostras(de).forEach((p, n) => {
    if (!p.every((x, k) => x >= regiaoDe.min[k] - 1e-9 && x <= regiaoDe.max[k] + 1e-9)) return;
    const [cx, cy, cz] = celula(p);
    for (let x = cx - 1; x <= cx + 1; x++) for (let y = cy - 1; y <= cy + 1; y++) for (let z = cz - 1; z <= cz + 1; z++) {
      for (const i of grade.get(`${x},${y},${z}`) ?? []) {
        if (visto[i] === n) continue;
        visto[i] = n;
        const q = pontoMaisPertoNoTriangulo(p, para[i]);
        const d = norma3(sub3(q, p));
        if (d <= alcance && (melhor === null || d < melhor.d)) melhor = { d, de: p, para: q, triangulo: para[i] };
      }
    }
  });
  return melhor;
}

/**
 * Os dois pontos mais próximos entre os triângulos `A` (a peça) e `B` (a vizinha), em mm, se estiverem a até `alcance`: `{ folgaMm,
 * naPeca, naVizinha, normal }`, com a normal do triângulo onde o ponto mais perto caiu; ou null quando as duas ficam mais longe. A
 * distância é medida das amostras de cada lado (vértices, meio das arestas e centro dos triângulos) aos triângulos do outro.
 */
export function maisPerto(A, B, alcance = ALCANCE_DO_ENCAIXE_MM) {
  if (!A.length || !B.length) return null;
  const ca = caixaDe(A); const cb = caixaDe(B);
  const regiaoA = cruzar(ca, crescer(cb, alcance)); const regiaoB = cruzar(cb, crescer(ca, alcance));
  if (vazia(regiaoA) || vazia(regiaoB)) return null;
  const a = A.filter((t) => tocaCaixa(t, regiaoA)); const b = B.filter((t) => tocaCaixa(t, regiaoB));
  if (!a.length || !b.length) return null;
  const ab = maisPertoDeUmLado(a, b, regiaoA, regiaoB, alcance);
  const ba = maisPertoDeUmLado(b, a, regiaoB, regiaoA, alcance);
  if (!ab && !ba) return null;
  const doA = ab && (!ba || ab.d <= ba.d);
  const m = doA ? ab : ba;
  const [t0, t1, t2] = m.triangulo;
  return { folgaMm: m.d, naPeca: doA ? m.de : m.para, naVizinha: doA ? m.para : m.de, normal: unit3(cross3(sub3(t1, t0), sub3(t2, t0))) };
}

/* Os eixos de tela de um corte de normal em eixo, como a vista de mesmo nome os põe (`h` cresce para a direita da imagem): visto de +x,
   -z fica à direita; de +y, +x à direita e -z em cima; de +z, +x à direita. */
const DIREITA_DO_CORTE = Object.freeze([[0, 0, -1], [1, 0, 0], [1, 0, 0]]);
const NOME_DO_EIXO = ['x', 'y', 'z'];

/**
 * O plano do corte de um encaixe: o que passa pelo meio dos dois pontos mais próximos, contém a direção entre eles e fica o mais perto
 * de um plano de eixo; com as malhas encostadas, o plano de eixo mais perpendicular à face onde se tocam. `{ ponto, normal, direita,
 * cima, eixo }`, com `eixo` o nome do eixo quando o plano é de eixo, e null quando é oblíquo.
 */
export function planoDoEncaixe({ folgaMm, naPeca, naVizinha, normal }) {
  const ponto = mul3(add3(naPeca, naVizinha), 0.5);
  const contida = folgaMm > FOLGA_DE_CONTATO_MM ? unit3(sub3(naVizinha, naPeca)) : unit3(normal);
  const k = [0, 1, 2].reduce((m, i) => (Math.abs(contida[i]) < Math.abs(contida[m]) - 1e-12 ? i : m), 0);
  const e = [0, 0, 0]; e[k] = 1;
  /* a normal de eixo sem a componente da direção que o plano tem de conter */
  const n = sub3(e, mul3(contida, dot3(e, contida)));
  return planoPelaNormal(ponto, norma3(n) > 1e-9 ? n : e, k);
}

/** O plano pelo `ponto` com a `normal` dada (mm, mundo), com os eixos de tela do eixo `k` mais perto dela. */
export function planoPelaNormal(ponto, normal, k = null) {
  const n = unit3(normal);
  if (norma3(n) === 0) throw new Error('a normal do corte não pode ser nula.');
  const eixoMaisPerto = k ?? [0, 1, 2].reduce((m, i) => (Math.abs(n[i]) > Math.abs(n[m]) ? i : m), 0);
  const nk = n[eixoMaisPerto] < 0 ? mul3(n, -1) : n;
  const d0 = DIREITA_DO_CORTE[eixoMaisPerto];
  const direita = unit3(sub3(d0, mul3(nk, dot3(d0, nk))));
  const cima = cross3(nk, direita);
  const deEixo = Math.abs(nk[eixoMaisPerto]) > 1 - 1e-9;
  return { ponto, normal: deEixo ? [0, 1, 2].map((i) => (i === eixoMaisPerto ? 1 : 0)) : nk, direita, cima, eixo: deEixo ? NOME_DO_EIXO[eixoMaisPerto] : null };
}

/** Os triângulos cortados pelo plano, como segmentos [h1, v1, h2, v2] em mm no quadro do plano, com a origem no ponto dele. */
export function segmentosNoPlano(triangulos, plano) {
  const { ponto, normal, direita, cima } = plano;
  const c = dot3(normal, ponto);
  const tela = (p) => { const r = sub3(p, ponto); return [dot3(r, direita), dot3(r, cima)]; };
  const segmentos = [];
  for (const t of triangulos) {
    const s = t.map((p) => dot3(normal, p) - c);
    const acima = s.map((x) => x >= 0);
    if (acima[0] === acima[1] && acima[1] === acima[2]) continue;
    const pontos = [];
    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3;
      if (acima[i] === acima[j]) continue;
      pontos.push(tela(add3(t[i], mul3(sub3(t[j], t[i]), s[i] / (s[i] - s[j])))));
    }
    if (pontos.length === 2) segmentos.push([...pontos[0], ...pontos[1]]);
  }
  return segmentos;
}

const distPontoSegmento = (px, py, [x1, y1, x2, y2]) => {
  const dx = x2 - x1; const dy = y2 - y1; const l2 = dx * dx + dy * dy;
  const u = l2 > 0 ? Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2)) : 0;
  return Math.hypot(px - x1 - u * dx, py - y1 - u * dy);
};
const lado2 = (ax, ay, bx, by, cx, cy) => Math.sign((bx - ax) * (cy - ay) - (by - ay) * (cx - ax));
function distSegmentos(a, b) {
  const [a1, a2, a3, a4] = a; const [b1, b2, b3, b4] = b;
  if (lado2(a1, a2, a3, a4, b1, b2) * lado2(a1, a2, a3, a4, b3, b4) < 0 && lado2(b1, b2, b3, b4, a1, a2) * lado2(b1, b2, b3, b4, a3, a4) < 0) return 0;
  return Math.min(distPontoSegmento(a1, a2, b), distPontoSegmento(a3, a4, b), distPontoSegmento(b1, b2, a), distPontoSegmento(b3, b4, a));
}

/* um ponto [h, v] está dentro da seção pela paridade dos segmentos que a semirreta para +h cruza */
function dentroDaSecao(segmentos, h, v) {
  let dentro = false;
  for (const [x1, y1, x2, y2] of segmentos) {
    if ((y1 > v) === (y2 > v)) continue;
    if (x1 + ((v - y1) / (y2 - y1)) * (x2 - x1) > h) dentro = !dentro;
  }
  return dentro;
}

/**
 * A folga no corte, entre as linhas da peça e as da vizinha a até `raio` mm do ponto do plano: `{ folgaMm, cruzam, de, ate }`, com
 * `cruzam` quando as linhas se cortam ou uma seção entra na outra, e `de`/`ate` os pontos [h, v] da folga.
 */
export function folgaNoCorte(daPeca, daVizinha, raio) {
  const perto = (s) => distPontoSegmento(0, 0, s) <= raio;
  const a = daPeca.filter(perto); const b = daVizinha.filter(perto);
  if (!a.length || !b.length) return null;
  /* no empate, que é o contato ao longo de uma face, fica o par mais perto do ponto do plano */
  let melhor = { folgaMm: Infinity, de: null, ate: null, longe: Infinity };
  for (const sa of a) for (const sb of b) {
    const d = distSegmentos(sa, sb);
    const longe = Math.min(distPontoSegmento(0, 0, sa), distPontoSegmento(0, 0, sb));
    if (d < melhor.folgaMm - 1e-6 || (d <= melhor.folgaMm + 1e-6 && longe < melhor.longe)) {
      const candidatos = [[sa[0], sa[1]], [sa[2], sa[3]]].map((p) => ({ p, d: distPontoSegmento(p[0], p[1], sb) }));
      const outro = [[sb[0], sb[1]], [sb[2], sb[3]]].map((p) => ({ p, d: distPontoSegmento(p[0], p[1], sa) }));
      const melhorDe = [...candidatos, ...outro].sort((x, y) => x.d - y.d)[0];
      const naPeca = candidatos.includes(melhorDe);
      const alvo = naPeca ? sb : sa;
      const [x1, y1, x2, y2] = alvo; const dx = x2 - x1; const dy = y2 - y1; const l2 = dx * dx + dy * dy;
      const u = l2 > 0 ? Math.max(0, Math.min(1, ((melhorDe.p[0] - x1) * dx + (melhorDe.p[1] - y1) * dy) / l2)) : 0;
      const q = [x1 + u * dx, y1 + u * dy];
      melhor = { folgaMm: Math.min(d, melhor.folgaMm), de: naPeca ? melhorDe.p : q, ate: naPeca ? q : melhorDe.p, longe };
    }
  }
  const meio = melhor.de ? [(melhor.de[0] + melhor.ate[0]) / 2, (melhor.de[1] + melhor.ate[1]) / 2] : [0, 0];
  const cruzam = melhor.folgaMm <= FOLGA_DE_CONTATO_MM || (dentroDaSecao(daPeca, meio[0], meio[1]) && dentroDaSecao(daVizinha, meio[0], meio[1]));
  const { longe, ...dita } = melhor;
  return { ...dita, folgaMm: cruzam ? 0 : melhor.folgaMm, cruzam };
}

/* ---------- a imagem do corte ---------- */

/* As letras, os dígitos e os sinais das legendas do corte, em 5 por 7. */
const GLIFOS_DO_CORTE = {
  A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110', C: '01111 10000 10000 10000 10000 10000 01111',
  D: '11110 10001 10001 10001 10001 10001 11110', E: '11111 10000 10000 11110 10000 10000 11111', F: '11111 10000 10000 11110 10000 10000 10000',
  G: '01111 10000 10000 10011 10001 10001 01111', H: '10001 10001 10001 11111 10001 10001 10001', I: '01110 00100 00100 00100 00100 00100 01110',
  J: '00111 00010 00010 00010 00010 10010 01100', K: '10001 10010 10100 11000 10100 10010 10001', L: '10000 10000 10000 10000 10000 10000 11111',
  M: '10001 11011 10101 10101 10001 10001 10001', N: '10001 11001 10101 10011 10001 10001 10001', O: '01110 10001 10001 10001 10001 10001 01110',
  P: '11110 10001 10001 11110 10000 10000 10000', Q: '01110 10001 10001 10001 10101 10010 01101', R: '11110 10001 10001 11110 10100 10010 10001',
  S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100', U: '10001 10001 10001 10001 10001 10001 01110',
  V: '10001 10001 10001 10001 10001 01010 00100', W: '10001 10001 10001 10101 10101 10101 01010', X: '10001 10001 01010 00100 01010 10001 10001',
  Y: '10001 10001 01010 00100 00100 00100 00100', Z: '11111 00001 00010 00100 01000 10000 11111',
  0: '01110 10001 10011 10101 11001 10001 01110', 1: '00100 01100 00100 00100 00100 00100 01110', 2: '01110 10001 00001 00010 00100 01000 11111',
  3: '11110 00001 00001 01110 00001 00001 11110', 4: '00010 00110 01010 10010 11111 00010 00010', 5: '11111 10000 11110 00001 00001 10001 01110',
  6: '00110 01000 10000 11110 10001 10001 01110', 7: '11111 00001 00010 00100 01000 01000 01000', 8: '01110 10001 10001 01110 10001 10001 01110',
  9: '01110 10001 10001 01111 00001 00010 01100',
  ',': '00000 00000 00000 00000 00110 00100 01000', '.': '00000 00000 00000 00000 00000 01100 01100', '-': '00000 00000 00000 11111 00000 00000 00000',
  '=': '00000 00000 11111 00000 11111 00000 00000', ':': '00000 01100 01100 00000 01100 01100 00000', '/': '00001 00010 00010 00100 01000 01000 10000',
  ';': '00000 01100 01100 00000 01100 00100 01000', '(': '00010 00100 01000 01000 01000 00100 00010', ')': '01000 00100 00010 00010 00010 00100 01000', '+': '00000 00100 00100 11111 00100 00100 00000',
};

function tela(largura, altura, cor) {
  const dados = new Uint8Array(largura * altura * 3);
  for (let i = 0; i < dados.length; i += 3) { dados[i] = cor[0]; dados[i + 1] = cor[1]; dados[i + 2] = cor[2]; }
  return { largura, altura, dados };
}
function pintar(im, x, y, cor) {
  if (x < 0 || y < 0 || x >= im.largura || y >= im.altura) return;
  const i = (y * im.largura + x) * 3; im.dados[i] = cor[0]; im.dados[i + 1] = cor[1]; im.dados[i + 2] = cor[2];
}
function escreverNoCorte(im, texto, x0, y0, cor = [20, 20, 20], escala = 2) {
  let x = x0;
  for (const c of semAcento(texto).toUpperCase()) {
    const g = GLIFOS_DO_CORTE[c];
    if (g) g.split(' ').forEach((linha, v) => [...linha].forEach((b, u) => {
      if (b === '1') for (let dy = 0; dy < escala; dy++) for (let dx = 0; dx < escala; dx++) pintar(im, x + u * escala + dx, y0 + v * escala + dy, cor);
    }));
    x += 6 * escala;
  }
}
function linhaNaTela(im, x0, y0, x1, y1, cor, espessura = 1, recorte = null) {
  const passos = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
  const r = Math.floor(espessura / 2);
  for (let i = 0; i <= passos; i++) {
    const x = Math.round(x0 + ((x1 - x0) * i) / passos); const y = Math.round(y0 + ((y1 - y0) * i) / passos);
    for (let dy = -r; dy <= espessura - 1 - r; dy++) for (let dx = -r; dx <= espessura - 1 - r; dx++) {
      const px = x + dx; const py = y + dy;
      if (recorte && (px < recorte.x || py < recorte.y || px >= recorte.x + recorte.l || py >= recorte.y + recorte.a)) continue;
      pintar(im, px, py, cor);
    }
  }
}

const virgula = (n, casas = 1) => n.toFixed(casas).replace('.', ',');
/* a barra de escala de um painel: o comprimento redondo mais perto de um quinto da janela */
function barraDaEscala(janelaMm) {
  const alvo = janelaMm / 5;
  const base = 10 ** Math.floor(Math.log10(alvo));
  return [1, 2, 5, 10].map((m) => m * base).reduce((m, c) => (Math.abs(c - alvo) < Math.abs(m - alvo) ? c : m));
}

/* Um painel: a seção da peça e a da vizinha cheias, com a linha por cima, roxo onde as duas se cruzam, a folga em vermelho. */
function painelDoCorte(im, { x, y, l, a }, janelaMm, daPeca, daVizinha, folga, marcar = null) {
  const escala = Math.min(l, a) / janelaMm;
  const px = (h) => x + l / 2 + h * escala; const py = (v) => y + a / 2 - v * escala;
  const meiaAltura = a / 2 / escala;
  const naFaixa = (s) => !(Math.max(s[1], s[3]) < -meiaAltura || Math.min(s[1], s[3]) > meiaAltura);
  const sp = daPeca.filter(naFaixa); const sv = daVizinha.filter(naFaixa);
  /* o preenchimento, linha a linha, pela paridade dos cruzamentos de cada seção */
  const cruzamentos = (segmentos, v) => segmentos.filter(([, y1, , y2]) => (y1 > v) !== (y2 > v))
    .map(([x1, y1, x2, y2]) => x1 + ((v - y1) / (y2 - y1)) * (x2 - x1)).sort((m, n) => m - n);
  const dentro = (lista, h) => { let n = 0; for (const c of lista) { if (c > h) break; n++; } return n % 2 === 1; };
  for (let j = 0; j < a; j++) {
    const v = (y + a / 2 - (y + j + 0.5)) / escala;
    const cp = cruzamentos(sp, v); const cv = cruzamentos(sv, v);
    if (!cp.length && !cv.length) continue;
    for (let i = 0; i < l; i++) {
      const h = (x + i + 0.5 - x - l / 2) / escala;
      const p = dentro(cp, h); const q = dentro(cv, h);
      if (p || q) pintar(im, x + i, y + j, p && q ? COR_DO_CRUZAMENTO : p ? COR_DA_PECA.fundo : COR_DA_VIZINHA.fundo);
    }
  }
  const recorte = { x, y, l, a };
  for (const s of sv) linhaNaTela(im, px(s[0]), py(s[1]), px(s[2]), py(s[3]), COR_DA_VIZINHA.linha, 2, recorte);
  for (const s of sp) linhaNaTela(im, px(s[0]), py(s[1]), px(s[2]), py(s[3]), COR_DA_PECA.linha, 2, recorte);
  if (folga?.de) {
    linhaNaTela(im, px(folga.de[0]), py(folga.de[1]), px(folga.ate[0]), py(folga.ate[1]), COR_DA_FOLGA, 2, recorte);
    for (const p of [folga.de, folga.ate]) {
      const cx = px(p[0]); const cy = py(p[1]);
      linhaNaTela(im, cx - 6, cy, cx + 6, cy, COR_DA_FOLGA, 1, recorte); linhaNaTela(im, cx, cy - 6, cx, cy + 6, COR_DA_FOLGA, 1, recorte);
    }
  }
  if (marcar) {
    const m = marcar / 2;
    const [x0, y0, x1, y1] = [px(-m), py(m), px(m), py(-m)];
    for (const [u0, v0, u1, v1] of [[x0, y0, x1, y0], [x1, y0, x1, y1], [x1, y1, x0, y1], [x0, y1, x0, y0]]) linhaNaTela(im, u0, v0, u1, v1, [60, 60, 60], 1, recorte);
  }
  const barra = barraDaEscala(janelaMm);
  const bx = x + 16; const by = y + a - 20;
  linhaNaTela(im, bx, by, bx + barra * escala, by, [20, 20, 20], 3, recorte);
  escreverNoCorte(im, `${virgula(barra, barra < 1 ? 1 : 0)} MM`, bx, by - 22);
  for (const [u0, v0, u1, v1] of [[x, y, x + l - 1, y], [x + l - 1, y, x + l - 1, y + a - 1], [x + l - 1, y + a - 1, x, y + a - 1], [x, y + a - 1, x, y]]) linhaNaTela(im, u0, v0, u1, v1, [120, 120, 120]);
}

const texto3 = (p) => `(${p.map((c) => virgula(c)).join('; ')})`;
const ROTULO_DO_EIXO = (v) => { const k = v.findIndex((c) => Math.abs(c) > 1 - 1e-9); return k < 0 ? null : `${v[k] > 0 ? '+' : '-'}${NOME_DO_EIXO[k]}`; };

/** O texto do plano de um corte: "x = 312,0 mm, visto de +x (direita da imagem -z, cima +y)", ou pelo ponto e a normal quando oblíquo. */
export function textoDoPlano(plano) {
  if (plano.eixo) {
    const k = NOME_DO_EIXO.indexOf(plano.eixo);
    return `${plano.eixo} = ${virgula(plano.ponto[k])} mm, visto de +${plano.eixo} (direita da imagem ${ROTULO_DO_EIXO(plano.direita)}, cima ${ROTULO_DO_EIXO(plano.cima)})`;
  }
  return `oblíquo, pelo ponto ${texto3(plano.ponto)} mm com a normal ${texto3(plano.normal.map((c) => c))}`;
}

/** A imagem de um corte, em PNG: o entorno à esquerda e o encaixe ampliado à direita, com a legenda e a folga escritas. */
export function imagemDoCorte({ peca, vizinha, plano, daPeca, daVizinha, folga, folgaMm }) {
  const L = 1360; const A = 780; const topo = 104;
  const im = tela(L, A, FUNDO_DO_CORTE);
  const medida = Math.max(folga?.folgaMm ?? 0, folgaMm ?? 0);
  const detalhe = Math.max(12, 16 * medida);
  const entorno = Math.min(800, Math.max(200, 30 * detalhe));
  escreverNoCorte(im, `CORTE ${peca} (LARANJA) COM ${vizinha} (AZUL); ROXO ONDE SE CRUZAM`, 14, 12);
  const dita = folga === null ? 'SEM AS DUAS PECAS NO CORTE'
    : folga.cruzam ? 'NO CORTE AS DUAS SE CRUZAM OU SE TOCAM (FOLGA 0 MM)' : `FOLGA NO CORTE ${virgula(folga.folgaMm, folga.folgaMm < 10 ? 2 : 1)} MM`;
  escreverNoCorte(im, `${dita}; ENTRE AS MALHAS ${virgula(folgaMm, folgaMm < 10 ? 2 : 1)} MM`, 14, 40, COR_DA_FOLGA);
  escreverNoCorte(im, `PLANO ${textoDoPlano(plano)}`.slice(0, 110), 14, 68);
  const l = (L - 3 * 14) / 2;
  painelDoCorte(im, { x: 14, y: topo, l, a: A - topo - 14 }, entorno, daPeca, daVizinha, folga, detalhe);
  painelDoCorte(im, { x: 28 + l, y: topo, l, a: A - topo - 14 }, detalhe, daPeca, daVizinha, folga);
  escreverNoCorte(im, `ENTORNO, ${virgula(entorno, 0)} MM`, 24, topo + 8, [60, 60, 60]);
  escreverNoCorte(im, `ENCAIXE AMPLIADO, ${virgula(detalhe, 0)} MM`, 38 + l, topo + 8, [60, 60, 60]);
  return paraPng(im);
}

/* ---------- a caixa de cada parte ---------- */

/** A caixa de cada parte da malha executada (`neutro` em metro), em mm e na ordem x, y, z: `Map(parte → [dx, dy, dz])`. */
export function caixasDasPartes(neutro) {
  const caixas = new Map();
  for (const face of neutro?.F?.values?.() ?? []) {
    if (typeof face.parte !== 'string' || !face.parte) continue;
    if (!caixas.has(face.parte)) caixas.set(face.parte, { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] });
    const c = caixas.get(face.parte);
    for (const id of face.vs ?? []) {
      const p = neutro.V.get(id);
      if (!p) continue;
      for (let k = 0; k < 3; k++) { if (p[k] < c.min[k]) c.min[k] = p[k]; if (p[k] > c.max[k]) c.max[k] = p[k]; }
    }
  }
  return new Map([...caixas].filter(([, c]) => c.min.every(Number.isFinite)).map(([nome, c]) => [nome, c.max.map((x, k) => (x - c.min[k]) * MM_POR_METRO)]));
}

/* ---------- os encaixes da peça com as vizinhas ---------- */

/** As vizinhas que a montagem (o JSON salvo) declara para a `instancia`: `Map(vizinha → [origem])`, pelas relações, posições, vínculos
 *  e contatos declarados à auditoria. */
export function vizinhasDeclaradas(dado, instancia) {
  const mapa = new Map();
  const juntar = (a, b, origem) => {
    const outra = a === instancia ? b : b === instancia ? a : null;
    if (!outra || outra === instancia) return;
    if (!mapa.has(outra)) mapa.set(outra, []);
    mapa.get(outra).push(origem);
  };
  for (const r of dado.relacoes ?? []) juntar(r.referencia?.caminho?.[0], r.movel?.caminho?.[0], `relação ${r.id} (${r.tipo})`);
  for (const p of dado.posicoes ?? []) juntar(p.instancia, p.em?.instancia, `posição ${p.id}`);
  for (const v of dado.vinculos ?? []) juntar(v.alvo?.instancia, v.de?.instancia, `vínculo ${v.id}`);
  for (const e of dado.auditoriaIntersecoes?.expectativas ?? []) juntar(e.a?.caminho?.[0], e.b?.caminho?.[0], `contato declarado ${e.id}`);
  return mapa;
}

/** Os contatos que a montagem declara à auditoria entre a `instancia` e cada outra: `Map(vizinha → [{ id, motivo }])`. O formato salvo traz só o
 *  par e o motivo (`auditoriaIntersecoes.expectativas`); a relação e o valor esperado, quando existirem, estão escritos no motivo. */
export function contatosDeclaradosDaMontagem(dado, instancia) {
  const mapa = new Map();
  for (const e of dado.auditoriaIntersecoes?.expectativas ?? []) {
    const a = e.a?.caminho?.[0]; const b = e.b?.caminho?.[0];
    const outra = a === instancia ? b : b === instancia ? a : null;
    if (!outra || outra === instancia) continue;
    if (!mapa.has(outra)) mapa.set(outra, []);
    mapa.get(outra).push({ id: e.id, motivo: e.motivo });
  }
  return mapa;
}

function folhasDaMontagem(montagem, saida = []) {
  for (const instancia of montagem.instancias ?? []) {
    if (instancia.alvo?.tipo === 'peca') saida.push({ caminho: instancia.caminho, neutro: instancia.definicao?.neutro, pose: instancia.poseMundo });
    else if (instancia.montagem) folhasDaMontagem(instancia.montagem, saida);
  }
  return saida;
}

/* O plano que cai sobre uma face de uma das peças corta a face de lado e dá uma seção sem miolo: o ponto mais perto de duas caixas
   alinhadas é muitas vezes um canto. O plano anda, então, meio milímetro de cada vez para um lado e para o outro, até cortar as duas
   peças por dentro perto do ponto; se nenhum passo servir, fica o primeiro. */
export const PASSO_DO_PLANO_MM = 0.5;
export function planoQueCorta(plano, A, B, raio) {
  const sobreFace = (T, p) => { const c = dot3(p.normal, p.ponto); return T.some((t) => t.every((q) => Math.abs(dot3(p.normal, q) - c) < 1e-6)); };
  let primeiro = null;
  for (const passo of [0, 1, -1, 2, -2, 4, -4, 8, -8]) {
    const p = { ...plano, ponto: add3(plano.ponto, mul3(plano.normal, passo * PASSO_DO_PLANO_MM)) };
    const daPeca = segmentosNoPlano(A, p); const daVizinha = segmentosNoPlano(B, p);
    const folga = folgaNoCorte(daPeca, daVizinha, raio);
    const tentativa = { plano: p, daPeca, daVizinha, folga };
    primeiro ??= tentativa;
    if (folga && !sobreFace(A, p) && !sobreFace(B, p)) return tentativa;
  }
  return primeiro;
}

/**
 * Os encaixes da peça com as vizinhas, medidos numa montagem já resolvida: para cada outra peça declarada como vizinha ou a até
 * `alcance` mm, os dois pontos mais próximos e o plano do corte; com um corte declarado na receita (`CRITICA.cortes`: `{ vizinha,
 * ponto, normal }` em mm no mundo da montagem), o plano é o dele. Devolve os `limite` de menor folga, cada um com os segmentos das
 * duas seções e a folga no corte: `[{ vizinha, origens, folgaMm, plano, daPeca, daVizinha, folga, declarado, contatos }]`, com `contatos` os `{ id, motivo }` da montagem para o par.
 */
export function encaixesDaPeca({ folhas, instancia, declaradas = new Map(), contatos = new Map(), cortesDeclarados = [], alcance = ALCANCE_DO_ENCAIXE_MM, limite = LIMITE_DE_CORTES }) {
  const minha = folhas.filter((f) => f.caminho[0] === instancia);
  const A = minha.flatMap((f) => triangulosNoMundo(f.neutro, f.pose, f.caminho));
  const porVizinha = new Map();
  for (const f of folhas) {
    if (f.caminho[0] === instancia) continue;
    const nome = f.caminho.join('/');
    if (!porVizinha.has(nome)) porVizinha.set(nome, { topo: f.caminho[0], folhas: [] });
    porVizinha.get(nome).folhas.push(f);
  }
  const encaixes = [];
  for (const [nome, { topo, folhas: suas }] of [...porVizinha.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
    const B = suas.flatMap((f) => triangulosNoMundo(f.neutro, f.pose, f.caminho));
    const declarado = cortesDeclarados.find((c) => c.vizinha === nome || c.vizinha === topo) ?? null;
    const perto = maisPerto(A, B, alcance);
    if (!perto && !declarado) continue;
    const origens = [...(declaradas.get(topo) ?? [])];
    if (!origens.length) origens.push(`a menos de ${alcance} mm, sem declaração na montagem`);
    const raio = Math.max(2 * alcance, 4 * (perto?.folgaMm ?? 0));
    let { plano, daPeca, daVizinha, folga } = planoQueCorta(declarado ? planoPelaNormal(declarado.ponto, declarado.normal) : planoDoEncaixe(perto), A, B, raio);
    /* o contato achado por uma aresta que fura a outra peça pode dar um plano que não passa no contato: tenta os três planos de eixo
       pelo ponto, e fica o primeiro em que as duas se cruzam ou se tocam */
    if (!declarado && perto.folgaMm <= FOLGA_DE_CONTATO_MM && !folga?.cruzam) {
      for (const k of [0, 1, 2]) {
        const e = [0, 0, 0]; e[k] = 1;
        const outra = planoQueCorta(planoPelaNormal(perto.naPeca, e, k), A, B, raio);
        if (outra.folga?.cruzam) { ({ plano, daPeca, daVizinha, folga } = outra); break; }
      }
    }
    const folgaMm = perto?.folgaMm ?? folga?.folgaMm ?? null;
    if (folgaMm === null) continue;
    encaixes.push({ vizinha: nome, origens, folgaMm, plano, daPeca, daVizinha, folga, declarado: Boolean(declarado), contatos: [...(contatos.get(topo) ?? [])] });
  }
  return encaixes.sort((a, b) => a.folgaMm - b.folgaMm || (a.vizinha < b.vizinha ? -1 : 1)).slice(0, limite);
}

/**
 * Os encaixes (os de `encaixesDaPeca`) cujo corte entra no pacote padrão: `{ entram, fora, limiarMm }`. Entra todo encaixe com folga
 * até `FOLGA_DE_CONTATO_MM`, que encosta ou cruza, e todo corte que a receita declara; quando nenhum encosta, entra o de menor folga,
 * com os que empatam com ele. `limiarMm` é a folga até a qual um encaixe entrou, e todo encaixe de `fora` tem folga maior que ela:
 * a primeira versão deixava um só, pelo lugar na lista, e de dois encaixes de folga zero (um apoio e um pino que fura) o segundo saía
 * do pacote e o pedido o dizia "de folga maior". Puro.
 */
export function encaixesDoPadrao(encaixes) {
  const menor = encaixes.length ? Math.min(...encaixes.map((e) => e.folgaMm)) : 0;
  const limiarMm = Math.max(FOLGA_DE_CONTATO_MM, menor);
  const entram = encaixes.filter((e) => e.folgaMm <= limiarMm || e.declarado);
  return { entram, fora: encaixes.filter((e) => !entram.includes(e)), limiarMm };
}

/**
 * Os cortes nos encaixes de uma peça que é instância de `montagem` (`{ arquivo, instancia }`): resolve a montagem até as etapas
 * construídas, mede os encaixes (`encaixesDaPeca`) e grava uma imagem por encaixe em `pasta`. Peça fora das etapas construídas não tem
 * corte, e isso volta em `aviso`. Devolve `{ cortes: [{ arquivo, vizinha, origens, folgaMm, folgaNoCorteMm, cruzam, plano, declarado }], fora, limiarMm, aviso }`;
 * com `padrao` (o pacote padrão) ficam só os de `encaixesDoPadrao`, `fora` lista os que não foram desenhados (`[{ vizinha, folgaMm }]`)
 * e `limiarMm` é a folga até a qual um encaixe entrou.
 */
export async function cortesDosEncaixes({ montagem, pasta, cortesDeclarados = [], padrao = false }) {
  const [{ receitasDaMontagem, montagemAteAGeometria }, { lerMontagemPersistida }, { resolverMontagemPersistida }, { carregadoresDeReceitas }] = await Promise.all([
    import('./etapas-da-montagem.mjs'), import('../../src/autoria/ler-montagem-persistida.js'),
    import('../../src/autoria/resolver-montagem-persistida.js'), import('./peca-com-parametros.mjs'),
  ]);
  const dado = JSON.parse(readFileSync(montagem.arquivo, 'utf8'));
  const lida = lerMontagemPersistida(dado);
  const receitas = await receitasDaMontagem(lida);
  const { dado: parcial, construidas } = montagemAteAGeometria(dado, lida, receitas);
  if (!construidas.includes(montagem.instancia)) {
    return { cortes: [], aviso: `sem vista em corte nos encaixes: '${montagem.instancia}' ainda não está entre as etapas construídas.` };
  }
  const resolvida = await resolverMontagemPersistida(parcial, carregadoresDeReceitas(receitas));
  return cortesDasFolhas({
    folhas: folhasDaMontagem(resolvida), instancia: montagem.instancia, declaradas: vizinhasDeclaradas(parcial, montagem.instancia), contatos: contatosDeclaradosDaMontagem(parcial, montagem.instancia), cortesDeclarados, pasta, padrao,
  });
}

/**
 * Os cortes dos encaixes da `instancia` com as outras `folhas` da montagem já resolvida, desenhados em `pasta`: a parte de
 * `cortesDosEncaixes` que escolhe e desenha, separada da leitura da montagem para o teste a exercitar inteira com folhas de prova.
 * O que devolve é o de `cortesDosEncaixes`.
 */
export function cortesDasFolhas({ folhas, instancia, declaradas = new Map(), contatos = new Map(), cortesDeclarados = [], pasta, padrao = false }) {
  const encaixes = encaixesDaPeca({
    folhas, instancia, declaradas, contatos, cortesDeclarados,
    /* no padrão a escolha é pela folga, e não pela quantidade: o encaixe que empata com o último não pode sair pelo corte da lista */
    ...(padrao ? { limite: Infinity } : {}),
  });
  const { entram, fora: deFora, limiarMm } = padrao ? encaixesDoPadrao(encaixes) : { entram: encaixes, fora: [], limiarMm: null };
  const fora = deFora.map((e) => ({ vizinha: e.vizinha, folgaMm: e.folgaMm }));
  const cortes = entram.map((e) => {
    const arquivo = join(pasta, `corte-${instancia}-${e.vizinha.replace(/\//g, '-')}.png`);
    writeFileSync(arquivo, imagemDoCorte({ peca: instancia, vizinha: e.vizinha, plano: e.plano, daPeca: e.daPeca, daVizinha: e.daVizinha, folga: e.folga, folgaMm: e.folgaMm }));
    return {
      arquivo, vizinha: e.vizinha, origens: e.origens, folgaMm: e.folgaMm, folgaNoCorteMm: e.folga?.folgaMm ?? null, cruzam: e.folga?.cruzam ?? false,
      plano: textoDoPlano(e.plano), declarado: e.declarado, contatos: e.contatos,
    };
  });
  return { cortes, fora, limiarMm, aviso: null };
}

const mmTexto = (n) => `${virgula(n, n < 10 ? 2 : 1)} mm`;

/* O que a declaração do par diz sobre o cruzamento ou o toque do corte. O formato da declaração guarda só o motivo, e a relação (encosta, atravessa,
   folga) e o valor esperado vão nele; sem declaração, todo cruzamento ou toque é achado. */
function leituraDoContato(contatos = []) {
  if (!contatos.length) return 'sem contato declarado para o par: todo cruzamento ou toque entre as duas é achado';
  const motivos = contatos.map((c) => `«${c.motivo}»`).join('; ');
  return `contato declarado, motivo escrito na declaração: ${motivos}; o cruzamento ou o toque que esse motivo descreve é o esperado, e só é defeito o que passa do declarado`;
}

function secaoDosEncaixes(encaixes) {
  return [
    '## Encaixes em corte', '',
    'As vistas montadas não decidem a profundidade de um encaixe. Cada imagem desta seção corta a peça e uma vizinha no plano em que '
    + 'as duas ficam mais perto, tirado da malha: a peça em laranja, a vizinha em azul, roxo onde as duas se cruzam e a folga em '
    + 'vermelho, escrita em mm no alto. O painel da esquerda mostra o entorno, com um quadro onde fica o painel da direita, que amplia '
    + 'o encaixe; cada painel tem a barra de escala dele. Decida por estas imagens, e não pelas vistas montadas, se uma peça atravessa '
    + 'a outra ou fica solta dela.', '',
    ...lista(encaixes.map((e) => {
      const corte = e.folgaNoCorteMm === null ? 'sem as duas peças no corte'
        : e.cruzam ? 'as duas se cruzam ou se tocam no corte' : `folga de ${mmTexto(e.folgaNoCorteMm)} no corte`;
      return `com \`${e.vizinha}\` (${e.origens.join('; ')}): ${corte}, ${mmTexto(e.folgaMm)} entre as malhas; ${leituraDoContato(e.contatos)}; plano ${e.plano}${e.declarado ? ', declarado' : ''}: ${e.arquivo}`;
    })), '',
  ];
}

/* ---------- a peça em foco tapada nas vistas montadas ---------- */

/** De onde o olho olha em cada vista montada, em eixos do mundo (as vistas da bancada: frontal de +z, direita de +x, superior de +y). */
export const OLHO_DA_VISTA_MONTADA = Object.freeze({
  frontal: [0, 0, 1], traseira: [0, 0, -1], direita: [1, 0, 0], esquerda: [-1, 0, 0], superior: [0, 1, 0], inferior: [0, -1, 0], isometrica: [1, 1, 1],
});
/** A fração visível da peça em foco abaixo da qual a vista montada não entra no pedido. */
export const VISIVEL_MINIMO_DA_PECA_EM_FOCO = 0.05;

/**
 * A fração da peça em foco que a vista ortográfica enxerga: a silhueta dela é rasterizada com as outras peças num z-buffer, e a fração é
 * a dos pixels dela em que nenhuma outra peça está entre a câmera e ela. Os triângulos são `[[x, y, z] x3]` em qualquer unidade comum;
 * `olho` é o vetor do alvo para a câmera. Devolve `{ visivel, pixels }`, com `visivel` null quando a peça em foco não tem pixel.
 */
export function fracaoVisivelDaPeca({ foco, outras, olho, resolucao = 160 }) {
  const d = unit3(olho);
  const ref = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const u = unit3(cross3(ref, d));
  const v = cross3(d, u);
  const proj = (t) => t.map((p) => [dot3(p, u), dot3(p, v), dot3(p, d)]);
  const tf = foco.map(proj);
  if (!tf.length) return { visivel: null, pixels: 0, areaVisivel: 0 };
  const min = [Infinity, Infinity]; const max = [-Infinity, -Infinity];
  for (const t of tf) for (const p of t) for (let k = 0; k < 2; k++) { min[k] = Math.min(min[k], p[k]); max[k] = Math.max(max[k], p[k]); }
  const lado = Math.max(max[0] - min[0], max[1] - min[1]) || 1;
  const n = resolucao;
  const passo = lado / n;
  const profundidade = new Float64Array(n * n).fill(-Infinity);
  const dono = new Uint8Array(n * n); // 0 nada, 1 foco, 2 outra
  const rasterizar = (t, quem) => {
    const [a, b, c] = t;
    const x0 = Math.max(0, Math.floor((Math.min(a[0], b[0], c[0]) - min[0]) / passo));
    const x1 = Math.min(n - 1, Math.floor((Math.max(a[0], b[0], c[0]) - min[0]) / passo));
    const y0 = Math.max(0, Math.floor((Math.min(a[1], b[1], c[1]) - min[1]) / passo));
    const y1 = Math.min(n - 1, Math.floor((Math.max(a[1], b[1], c[1]) - min[1]) / passo));
    if (x0 > x1 || y0 > y1) return;
    const den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    if (Math.abs(den) < 1e-18) return;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = min[0] + (i + 0.5) * passo; const py = min[1] + (j + 0.5) * passo;
        const l1 = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (py - c[1])) / den;
        const l2 = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (py - c[1])) / den;
        const l3 = 1 - l1 - l2;
        if (l1 < 0 || l2 < 0 || l3 < 0) continue;
        const z = l1 * a[2] + l2 * b[2] + l3 * c[2];
        const k = j * n + i;
        if (z > profundidade[k] + 1e-9 * lado) { profundidade[k] = z; dono[k] = quem; }
      }
    }
  };
  for (const t of outras) rasterizar(proj(t), 2);
  /* a silhueta da peça em foco, sozinha, para dizer quantos pixels são dela: a mesma rasterização, com o z-buffer só dela */
  const comOutras = { profundidade: profundidade.slice(), dono: dono.slice() };
  profundidade.fill(-Infinity); dono.fill(0);
  for (const t of tf) rasterizar(t, 1);
  const silhueta = dono.map((x) => (x === 1 ? 1 : 0));
  profundidade.set(comOutras.profundidade); dono.set(comOutras.dono);
  for (const t of tf) rasterizar(t, 1);
  let total = 0; let visiveis = 0;
  for (let k = 0; k < n * n; k++) if (silhueta[k]) { total += 1; if (dono[k] === 1) visiveis += 1; }
  /* a área da peça que aparece nesta vista, na unidade dos triângulos ao quadrado (mm² nos de `triangulosNoMundo`): compara uma vista
     com a outra, o que a fração não faz */
  return { visivel: total ? visiveis / total : null, pixels: total, areaVisivel: visiveis * passo * passo };
}

/**
 * A fração visível da peça em foco em cada vista montada, medida pela malha: `{ [vista]: fração }`. A montagem é resolvida até as etapas
 * já construídas, como nas outras medidas do pacote. As vistas que o pacote não conhece ficam de fora.
 */
export async function visibilidadeDoFocoNasVistas({ montagem, vistas }) {
  const medidas = await medidasDoFocoNasVistas({ montagem, vistas });
  return Object.fromEntries(Object.entries(medidas).map(([vista, m]) => [vista, m.visivel]));
}

/** O mesmo, com a área da peça que aparece em cada vista: `{ [vista]: { visivel, areaVisivel } }`. A área escolhe a vista montada do pacote padrão. */
export async function medidasDoFocoNasVistas({ montagem, vistas }) {
  const [{ receitasDaMontagem, montagemAteAGeometria }, { lerMontagemPersistida }, { resolverMontagemPersistida }, { carregadoresDeReceitas }] = await Promise.all([
    import('./etapas-da-montagem.mjs'), import('../../src/autoria/ler-montagem-persistida.js'),
    import('../../src/autoria/resolver-montagem-persistida.js'), import('./peca-com-parametros.mjs'),
  ]);
  const dado = JSON.parse(readFileSync(montagem.arquivo, 'utf8'));
  const lida = lerMontagemPersistida(dado);
  const receitas = await receitasDaMontagem(lida);
  const { dado: parcial, construidas } = montagemAteAGeometria(dado, lida, receitas);
  if (!construidas.includes(montagem.instancia)) return {};
  const resolvida = await resolverMontagemPersistida(parcial, carregadoresDeReceitas(receitas));
  const folhas = folhasDaMontagem(resolvida);
  const doFoco = (f) => f.caminho?.[0] === montagem.instancia || f.caminho?.join('/') === montagem.instancia;
  const triangulos = (f) => triangulosNoMundo(f.neutro, f.pose, f.caminho ?? 'peça');
  const foco = folhas.filter(doFoco).flatMap(triangulos);
  const outras = folhas.filter((f) => !doFoco(f)).flatMap(triangulos);
  const medidas = {};
  for (const vista of vistas) {
    if (!OLHO_DA_VISTA_MONTADA[vista]) continue;
    const { visivel, areaVisivel } = fracaoVisivelDaPeca({ foco, outras, olho: OLHO_DA_VISTA_MONTADA[vista] });
    medidas[vista] = { visivel, areaVisivel };
  }
  return medidas;
}

/** Separa as imagens da vista montada pela fração visível da peça em foco: `{ entram, fora: [{ vista, visivel }] }`. Vista sem medida entra. */
export function vistasMontadasVisiveis(imagens, visibilidade, minimo = VISIVEL_MINIMO_DA_PECA_EM_FOCO) {
  const fora = imagens.filter((i) => typeof visibilidade?.[i.vista] === 'number' && visibilidade[i.vista] < minimo)
    .map((i) => ({ vista: i.vista, visivel: visibilidade[i.vista] }));
  return { entram: imagens.filter((i) => !fora.some((f) => f.vista === i.vista)), fora };
}

/* ---------- o alvo, a vista montada e a sobreposição ---------- */

/* A chave da composta do esboço inteiro em `alvos`, quando nenhuma forma ligada declara unidade. */
export const ALVO_DO_ESBOCO_INTEIRO = '*';

/**
 * O alvo de uma receita que declara `REFINA.esboco`: a composta da unidade que tem mais das formas ligadas, guardada em `alvos` das
 * formas resolvidas (`dados`, o `.formas.json` que `declarado.esboco` aponta; o caminho da imagem é relativo a ele). A unidade nula, de
 * quando nenhuma forma ligada declara unidade, é a do esboço inteiro (`*`). Recusa a unidade sem composta guardada, dizendo as que há, e
 * a composta que não existe. Devolve `{ origem, unidade, escolha }`; `copiarAlvo` a leva para `pasta/alvo`.
 */
export function alvoGuardado({ declarado, dados }) {
  const ids = [...new Set(Object.values(declarado.ligadas).flatMap((v) => (Array.isArray(v) ? v : v.formas)))].sort();
  const escolha = unidadeDoAlvo(dados, ids);
  const chave = escolha.unidade ?? ALVO_DO_ESBOCO_INTEIRO;
  const alvos = dados.alvos ?? {};
  if (!Object.hasOwn(alvos, chave)) {
    throw new Error(`as formas do esboço em ${declarado.esboco} não guardam a composta ${escolha.unidade ? `da unidade '${escolha.unidade}'` : 'do esboço inteiro'}, que é o alvo do crítico desta peça (guardadas: ${Object.keys(alvos).join(', ') || 'nenhuma'}).`);
  }
  const origem = resolve(dirname(declarado.esboco), alvos[chave]);
  if (!existsSync(origem)) throw new Error(`a composta ${alvos[chave]} que ${declarado.esboco} guarda como alvo não existe (procurada em ${origem}).`);
  return { origem, unidade: escolha.unidade, escolha };
}

/** Copia o alvo guardado (`alvoGuardado`) para `pasta/alvo`. Devolve `{ imagem, unidade, escolha }`. */
export function copiarAlvo({ origem, unidade, escolha }, pasta) {
  const pastaDoAlvo = join(pasta, 'alvo');
  mkdirSync(pastaDoAlvo, { recursive: true });
  const imagem = join(pastaDoAlvo, basename(origem));
  copyFileSync(origem, imagem);
  return { imagem, unidade, escolha };
}

/** A montagem `<objeto>/montagem.json` de uma peça `<objeto>/<parte>` e a instância dela, ou null se a peça não é instância de uma. */
export function montagemDaPeca(peca, { raiz = REPO } = {}) {
  const partida = /^([a-z0-9][a-z0-9-]*)\/([a-z0-9][a-z0-9-]*)$/.exec(peca);
  if (!partida) return null;
  const arquivo = join(raiz, 'procedural/pecas', partida[1], 'montagem.json');
  if (!existsSync(arquivo)) return null;
  const montagem = JSON.parse(readFileSync(arquivo, 'utf8'));
  const instancias = (montagem.instancias ?? []).filter((i) => i?.alvo?.tipo === 'peca' && i.alvo.ref === peca).map((i) => i.id);
  return instancias.length ? { arquivo, instancia: instancias[0], instancias } : null;
}

/* ---------- o que a receita declara ao pacote do crítico ---------- */

/* A receita pode exportar `CRITICA`, com o que só ela sabe sobre o pacote: `referencias`, o lado de onde olha uma imagem cujo nome não
   diz (`{ 'foto.png': 'lateral' }`, um de `LADOS_DECLARAVEIS`), e `cortes`, o plano de um encaixe que a malha sozinha não dá
   (`[{ vizinha, ponto: [x, y, z], normal: [x, y, z], motivo }]`, em mm no mundo da montagem), e `pranchas`, o que só a receita sabe de uma prancha desenhada
   (`{ 'superior.prancha.svg': { girar: 90, referencial: true } }`: `girar` são os graus, horários, que giram o desenho para olhar do mesmo lado que a vista do modelo, e `referencial: true` diz que a peça está no referencial em mm do desenho, o que liga o alinhamento pelas coordenadas), e `diferencasAceitas`, o que a pessoa
   aceitou diferente da referência (`[{ parte, texto, por }]`): o texto vai ao pedido como critério, sem dizer quem nem quando. Fica fora do `PLANO` e dos `CONTATOS`
   porque os dois são lidos por validadores que recusam campo novo. */
const CONTA_HISTORIA = /(?<!\p{L})(?:rodadas?|crític[oa]s?|corrigi\p{L}*|corre[çc]\p{L}+)(?!\p{L})/iu;
export function lerDiferencasAceitas(brutas) {
  if (!Array.isArray(brutas)) throw new Error('CRITICA.diferencasAceitas deve ser uma lista de { parte, texto, por }.');
  return brutas.map((d, i) => {
    const onde = `CRITICA.diferencasAceitas[${i}]`;
    if (typeof d?.parte !== 'string' || typeof d.texto !== 'string' || d.texto.trim().length < 12 || Object.keys(d).some((k) => !['parte', 'texto', 'por'].includes(k))) throw new Error(`${onde} aceita só { parte, texto, por }, com o nome da parte no PLANO e o texto do que difere da referência, de 12 caracteres ou mais.`);
    if (CONTA_HISTORIA.test(d.texto)) throw new Error(`${onde}.texto conta a história da peça ao crítico ('${CONTA_HISTORIA.exec(d.texto)[0]}'); diga só a forma que vale, como "liso, sem os frisos que a referência mostra".`);
    const defeito = defeitoDoTextoDeQuem(d.por) ?? (nomeiaPessoa(d.por.split(',')[0]) ? null : 'não nomeia quem decidiu');
    if (defeito) throw new Error(`${onde}.por recebido ${JSON.stringify(d.por)} (${defeito}); esperado ${FORMATO_DE_QUEM}, com as palavras da pessoa: só ela aceita diferença.`);
    return { parte: d.parte, texto: d.texto.trim(), por: d.por };
  });
}

export function lerCritica(bruta) {
  if (bruta === null || bruta === undefined) return { referencias: {}, cortes: [] };
  const objeto = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  if (!objeto(bruta)) throw new Error('CRITICA da receita deve ser um objeto com `referencias` e `cortes`.');
  const extras = Object.keys(bruta).filter((k) => !['referencias', 'cortes', 'pranchas', 'diferencasAceitas'].includes(k));
  if (extras.length) throw new Error(`CRITICA: campo desconhecido '${extras[0]}'; aceito 'referencias', 'cortes', 'pranchas' e 'diferencasAceitas'.`);
  const pranchas = bruta.pranchas ?? {};
  if (!objeto(pranchas)) throw new Error('CRITICA.pranchas deve ser um objeto { arquivo: { girar } }.');
  for (const [arquivo, p] of Object.entries(pranchas)) {
    if (!objeto(p) || !Object.keys(p).every((k) => k === 'girar' || k === 'referencial') || ![0, 90, 180, 270].includes(p.girar ?? 0) || (p.referencial !== undefined && typeof p.referencial !== 'boolean')) throw new Error(`CRITICA.pranchas['${arquivo}'] aceita só { girar: 0, 90, 180 ou 270 (graus no sentido horário), referencial: true ou false }.`);
  }
  const referencias = bruta.referencias ?? {};
  if (!objeto(referencias)) throw new Error('CRITICA.referencias deve ser um objeto { arquivo: lado }.');
  for (const [arquivo, lado] of Object.entries(referencias)) {
    if (!LADOS_DECLARAVEIS.includes(lado)) throw new Error(`CRITICA.referencias['${arquivo}']: lado '${lado}' desconhecido; aceito ${LADOS_DECLARAVEIS.join(', ')}.`);
  }
  const cortes = bruta.cortes ?? [];
  if (!Array.isArray(cortes)) throw new Error('CRITICA.cortes deve ser uma lista.');
  const vetor = (v) => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);
  cortes.forEach((c, i) => {
    if (!objeto(c) || typeof c.vizinha !== 'string' || !c.vizinha || !vetor(c.ponto) || !vetor(c.normal) || c.normal.every((x) => x === 0)) {
      throw new Error(`CRITICA.cortes[${i}] precisa de 'vizinha' (a instância), 'ponto' e 'normal' não nula, em mm no mundo da montagem.`);
    }
    if (typeof c.motivo !== 'string' || c.motivo.trim().length < 12) throw new Error(`CRITICA.cortes[${i}]: 'motivo' diz por que o plano é declarado, com pelo menos 12 caracteres.`);
  });
  return { referencias: { ...referencias }, cortes: cortes.map((c) => ({ ...c })), ...(Object.keys(pranchas).length ? { pranchas: { ...pranchas } } : {}), ...(bruta.diferencasAceitas === undefined ? {} : { diferencasAceitas: lerDiferencasAceitas(bruta.diferencasAceitas) }) };
}

/* os arquivos que o plano cita e que não são imagem, com o caminho absoluto, como `referenciasDoPlano` os resolve */
function citadasQueNaoSaoImagem(plano, pastaDaReceita) {
  return (plano?.referencias ?? []).map((c) => [resolve(REPO, c), resolve(pastaDaReceita, c)].find((x) => existsSync(x))).filter((x) => x && !/\.(png|jpe?g|webp|gif)$/i.test(x));
}

/* ---------- o pacote ---------- */

/** Os caminhos de imagem PNG que um pedido cita, sem repetição, na ordem em que aparecem: é o que o crítico abre. */
export function imagensCitadas(pedido) {
  return [...new Set([...String(pedido).matchAll(/(?<![\w.-])(\/[^\s`'"()]+?\.png)\b/g)].map((m) => m[1]))];
}

const emLista = (nomes) => (nomes.length <= 1 ? nomes.join('') : `${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]}`);
/* por que a parte leva vista isolada, para o relatório de quem conduz; o pedido do crítico não diz o porquê */
const PORQUE_DA_PARTE = Object.freeze({
  malha: 'a malha difere da gravada na rodada', promessa: 'a forma prometida difere da gravada na rodada', nova: 'a rodada não a tinha',
  ausente: 'a malha de agora não a tem', defeito: 'o veredito da rodada a cita num defeito', companhia: 'igual à da rodada, para o pedido não dizer onde houve correção',
});

/**
 * O que o pacote padrão traz e o que deixa de fora, em frases para o pedido: `{ tipo, entrou: [frase], fora: [frase], partesSemVista }`.
 * As frases falam das imagens, e não de como a peça foi feita nem do que já foi visto antes: o pedido não cita receita nem rodada, não
 * diz por que uma parte tem vista isolada e a outra não, e não chama de conferida a parte que ficou sem. `escolha` é o
 * `partesComVistaIsolada`, `montadas` é `{ entram, fora }` e `cortes` `{ entram, fora, limiarMm }` da instância de montagem (null fora
 * dela) e `superficie` é `{ lataria, reflexo }` da peça com vistas de superfície. Puro.
 */
export function descricaoDoPacotePadrao({ escolha, montadas = null, cortes = null, superficie = null }) {
  const entrou = [
    'as seis vistas da peça sozinha (isometrica, frontal, direita, superior, traseira e esquerda), para a proporção e a silhueta',
    'a malha em arame na vista isometrica e em raio X na traseira, para a topologia que a sombra esconde, na frente e atrás',
  ];
  const fora = ['a malha em arame na vista traseira, porque o raio X da mesma vista mostra as mesmas arestas'];
  if (superficie) {
    entrou.push(superficie.lataria
      ? `a superfície da chapa numa vista só, a de três quartos, que mostra a frente, o lado e o topo de uma vez: a curvatura e a luz rasante${superficie.reflexo ? ', e a zebra nas duas direções da listra na vista isometrica, que olha do mesmo lado' : ''}`
      : 'a luz rasante numa vista só, a de três quartos');
    fora.push(superficie.lataria
      ? `a superfície da chapa nas vistas de frente, de lado e de cima${superficie.reflexo ? ', e a pintura' : ''}, que repetem o que a de três quartos mostra`
      : 'a luz rasante nas vistas de frente, de lado e de cima');
  }
  if (montadas?.entram.length) entrou.push(`${montadas.entram.length === 1 ? 'a vista montada' : 'as vistas montadas'} ${emLista(montadas.entram)}, as em que mais da peça aparece entre as outras, para o contexto e a posição`);
  if (montadas?.fora.length) fora.push(`as vistas montadas ${emLista(montadas.fora)}, em que aparece menos da peça ou ela fica tapada`);
  const limiar = cortes ? mmTexto(cortes.limiarMm ?? FOLGA_DE_CONTATO_MM) : null;
  if (cortes?.entram.length) {
    const declarados = cortes.entram.filter((c) => c.declarado).length;
    entrou.push(`${cortes.entram.length === 1 ? 'o corte do encaixe' : 'os cortes dos encaixes'} com ${emLista(cortes.entram.map((c) => `\`${c.vizinha}\``))}: ${declarados === cortes.entram.length ? 'os declarados pela peça' : `todo encaixe com folga até ${limiar}${declarados ? ' e os declarados pela peça' : ''}`}, onde um cruzamento ou uma peça solta aparece primeiro`);
  }
  if (cortes?.fora.length) fora.push(`${cortes.fora.length === 1 ? 'o corte do encaixe' : 'os cortes dos encaixes'} com ${emLista(cortes.fora.map((v) => `\`${v}\``))}, de folga maior que ${limiar}`);
  const { comVista, semVista } = escolha;
  if (comVista.length && !semVista.length) entrou.push(`a vista isolada de todas as partes (${comVista.length})`);
  else if (comVista.length) entrou.push(`a vista isolada ${comVista.length === 1 ? 'da parte' : 'das partes'} ${emLista(comVista.map((p) => `\`${p.nome}\``))}`);
  if (semVista.length) fora.push(`a vista isolada ${semVista.length === 1 ? 'da parte' : 'das partes'} ${emLista(semVista.map((n) => `\`${n}\``))}, que ${semVista.length === 1 ? 'aparece' : 'aparecem'} nas vistas da peça inteira`);
  return { tipo: PACOTE_PADRAO, entrou, fora, partesSemVista: semVista };
}

export const MOTIVO_SEM_MEDIR = 'o pacote saiu sem medição, por --sem-medir; o crítico só julga receita que passa nas medidas, e o registro da rodada mede de novo';
export const comandoDaMedicao = (peca) => `node tools/modelar/rodada-de-modelagem.mjs ${peca} --acao`;

/** A medição reprovou a receita: o pacote não é montado. `medicao` é o que `medirReceita` devolveu. */
export class ReceitaReprovada extends Error {
  constructor(peca, medicao) {
    super(`a medição da receita de '${peca}' reprovou, e nenhuma imagem foi capturada:\n${medicao.relatorio}\n\n`
      + `O crítico só julga receita que passa nas medidas. Corrija a receita e repita a medição com \`${comandoDaMedicao(peca)}\`; `
      + 'só quem quer as imagens sem o crítico monta o pacote mesmo assim, com `--sem-medir`.');
    this.name = 'ReceitaReprovada';
    this.medicao = medicao;
  }
}

/* A SAÍDA NÃO É DECLARADA, e isso é decisão e não esquecimento. Quando `saida`
   vem preenchida, a bancada recusa a captura se já houver imagem daquela
   rodada ali, para não sobrescrever artefato de revisão. Este comando é feito
   para ser chamado a cada rodada sobre a mesma peça, então declarar a pasta
   faria ele falhar sempre a partir da segunda vez. A primeira versão deste
   arquivo declarava, falhava, e imprimia lista vazia sem reclamar — o mesmo
   silêncio que este repositório já caçou três vezes.

   `saida` é a pasta da rodada, onde saem o pedido, o alvo, as vistas montadas e a sobreposição; as capturas da bancada continuam em
   `tools/bancadas/out`, com os nomes de sempre. `dependencias` troca o que o teste não quer pagar. */
export async function vistasParaCritica(peca, { logger = null, saida = null, referenciasExternas = [], orientacoesDasReferencias = [], contornosExternos = [], regioesDosContornos = [], prazoDeCargaMs = null, pastaDasCapturas = SAIDA_PADRAO, semMedir = false, comBlender = false, completo = false, dependencias = {} } = {}) {
  if (completo !== true && completo !== false) throw new Error(`'completo' recebido: ${JSON.stringify(completo)}; esperado true (o pacote completo) ou false (o padrão). Na linha de comando é a opção --completo, sem valor: \`${comandoDoCompleto(peca)}\`.`);
  /* quanto cada etapa do pacote levou, em segundos, para o relatório: a medição, as capturas da bancada, o montado, os cortes e o resto */
  const relogio = dependencias.relogio ?? (() => performance.now());
  const tempos = {};
  const cronometrar = async (etapa, fazer) => { const t0 = relogio(); try { return await fazer(); } finally { tempos[etapa] = (tempos[etapa] ?? 0) + (relogio() - t0) / 1000; } };
  const inicio = relogio();
  const dep = {
    /* a medição é a de `rodada-de-modelagem.mjs` (a que o registro e `--acao` usam), importada na hora para não criar ciclo de carga */
    medirReceita: async (p) => (await import('./rodada-de-modelagem.mjs')).medirReceita(p),
    /* o número da próxima rodada a registrar, pela pasta das rodadas da peça: o mesmo que o registro vai gravar */
    numeroDaRodada: async (pastaDosRegistros) => (await import('./rodada-de-modelagem.mjs')).numeroDaProximaRodada(pastaDosRegistros),
    olharBancada,
    abrirCaptura: abrirCapturaCompartilhada,
    esbocoDeclarado: async (p) => (await import('./forma-do-esboco.mjs')).esbocoDeclarado(p),
    formasGuardadas: async (bruto, opcao, onde) => (await (await import('./refinamento-global.mjs')).lerFormasGuardadas(bruto, opcao, onde)).dados,
    olharEtapas: async (arquivo, opcoes) => (await import('./etapas-da-montagem.mjs')).olharEtapas(arquivo, opcoes),
    sobreposicaoDeCortes: async (opcoes) => (await import('./sobreposicao-de-cortes.mjs')).sobreposicaoDeCortes(opcoes),
    cortesDosEncaixes,
    vistasDeSuperficie,
    superficieDaBancada,
    caixasDasPartes: async (arquivo, rec) => caixasDasPartes((await import('./entrada-de-medida.mjs')).executarReceitaGuardada(arquivo, rec).executada.neutro),
    /* a malha que a receita executa, pelo cache por passo, que a medição já encheu */
    malhaDaReceita: async (arquivo, rec) => {
      const executada = (await (await import('./entrada-de-medida.mjs')).executarComCachePorPasso(arquivo, rec)).executada;
      return executada.neutro ?? executada;
    },
    ultimaRodadaJulgada,
    registroDaRodada,
    poseDaInstancia,
    contornoSobreposto: prancharContorno,
    prancharDesenhadas,
    montagemDaPeca: (p) => montagemDaPeca(p),
    registroDasEtapas: (m) => registroDasEtapasMedido(m),
    ...dependencias,
  };
  const blender = Object.hasOwn(dependencias, 'blender') ? dependencias.blender : doAmbiente('BLENDER');
  const caminho = resolverCaminhoReceita(peca);
  /* O CRÍTICO SÓ JULGA RECEITA QUE PASSA NAS MEDIDAS: a medição roda antes de qualquer captura, e a que reprova recusa o pacote
     (na rodada 1 do sedã, 12 a 28 minutos de captura e o crítico foram gastos numa receita que o registro depois recusou). */
  const medicao = semMedir ? null : await cronometrar('medicao', () => dep.medirReceita(peca));
  if (medicao && !medicao.passou) throw new ReceitaReprovada(peca, medicao);
  /* a impressão do texto que o pacote mostra, a mesma que a medição da rodada grava */
  const impressao = impressaoDoTexto(readFileSync(caminho, 'utf8'));
  const modulo = await importarReceita(caminho);
  const receita = receitaDoModulo(modulo);
  const critica = lerCritica(modulo?.CRITICA ?? receita?.CRITICA ?? null);
  const partes = partesDoPlano(receita);
  const semParte = (critica.diferencasAceitas ?? []).find((d) => !partes.includes(d.parte));
  if (semParte) throw new Error(`CRITICA.diferencasAceitas cita a parte '${semParte.parte}', que o PLANO não tem; esperada uma de ${partes.join(', ')}.`);
  /* o que se confere antes de gastar minutos em captura: o plano, as imagens de referência e o esboço que a receita refina */
  const plano = normalizarPlanoDeModelagem(receita.PLANO);
  const referencias = referenciasDoPlano(plano, { pastaDaReceita: dirname(caminho) });
  if (referencias.ausentes.length) {
    throw new Error(mensagemDeReferenciasAusentes(referencias.ausentes));
  }
  avisarReferenciasLocaisAusentes(referencias.locaisAusentes);
  const externas = lerReferenciasExternas(referenciasExternas, { existe: dependencias.existe ?? existsSync, orientacoes: orientacoesDasReferencias });
  const contornosDeFora = lerContornosExternos(contornosExternos, { regioes: regioesDosContornos, ...(dependencias.existe ? { existe: dependencias.existe } : {}), ...(dependencias.lerContorno ? { ler: dependencias.lerContorno } : {}) });
  /* a peça de lataria leva a luz rasante e a curvatura da lataria, que saem da bancada; o Blender só roda pedido, como conferência, e
     sem ele o pedido é recusado antes de gastar captura */
  /* o registro de etapas com o estado se mede no máximo uma vez por chamada, e só quando a superfície ou os contornos o pedem */
  const montagem = dep.montagemDaPeca(peca);
  let registroMedido;
  const registroDaMontagem = () => (registroMedido ??= Promise.resolve(montagem ? dep.registroDasEtapas(montagem) : null));
  const lataria = await superficieDaPecaMedida(peca, receita, plano, { registro: registroDaMontagem });
  if (comBlender && !blender) throw new Error(`--com-blender roda o Blender como conferência e pede MODELAR_BLENDER apontando o executável: \`${comandoDasVistasDoBlender(peca)}\`; sem a conferência, o pacote sai só com a bancada.`);
  const declarado = await dep.esbocoDeclarado(peca);
  /* as formas do esboço que a receita refina e o alvo guardado com elas, conferidos antes de gastar captura */
  let dados = null;
  let alvoDaReceita = null;
  if (declarado) {
    let bruto;
    try {
      bruto = JSON.parse(readFileSync(declarado.esboco, 'utf8'));
    } catch (erro) {
      throw new Error(`não foi possível ler as formas do esboço ${declarado.esboco}: ${erro.message}`);
    }
    dados = await dep.formasGuardadas(bruto, declarado.opcao, declarado.esboco);
    alvoDaReceita = alvoGuardado({ declarado, dados });
  }
  const avisos = [];
  /* o que o plano cita e o pacote não leva sai no relatório e no pedido, e não em silêncio (rodada 3 do carro: três pranchas SVG ficaram sem leitura) */
  const avisoDasIgnoradas = avisoDasReferenciasIgnoradas(referencias.ignoradas);
  if (avisoDasIgnoradas) avisos.push(avisoDasIgnoradas);
  const semLado = referencias.imagens.map((c) => basename(c)).filter((n) => !critica.referencias[n] && !ladoDoNome(n));
  if (semLado.length) avisos.push(`a referência ${semLado.join(', ')} não diz de que lado olha, e o pedido manda o crítico não comparar vista nenhuma com ela: declare em CRITICA.referencias da receita, como { '${semLado[0]}': 'frontal' } (${LADOS_DECLARAVEIS.join(', ')}), e gere o pacote de novo.`);
  /* os contornos medidos que o pedido cita por lado e os da pasta da peça, que o veredito confere, lidos antes da captura */
  let contornosDoPedido = contornosDasReferencias({ imagens: referencias.imagens, citadas: citadasQueNaoSaoImagem(plano, dirname(caminho)) });
  /* o de `--contorno` vem da imagem da `--referencia` com o mesmo nome, quando ela é dada */
  for (const c of contornosDeFora) {
    if (contornosDoPedido.some((x) => x.arquivo === c.arquivo)) continue;
    const deImagem = externas.find((e) => e.caminho.replace(/\.[a-z0-9]+$/i, '.contornos.json') === c.arquivo)?.caminho ?? null;
    contornosDoPedido.push({ arquivo: c.arquivo, lado: c.lado, deImagem });
  }
  const regioesDe = new Map(contornosDeFora.filter((c) => c.regioes).map((c) => [c.arquivo, c.regioes]));
  let contornosMedidos = contornosDoPedido.map((c) => (regioesDe.has(c.arquivo) ? { ...c, regioes: regioesDe.get(c.arquivo) } : c));
  for (const c of contornosDaPeca({ caminhoDaReceita: caminho, raiz: REPO })) {
    if (c.vista && !contornosMedidos.some((x) => x.arquivo === c.caminho)) contornosMedidos.push({ arquivo: c.caminho, lado: c.vista });
  }
  let sobrepor = { entradas: [], fora: [] };
  /* a peça com a etapa fixa não recebe contorno: nem desenhado, nem citado como medida do lado */
  const fixa = montagem && contornosMedidos.length ? etapaFixaDaPeca(montagem, await registroDaMontagem()) : null;
  if (fixa) {
    sobrepor.fora.push(motivoDaEtapaFixa(fixa, contornosMedidos, montagem.arquivo));
    contornosDoPedido = [];
    contornosMedidos = [];
  }
  if (contornosMedidos.length) {
    const lidos = new Map(contornosMedidos.map(({ arquivo }) => {
      try { return [arquivo, lerContornos(JSON.parse(readFileSync(arquivo, 'utf8')), basename(arquivo))]; } catch (erro) { return [arquivo, erro]; }
    }));
    const pose = montagem ? await dep.poseDaInstancia(montagem) : null;
    if (montagem && !pose) {
      sobrepor.fora.push(`a instância '${montagem.instancia}' ainda não está entre as etapas construídas da montagem, e o contorno do objeto não tem onde ser posto no referencial da peça.`);
    } else {
      sobrepor = contornosParaSobrepor({
        contornos: contornosMedidos, lidos, pose, deObjeto: Boolean(montagem), orientacao: dados?.orientacao ?? null,
        nomes: [...(montagem ? [montagem.instancia] : []), ...partes],
      });
    }
  }
  if (!plano) avisos.push('a receita não declara PLANO: o pedido sai sem objeto, partes e critérios, e sem alvo da forma prometida.');

  /* A IMPRESSÃO DAS PARTES DA RECEITA DE AGORA, nos dois pacotes: vai ao `pacote.json`, o registro do veredito a confere contra a
     receita medida e a grava na rodada, e é com ela que o pacote seguinte compara. A receita que não executa sozinha fica sem ela. */
  let impressaoDeAgora = null;
  await cronometrar('partes', async () => {
    try { impressaoDeAgora = await impressaoDasPartesDaReceita(caminho, { receita, malha: dep.malhaDaReceita }); } catch (erro) {
      avisos.push(`não tirei a impressão das partes (${erro.message.split('\n')[0]}): o pacote.json sai sem ela, e a rodada que registrar este pacote não serve de base para escolher as partes do pacote seguinte.`);
    }
  });

  /* AS PARTES QUE LEVAM VISTA ISOLADA. No pacote completo, todas. No padrão, as que diferem da impressão que a última rodada julgada
     pelo crítico gravou no registro e as que o veredito dela cita num defeito; sem rodada julgada, com a rodada que não gravou a
     impressão ou sem a impressão de agora, todas entram, e o relatório diz por quê. */
  let escolha = { comVista: partes.map((nome) => ({ nome, porque: 'completo' })), semVista: [] };
  let baseDasPartes = null;
  let semBase = null;
  if (!completo && partes.length) {
    const pastaDosRegistros = pastaDasRodadas(peca, caminho);
    const julgada = dep.ultimaRodadaJulgada(pastaDosRegistros);
    const registro = julgada === null ? null : dep.registroDaRodada(pastaDosRegistros, julgada);
    let base = null;
    if (julgada === null) semBase = 'a peça não tem rodada julgada pelo crítico';
    else if (!ehImpressaoDasPartes(registro?.impressaoDasPartes)) semBase = `o registro da rodada ${julgada}, a última julgada pelo crítico, não guarda a impressão das partes (o registro a grava desde 2026-11-26, com o veredito)`;
    else if (!impressaoDeAgora) semBase = 'a receita de agora não deu a impressão das partes';
    else { base = registro.impressaoDasPartes; baseDasPartes = julgada; }
    escolha = partesComVistaIsolada(partes, impressaoDeAgora, base, { citadas: partesCitadasNosDefeitos(registro?.veredito) });
    if (semBase) avisos.push(`todas as partes levam vista isolada: ${semBase}, e não há com que comparar a malha de cada parte.`);
  }
  const comVista = escolha.comVista.map((p) => p.nome);

  /* A PASTA DO PACOTE: a de `--saida`, ou a da próxima rodada a registrar, dentro da pasta da peça. Tudo o que o pacote grava mora nela. */
  const pastaDaPeca = pastaDaRodada(peca, pastaDasCapturas);
  const numero = saida ? null : await dep.numeroDaRodada(pastaDasRodadas(peca, caminho));
  const pasta = saida ? resolve(saida) : join(pastaDaPeca, nomeDaPastaNumerada(numero));
  mkdirSync(pastaDasCapturas, { recursive: true });
  apagarImagensAntigas(peca, pastaDasCapturas);
  /* o pacote que morava solto na pasta da peça, de antes da pasta por rodada, sai: é imagem mais velha que a receita */
  if (!saida) limparPastaDaRodada(pastaDaPeca);
  limparPastaDaRodada(pasta);
  mkdirSync(pasta, { recursive: true });
  apagarImagensAntigas(peca, pasta);

  /* O servidor e o navegador sobem uma vez para o pacote inteiro (26 capturas na perua), e a sessão e os contatos da peça são medidos
     uma vez. Com `olharBancada` trocado por um gravador, como nos testes, nada é aberto, a não ser que o teste dê `abrirCaptura`. */
  const compartilhada = dependencias.olharBancada && !dependencias.abrirCaptura ? null : await dep.abrirCaptura({ logger });
  /* QUANTAS IMAGENS O PACOTE TEM E QUANTAS JÁ SAÍRAM, para a recusa de uma captura dizer o que faltava. */
  const vistasDoArame = completo ? VISTAS_DO_ARAME : VISTAS_DO_ARAME_NO_PADRAO;
  const capturasDoReflexo = completo ? CAPTURAS_DO_REFLEXO : CAPTURAS_DO_REFLEXO.filter((c) => c.visao === 'zebra');
  const vistasDoReflexo = completo ? VISTAS_DO_REFLEXO : VISTAS_DO_REFLEXO_NO_PADRAO;
  const vistasDaSuperficie = completo ? null : VISTAS_DE_SUPERFICIE_NO_PADRAO;
  const total = VISTAS_DO_CONJUNTO.split(',').length + 1 + 1 + vistasDoArame.split(',').length + 1
    + VISTAS_DA_PARTE.split(',').length * comVista.length
    + (plano?.partes ?? []).filter((p) => comVista.includes(p.nome)).reduce((soma, p) => soma + (p.dePerto?.length ?? 0), 0)
    + (lataria.lataria ? capturasDoReflexo.length * vistasDoReflexo.split(',').length : 0)
    /* a curvatura numa captura só e duas luzes rasantes por vista, no máximo */
    + (lataria.luzRasante ? (vistasDaSuperficie?.length ?? 4) * ((lataria.lataria ? 1 : 0) + 2) : 0);
  let feitas = 0;
  /* cada captura sai na resolução do tipo dela, vai para a pasta do pacote e fica anotada, com as opções, para o `pacote.json` */
  const capturas = [];
  const capturar = async (quem, opcoes) => {
    const tipo = tipoDaCaptura(opcoes);
    const pedidas = { ...opcoes, res: RESOLUCAO_POR_TIPO[tipo] };
    const feita = await dep.olharBancada({ ...pedidas, logger, ...(prazoDeCargaMs ? { prazoDeCargaMs } : {}), ...(compartilhada ? { compartilhada } : {}) });
    exigirCaptura(feita, quem, { feitas, total });
    const resposta = levarParaAPasta(feita, pasta);
    feitas += arquivosDe(resposta).length;
    capturas.push({ tipo, opcoes: pedidas, resposta });
    return resposta;
  };

  let conjunto;
  let traseira;
  let esquerda;
  let arame;
  let raioX;
  const porParte = [];
  const dePerto = [];
  const reflexo = {};
  let geradas = null;
  const t0DasCapturas = relogio();
  try {
    /* A PEÇA SOZINHA ENCHE O QUADRO. A bancada enquadra a vista para a tela dela, que reserva os lados para os painéis: a peça fica
       com 48 % da largura do quadro no máximo, e a fuselagem do avião, comprida, saía com 48 % por 7 % na vista de lado e 44 % por
       14 % na isométrica. Com `enquadrar`, a maior dimensão da peça ocupa 92 % do quadro em cada vista (`ajustarCamera`), nas seis
       vistas, no arame e no raio X. Cada vista já tinha a escala dela, e o pedido não compara tamanho entre vistas. */
    const sozinha = { peca, enquadrar: true, res: RES_CONJUNTO };
    conjunto = await capturar('conjunto', { ...sozinha, revisar: true });
    exigirVistasDiferentes(conjunto, 'do conjunto');
    /* O modo de revisão não aceita vista escolhida, então a de trás com sombra
       sai numa captura própria. */
    traseira = await capturar('traseira', { ...sozinha, auditoria: true, projecao: 'ortografica', vistas: 'traseira' });
    /* A lateral esquerda também, porque peça que não é simétrica tem parte só de um lado: a fuselagem do avião tem a
       porta à esquerda, e o crítico da primeira rodada dela não pôde conferir o vão da porta nem as janelas desse lado. */
    esquerda = await capturar('esquerda', { ...sozinha, auditoria: true, projecao: 'ortografica', vistas: 'esquerda' });

    /* A MALHA TAMBÉM VAI AO CRÍTICO. No ombro do braço, a imagem com sombra
       mostrava uma faixa escura que parecia luz, e o arame mostrou a causa: um
       leque de lascas saindo de um vértice só. Sombra esconde topologia. */
    arame = await capturar('arame', { ...sozinha, auditoria: true, arame: true, projecao: 'ortografica', vistas: vistasDoArame });
    exigirVistasDiferentes(arame, 'do arame');
    /* E uma vista em raio X, com o que fica atrás à vista: há defeito de malha
       que só aparece do outro lado da peça. */
    raioX = await capturar('raio X', { ...sozinha, auditoria: true, arame: 'raio-x', projecao: 'ortografica', vistas: 'traseira' });

    for (const parte of comVista) {
      const resultado = await capturar(`parte '${parte}'`, {
        peca,
        selecionadas: parte,
        modo: 'isolar',
        focar: true,
        /* Modo de auditoria também aqui: estas imagens vão para o crítico junto
           com as do conjunto, e o modo de revisão, que já o liga sozinho, não
           aceita vista escolhida à mão. */
        auditoria: true,
        projecao: 'ortografica',
        vistas: VISTAS_DA_PARTE,
        res: RES_PARTE,
      });
      exigirVistasDiferentes(resultado, `da parte '${parte}'`);
      porParte.push({ parte, resultado });
      /* as vistas de perto saem na mesma página da parte (a bancada reaproveita a carga quando a projeção e a resolução repetem) */
      for (const entrada of plano?.partes.find((p) => p.nome === parte)?.dePerto ?? []) {
        const distanciaMm = entrada.distancia ?? DISTANCIA_DE_PERTO_MM;
        const feita = await capturar(`vista de perto da parte '${parte}' em [${entrada.ponto.join(', ')}]`, {
          peca, selecionadas: parte, modo: 'contexto', auditoria: true, projecao: 'ortografica', vistas: VISTA_DE_PERTO,
          res: RES_DE_PERTO, mirar: entrada.ponto, distancia: distanciaMm,
        });
        dePerto.push({ parte, ponto: entrada.ponto, oQue: entrada.oQue, distanciaMm, campoMm: campoDePertoMm(distanciaMm), arquivo: arquivosDe(feita)[0] });
      }
    }
    /* a zebra e a pintura da bancada, só na peça de lataria (a de emenda sombreada leva a luz rasante e não é chapa) */
    if (lataria.lataria) {
      for (const { chave, visao, anguloDaZebra } of capturasDoReflexo) {
        const feita = await capturar(`visão ${chave}`, { peca, auditoria: true, visao, enquadrar: true, vistas: vistasDoReflexo, res: RES_DO_REFLEXO, ...(anguloDaZebra !== null ? { anguloDaZebra } : {}) });
        reflexo[chave] = imagensDoReflexo(feita, peca);
      }
    }
    /* o contorno medido sobre o modelo, na mesma abertura do servidor; a falha dele sai do pedido com o motivo, e não derruba o pacote */
    if (sobrepor.entradas.length) {
      try {
        const feita = await dep.contornoSobreposto(
          { peca, contornos: sobrepor.entradas, arquivo: join(pasta, ARQUIVO_DO_CONTORNO_SOBREPOSTO) },
          { olhar: (opcoes) => dep.olharBancada({ ...opcoes, logger, ...(prazoDeCargaMs ? { prazoDeCargaMs } : {}), ...(compartilhada ? { compartilhada } : {}) }), logger: logger ?? (() => {}) },
        );
        sobrepor.feita = feita;
      } catch (erro) {
        sobrepor.fora.push(`a prancha do contorno sobreposto falhou: ${erro.message.split('\n')[0]}`);
      }
    }
    /* a luz rasante e a curvatura da lataria, da bancada, na mesma abertura do navegador */
    if (lataria.luzRasante) geradas = await dep.superficieDaBancada(peca, { pasta, lataria, capturar, ...(vistasDaSuperficie ? { vistas: vistasDaSuperficie } : {}) });
  } finally {
    await compartilhada?.fechar();
    tempos.capturas = (relogio() - t0DasCapturas) / 1000;
  }

  /* A prancha desenhada em mm que o plano cita: o modelo e o desenho na mesma escala, na vista que olha do mesmo lado. */
  let pranchaDesenhada = null;
  if (referencias.pranchas.length) {
    const r = await pranchaDoPlano({ pranchas: referencias.pranchas, peca, pasta, critica, orientacao: dados?.orientacao ?? null, prancharDesenhadas: dep.prancharDesenhadas, prazoDeCargaMs });
    pranchaDesenhada = r.feita ?? { linhas: [], imagens: [], fora: r.fora };
    for (const f of r.fora) avisos.push(`prancha desenhada: ${f}`);
    if (!r.feita) avisos.push(`o plano cita ${referencias.pranchas.map((c) => basename(c)).join(', ')} e a prancha desenhada não entrou no pacote: o crítico não tem o desenho para comparar a silhueta.`);
  }

  /* O alvo é a composta guardada com as formas do esboço que a receita refina. */
  const alvo = alvoDaReceita ? copiarAlvo(alvoDaReceita, pasta) : null;

  /* As vistas montadas, com o quadro na peça. Peça que ainda não está entre as etapas construídas não tem conjunto a mostrar, e isso
     vai no relatório, e não como falha: a etapa é fixada na ordem, e uma peça fora dela é trabalho adiantado. */
  let montada = null;
  /* quanto da peça em foco as outras tapam em cada vista montada, medido uma vez: no pacote padrão escolhe as vistas antes da captura,
     e nos dois tira do pedido a vista em que a peça não aparece */
  let visibilidade = null;
  let visibilidadeMedida = false;
  const medirVisibilidade = async () => {
    if (visibilidadeMedida) return visibilidade;
    visibilidadeMedida = true;
    try {
      visibilidade = await cronometrar('visibilidade', () => (dep.visibilidadeDoFoco ?? medidasDoFocoNasVistas)({ montagem, vistas: VISTAS_MONTADAS }));
    } catch (erro) {
      avisos.push(`não medi quanto da peça em foco as outras tapam nas vistas montadas${completo ? ', e todas entraram no pedido' : `, e as vistas montadas do pacote padrão são as ${MONTADAS_DO_PADRAO} primeiras`}: ${erro.message}`);
    }
    return visibilidade;
  };
  let vistasMontadas = VISTAS_MONTADAS;
  if (montagem && !completo) vistasMontadas = montadasDoPadrao(await medirVisibilidade());
  if (montagem && !vistasMontadas.length) avisos.push(`sem vista montada: as outras peças tapam '${montagem.instancia}' em todas as vistas (menos de ${pct(VISIVEL_MINIMO_DA_PECA_EM_FOCO)} da silhueta dela visível).`);
  if (montagem && vistasMontadas.length) {
    try {
      const feita = await cronometrar('montado', () => dep.olharEtapas(montagem.arquivo, { vistas: vistasMontadas, foco: montagem.instancia, saida: pasta, timeoutMs: PRAZO_DA_CAPTURA_MONTADA_MS, ...QUADRO_MONTADO }));
      montada = { ...feita, instancia: montagem.instancia, montagem: montagem.arquivo };
    } catch (erro) {
      if (erro?.codigo !== 'foco-fora-das-etapas') throw erro;
      avisos.push(`sem vista montada: ${erro.message}`);
    }
  }

  /* Os cortes nos encaixes com as vizinhas, quando a peça é instância de uma montagem. */
  let encaixes = [];
  let cortesDeFora = [];
  let limiarDosCortes = null;
  if (montagem) {
    const feitos = await cronometrar('cortes', () => dep.cortesDosEncaixes({ montagem, pasta, cortesDeclarados: critica.cortes, ...(completo ? {} : { padrao: true }) }));
    encaixes = feitos?.cortes ?? [];
    cortesDeFora = feitos?.fora ?? [];
    limiarDosCortes = feitos?.limiarMm ?? null;
    if (feitos?.aviso) avisos.push(feitos.aviso);
  }

  const sobreposicao = declarado ? await dep.sobreposicaoDeCortes({ peca, saida: pasta }) : null;
  /* a imagem de luz rasante quase toda escura não chega ao crítico, mas não derruba o pacote: a da bancada já tem a luz que ela escolheu
     pela vista e sai do pedido com a frase que diz por quê; só sem nenhuma imagem de luz rasante o pacote é recusado */
  let superficie = geradas;
  if (geradas) {
    let decidida;
    try {
      decidida = await luzRasanteDoPacote(peca, geradas, { tentar: null, elevacoes: [] });
    } catch (erro) {
      /* no pacote padrão a luz rasante sai de uma vista só; a recusa diz o comando que tenta as quatro */
      if (completo) throw erro;
      throw new Error(`${erro.message} O pacote padrão recebeu a luz rasante só da vista ${VISTAS_DE_SUPERFICIE_NO_PADRAO.join(', ')}; esperado ao menos uma imagem em que a luz alcance a peça. `
        + `O pacote completo tenta as quatro vistas de superfície: \`${comandoDoCompleto(peca)}\`.`, { cause: erro });
    }
    superficie = decidida.superficie;
    for (const { texto } of superficie.semLuz ?? []) avisos.push(texto);
  }
  /* A CONFERÊNCIA DO BLENDER (`--com-blender`): as duas vistas do Blender, como eram antes da fatia 6, em `conferencia-do-blender/`, para
     quem conduz pôr ao lado das da bancada; não vão ao pedido, e a luz que não alcança a peça é refeita mais alta como antes. */
  let conferenciaDoBlender = null;
  if (comBlender && lataria.luzRasante) {
    const pastaDoBlender = join(pasta, PASTA_DA_CONFERENCIA_DO_BLENDER);
    const feitas = await dep.vistasDeSuperficie(peca, { pasta: pastaDoBlender, blender, lataria });
    const tentar = dep.luzMaisAlta ?? ((opcoes) => luzMaisAltaDaVista({ ...opcoes, obj: feitas.obj, pasta: pastaDoBlender, blender }));
    try {
      conferenciaDoBlender = (await luzRasanteDoPacote(peca, feitas, { tentar })).superficie;
    } catch (erro) {
      conferenciaDoBlender = feitas;
      avisos.push(`a conferência do Blender saiu com a luz rasante quase toda escura: ${erro.message}`);
    }
  }

  /* a vista montada em que as outras peças tapam a peça em foco não entra: o crítico julgaria a caçamba onde devia ver o pé */
  let montadaNoPedido = null;
  if (montada) {
    const imagens = montada.arquivos.map((arquivo, i) => ({ arquivo, vista: montada.enquadramentos[i].vista }));
    const medidasDoFoco = await medirVisibilidade();
    const { entram, fora } = vistasMontadasVisiveis(imagens, medidasDoFoco && Object.fromEntries(Object.entries(medidasDoFoco).map(([v, m]) => [v, fracaoDaMedida(m)])));
    for (const f of fora) avisos.push(`a vista montada ${f.vista} ficou fora do pedido: a peça em foco aparece em ${pct(f.visivel)} dela, tapada pelas outras.`);
    montadaNoPedido = { instancia: montada.instancia, imagens: entram, ...(fora.length ? { fora } : {}) };
  }

  /* a caixa de cada parte vem da malha que a receita executa, e a falta dela só tira a linha do pedido */
  let caixas = new Map();
  if (partes.length) {
    try { caixas = await dep.caixasDasPartes(caminho, receita); } catch (erro) { avisos.push(`sem a caixa das partes no pedido: ${erro.message}`); }
  }
  const medicaoDoPacote = medicao ? { passou: true, sha256: medicao.sha256 } : { passou: false, motivo: MOTIVO_SEM_MEDIR };
  const orientacao = dados?.orientacao ?? null;
  const perguntas = await (dep.perguntasDaPeca ?? perguntasDaPecaArquivo)(peca);
  /* O QUE O PACOTE PADRÃO TRAZ E O QUE DEIXA DE FORA, para o pedido: dito pelas imagens, sem a história da peça. */
  const temReflexoNoPacote = Object.values(reflexo).some((r) => r.imagens.length);
  const pacote = completo ? null : descricaoDoPacotePadrao({
    escolha,
    montadas: montadaNoPedido ? { entram: montadaNoPedido.imagens.map((i) => i.vista), fora: VISTAS_MONTADAS.filter((v) => !vistasMontadas.includes(v)) } : null,
    cortes: montagem ? { entram: encaixes.map((e) => ({ vizinha: e.vizinha, declarado: e.declarado })), fora: cortesDeFora.map((c) => c.vizinha), limiarMm: limiarDosCortes } : null,
    superficie: superficie ? { lataria: Boolean(lataria.lataria), reflexo: temReflexoNoPacote } : null,
  });
  const dadosDoPedido = {
    peca,
    plano,
    orientacao,
    alvo: alvo ? { imagem: alvo.imagem, unidade: alvo.unidade } : null,
    aceitas: critica.diferencasAceitas ?? [],
    afastamentos: [...afastamentosDeclarados(declarado), ...novasDeclaradas(receita)].sort((a, b) => a.parte.localeCompare(b.parte)),
    referencias: [
      ...referencias.imagens.map((c) => ({ caminho: c, ...(critica.referencias[basename(c)] ? { lado: critica.referencias[basename(c)] } : {}) })),
      ...externas.filter((e) => !referencias.imagens.includes(e.caminho)),
    ],
    naoConstruidas: referencias.naoConstruidas ?? [],
    pranchaDesenhada: pranchaDesenhada?.imagens.length ? pranchaDesenhada : null,
    referenciasFora: referenciasSemLeitura(referencias.ignoradas),
    contornos: contornosDoPedido,
    contornoSobreposto: sobrepor.feita || sobrepor.fora.length
      ? { arquivo: sobrepor.feita?.arquivo ?? null, linhas: sobrepor.feita?.medidas.linhas ?? [], fora: sobrepor.fora }
      : null,
    encaixes,
    modelo: [conjunto, traseira, esquerda].flatMap((r) => arquivosDe(r).map((arquivo) => ({ arquivo, vista: vistaDoArquivo(arquivo, peca) ?? 'vista' }))),
    arame: [
      ...arquivosDe(arame).map((arquivo) => ({ arquivo, vista: vistaDoArquivo(arquivo, peca) ?? 'vista', tipo: 'arame' })),
      ...arquivosDe(raioX).map((arquivo) => ({ arquivo, vista: vistaDoArquivo(arquivo, peca) ?? 'vista', tipo: 'raio X' })),
    ],
    montado: montadaNoPedido,
    sobreposicao: sobreposicao ? { arquivos: sobreposicao.arquivos, notas: sobreposicao.notas } : null,
    partes: porParte.map(({ parte, resultado }) => ({ nome: parte, ...(caixas.get(parte) ? { caixaMm: caixas.get(parte) } : {}), ...(dePerto.some((d) => d.parte === parte) ? { dePerto: dePerto.filter((d) => d.parte === parte) } : {}), imagens: arquivosDe(resultado).map((arquivo) => ({ arquivo, vista: vistaDoArquivo(arquivo, peca) ?? 'vista' })) })),
    perguntas: [...(perguntas.todas ?? []), ...(declarado ? [lerPergunta(PERGUNTA_DO_ALVO, 'a pergunta do alvo')] : [])],
    superficie,
    reflexo: lataria.lataria ? reflexo : null,
    medicao: medicaoDoPacote,
    ...(pacote ? { pacote } : {}),
  };
  const { pedido: arquivoDoPedido, pedidosFechados } = gravarPedidos(pasta, dadosDoPedido);
  const manifesto = gravarManifesto(pasta, { peca, receita: impressao, lataria, superficie, conferenciaDoBlender });
  /* a rodada, a resolução de cada tipo e, de cada imagem da pasta, a resolução medida e a câmera: é o que o antes e depois confere */
  const imagens = imagensDoPacote({ pasta, peca, capturas, superficie, montada, conferenciaDoBlender });
  {
    const dado = JSON.parse(readFileSync(manifesto, 'utf8'));
    /* o tipo do pacote e as partes com e sem vista isolada, com a rodada com que a malha delas foi comparada; e a impressão das partes
       da receita que o pacote mostra, que o registro do veredito confere e grava */
    const doPacote = { tipo: completo ? PACOTE_COMPLETO : PACOTE_PADRAO, ...(completo ? {} : { partes: { comVista: escolha.comVista, semVista: escolha.semVista, comparadasComARodada: baseDasPartes } }) };
    writeFileSync(manifesto, `${JSON.stringify({ ...dado, rodada: numero, pacote: doPacote, impressaoDasPartes: impressaoDeAgora, resolucoes: RESOLUCAO_POR_TIPO, imagens }, null, 2)}\n`, 'utf8');
  }
  for (const i of imagens) {
    if (i.pedida && i.resolucao && emTexto(i.resolucao) !== i.pedida) avisos.push(`a imagem ${i.arquivo} saiu em ${emTexto(i.resolucao)}, e a resolução do tipo '${i.tipo}' é ${i.pedida}: ela não se compara ponto a ponto com a de outra rodada.`);
  }
  /* ficam este pacote e o da rodada anterior; os mais antigos da peça saem, e só depois de este estar inteiro */
  let pacoteAnterior = null;
  if (numero !== null) {
    const guardados = apagarPacotesAntigos(pastaDaPeca, numero);
    pacoteAnterior = guardados.anterior;
    if (guardados.adiante.length) avisos.push(`a pasta da peça tem pacote de rodada de número maior que a ${numero}, a próxima a registrar (${guardados.adiante.map((p) => basename(p.pasta)).join(', ')}): não foi apagado, e o antes e depois o toma como o atual; apague-o se for resto de registro desfeito.`);
  }
  const temReflexo = Object.keys(reflexo).length > 0;
  if (sobrepor.feita) {
    const dado = JSON.parse(readFileSync(manifesto, 'utf8'));
    writeFileSync(manifesto, `${JSON.stringify({ ...dado, contornoSobreposto: { imagem: sobrepor.feita.arquivo, medidas: sobrepor.feita.json, contornos: sobrepor.entradas.map((e) => e.arquivo) } }, null, 2)}\n`, 'utf8');
  }
  if (pranchaDesenhada?.imagens.length) {
    const dado = JSON.parse(readFileSync(manifesto, 'utf8'));
    writeFileSync(manifesto, `${JSON.stringify({ ...dado, pranchaDesenhada: { imagens: pranchaDesenhada.imagens, linhas: pranchaDesenhada.linhas } }, null, 2)}\n`, 'utf8');
  }
  if (dePerto.length || temReflexo) {
    /* aditivo: sem `dePerto` e sem reflexo o pacote.json sai como sempre saiu */
    const dado = JSON.parse(readFileSync(manifesto, 'utf8'));
    const reflexoNoManifesto = temReflexo
      ? Object.fromEntries(Object.entries(reflexo).map(([visao, r]) => [visao, { imagens: r.imagens.map((i) => i.arquivo), fora: r.fora.map((f) => f.vista) }]))
      : null;
    writeFileSync(manifesto, `${JSON.stringify({ ...dado, ...(dePerto.length ? { dePerto } : {}), ...(reflexoNoManifesto ? { reflexo: reflexoNoManifesto } : {}) }, null, 2)}\n`, 'utf8');
  }

  tempos.total = (relogio() - inicio) / 1000;
  return {
    tipo: completo ? PACOTE_COMPLETO : PACOTE_PADRAO, partesComVista: escolha.comVista, partesSemVista: escolha.semVista, baseDasPartes, semBase, impressaoDasPartes: impressaoDeAgora, tempos,
    imagensNoPedido: imagensCitadas(readFileSync(arquivoDoPedido, 'utf8')).length,
    peca, partes, conjunto, traseira, esquerda, arame, raioX, porParte, dePerto, contornoSobreposto: sobrepor.feita ?? null, pranchaDesenhada: pranchaDesenhada?.imagens.length ? pranchaDesenhada : null, reflexo: temReflexo ? reflexo : null, pasta, rodada: numero, pacoteAnterior: pacoteAnterior?.pasta ?? null, imagens, pedido: arquivoDoPedido, pedidosFechados, manifesto, alvo, montada, sobreposicao, superficie, conferenciaDoBlender, lataria, referencias, encaixes, avisos, medicao: medicaoDoPacote,
  };
}

/**
 * As imagens de uma visão de reflexo que vão ao pedido: `{ imagens: [{ arquivo, vista }], fora: [{ vista, arquivo, largura, altura }] }`.
 * Sai a vista em que a peça enquadrada ocupa menos de `minimo` da largura ou da altura do quadro (a chapa vista de quina), medido pela
 * bancada (`resultado.vistas[i].enquadramento`, na ordem dos arquivos); a captura sem a medida entra inteira. Se todas caem, fica a de
 * maior área, para o pedido nunca ficar sem a visão.
 */
export function imagensDoReflexo(resposta, peca, minimo = MINIMO_DO_REFLEXO) {
  const arquivos = arquivosDe(resposta);
  const medidas = Array.isArray(resposta?.resultado?.vistas) ? resposta.resultado.vistas : [];
  const todas = arquivos.map((arquivo, i) => {
    const e = medidas[i]?.enquadramento;
    return { arquivo, vista: vistaDoArquivo(arquivo, peca) ?? medidas[i]?.nome ?? 'vista', largura: e?.largura ?? null, altura: e?.altura ?? null, area: e?.area ?? null };
  });
  const cabe = (i) => i.largura === null || i.altura === null || Math.min(i.largura, i.altura) >= minimo;
  let entram = todas.filter(cabe);
  if (!entram.length && todas.length) entram = [todas.reduce((a, b) => ((b.area ?? 0) > (a.area ?? 0) ? b : a))];
  const fora = todas.filter((i) => !entram.includes(i)).map(({ vista, arquivo, largura, altura }) => ({ vista, arquivo, largura, altura }));
  return { imagens: entram.map(({ arquivo, vista }) => ({ arquivo, vista })), fora };
}

/* ---------- a referência externa, trazida por quem conduz ---------- */

/** As vistas que `--referencia=<caminho>@<vista>` aceita: as que o pedido já nomeia. */
export const VISTAS_DA_REFERENCIA_EXTERNA = Object.freeze(['frontal', 'direita', 'esquerda', 'traseira', 'superior', 'inferior', 'isometrica']);

/**
 * Lê as `--referencia=<caminho absoluto da imagem>[@<vista>]` da linha de comando: `[{ caminho, lado?, externa: true }]`. A imagem é de
 * fora do repositório (foto de terceiro não entra nele), por isso o caminho vem de quem conduz e não é gravado em arquivo versionado.
 * Recusa o caminho que não é absoluto, que não existe, que não é imagem, e a vista que o pedido não nomeia.
 */
export const LIMITE_DA_ORIENTACAO = 400;

/** Valida o texto de `--orientacao-da-referencia=<texto>`: não vazio, em uma linha e com no máximo `LIMITE_DA_ORIENTACAO` caracteres. */
export function lerOrientacaoDaReferencia(texto, quem = '--orientacao-da-referencia') {
  const t = String(texto).trim();
  if (!t) throw new Error(`${quem}: veio vazia; escreva em palavras como a imagem está girada, por exemplo "foto em diagonal, a ponta para cima e à direita, o dorso para a esquerda".`);
  if (/[\r\n]/.test(t)) throw new Error(`${quem}: a orientação deve caber em uma linha.`);
  if (t.length > LIMITE_DA_ORIENTACAO) throw new Error(`${quem}: ${t.length} caracteres, e o limite é ${LIMITE_DA_ORIENTACAO}; resuma a orientação em palavras.`);
  return t;
}

export function lerReferenciasExternas(valores, { existe = existsSync, orientacoes = [] } = {}) {
  const vistos = new Set();
  return valores.map((bruto, i) => {
    const texto = String(bruto);
    const arroba = texto.lastIndexOf('@');
    const temVista = arroba > 0 && !texto.slice(arroba).includes('/');
    const caminho = temVista ? texto.slice(0, arroba) : texto;
    const lado = temVista ? texto.slice(arroba + 1) : null;
    if (!caminho || !isAbsolute(caminho)) throw new Error(`--referencia=${texto}: o caminho deve ser absoluto, da imagem de fora do repositório.`);
    if (lado !== null && !VISTAS_DA_REFERENCIA_EXTERNA.includes(lado)) {
      throw new Error(`--referencia=${texto}: a vista '${lado}' não é uma das que o pedido nomeia (${VISTAS_DA_REFERENCIA_EXTERNA.join(', ')}).`);
    }
    if (!existe(caminho)) throw new Error(`--referencia=${texto}: a imagem ${caminho} não existe.`);
    if (!/\.(png|jpe?g|webp|gif)$/i.test(caminho)) throw new Error(`--referencia=${texto}: ${caminho} não é imagem (aceito png, jpg, jpeg, webp, gif).`);
    if (vistos.has(caminho)) throw new Error(`--referencia: ${caminho} veio mais de uma vez.`);
    vistos.add(caminho);
    const dita = orientacoes[i] === undefined || orientacoes[i] === null ? null : lerOrientacaoDaReferencia(orientacoes[i], `--orientacao-da-referencia da imagem ${caminho}`);
    return { caminho, ...(lado ? { lado } : {}), ...(dita ? { orientacaoDita: dita } : {}), externa: true };
  });
}

/* ---------- a luz rasante que não alcança a peça ---------- */

/** As elevações, em graus sobre o plano da imagem, que a vista escura tenta depois da padrão de 10; 45 é o máximo que o `luz-rasante.py` aceita. */
export const ELEVACOES_DA_LUZ_RASANTE = Object.freeze([20, 30, 45]);
export const ELEVACAO_PADRAO_DA_LUZ = 10;

const pct = (f) => `${(100 * f).toFixed(1).replace('.', ',')} %`;

/** Separa as imagens de luz rasante em `{ aceitas, escuras }` pelo limiar: a sem fração medida conta como escura. */
export function decidirLuzRasante(rasante, limiar = LIMIAR_DA_LUZ_RASANTE) {
  const escuras = imagensEscuras(rasante, limiar);
  return { aceitas: rasante.filter((i) => !escuras.includes(i)), escuras };
}

/** A primeira das `candidatas` (`[{ elevacao, iluminada }]`, na ordem em que a luz sobe) com a peça iluminada no limiar, ou null. */
export function primeiraQuePassa(candidatas, limiar = LIMIAR_DA_LUZ_RASANTE) {
  return candidatas.find((c) => typeof c.iluminada === 'number' && c.iluminada >= limiar) ?? null;
}

/**
 * Decide a luz rasante do pacote. Cada imagem abaixo do limiar é tentada de novo, na mesma vista e no mesmo azimute, com a luz em cada
 * elevação de `ELEVACOES_DA_LUZ_RASANTE`, e fica a primeira que passa, com a elevação dita (`elevacao`). A que nenhuma elevação salva sai
 * do pacote, e `semLuz` diz qual vista ficou sem ela e por quê. Com nenhuma imagem de luz rasante restante, recusa como antes
 * (`exigirLuzNaSuperficie`). `tentar({ vista, azimutes, graus })` devolve `[{ azimute, arquivo, iluminada }]`; é injetável no teste.
 * Devolve `{ superficie, semLuz }`, a superfície sem as imagens que caíram.
 */
export async function luzRasanteDoPacote(peca, superficie, { tentar, limiar = LIMIAR_DA_LUZ_RASANTE, elevacoes = ELEVACOES_DA_LUZ_RASANTE } = {}) {
  const { escuras } = decidirLuzRasante(superficie.rasante, limiar);
  if (!escuras.length) return { superficie, semLuz: [] };
  const trocas = new Map();
  const melhor = new Map();
  for (const vista of new Set(escuras.map((i) => i.vista))) {
    let faltam = escuras.filter((i) => i.vista === vista);
    for (const graus of elevacoes) {
      if (!faltam.length) break;
      const feitas = await tentar({ vista, azimutes: faltam.map((i) => i.azimute), graus });
      for (const original of faltam) {
        const nova = feitas.find((f) => f.azimute === original.azimute);
        if (!nova) continue;
        if (typeof nova.iluminada === 'number') melhor.set(original, Math.max(melhor.get(original) ?? 0, nova.iluminada));
        const passou = primeiraQuePassa([{ elevacao: graus, iluminada: nova.iluminada }], limiar);
        if (passou) trocas.set(original, { ...original, arquivo: nova.arquivo, iluminada: nova.iluminada, elevacao: graus });
      }
      faltam = faltam.filter((i) => !trocas.has(i));
    }
  }
  const semLuz = escuras.filter((i) => !trocas.has(i)).map((i) => {
    const elevacao = i.elevacao ?? ELEVACAO_PADRAO_DA_LUZ;
    const antes = typeof i.iluminada === 'number' ? `${pct(i.iluminada)} da peça iluminada a ${elevacao} graus de elevação` : `sem fração iluminada medida a ${elevacao} graus de elevação`;
    /* a luz da bancada já é a que ela escolheu pela vista, e não se refaz mais alta */
    const depois = !elevacoes.length ? null : melhor.has(i) ? `${pct(melhor.get(i))} no melhor de ${elevacoes.join(', ')} graus` : `sem medida em ${elevacoes.join(', ')} graus`;
    return {
      vista: i.vista,
      azimute: i.azimute,
      texto: `a vista ${i.vista} ficou sem a luz rasante a ${String(i.azimute).replace('.', ',')} graus de azimute: a luz não alcança a peça por esse lado (${antes}${depois ? `; ${depois}` : ''}, abaixo do limiar de ${pct(limiar)}), o que é próprio de uma forma côncava ou aberta para a câmera, e a imagem saiu do pedido.`,
    };
  });
  const rasante = superficie.rasante.filter((i) => !semLuz.some((s) => s.vista === i.vista && s.azimute === i.azimute)).map((i) => trocas.get(i) ?? i);
  if (!rasante.length) exigirLuzNaSuperficie(peca, superficie, limiar);
  return { superficie: { ...superficie, rasante, ...(semLuz.length ? { semLuz } : {}) }, semLuz };
}

/** Roda de novo o `luz-rasante.py` numa vista, nos azimutes dados e a `graus` de elevação, sobre a malha já exportada de `obj`. */
export function luzMaisAltaDaVista({ obj, pasta, blender, vista, azimutes, graus, executar = spawnSync }) {
  const prefixo = join(resolve(pasta), PASTA_DA_SUPERFICIE, `peca-el${graus}-`);
  const r = executar(blender, ['-b', '--factory-startup', '--python', join(REPO, 'tools/blender/luz-rasante.py'), '--',
    '--malha', obj, '--saida', prefixo, '--vista', vista, '--rasante-graus', String(graus), '--azimutes', azimutes.join(',')], { encoding: 'utf8', maxBuffer: 256 << 20 });
  if (r.error || r.status !== 0) {
    throw new Error(`o Blender (${blender}) não refez a luz rasante da vista ${vista} a ${graus} graus: ${r.error?.message ?? `${r.stdout ?? ''}\n${r.stderr ?? ''}`.trim().split('\n').slice(-8).join('\n')}`);
  }
  return JSON.parse(readFileSync(`${prefixo}rasante.json`, 'utf8')).imagens
    .map((i) => ({ azimute: i.azimute, arquivo: i.arquivos.malha, iluminada: i.iluminacao?.fracao ?? null }));
}

/* Captura que não produziu arquivo recusa alto. A bancada devolve `ok:false` e
   uma mensagem, e engolir isso entregaria ao crítico um pacote com menos
   imagens do que ele acha que recebeu, o que é pior do que não entregar. A
   checagem de câmera do modo de revisão é exceção declarada: ela reprova
   enquadramento e ainda assim grava a imagem, e o enquadramento é assunto de
   quem conduz, não motivo para não haver pacote. */
function exigirCaptura(resposta, quem, pacote = null) {
  const arquivos = resposta?.resultado?.arquivos;
  if (Array.isArray(arquivos) && arquivos.length) return;
  const motivo = resposta?.erro?.mensagem ?? resposta?.stderr?.trim() ?? 'a bancada não disse por quê';
  /* o pacote diz quantas imagens já tinham saído, para quem lê saber se perdeu um minuto ou quase tudo */
  const andamento = pacote ? ` Do pacote, ${pacote.feitas} de ${pacote.total} imagens já tinham saído e faltavam ${pacote.total - pacote.feitas}.` : '';
  throw new Error(`a captura do ${quem} não produziu imagem: ${andamento ? motivo.replace(/[.\s]*$/, '.') : motivo}${andamento}`);
}

/* Duas vistas de uma captura com o mesmo conteúdo, byte a byte, são a mesma
   câmera gravada com dois nomes. Em 2026-10-15 a vista de lado isolada do capô
   e dos escapes do avião saiu igual à isométrica, porque o segundo foco da
   bancada voltava à isométrica, e só o crítico percebeu. */
export function vistasRepetidas(arquivos, ler = readFileSync) {
  const vistos = new Map();
  const repetidas = [];
  for (const arquivo of arquivos) {
    const hash = createHash('sha256').update(ler(arquivo)).digest('hex');
    if (vistos.has(hash)) repetidas.push([vistos.get(hash), arquivo]);
    else vistos.set(hash, arquivo);
  }
  return repetidas;
}

function exigirVistasDiferentes(resposta, quem) {
  const repetidas = vistasRepetidas(arquivosDe(resposta));
  if (!repetidas.length) return;
  const pares = repetidas.map(([a, b]) => `${a} = ${b}`).join('; ');
  throw new Error(`a captura ${quem} gravou a mesma imagem em vistas diferentes: ${pares}`);
}

/* Os caminhos saem de `resultado.arquivos`, que a bancada devolve estruturado,
   e não de garimpar o texto do relato: quem consome esta saída é quem monta o
   despacho do crítico, e caminho lido de prosa quebra quando a prosa muda. */
function arquivosDe(resposta) {
  const arquivos = resposta?.resultado?.arquivos;
  return Array.isArray(arquivos) ? arquivos : [];
}

const porcento = (fracao) => `${Math.round(fracao * 100)}%`;

export function imprimir(resultado) {
  const linhas = [`vistas:critica — ${resultado.peca}`, '',
    resultado.medicao?.passou ? `MEDIÇÃO DA RECEITA: passou (${resultado.medicao.sha256})` : `MEDIÇÃO DA RECEITA: NÃO FEITA (${resultado.medicao?.motivo ?? MOTIVO_SEM_MEDIR})`,
    '', 'CONJUNTO (proporção e silhueta):'];
  for (const arquivo of arquivosDe(resultado.conjunto)) linhas.push(`  ${arquivo}`);
  for (const arquivo of arquivosDe(resultado.traseira)) linhas.push(`  ${arquivo}`);
  for (const arquivo of arquivosDe(resultado.esquerda)) linhas.push(`  ${arquivo}`);
  linhas.push('', 'ARAME (a malha, que a sombra esconde):');
  for (const arquivo of arquivosDe(resultado.arame)) linhas.push(`  ${arquivo}`);
  for (const arquivo of arquivosDe(resultado.raioX)) linhas.push(`  ${arquivo} (raio X)`);
  linhas.push('', 'POR PARTE (a forma e a técnica que o plano prometeu):');
  if (!resultado.partes.length) {
    linhas.push('  a receita não declara partes no PLANO; nenhuma vista isolada foi feita.');
  }
  /* no pacote padrão, quais partes levam vista isolada e por quê, com a rodada com que a malha foi comparada */
  if (resultado.tipo === PACOTE_PADRAO && resultado.partes.length) {
    const sem = resultado.partesSemVista ?? [];
    const com = resultado.partesComVista ?? [];
    if (resultado.baseDasPartes == null) linhas.push(`  todas as ${com.length} partes levam vista isolada: ${resultado.semBase ?? 'não há rodada julgada com que comparar'}.`);
    else {
      linhas.push(`  comparadas com a impressão das partes gravada na rodada ${resultado.baseDasPartes}, a última julgada pelo crítico: ${com.length} de ${resultado.partes.length} partes levam vista isolada.`);
      if (com.length) linhas.push(`  com vista isolada: ${com.map((p) => `${p.nome} (${PORQUE_DA_PARTE[p.porque] ?? p.porque})`).join(', ')}`);
      if (sem.length) linhas.push(`  sem vista isolada, com a malha e a promessa iguais às da rodada ${resultado.baseDasPartes} e sem defeito apontado nela: ${sem.join(', ')}`);
    }
  }
  /* O caminho de cada vista isolada repete a pasta, a peça e o sufixo; numa peça de 64 partes eram 150 linhas de caminho
     quase iguais (achado de 2026-11-05). Quando todos seguem o mesmo molde, o molde sai uma vez e a parte lista só as vistas
     dela, e o caminho de cada uma se reconstrói por ele; o pedido do crítico continua com os caminhos inteiros. */
  const molde = /^(.*-)([a-z]+)(-sel-)(.+)(-isolar-orto-focado\.png)$/;
  const porParte = resultado.porParte.map(({ parte, resultado: r }) => ({ parte, arquivos: arquivosDe(r) }));
  const casados = porParte.flatMap(({ parte, arquivos }) => arquivos.map((a) => ({ parte, m: molde.exec(a) })));
  const prefixos = new Set(casados.map(({ m }) => m?.[1]));
  const cabe = casados.length && casados.every(({ parte, m }) => m && m[4] === parte) && prefixos.size === 1;
  if (cabe) {
    linhas.push(`  cada vista em ${[...prefixos][0]}<vista>-sel-<parte>-isolar-orto-focado.png`);
    for (const { parte, arquivos } of porParte) linhas.push(`  ${parte}: ${arquivos.map((a) => molde.exec(a)[2]).join(', ')}`);
  } else {
    for (const { parte, arquivos } of porParte) {
      linhas.push(`  ${parte}:`);
      for (const arquivo of arquivos) linhas.push(`    ${arquivo}`);
    }
  }
  if (resultado.dePerto?.length) {
    linhas.push('', 'DE PERTO (a câmera mirando a feição pequena que o plano promete):');
    for (const d of resultado.dePerto) linhas.push(`  ${d.parte}, ${d.oQue}: [${d.ponto.join('; ')}] mm, ${d.campoMm} mm de largura: ${d.arquivo}`);
  }
  if (resultado.alvo) {
    const { alvo } = resultado;
    linhas.push('', `ALVO (a composta ${alvo.unidade ? `da unidade ${alvo.unidade}` : 'do esboço inteiro'}, guardada com as formas do esboço):`, `  ${alvo.imagem}`);
    const unidades = Object.entries(alvo.escolha.contagem);
    if (unidades.length > 1) linhas.push(`  as formas ligadas estão em ${unidades.length} unidades (${unidades.map(([u, n]) => `${u}: ${n}`).join(', ')}); o alvo é a que tem mais`);
    if (alvo.escolha.semUnidade.length && unidades.length) linhas.push(`  sem unidade declarada no esboço, fora do alvo: ${alvo.escolha.semUnidade.join(', ')}`);
  }
  if (resultado.montada) {
    const { montada } = resultado;
    linhas.push('', `MONTADO (as etapas já construídas, com o quadro na caixa de '${montada.instancia}' e as outras peças em volta):`);
    montada.arquivos.forEach((arquivo, i) => {
      const e = montada.enquadramentos[i];
      linhas.push(`  ${arquivo} (a peça ocupa ${porcento(e.largura)} da largura e ${porcento(e.altura)} da altura do quadro${e.cortado ? ', CORTADA pelo quadro' : ''})`);
    });
  }
  if (resultado.sobreposicao) {
    linhas.push('', 'SOBREPOSIÇÃO DOS CORTES (o esboço em vermelho grosso, o modelo em azul fino):');
    for (const arquivo of resultado.sobreposicao.arquivos) linhas.push(`  ${arquivo}`);
    for (const p of resultado.sobreposicao.paineis) {
      linhas.push(`  ${p.eixo} = ${String(p.valor).replace('.', ',')} mm: ${p.desvioMaximoMm === null ? 'sem corte em um dos lados' : `desvio máximo entre as linhas ${p.desvioMaximoMm.toFixed(1).replace('.', ',')} mm`}`);
    }
    for (const nota of resultado.sobreposicao.notas) linhas.push(`  nota: ${nota}`);
  }
  if (resultado.encaixes?.length) {
    linhas.push('', 'ENCAIXES EM CORTE (a peça em laranja, a vizinha em azul, a folga medida na malha):');
    for (const e of resultado.encaixes) {
      linhas.push(`  ${e.arquivo} (com ${e.vizinha}: ${e.cruzam ? 'cruzam no corte' : e.folgaNoCorteMm === null ? 'sem as duas no corte' : `folga no corte ${mmTexto(e.folgaNoCorteMm)}`}, ${mmTexto(e.folgaMm)} entre as malhas; plano ${e.plano})`);
    }
  }
  if (resultado.superficie) {
    const { superficie } = resultado;
    linhas.push('', resultado.lataria.lataria
      ? `SUPERFÍCIE (peça de lataria: ${resultado.lataria.porque}; chapa na curvatura: ${superficie.partes?.length ? superficie.partes.join(', ') : 'a malha inteira'}):`
      : `SUPERFÍCIE (luz rasante: ${resultado.lataria.porque}):`);
    for (const { arquivo, iluminada, elevacao } of superficie.rasante) linhas.push(`  ${arquivo} (luz rasante${typeof iluminada === 'number' ? `, ${porcento(iluminada)} da peça iluminada` : ''}${elevacao != null ? `, luz a ${elevacao} graus do plano da imagem` : ''})`);
    for (const { arquivo } of superficie.curvatura) linhas.push(`  ${arquivo} (curvatura da lataria)`);
    for (const f of superficie.fora ?? []) linhas.push(`  fora do pedido: ${f.vista}, de quina (${porcento(f.largura ?? 0)} da largura e ${porcento(f.altura ?? 0)} da altura do quadro)`);
  }
  if (resultado.conferenciaDoBlender) {
    linhas.push('', 'CONFERÊNCIA DO BLENDER (--com-blender; fora do pedido, para pôr ao lado das da bancada):');
    for (const { arquivo, iluminada } of resultado.conferenciaDoBlender.rasante) linhas.push(`  ${arquivo} (luz rasante${typeof iluminada === 'number' ? `, ${porcento(iluminada)} da peça iluminada` : ''})`);
    for (const { arquivo } of resultado.conferenciaDoBlender.curvatura) linhas.push(`  ${arquivo} (curvatura da lataria)`);
  }
  if (resultado.reflexo) {
    linhas.push('', `REFLEXO DA BANCADA (peça de lataria; ${LEITURA_DA_FAIXA.charAt(0).toLowerCase()}${LEITURA_DA_FAIXA.slice(1)}):`);
    for (const [visao, r] of Object.entries(resultado.reflexo)) {
      for (const { arquivo } of r.imagens) linhas.push(`  ${arquivo} (${visao})`);
      for (const f of r.fora) linhas.push(`  fora do pedido: ${visao} ${f.vista}, de quina (${porcento(f.largura ?? 0)} da largura e ${porcento(f.altura ?? 0)} da altura do quadro)`);
    }
  }
  if (resultado.pranchaDesenhada) {
    linhas.push('', 'PRANCHA DESENHADA (o desenho cotado do plano, rasterizado e posto ao lado do modelo e sobre ele, na mesma escala em mm):');
    for (const { disposicao, arquivo } of resultado.pranchaDesenhada.imagens) linhas.push(`  ${arquivo} (${disposicao})`);
    for (const l of resultado.pranchaDesenhada.linhas) linhas.push(`  ${basename(l.caminho)}: vista ${l.vista} do modelo${l.presumida ? ' (lado presumido pelo nome: declare em CRITICA.referencias)' : ''}`);
  }
  if (resultado.contornoSobreposto) linhas.push('', 'CONTORNO MEDIDO SOBRE O MODELO:', `  ${resultado.contornoSobreposto.arquivo}`);
  if (referenciasSemLeitura(resultado.referencias?.ignoradas).length) linhas.push('', `REFERÊNCIAS fora do pedido, porque não são imagem: ${referenciasSemLeitura(resultado.referencias.ignoradas).join(', ')}`);
  for (const aviso of resultado.avisos ?? []) linhas.push('', `AVISO: ${aviso}`);
  if (resultado.pasta) {
    linhas.push('', `PASTA DO PACOTE (${resultado.rodada != null ? `rodada ${resultado.rodada}, a próxima a registrar` : 'a de --saida'}; ${resultado.imagens?.length ?? 0} imagens, com a resolução e a câmera de cada uma no pacote.json):`, `  ${resultado.pasta}`);
    if (resultado.tipo === PACOTE_PADRAO) linhas.push(`  PACOTE PADRÃO: o pedido cita ${resultado.imagensNoPedido ?? 0} imagens e diz o que entrou e o que ficou de fora; o pacote completo, com todas as vistas e a vista isolada de todas as partes: \`${comandoDoCompleto(resultado.peca)}\``);
    else if (resultado.tipo === PACOTE_COMPLETO) linhas.push(`  PACOTE COMPLETO (--completo): o pedido cita ${resultado.imagensNoPedido ?? 0} imagens.`);
    if (resultado.tempos?.total != null) {
      const s1 = (n) => `${n.toFixed(1).replace('.', ',')} s`;
      const NOMES = { medicao: 'medição', partes: 'comparação das partes', capturas: 'capturas da bancada', visibilidade: 'visibilidade no montado', montado: 'vistas montadas', cortes: 'cortes dos encaixes' };
      linhas.push(`  TEMPO: ${s1(resultado.tempos.total)} (${Object.entries(NOMES).filter(([k]) => resultado.tempos[k] != null).map(([k, nome]) => `${nome} ${s1(resultado.tempos[k])}`).join(', ')})`);
    }
    if (resultado.rodada != null) {
      linhas.push(resultado.pacoteAnterior
        ? `  a anterior ficou em ${resultado.pacoteAnterior}; o antes e depois de uma imagem: npm run vistas:critica -- ${resultado.peca} --antes-e-depois=<imagem>`
        : '  não há pacote de rodada anterior desta peça para o antes e depois.');
    }
  }
  linhas.push('', 'PEDIDO (o texto pronto para o crítico, com todos os caminhos acima):', `  ${resultado.pedido}`);
  if (resultado.pedidosFechados) {
    const f = resultado.pedidosFechados;
    linhas.push('', `PEDIDOS POR PERGUNTAS FECHADAS (${f.quantas} perguntas, as mesmas imagens em duas ordens; um crítico para cada, e --juntar lê as duas respostas):`,
      `  ordem A: ${f.a}`, `  ordem B: ${f.b}`, `  perguntas: ${f.perguntas}`);
  }
  return `${linhas.join('\n')}\n`;
}

/* ---------- a junção das respostas na linha de comando ---------- */

const numeroComVirgula = (n) => (n === null ? '-' : String(n).replace('.', ','));

/**
 * O relatório da junção, em texto: por repetição, a nota pela regra das duas ordens juntas e de cada uma sozinha, a nota que o crítico
 * escreveu em cada, as perguntas não verificáveis e as de defeito; com mais de uma repetição, a variação das notas e as perguntas cuja
 * resposta final mudou. `pares` são `[{ a: { arquivo, texto }, b: { arquivo, texto } }]`. Puro.
 */
export function relatorioDaJuncao(perguntas, pares) {
  const juntadas = [];
  const linhas = [];
  pares.forEach(({ a, b }, i) => {
    const ra = lerRespostasFechadas(a.texto, perguntas, a.arquivo);
    const rb = lerRespostasFechadas(b.texto, perguntas, b.arquivo);
    const j = juntarOrdens(perguntas, ra.respostas, rb.respostas);
    juntadas.push(j);
    linhas.push(`REPETIÇÃO ${i + 1} (ordem A: ${a.arquivo}; ordem B: ${b.arquivo})`,
      `  nota pela regra, com as duas ordens: ${numeroComVirgula(j.nota)} (só a ordem A: ${numeroComVirgula(j.porOrdem.a)}; só a B: ${numeroComVirgula(j.porOrdem.b)}; o crítico escreveu ${numeroComVirgula(notaEscrita(a.texto))} e ${numeroComVirgula(notaEscrita(b.texto))})`,
      `  defeitos de critério: ${j.criterio.join(', ') || 'nenhum'}; de forma: ${j.forma.join(', ') || 'nenhum'}`,
      `  não verificáveis (a resposta mudou entre as ordens): ${j.linhas.filter((l) => l.final === NAO_VERIFICAVEL).map((l) => `${l.id} (A ${l.a}, B ${l.b})`).join(', ') || 'nenhuma'}`,
      `  não dá para ver nas duas: ${j.naoDaParaVer.join(', ') || 'nenhuma'}`);
    const semImagem = [...new Set([...ra.semImagem, ...rb.semImagem])];
    if (semImagem.length) linhas.push(`  sim ou não sem imagem citada: ${semImagem.join(', ')}`);
  });
  if (pares.length > 1) {
    const v = variacaoDasNotas(juntadas.map((j) => j.nota));
    const porOrdem = (o) => variacaoDasNotas(juntadas.map((j) => j.porOrdem[o]));
    const texto = (x) => `${x.notas.map(numeroComVirgula).join(' / ')}; amplitude ${numeroComVirgula(x.amplitude)}, média ${numeroComVirgula(x.media)}, desvio ${numeroComVirgula(x.desvio)}`;
    linhas.push('', `VARIAÇÃO EM ${pares.length} REPETIÇÕES`, `  nota pela regra, com as duas ordens: ${texto(v)}`, `  só a ordem A: ${texto(porOrdem('a'))}`, `  só a ordem B: ${texto(porOrdem('b'))}`);
    const mudaram = respostasQueMudaram(perguntas, juntadas);
    linhas.push(`  perguntas cuja resposta final mudou entre repetições: ${mudaram.map((m) => `${m.id} (${Object.entries(m.contagem).map(([r, n]) => `${r} ${n}`).join(', ')})`).join('; ') || 'nenhuma'}`);
  }
  return `${linhas.join('\n')}\n`;
}

/** O relatório das notas escritas em várias respostas ao mesmo pedido (o de hoje): cada nota e a variação. `respostas` são `[{ arquivo, texto }]`. */
export function relatorioDasNotas(respostas) {
  const notas = respostas.map(({ arquivo, texto }) => {
    const nota = notaEscrita(texto);
    if (nota === null) throw new Error(`${arquivo} não termina com o veredito JSON com a nota.`);
    return nota;
  });
  const v = variacaoDasNotas(notas);
  return `${[...respostas.map(({ arquivo }, i) => `${arquivo}: nota ${numeroComVirgula(notas[i])}`),
    `VARIAÇÃO EM ${notas.length} RESPOSTAS: ${notas.map(numeroComVirgula).join(' / ')}; amplitude ${numeroComVirgula(v.amplitude)}, média ${numeroComVirgula(v.media)}, desvio ${numeroComVirgula(v.desvio)}`].join('\n')}\n`;
}

export const AJUDA = `uso: node tools/modelar/vistas-para-critica.mjs <peça> [opções]

Monta o pacote do crítico visual da peça: mede a receita, captura as vistas e grava o pedido.md.
Quando a peça tem contorno medido (*.contornos.json citado no plano, ao lado de uma imagem citada, na pasta da peça ou dado por
--contorno), o pacote leva também contorno-sobreposto.png: a vista ortográfica com a linha do contorno no lugar em mm que o
referencial da peça dá.

  <peça>                                    a receita, como nas outras ferramentas (por exemplo aviao/motor)
  --saida=<pasta da rodada>                 onde o pacote é gravado, inteiro; sem ela, tools/bancadas/out/critica-<peça>/rodada-NN/, com NN o
                                            número da próxima rodada a registrar, e ficam essa pasta e a da rodada anterior; a cópia do
                                            crítico sai ao lado, em para-o-critico/, sem o número da rodada
  --prazo=<segundos>                        prazo de carga de cada captura, para peça pesada
  --sem-medir                               monta o pacote sem medir a receita (o pedido diz que saiu sem medição)
  --completo                                o pacote completo: todas as vistas e a vista isolada de todas as partes. Sem ela sai o pacote
                                            padrão: as seis vistas da peça, o arame de três quartos e o raio X de trás, na peça de
                                            montagem a vista montada isométrica e a ortogonal em que mais área dela aparece e o corte de
                                            todo encaixe que encosta ou cruza, na peça de lataria a curvatura, a luz rasante e a zebra em
                                            três quartos, e a vista isolada só das partes cuja malha ou promessa difere da impressão gravada
                                            na última rodada julgada pelo crítico e das citadas nos defeitos dela (todas, quando não há
                                            rodada julgada ou ela não gravou a impressão); o pedido diz o que entrou e o que ficou de fora
  --com-blender                             roda também as vistas de superfície do Blender (pede MODELAR_BLENDER), como conferência das
                                            da bancada, em <pasta da rodada>/conferencia-do-blender/; elas não vão ao pedido
  --referencia=<caminho absoluto>[@<vista>] imagem de fora do repositório (frontal, direita, esquerda, traseira, superior, inferior, isometrica); repetível
  --orientacao-da-referencia=<texto>        como a imagem da --referencia anterior está girada ou espelhada, em palavras (até ${LIMITE_DA_ORIENTACAO} caracteres);
                                            vale para a última --referencia dada antes dela, e o pedido a escreve no lugar da frase dos eixos
  --contorno=<caminho>[@<lado>]             *.contornos.json de fora do repositório (o de uma foto de terceiro, em tmp/), desenhado sobre o
                                            modelo e citado como medida do lado (frontal, lateral, superior; sem @, o nome diz); recusa o
                                            contorno sem a origem da imagem (imagem.caminho ou imagem.foraDoRepositorio) e o de referência
                                            encerrada; repetível
  --regioes-do-contorno=<nome>[,<nome>]...  só essas regiões do --contorno anterior são desenhadas, sem a silhueta (ex.: selim)
  --ajuda                                   esta mensagem

Além do pedido.md, o pacote grava pedido-fechado-a.md e pedido-fechado-b.md, o pedido por perguntas fechadas (sim, não ou não dá para
ver, cada resposta citando a imagem) nas duas ordens, sobre as mesmas imagens, e perguntas-fechadas.json. Despache um crítico para cada
ordem, sem a história, e junte as respostas:

  uso: node tools/modelar/vistas-para-critica.mjs --juntar=<pasta da rodada> <resposta A> <resposta B> [<resposta A> <resposta B>]...
       a nota pela regra escrita no pedido, com as duas ordens; a pergunta que muda de resposta entre as ordens sai como não verificável
       e tira metade do peso, e com mais de um par a variação das notas e as perguntas que mudaram entre repetições
  uso: node tools/modelar/vistas-para-critica.mjs --notas <resposta>...
       a nota que o crítico escreveu em cada resposta ao mesmo pedido, e a variação
  uso: node tools/modelar/vistas-para-critica.mjs --refazer-pedidos=<pasta da rodada>
       refaz os três pedidos e as perguntas pelo dados-do-pedido.json que o pacote gravou na pasta, sem capturar nada

O pacote.json grava a resolução medida e a câmera de cada imagem, e a resolução é fixa por tipo de imagem. O antes e depois de uma
imagem entre o pacote desta rodada e o da anterior, lado a lado, com o nome de cada um:

  uso: node tools/modelar/vistas-para-critica.mjs <peça> --antes-e-depois=<imagem> [--pacote-atual=<pasta>] [--pacote-anterior=<pasta>]
       <imagem> é o nome da imagem no pacote.json ou um trecho que só uma tenha (zebra-enquadrado, por exemplo, lista as que casam);
       grava em <pacote atual>/antes-e-depois/ e recusa quando a anterior não existe ou a câmera ou a resolução diferem

Código de saída: 0 pacote montado, 1 recusa (receita reprovada, luz rasante toda escura, --com-blender sem o Blender, captura sem imagem), 2 uso errado.
`;

async function principal(argv) {
  let lido;
  let externas = [];
  const orientacoes = [];
  const contornos = [];
  const regioes = [];
  if (argv.slice(2).includes('--ajuda')) { process.stdout.write(AJUDA); return 0; }
  const refazer = argv.slice(2).find((a) => a.startsWith('--refazer-pedidos='));
  if (refazer) {
    if (argv.length !== 3) { process.stderr.write('uso: node tools/modelar/vistas-para-critica.mjs --refazer-pedidos=<pasta da rodada>\nveio mais de um argumento; a opção refaz uma pasta só.\n'); return 2; }
    const { pedido, pedidosFechados } = refazerPedidos(resolve(refazer.slice('--refazer-pedidos='.length)));
    process.stdout.write(`pedidos refeitos pelos dados gravados na pasta, sem capturar nada:\n  ${pedido}\n  ${pedidosFechados.a}\n  ${pedidosFechados.b}\n  ${pedidosFechados.perguntas} (${pedidosFechados.quantas} perguntas fechadas)\n`);
    return 0;
  }
  const juntar = argv.slice(2).find((a) => a.startsWith('--juntar='));
  if (juntar || argv[2] === '--notas') {
    const arquivos = argv.slice(3);
    const ler = (arquivo) => ({ arquivo, texto: readFileSync(arquivo, 'utf8') });
    if (juntar) {
      if (argv[2] !== juntar || !arquivos.length || arquivos.length % 2) {
        process.stderr.write(`uso: node tools/modelar/vistas-para-critica.mjs --juntar=<pasta da rodada> <resposta A> <resposta B> [...]\nveio ${arquivos.length} resposta(s); aceito pares, a da ordem A antes da B.\n`);
        return 2;
      }
      const { perguntas } = lerPerguntasFechadas(resolve(juntar.slice('--juntar='.length)));
      const pares = [];
      for (let i = 0; i < arquivos.length; i += 2) pares.push({ a: ler(arquivos[i]), b: ler(arquivos[i + 1]) });
      process.stdout.write(relatorioDaJuncao(perguntas, pares));
      return 0;
    }
    if (!arquivos.length) { process.stderr.write('uso: node tools/modelar/vistas-para-critica.mjs --notas <resposta>...\nnenhuma resposta veio.\n'); return 2; }
    process.stdout.write(relatorioDasNotas(arquivos.map(ler)));
    return 0;
  }
  if (argv.slice(2).some((a) => a.startsWith('--antes-e-depois'))) {
    let pedido;
    try {
      pedido = lerArgumentos(argv.slice(2), { opcoes: ['antes-e-depois', 'pacote-atual', 'pacote-anterior'], posicional: { nome: 'a peça', obrigatorio: true } });
    } catch (erro) {
      process.stderr.write(`uso: node tools/modelar/vistas-para-critica.mjs <peça> --antes-e-depois=<imagem> [--pacote-atual=<pasta>] [--pacote-anterior=<pasta>]\n${erro.message}\n`);
      return 2;
    }
    const pastas = pastasDoAntesEDepois(pedido.posicional, { atual: pedido.opcao('pacote-atual'), anterior: pedido.opcao('pacote-anterior') });
    process.stdout.write(relatorioDoAntesEDepois(pedido.posicional, antesEDepois(pedido.posicional, { ...pastas, imagem: pedido.opcao('antes-e-depois') })));
    return 0;
  }
  try {
    /* `--referencia` e `--orientacao-da-referencia` repetem, e o leitor de argumentos recusa a repetição: saem antes. A orientação vale
       para a última referência dada antes dela. */
    const resto = [];
    for (const a of argv.slice(2)) {
      if (a.startsWith('--contorno=')) { contornos.push(a.slice('--contorno='.length)); regioes.push(null); } else if (a.startsWith('--regioes-do-contorno=')) {
        if (!contornos.length) throw new Error('--regioes-do-contorno veio antes de qualquer --contorno; dê as regiões depois do contorno a que elas valem.');
        if (regioes[contornos.length - 1] !== null) throw new Error(`--regioes-do-contorno veio duas vezes para o mesmo contorno (${contornos[contornos.length - 1]}); dê uma lista só.`);
        regioes[contornos.length - 1] = lerRegioesDoContorno(a.slice('--regioes-do-contorno='.length));
      } else if (a.startsWith('--referencia=')) { externas.push(a.slice('--referencia='.length)); orientacoes.push(null); } else if (a.startsWith('--orientacao-da-referencia=')) {
        const texto = a.slice('--orientacao-da-referencia='.length);
        if (!externas.length) throw new Error('--orientacao-da-referencia veio antes de qualquer --referencia; dê a orientação depois da referência a que ela vale.');
        if (orientacoes[externas.length - 1] !== null) throw new Error(`--orientacao-da-referencia veio duas vezes para a mesma referência (${externas[externas.length - 1]}); dê uma só.`);
        orientacoes[externas.length - 1] = lerOrientacaoDaReferencia(texto);
      } else resto.push(a);
    }
    lido = lerArgumentos(resto, { opcoes: ['saida', 'prazo'], bandeiras: ['sem-medir', 'com-blender', 'completo'], posicional: { nome: 'a peça', obrigatorio: true } });
    if (lido.opcao('prazo') !== null && !(Number(lido.opcao('prazo')) > 0)) throw new Error(`--prazo pede segundos maiores que zero; veio "${lido.opcao('prazo')}".`);
  } catch (erro) {
    process.stderr.write(`uso: node tools/modelar/vistas-para-critica.mjs <peça> [--saida=<pasta da rodada>] [--prazo=<segundos>] [--sem-medir] [--completo] [--com-blender] [--referencia=<caminho absoluto da imagem>[@<vista>] [--orientacao-da-referencia=<texto>]]... [--contorno=<caminho>[@<lado>] [--regioes-do-contorno=<nome>,...]]... (--ajuda diz mais)\n${erro.message}\n`);
    return 2;
  }
  /* --prazo: a peça pesada (o furgão realista, em 2026-11-06) não entra na cena nos 90 s de cada captura. */
  const prazo = lido.opcao('prazo');
  process.stderr.write(await avisoDoLugar(lido.posicional, { comando: 'o pacote do crítico', lugares: ['criticar', 'modelar-parte'] }));
  const resultado = await vistasParaCritica(lido.posicional, { saida: lido.opcao('saida'), referenciasExternas: externas, orientacoesDasReferencias: orientacoes, contornosExternos: contornos, regioesDosContornos: regioes, semMedir: lido.bandeira('sem-medir'), comBlender: lido.bandeira('com-blender'), completo: lido.bandeira('completo'), ...(prazo !== null ? { prazoDeCargaMs: Number(prazo) * 1000 } : {}) });
  process.stdout.write(imprimir(resultado));
  return 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  principal(process.argv).then((codigo) => { process.exitCode = codigo; }, (erro) => {
    process.stderr.write(`vistas-para-critica: ${erro.message}\n`);
    process.exitCode = 1;
  });
}
