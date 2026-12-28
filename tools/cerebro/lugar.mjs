#!/usr/bin/env node
/* lugar.mjs — em que lugar do mapa do Cérebro a peça está, e a ficha desse lugar.
 *
 * Aplica as 13 regras de `docs/modelar/cerebro/README.md` na ordem, valendo a primeira que casa. Só lê fatos gravados na pasta da peça: as
 * leituras são as de `fluxo-do-objeto.mjs`, `leitura-das-rodadas.mjs` e `rodada-de-modelagem.mjs`, e nada é medido. O `PLANO` mora num
 * módulo JavaScript, e por isso a receita é importada; a regra 7 lê a lista de passos, sem executá-los. O relógio não entra: a mesma
 * pasta dá a mesma resposta, byte a byte.
 *
 * A peça de partes (`montagem.json` e `partes/`): o alinhamento e as referências se leem na raiz, e as regras 6 a 10 percorrem as partes
 * que a montagem cita, na ordem das `etapas` dela. O foco é a parte em que a regra casou.
 *
 * As etapas `montar` e `exportar` e as bordas se leem em `montar-e-exportar.mjs`. Sem peça, a resposta é a borda `fora-do-mapa`; a pasta com
 * um JSON que não se lê é `situacao-irregular`, com o nome do arquivo.
 *
 * O nome sem pasta não é lugar: é recusado com os nomes parecidos, e com `--nova` responde pela regra 2. Com `--familia`, a ficha é a da peça
 * que um gerador faz; depois, `gerador.mjs` lê isso da receita, e a peça passa a gerar e a medir sem o aceite do alinhamento.
 *
 * Em `modelar-parte`, a ficha do modelador termina com a folha de cada técnica da parte em foco, e `--parte` a pede para outra parte da mesma receita.
 * `--parte` também a traz em `criticar`, enquanto a receita de hoje não tem rodada: a medida pode reprovar uma parte que já tem passo.
 *
 * Com `--trabalho`, a resposta é a ficha de um trabalho que não é peça, de `docs/modelar/cerebro/trabalhos/`. É a única entrada do repositório.
 *
 * Uso: npm run lugar -- [<peça> | --trabalho=<trabalho>] [--nova [--familia=<id>]] [--papel=<papel>] [--parte=<parte>] [--json] [--ajuda] */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { aceitesVigentes } from '../../src/autoria/etapas-pela-impressao.js';
import { proximaAcao } from '../../src/autoria/laco-de-modelagem.js';
import { normalizarPlanoDeModelagem } from '../../src/autoria/plano-de-modelagem.js';
import { rodadaFechou } from '../../src/autoria/veredito-de-forma.js';
import { distanciaDeEdicao, lerArgumentos } from '../modelar/argumentos.mjs';
import { lerAlinhamento, lerDeclaracaoSemRodada, lerReferencias } from '../modelar/fluxo-do-objeto.mjs';
import { importarReceita, receitaDoModulo } from '../modelar/importar-receita.mjs';
import { comandoDaDecisao, efeitoTexto, lerDecisoesDaPessoa, lerRodadas, receitaConferida } from '../modelar/leitura-das-rodadas.mjs';
import { papeisDasReferencias, pastaDasReferencias } from '../modelar/objeto.mjs';
import { semAvisos } from '../modelar/relatorio-da-medida.mjs';
import { resolverCaminhoReceita } from '../modelar/resolver-caminho-receita.mjs';
import { decisaoSobreAsParadas, impressaoDasFontes } from '../modelar/rodada-de-modelagem.mjs';
import { linhasDasEscolhas, escolhaEmAberto as esbocoEmAberto } from './escolha-de-forma.mjs';
import { apoiosSemMede, fechamentosDasReferencias, imagensNaFicha, imagensSemPapel, linhasDosPapeis } from './imagens.mjs';
import { faltaParaOCritico, fichaDaReferencia, janelasDaReferencia, pontoDaReferencia, soOPasso } from './referencia.mjs';
import { daMontagemEDaExportacao, faltaExportar, ilegiveisDe, lerMontagemConferida, pontoDeMontar, pontoIrregular } from './montar-e-exportar.mjs';
import { contratoDaFamilia, faltaDoPedido, geradorDaPeca, linhasDoGerador, rodadaJulgada, textoDoPedido } from './gerador.mjs';
import { folhasDaParte } from './tecnicas.mjs';
import { linhasDoProjeto, linhasDosRegistros } from './estado-do-projeto.mjs';

export const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));
export const PASTA_DAS_FICHAS = 'docs/modelar/cerebro/etapas';
/** Os trabalhos que não são peça, cada um com a sua ficha em `PASTA_DOS_TRABALHOS`. */
export const PASTA_DOS_TRABALHOS = 'docs/modelar/cerebro/trabalhos';
export const TRABALHOS = Object.freeze(['plano', 'defeito', 'documentar', 'pesquisar']);
export const PAPEIS = Object.freeze(['quem-conduz', 'modelador', 'critico', 'desenhista']);
/* `peca` e `foco` entram nos comandos da ficha, para ela nunca citar o nome de outra peça. */
export const JANELAS = Object.freeze({ estado: '{{estado-do-foco}}', decisoes: '{{decisoes-em-vigor}}', peca: '{{peca}}', foco: '{{foco}}', receita: '{{receita}}', despacho: '{{despacho}}', folhas: '{{folhas}}', encaixe: '{{encaixe}}', variasPecas: '{{varias-pecas}}', gerador: '{{gerador}}', familia: '{{familia}}', instancia: '{{instancia}}',
  imagem: '{{imagem}}', base: '{{base}}', gerar: '{{gerar}}', registrar: '{{registrar}}', pacote: '{{pacote}}', desenho: '{{desenho}}', roteiro: '{{roteiro}}', esboco: '{{esboco}}',
  comando: '{{comando-da-decisao}}', ajuste: '{{ajuste}}',
  montagem: '{{montagem}}', fixar: '{{fixar}}', mudar: '{{mudar}}' });

/* A ficha de cada lugar, os papéis que ele serve e a ficha do papel, onde o que se entrega muda. A regra 3 tem ficha própria, a curta. */
const FICHAS = Object.freeze({
  alinhar: { arquivo: 'alinhar.md', papeis: ['quem-conduz'] },
  /* a ficha de `referencia` muda também com o passo, que `referencia.mjs` lê */
  referencia: { papeis: ['quem-conduz', 'desenhista', 'critico'] },
  'escolher-forma': { arquivo: 'escolher-forma.md', papeis: ['quem-conduz'] },
  'modelar-parte': { arquivo: 'modelar-parte.md', papeis: ['quem-conduz', 'modelador'], doPapel: { 'quem-conduz': 'modelar-parte-conduzir.md' } },
  /* a ficha do crítico é o `pedido.md` do pacote, que mora fora da pasta da peça, e por isso não sai daqui */
  criticar: { arquivo: 'criticar.md', papeis: ['quem-conduz'] },
  decidir: { arquivo: 'decidir.md', papeis: ['quem-conduz'] },
  'absorver-ajuste': { arquivo: 'absorver-ajuste.md', papeis: ['quem-conduz'] },
  montar: { arquivo: 'montar.md', papeis: ['quem-conduz'] },
  exportar: { arquivo: 'exportar.md', papeis: ['quem-conduz'] },
  fechada: { arquivo: 'fechada.md', papeis: ['quem-conduz'] },
  'situacao-irregular': { arquivo: 'situacao-irregular.md', papeis: ['quem-conduz'] },
});
const FICHA_DA_REGRA = Object.freeze({ 3: 'alinhar-aceite.md' });
/* as etapas em que a peça de gerador tem ficha própria */
const FICHA_DE_GERADOR = Object.freeze({ alinhar: 'alinhar-gerador.md', criticar: 'criticar-gerador.md', decidir: 'decidir-gerador.md' });
/* O que a ficha de `modelar-parte` ganha na peça de montagem: a seção do encaixe que cabe ao papel, do arquivo que a porta entrega inteiro. */
const ENCAIXE = 'docs/modelar/cerebro/encaixe-entre-pecas.md';
/* O que a ficha de `alinhar` ganha quando a pasta já tem as peças do objeto. */
const VARIAS_PECAS = ['docs/modelar/cerebro/alinhar-quando-serve.md', 'O objeto de várias peças'];
const SECAO_DO_ENCAIXE = Object.freeze({ modelador: 'A porta, de quem modela', 'quem-conduz': 'A posição e o vínculo, de quem conduz' });

const NOME_DE_PECA = /^[a-z0-9][a-z0-9-]*$/;
const IMPRESSAO = /^sha256:[0-9a-f]{64}$/;
/* A data futura do `por` só se recusa contra um relógio, e aqui não há relógio: quem a cobra é o gate `rodadas:check`. O dia não é o último
   do ano 9999 porque a conferência soma 14 horas, e o ano 10000 se escreve de outro jeito e inverteria a comparação. */
const SEM_RELOGIO = '9999-12-01T00:00:00.000Z';
const primeiraLinha = (t) => String(t).split('\n')[0];
const ehPasta = (p) => existsSync(p) && statSync(p).isDirectory();
const nomesDe = (p, termina) => (ehPasta(p) ? readdirSync(p).filter((n) => n.endsWith(termina)).sort() : []);
function lerJson(arquivo, raiz) {
  try { return JSON.parse(readFileSync(arquivo, 'utf8')); } catch (erro) {
    throw new Error(`${relative(raiz, arquivo)}: recebido um texto que não é JSON (${primeiraLinha(erro.message)}); esperado um objeto JSON. Corrija o arquivo.`);
  }
}

