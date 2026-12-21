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
 * O nome sem pasta não é lugar: é recusado com os nomes parecidos, e com `--nova` responde pela regra 2.
 *
 * Uso: npm run lugar -- <peça> [--nova] [--papel=<papel>] [--json] [--ajuda] */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { aceitesVigentes } from '../../src/autoria/etapas-pela-impressao.js';
import { proximaAcao } from '../../src/autoria/laco-de-modelagem.js';
import { normalizarPlanoDeModelagem } from '../../src/autoria/plano-de-modelagem.js';
import { rodadaFechou } from '../../src/autoria/veredito-de-forma.js';
import { distanciaDeEdicao, lerArgumentos } from '../modelar/argumentos.mjs';
import { ARQUIVO_SEM_RODADA, lerAlinhamento, lerDeclaracaoSemRodada, lerReferencias } from '../modelar/fluxo-do-objeto.mjs';
import { importarReceita, receitaDoModulo } from '../modelar/importar-receita.mjs';
import { comandoDaDecisao, lerDecisoesDaPessoa, lerRodadas } from '../modelar/leitura-das-rodadas.mjs';
import { papeisDasReferencias, pastaDasReferencias } from '../modelar/objeto.mjs';
import { resolverCaminhoReceita } from '../modelar/resolver-caminho-receita.mjs';
import { decisaoSobreAsParadas, impressaoDasFontes } from '../modelar/rodada-de-modelagem.mjs';

export const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));
export const PASTA_DAS_FICHAS = 'docs/modelar/cerebro/etapas';
export const PAPEIS = Object.freeze(['quem-conduz', 'modelador', 'critico', 'desenhista']);
/* `peca` e `foco` entram nos comandos da ficha, para ela nunca citar o nome de outra peça. */
export const JANELAS = Object.freeze({ estado: '{{estado-do-foco}}', decisoes: '{{decisoes-em-vigor}}', peca: '{{peca}}', foco: '{{foco}}' });

/* O comando de hoje de cada lugar, enquanto a ficha dele não está escrita. */
export const ROTEIRO_DO_LUGAR = Object.freeze({
  alinhar: 'modelar/peca/nova',
  referencia: 'modelar/peca/nova',
  'escolher-forma': 'modelar/opcoes',
  'modelar-parte': 'modelar/rodada',
  criticar: 'modelar/rodada',
  decidir: 'modelar/rodada',
  montar: 'modelar/montar',
  'absorver-ajuste': 'modelar/peca/corrigir',
  exportar: 'modelar/exportar',
  fechada: 'modelar/auditar-peca',
  'situacao-irregular': 'modelar/rodada',
});

/* A ficha de cada lugar e os papéis que ele serve. A regra 3 tem ficha própria, a curta. */
const FICHAS = Object.freeze({ alinhar: { arquivo: 'alinhar.md', papeis: ['quem-conduz'] } });
const FICHA_DA_REGRA = Object.freeze({ 3: 'alinhar-aceite.md' });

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

/* O PLANO da receita e o que ela declara ao lado: `{ plano, ordem, destino, defeito, contatos, partesSemPasso }`. `ordem` são os nomes das partes como a receita os declara, porque a forma
   canônica os ordena por letra. O `destino` sai antes de normalizar: o normalizador ainda não o conhece, e passa a conhecer com a
   ficha de `exportar`. */
async function lerPlano(arquivo) {
  let cru;
  let receita;
  try {
    const modulo = await importarReceita(arquivo);
    receita = receitaDoModulo(modulo);
    cru = modulo.PLANO ?? receita?.PLANO;
  } catch (erro) { return { plano: null, ordem: [], destino: null, defeito: `a receita não importa (${primeiraLinha(erro?.message ?? erro)})` }; }
  if (cru === undefined || cru === null) return { plano: null, ordem: [], destino: null, defeito: 'a receita não declara o PLANO' };
  try {
    const { destino = null, ...resto } = cru;
    const plano = normalizarPlanoDeModelagem(resto);
    const ordem = cru.partes.map((p) => p.nome.trim());
    return { plano, ordem, destino, defeito: null, contatos: receita?.contatos?.length ?? 0, partesSemPasso: () => partesSemPasso(receita, ordem) };
  } catch (erro) { return { plano: null, ordem: [], destino: null, defeito: `o PLANO está incompleto (${primeiraLinha(erro.message)})` }; }
}

