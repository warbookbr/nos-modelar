#!/usr/bin/env node
/* receita-esqueleto.mjs — o esqueleto da receita de uma peça que ainda vai ser alinhada.
 *
 * `npm run receita:esqueleto -- <peça>` cria `procedural/pecas/<peça>/receita.js` com `PLANO` (objeto, referencias, escala, partes e
 * criteriosDeReprovacao), `contatos: []`, `TABELA = {}` e a cadeia `derivar`, `gerarPassos` e `PASSOS`, que a guarda do acervo cobra, sem nenhum passo. O alinhamento escreve o combinado direto no `PLANO`. Os campos
 * saem vazios, e o normalizador do `PLANO` recusa a receita até todos estarem preenchidos: `--objeto`, `--escala` e `--partes` só
 * adiantam o que a pessoa já disse, e a parte nasce com forma, técnica e `tecnicas` vazias, que a recusa também cobra.
 * Os comentários `A PREENCHER` saem quando `npm run alinhamento` grava o aceite. A pasta `referencias/` nasce com o `papeis.json` vazio.
 * O `ALINHAMENTO.md` nasce ao lado, com as seções que as ferramentas leem; o que já existe fica como está.
 *
 * `--pecas=a,b,c` cria o objeto de várias peças, na ordem de montagem: `partes/<peça>/receita.js` de cada uma, cada PLANO com uma parte do nome da
 * peça e a escala do objeto; o `montagem.json` versão 5, com `instancias` e `etapas`; e o `ALINHAMENTO.md` com as seções que as ferramentas leem.
 *
 * Recusa se a receita já existe. Uso: npm run receita:esqueleto -- <peça> [--objeto=<texto>] [--escala=<medida>:<milímetros>]
 * [--partes=a,b,c | --pecas=a,b,c]   (node tools/modelar/receita-esqueleto.mjs <peça> [--ajuda]) */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { lerArgumentos } from './argumentos.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const NOME_DE_PECA = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const NOME_DE_PARTE = /^[a-zA-Z][a-zA-Z0-9]*$/;

const AJUDA = `npm run receita:esqueleto -- <peça> [--objeto=<texto>] [--escala=<medida>:<milímetros>] [--partes=a,b,c | --pecas=a,b,c]
Cria em procedural/pecas/<peça>/ a receita.js com o PLANO vazio, contatos [] e TABELA {}, sem passos, o ALINHAMENTO.md com as seções
e referencias/ com o papeis.json, que diz o papel de cada imagem. O PLANO sai vazio de propósito: o normalizador o recusa até o alinhamento preencher objeto, referencias, escala, partes (com forma, tecnica e
tecnicas) e criteriosDeReprovacao.

  <peça>      nome da pasta: minúsculas, dígitos e hífen (furgao-realista)
  --objeto    o objeto e o recorte dele, já dito pela pessoa
  --escala    uma medida real e seu valor em milímetros, "comprimento total:4200"
  --partes    nomes das partes em camelCase, separados por vírgula (paraLamaDir,capo)
  --pecas     as peças de um objeto, na ordem de montagem, em nome de pasta (base,braco-superior): cria partes/<peça>/receita.js de cada uma,
              o montagem.json e o ALINHAMENTO.md
  --ajuda     este texto

Recusa se a receita já existe. Depois: escreva o combinado no PLANO, em referencias/ ponha as imagens versionáveis e, as de estudo com
marca, em referencias/locais/ (ignorada pelo git).
`;

const literal = (texto) => JSON.stringify(texto);

/** O texto da receita-esqueleto. `partes` é a lista de nomes; cada uma nasce com `forma`, `tecnica` e `tecnicas` vazias. `referencias` é onde a pasta delas fica. */
export function textoDoEsqueleto({ peca, objeto = '', escala = { medida: '', milimetros: 0 }, partes = [], referencias = 'referencias/' }) {
  const itens = partes.map((nome) => `    { nome: ${literal(nome)}, forma: '', tecnica: '', tecnicas: [] },`).join('\n');
  return `/* ${peca}: as medidas moram na TABELA, em milímetro, e os passos saem dela. */

export const TABELA = {};

export const CONTATOS = [];

/* A PREENCHER no alinhamento, que o aceite apaga; até lá o PLANO vazio é recusado: objeto, referencias (imagens em ${referencias}; as de estudo em ${referencias}locais/), escala, partes
 * (forma, tecnica em prosa e tecnicas, os nomes da lista da ficha de alinhar, a principal primeiro) e criteriosDeReprovacao (cada um uma frase verificável). */
export const PLANO = {
  objeto: ${literal(objeto)},
  referencias: [],
  escala: { medida: ${literal(escala.medida)}, milimetros: ${escala.milimetros} },
  partes: [${itens ? `\n${itens}\n  ` : ''}],
  criteriosDeReprovacao: [],
};

/* A receita fala em milímetro; só \`m()\` leva ao metro da malha. */
const m = (mm) => mm / 1000;

/** As posições e os comprimentos que dependem de mais de uma medida, ainda em milímetro. */
export function derivar(T = TABELA) {
  return {};
}

/** Os passos, com todo número vindo de T ou de D, passado por \`m()\`. */
export function gerarPassos(T = TABELA) {
  const D = derivar(T);
  return [];
}

const receita = {
  meta: { nome: ${literal(peca)}, desc: '' },
  PARAMS: TABELA,
  PLANO,
  /* A PREENCHER: onde fica a origem. O acervo inteiro usa y para cima, e \`guarda:referencial\` cobra a declaração já sem passo. */
  TOPO: { origem: 'a preencher no alinhamento; y para cima' },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
`;
}

