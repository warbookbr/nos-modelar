#!/usr/bin/env node
/* material-opcoes.mjs — a folha de opções de material de uma peça, numa abertura só da bancada.
 *
 * Plano da ferramenta de material, fatia 3. Cada opção é uma declaração do mesmo material da receita; a bancada abre a peça uma
 * vez (servidor, navegador, ativação lida do cache) e troca o material sobre a malha da página aberta, opção por opção, na mesma
 * câmera, luz e ambiente de reflexo. A folha sai em `<saida>/folha.png`, rotulada com os valores de cada opção, e o registro em
 * `<saida>/folha.json`, que `material:aplicar` lê para conferir a escolha.
 *
 * Uso: npm run material:opcoes -- <peça> <opcoes.json> [opções]
 *      npm run material:opcoes -- <peça> --material=<nome> --varrer=<campo>:<de>..<até>:<n> [--base=<arquivo.json>]
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CAMPOS, normalizarMaterial } from '../../src/autoria/material-da-receita.js';
import { lerArgumentos } from './argumentos.mjs';

const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const rel = (caminho) => relative(REPO, caminho).split('\\').join('/');

export const OPCOES = ['material', 'varrer', 'base', 'saida', 'vistas', 'selecionadas', 'modo', 'ambiente', 'res'];
export const BANDEIRAS = ['focar'];
export const AJUDA = `npm run material:opcoes -- <peça> <opcoes.json> [opções]
npm run material:opcoes -- <peça> --material=<nome> --varrer=<campo>:<de>..<até>:<n> [--base=<arquivo.json>]

Folha de opções de um material da receita, numa abertura só da bancada: a peça abre uma vez e cada opção troca o material
sobre a malha da página aberta, na mesma câmera e luz, com o ambiente de reflexo. Grava <saida>/folha.png e <saida>/folha.json
(o registro que material:aplicar confere).

  <opcoes.json>            { "material": "<nome na receita>", "opcoes": { "<nome da opção>": { <declaração inteira> } } }
  --material=<nome>        o material da receita (com --varrer, ou para conferir o do arquivo)
  --varrer=<campo>:<de>..<até>:<n>  n opções do campo numérico, de <de> a <até>, sobre a base (ex.: aspereza:0.3..0.9:4)
  --base=<arquivo.json>    a declaração de partida da varredura; sem ela, a da receita
  --saida=<pasta>          padrão tmp/material-opcoes/<peça>
  --vistas=<vista>         padrão isometrica (uma vista só; uma folha por vista)
  --selecionadas=<partes>  recorte por partes; --modo e --focar como na bancada
  --ambiente=<id>          padrão estudio (o ambiente de reflexo)
  --res=<LxA>              como na bancada
  --ajuda                  esta ajuda
`;

class ErroDeUso extends Error {}

/** Lê e confere o arquivo de opções: o material e ao menos duas opções, cada uma passando pelo normalizador. */
export function lerOpcoes(caminho, { raiz = REPO } = {}) {
  const arquivo = resolve(raiz, String(caminho));
  if (!/\.json$/.test(String(caminho)) || !existsSync(arquivo)) throw new ErroDeUso(`o arquivo de opções '${caminho}' não existe ou não é .json; ex.: {"material":"lataria","opcoes":{"a":{"cor":"#ffffff"},"b":{"cor":"#eeeeee"}}}.`);
  let lido;
  try { lido = JSON.parse(readFileSync(arquivo, 'utf8')); } catch (erro) { throw new ErroDeUso(`'${caminho}' não é JSON válido (${erro.message}).`); }
  return conferirOpcoes(lido, `'${caminho}'`);
}