/* As partes do PLANO que nenhum passo nomeia. O passo `parte` dá o nome à parte, e a parte que é região de uma chapa o recebe de
   `divisaoPorContorno`, no mesmo argumento `nome`. Ler os passos os gera, o que numa lataria leva segundos: por isso só a regra 7 chama. */
function partesSemPasso(receita, ordem) {
  const passos = receita?.PASSOS;
  if (!Array.isArray(passos)) throw new Error('a receita não tem PASSOS em lista');
  const nomeadas = new Set(passos.map((p) => p?.[1]?.nome));
  return ordem.filter((nome) => !nomeadas.has(nome));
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
    igualADaRodada: Boolean(ultima) && (ultima.receita?.fontes ?? ultima.receita?.sha256) === deHoje,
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
  const fatos = { peca, raiz, pasta, existe: ehPasta(pasta), montagem: null, unidades: [], aceites: new Map() };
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
    if (existsSync(registro)) fatos.aceites = aceitesVigentes(lerJson(registro, raiz));
    /* a ordem das `etapas`, e depois as instâncias que elas não citam */
    const instancias = (fatos.montagem.instancias ?? []).filter((i) => i?.alvo?.tipo === 'peca');
    const etapas = fatos.montagem.etapas ?? [];
    const naOrdem = [...etapas.flatMap((id) => instancias.filter((i) => i.id === id)), ...instancias.filter((i) => !etapas.includes(i.id))];
    for (const ref of new Set(naOrdem.map((i) => i.alvo.ref))) {
      fatos.unidades.push(await lerUnidade(ref, receitaDe(ref), naOrdem.filter((i) => i.alvo.ref === ref).map((i) => i.id)));
    }
  } else if (!fatos.pecasEmPartes && existsSync(join(pasta, 'receita.js'))) {
    fatos.unidades.push(await lerUnidade(peca, join(pasta, 'receita.js'), []));
  }
  return fatos;
}

/* ---- as regras: cada uma devolve `{ lugar, foco?, parte?, falta }` quando casa, e null quando não ---- */

const naPeca = (lugar, falta) => ({ lugar, falta });
const naUnidade = (lugar, u, falta, parte = null) => ({ lugar, foco: u.ref, parte, falta });
/* A regra que se aplica a cada parte, na ordem da montagem, ou à receita única. */
const porUnidade = (casa) => (f) => { for (const u of f.unidades) { const r = casa(u, f); if (r) return r; } return null; };
const fechou = (u) => Boolean(u.ultima.medidas.passou && u.ultima.veredito && rodadaFechou(u.ultima.veredito).fechou);
/* A decisão da pessoa sobre a última rodada: a gravada para ela, que cita a rodada, ou o aceite vigente de uma instância na montagem. */
const decisaoDaPessoa = (u, f) => u.decisoes.find((d) => d.rodada === u.ultima?.numero) ?? (u.instancias.some((i) => f.aceites.has(i)) ? { efeito: 'aceita' } : null);
const semRodadaPorDecisao = (u) => Boolean(u.declaracao?.valida);
const ausentesDaRodada = (u) => { const entregues = new Set((u.ultima.partes ?? []).map((p) => p.nome)); return u.ordem.filter((nome) => !entregues.has(nome)); };
const cita = (nomes) => nomes.map((n) => `\`${n}\``).join(', ');