/* O PLANO da receita e o que ela declara ao lado: `{ plano, ordem, destino, defeito, contatos, separados, partesSemPasso, passoDaParte }`. `ordem` são os nomes das partes como a receita os declara, porque a forma
   canônica os ordena por letra. */
async function lerPlano(arquivo) {
  let cru;
  let receita;
  let modulo;
  try {
    modulo = await importarReceita(arquivo);
    receita = receitaDoModulo(modulo);
    cru = modulo.PLANO ?? receita?.PLANO;
  } catch (erro) { return { plano: null, ordem: [], destino: null, defeito: `a receita não importa (${primeiraLinha(erro?.message ?? erro)})` }; }
  if (cru === undefined || cru === null) return { plano: null, ordem: [], destino: null, defeito: 'a receita não declara o PLANO' };
  try {
    const plano = normalizarPlanoDeModelagem(cru);
    const destino = plano.destino ?? null;
    const ordem = cru.partes.map((p) => p.nome.trim());
    return { plano, ordem, destino, defeito: null, contatos: receita?.contatos ?? [], separados: receita?.separados ?? [], declaraOrigens: Boolean(receita?.ORIGENS),
      partesSemPasso: () => partesSemPasso(receita, ordem), passoDaParte: (nome) => receita.PASSOS.find((p) => p?.[1]?.nome === nome)?.[1] ?? null, portas: () => portasDaReceita(receita), origem: () => origemDaReceita(receita),
      passos: () => receita.PASSOS, derivado: () => modulo.derivar?.(receita.PARAMS) };
  } catch (erro) { return { plano: null, ordem: [], destino: null, defeito: `o PLANO está incompleto (${primeiraLinha(erro.message)})` }; }
}

/* A origem que o `TOPO` declara. Ele pode ser calculado, e o cálculo que falha não esconde a ficha. */
function origemDaReceita(receita) { try { const { origem } = receita.TOPO; return typeof origem === 'string' && origem.trim() ? origem.trim() : null; } catch { return null; } }

/* As partes do PLANO que nenhum passo nomeia. O passo `parte` dá o nome à parte, e a parte que é região de uma chapa o recebe de
   `divisaoPorContorno`, no mesmo argumento `nome`. Ler os passos os gera, o que numa lataria leva segundos: por isso só a regra 7 chama. */
function partesSemPasso(receita, ordem) {
  const passos = receita?.PASSOS;
  if (!Array.isArray(passos)) throw new Error('a receita não tem PASSOS em lista');
  const nomeadas = new Set(passos.map((p) => p?.[1]?.nome));
  return ordem.filter((nome) => !nomeadas.has(nome));
}

/* As portas que os passos publicam, lidas da lista de PASSOS sem executá-los: `{ id, parte, interface }`. A parte é a do passo `parte` que cita a
   mesma origem, direto ou pelo alias; a origem que nenhum cita (a que uma booleana consumiu) sai como `op:id`. As medidas são as declaradas no
   passo, em metro, na origem da peça. */
function portasDaReceita(receita) {
  const passos = receita?.PASSOS ?? [];
  const aliases = new Map(receita?.ALIASES ?? []);
  const cita = (sel, de, vistos = []) => {
    if (sel === null || typeof sel !== 'object') return false;
    if (sel.op === de.op && sel.id === de.id) return true;
    if (typeof sel.alias === 'string' && aliases.has(sel.alias) && !vistos.includes(sel.alias)) return cita(aliases.get(sel.alias), de, [...vistos, sel.alias]);
    return Object.values(sel).some((x) => cita(x, de, vistos));
  };
  return passos.filter(([op] = []) => op === 'publicarPorta').map(([, a]) => ({
    id: a.id ?? a.nome, interface: a.interface ?? null,
    parte: passos.find(([op, b] = []) => op === 'parte' && cita(b?.sel, a.de ?? {}))?.[1].nome ?? null, origem: `${a.de?.op}:${a.de?.id}`,
  }));
}

/* Os fatos de uma receita e das rodadas dela. `instancias` são as da montagem que a citam, e vazia na peça avulsa. */
async function lerUnidade(ref, receita, instancias) {
  const unidade = { ref, receita, instancias };
  if (!receita) return unidade;
  const pasta = dirname(receita);
  const pastaRodadas = join(pasta, 'rodadas');
  const rodadas = lerRodadas(ref, { pasta: pastaRodadas });
  const fontes = impressaoDasFontes(receita);
  const ultima = rodadas.at(-1) ?? null;
  /* a rodada de antes de `receita.fontes` só guardou a impressão do texto do receita.js */
  const deHoje = ultima?.receita?.fontes || !fontes.composta ? fontes.sha256 : impressaoDoTexto(receita);
  return {
    ...unidade, pasta, pastaRodadas, rodadas, ultima,
    ...await lerPlano(receita),
    impressao: fontes.sha256,
    /* a que mudou só no texto, com a conferência gravada, segue sendo a da rodada */
    igualADaRodada: Boolean(ultima) && ((ultima.receita?.fontes ?? ultima.receita?.sha256) === deHoje || receitaConferida(pastaRodadas, ultima, fontes.sha256)),
    declaracao: lerDeclaracaoSemRodada(pastaRodadas, fontes.sha256, { agora: SEM_RELOGIO }),
    paradas: decisaoSobreAsParadas(ref, { pasta: pastaRodadas }),
    decisoes: lerDecisoesDaPessoa(ref, { pasta: pastaRodadas }),
  };
}

function impressaoDoTexto(arquivo) { return `sha256:${createHash('sha256').update(readFileSync(arquivo, 'utf8')).digest('hex')}`; }

/** Os fatos gravados da peça, lidos uma vez, sobre os quais as regras respondem. */
export async function lerFatos(peca, { raiz = REPO } = {}) {
  if (!NOME_DE_PECA.test(peca ?? '')) throw new Error(`'${peca}' não é nome de peça; esperado o nome da pasta em procedural/pecas/, em minúsculas, dígitos e hífen, como garrafa-de-vidro. A parte se lê pela peça dela.`);
  const pasta = join(raiz, 'procedural/pecas', peca);
  const fatos = { peca, raiz, pasta, existe: ehPasta(pasta), montagem: null, unidades: [], aceites: new Map(), gerador: null, foraDoGerador: null };
  if (!fatos.existe) return fatos;
  fatos.alinhamento = lerAlinhamento(pasta);
  fatos.referencias = lerReferencias(pasta);
  fatos.pastaDasReferencias = pastaDasReferencias(pasta);
  fatos.papeis = papeisDasReferencias(fatos.pastaDasReferencias);
  const receitaDe = (ref) => { try { return resolverCaminhoReceita(ref, { raiz }); } catch { return null; } };
  fatos.pecasEmPartes = ehPasta(join(pasta, 'partes'));
  if (existsSync(join(pasta, 'montagem.json'))) {
    fatos.montagem = lerJson(join(pasta, 'montagem.json'), raiz);
    const registro = join(pasta, 'montagem.etapas.json');
    const eventos = existsSync(registro) ? lerJson(registro, raiz) : null;
    if (eventos) fatos.aceites = aceitesVigentes(eventos);
    /* a ordem das `etapas`, e depois as instâncias que elas não citam */
    const instancias = (fatos.montagem.instancias ?? []).filter((i) => i?.alvo?.tipo === 'peca');
    const etapas = fatos.montagem.etapas ?? [];
    const naOrdem = [...etapas.flatMap((id) => instancias.filter((i) => i.id === id)), ...instancias.filter((i) => !etapas.includes(i.id))];
    for (const ref of new Set(naOrdem.map((i) => i.alvo.ref))) {
      fatos.unidades.push(await lerUnidade(ref, receitaDe(ref), naOrdem.filter((i) => i.alvo.ref === ref).map((i) => i.id)));
    }
    lerMontagemConferida(fatos, eventos, (arquivo) => lerJson(arquivo, raiz));
  } else if (!fatos.pecasEmPartes && existsSync(join(pasta, 'receita.js'))) {
    fatos.unidades.push(await lerUnidade(peca, join(pasta, 'receita.js'), []));
  }
  ({ contrato: fatos.gerador, motivo: fatos.foraDoGerador } = await geradorDaPeca(fatos));
  return fatos;
}

/* ---- as regras: cada uma devolve `{ lugar, foco?, parte?, falta }` quando casa, e null quando não ---- */

const naPeca = (lugar, falta) => ({ lugar, falta });
const naUnidade = (lugar, u, falta, parte = null) => ({ lugar, foco: u.ref, parte, falta });
/* A regra que se aplica a cada parte, na ordem da montagem, ou à receita única. */
const porUnidade = (casa) => (f) => { for (const u of f.unidades) { const r = casa(u, f); if (r) return r; } return null; };
const fechou = (u) => Boolean(u.ultima.medidas.passou && u.ultima.veredito && rodadaFechou(u.ultima.veredito).fechou);
/* O dia que o texto "quem, AAAA-MM-DD: palavras" traz; vazio no aceite antigo sem data, que assim não vence nada. */
const diaDe = (texto) => /,\s*(\d{4}-\d{2}-\d{2})\s*:/.exec(texto ?? '')?.[1] ?? '';
/* A declaração sem rodada responde pela receita de hoje enquanto nenhuma rodada é dela. A mudança ou a pausa que a pessoa pede depois de declarar
   mora na própria declaração: a ordem entre as duas sai do arquivo, e não da data. */