export function conferirOpcoes(lido, origem = 'as opções') {
  if (!lido || typeof lido.material !== 'string' || !lido.opcoes || typeof lido.opcoes !== 'object' || Array.isArray(lido.opcoes)) {
    throw new ErroDeUso(`${origem} precisa ser { "material": "<nome>", "opcoes": { "<opção>": { declaração } } }, e veio ${JSON.stringify(lido)?.slice(0, 120)}.`);
  }
  const nomes = Object.keys(lido.opcoes);
  if (nomes.length < 2) throw new ErroDeUso(`${origem} traz ${nomes.length} opção(ões); a folha compara ao menos duas.`);
  for (const nome of nomes) {
    if (!/^[a-z0-9][a-z0-9-]*$/.test(nome)) throw new ErroDeUso(`${origem}: o nome de opção '${nome}' precisa ser minúsculo, com dígitos e hífens (vira nome de pasta).`);
    try { normalizarMaterial(lido.material, lido.opcoes[nome]); } catch (erro) { throw new ErroDeUso(`${origem}, opção '${nome}': ${erro.message}`); }
  }
  return { material: lido.material, opcoes: lido.opcoes };
}

/** `campo:de..até:n` em n opções sobre a base, nomeadas pelo campo e pelo valor. Determinístico; recusa campo não numérico e valor fora da faixa. */
export function gerarVarredura(texto, base, material) {
  const m = /^([A-Za-z]+):(-?[\d.]+)\.\.(-?[\d.]+):(\d+)$/.exec(String(texto));
  if (!m) throw new ErroDeUso(`--varrer espera <campo>:<de>..<até>:<n>, e veio '${texto}'; ex.: --varrer=aspereza:0.3..0.9:4.`);
  const [, campo, de, ate, n] = m;
  const regra = CAMPOS[campo];
  if (!regra || (regra.tipo !== 'numero' && regra.tipo !== 'inteiro')) {
    const numericos = Object.entries(CAMPOS).filter(([, r]) => r.tipo === 'numero' || r.tipo === 'inteiro').map(([c]) => c);
    throw new ErroDeUso(`--varrer: '${campo}' não é campo numérico do material; os numéricos são ${numericos.join(', ')}.`);
  }
  const [a, b, k] = [Number(de), Number(ate), Number(n)];
  if (k < 2 || k > 8) throw new ErroDeUso(`--varrer: n é de 2 a 8 opções, e veio ${k}.`);
  if (a < regra.min || b > regra.max || a > regra.max || b < regra.min) throw new ErroDeUso(`--varrer: ${campo} vai de ${regra.min} a ${regra.max}, e veio ${a}..${b}.`);
  const opcoes = {};
  for (let i = 0; i < k; i += 1) {
    let v = a + ((b - a) * i) / (k - 1);
    v = regra.tipo === 'inteiro' ? Math.round(v) : Math.round(v * 1000) / 1000;
    opcoes[`${campo.toLowerCase()}-${String(v).replace('-', 'm').replace('.', 'p')}`] = { ...base, [campo]: v };
  }
  return conferirOpcoes({ material, opcoes }, '--varrer');
}

/** O rótulo de uma opção: os campos dela que diferem do padrão do schema, em ordem do schema. */
export function rotuloDaOpcao(declaracao) {
  return Object.keys(CAMPOS).filter((c) => Object.hasOwn(declaracao, c)).map((c) => `${c} ${typeof declaracao[c] === 'object' ? JSON.stringify(declaracao[c]) : declaracao[c]}`).join(' · ');
}

const escapar = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** O HTML da folha: as imagens lado a lado, com o nome e os valores de cada opção embaixo. */
export function htmlDaFolha({ peca, material, itens }) {
  const celulas = itens.map(({ nome, declaracao, png }) => `<figure><img src="data:image/png;base64,${png.toString('base64')}"><figcaption><b>${escapar(nome)}</b><br>${escapar(rotuloDaOpcao(declaracao))}</figcaption></figure>`).join('');
  return `<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#fff;font:13px sans-serif;color:#222}h1{font-size:15px;margin:8px 12px}main{display:flex;gap:8px;padding:0 12px 12px}figure{margin:0;width:${Math.floor(100 / itens.length)}%}img{width:100%;display:block}figcaption{padding-top:4px;line-height:1.35}</style><h1>${escapar(peca)} · material ${escapar(material)}</h1><main>${celulas}</main>`;
}