const emCamelCase = (nome) => nome.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());

/** O `montagem.json` do objeto: uma instância e uma etapa por peça, na ordem de montagem. A pose e os encaixes são da etapa de montar. */
export function montagemDoEsqueleto(objeto, pecas) {
  const instancias = pecas.map((nome) => ({ id: emCamelCase(nome), alvo: { tipo: 'peca', ref: `${objeto}/${nome}` } }));
  return { formato: 'mecanifica.montagem', versao: 5, id: objeto, instancias, relacoes: [], etapas: instancias.map((i) => i.id), vinculos: [], posicoes: [] };
}

/** O `ALINHAMENTO.md` do objeto, com as seções que as ferramentas leem pelo título; na peça única a seção das partes não
 *  tem lista, porque o fluxo lê cada item como uma peça de `partes/`. Sem a tabela das medidas ele ainda conta como incompleto. */
export function alinhamentoDoEsqueleto(objeto, pecas = null) {
  return `# ${objeto}: alinhamento

## Medidas

Grau de realismo: a preencher.

A preencher: a tabela com as colunas Medida, Milímetros e Fonte.

## Partes

${pecas ? pecas.map((nome, i) => `${i + 1}. \`${nome}\``).join('\n') : 'Peça única, na `receita.js` desta pasta; as partes dela estão no `PLANO`. A lista numerada é só do objeto de várias peças.'}