const declarada = (u) => Boolean(u.declaracao?.valida) && !u.igualADaRodada;
const decisaoGravada = (u) => (declarada(u) ? u.declaracao.decisao : u.decisoes?.find((d) => d.rodada === u.ultima?.numero)) ?? null;
/* O aceite dado à receita que a rodada julgou vale para a que mudou só no texto, com a conferência da rodada gravada e a da montagem ainda por fazer. */
const aceiteDaRodada = (u, f, i) => { const a = u.igualADaRodada ? f.aceitesVelhos?.get(i) : null; return a?.fontes?.receita === (u.ultima?.receita?.fontes ?? u.ultima?.receita?.sha256) ? a : null; };
/* A decisão da pessoa sobre a receita: a gravada, ou o aceite vigente de uma instância na montagem. Com os dois, vale o de dia mais novo; no
   mesmo dia, a gravada, porque o pedido de mudança perdido sai mais caro do que o aceite que se grava de novo com `--substituir`. */
function decisaoDaPessoa(u, f) {
  const gravada = decisaoGravada(u);
  const aceites = u.instancias.map((i) => f.aceites.get(i) ?? aceiteDaRodada(u, f, i)).filter(Boolean).map((a) => diaDe(a.por));
  if (!aceites.length || (gravada && !aceites.some((dia) => dia > diaDe(gravada.decisao)))) return gravada;
  return { efeito: 'aceita' };
}
const semRodadaPorDecisao = (u) => declarada(u) && ['aceita', undefined].includes(decisaoGravada(u)?.efeito);
/* Na peça de gerador, dispensar a rodada não é aceitar a forma, porque ninguém aceitou nada antes: falta a decisão que diz `aceita`. */
const semAFormaAceita = (u, f) => Boolean(f.gerador) && decisaoGravada(u)?.efeito !== 'aceita';
const vaiComDefeito = (u, f) => Boolean(f.gerador && u.ultima.medidas.passou && rodadaJulgada(u));
/* A nota e os defeitos em aberto; quando a receita mudou depois do crítico, de que rodada é a imagem que ele julgou. */
function notaDaJulgada(u) {
  const { numero, veredito } = rodadaJulgada(u);
  const antes = numero === u.ultima.numero ? '' : `; a imagem julgada é a da rodada ${numero}, de antes da correção, e a de hoje o crítico não viu`;
  return `nota ${veredito.nota} e ${veredito.defeitos.length} defeito(s) apontado(s) pelo crítico${antes}`;
}
const comandoDoFoco = (u) => (declarada(u) ? comandoDaDecisao(u.ref, '').replace(/ --rodada $/, '') : comandoDaDecisao(u.ref, u.ultima.numero));
const quandoDecidiu = (u) => (declarada(u) ? 'depois de declarar a receita sem rodada' : `na rodada ${u.ultima.numero}`);
const ausentesDaRodada = (u) => { const entregues = new Set((u.ultima.partes ?? []).map((p) => p.nome)); return u.ordem.filter((nome) => !entregues.has(nome)); };
const defeitosDaParte = (u, parte) => (u.ultima?.veredito?.defeitos ?? []).filter((d) => d.parte === parte);
/* As partes que a medida reprovada diz prometidas no PLANO e sem face, no texto que o `descrever` escreve. */
function semGeometria(u) {
  if (u.ultima.medidas.passou) return [];
  const nomes = /PROMETIDA\(S\) E NÃO ENTREGUE\(S\)\s*O plano de modelagem declara: ([^\n]+)\./.exec(u.ultima.medidas.relatorio ?? '')?.[1].split(', ') ?? [];
  return u.ordem.filter((nome) => nomes.includes(nome));
}
const naoConfere = (u) => (u.ultima?.partes ?? []).filter((p) => p.confere === false);
const cita = (nomes) => nomes.map((n) => `\`${n}\``).join(', ');

function contradicao(f) {
  const p = pontoIrregular(f);
  if (!p) return null;
  return p.u ? naUnidade('situacao-irregular', p.u, p.falta) : naPeca('situacao-irregular', p.falta);
}

function alinhamentoIncompleto(f) {
  if (!f.existe) return naPeca('alinhar', `a pasta procedural/pecas/${f.peca}, que npm run receita:esqueleto cria`);
  if (f.pecasEmPartes && !f.montagem) return naPeca('alinhar', 'o montagem.json, que cita as peças de partes/ na ordem de montagem');
  if (!f.unidades.length) return naPeca('alinhar', f.montagem ? 'as peças do objeto nas `instancias` do montagem.json' : 'o receita.js com o PLANO');
  const semPlano = f.unidades.find((u) => !u.plano);
  if (semPlano) return naUnidade('alinhar', semPlano, semPlano.receita ? `o PLANO completo: ${semPlano.defeito}` : `a receita de ${semPlano.ref}, que o montagem.json cita`);
  if (f.alinhamento.aceite) return null;
  /* o que a pessoa vai aceitar tem de estar escrito antes de ela aceitar; depois do aceite, a peça antiga não volta por isso */
  const semTecnicas = f.unidades.map((u) => ({ u, partes: u.plano.partes.filter((p) => !p.tecnicas).map((p) => p.nome) })).filter((x) => x.partes.length);
  const semPapel = imagensSemPapel(f);
  const semMede = apoiosSemMede(f);
  const falta = [...(f.gerador ? faltaDoPedido(f) : f.alinhamento.falta), ...(semPapel.length ? [`o papel de ${cita(semPapel)} em referencias/papeis.json`] : []), ...(semMede.length ? [`o campo \`mede\` do apoio ${cita(semMede)} em referencias/papeis.json, com as medidas que só ele mostra, ou []`] : []), ...semTecnicas.map(({ u, partes }) => `o campo \`tecnicas\` de ${cita(partes)}${f.montagem ? ` em ${u.ref}` : ''}`)];
  if (!falta.length) return null;
  return semTecnicas.length ? naUnidade('alinhar', semTecnicas[0].u, falta.join('; ')) : naPeca('alinhar', falta.join('; '));
}

/* a peça de gerador não tem o que aceitar antes da imagem; a regra 9 cobra o aceite da forma */
const semAceite = (f) => (f.alinhamento.aceite || f.gerador ? null : naPeca('alinhar', 'só o aceite da pessoa ao alinhamento, na seção "Aceite" do ALINHAMENTO.md'));

const semReferencia = (f) => { const p = pontoDaReferencia(f); return p ? naPeca('referencia', p.falta) : null; };

function escolhaEmAberto(f) {
  const e = esbocoEmAberto(f);
  return e ? naPeca('escolher-forma', `a escolha da pessoa, no campo "escolha" de ${e.arquivo}`) : null;
}

function ajusteSolto(u, f) {
  const [nome] = ajustesSoltos(u, f);
  return nome ? naUnidade('absorver-ajuste', u, `o ajuste rodadas/ajustes/${nome} na receita, com o hash dela no campo "absorvidoPor"`) : null;
}
const ajustesSoltos = (u, f) => nomesDe(join(u.pastaRodadas, 'ajustes'), '.json').filter((nome) => !IMPRESSAO.test(lerJson(join(u.pastaRodadas, 'ajustes', nome), f.raiz)?.absorvidoPor ?? ''));

function parteSemPasso(u, f) {
  /* a pausa da pessoa sobre a receita de hoje vale antes da parte que falta: a regra 9 responde por ela */
  if ((u.igualADaRodada || declarada(u)) && decisaoDaPessoa(u, f)?.efeito === 'pausa') return null;
  let partes;
  try { partes = u.partesSemPasso(); } catch (erro) { return naUnidade('modelar-parte', u, `a lista de PASSOS da receita, que não se deixa ler (${primeiraLinha(erro.message)})`); }
  return partes.length ? naUnidade('modelar-parte', u, `o passo que dá o nome à parte na receita${partes.length > 1 ? `; sem passo também ${cita(partes.slice(1))}` : ''}`, partes[0]) : null;
}

export function semJulgamento(u, f) {
  /* declarada, não falta julgar a receita, ainda que a pessoa peça mudança ou pausa depois */
  if (declarada(u)) return null;
  if (!u.ultima) return naUnidade('criticar', u, 'a primeira rodada da receita, com o veredito do crítico');
  const julgada = f.gerador ? rodadaJulgada(u) : null;
  if (!u.igualADaRodada && julgada) return naUnidade('criticar', u, `a rodada da receita de hoje com a medida aprovada, sem crítico novo: ela mudou desde a rodada ${u.ultima.numero}, e a imagem julgada é a da rodada ${julgada.numero}`);
  if (!u.igualADaRodada) return naUnidade('criticar', u, `a rodada da receita de hoje: ela mudou desde a rodada ${u.ultima.numero}, a última gravada`);
  if (u.ultima.medidas.passou && !u.ultima.veredito && !julgada && !decisaoDaPessoa(u, f)) return naUnidade('criticar', u, `o veredito do crítico sobre a rodada ${u.ultima.numero}, que passou nas medidas`);
  return null;
}

/* As regras 9 e 10 só recebem a rodada da receita de hoje, porque a 8 vem antes. */
function esperaDecisao(u, f) {
  if (semRodadaPorDecisao(u)) return semAFormaAceita(u, f) ? naUnidade('decidir', u, `o aceite da pessoa à forma, vendo a imagem, gravado por ${comandoDoFoco(u)}`) : null;
  const comando = comandoDoFoco(u);
  const decisao = decisaoDaPessoa(u, f);
  if (decisao) return decisao.efeito === 'pausa' ? naUnidade('decidir', u, `a pessoa retomar a peça, que ela pausou ${quandoDecidiu(u)}; a decisão nova se grava por ${comando} --substituir`) : null;
  if (ausentesDaRodada(u).length) return null;
  if (fechou(u)) {
    return naUnidade('decidir', u, `a decisão da pessoa sobre a forma da rodada ${u.ultima.numero}, gravada por ${comando}`);
  }
  /* a peça de gerador passa pelo crítico uma vez, e quem resolve o que ele apontou é a pessoa, vendo a imagem */
  if (vaiComDefeito(u, f)) return naUnidade('decidir', u, `a decisão da pessoa sobre a forma da rodada ${u.ultima.numero}, com ${notaDaJulgada(u)}, gravada por ${comando}`);
  const { acao, motivo } = proximaAcao(u.rodadas, u.paradas);
  return acao === 'parar-limite' || acao === 'parar-sem-convergencia' ? naUnidade('decidir', u, `a decisão da pessoa sobre a parada do laço (${motivo.replace(/\.$/, '')}), gravada por ${comando}`) : null;
}