function contradicao(f) {
  for (const u of f.unidades.filter((x) => x.receita)) {
    if (u.rodadas.length && !f.alinhamento.aceite) {
      return naUnidade('situacao-irregular', u, `o aceite da pessoa ao alinhamento, na seção "Aceite" do ALINHAMENTO.md: há ${u.rodadas.length} rodada(s) gravada(s) sem ele`);
    }
    if (u.declaracao && !u.declaracao.valida && !u.declaracao.velha) return naUnidade('situacao-irregular', u, `um ${ARQUIVO_SEM_RODADA} bem escrito: ${u.declaracao.problema}`);
  }
  return null;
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
  const falta = [...f.alinhamento.falta, ...semTecnicas.map(({ u, partes }) => `o campo \`tecnicas\` de ${cita(partes)}${f.montagem ? ` em ${u.ref}` : ''}`)];
  if (!falta.length) return null;
  return semTecnicas.length ? naUnidade('alinhar', semTecnicas[0].u, falta.join('; ')) : naPeca('alinhar', falta.join('; '));
}

const semAceite = (f) => (f.alinhamento.aceite ? null : naPeca('alinhar', 'só o aceite da pessoa ao alinhamento, na seção "Aceite" do ALINHAMENTO.md'));

function semPrancha(f) {
  const nomes = ehPasta(f.pastaDasReferencias) ? readdirSync(f.pastaDasReferencias) : [];
  const imagem = Object.keys(f.papeis).find((img) => f.papeis[img].papel === 'principal' && !['svg', 'png'].some((e) => nomes.includes(`${img}.prancha.${e}`)));
  return imagem ? naPeca('referencia', `a prancha da referência principal ${imagem} (${imagem}.prancha.svg ou .png nas referências)`) : null;
}

function escolhaEmAberto(f) {
  for (const nome of nomesDe(f.pastaDasReferencias, '.esboco.json')) {
    const esboco = lerJson(join(f.pastaDasReferencias, nome), f.raiz);
    if (esboco?.emAberto === true && !esboco.escolha) return naPeca('escolher-forma', `a escolha da pessoa, no campo "escolha" de ${nome}`);
  }
  return null;
}

function ajusteSolto(u, f) {
  for (const nome of nomesDe(join(u.pastaRodadas, 'ajustes'), '.json')) {
    if (!IMPRESSAO.test(lerJson(join(u.pastaRodadas, 'ajustes', nome), f.raiz)?.absorvidoPor ?? '')) {
      return naUnidade('absorver-ajuste', u, `o ajuste rodadas/ajustes/${nome} na receita, com o hash dela no campo "absorvidoPor"`);
    }
  }
  return null;
}

function parteSemPasso(u, f) {
  /* a pausa da pessoa sobre a receita de hoje vale antes da parte que falta: a regra 9 responde por ela */
  if (u.igualADaRodada && decisaoDaPessoa(u, f)?.efeito === 'pausa' && !semRodadaPorDecisao(u)) return null;
  let partes;
  try { partes = u.partesSemPasso(); } catch (erro) { return naUnidade('modelar-parte', u, `a lista de PASSOS da receita, que não se deixa ler (${primeiraLinha(erro.message)})`); }
  return partes.length ? naUnidade('modelar-parte', u, `o passo que dá o nome à parte na receita${partes.length > 1 ? `; sem passo também ${cita(partes.slice(1))}` : ''}`, partes[0]) : null;
}

function semJulgamento(u, f) {
  if (semRodadaPorDecisao(u)) return null;
  if (!u.ultima) return naUnidade('criticar', u, 'a primeira rodada da receita, com o veredito do crítico');
  if (!u.igualADaRodada) return naUnidade('criticar', u, `a rodada da receita de hoje: ela mudou desde a rodada ${u.ultima.numero}, a última gravada`);
  if (u.ultima.medidas.passou && !u.ultima.veredito && !decisaoDaPessoa(u, f)) return naUnidade('criticar', u, `o veredito do crítico sobre a rodada ${u.ultima.numero}, que passou nas medidas`);
  return null;
}