${pecas ? `## Juntas

| Junta | Peças | Eixo em relação à junta anterior | Curso | Folga | O que não pode se tocar em nenhuma posição |
| --- | --- | --- | --- | --- | --- |

` : ''}## Aceite
`;
}

/* A pasta das imagens com o arquivo dos papéis; o que já existe fica como está. */
function criarReferencias(pasta) {
  mkdirSync(join(pasta, 'referencias'), { recursive: true });
  const papeis = join(pasta, 'referencias/papeis.json');
  if (!existsSync(papeis)) writeFileSync(papeis, `${JSON.stringify({ imagens: {} }, null, 2)}\n`, 'utf8');
}

function lerEscala(texto) {
  const corte = texto.lastIndexOf(':');
  const medida = corte < 0 ? '' : texto.slice(0, corte).trim();
  const milimetros = Number(corte < 0 ? NaN : texto.slice(corte + 1));
  if (!medida || !Number.isFinite(milimetros) || milimetros <= 0) {
    throw new Error(`--escala precisa ser <medida>:<milímetros>, como "comprimento total:4200"; veio ${JSON.stringify(texto)}.`);
  }
  return { medida, milimetros };
}

/** Cria o esqueleto. `raiz` é o repositório (injetável para o teste). Devolve `{ codigo, stdout, stderr }`. */
export function executar(argv, { raiz = REPO } = {}) {
  let lido;
  try {
    lido = lerArgumentos(argv, { opcoes: ['objeto', 'escala', 'partes', 'pecas'], bandeiras: ['ajuda'], posicional: { nome: 'a peça', obrigatorio: false } });
  } catch (erro) {
    return { codigo: 2, stdout: '', stderr: `receita:esqueleto: ${erro.message}\n${AJUDA}` };
  }
  if (lido.bandeira('ajuda')) return { codigo: 0, stdout: AJUDA, stderr: '' };
  const peca = lido.posicional;
  const falha = (mensagem, jaExiste) => ({ codigo: 2, stdout: '', stderr: `receita:esqueleto: ${mensagem}\n`, ...(jaExiste ? { jaExiste } : {}) });
  if (!peca) return { codigo: 2, stdout: '', stderr: `receita:esqueleto: diga a peça.\n${AJUDA}` };
  if (!NOME_DE_PECA.test(peca)) return falha(`'${peca}' não é nome de peça: use minúsculas, dígitos e hífen.`);
  let escala;
  let partes = [];
  let pecas = null;
  try {
    if (lido.opcao('escala') !== null) escala = lerEscala(lido.opcao('escala'));
    if (lido.opcao('partes') !== null) {
      partes = lido.opcao('partes').split(',').map((p) => p.trim()).filter(Boolean);
      const ruim = partes.find((p) => !NOME_DE_PARTE.test(p));
      if (ruim !== undefined) throw new Error(`--partes: '${ruim}' não é nome de parte (camelCase, letras e dígitos).`);
      if (new Set(partes).size !== partes.length) throw new Error('--partes não pode repetir nome.');
    }
    if (lido.opcao('pecas') !== null) {
      if (lido.opcao('partes') !== null) throw new Error('--pecas e --partes não vão juntos: --pecas cria um objeto de várias peças, e --partes nomeia as partes de uma peça só.');
      pecas = lido.opcao('pecas').split(',').map((p) => p.trim()).filter(Boolean);
      const ruim = pecas.find((p) => !NOME_DE_PECA.test(p) || !NOME_DE_PARTE.test(emCamelCase(p)));
      if (ruim !== undefined) throw new Error(`--pecas: '${ruim}' não é nome de peça (começa em letra; minúsculas, dígitos e hífen, como braco-superior).`);
      if (new Set(pecas).size !== pecas.length) throw new Error('--pecas não pode repetir nome.');
      if (pecas.length < 2) throw new Error('--pecas espera duas peças ou mais; para uma peça só, use --partes.');
    }
  } catch (erro) {
    return falha(erro.message);
  }
  if (pecas) {
    const pasta = join(raiz, 'procedural/pecas', peca);
    /* a pasta que só tem as referências é a peça que ainda vai nascer */
    if (existsSync(`${pasta}.js`) || ['receita.js', 'montagem.json', 'partes', 'ALINHAMENTO.md'].some((nome) => existsSync(join(pasta, nome)))) return falha(`'${peca}' já existe (procedural/pecas/${peca}); o esqueleto não o sobrescreve.`, peca);
    const gravar = (arquivo, texto) => { const alvo = join(pasta, arquivo); mkdirSync(dirname(alvo), { recursive: true }); writeFileSync(alvo, texto, { encoding: 'utf8', flag: 'wx' }); };
    for (const nome of pecas) gravar(`partes/${nome}/receita.js`, textoDoEsqueleto({ peca: `${peca}/${nome}`, objeto: lido.opcao('objeto') ?? '', escala, partes: [emCamelCase(nome)], referencias: '../../referencias/' }));
    gravar('montagem.json', `${JSON.stringify(montagemDoEsqueleto(peca, pecas), null, 2)}\n`);
    gravar('ALINHAMENTO.md', alinhamentoDoEsqueleto(peca, pecas));
    criarReferencias(pasta);
    return { codigo: 0, stdout: `criados em procedural/pecas/${peca}/: ${pecas.map((n) => `partes/${n}/receita.js`).join(', ')}, montagem.json, ALINHAMENTO.md e referencias/papeis.json. Cada PLANO sai incompleto, e o normalizador o recusa até o alinhamento o preencher.\n`, stderr: '' };
  }
  const caminho = join(raiz, 'procedural/pecas', peca, 'receita.js');
  if (existsSync(caminho) || existsSync(join(raiz, 'procedural/pecas', `${peca}.js`))) {
    return falha(`a receita de '${peca}' já existe (${caminho.replace(`${raiz}/`, '')}); o esqueleto não a sobrescreve.`, peca);
  }
  mkdirSync(dirname(caminho), { recursive: true });
  writeFileSync(caminho, textoDoEsqueleto({ peca, objeto: lido.opcao('objeto') ?? '', escala, partes }), { encoding: 'utf8', flag: 'wx' });
  const alinhamento = join(dirname(caminho), 'ALINHAMENTO.md');
  criarReferencias(dirname(caminho));
  const semAlinhamento = !existsSync(alinhamento);
  if (semAlinhamento) writeFileSync(alinhamento, alinhamentoDoEsqueleto(peca), 'utf8');
  return {
    codigo: 0,
    stdout: `criados em procedural/pecas/${peca}/: receita.js, referencias/papeis.json${semAlinhamento ? ' e ALINHAMENTO.md' : ' (o ALINHAMENTO.md já existia e ficou como estava)'}. O PLANO sai vazio: o normalizador o recusa até o alinhamento preencher objeto, referencias, escala, partes e criteriosDeReprovacao.\n`,
    stderr: '',
  };
}

const executadoComoCLI = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (executadoComoCLI) {
  const r = executar(process.argv.slice(2));
  /* a peça que já existe já tem lugar, e é ele que diz o que fazer com ela */
  if (r.jaExiste) { const { linhaDoLugar, lugarDaPeca } = await import('../cerebro/lugar.mjs'); r.stderr += `${linhaDoLugar(await lugarDaPeca(r.jaExiste))}\n`; }
  process.stdout.write(r.stdout);
  process.stderr.write(r.stderr);
  process.exitCode = r.codigo;
}