/* As partes que a rodada de hoje manda mudar: as da decisão da pessoa ou, sem ela, as dos defeitos, as que não chegaram à peça e as que quem modelou marcou como fora do PLANO. */
const partesCitadas = (u, f) => { const d = decisaoDaPessoa(u, f); return d ? d.partes ?? [] : [...(u.ultima.veredito?.defeitos ?? []).map((x) => x.parte), ...ausentesDaRodada(u), ...semGeometria(u), ...naoConfere(u).map((x) => x.nome)]; };

function pedeCorrecao(u, f) {
  if (semRodadaPorDecisao(u)) return null;
  if (![null, 'muda'].includes(decisaoDaPessoa(u, f)?.efeito ?? null)) return null;
  const citadas = partesCitadas(u, f);
  /* a ordem é a do PLANO; o nome que o PLANO não tem vem por último */
  const parte = [...u.ordem, ...citadas].find((p) => citadas.includes(p)) ?? null;
  return naUnidade('modelar-parte', u, faltaNaRodada(u, f, parte), parte);
}

/* O fato que falta na rodada da receita de hoje, dito da parte, ou da peça inteira quando a rodada não cita nenhuma. */
function faltaNaRodada(u, f, parte) {
  const decisao = decisaoDaPessoa(u, f);
  if (decisao?.partes && parte && !decisao.partes.includes(parte)) return `nada nesta parte: ${quandoDecidiu(u)} a pessoa pediu mudança em ${cita(decisao.partes)}`;
  if (decisao) return `a mudança que a pessoa pediu ${quandoDecidiu(u)}: ${decisao.decisao}`;
  const { numero, medidas, veredito } = u.ultima;
  const defeitos = defeitosDaParte(u, parte).length;
  if (defeitos) return `a correção de ${defeitos} defeito(s) que a rodada ${numero} aponta na parte`;
  if (ausentesDaRodada(u).includes(parte)) return `a parte nas partes da rodada ${numero}, a última`;
  if (semGeometria(u).includes(parte)) return `a geometria da parte, que a medida da rodada ${numero} não achou`;
  const aberta = naoConfere(u).find((p) => p.nome === parte);
  if (aberta) return `o que quem modelou deixou aberto na rodada ${numero}: ${emUmaLinha(aberta.observacao)}`;
  return medidas.passou ? `a nota mínima na rodada ${numero}: o crítico deu ${veredito.nota}${veredito.defeitos.length ? '' : ' e não apontou defeito'}` : `a medida que a rodada ${numero} reprovou`;
}

function montagemAberta(f) {
  const p = pontoDeMontar(f);
  if (!p) return null;
  return p.u ? naUnidade('montar', p.u, p.falta) : naPeca('montar', p.falta);
}

function semArquivo(u, f) {
  const falta = faltaExportar(u, f, (arquivo) => lerJson(arquivo, f.raiz));
  return falta ? naUnidade('exportar', u, falta) : null;
}

/** As regras do mapa, na ordem: a posição na lista, a partir de 1, é o número da regra. */
export const REGRAS = Object.freeze([
  contradicao, alinhamentoIncompleto, semAceite, semReferencia, escolhaEmAberto,
  /* 6 a 10, por parte */ ajusteSolto, parteSemPasso, semJulgamento, esperaDecisao, pedeCorrecao,
  montagemAberta, porUnidade(semArquivo), () => naPeca('fechada', 'nada; uma decisão nova da pessoa reabre a peça'),
]);
const DA_PARTE = Object.freeze({ de: 6, ate: 10 });

/** O lugar pelos fatos já lidos: `{ peca, lugar, regra, foco, parte, falta }`. */
export function lugarDosFatos(f) {
  const resposta = (regra, r) => ({ peca: f.peca, lugar: r.lugar, regra, foco: r.foco ?? f.peca, parte: r.parte ?? null, falta: r.falta });
  const primeira = (de, ate, ...args) => {
    for (let n = de; n <= ate; n += 1) { const r = REGRAS[n - 1](...args); if (r) return resposta(n, r); }
    return null;
  };
  const daRaiz = primeira(1, DA_PARTE.de - 1, f);
  if (daRaiz) return daRaiz;
  /* cada parte passa pelas regras dela antes da seguinte: vale o primeiro lugar que não é `fechada` */
  for (const u of f.unidades) {
    const daParte = primeira(DA_PARTE.de, DA_PARTE.ate, u, f);
    if (daParte) return daParte;
  }
  return primeira(DA_PARTE.ate + 1, REGRAS.length, f);
}

/** O lugar de uma peça só da montagem, sem esperar pelas que vêm antes dela: as regras do objeto até a 5 e depois as dela. Null quando ela já passou por todas. */
export function lugarDaUnidade(f, u) {
  const doObjeto = lugarDosFatos(f);
  if (doObjeto.regra < DA_PARTE.de) return doObjeto;
  const dela = lugarDosFatos({ ...f, unidades: [u] });
  return dela.regra <= DA_PARTE.ate ? dela : null;
}

/* ---- as duas janelas ---- */

const lista = (itens) => itens.map((i) => `- ${i}`).join('\n');

/* As receitas de que as janelas falam: a do foco ou, com o foco no objeto inteiro, todas as dele. */
const unidadesDoFoco = (f, lugar) => { const u = f.unidades.find((x) => x.ref === lugar.foco); return u ? [u] : f.unidades; };