/* As regras 9 e 10 só recebem a rodada da receita de hoje, porque a 8 vem antes. */
function esperaDecisao(u, f) {
  if (semRodadaPorDecisao(u)) return null;
  const { numero } = u.ultima;
  const comando = comandoDaDecisao(u.ref, numero);
  const decisao = decisaoDaPessoa(u, f);
  if (decisao) return decisao.efeito === 'pausa' ? naUnidade('decidir', u, `a pessoa retomar a peça, que ela pausou na rodada ${numero}; a decisão nova se grava por ${comando} --substituir`) : null;
  if (ausentesDaRodada(u).length) return null;
  if (fechou(u)) {
    const daMontagem = u.instancias.length ? `npm run etapas -- procedural/pecas/${f.peca}/montagem.json --fixar ${u.instancias[0]} --por "<quem, data: palavras>" quando ela aceita, e, quando não, ` : '';
    return naUnidade('decidir', u, `a decisão da pessoa sobre a forma da rodada ${numero}, gravada por ${daMontagem}${comando}`);
  }
  const { acao, motivo } = proximaAcao(u.rodadas, u.paradas);
  return acao === 'parar-limite' || acao === 'parar-sem-convergencia' ? naUnidade('decidir', u, `a decisão da pessoa sobre a parada do laço (${motivo}), gravada por ${comando}`) : null;
}

function pedeCorrecao(u, f) {
  if (semRodadaPorDecisao(u)) return null;
  const { numero, medidas, veredito } = u.ultima;
  const decisao = decisaoDaPessoa(u, f);
  if (decisao && decisao.efeito !== 'muda') return null;
  const defeitos = (veredito?.defeitos ?? []).map((d) => d.parte);
  const ausentes = ausentesDaRodada(u);
  const citadas = decisao?.partes ?? [...defeitos, ...ausentes];
  /* a ordem é a do PLANO; o nome que o PLANO não tem vem por último */
  const parte = [...u.ordem, ...citadas].find((p) => citadas.includes(p)) ?? null;
  if (decisao) return naUnidade('modelar-parte', u, `a mudança que a pessoa pediu na rodada ${numero}: ${decisao.decisao}`, parte);
  if (defeitos.includes(parte)) return naUnidade('modelar-parte', u, `a correção de ${defeitos.filter((p) => p === parte).length} defeito(s) que a rodada ${numero} aponta na parte`, parte);
  if (parte) return naUnidade('modelar-parte', u, `a parte nas partes da rodada ${numero}, a última`, parte);
  return naUnidade('modelar-parte', u, medidas.passou ? `a nota mínima na rodada ${numero}: o crítico deu ${veredito.nota} e não apontou defeito` : `a medida que a rodada ${numero} reprovou`);
}

function semAceiteDeInstancia(f) {
  for (const u of f.montagem ? f.unidades : []) {
    const instancia = u.instancias.find((i) => !f.aceites.has(i));
    if (instancia) return naUnidade('montar', u, `o aceite da instância ${instancia} em montagem.etapas.json`);
  }
  return null;
}

function semArquivo(u) {
  if (!u.destino) return null;
  const { formato, caminho } = u.destino;
  if (typeof caminho !== 'string' || !caminho) throw new Error(`${u.ref}: o destino do PLANO recebeu ${JSON.stringify(u.destino)}; esperado { formato, caminho }, com o caminho relativo à pasta da peça.`);
  return existsSync(resolve(u.pasta, caminho)) ? null : naUnidade('exportar', u, `o arquivo ${caminho} (${formato}), que o destino do PLANO declara`);
}

