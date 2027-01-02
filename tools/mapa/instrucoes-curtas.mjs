#!/usr/bin/env node
/* instrucoes-curtas.mjs — o gate das instruções curtas (`npm run instrucoes:check`), do plano
 * docs/modelar/planos/2026-12-04-instrucoes-curtas.md.
 *
 * Confere seis coisas:
 *   1. toda frase do texto antigo de um arquivo migrado, lida do commit gravado no mapa, tem entrada no mapa;
 *   2. o trecho de cada entrada está no destino dela, com espaços e quebras normalizados;
 *   3. as entradas de tipo passo, ordem, proibição, formato e parada têm destino no corpo;
 *   4. nenhuma entrada é cortada sem o campo `decisao` com a data e as palavras da pessoa;
 *   5. todo arquivo de apoio é apontado por um corpo numa frase que diz quando abri-lo, e nenhum é apontado só por outro apoio;
 *   6. o corpo de cada arquivo do escopo cabe em 500 palavras, e toda skill de `.claude/skills/` e todo agente de `.claude/agents/`
 *      está no escopo, fora o excluído pelo plano (o crítico visual, cuja impressão o `calibracao:check` grava).
 *
 * Os mapas moram em docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/mapas/, um JSON por arquivo migrado:
 *   { "origem": "<caminho>", "commit": "<hash do texto de antes>", "entradas": [
 *       { "texto": "<frase literal>", "tipo": "passo|ordem|proibicao|formato|parada|exemplo|caso|historia|porque",
 *         "destino": "corpo|cortada|<caminho do apoio ou de outra instrução>", "trecho": "<o que se acha no destino>",
 *         "decisao": "<data e palavras da pessoa, só para a cortada>" } ] }
 * Uma frase é uma sentença de parágrafo, um item de lista, uma linha de tabela ou um bloco de código; títulos e o cabeçalho YAML
 * não contam.
 *
 * Uso: npm run instrucoes:check            (confere tudo)
 *      npm run instrucoes:check -- --medir (lista as palavras de cada arquivo do escopo contra o teto)
 *
 * ---
 * defeito: skill ou agente acima do teto de palavras, frase migrada sem lugar novo ou apoio sem apontamento
 * escopo: [.claude/skills, .claude/agents]
 * camada: rapido
 * teto: 3
 * origem: instruções curtas, fatia 1, 2026-12-07
 * prova: tools/mapa/instrucoes-curtas.test.mjs, caso "1. a frase sem entrada reprova"
 * --- */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '../..');
export const PASTA_DOS_MAPAS = 'docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/mapas';
export const TETO_MIGRADO = 500;

/* O tamanho de hoje, medido sobre 5ee4966b em 2026-12-07 pela contagem deste gate (sequências separadas por espaço, cabeçalho
   incluído; dá de 1% a 4% acima do `wc -w` da tabela do plano, que não conta como palavra o travessão e a seta soltos); ver
   docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/medida.json. Desde a fatia 7, em 2026-12-17, a tabela é só o registro da
   partida e a lista do escopo: o teto é 500 para todos, migrados ou não, sem exceção. */
export const TETOS = {
  '.claude/skills/desenhar-prancha/SKILL.md': 2284,
  '.claude/skills/contorno-da-imagem/SKILL.md': 2140,
  '.claude/agents/modelador.md': 1755,
  '.claude/skills/alinhar-modelagem/SKILL.md': 1590,
  '.claude/skills/laco-de-modelagem/SKILL.md': 1526,
  '.claude/skills/prancha-dos-contornos/SKILL.md': 1437,
  '.claude/agents/desenhista-de-prancha.md': 1299,
  '.claude/skills/auditar-peca/SKILL.md': 1229,
  '.claude/skills/criar-peca/SKILL.md': 1042,
  '.claude/skills/auditar-montagem/SKILL.md': 960,
  '.claude/REGRAS-DOS-AGENTES.md': 698,
  '.claude/skills/esbocar-opcoes/SKILL.md': 700,
  '.claude/skills/modelar-carro-low-poly/SKILL.md': 500,
  '.claude/skills/modelar-robo-humanoide/SKILL.md': 500,
  '.claude/skills/objeto-de-estudo/SKILL.md': 500,
  '.claude/skills/absorver-ajuste-da-bancada/SKILL.md': 627,
  '.claude/agents/desenhador-de-contorno.md': 563,
  '.claude/agents/revisor-adversarial.md': 460,
  '.claude/agents/implementador.md': 385,
};