/** O estado do foco, sempre as mesmas linhas na mesma ordem. */
export function estadoDoFoco(f, lugar) {
  const linhas = [`peça: \`${f.peca}\`; foco: \`${lugar.foco}\`${lugar.parte ? `, parte \`${lugar.parte}\`` : ''}`];
  if (!f.existe) return lista([...linhas, `pasta: \`procedural/pecas/${f.peca}/\` não existe`]);
  if (f.montagem) linhas.push(`peças do objeto, na ordem de montagem: ${cita(f.unidades.map((u) => u.ref)) || 'nenhuma'}`);
  const unidades = unidadesDoFoco(f, lugar);
  if (!unidades.length) linhas.push(f.pecasEmPartes ? '`montagem.json`: falta' : 'receita: falta');
  for (const u of unidades) {
    const de = unidades.length > 1 ? ` de \`${u.ref}\`` : '';
    linhas.push(`receita${de}: ${u.receita ? `\`${relative(f.raiz, u.receita).split(sep).join('/')}\`` : 'falta'}`);
    if (!u.receita) continue;
    linhas.push(`PLANO${de}: ${u.plano ? `completo, com ${u.ordem.length} parte(s)` : u.defeito}`);
    if (!u.plano) continue;
    const semTecnicas = u.ordem.filter((nome) => !u.plano.partes.find((p) => p.nome === nome).tecnicas);
    linhas.push(`partes sem o campo \`tecnicas\`${de}: ${cita(semTecnicas) || 'nenhuma'}`, `contatos declarados${de}: ${u.contatos.length}`);
    if (u.destino) linhas.push(`arquivo a gerar no fim${de}: \`${u.destino.caminho}\`${u.destino.oQue === 'objeto' ? ', do objeto inteiro' : ''}`);
  }
  const a = f.alinhamento;
  linhas.push(`\`ALINHAMENTO.md\`: ${!existsSync(join(f.pasta, 'ALINHAMENTO.md')) ? 'não existe' : a.feito ? 'com as medidas e as partes' : `falta ${a.falta.join(' e ')}`}`);
  linhas.push(`aceite da pessoa: ${a.aceite ? 'gravado' : f.gerador ? 'no fim, com a imagem' : 'falta'}`);
  if (f.foraDoGerador) linhas.push(`ficha curta de gerador: não vale, porque ${f.foraDoGerador}. A forma que falta ao gerador não se completa à mão: pede um plano que a acrescente`);
  linhas.push(`referências: ${f.referencias.imagens} imagem(ns), ${f.referencias.contornos} contorno(s), ${f.referencias.pranchas} arquivo(s) de prancha`);
  const semPapel = imagensSemPapel(f);
  if (semPapel.length) linhas.push(`imagens sem papel em \`papeis.json\`: ${cita(semPapel)}`);
  linhas.push(...linhasDosPapeis(f));
  linhas.push(...linhasDasEscolhas(f));
  const abertas = a.aceite ? [] : a.decisoes ?? [];
  linhas.push(`escolhas que dependem da pessoa: ${abertas.length || 'nenhuma escrita'}`);
  linhas.push(...abertas.map((d, i) => `escolha ${i + 1}: ${d}`));
  /* as opções se desenham com as medidas combinadas, e quem as desenha só tem esta ficha */
  if (lugar.lugar !== 'escolher-forma') return lista(linhas);
  linhas.push(...f.unidades.flatMap((u) => (u.plano?.partes ?? []).map((p) => `parte \`${p.nome}\`${f.montagem ? ` de \`${u.ref}\`` : ''}: ${p.forma}`)));
  const medidas = tabelaDoAlinhamento(f, TITULO_DAS_MEDIDAS);
  return [lista(linhas), ...(medidas.length ? [`As medidas combinadas:\n\n${medidas.join('\n')}`] : [])].join('\n\n');
}

/* ---- a janela do estado em `modelar-parte` ---- */

const TITULO_DAS_MEDIDAS = /\b(medidas|escala|cotas)\b/i;
const emUmaLinha = (texto) => String(texto).trim().replace(/\s*\n\s*/g, ' | ');

/* As linhas da primeira tabela debaixo do título que casa, no ALINHAMENTO.md, com o cabeçalho; vazia quando não há. */
function tabelaDoAlinhamento(f, titulo) {
  const arquivo = join(f.pasta, 'ALINHAMENTO.md');
  if (!existsSync(arquivo)) return [];
  const linhas = readFileSync(arquivo, 'utf8').split(/\r?\n/);
  const inicio = linhas.findIndex((l) => /^#+ /.test(l) && titulo.test(l));
  if (inicio < 0) return [];
  const fim = linhas.findIndex((l, i) => i > inicio && /^#+ /.test(l));
  return linhas.slice(inicio + 1, fim < 0 ? undefined : fim).filter((l) => /^\s*\|.*\|\s*$/.test(l));
}

/* Por que a ficha veio: a parte sem passo, as palavras da pessoa, os defeitos, a medida reprovada, a nota, ou a peça já em `criticar`. */
function motivoDeModelar(f, lugar, u, papel) {
  const linhas = [`o que trouxe aqui: ${lugar.lugar === 'criticar' ? `a peça está em \`criticar\`, onde falta ${lugar.falta}; esta ficha veio por \`--parte\`, para o que a medida da receita de hoje reprovar nesta parte`
    : lugar.falta.startsWith('nada ') ? lugar.falta : `falta ${lugar.falta}`}`];
  if (lugar.regra === 7 || !u.ultima || declarada(u)) return linhas;
  const antiga = lugar.lugar === 'criticar';
  const daRodada = antiga ? `na rodada ${u.ultima.numero}, de antes da receita de hoje, ` : '';
  const decisao = decisaoDaPessoa(u, f);
  /* o defeito que a pessoa não mandou corrigir: quem conduz vê os da peça toda, porque a decisão os tira do foco */
  const defeitos = (u.ultima.veredito?.defeitos ?? []).filter((d) => d.parte === lugar.parte || (decisao && papel === 'quem-conduz'));
  linhas.push(...defeitos.map((d, i) => `${daRodada}defeito ${i + 1}${decisao ? ` em \`${d.parte}\`, apontado pelo crítico, sem ordem da pessoa` : ''}: \`${d.tipo}\` ${d.sentido} em ${d.onde}; o que se vê: ${d.evidencia}${decisao ? `. ${papel === 'modelador' ? 'Não corrija; devolva em `atrito`' : 'Não o despache; pergunte à pessoa'}` : ''}`));
  if (!decisao && !antiga && !u.ultima.medidas.passou) linhas.push(`relatório da medida reprovada: ${emUmaLinha(semAvisos(u.ultima.medidas.relatorio))}`);
  if (!decisao && !antiga) linhas.push(...naoConfere(u).filter((p) => !lugar.parte || p.nome === lugar.parte || papel === 'quem-conduz').map((p) => `quem modelou diz que \`${p.nome}\` não confere: ${emUmaLinha(p.observacao)}`));
  if (u.ultima.notaDePassagem) linhas.push(`nota de quem modelou a rodada ${u.ultima.numero}: ${emUmaLinha(u.ultima.notaDePassagem)}`);
  return linhas;
}

/* ---- a janela do estado em `criticar`, `decidir` e `absorver-ajuste` ---- */

const defeitoEmLinha = (d) => `defeito em \`${d.parte}\`: \`${d.tipo}\` ${d.sentido} em ${d.onde}; o que se vê: ${d.evidencia}`;
const cabecaDoEstado = (f, u) => [`peça: \`${f.peca}\`; foco: \`${u.ref}\`, a peça inteira`, `receita: \`${caminhoDaReceita(f, u)}\``];

function estadoDeCriticar(f, lugar) {
  const u = f.unidades.find((x) => x.ref === lugar.foco);
  const { limite } = u.paradas;
  const linhas = [...cabecaDoEstado(f, u), `o que trouxe aqui: falta ${lugar.falta}`, `rodadas gravadas: ${u.rodadas.length}${f.gerador ? '; o crítico passa uma vez, e de novo só na versão que a pessoa pedir com `muda`' : Number.isFinite(limite) ? `; o laço para na ${limite}` : ', sem limite'}`];
  if (u.ultima) {
    const { numero, medidas, veredito } = u.ultima;
    linhas.push(`rodada ${numero}, a última: ${!medidas.passou ? 'a medida reprovou' : veredito ? `nota ${veredito.nota}, ${veredito.defeitos.length} defeito(s)` : 'sem veredito'}`);
    if (veredito && !fechou(u)) linhas.push(...veredito.defeitos.map(defeitoEmLinha), ...(f.gerador ? [] : [`a rodada ${numero} reprovou e não serve de linha de base: o que ela não citou não está aprovado`]));
  }
  if (f.gerador && rodadaJulgada(u)) linhas.push('o crítico já julgou esta peça de gerador: com a medida aprovada, gere o pacote, de onde sai a imagem da pessoa, e registre só com `--modelador`, sem despachar outro');
  return lista([...linhas, ...fechamentosDasReferencias(f)]);
}

/* Os casos da regra 9, na ordem dela. */
function casoDeDecidir(u, f) {
  const decisao = decisaoDaPessoa(u, f);
  if (decisao?.efeito === 'pausa') return `pausada: ${decisao.decisao}`;
  if (declarada(u)) return 'a receita ficou sem rodada, e falta a pessoa aceitar a forma vendo a imagem';
  if (fechou(u)) return 'a rodada fechou, sem defeito e com a nota mínima';
  if (vaiComDefeito(u, f)) return `a peça de gerador passou pelo crítico, que é uma vez só fora da versão que a pessoa pede, com ${notaDaJulgada(u)}. Mostre a peça, diga cada defeito e pergunte se a forma está aceita ou o que muda`;
  const { acao, motivo } = proximaAcao(u.rodadas, u.paradas);
  return `${acao === 'parar-limite' ? 'parada no limite' : 'parada sem convergência'}: ${motivo.replace(/\.$/, '')}`;
}

function estadoDeDecidir(f, lugar) {
  const u = f.unidades.find((x) => x.ref === lugar.foco);
  if (declarada(u)) return lista([...cabecaDoEstado(f, u), 'rodada a decidir: nenhuma, porque a pessoa declarou a receita sem rodada; a folha não sai, e as vistas saem de `npm run bancada`', `caso: ${casoDeDecidir(u, f)}`, `partes da peça: ${cita(u.ordem)}`]);
  const { numero } = u.ultima;
  const veredito = u.ultima.veredito ?? (vaiComDefeito(u, f) ? rodadaJulgada(u).veredito : null);
  const linhas = [...cabecaDoEstado(f, u), `rodada a decidir: ${numero}`, `caso: ${casoDeDecidir(u, f)}`];
  if (veredito) linhas.push(`nota do crítico: ${veredito.nota}`, ...(veredito.defeitos.length ? veredito.defeitos.map(defeitoEmLinha) : ['defeitos: nenhum']), `observação do crítico: ${emUmaLinha(veredito.observacao)}`);
  linhas.push(...naoConfere(u).map((p) => `quem modelou diz que \`${p.nome}\` não confere: ${emUmaLinha(p.observacao)}`));
  linhas.push(...(u.ultima.atrito ?? []).map((a) => `atrito da rodada: ${emUmaLinha(a)}`), `partes da peça: ${cita(u.ordem)}`);
  return lista([...linhas, ...fechamentosDasReferencias(f)]);
}

const caminhoDoAjuste = (f, u, nome) => relative(f.raiz, join(u.pastaRodadas, 'ajustes', nome)).split(sep).join('/');
function estadoDeAbsorver(f, lugar) {
  const u = f.unidades.find((x) => x.ref === lugar.foco);
  const [nome, ...outros] = ajustesSoltos(u, f);
  const ajuste = lerJson(join(u.pastaRodadas, 'ajustes', nome), f.raiz);
  const gestos = Array.isArray(ajuste?.gestos) ? ajuste.gestos.length : 0;
  const mexidas = ajuste?.descricaoDoGesto?.mexidas ?? [];
  const linhas = [...cabecaDoEstado(f, u), `ajuste a absorver: \`${caminhoDoAjuste(f, u, nome)}\``, `o que ele traz: ${gestos} junta(s) puxada(s); partes mexidas: ${cita(mexidas) || 'o arquivo não diz'}`];
  if (outros.length) linhas.push(`outros à espera, um por vez, depois deste: ${cita(outros)}`);
  linhas.push(`origens dos números, em \`ORIGENS\`: ${u.declaraOrigens ? 'a receita as declara, e todo parâmetro precisa da sua' : 'a receita não as declara; só o parâmetro novo precisa da sua'}`);
  return lista(linhas);
}

/* As outras partes que se corrigem na mesma volta, cada uma com o comando da ficha dela. */
function outrasPartes(f, lugar, u) {
  const daRodada = lugar.regra === 10 ? partesCitadas(u, f) : [];
  /* sem parte citada, a rodada fala da peça inteira, e toda parte tem ficha */
  const nomes = u.ordem.filter((nome) => nome !== lugar.parte && (lugar.parte ? daRodada.includes(nome) : true));
  return nomes.map((nome) => ({ nome, comando: comandoDaFicha(f, nome) }));
}
const comandoDaFicha = (f, parte) => `npm run lugar -- ${f.peca} --papel=modelador${parte ? ` --parte=${parte}` : ''}`;