/** As regras do mapa, na ordem: a posição na lista, a partir de 1, é o número da regra. */
export const REGRAS = Object.freeze([
  contradicao, alinhamentoIncompleto, semAceite, semPrancha, escolhaEmAberto,
  /* 6 a 10, por parte */ ajusteSolto, parteSemPasso, semJulgamento, esperaDecisao, pedeCorrecao,
  semAceiteDeInstancia, porUnidade(semArquivo), () => naPeca('fechada', 'nada; uma decisão nova da pessoa reabre a peça'),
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

/* ---- as duas janelas ---- */

const lista = (itens) => itens.map((i) => `- ${i}`).join('\n');

/* As receitas de que as janelas falam: a do foco ou, com o foco no objeto inteiro, todas as dele. */
const unidadesDoFoco = (f, lugar) => { const u = f.unidades.find((x) => x.ref === lugar.foco); return u ? [u] : f.unidades; };

function imagensSemPapel(f) {
  const nomes = ehPasta(f.pastaDasReferencias) ? readdirSync(f.pastaDasReferencias).sort() : [];
  return nomes.filter((n) => /\.(png|jpe?g|webp)$/i.test(n) && !/prancha/i.test(n) && !Object.hasOwn(f.papeis, n.replace(/\.\w+$/, '')));
}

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
    linhas.push(`partes sem o campo \`tecnicas\`${de}: ${cita(semTecnicas) || 'nenhuma'}`, `contatos declarados${de}: ${u.contatos}`);
  }
  const a = f.alinhamento;
  linhas.push(`\`ALINHAMENTO.md\`: ${!existsSync(join(f.pasta, 'ALINHAMENTO.md')) ? 'não existe' : a.feito ? 'com as medidas e as partes' : `falta ${a.falta.join(' e ')}`}`);
  linhas.push(`aceite da pessoa: ${a.aceite ? 'gravado' : 'falta'}`);
  linhas.push(`referências: ${f.referencias.imagens} imagem(ns), ${f.referencias.contornos} contorno(s), ${f.referencias.pranchas} arquivo(s) de prancha`);
  const semPapel = imagensSemPapel(f);
  if (semPapel.length) linhas.push(`imagens sem papel em \`papeis.json\`: ${cita(semPapel)}`);
  const abertas = a.aceite ? [] : a.decisoes ?? [];
  linhas.push(`escolhas que dependem da pessoa: ${abertas.length || 'nenhuma escrita'}`);
  return lista([...linhas, ...abertas.map((d, i) => `escolha ${i + 1}: ${d}`)]);
}

