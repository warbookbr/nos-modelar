#!/usr/bin/env node
/* guarda-acervo.mjs — roda o veredito completo sobre TODO o acervo.
 *
 * A medida de contato existe há tempo, sai com código de erro e ninguém a
 * chamava. `descrever-peca` reprova peça atravessando peça e peça que declara
 * solda e entrega espaço, mas só quando alguém digita o comando com o nome da
 * peça. Numa bicicleta anterior os balancos que seguram a roda ficaram soltos
 * no ar e nada acusou, porque nenhum gate rodava a régua.
 *
 * Esta guarda fecha isso: ela varre o acervo, mede cada peça e sai com código 1
 * se qualquer uma reprovar. Instrumento que não é rodado por gate volta a ser
 * conselho, e conselho é ignorado sob pressão de terminar.
 *
 * ELA TAMBÉM EXIGE O PLANO DE MODELAGEM, e é o único lugar que exige. Medir uma
 * peça de ensaio, escrita para provar um defeito, precisa continuar possível sem
 * plano nenhum; mas peça que entra no acervo sem dizer antes que partes promete
 * volta a ter ausência invisível, que foi como um pneu saiu maciço sem nada
 * acusar.
 *
 * ---
 * defeito: peça do acervo com contato declarado que não acontece, interseção ou parte prometida não entregue
 * escopo: [procedural/pecas]
 * camada: ci
 * teto: 3
 * origem: balanços da bicicleta soltos no ar sem gate que rodasse a régua, 2026-09-11
 * prova: tools/modelar/guardas/guarda-acervo.test.mjs, caso "REPROVA contato declarado que não acontece, e nomeia o par"
 * --- */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { processosDaMaquina } from '../../processos-da-maquina.mjs';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizarPlanoDeModelagem } from '../../../src/autoria/plano-de-modelagem.js';
import { descreverPecaReutilizavel, SILENCIO_DO_PROGRESSO_MS } from '../descrever-peca.mjs';
import { avisarReferenciasLocaisAusentes } from '../referencias-do-plano.mjs';
import { caminhosDaReferencia, ehReferenciaLocal } from '../../../src/autoria/plano-de-modelagem.js';
import { resolverCaminhoReceita } from '../resolver-caminho-receita.mjs';
import { importarReceita, receitaLida } from '../importar-receita.mjs';
import { chaveDoProduto, gravarProduto, lerProduto } from '../produto-guardado.mjs';
import { ocorrenciasPosicionais, rotularOcorrencias } from '../../../procedural/nucleo/referencia-posicional.js';
import { nucleo } from '../../../procedural/nucleo/nucleo.js';
import { REGISTRO_DA_RECEITA, entradaDaReceita } from '../../../src/autoria/executar-receita.js';
import { conferirContrapartes, conferirPortasNaForma, portasDeReferencia } from '../../../src/autoria/porta-confere-forma.js';
import { limiteRelativo, medirFaceDegenerada } from '../reguas-de-malha/face-degenerada.mjs';
import { medirTrianguloInvertido } from '../reguas-de-malha/triangulo-invertido.mjs';
import { medirCorpoAoAvesso } from '../reguas-de-malha/corpo-ao-avesso.mjs';
import { analisarTopologia } from '../../../procedural/nucleo/topologia.js';
import { contornosSemOrigem } from './origem-dos-contornos.mjs';
import { avisoDeMedidaOmitida } from './medida-omitida.mjs';
import { lerContatosDeclarados, lerSeparadosDeclarados } from '../../../src/autoria/contatos-da-peca.js';
import { motivoDoPlanoDaReceita } from '../conferir-plano-da-receita.mjs';

const REPO = resolve(fileURLToPath(new URL('../../..', import.meta.url)));
const ACERVO = join(REPO, 'procedural/pecas');

/* O nome da peça é o caminho relativo sem extensão, que é o mesmo endereço que
   `descrever-peca` aceita. Arquivo de teste não é peça.

   PASTA DA PEÇA: quando o diretório tem `receita.js`, a peça é a PASTA e nada
   mais dentro dela é peça — as referências, as rodadas e o que mais morar ali
   pertencem a ela, não são acervo. Varrer o conteúdo faria cada arquivo da
   pasta virar uma peça fantasma que o gate tentaria medir. */
const ENTRADAS_DE_PASTA = ['receita.js', 'montagem.js', 'index.js'];