/* Fora do teto pela seção Excluído do plano: o crítico visual não é alterado, porque o `calibracao:check` grava a impressão dele. */
export const FORA_DO_TETO = ['.claude/agents/critico-visual.md'];

/* Onde mora o apoio de cada corpo: a pasta da skill, e, para o agente, a da skill que ele aplica. As regras comuns não aplicam skill e
   têm pasta própria, fora de `.claude/agents/`, onde todo `.md` vira definição de agente. */
export const PASTA_DO_APOIO = {
  '.claude/agents/modelador.md': '.claude/skills/criar-peca',
  '.claude/agents/desenhista-de-prancha.md': '.claude/skills/prancha-dos-contornos',
  '.claude/agents/desenhador-de-contorno.md': '.claude/skills/contorno-da-imagem',
  '.claude/REGRAS-DOS-AGENTES.md': '.claude/regras-dos-agentes',
};

/* Os apoios apontados sem a frase de quando abri-los. A lista esvaziou na fatia 6, quando os corpos que os apontavam passaram a este plano, e só
   encolhe: o apoio que passa a ser apontado com a situação tem de sair dela, e o gate reprova a entrada que já não falha. */
export const APONTAMENTOS_PENDENTES = [];

export const TIPOS = ['passo', 'ordem', 'proibicao', 'formato', 'parada', 'exemplo', 'caso', 'historia', 'porque'];
export const TIPOS_DO_CORPO = ['passo', 'ordem', 'proibicao', 'formato', 'parada'];

/* A frase que aponta o apoio diz a situação em que se abre. */
const DIZ_QUANDO = /\b(quando|antes d[eoa]|depois d[eoa]|ao |se |só se|leia|abra)/i;

/* Os campos que o índice do Cérebro (tools/mapa/indice-do-cerebro.mjs) acrescenta ao cabeçalho YAML. São metadado do índice e não
   leitura, e por isso saem da conta das réguas de tamanho: o teto de palavras daqui e o teto de bytes de tools/mapa/leitura-obrigatoria.mjs. */
export const CAMPOS_DO_INDICE = ['tipo', 'assuntos', 'vigencia', 'substitui', 'apoia-se', 'abertura'];
const LINHA_DO_INDICE = new RegExp(`^(?:${CAMPOS_DO_INDICE.join('|')}):.*\\n`, 'gm');
export function semCamposDoIndice(texto) {
  const m = /^---\r?\n[\s\S]*?\r?\n---/.exec(texto);
  return m ? m[0].replace(LINHA_DO_INDICE, '') + texto.slice(m[0].length) : texto;
}
export const contarPalavras = (texto) => texto.split(/\s+/).filter(Boolean).length;
export const normalizar = (texto) => texto.replace(/\s+/g, ' ').trim();