/** A folha inteira. `dependencias` deixa o teste trocar a bancada. */
export async function folhaDeOpcoes({ peca, material, opcoes, origem = null, saida, vistas = 'isometrica', selecionadas = null, modo = null, focar = false, ambiente = 'estudio', res = null, dependencias = {} }) {
  const bancada = dependencias.bancada ?? await import('./olhar-bancada.mjs');
  const pasta = resolve(REPO, saida);
  mkdirSync(pasta, { recursive: true });
  const inicio = performance.now();
  const compartilhada = await bancada.abrirCapturaCompartilhada();
  const itens = [];
  const avisos = [];
  try {
    for (const [nome, declaracao] of Object.entries(opcoes)) {
      const arquivo = join(pasta, `opcao-${nome}.json`);
      writeFileSync(arquivo, `${JSON.stringify({ [material]: declaracao }, null, 2)}\n`);
      const argumentos = [peca, `--materiais=${rel(arquivo)}`, `--saida=${rel(join(pasta, nome))}`, '--sobrescrever', '--sem-contatos', `--vistas=${vistas}`, `--ambiente=${ambiente}`,
        ...(selecionadas ? [`--selecionadas=${selecionadas}`] : []), ...(modo ? [`--modo=${modo}`] : []), ...(focar ? ['--focar'] : []), ...(res ? [`--res=${res}`] : [])];
      const antes = performance.now();
      /* da segunda opção em diante, a troca vai à página aberta sem refazer o modelo; se ela não servir, a captura de sempre */
      if (itens.length) {
        const destino = join(pasta, nome, basename(itens[0].imagem));
        mkdirSync(dirname(destino), { recursive: true });
        const rapida = await bancada.fotografarTrocaDeMaterial({ compartilhada, peca, materiais: { [material]: declaracao }, arquivo: destino });
        if (rapida.trocado) {
          const segundos = Math.round((performance.now() - antes) / 100) / 10;
          itens.push({ nome, declaracao, segundos, relato: `materiais: ${material} trocado na página aberta, ${rapida.malhas} malha(s), sem refazer o modelo; ${rapida.msNaPagina} ms na página, marcas ${JSON.stringify(rapida.tempos)} s.\n`, png: readFileSync(destino), imagem: rel(destino) });
          continue;
        }
        avisos.push(`opção '${nome}': a troca na página aberta não serviu (${rapida.motivo}); capturada pelo caminho de sempre.`);
      }
      const r = await bancada.comoCLI(argumentos, { compartilhada });
      const segundos = Math.round((performance.now() - antes) / 100) / 10;
      if (!r.ok) throw new Error(`a captura da opção '${nome}' falhou:\n${r.stderr || r.stdout}`);
      const png = (r.resultado?.arquivos ?? []).find((a) => /\.png$/.test(a));
      if (!png) throw new Error(`a captura da opção '${nome}' não devolveu imagem.`);
      itens.push({ nome, declaracao, segundos, relato: `${r.stdout ?? ''}tempos por etapa (s): ${JSON.stringify(r.resultado?.tempos ?? {})}\n`, png: readFileSync(resolve(REPO, png)), imagem: rel(resolve(REPO, png)) });
    }
    const pagina = await compartilhada.browser.newPage({ viewport: { width: 520 * itens.length, height: 600 } });
    await pagina.setContent(htmlDaFolha({ peca, material, itens }), { waitUntil: 'load' });
    const folha = await pagina.screenshot({ type: 'png', fullPage: true });
    await pagina.close();
    writeFileSync(join(pasta, 'folha.png'), folha);
    const registro = {
      peca, material, origem, folha: rel(join(pasta, 'folha.png')), sha256: createHash('sha256').update(folha).digest('hex'),
      vistas, ambiente, selecionadas, opcoes, imagens: Object.fromEntries(itens.map((i) => [i.nome, i.imagem])), segundosPorOpcao: Object.fromEntries(itens.map((i) => [i.nome, i.segundos])),
      segundos: Math.round((performance.now() - inicio) / 100) / 10, cargasDePagina: compartilhada.cargas, avisos,
    };
    writeFileSync(join(pasta, 'relato.txt'), itens.map((i) => `opção ${i.nome} (${i.segundos} s)\n${i.relato}`).join('\n'));
    writeFileSync(join(pasta, 'folha.json'), `${JSON.stringify(registro, null, 2)}\n`);
    return registro;
  } finally {
    await compartilhada.fechar().catch(() => {});
  }
}