/* Os pares de uma lista que envolvem a parte, com o estado da outra: a que tem passo leva a origem, para a receita citá-la. */
function vizinhas(u, lista, parte, texto) {
  return lista.filter((c) => c?.par?.includes(parte)).map((c) => {
    const outra = c.par.find((n) => n !== parte);
    const passo = u.passoDaParte(outra);
    const sel = passo?.sel ? JSON.stringify(passo.sel) : '';
    return texto(outra, passo ? `com passo${sel && sel.length <= 200 ? `, \`sel: ${sel}\`` : ''}` : 'ainda sem passo', c);
  });
}

function estadoDeModelar(f, lugar, papel) {
  const u = f.unidades.find((x) => x.ref === lugar.foco);
  const plano = u.plano.partes.find((p) => p.nome === lugar.parte) ?? null;
  const linhas = [
    `peça: \`${f.peca}\`; foco: \`${lugar.foco}\`, ${lugar.parte ? `parte \`${lugar.parte}\`` : 'a peça inteira'}`,
    `receita: \`${caminhoDaReceita(f, u)}\``,
    ...motivoDeModelar(f, lugar, u, papel),
    ...(f.gerador && papel === 'quem-conduz' ? ['peça de gerador: não despache modelador; mude só os números que o pedido da pessoa ou a medida cobra, e o que nenhum número resolve falta ao gerador: pare, diga à pessoa e recomende um plano que o acrescente, por `npm run lugar -- --trabalho=plano`'] : []),
  ];
  const outras = outrasPartes(f, lugar, u);
  if (outras.length) linhas.push(`${lugar.parte ? 'outras partes citadas, a corrigir na mesma volta' : 'nenhuma parte foi citada; a ficha de cada uma'}: ${outras.map((o) => `\`${o.nome}\` (\`${o.comando}\`)`).join(', ')}`);
  if (plano) {
    linhas.push(`forma: ${plano.forma}`, `técnica: ${plano.tecnica}`,
      `\`tecnicas\`: ${plano.tecnicas ? cita(plano.tecnicas) : 'falta o campo'}`);
  }
  linhas.push(...fechamentosDasReferencias(f));
  if (papel === 'quem-conduz') return [lista(linhas), ...encaixeDaPeca(f, u)].join('\n\n');
  linhas.push(`objeto: ${u.plano.objeto}`, `escala: ${u.plano.escala.medida}, ${u.plano.escala.milimetros} mm`, `origem da peça: ${u.origem() ?? 'o `TOPO` não diz'}`);
  const imagens = imagensNaFicha(f, u, lugar.parte);
  if (imagens.outras.length) linhas.push(`${imagens.texto ? 'outras referências' : 'referências'}, a partir da pasta da receita: ${cita(imagens.outras)}`);
  if (plano) {
    linhas.push(...(plano.dePerto ?? []).map((d) => `vista de perto prometida: ${d.oQue}, em [${d.ponto.join(', ')}] mm`));
    const contatos = vizinhas(u, u.contatos, lugar.parte, (outra, estado, c) => `toca \`${outra}\` (${estado}): ${c.motivo}`);
    const separados = vizinhas(u, u.separados, lugar.parte, (outra, estado, c) => `não toca \`${outra}\` (${estado}), folga mínima de ${c.folgaMinima} m: ${c.motivo}`);
    linhas.push(...(contatos.length || separados.length ? [...contatos, ...separados] : ['vizinhas declaradas em `contatos` e `separados`: nenhuma']));
  }
  linhas.push(...u.plano.criteriosDeReprovacao.map((c) => `reprova se: ${c}`));
  const medidas = tabelaDoAlinhamento(f, /\b(medidas|escala|cotas)\b/i);
  return [lista(linhas), ...(imagens.texto ? [imagens.texto] : []), ...(medidas.length ? [`As medidas combinadas:\n\n${medidas.join('\n')}`] : []), ...encaixeDaPeca(f, u)].join('\n\n');
}

/* a linha de tabela que cita a peça pelo nome da pasta ou pelo da instância */
const citaAPeca = (linha, u) => [u.ref.split('/').at(-1), ...u.instancias].some((n) => new RegExp(`(^|[^\\p{L}\\d-])${n}([^\\p{L}\\d-]|$)`, 'u').test(linha));
/* a interface em uma linha, sem o resto da conta de ponto flutuante */
const interfaceTexto = (i) => JSON.stringify(i, (_, v) => (typeof v === 'number' ? Number(v.toFixed(6)) : v));

/* O que a peça de montagem recebe das outras: as juntas dela, as peças já construídas que se ligam a ela, com as portas, e onde a montagem a põe.
   Ligada é a que uma junta, uma posição ou um vínculo cita junto com esta. A peça avulsa não recebe nada. */
function encaixeDaPeca(f, u) {
  if (!f.montagem) return [];
  const [cabeca, risco, ...todas] = tabelaDoAlinhamento(f, /\bjuntas\b/i);
  const juntas = todas.filter((l) => citaAPeca(l, u));
  const desta = (id) => u.instancias.includes(id);
  const posicoes = (f.montagem.posicoes ?? []).filter((p) => desta(p.instancia) || desta(p.em?.instancia));
  const vinculos = (f.montagem.vinculos ?? []).filter((v) => desta(v.alvo?.instancia) || desta(v.de?.instancia));
  const citadas = [...posicoes.flatMap((p) => [p.instancia, p.em?.instancia]), ...vinculos.flatMap((v) => [v.alvo?.instancia, v.de?.instancia])];
  const construidas = f.unidades.filter((x) => x !== u && x.plano && (juntas.some((l) => citaAPeca(l, x)) || x.instancias.some((i) => citadas.includes(i))) && semFaltas(x));
  const linhas = construidas.flatMap((x) => [`\`${x.ref}\`, já construída: \`${caminhoDaReceita(f, x)}\``,
    ...(x.portas().map((p) => `porta \`${p.id}\` de \`${x.ref}\`, ${p.parte ? `na parte \`${p.parte}\`` : `da origem ${p.origem}`}: ${p.interface ? `\`${interfaceTexto(p.interface)}\`` : 'sem medidas'}`)),
    ...(x.portas().length ? [] : [`\`${x.ref}\` não publica porta nenhuma`])]);
  linhas.push(...posicoes.map((p) => `posição \`${p.id}\`: a porta \`${p.porta}\` de \`${p.instancia}\` na porta \`${p.em.porta}\` de \`${p.em.instancia}\`, afastamento ${p.afastamento} ${p.unidade}${p.giro ? `, giro ${p.giro} graus` : ''}`),
    ...vinculos.map((v) => `vínculo \`${v.id}\`: \`${v.alvo.param}\` de \`${v.alvo.instancia}\` = \`${v.de.medida}\` da porta \`${v.de.porta}\` de \`${v.de.instancia}\` + ${v.acrescimo} ${v.unidade}`));
  const semPosicao = u.instancias.filter((i) => !posicoes.some((p) => p.instancia === i));
  const pose = (i) => f.montagem.instancias.find((x) => x.id === i).pose;
  linhas.push(...semPosicao.map((i) => `posição de \`${i}\` na montagem: ${pose(i) ? `a \`pose\` escrita na instância, com deslocamento ${JSON.stringify(pose(i).deslocamento)} m` : f.montagem.etapas?.[0] === i ? 'é a primeira, e dá a origem do objeto' : 'nenhuma; a peça nasce na origem do objeto'}`));
  return [...(juntas.length ? [`As juntas desta peça:\n\n${[cabeca, risco, ...juntas].join('\n')}`] : []), `As outras peças e o lugar desta, com as medidas das portas em metro, na origem da peça de cada uma:\n\n${lista(linhas)}`];
}
const semFaltas = (u) => { try { return !u.partesSemPasso().length; } catch { return false; } };

const caminhoDaReceita = (f, u) => relative(f.raiz, u.receita).split(sep).join('/');

/* A mensagem que quem conduz manda ao modelador: só o comando da ficha de cada parte, porque o resto a ficha traz. */
function despachoDoModelador(f, lugar) {
  if (f.gerador) return 'Nenhuma: a peça de gerador se corrige pelos números, sem modelador.';
  const u = f.unidades.find((x) => x.ref === lugar.foco);
  const partes = [lugar.parte, ...outrasPartes(f, lugar, u).map((o) => o.nome)].filter(Boolean);
  const comandos = lugar.parte && partes.length === 1 && !lugar.pedida ? [comandoDaFicha(f, null)] : partes.map((nome) => comandoDaFicha(f, nome));
  return `> Você é o modelador de \`${lugar.foco}\`. ${comandos.length > 1 ? 'Antes de mexer na receita, rode os comandos e guarde as fichas' : 'Rode o comando e siga a ficha'}: ${comandos.map((c) => `\`${c}\``).join(', ')}. Ela${comandos.length > 1 ? 's trazem' : ' traz'} tudo o que ${partes.length > 1 ? 'as partes precisam' : 'a parte precisa'}. Termine com o bloco \`json\` que a ficha pede.`;
}

/* Em `criticar`, a receita sem rodada de hoje ainda se mede e se corrige: os dois papéis de `modelar-parte` podem pedir a ficha por `--parte`. */
function aceitaParte(f, lugar, papel) {
  if (lugar.lugar !== 'criticar' || !FICHAS['modelar-parte'].papeis.includes(papel)) return false;
  const u = f.unidades.find((x) => x.ref === lugar.foco);
  return !(u.ultima && u.igualADaRodada);
}