/** As frases de um texto markdown: sentenças de parágrafo, itens de lista, linhas de tabela e blocos de código. */
export function frases(texto) {
  const linhas = texto.replace(/\r\n/g, '\n').split('\n');
  let i = 0;
  if (linhas[0] === '---') { i = linhas.indexOf('---', 1) + 1; }
  const saida = [];
  let paragrafo = [];
  let item = null;
  const fecharParagrafo = () => {
    if (paragrafo.length) {
      const p = normalizar(paragrafo.join(' '));
      saida.push(...p.split(/(?<=[.!?:;])\s+(?=[A-ZÀ-Ú`"“(\[*_])/).map(normalizar).filter(Boolean));
    }
    paragrafo = [];
  };
  const fecharItem = () => { if (item !== null) saida.push(normalizar(item)); item = null; };
  for (; i < linhas.length; i++) {
    const l = linhas[i];
    if (/^\s*```/.test(l)) {
      fecharParagrafo(); fecharItem();
      const bloco = [l];
      for (i++; i < linhas.length && !/^\s*```/.test(linhas[i]); i++) bloco.push(linhas[i]);
      if (i < linhas.length) bloco.push(linhas[i]);
      saida.push(normalizar(bloco.join('\n')));
      continue;
    }
    if (/^\s*$/.test(l)) { fecharParagrafo(); fecharItem(); continue; }
    if (/^#{1,6}\s/.test(l)) { fecharParagrafo(); fecharItem(); continue; }
    if (/^\s*\|/.test(l)) {
      fecharParagrafo(); fecharItem();
      if (!/^\s*\|[\s|:-]+\|\s*$/.test(l)) saida.push(normalizar(l));
      continue;
    }
    if (/^\s*([-*+]|\d+[.)])\s+/.test(l)) { fecharParagrafo(); fecharItem(); item = l; continue; }
    if (item !== null && /^\s+\S/.test(l)) { item += ` ${l}`; continue; }
    fecharItem();
    paragrafo.push(l);
  }
  fecharParagrafo(); fecharItem();
  return saida;
}

/**
 * Confere um mapa contra o texto antigo e os destinos. `ler(caminho)` devolve o texto atual de um arquivo ou null.
 * Devolve a lista de falhas, cada uma uma frase.
 */
export function conferirMapa(mapa, textoAntigo, ler) {
  const falhas = [];
  const nome = mapa.origem ?? '(mapa sem origem)';
  const entradas = Array.isArray(mapa.entradas) ? mapa.entradas : [];
  const mapeadas = new Set(entradas.map((e) => normalizar(e.texto ?? '')));
  for (const f of frases(textoAntigo)) {
    if (!mapeadas.has(f)) falhas.push(`${nome}: a frase do texto antigo não tem entrada no mapa: "${f.slice(0, 120)}"`);
  }
  for (const e of entradas) {
    const rotulo = `${nome}: "${normalizar(e.texto ?? '').slice(0, 80)}"`;
    if (!TIPOS.includes(e.tipo)) falhas.push(`${rotulo} tem tipo "${e.tipo}" fora de ${TIPOS.join(', ')}`);
    if (e.destino === 'cortada') {
      if (!/\d{4}-\d{2}-\d{2}/.test(e.decisao ?? '') || normalizar(e.decisao ?? '').length < 20) {
        falhas.push(`${rotulo} foi cortada sem o campo decisao com a data e as palavras da pessoa`);
      }
      continue;
    }
    if (TIPOS_DO_CORPO.includes(e.tipo) && e.destino !== 'corpo') {
      falhas.push(`${rotulo} é ${e.tipo} e foi para ${e.destino}; passo, ordem, proibição, formato e parada ficam no corpo`);
    }
    const caminho = e.destino === 'corpo' ? mapa.origem : e.destino;
    const texto = caminho ? ler(caminho) : null;
    if (texto === null) { falhas.push(`${rotulo} aponta o destino ${caminho}, que não existe`); continue; }
    // O negrito não muda a regra: a régua de texto o tira do apoio, e o trecho do mapa continua valendo.
    const semEnfase = (t) => normalizar(t).replace(/\*\*/g, '');
    if (!normalizar(e.trecho ?? '') || !semEnfase(texto).includes(semEnfase(e.trecho))) {
      falhas.push(`${rotulo}: o trecho não está em ${caminho}`);
    }
  }
  return falhas;
}

/**
 * Os apontamentos dos apoios. `corpos` é { caminho: texto } dos corpos do escopo e `apoios` { caminho: texto } dos arquivos de
 * apoio. Todo apoio é apontado por um corpo numa frase que diz quando abri-lo.
 */
export function conferirApontamentos(corpos, apoios, pendentes = []) {
  const falhas = [];
  for (const p of pendentes) if (!(p in apoios)) falhas.push(`${p} está em APONTAMENTOS_PENDENTES e não é arquivo de apoio; tire-o da lista`);
  const apontaNaFrase = (texto, apoio, exigirQuando) => frases(texto).some((f) => {
    const nomeDoArquivo = apoio.split('/').pop();
    if (!f.includes(nomeDoArquivo)) return false;
    return !exigirQuando || DIZ_QUANDO.test(f);
  });
  for (const apoio of Object.keys(apoios)) {
    const corposQueApontam = Object.entries(corpos).filter(([, t]) => apontaNaFrase(t, apoio, false));
    if (!corposQueApontam.length) {
      const porApoio = Object.entries(apoios).some(([outro, t]) => outro !== apoio && apontaNaFrase(t, apoio, false));
      falhas.push(porApoio
        ? `${apoio} é apontado só por outro arquivo de apoio; a leitura tem um nível só, e o corpo é quem aponta`
        : `${apoio} não é apontado por nenhum corpo`);
      continue;
    }
    const comQuando = corposQueApontam.some(([, t]) => apontaNaFrase(t, apoio, true));
    if (comQuando && pendentes.includes(apoio)) {
      falhas.push(`${apoio} já é apontado com a situação; tire-o de APONTAMENTOS_PENDENTES em tools/mapa/instrucoes-curtas.mjs`);
    } else if (!comQuando && !pendentes.includes(apoio)) {
      falhas.push(`${apoio} é apontado por ${corposQueApontam.map(([c]) => c).join(', ')} sem uma frase que diga quando abri-lo`);
    }
  }
  return falhas;
}

/** O teto: 500 palavras para todo arquivo do escopo, e nenhuma skill ou agente da árvore fora do escopo sem estar em FORA_DO_TETO. */
export function conferirTetos(palavras, tetos = TETOS, daArvore = [], fora = FORA_DO_TETO) {
  const falhas = [];
  for (const caminho of Object.keys(tetos)) {
    if (!(caminho in palavras)) { falhas.push(`${caminho} está na tabela de tetos e não existe`); continue; }
    if (palavras[caminho] > TETO_MIGRADO) falhas.push(`${caminho} tem ${palavras[caminho]} palavras e o teto é ${TETO_MIGRADO}`);
  }
  for (const caminho of daArvore) {
    if (!(caminho in tetos) && !fora.includes(caminho)) falhas.push(`${caminho} é skill ou agente fora da tabela TETOS de tools/mapa/instrucoes-curtas.mjs; entra nela com o teto de ${TETO_MIGRADO}`);
  }
  return falhas;
}

/** As skills e os agentes da árvore: todo `.claude/skills/<nome>/SKILL.md` e todo `.md` direto em `.claude/agents/`. */
export function corposDaArvore(raiz = RAIZ) {
  const skills = existsSync(join(raiz, '.claude/skills')) ? readdirSync(join(raiz, '.claude/skills'))
    .map((n) => `.claude/skills/${n}/SKILL.md`).filter((c) => existsSync(join(raiz, c))) : [];
  const agentes = existsSync(join(raiz, '.claude/agents')) ? readdirSync(join(raiz, '.claude/agents'))
    .filter((n) => n.endsWith('.md')).map((n) => `.claude/agents/${n}`) : [];
  return [...skills, ...agentes];
}

function arquivosMd(pasta) {
  if (!existsSync(pasta)) return [];
  return readdirSync(pasta).flatMap((n) => {
    const c = join(pasta, n);
    return statSync(c).isDirectory() ? arquivosMd(c) : n.endsWith('.md') ? [c] : [];
  });
}

/** Os arquivos de apoio da árvore: todo .md na pasta de uma skill do escopo, fora o SKILL.md. */
export function apoiosDaArvore(raiz = RAIZ, tetos = TETOS) {
  const pastas = new Set(Object.keys(tetos).filter((c) => c.endsWith('/SKILL.md')).map((c) => dirname(c)));
  for (const p of Object.values(PASTA_DO_APOIO)) pastas.add(p);
  return [...pastas].flatMap((p) => arquivosMd(join(raiz, p))).map((c) => relative(raiz, c).split('\\').join('/'))
    .filter((c) => !c.endsWith('/SKILL.md'));
}

export function conferirArvore(raiz = RAIZ, lerDoCommit = (commit, caminho) => execFileSync('git', ['show', `${commit}:${caminho}`], { cwd: raiz, encoding: 'utf8', maxBuffer: 1 << 26 })) {
  const ler = (c) => (existsSync(join(raiz, c)) ? readFileSync(join(raiz, c), 'utf8') : null);
  const falhas = [];
  const pastaDosMapas = join(raiz, PASTA_DOS_MAPAS);
  const mapas = existsSync(pastaDosMapas) ? readdirSync(pastaDosMapas).filter((n) => n.endsWith('.json')) : [];
  const migrados = new Set();
  for (const n of mapas) {
    let mapa;
    try { mapa = JSON.parse(readFileSync(join(pastaDosMapas, n), 'utf8')); } catch (e) { falhas.push(`${n}: JSON inválido (${e.message})`); continue; }
    if (!mapa.origem || !mapa.commit) { falhas.push(`${n}: o mapa precisa de origem e commit`); continue; }
    migrados.add(mapa.origem);
    let antigo;
    try { antigo = lerDoCommit(mapa.commit, mapa.origem); } catch { falhas.push(`${n}: não deu para ler ${mapa.origem} no commit ${mapa.commit}`); continue; }
    falhas.push(...conferirMapa(mapa, antigo, ler));
  }
  const palavras = Object.fromEntries(Object.keys(TETOS).filter((c) => ler(c) !== null).map((c) => [c, contarPalavras(semCamposDoIndice(ler(c)))]));
  falhas.push(...conferirTetos(palavras, TETOS, corposDaArvore(raiz)));
  const corpos = Object.fromEntries(Object.keys(TETOS).filter((c) => ler(c) !== null).map((c) => [c, ler(c)]));
  const apoios = Object.fromEntries(apoiosDaArvore(raiz).map((c) => [c, ler(c)]));
  falhas.push(...conferirApontamentos(corpos, apoios, APONTAMENTOS_PENDENTES));
  return { falhas, palavras, migrados, mapas: mapas.length, apoios: Object.keys(apoios).length };
}

function executar() {
  if (process.argv.includes('--ajuda')) {
    console.log('Uso: npm run instrucoes:check [-- --medir]\nConfere o mapa de cada instrução migrada, o teto de palavras de cada corpo e o apontamento dos arquivos de apoio.\n--medir lista as palavras de cada arquivo contra o teto.');
    return;
  }
  const r = conferirArvore();
  if (process.argv.includes('--medir')) {
    for (const [c, n] of Object.entries(r.palavras).sort((a, b) => b[1] - a[1])) {
      console.log(`${String(n).padStart(5)} / ${TETO_MIGRADO}  ${c}`);
    }
  }
  if (r.falhas.length) {
    console.error(`instrucoes:check: ${r.falhas.length} falha(s)`);
    for (const f of r.falhas) console.error(`  - ${f}`);
    process.exit(1);
  }
  console.log(`instrucoes:check: ${Object.keys(r.palavras).length} arquivos no teto, ${r.mapas} mapa(s) conferido(s), ${r.apoios} arquivo(s) de apoio apontados.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) executar();