export function pecasDoAcervo(pasta = ACERVO, { base = pasta } = {}) {
  /* O nome sai relativo à BASE da varredura, e não à constante do acervo: sem
     isso, medir um acervo de ensaio devolvia caminho com `../..` até a pasta
     temporária, e o teste que prova a pasta da peça era impossível de escrever. */
  const achadas = [];
  /* a pasta que some no meio da varredura (a peça temporária de um teste que roda ao mesmo tempo, em 2026-11-11 no CI) não é
     peça do acervo: a varredura segue sem ela, em vez de cair com ENOENT */
  let entradas;
  try { entradas = readdirSync(pasta, { withFileTypes: true }); } catch (e) { if (e?.code === 'ENOENT' && pasta !== base) return achadas; throw e; }
  for (const entrada of entradas) {
    const caminho = join(pasta, entrada.name);
    if (entrada.isDirectory()) {
      const porta = ENTRADAS_DE_PASTA.find((nome) => existsSync(join(caminho, nome)));
      /* Parte de objeto sai pelo nome curto, sem `partes/`, que é o nome que a
         montagem e a rodada usam. */
      if (porta) achadas.push(relative(base, caminho).replaceAll('\\', '/').replace(/\/partes\//, '/'));
      else achadas.push(...pecasDoAcervo(caminho, { base }));
      continue;
    }
    if (!entrada.name.endsWith('.js') || entrada.name.endsWith('.test.js')) continue;
    achadas.push(relative(base, caminho).replaceAll('\\', '/').replace(/\.js$/, ''));
  }
  return achadas.sort();
}

/* A GUARDA QUE SUBSTITUI O QUE O GATE DE LINKS DEIXA DE VER. Enquanto as
   imagens moravam em `docs/`, `docs:links:check` acusava endereço morto nelas.
   Dentro da pasta da peça elas saem desse alcance, e trocar uma conferência por
   nenhuma seria piorar com aparência de arrumação. Aqui a referência declarada
   que não existe no disco reprova, com o caminho na mensagem. */
export function referenciasAusentes(peca, plano, { raiz = REPO, locais = false } = {}) {
  if (!plano?.referencias?.length) return [];
  let pastaDaPeca = null;
  try {
    pastaDaPeca = relative(raiz, dirname(resolverCaminhoReceita(peca, { raiz })));
  } catch {
    pastaDaPeca = null;
  }
  return plano.referencias.filter((referencia) => ehReferenciaLocal(referencia) === locais)
    .filter((referencia) => !caminhosDaReferencia(referencia, pastaDaPeca)
    .some((candidato) => existsSync(join(raiz, candidato))));
}

/* A referência em `referencias/locais/` é imagem de estudo que não se versiona: `locais: true` devolve as que faltam nesta máquina, que a
   guarda só avisa. `referenciasAusentes` sem a opção ignora as locais e reprova o resto, como sempre. */
export function avisarLocaisAusentes(peca, plano, opcoes = {}) {
  avisarReferenciasLocaisAusentes(referenciasAusentes(peca, plano, { ...opcoes, locais: true }));
}

/* A FORMA ANTIGA DEIXA DE SER ACEITA. Enquanto o acervo aceitava peça em
   arquivo solto e peça em pasta, as duas formas conviviam para sempre: um `if`
   em cada comando e uma dúvida em cada sessão sobre onde a próxima peça nasce.
   A permissão não segura comportamento — peça nova continuaria espalhando
   referências pelas mesmas árvores de antes só porque ninguém foi lembrado.

   A recusa só entrou quando a forma antiga ficou sem ocupante: a bicicleta
   migrou primeiro, e só então isto passou a reprovar. Recusar antes disso seria
   reprovar o acervo por uma regra que ele ainda não tinha como cumprir. */
export function emArquivoSolto(peca, { raiz = REPO } = {}) {
  try {
    return !resolverCaminhoReceita(peca, { raiz }).endsWith(`${sep}receita.js`);
  } catch {
    return false;
  }
}

/* ACERVO SEM PEÇA PRECISA SER DECLARADO. A guarda saía com código 1 quando não
   achava peça nenhuma, porque acervo vazio e listagem quebrada produzem a mesma
   varredura vazia, e passar calada no segundo caso é gate que aprova sem medir.
   Só que o repositório fica legitimamente sem peça entre uma modelagem e a
   seguinte: todas as peças de acervo já foram apagadas de propósito quando
   deixaram de provar alguma coisa. Inferir qual dos dois casos é o de hoje não
   dá; por isso quem esvazia o acervo escreve este arquivo, e quem põe peça nova
   apaga. Sem ele, varredura vazia continua reprovando. */
export const DECLARACAO_DE_VAZIO = 'ACERVO-SEM-PECA.md';

export function vazioDeclarado({ raiz = ACERVO } = {}) {
  return existsSync(join(raiz, DECLARACAO_DE_VAZIO));
}

/* PARTE PLANEJADA QUE ESPERA A VEZ. Num objeto de várias partes, o plano de
   todas é escrito na rodada de alinhamento, e a geometria de cada uma só na
   etapa dela. Entre uma coisa e outra a receita tem plano e nenhum passo, e os
   contatos citam partes que ainda não existem. Reprovar isso obrigaria a
   escrever o plano só na hora de modelar, longe do alinhamento.

   A dispensa é estreita: a receita não tem passo nenhum, é citada numa
   montagem do objeto (`<objeto>/montagem.json`), e a etapa dela não está fixa.
   O plano continua validado e as referências continuam cobradas. Parte fixa
   sem passo não existe, porque fixar exige o crítico ter fechado a peça.

   A PEÇA AVULSA tem a mesma espera entre o alinhamento e o primeiro passo, sem montagem que a cite: `montagem` e `instancia` saem nulas. A
   peça com rodada gravada já teve geometria, e a receita dela sem passos continua reprovando. */
export function etapaQueEspera(peca, { raiz = ACERVO, semPassos = false } = {}) {
  const [objeto, parte] = peca.split('/');
  if (!parte) {
    const pasta = join(raiz, objeto);
    const teveRodada = existsSync(join(pasta, 'rodadas')) && readdirSync(join(pasta, 'rodadas')).some((n) => /^rodada-\d+\.json$/.test(n));
    return semPassos && !teveRodada && existsSync(join(pasta, 'receita.js')) ? { montagem: null, instancia: null } : null;
  }
  const arquivo = join(raiz, objeto, 'montagem.json');
  if (!existsSync(arquivo)) return null;
  const montagem = JSON.parse(readFileSync(arquivo, 'utf8'));
  const instancia = (montagem.instancias ?? []).find((item) => item.alvo?.ref === peca);
  if (!instancia || !(montagem.etapas ?? []).includes(instancia.id)) return null;
  /* O estado não está gravado no registro, e esta dispensa só vale para receita sem passo (`semPassos`): etapa sem geometria nunca é
     fixa, então a etapa de uma receita sem passos espera, com ou sem registro. */
  return !semPassos ? null : { montagem: relative(raiz, arquivo).replaceAll('\\', '/'), instancia: instancia.id };
}

/** O motivo da recusa da peça planejada, sem geometria, ou null: o PLANO vale, as referências existem e cada par de `contatos` e `separados` cita partes do PLANO. */
export function motivoDaPlanejada(peca, receita, { raiz = REPO } = {}) {
  try {
    const plano = normalizarPlanoDeModelagem(receita.PLANO);
    if (!plano) throw new Error('a receita não exporta `PLANO`.');
    const faltando = referenciasAusentes(peca, plano, { raiz });
    if (faltando.length) throw new Error(`referência(s) declarada(s) e ausente(s): ${faltando.join(', ')}.`);
    avisarLocaisAusentes(peca, plano, { raiz });
    const partes = plano.partes.map((p) => p.nome);
    lerSeparadosDeclarados(receita, partes, lerContatosDeclarados(receita, partes));
    return null;
  } catch (erro) { return `PARTE PLANEJADA COM PLANO INVÁLIDO\n  ${erro.message}`; }
}

/** Os nomes pedidos à guarda: o de um objeto de várias peças vale pelas peças dele, e o desconhecido segue como veio, para a recusa citá-lo. */
export function pecasPedidas(pedidas, todas) {
  return [...new Set(pedidas.flatMap((p) => {
    const doObjeto = todas.includes(p) ? [] : todas.filter((t) => t.startsWith(`${p}/`));
    return doObjeto.length ? doObjeto : [p];
  }))];
}

/* A CADEIA DA RECEITA. A receita do acervo escreve as medidas uma vez, na `TABELA`
   em milímetro, e os passos saem dela: `derivar()` calcula, `gerarPassos()`
   converte e escreve, e `PASSOS` é um getter que lê `this.PARAMS`. Com `PASSOS` calculado
   uma vez na carga do módulo, o diagnóstico de parâmetros, o ajuste da bancada e
   quem copia a receita com outra tabela recebem os passos da tabela velha, e a
   peça não muda sem nada acusar; 14 receitas do acervo estavam assim em
   2026-10-25. Devolve a lista do que falta, vazia quando a cadeia está inteira. */
/* A peça mora no acervo de `procedural/pecas/`, e não numa pasta de ensaio que um teste passa à guarda. */
const doAcervo = (peca) => !relative(ACERVO, resolverCaminhoReceita(peca)).startsWith('..');

export function faltasDaCadeia(modulo) {
  const receita = modulo.default ?? modulo.receita;
  const faltas = [];
  if (!modulo.TABELA || typeof modulo.TABELA !== 'object') faltas.push('a receita não exporta `TABELA`, a tabela das medidas em milímetro');
  if (typeof modulo.derivar !== 'function') faltas.push('a receita não exporta `derivar()`, que converte a tabela');
  if (typeof modulo.gerarPassos !== 'function') faltas.push('a receita não exporta `gerarPassos()`, que escreve os passos');
  if (!receita?.PARAMS) faltas.push('a receita não tem `PARAMS`, a tabela que os passos leem');
  const descritor = receita && Object.getOwnPropertyDescriptor(receita, 'PASSOS');
  if (descritor && typeof descritor.get !== 'function') {
    faltas.push('`PASSOS` é um valor calculado uma vez; escreva `get PASSOS() { return gerarPassos(this.PARAMS); }`');
  }
  return faltas;
}

/* A guarda importa pelo mesmo endereço do `descrever` (`importarReceita`) e lê a receita por `receitaLida`: a guarda, o `descrever` e a
   execução dele leem a mesma lista de passos, e a receita gera os passos uma vez por peça, e não onze. */
/* Com o cache (a guarda com nomes de peça), os passos gerados também vêm de `tmp/cache-de-medida/` enquanto as fontes e a tabela não
   mudam (`receitaLida` com `chaveDasFontes`). */
async function receitaDaPeca(peca, { cache = false } = {}) {
  const arquivo = resolverCaminhoReceita(peca);
  const modulo = await importarReceita(arquivo);
  /* `chaveDasFontes: true`: a assinatura das fontes tirada na importação, que descreve o módulo carregado */
  return { modulo, receita: receitaLida(modulo.default ?? modulo.receita, { chaveDasFontes: cache ? true : null, arquivo }) };
}

async function receitaSemPasso(peca, opcoes = {}) {
  const { receita } = await receitaDaPeca(peca, opcoes);
  const passos = receita?.PASSOS;
  return Array.isArray(passos) && passos.length === 0 ? receita : null;
}

/* Onde a face está, no referencial da peça: o meio dos cantos dela. O número da face não diz nada a quem escreve a receita. */
function ondeFica(forma, id) {
  const pontos = (forma.F.get(id)?.vs ?? []).map((v) => forma.V.get(v)).filter(Boolean);
  return pontos.length ? `, em [${[0, 1, 2].map((k) => mm(pontos.reduce((s, p) => s + p[k], 0) / pontos.length)).join('; ')}] mm` : '';
}
const CONSERTO_NA_RECEITA = 'Veja primeiro o que a receita põe nesse lugar: espace por igual os pontos da seção ou do perfil ali, afaste o corte que passa quase rente a uma aresta, ou ponha logo depois da booleana um `limparLascas`, que pede `tolerancia` (0.00001 em metro). Se a face ali é larga e regular e nada disso a muda, o defeito é da operação que a gerou: leve-o a quem conduz.';

/** O motivo da recusa quando a forma tem face que o `adaptarThree` recusaria como degenerada, ou null. */
export function motivoDeFaceDegenerada(forma) {
  const degenerada = medirFaceDegenerada(forma);
  if (!degenerada.total) return null;
  return `${degenerada.total} FACE(S) DEGENERADA(S)\n${degenerada.faces.slice(0, 8).map((f) => `  face ${f.id} (${f.parte ?? 'sem parte'}, ${f.cantos} cantos, dobro da área ${f.normal == null ? 'indefinido' : f.normal.toExponential(2)} m²${ondeFica(forma, f.id)})`).join('\n')}`
    + '\n  Face degenerada é a que o `adaptarThree` recusa (cantos que não definem plano) ou cujo triângulo a auditoria dos contatos acha sem área, pelo piso relativo ao tamanho da própria parte da face (2e-9 vezes o quadrado da meia diagonal da caixa dela, no máximo 1e-6). ' + CONSERTO_NA_RECEITA + ' A face que só fica abaixo do piso da peça inteira não reprova: é aviso (`avisoDeFaceSoNaPecaInteira`).';
}

/** O motivo da recusa quando a triangulação do núcleo parte alguma face da forma com triângulo invertido (fora do polígono), ou null. O limite é zero. */
export function motivoDeTrianguloInvertido(forma, opcoes = {}) {
  const m = medirTrianguloInvertido(forma, opcoes);
  if (!m.total) return null;
  return `${m.total} FACE(S) COM TRIÂNGULO INVERTIDO NA TRIANGULAÇÃO\n${m.faces.slice(0, 8).map((f) => `  face ${f.id} (${f.parte ?? 'sem parte'}, ${f.cantos} cantos, ${f.invertidos} triângulo(s) invertido(s), ${areaEmMm2(f.areaForaM2)} mm² fora da face${ondeFica(forma, f.id)})`).join('\n')}`
    + '\n  O triângulo invertido desenha, na bancada e na exportação, um pedaço que não é da face. A área perto de zero é de face estreita ou com cantos quase em linha. ' + CONSERTO_NA_RECEITA;
}

/* a área pequena não sai como 0,0, que se lê como nada */
const areaEmMm2 = (m2) => (m2 * 1e6 >= 0.05 ? (m2 * 1e6).toFixed(1).replace('.', ',') : (m2 * 1e6).toExponential(1).replace('.', ','));

/* As partes entregues ao avesso antes desta conferência, por peça: nelas o achado é aviso. A lista só encolhe: a parte consertada reprova até sair dela. */
const LISTA_DO_AVESSO = 'tools/modelar/guardas/corpos-ao-avesso-entregues.json';
const AVESSOS_ENTREGUES = JSON.parse(readFileSync(join(REPO, LISTA_DO_AVESSO), 'utf8'));

const mm = (x) => String(Math.round(x * 10000) / 10).replace('.', ',');
function textoDoAvesso(corpos) {
  return `${corpos.length} CORPO(S) AO AVESSO\n${corpos.slice(0, 8).map((c) => `  parte ${c.partes.join(', ')}: volume de ${(c.volumeM3 * 1e9).toFixed(0)} mm³ em ${c.faces} faces, com o centro em [${c.centro.map(mm).join('; ')}] mm`).join('\n')}`
    + '\n  O corpo fecha com as faces para dentro. No `lathe`, escreva o perfil subindo por fora; na malha espelhada ou dada por pontos, inverta a ordem dos cantos das faces.';
}

/** O aviso do vão fechado por dentro, que não aparece em vista nenhuma: a ferramenta do `subtrair` parou antes da superfície, ou o oco é da peça. Texto ou null. */
export function avisoDoOcoFechado(ocos) {
  if (!ocos.length) return null;
  return `${ocos.length} VÃO(S) FECHADO(S) POR DENTRO\n${ocos.slice(0, 8).map((c) => `  parte ${c.partes.map((p) => p ?? 'sem parte').join(', ')}: ${(-c.volumeM3 * 1e9).toFixed(0)} mm³, com o centro em [${c.centro.map(mm).join('; ')}] mm`).join('\n')}`
    + '\n  Não reprova, porque o oco pode ser da peça. Se o vão devia abrir para fora, a ferramenta do `subtrair` parou antes da superfície.';
}

/** O veredito do corpo fechado com as faces para dentro (volume negativo), que as imagens não mostram: `{ reprova, aviso }`, cada um texto ou null. */
export function vereditoDoAvesso(peca, forma, entregues = AVESSOS_ENTREGUES, medida = medirCorpoAoAvesso(forma)) {
  const daLista = Object.hasOwn(entregues, peca) ? entregues[peca] : [];
  const avesso = medida.avesso.map((c) => ({ ...c, partes: c.partes.map((p) => p ?? 'sem parte') }));
  const conhecido = (c) => c.partes.every((p) => daLista.includes(p));
  const [novos, antigos] = [avesso.filter((c) => !conhecido(c)), avesso.filter(conhecido)];
  const consertadas = daLista.filter((p) => !avesso.some((c) => c.partes.includes(p)));
  const motivos = [
    ...(novos.length ? [textoDoAvesso(novos)] : []),
    ...(consertadas.length ? [`PARTE JÁ CONSERTADA NA LISTA DO AVESSO\n  ${consertadas.join(', ')} de '${peca}' não tem mais corpo ao avesso; tire-a de ${LISTA_DO_AVESSO}.`] : []),
  ];
  return { reprova: motivos.join('\n') || null, aviso: antigos.length ? `${textoDoAvesso(antigos)}\n  Não reprova: a parte foi entregue assim antes desta conferência e está em ${LISTA_DO_AVESSO}.` : null };
}

/** O aviso quando a forma tem face de volta que se cruza (a gravata): nenhuma triangulação a parte certa, e o defeito é da operação que a gerou, ou null. */
export function avisoDeFaceCruzada(forma) {
  const { cruzadas } = medirTrianguloInvertido(forma);
  if (!cruzadas.length) return null;
  return `${cruzadas.length} FACE(S) COM A VOLTA CRUZADA\n${cruzadas.slice(0, 8).map((f) => `  face ${f.id} (${f.parte ?? 'sem parte'}, ${f.cantos} cantos, ${(f.areaForaM2 * 1e6).toFixed(1)} mm² fora da face na melhor triangulação)`).join('\n')}\n  Nenhuma triangulação parte a face sem um triângulo invertido; não reprova.`;
}

/** O aviso quando a forma tem face que passa no piso da própria parte e fica abaixo do da peça inteira, ou null. */
export function avisoDeFaceSoNaPecaInteira(forma) {
  const { soNaPecaInteira } = medirFaceDegenerada(forma);
  if (!soNaPecaInteira.length) return null;
  return `${soNaPecaInteira.length} FACE(S) ABAIXO DO PISO DA PEÇA INTEIRA\n${soNaPecaInteira.slice(0, 8).map((f) => `  face ${f.id} (${f.parte ?? 'sem parte'}, ${f.cantos} cantos, dobro da área ${f.normal == null ? 'indefinido' : f.normal.toExponential(2)} m², piso da peça inteira ${f.piso.toExponential(2)}, piso da parte ${limiteRelativo(forma, f.parte).toExponential(2)})`).join('\n')}`
    + '\n  A peça passa sozinha, mas sairia inconclusiva ("triangulo-degenerado") na auditoria de interseções se entrar inteira numa montagem.';
}

/** O motivo da recusa quando a casca da forma não fecha (aresta que uma face só usa, ou que mais de duas usam), pelo mesmo critério do `npm run malha:conferir` e da aprovação da
    família (`analisarTopologia`: `casca-aberta` e `aresta-nao-manifold`), ou null. Dispensa só a aresta que já era borda livre na saída do próprio passo que declarou
    superfície aberta (`lathe` com `superficie: true`, `subdivisao` sem `espessura`), medida no estado logo depois daquele passo (`executar` roda o prefixo dos passos): a fresta
    que um passo posterior abre, ou a de uma gaiola fechada que perde uma face, não é dispensada, e a `subdivisao` de gaiola fechada não tem borda nenhuma. A receita não leva campo novo. */
export function motivoDeCascaAberta(forma, passos = [], executar = (prefixo) => nucleo(prefixo, {}, {}, {}, null, [], { registroOperacoes: REGISTRO_DA_RECEITA })) {
  const CODIGOS = ['casca-aberta', 'aresta-nao-manifold'];
  const achadosDe = (f) => analisarTopologia({ vertices: f.V, faces: f.F }).achados.filter((a) => CODIGOS.includes(a.codigo));
  const finais = achadosDe(forma);
  if (!finais.length) return null;
  const livres = new Set();
  passos.forEach((p, i) => {
    const [op, a] = p ?? [];
    if (!((op === 'lathe' && a?.superficie === true) || (op === 'subdivisao' && a?.espessura == null))) return;
    for (const x of achadosDe(executar(passos.slice(0, i + 1)))) if (x.onde?.aresta != null) livres.add(x.onde.aresta);
  });
  const achados = finais.filter((a) => !livres.has(a.onde?.aresta));
  if (!achados.length) return null;
  return `${achados.length} ARESTA(S) DE CASCA ABERTA OU NÃO-MANIFOLD\n${achados.slice(0, 8).map((a) => `  ${a.mensagem}`).join('\n')}`
    + '\n  A casca da peça não fecha: o passo que a gerou deixou fresta. Corrija a operação; só a borda livre que o próprio passo que declara superfície aberta (`lathe` com `superficie: true`, `subdivisao` sem `espessura`) deixou fica dispensada.';
}

/* Confere UMA peça e devolve o que ela reprovou e se ela espera a etapa. Cada peça é independente das outras (lê o próprio
   arquivo e não escreve nada), e é essa independência que deixa a varredura repartir as peças entre processadores. */
/* `cachePorPrefixo` (desligado no gate, ligado pela ferramenta das rodadas): o `descrever` recomeça do estado que o comando anterior guardou
   em `tmp/cache-por-prefixo/`, ou lê a execução guardada em `tmp/cache-de-medida/`; o veredito é o mesmo da execução inteira. */
export async function conferirPeca(peca, { cachePorPrefixo = false } = {}) {
  /* O VEREDITO GUARDADO (plano da reconstrução rápida, fatia 4): com o cache, o veredito da peça fica guardado pela assinatura das
     fontes da receita, o conteúdo da pasta do objeto e a versão das ferramentas (`produto-guardado.mjs`), e a guarda sem mudança o
     devolve sem medir; o aviso das referências locais ausentes sai do mesmo jeito. Sem o cache (o gate), mede sempre. */
  let chaveDoVeredito = null;
  let arquivoDaPeca = null;
  let chaveAgora = () => null;
  if (cachePorPrefixo) {
    try {
      arquivoDaPeca = resolverCaminhoReceita(peca);
      const { receita } = await receitaDaPeca(peca, { cache: true });
      chaveAgora = () => { try { return chaveDoProduto({ abs: arquivoDaPeca, receita, produto: 'guarda' }); } catch { return null; } };
      chaveDoVeredito = chaveAgora();
      const guardado = chaveDoVeredito ? lerProduto(arquivoDaPeca, 'guarda', chaveDoVeredito) : undefined;
      if (guardado) {
        try { const plano = normalizarPlanoDeModelagem(receita.PLANO); if (plano) avisarLocaisAusentes(peca, plano); } catch { /* o plano inválido já reprovou quando o veredito foi guardado */ }
        process.stderr.write(`${peca}: veredito lido de tmp/cache-de-medida/ (a receita, a pasta do objeto e as ferramentas não mudaram)\n`);
        return { ...guardado, produtoGuardado: true };
      }
    } catch { chaveDoVeredito = null; }
  }
  const veredito = await conferirPecaSemGuardar(peca, { cachePorPrefixo });
  if (chaveDoVeredito && chaveAgora() === chaveDoVeredito) gravarProduto(arquivoDaPeca, 'guarda', chaveDoVeredito, veredito);
  return veredito;
}

async function conferirPecaSemGuardar(peca, { cachePorPrefixo = false } = {}) {
  const reprovadas = [];
  const esperando = [];
  const semPasso = await receitaSemPasso(peca, { cache: cachePorPrefixo });
  const espera = semPasso ? etapaQueEspera(peca, { semPassos: true }) : null;
  const vazia = espera && semPasso;
  if (vazia) {
    const motivo = motivoDaPlanejada(peca, vazia);
    if (motivo) { reprovadas.push({ peca, motivo }); return { reprovadas, esperando }; }
    esperando.push({ peca, ...espera });
    return { reprovadas, esperando };
  }
  if (emArquivoSolto(peca)) {
    reprovadas.push({
      peca,
      motivo: 'PEÇA EM ARQUIVO SOLTO\n'
        + `  A peça vive em '${peca}.js', e o material dela — referências, âncoras\n`
        + '  e rodadas do laço — não tem onde morar junto.\n'
        + `  A forma certa é a pasta: '${peca}/receita.js', com 'referencias/' ao lado.`,
    });
    return { reprovadas, esperando };
  }
  /* o progresso vai ao stderr, uma linha por etapa longa: a guarda roda minutos e não mostrava nada; o stdout e o veredito não mudam */
  const medida = await descreverPecaReutilizavel({ peca, cachePorPrefixo, produtoGuardado: false, progressoDepoisDeMs: SILENCIO_DO_PROGRESSO_MS, aoProgredir: (linha) => process.stderr.write(`${peca}: ${linha}\n`) });
  if (!medida.ok) { reprovadas.push({ peca, motivo: medida.stderr.trim() }); return { reprovadas, esperando }; }
  /* A medida já validou e canonicalizou o plano, e devolve `null` quando a
     receita não exporta nenhum. Revalidar aqui rejeitaria o próprio resultado
     canônico, que carrega `formato` e `versao`. */
  const faltando = referenciasAusentes(peca, medida.resultado.plano);
  avisarLocaisAusentes(peca, medida.resultado.plano);
  if (faltando.length) {
    reprovadas.push({
      peca,
      motivo: `${faltando.length} REFERÊNCIA(S) DECLARADA(S) E AUSENTE(S)\n`
        + faltando.map((r) => `    ${r}`).join('\n')
        + '\n  O plano diz que a peça foi modelada contra estas imagens, e elas não estão lá.',
    });
    return { reprovadas, esperando };
  }
  if (!medida.resultado.plano) {
    reprovadas.push({
      peca,
      motivo: 'SEM PLANO DE MODELAGEM\n  A receita não exporta `PLANO`, então ninguém sabe que partes'
        + '\n  ela deveria ter, e parte que falta não pode ser acusada por medida nenhuma.',
    });
    return { reprovadas, esperando };
  }
  const { modulo, receita } = await receitaDaPeca(peca, { cache: cachePorPrefixo });
  const faltas = doAcervo(peca) ? faltasDaCadeia(modulo) : [];
  if (faltas.length) {
    reprovadas.push({ peca, motivo: `CADEIA DA RECEITA INCOMPLETA\n${faltas.map((f) => `  ${f}`).join('\n')}\n  A tabela é a única fonte das medidas, e os passos precisam sair dela a cada leitura.` });
    return { reprovadas, esperando };
  }
  /* AS MEDIDAS DO PLANO CONTRA A TABELA. Os PONTOS saem da TABELA e não pegam a TABELA errada; a medida declarada em `PLANO.medidas`
     pega. Plano sem o campo não é conferido. */
  const doPlano = motivoDoPlanoDaReceita(medida.resultado.plano, modulo.TABELA, { peca });
  if (doPlano) { reprovadas.push({ peca, motivo: doPlano }); return { reprovadas, esperando }; }
  /* IDENTIDADE POR NOME. Id da malha, índice de array ou posição de passo não
     é identidade persistida; a regra que diz o que é id posicional mora em
     `procedural/nucleo/referencia-posicional.js`, e o gate que a cobrava saiu
     em 2026-08-17 com o acervo antigo e voltou aqui em 2026-10-25. */
  const passos = receita.PASSOS;
  const posicionais = ocorrenciasPosicionais(passos);
  if (posicionais.length) {
    reprovadas.push({
      peca,
      motivo: `${posicionais.length} REFERÊNCIA(S) POR ID POSICIONAL\n${rotularOcorrencias(posicionais).map((l) => `  ${l}`).join('\n')}`
        + '\n  Endereçe por nome: sel:{grupo|alias|origem|regiao|onde|porta}, origemId e publicarPorta.',
    });
    return { reprovadas, esperando };
  }
  /* A porta declarada precisa estar na forma: o resolvedor encaixa pela
     porta e nunca olha a malha. */
  /* A FORMA CONFERIDA É A DA EXECUÇÃO DA RECEITA, a mesma que o `descrever` acabou de medir e a bancada mostra, com TOPO, aliases e
     materiais (`executarReceita`). Até 2026-12-04 a guarda executava a receita de novo só com os passos e os PARAMS, e na lataria do
     carro essa execução saía com 68 órfãos e outra geometria contra 0 na peça: a porta, a face degenerada e a casca aberta eram
     conferidas numa forma que não era a da peça, e a execução extra custava uma execução inteira. */
  const forma = medida.resultado.neutro;
  const portas = conferirPortasNaForma(forma);
  if (portas.length) {
    reprovadas.push({ peca, motivo: `PORTA FORA DA FORMA\n${portas.map((a) => `  ${a.mensagem}`).join('\n')}` });
  }
  /* FACE DEGENERADA. A face que o adaptador do visor recusa (os cantos não definem plano) passava pelo `descrever` e só aparecia na bancada ou na
     exportação; a régua de malha usa o mesmo critério dele e a lista aqui, com a parte e os cantos de cada uma. */
  const degenerada = motivoDeFaceDegenerada(forma);
  if (degenerada) reprovadas.push({ peca, motivo: degenerada });
  const invertido = motivoDeTrianguloInvertido(forma);
  if (invertido) reprovadas.push({ peca, motivo: invertido });
  const corpos = medirCorpoAoAvesso(forma);
  const avesso = vereditoDoAvesso(peca, forma, undefined, corpos);
  /* os dois erros que passam em toda medição; `naRodada` os leva também ao `--acao` de quem modela */
  const calados = [avisoDoOcoFechado(corpos.ocos), avisoDeMedidaOmitida(passos)].filter(Boolean).map((motivo) => ({ peca, motivo, naRodada: true }));
  if (avesso.reprova) reprovadas.push({ peca, motivo: avesso.reprova });
  const aviso = avisoDeFaceSoNaPecaInteira(forma);
  const cruzada = avisoDeFaceCruzada(forma);
  /* o prefixo que dispensa a borda livre roda com o TOPO, os aliases e os materiais da receita, como a forma final */
  const entrada = entradaDaReceita(receita);
  const aberta = motivoDeCascaAberta(forma, passos, (prefixo) => nucleo(prefixo, entrada.PARAMS, entrada.TOPO, entrada.MATERIAIS, entrada.ESQUELETO, entrada.ALIASES, { registroOperacoes: REGISTRO_DA_RECEITA }));
  if (aberta) reprovadas.push({ peca, motivo: aberta });
  /* a porta de referência não é conferida contra a forma, e sai listada com o motivo */
  const referencias = portasDeReferencia(forma).map((r) => ({ peca, ...r }));
  return { reprovadas, esperando, avisos: [...(aviso ? [{ peca, motivo: aviso }] : []), ...(avesso.aviso ? [{ peca, motivo: avesso.aviso }] : []), ...(cruzada ? [{ peca, motivo: cruzada }] : []), ...calados], referencias, portasDePlano: portasDePlano(forma), cachePorPasso: medida.resultado.cachePorPasso ?? null };
}

/* As portas de plano da forma, em dado simples que atravessa o fio de trabalho e o veredito guardado: a conferência da contraparte
   da porta de referência pede as peças do objeto juntas, e roda depois da varredura peça a peça. */
export function portasDePlano(forma) {
  return [...(forma.portas ?? new Map())].filter(([, p]) => p.interface?.forma === 'plano')
    .map(([porta, p]) => ({ porta, ponto: [...p.interface.ponto], normal: [...p.interface.normal], deReferencia: p.deReferencia ? { motivo: p.deReferencia.motivo ?? null } : null }));
}

/* A PORTA DE REFERÊNCIA CONFERIDA CONTRA A CONTRAPARTE (plano dos consertos de ferramenta, fatia 6). A porta `deReferencia` sai da
   conferência na forma da própria peça, e o que a dispensa é a porta de plano de outra peça do mesmo objeto, no mesmo ponto e com a
   normal oposta (`conferirContrapartes`). O objeto é o primeiro trecho do nome (`sedan-chassi-e-lataria/vidros`); só se confere o
   objeto cujas peças do acervo estão todas na varredura, porque a contraparte pode estar numa peça não pedida, e o objeto com peça
   de veredito sem `portasDePlano` (guardado antes desta conferência) também fica de fora. `todas` é a lista do acervo. */
export function reprovadasDeContraparte(pecas, porPeca, { todas = pecasDoAcervo() } = {}) {
  const objetos = new Map();
  pecas.forEach((peca, i) => {
    const objeto = peca.split('/')[0];
    if (!objetos.has(objeto)) objetos.set(objeto, []);
    objetos.get(objeto).push({ peca, veredito: porPeca[i] });
  });
  const reprovadas = [];
  for (const [objeto, membros] of objetos) {
    const doAcervo = todas.filter((p) => p.split('/')[0] === objeto);
    if (doAcervo.some((p) => !membros.some((m) => m.peca === p))) continue;
    if (membros.some((m) => !Array.isArray(m.veredito?.portasDePlano))) continue;
    const entrada = membros.map(({ peca, veredito }) => ({ peca, neutro: { portas: new Map(veredito.portasDePlano.map((p) => [p.porta, { interface: { forma: 'plano', ponto: p.ponto, normal: p.normal }, deReferencia: p.deReferencia }])) } }));
    for (const achado of conferirContrapartes(entrada)) reprovadas.push({ peca: achado.peca, motivo: `PORTA DE REFERÊNCIA SEM CONTRAPARTE\n  ${achado.mensagem}\n  A porta de referência não é conferida na forma da peça; o que a dispensa é a porta de plano da outra peça do objeto, no mesmo ponto e com a normal oposta.` });
  }
  return reprovadas;
}

/* A VARREDURA REPARTE AS PEÇAS ENTRE OS PROCESSADORES. As peças do acervo não dependem umas das outras e a conta de cada
   uma é só CPU (a malha, a medida de contato, o núcleo de novo para as portas); sequencial, o acervo inteiro levava mais
   de dois minutos. Cada fio de trabalho pega a próxima peça da fila, e o resultado sai na ordem das peças, igual ao da
   varredura em fila única. Lista curta (a peça de ensaio de um teste, a rodada de uma peça) roda aqui mesmo, sem fio. */
const PECAS_PARA_REPARTIR = 6;

export async function conferirAcervo(pecas = pecasDoAcervo(), { fios = processosDaMaquina(), cachePorPrefixo = false } = {}) {
  /* o cache por prefixo só vale na varredura em fila única, que é a da rodada de uma peça; a repartida segue sem ele */
  const porPeca = pecas.length < PECAS_PARA_REPARTIR || fios < 2
    ? await sequencial(pecas, { cachePorPrefixo })
    : await repartida(pecas, fios);
  return {
    pecas,
    reprovadas: [...porPeca.flatMap((r) => r.reprovadas), ...reprovadasDeContraparte(pecas, porPeca)],
    esperando: porPeca.flatMap((r) => r.esperando),
    avisos: porPeca.flatMap((r) => r.avisos ?? []),
    referencias: porPeca.flatMap((r) => r.referencias ?? []),
    /* o cache por passo da primeira execução da peça (a da rodada de uma peça só): de onde recomeçou e o total de passos */
    cachePorPasso: porPeca.length === 1 ? porPeca[0].cachePorPasso ?? null : null,
  };
}

async function sequencial(pecas, opcoes = {}) {
  const resultados = [];
  for (const peca of pecas) resultados.push(await conferirPeca(peca, opcoes));
  return resultados;
}

function repartida(pecas, fios) {
  const resultados = new Array(pecas.length);
  let proxima = 0;
  let pendentes = pecas.length;
  return new Promise((resolver, rejeitar) => {
    const trabalhadores = [];
    const encerrar = (erro) => {
      for (const t of trabalhadores) t.terminate();
      if (erro) rejeitar(erro); else resolver(resultados);
    };
    const dar = (trabalhador) => {
      if (proxima >= pecas.length) { trabalhador.terminate(); return; }
      const indice = proxima; proxima += 1;
      trabalhador.indice = indice;
      trabalhador.postMessage({ peca: pecas[indice] });
    };
    for (let n = 0; n < Math.min(fios, pecas.length); n += 1) {
      const trabalhador = new Worker(fileURLToPath(import.meta.url), { workerData: { fioDaGuarda: true } });
      trabalhadores.push(trabalhador);
      trabalhador.on('message', (mensagem) => {
        if (mensagem.erro) { encerrar(new Error(`${pecas[trabalhador.indice]}: ${mensagem.erro}`)); return; }
        resultados[trabalhador.indice] = mensagem.resultado;
        pendentes -= 1;
        if (pendentes === 0) encerrar(null); else dar(trabalhador);
      });
      trabalhador.on('error', encerrar);
      dar(trabalhador);
    }
  });
}

/**
 * A guarda das peças pedidas pelo nome (`npm run guarda:acervo -- <peça>...`), com o cache (a execução guardada, o cache por prefixo, a
 * memória das medidas e o veredito guardado) salvo `--sem-cache`: `{ codigo, stdout, stderr }`, o que a linha de comando escreve. O
 * veredito de cada peça é pedido a `obterPeca` (`obter-peca.mjs`), a função única dos produtos da peça.
 */
export async function guardaDasPedidas(argv) {
  let lidos;
  try { lidos = lerArgumentosDaGuarda(argv); } catch (erro) { return { codigo: 2, stdout: '', stderr: `${erro.message}\n` }; }
  let stdout = '';
  let stderr = '';
  const todas = pecasDoAcervo();
  const pedidas = pecasPedidas(lidos.pedidas, todas);
  const desconhecidas = pedidas.filter((p) => !todas.includes(p));
  if (desconhecidas.length) {
    return { codigo: 1, stdout, stderr: `guarda:acervo — não conheço ${desconhecidas.join(', ')}. As peças têm o nome da pasta em procedural/pecas/, como furgao-realista ou braco-robotico/ombro, e braco-robotico vale por todas as peças dele.\n` };
  }
  /* com nomes, a guarda usa o cache (a execução guardada e o cache por prefixo), como a ferramenta das rodadas; `--sem-cache` o desliga */
  const cache = lidos.comCache;
  const { obterPeca } = await import('../obter-peca.mjs');
  const porPeca = [];
  for (const peca of pedidas) porPeca.push((await obterPeca(peca, ['guarda'], { cache })).guarda);
  const reprovadas = [...porPeca.flatMap((r) => r.reprovadas), ...reprovadasDeContraparte(pedidas, porPeca)];
  const esperando = porPeca.flatMap((r) => r.esperando);
  const avisos = porPeca.flatMap((r) => r.avisos ?? []);
  const referencias = porPeca.flatMap((r) => r.referencias ?? []);
  /* O contorno que não diz de onde veio a imagem (origem-dos-contornos.mjs) reprova junto, só o dos objetos pedidos. */
  const objetos = new Set(pedidas.map((p) => `procedural/pecas/${p.split('/')[0]}/`));
  for (const { arquivo, motivo } of contornosSemOrigem()) if ([...objetos].some((o) => arquivo.startsWith(o))) reprovadas.push({ peca: arquivo, motivo: `  ${motivo}` });
  for (const { peca, motivo } of avisos) stdout += `guarda:acervo — ${peca} AVISO\n${motivo}\n\n`;
  for (const r of referencias) stdout += `${linhaDaReferencia(r)}\n`;
  for (const { peca, motivo } of reprovadas) stderr += `guarda:acervo — ${peca} REPROVOU\n${motivo}\n\n`;
  for (const e of esperando) stdout += `${linhaDaEspera(e)}\n`;
  if (reprovadas.length) return { codigo: 1, stdout, stderr };
  stdout += `guarda:acervo ok — ${pedidas.join(', ')} (só as pedidas; o acervo inteiro roda sem nome, nos gates).\n`;
  return { codigo: 0, stdout, stderr };
}

export const linhaDaEspera = ({ peca, montagem, instancia }) => `guarda:acervo — ${peca} planejada, sem geometria: ${montagem ? `espera a etapa '${instancia}' de ${montagem}` : 'espera a modelagem'}.`;

export const linhaDaReferencia = ({ peca, porta, motivo }) => `guarda:acervo — ${peca}: a porta '${porta}' é de referência, fora da forma de propósito, e não foi conferida contra ela: ${motivo}`;

/* O lado do fio: recebe o nome de uma peça, confere e devolve o resultado. */
if (!isMainThread && workerData?.fioDaGuarda) {
  parentPort.on('message', async ({ peca }) => {
    try { parentPort.postMessage({ resultado: await conferirPeca(peca) }); }
    catch (erro) { parentPort.postMessage({ erro: erro?.stack ?? String(erro) }); }
  });
}

/* As bandeiras que a guarda conhece. A que ela não conhece é recusada com a lista das válidas: `--sem-cache` passou em silêncio quando a guarda ainda
   não a lia, e quem a digitou achou que rodava do zero. */
export const BANDEIRAS_DA_GUARDA = {
  '--ajuda': 'mostra este uso e sai',
  '--sem-cache': 'só com nomes de peça: confere executando a receita do zero, sem a execução guardada em tmp/cache-de-medida/ nem o estado guardado em tmp/cache-por-prefixo/',
  '--com-cache': 'só com nomes de peça: usa o cache, que já é o padrão com nomes (a execução guardada e o estado guardado em tmp/cache-por-prefixo/); o resultado é o mesmo da execução do zero',
};

export function lerArgumentosDaGuarda(argumentos) {
  const bandeiras = argumentos.filter((a) => a.startsWith('-'));
  const desconhecidas = bandeiras.filter((b) => !(b in BANDEIRAS_DA_GUARDA));
  if (desconhecidas.length) {
    throw new Error(`guarda:acervo — bandeira desconhecida: ${desconhecidas.join(', ')}.\n  As válidas são:\n${Object.entries(BANDEIRAS_DA_GUARDA).map(([b, d]) => `    ${b}  ${d}`).join('\n')}`);
  }
  if (bandeiras.includes('--sem-cache') && bandeiras.includes('--com-cache')) throw new Error('guarda:acervo — --sem-cache e --com-cache se contradizem; peça uma só.');
  const pedidas = argumentos.filter((a) => !a.startsWith('-'));
  if (bandeiras.includes('--com-cache') && !pedidas.length && !bandeiras.includes('--ajuda')) throw new Error('guarda:acervo — --com-cache só vale com nomes de peça (a varredura do acervo inteiro roda sempre do zero); passe o nome da peça, como carro-quadrado/lataria.');
  return { pedidas, ajuda: bandeiras.includes('--ajuda'), comCache: !bandeiras.includes('--sem-cache') };
}

/* o principal sem `await` no topo do módulo: `obterPeca` importa este módulo, e a importação esperaria a avaliação dele */
if (isMainThread && process.argv[1] && process.argv[1].endsWith('guarda-acervo.mjs')) (async () => {
  let lidos;
  try { lidos = lerArgumentosDaGuarda(process.argv.slice(2)); } catch (erro) { console.error(erro.message); process.exit(2); }
  if (lidos.ajuda) {
    console.log('Uso: npm run guarda:acervo [-- <peça>... [--com-cache|--sem-cache]]   (node tools/modelar/guardas/guarda-acervo.mjs [<peça>...] [--com-cache|--sem-cache] [--ajuda])\n'
      + '  Sem nome, mede o acervo inteiro de procedural/pecas/ e sai com código 1 se alguma peça reprovar (os gates rodam assim, sempre do zero).\n'
      + "  Com nomes, confere só essas peças, pelo nome da pasta, como 'furgao-realista' ou 'braco-robotico/ombro' ('braco-robotico' vale por todas as peças dele), com o cache: a execução\n"
      + '  da receita é a mesma que a bancada e o descrever leem (tmp/cache-de-medida/) enquanto as fontes não mudam, e a que muda recomeça\n'
      + '  do estado guardado em tmp/cache-por-prefixo/; o veredito é o da execução inteira, aberturas e órfãos incluídos. --sem-cache executa do zero.\n'
      + `${Object.entries(BANDEIRAS_DA_GUARDA).map(([b, d]) => `  ${b}  ${d}`).join('\n')}\n`
      + '  Bandeira desconhecida sai com código 2 e a lista das válidas.\n'
      + '  Cada recusa sai no stderr com a peça e o motivo; peça planejada sem geometria sai no stdout como esperando a etapa.');
    process.exit(0);
  }
  /* Com nomes de peça, a guarda confere só elas. Quem modela uma peça pagava a varredura do acervo inteiro (110 s, 56 peças)
     a cada medida, para saber da sua (achado de 2026-11-05). Sem nome, é a varredura inteira, que os gates rodam. */
  const { pedidas } = lidos;
  if (pedidas.length) {
    /* com um residente vivo desta cópia e deste código, o pedido vai a ele (`residente.mjs`); sem ele, ou se ele recusa, roda aqui */
    const { pedirAoResidente } = await import('../residente.mjs');
    const r = await pedirAoResidente('guarda', process.argv.slice(2)) ?? await guardaDasPedidas(process.argv.slice(2));
    process.stdout.write(r.stdout);
    process.stderr.write(r.stderr);
    process.exit(r.codigo);
  }
  const { pecas, reprovadas, esperando, avisos, referencias } = await conferirAcervo();
  if (pecas.length === 0) {
    if (!vazioDeclarado()) {
      console.error(`guarda:acervo — o acervo está vazio e nada foi medido.\n`
        + `  Se ficar sem peça é o estado pretendido, declare em '${DECLARACAO_DE_VAZIO}'\n`
        + '  dentro da pasta do acervo, dizendo por que e o que entra a seguir.\n'
        + '  Sem essa declaração, listagem quebrada e acervo vazio são a mesma varredura.');
      process.exit(1);
    }
    console.log(`guarda:acervo ok — acervo sem peça, declarado em ${DECLARACAO_DE_VAZIO}.`);
    process.exit(0);
  }
  if (vazioDeclarado()) {
    console.error(`guarda:acervo — ${DECLARACAO_DE_VAZIO} diz que o acervo está vazio,`
      + ` e há ${pecas.length} peça(s): ${pecas.join(', ')}.\n`
      + '  Apague a declaração.');
    process.exit(1);
  }
  for (const { arquivo, motivo } of contornosSemOrigem()) reprovadas.push({ peca: arquivo, motivo: `  ${motivo}` });
  for (const { peca, motivo } of reprovadas) {
    console.error(`guarda:acervo — ${peca} REPROVOU\n${motivo}\n`);
  }
  for (const { peca, motivo } of avisos) console.log(`guarda:acervo — ${peca} AVISO\n${motivo}\n`);
  for (const r of referencias) console.log(linhaDaReferencia(r));
  for (const e of esperando) console.log(linhaDaEspera(e));
  if (reprovadas.length) process.exit(1);
  const medidas = pecas.filter((peca) => !esperando.some((e) => e.peca === peca));
  console.log(`guarda:acervo ok — ${medidas.length} peça(s) medida(s)`
    + `${esperando.length ? `; ${esperando.length} planejada(s) esperando a etapa` : ''}.`);
})();