/* A ficha de `modelar-parte` de uma parte dada, pedida por `--parte`: em `modelar-parte`, a de outra parte da mesma receita; em `criticar`,
   enquanto a receita de hoje não tem rodada, a de qualquer parte, e o lugar da primeira linha segue `criticar`. */
function comAParte(f, lugar, parte, papel) {
  const u = f.unidades.find((x) => x.ref === lugar.foco);
  const semRodadaDeHoje = aceitaParte(f, lugar, papel);
  if (lugar.lugar !== 'modelar-parte' && !semRodadaDeHoje) throw new Error(`--parte só vale em modelar-parte, ou em criticar enquanto a receita de hoje não tem rodada e para os papéis ${FICHAS['modelar-parte'].papeis.join(' e ')}; a peça \`${f.peca}\` está em ${lugar.lugar}. Peça o lugar sem ela: \`npm run lugar -- ${f.peca}\`.`);
  if (!u.ordem.includes(parte)) throw new Error(`--parte recebeu '${parte}'; esperada uma parte do PLANO de ${u.ref}: ${u.ordem.join(', ')}.`);
  const pedido = { ...lugar, parte, pedida: true };
  if (semRodadaDeHoje) return pedido;
  if (lugar.regra === 10) return { ...pedido, falta: faltaNaRodada(u, f, parte) };
  return { ...pedido, falta: u.passoDaParte(parte) ? 'nada nesta parte: ela já tem passo na receita' : 'o passo que dá o nome à parte na receita' };
}

/** As decisões da pessoa que valem para o foco, nas palavras gravadas; a substituída não entra. */
export function decisoesEmVigor(f, lugar) {
  const decisoes = [];
  if (f.alinhamento?.aceite) decisoes.push(`aceite do alinhamento: ${f.alinhamento.aceite.texto}`);
  decisoes.push(...linhasDasEscolhas(f, { feitas: true }));
  const unidades = unidadesDoFoco(f, lugar).filter((u) => u.receita);
  for (const u of unidades) {
    const de = unidades.length > 1 ? ` de \`${u.ref}\`` : '';
    /* a mudança pedida só em outras partes não é da parte em foco */
    const vale = decisaoDaPessoa(u, f);
    const vencida = (d) => (declarada(u) ? d.rodada === u.ultima?.numero && d.efeito !== 'aceita' : d === decisaoGravada(u) && d !== vale);
    for (const d of u.decisoes.filter((x) => !vencida(x)).filter((x) => !lugar.parte || !x.partes || x.partes.includes(lugar.parte))) decisoes.push(`rodada ${d.rodada}${de}, ${d.efeito}${d.partes ? ` em ${cita(d.partes)}` : ''}: ${d.decisao}`);
    if (u.paradas.por) decisoes.push(`limite do laço${de}: ${u.paradas.por}`);
    if (semRodadaPorDecisao(u)) decisoes.push(`receita sem rodada${de}: ${u.declaracao.por}`);
    if (declarada(u) && vale && vale === decisaoGravada(u)) decisoes.push(`depois de declarar a receita sem rodada${de}, ${efeitoTexto(vale)}: ${vale.decisao}`);
    for (const i of u.instancias) {
      const a = f.aceites.get(i);
      if (a) decisoes.push(`aceite da instância ${i}: ${[a.por, a.observacao].filter(Boolean).join('; ')}`);
    }
  }
  return lista(decisoes.length ? decisoes : ['nenhuma decisão da pessoa gravada para este foco']);
}

/* ---- a resposta ---- */

/** A primeira linha: o lugar, a regra, o foco e o fato que falta. */
export function linhaDoLugar(l) {
  if (l.lugar === 'fora-do-mapa') return `lugar: fora-do-mapa; falta: ${l.falta}`;
  return `lugar: ${l.lugar} (regra ${l.regra}); foco: ${l.foco}${l.parte ? `, parte ${l.parte}` : ''}; falta: ${l.falta}`;
}

/* Os nomes de peça parecidos com o digitado: a até três letras de distância, ou um contido no outro; no máximo cinco, os mais próximos antes. */
function nomesParecidos(peca, raiz) {
  const acervo = join(raiz, 'procedural/pecas');
  return (ehPasta(acervo) ? readdirSync(acervo) : []).filter((n) => ehPasta(join(acervo, n))).map((nome) => ({ nome, d: distanciaDeEdicao(peca, nome) }))
    .filter(({ nome, d }) => d <= Math.min(3, Math.floor(peca.length / 3)) || nome.includes(peca) || peca.includes(nome))
    .sort((a, b) => a.d - b.d || (a.nome < b.nome ? -1 : 1)).slice(0, 5).map((x) => x.nome);
}

/* Os fatos e o lugar. Quando a leitura falha porque um JSON da pasta não se lê, o lugar é a situação irregular, com o nome de cada arquivo; a
   falha que não é essa segue como erro. */
export async function lerComOLugar(peca, raiz) {
  try { const fatos = await lerFatos(peca, { raiz }); return { fatos, daRegra: lugarDosFatos(fatos) }; } catch (erro) {
    const pasta = join(raiz, 'procedural/pecas', String(peca));
    const ilegiveis = NOME_DE_PECA.test(peca ?? '') && ehPasta(pasta) ? ilegiveisDe(pasta, raiz) : [];
    if (!ilegiveis.length) throw erro;
    const fatos = { peca, raiz, pasta, existe: true, montagem: null, unidades: [], aceites: new Map(), ilegiveis };
    return { fatos, daRegra: lugarDosFatos(fatos) };
  }
}

/** A resposta de quem pergunta o lugar sem dizer peça: a borda do trabalho que não é modelagem, com o estado do projeto. Com `trabalho`, a ficha dele. */
export function foraDoMapa(raiz = REPO, trabalho = null) {
  if (trabalho !== null && !TRABALHOS.includes(trabalho)) throw new Error(`--trabalho recebeu '${trabalho}'; esperado um de: ${TRABALHOS.join(', ')}. A peça se pede pelo nome dela: npm run lugar -- <peça>.`);
  const arquivo = trabalho ? `${PASTA_DOS_TRABALHOS}/${trabalho}.md` : `${PASTA_DAS_FICHAS}/fora-do-mapa.md`;
  const acervo = join(raiz, 'procedural/pecas');
  const pecas = ehPasta(acervo) ? readdirSync(acervo).filter((n) => ehPasta(join(acervo, n))).length : 0;
  const estado = [...(trabalho ? [] : [`nenhuma peça foi dita, e por isso nenhum fato de peça foi lido; peças no acervo: ${pecas}`]), ...linhasDoProjeto(raiz, { inteiro: trabalho === 'plano' })];
  const decisoes = trabalho === 'pesquisar' ? linhasDosRegistros(raiz) : [`as decisões do projeto em vigor: \`docs/modelar/decisoes/README.md\`; as da mudança em curso, no plano dela${trabalho ? '' : '; as de peça, na pasta de cada uma'}`];
  const texto = readFileSync(join(REPO, arquivo), 'utf8').replace(JANELAS.estado, () => lista(estado)).replace(JANELAS.decisoes, () => lista(decisoes));
  return { formato: 'modelar.lugar', versao: 1, papel: 'quem-conduz', peca: null, lugar: 'fora-do-mapa', ...(trabalho ? { trabalho } : {}), regra: null, foco: null, parte: null, falta: trabalho ? 'o que a ficha do trabalho pede na saída' : 'o nome da peça, se o trabalho é numa', ficha: { arquivo, texto }, semFicha: null };
}

/** O lugar da peça com a ficha: `{ formato, versao, peca, papel, lugar, regra, foco, parte, falta, ficha, semFicha }`, com `ficha` nula, e o motivo em `semFicha`, para o papel que a etapa não serve. */
export async function lugarDaPeca(peca, { raiz = REPO, papel = 'quem-conduz', nova = false, parte = null, familia = null } = {}) {
  if (!PAPEIS.includes(papel)) throw new Error(`--papel recebeu '${papel}'; esperado um de: ${PAPEIS.join(', ')}.`);
  const { fatos, daRegra } = await lerComOLugar(peca, raiz);
  if (!fatos.existe && !nova) {
    const parecidos = nomesParecidos(peca, raiz);
    throw new Error(`não há peça \`${peca}\`; ${parecidos.length ? `as de nome parecido são ${parecidos.join(', ')}` : 'nenhuma tem nome parecido'}. Para começar uma peça nova: \`npm run lugar -- ${peca} --nova\`.`);
  }
  if (fatos.existe && nova) throw new Error(`a peça \`${peca}\` já existe, e --nova é para o nome que ainda não tem pasta. Para saber onde ela está: \`npm run lugar -- ${peca}\`.`);
  if (familia !== null && !nova) throw new Error(`--familia só vale com --nova. Na peça que já existe, a família é a que o PLANO declara em familiaProcedural: \`npm run lugar -- ${peca}\`.`);
  if (familia !== null) fatos.gerador = await contratoDaFamilia(familia);
  const { pedida = false, ...lugar } = parte === null ? daRegra : comAParte(fatos, daRegra, parte, papel);
  const ponto = lugar.lugar === 'referencia' ? pontoDaReferencia(fatos) : null;
  const daEtapa = FICHAS[pedida ? 'modelar-parte' : lugar.lugar];
  let ficha = null;
  let semFicha = null;
  const daReferencia = ponto && daEtapa.papeis.includes(papel) ? fichaDaReferencia(ponto, papel, peca) : null;
  if (daReferencia?.arquivo && papel === 'critico') lugar.falta = faltaParaOCritico(ponto);
  if (!daEtapa.papeis.includes(papel)) {
    semFicha = `a etapa ${lugar.lugar} não serve o papel ${papel}; a ficha dela é de ${daEtapa.papeis.join(', ')}`;
    if (lugar.lugar === 'alinhar') semFicha += `. O agente despachado para propor o alinhamento a pede com npm run lugar -- ${peca}${nova ? ' --nova' : ''}${familia === null ? '' : ` --familia=${familia}`} --papel=quem-conduz e segue npm run abrir -- sem-a-pessoa`;
    if (lugar.lugar === 'criticar' && papel === 'critico') semFicha = 'a ficha do crítico é o pedido.md do pacote, que npm run vistas:critica grava com a forma prometida, os critérios e as imagens, e sem a história da peça; quem conduz manda ao crítico o caminho dele';
    if (aceitaParte(fatos, lugar, papel)) semFicha += `. Para corrigir o que a medida reprovar numa parte: npm run lugar -- ${peca} --papel=${papel} --parte=<parte do PLANO>`;
  } else if (daReferencia?.recusa) {
    semFicha = daReferencia.recusa;
  } else {
    const arquivo = `${PASTA_DAS_FICHAS}/${daReferencia?.arquivo ?? (fatos.gerador && !pedida ? FICHA_DE_GERADOR[lugar.lugar] : null) ?? FICHA_DA_REGRA[lugar.regra] ?? daEtapa.doPapel?.[papel] ?? daEtapa.arquivo}`;
    ficha = { arquivo, texto: preenchida(readFileSync(join(REPO, arquivo), 'utf8'), fatos, { ...lugar, pedida, ponto }, papel) };
  }
  return { formato: 'modelar.lugar', versao: 1, papel, ...lugar, ficha, semFicha };
}