/** As decisões da pessoa que valem para o foco, nas palavras gravadas; a substituída não entra. */
export function decisoesEmVigor(f, lugar) {
  const decisoes = [];
  if (f.alinhamento?.aceite) decisoes.push(`aceite do alinhamento: ${f.alinhamento.aceite.texto}`);
  const unidades = unidadesDoFoco(f, lugar).filter((u) => u.receita);
  for (const u of unidades) {
    const de = unidades.length > 1 ? ` de \`${u.ref}\`` : '';
    for (const d of u.decisoes) decisoes.push(`rodada ${d.rodada}${de}, ${d.efeito}${d.partes ? ` em ${cita(d.partes)}` : ''}: ${d.decisao}`);
    if (u.paradas.por) decisoes.push(`limite do laço${de}: ${u.paradas.por}`);
    if (u.declaracao?.valida) decisoes.push(`receita sem rodada${de}: ${u.declaracao.por}`);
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
  return `lugar: ${l.lugar} (regra ${l.regra}); foco: ${l.foco}${l.parte ? `, parte ${l.parte}` : ''}; falta: ${l.falta}`;
}

/* Os nomes de peça parecidos com o digitado: a até três letras de distância, ou um contido no outro; no máximo cinco, os mais próximos antes. */
function nomesParecidos(peca, raiz) {
  const acervo = join(raiz, 'procedural/pecas');
  return (ehPasta(acervo) ? readdirSync(acervo) : []).filter((n) => ehPasta(join(acervo, n))).map((nome) => ({ nome, d: distanciaDeEdicao(peca, nome) }))
    .filter(({ nome, d }) => d <= Math.min(3, Math.floor(peca.length / 3)) || nome.includes(peca) || peca.includes(nome))
    .sort((a, b) => a.d - b.d || (a.nome < b.nome ? -1 : 1)).slice(0, 5).map((x) => x.nome);
}

/** O lugar da peça com a ficha: `{ formato, versao, peca, papel, lugar, regra, foco, parte, falta, roteiro, ficha }`, com `ficha` nula quando não há. */
export async function lugarDaPeca(peca, { raiz = REPO, papel = 'quem-conduz', nova = false } = {}) {
  if (!PAPEIS.includes(papel)) throw new Error(`--papel recebeu '${papel}'; esperado um de: ${PAPEIS.join(', ')}.`);
  const fatos = await lerFatos(peca, { raiz });
  if (!fatos.existe && !nova) {
    const parecidos = nomesParecidos(peca, raiz);
    throw new Error(`não há peça \`${peca}\`; ${parecidos.length ? `as de nome parecido são ${parecidos.join(', ')}` : 'nenhuma tem nome parecido'}. Para começar uma peça nova: \`npm run lugar -- ${peca} --nova\`.`);
  }
  if (fatos.existe && nova) throw new Error(`a peça \`${peca}\` já existe, e --nova é para o nome que ainda não tem pasta. Para saber onde ela está: \`npm run lugar -- ${peca}\`.`);
  const lugar = lugarDosFatos(fatos);
  const daEtapa = FICHAS[lugar.lugar];
  let ficha = null;
  let semFicha = null;
  const roteiro = ROTEIRO_DO_LUGAR[lugar.lugar];
  if (!daEtapa) semFicha = `a ficha de ${lugar.lugar} ainda não existe; o comando de hoje que serve é npm run comecar -- ${roteiro}`;
  else if (!daEtapa.papeis.includes(papel)) semFicha = `a etapa ${lugar.lugar} não serve o papel ${papel}; a ficha dela é de ${daEtapa.papeis.join(', ')}. O agente despachado para propor o alinhamento a pede com npm run lugar -- ${peca}${nova ? ' --nova' : ''} --papel=quem-conduz e segue a seção "Sem a pessoa na rodada"`;
  else {
    const arquivo = `${PASTA_DAS_FICHAS}/${FICHA_DA_REGRA[lugar.regra] ?? daEtapa.arquivo}`;
    /* a função no lugar do texto: `$&` nas palavras da pessoa não é padrão de troca */
    const texto = readFileSync(join(REPO, arquivo), 'utf8')
      .replace(JANELAS.estado, () => estadoDoFoco(fatos, lugar)).replace(JANELAS.decisoes, () => decisoesEmVigor(fatos, lugar))
      .replaceAll(JANELAS.peca, peca).replaceAll(JANELAS.foco, lugar.foco);
    ficha = { arquivo, texto };
  }
  return { formato: 'modelar.lugar', versao: 1, papel, ...lugar, roteiro, ficha, semFicha };
}

export const emTexto = (l) => (l.ficha ? `${linhaDoLugar(l)}\n\n${l.ficha.texto.trimEnd()}` : `${linhaDoLugar(l)}\n${l.semFicha}`);

const AJUDA = `npm run lugar -- <peça> [--nova] [--papel=<papel>] [--json]   (node tools/cerebro/lugar.mjs)
Diz em que lugar do mapa do Cérebro a peça está e entrega a ficha dele. A primeira linha traz o lugar, a regra que casou, o foco e o
fato que falta. Só lê os fatos gravados na pasta da peça; não mede nem grava.

  <peça>     o nome da pasta em procedural/pecas/ (garrafa-de-vidro); a parte se lê pela peça dela
  --nova     a peça ainda não tem pasta: responde o lugar onde ela começa; sem isto, o nome sem pasta é recusado
  --papel    quem recebe a ficha: ${PAPEIS.join(', ')} (padrão quem-conduz)
  --json     a mesma resposta em JSON
  --ajuda    este texto`;

/** A linha de comando: devolve `{ codigo, texto }` sem sair do processo. */
export async function rodar(argv, { raiz = REPO } = {}) {
  try {
    const lido = lerArgumentos(argv, { opcoes: ['papel'], bandeiras: ['json', 'nova', 'ajuda'], posicional: { nome: 'a peça', obrigatorio: false } });
    if (lido.bandeira('ajuda')) return { codigo: 0, texto: AJUDA };
    if (!lido.posicional) return { codigo: 2, texto: `lugar: diga a peça.\n${AJUDA}` };
    const l = await lugarDaPeca(lido.posicional, { raiz, papel: lido.opcao('papel', 'quem-conduz'), nova: lido.bandeira('nova') });
    return { codigo: 0, texto: lido.bandeira('json') ? JSON.stringify(l, null, 2) : emTexto(l) };
  } catch (erro) { return { codigo: 2, texto: `lugar: ${erro.message}` }; }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { codigo, texto } = await rodar(process.argv.slice(2));
  (codigo === 0 ? console.log : console.error)(texto);
  process.exitCode = codigo;
}