async function declaracaoDaReceita(peca, material) {
  const { resolverCaminhoReceita } = await import('./resolver-caminho-receita.mjs');
  const { importarReceita, receitaDoModulo } = await import('./importar-receita.mjs');
  const receita = receitaDoModulo(await importarReceita(resolverCaminhoReceita(peca, { raiz: REPO })));
  const declarados = receita.MATERIAIS ?? {};
  if (!Object.hasOwn(declarados, material)) throw new ErroDeUso(`'${material}' não é material de '${peca}'; os declarados são ${Object.keys(declarados).join(', ') || 'nenhum'}.`);
  return declarados[material];
}

export async function comoCLI(argv) {
  if (argv.includes('--ajuda') || argv.includes('--help') || argv.includes('-h')) return { codigo: 0, stdout: AJUDA };
  try {
    const soltos = argv.filter((a) => !a.startsWith('-'));
    if (soltos.length < 1 || soltos.length > 2) throw new ErroDeUso(`recebi ${soltos.length} argumento(s) soltos (${soltos.join(' ')}); espero <peça> e, sem --varrer, <opcoes.json>.\n${AJUDA}`);
    const lido = lerArgumentos(argv.filter((a) => a.startsWith('-')), { opcoes: OPCOES, bandeiras: BANDEIRAS });
    const [peca, arquivo] = soltos;
    const varrer = lido.opcao('varrer');
    let material = lido.opcao('material');
    let opcoes;
    if (varrer) {
      if (arquivo) throw new ErroDeUso('--varrer gera as opções; não passe também o arquivo de opções.');
      if (!material) throw new ErroDeUso('--varrer precisa de --material=<nome da receita>.');
      const base = lido.opcao('base') ? JSON.parse(readFileSync(resolve(REPO, lido.opcao('base')), 'utf8')) : await declaracaoDaReceita(peca, material);
      ({ opcoes } = gerarVarredura(varrer, base, material));
    } else {
      if (!arquivo) throw new ErroDeUso('dê o arquivo de opções, ou --material e --varrer.');
      const lidas = lerOpcoes(arquivo);
      if (material && material !== lidas.material) throw new ErroDeUso(`--material=${material} não é o material do arquivo (${lidas.material}).`);
      ({ material, opcoes } = lidas);
    }
    if (String(lido.opcao('vistas') ?? '').includes(',')) throw new ErroDeUso(`--vistas leva uma vista só na folha (veio '${lido.opcao('vistas')}'); faça uma folha por vista.`);
    const registro = await folhaDeOpcoes({
      peca, material, opcoes, origem: arquivo ?? `--varrer=${varrer}`, saida: lido.opcao('saida') ?? `tmp/material-opcoes/${peca}`,
      vistas: lido.opcao('vistas') ?? 'isometrica', selecionadas: lido.opcao('selecionadas'), modo: lido.opcao('modo'), focar: lido.bandeira('focar'),
      ambiente: lido.opcao('ambiente') ?? 'estudio', res: lido.opcao('res'),
    });
    return { codigo: 0, stdout: `${registro.avisos.map((a) => `aviso: ${a}\n`).join('')}folha: ${registro.folha} (${Object.keys(opcoes).length} opções de '${material}', ${registro.segundos} s, ${registro.cargasDePagina} carga(s) de página)\nregistro: ${registro.folha.replace(/folha\.png$/, 'folha.json')}\n`, registro };
  } catch (erro) {
    return { codigo: erro instanceof ErroDeUso || /não conheço|precisa de valor|bandeira/.test(erro.message) ? 2 : 1, stderr: `material:opcoes: ${erro.message}\n` };
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const r = await comoCLI(process.argv.slice(2));
  if (r.stdout) process.stdout.write(r.stdout);
  if (r.stderr) process.stderr.write(r.stderr);
  process.exit(r.codigo);
}