const ESTADO_DO_LUGAR = Object.freeze({ criticar: estadoDeCriticar, decidir: estadoDeDecidir, 'absorver-ajuste': estadoDeAbsorver });

/* A ficha com as janelas preenchidas. Os nomes entram antes das janelas de texto, e a troca é por função, porque `$&` e `{{` nas palavras da
   pessoa não são padrão de troca. */
function preenchida(modelo, fatos, lugar, papel) {
  const deModelar = lugar.pedida || lugar.lugar === 'modelar-parte';
  const u = fatos.unidades.find((x) => x.ref === lugar.foco);
  const naReceita = u?.plano?.partes.find((p) => p.nome === lugar.parte);
  const janelas = {
    [JANELAS.estado]: () => (deModelar ? estadoDeModelar(fatos, lugar, papel) : (ESTADO_DO_LUGAR[lugar.lugar] ?? estadoDoFoco)(fatos, lugar)),
    [JANELAS.comando]: () => `${comandoDoFoco(u)}${decisaoGravada(u) ? ' --substituir' : ''}`,
    [JANELAS.ajuste]: () => caminhoDoAjuste(fatos, u, ajustesSoltos(u, fatos)[0]),
    [JANELAS.decisoes]: () => decisoesEmVigor(fatos, lugar),
    [JANELAS.despacho]: () => despachoDoModelador(fatos, lugar),
    [JANELAS.folhas]: () => (naReceita ? folhasDaParte(naReceita).replaceAll(JANELAS.foco, lugar.foco) : 'A folha da técnica vem na ficha de cada parte, pelos comandos do estado acima.'),
    [JANELAS.receita]: () => caminhoDaReceita(fatos, u),
    [JANELAS.peca]: () => fatos.peca,
    [JANELAS.instancia]: () => u.instancias[0],
    [JANELAS.foco]: () => lugar.foco,
    [JANELAS.gerador]: () => lista(linhasDoGerador(fatos.gerador, textoDoPedido(fatos))),
    [JANELAS.familia]: () => fatos.gerador.id,
    [JANELAS.esboco]: () => { const e = esbocoEmAberto(fatos); return `${relative(fatos.raiz, fatos.pastaDasReferencias).split(sep).join('/')}/${e.arquivo.replace(/\.esboco\.json$/, '')}`; },
  };
  if (lugar.ponto) {
    const daEtapa = janelasDaReferencia(fatos, lugar.ponto, papel, { medidas: tabelaDoAlinhamento(fatos, TITULO_DAS_MEDIDAS), aceite: fatos.alinhamento.aceite, semPapel: imagensSemPapel(fatos) });
    for (const [nome, texto] of Object.entries(daEtapa)) if (JANELAS[nome]) janelas[JANELAS[nome]] = () => texto;
  }
  const doFim = daMontagemEDaExportacao(fatos, lugar, { vizinhas: (x) => encaixeDaPeca(fatos, x) });
  for (const [nome, texto] of Object.entries(doFim?.janelas ?? {})) janelas[JANELAS[nome]] = texto;
  /* com um JSON ilegível na pasta, as decisões gravadas podem estar nele */
  if (fatos.ilegiveis) janelas[JANELAS.decisoes] = () => '- só se leem depois do conserto';
  const passo = lugar.ponto?.passo ?? doFim?.passo;
  return comOEncaixe(passo ? soOPasso(modelo, passo) : modelo, fatos, papel).replace(/\{\{[a-z-]+\}\}/g, (janela) => (janelas[janela] ?? (() => janela))());
}

/* A seção do encaixe e a do objeto de várias peças entram no texto antes das outras janelas, porque trazem algumas; na peça avulsa as linhas delas saem. */
function comOEncaixe(modelo, fatos, papel) {
  const comPecas = Boolean(fatos.montagem || fatos.pecasEmPartes);
  const secao = (arquivo, titulo) => readFileSync(join(REPO, arquivo), 'utf8').split(/^(?=## )/m).find((s) => s.startsWith(`## ${titulo}\n`));
  const por = (texto, janela, conteudo) => (texto.includes(janela) ? (comPecas ? texto.replace(janela, conteudo) : texto.replace(`${janela}\n\n`, '')) : texto);
  const comPorta = por(modelo, JANELAS.variasPecas, () => `##${secao(...VARIAS_PECAS).slice(1).trim()}`);
  return por(comPorta, JANELAS.encaixe, () => { const s = secao(ENCAIXE, SECAO_DO_ENCAIXE[papel]); return s.slice(s.indexOf('\n')).trim(); });
}

export const emTexto = (l) => (l.ficha ? `${linhaDoLugar(l)}\n\n${l.ficha.texto.trimEnd()}` : `${linhaDoLugar(l)}\n${l.semFicha}`);

const AJUDA = `npm run lugar -- [<peça> | --trabalho=<trabalho>] [--nova [--familia=<id>]] [--papel=<papel>] [--parte=<parte>] [--json]   (node tools/cerebro/lugar.mjs)
Diz em que lugar do mapa do Cérebro a peça está e entrega a ficha dele. A primeira linha traz o lugar, a regra que casou, o foco e o
fato que falta. Só lê os fatos gravados na pasta da peça; não mede nem grava.

  <peça>     o nome da pasta em procedural/pecas/ (garrafa-de-vidro); a parte se lê pela peça dela;
             sem ele, a resposta é a do trabalho que não é modelagem de peça, com os planos ativos e as tarefas abertas
  --trabalho a ficha de um trabalho que não é peça: ${TRABALHOS.join(', ')}
  --nova     a peça ainda não tem pasta: responde o lugar onde ela começa; sem isto, o nome sem pasta é recusado
  --familia  com --nova, o gerador que faz a peça (carro-lowpoly), e a ficha é a curta; npm run familia -- ver lista os que existem
  --papel    quem recebe a ficha: ${PAPEIS.join(', ')} (padrão quem-conduz)
  --parte    em modelar-parte, a ficha de outra parte da mesma receita (corpo); sem isto, a primeira que falta. Em criticar,
             enquanto a receita de hoje não tem rodada, traz a ficha de modelar a parte
  --json     a mesma resposta em JSON
  --ajuda    este texto`;

/** A linha de comando: devolve `{ codigo, texto }` sem sair do processo. */
export async function rodar(argv, { raiz = REPO } = {}) {
  try {
    const lido = lerArgumentos(argv, { opcoes: ['papel', 'parte', 'trabalho', 'familia'], bandeiras: ['json', 'nova', 'ajuda'], posicional: { nome: 'a peça', obrigatorio: false } });
    if (lido.bandeira('ajuda')) return { codigo: 0, texto: AJUDA };
    if (!lido.posicional && (lido.bandeira('nova') || lido.opcao('parte') !== null || lido.opcao('familia') !== null)) throw new Error('--nova, --familia e --parte pedem o nome da peça.');
    const trabalho = lido.opcao('trabalho');
    if (trabalho !== null && (lido.posicional || lido.opcao('papel') !== null)) throw new Error('--trabalho é para o que não é peça, e vai sem o nome de peça e sem --papel.');
    const l = !lido.posicional ? foraDoMapa(raiz, trabalho) : await lugarDaPeca(lido.posicional, { raiz, papel: lido.opcao('papel', 'quem-conduz'), nova: lido.bandeira('nova'), parte: lido.opcao('parte'), familia: lido.opcao('familia') });
    return { codigo: 0, texto: lido.bandeira('json') ? JSON.stringify(l, null, 2) : emTexto(l) };
  } catch (erro) { return { codigo: 2, texto: `lugar: ${erro.message}` }; }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { codigo, texto } = await rodar(process.argv.slice(2));
  (codigo === 0 ? console.log : console.error)(texto);
  process.exitCode = codigo;
}
