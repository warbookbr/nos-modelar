#!/usr/bin/env node
/* material-amostra.mjs — a amostra rápida de um material numa forma de prova, sem montar a peça.
 *
 * Plano da ferramenta de material, fatia 4. O material vem de uma receita (`<peça>:<material>`) ou de um JSON avulso; a forma de
 * prova é escolhida pela projeção do relevo (cilíndrica vai ao cilindro, plana e caixa à placa) e, sem relevo, é a esfera. A forma
 * passa pelo mesmo núcleo, pelo mesmo adaptador e pelo mesmo estúdio da bancada (`criarAmbienteBancada`), numa página vazia do
 * servidor da bancada, e é desenhada no estúdio e no céu aberto. Ao lado vão a cor e os mapas de relevo e de aspereza que o
 * adaptador monta. Tudo numa imagem só, determinística: a mesma declaração dá o mesmo PNG.
 *
 * Uso: npm run material:amostra -- <peça>:<material> [opções]
 *      npm run material:amostra -- <material.json> [opções]
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { RELEVOS, normalizarMaterial } from '../../src/autoria/material-da-receita.js';
import { lerArgumentos } from './argumentos.mjs';

const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const rel = (caminho) => relative(REPO, caminho).split('\\').join('/');

export const OPCOES = ['saida', 'forma', 'lado'];
export const FORMAS = Object.freeze(['esfera', 'cilindro', 'placa']);
export const AMBIENTES_DA_AMOSTRA = Object.freeze(['estudio', 'ceu']);
export const AJUDA = `npm run material:amostra -- <peça>:<material> [opções]
npm run material:amostra -- <material.json> [opções]

Amostra rápida de um material numa forma de prova, sem montar a peça: a forma passa pelo núcleo, pelo adaptador e pelo estúdio
da bancada, e sai desenhada no estúdio e no céu aberto, com a cor e os mapas de relevo e de aspereza ao lado, numa imagem só.
A mesma declaração dá o mesmo PNG.

  <peça>:<material>        o material declarado em MATERIAIS da receita (ex.: materiais-de-prova:tintaComVerniz)
  <material.json>          um material avulso: { "nome": "<nome>", "material": { <declaração> } } ou só a declaração
  --forma=<forma>          esfera, cilindro ou placa; sem ela, pela projeção do relevo (cilíndrica: cilindro;
                           plana ou caixa: placa) e esfera sem relevo
  --lado=<px>              o lado de cada vista, de 128 a 1024 (padrão 384)
  --saida=<arquivo.png>    padrão tmp/material-amostra/<nome>.png
  --ajuda                  esta ajuda
`;

class ErroDeUso extends Error {}

/** A forma de prova da declaração normalizada: a pedida, ou a da projeção do relevo, ou a esfera. */
export function formaDaAmostra(normalizado, pedida = null) {
  if (pedida !== null && pedida !== undefined) {
    if (!FORMAS.includes(pedida)) throw new ErroDeUso(`--forma=${pedida} não existe; as formas são ${FORMAS.join(', ')}.`);
    return pedida;
  }
  /* o relevo composto escolhe a forma pelo primeiro item */
  const relevo = Array.isArray(normalizado.relevo) ? normalizado.relevo[0] : normalizado.relevo;
  if (!relevo) return 'esfera';
  const projecao = relevo.projecao ?? RELEVOS[relevo.tipo]?.projecao;
  return projecao === 'cilindrica' ? 'cilindro' : 'placa';
}

/** Os passos da forma de prova, em metro, com a parte `amostra` e o material dado. Determinístico. */
export function receitaDaForma(forma, nome, declaracao, { eixo = 'y' } = {}) {
  const passos = [];
  const aliases = [];
  let sel;
  if (forma === 'esfera') {
    const perfil = [];
    const pontos = 24;
    for (let i = 0; i <= pontos; i += 1) {
      const a = -Math.PI / 2 + (Math.PI * i) / pontos;
      perfil.push([i === 0 || i === pontos ? 0 : 0.1 * Math.cos(a), 0.1 + 0.1 * Math.sin(a)]);
    }
    passos.push(['lathe', { origemId: 1, lados: 64, em: [0, 0, 0], perfil }]);
    sel = { origem: { op: 'lathe', id: 1 } };
    passos.push(['liso', { angulo: 80, sel }]);
  } else if (forma === 'cilindro') {
    const em = eixo === 'y' ? [0, 0, 0] : [0, 0.1, 0];
    passos.push(['cilindro', { origemId: 1, raio: 0.1, altura: 0.14, lados: 64, eixo, em }]);
    passos.push(['liso', { angulo: 60, sel: { origem: { op: 'cilindro', id: 1 } } }]);
    aliases.push(['amostraInteira', { unir: [
      { origem: { op: 'cilindro', id: 1 } },
      { origem: { op: 'cilindro', id: 1, tampa: 'fundo' } },
      { origem: { op: 'cilindro', id: 1, tampa: 'topo' } },
    ] }]);
    sel = { alias: 'amostraInteira' };
  } else {
    passos.push(['cubo', { origemId: 1, larg: 0.22, alt: 0.012, prof: 0.22, em: [0, 0, 0] }]);
    sel = { origem: { op: 'cubo', id: 1 } };
  }
  passos.push(['parte', { nome: 'amostra', sel }]);
  passos.push(['material', { sel, usa: nome }]);
  return {
    meta: { nome: `amostra de ${nome}`, versao: '1.0.0', autor: 'Modelar', desc: `forma de prova ${forma} do material ${nome}` },
    PARAMS: {},
    ALIASES: aliases,
    MATERIAIS: { [nome]: declaracao },
    PASSOS: passos,
  };
}

/** Lê o alvo: `<peça>:<material>` pela receita, ou um JSON avulso. Devolve { nome, declaracao, origem }. */
export async function lerMaterialDoAlvo(alvo, { raiz = REPO } = {}) {
  const texto = String(alvo);
  if (/\.json$/.test(texto)) {
    const arquivo = resolve(raiz, texto);
    if (!existsSync(arquivo)) throw new ErroDeUso(`o material avulso '${texto}' não existe.`);
    let lido;
    try { lido = JSON.parse(readFileSync(arquivo, 'utf8')); } catch (erro) { throw new ErroDeUso(`'${texto}' não é JSON válido (${erro.message}).`); }
    const embrulhado = lido && typeof lido.material === 'object' && lido.material !== null && !Array.isArray(lido.material);
    const nome = embrulhado && typeof lido.nome === 'string' ? lido.nome : texto.replace(/^.*[\\/]/, '').replace(/\.json$/, '');
    return { nome, declaracao: embrulhado ? lido.material : lido, origem: texto };
  }
  const m = /^([^:]+):([A-Za-z][A-Za-z0-9]*)$/.exec(texto);
  if (!m) throw new ErroDeUso(`o alvo '${texto}' não é <peça>:<material> nem um .json; ex.: materiais-de-prova:tintaComVerniz.`);
  const [, peca, nome] = m;
  const { resolverCaminhoReceita } = await import('./resolver-caminho-receita.mjs');
  const { importarReceita, receitaDoModulo } = await import('./importar-receita.mjs');
  let receita;
  try { receita = receitaDoModulo(await importarReceita(resolverCaminhoReceita(peca, { raiz }))); } catch (erro) { throw new ErroDeUso(`a peça '${peca}' não abriu: ${erro.message}`); }
  const declarados = receita.MATERIAIS ?? {};
  if (!Object.hasOwn(declarados, nome)) throw new ErroDeUso(`'${nome}' não é material de '${peca}'; os declarados são ${Object.keys(declarados).join(', ') || 'nenhum'}.`);
  return { nome, declaracao: declarados[nome], origem: texto };
}

const escapar = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** O rótulo da folha: os campos declarados, na ordem em que vieram. */
export function rotuloDaDeclaracao(declaracao) {
  return Object.entries(declaracao).map(([c, v]) => `${c} ${typeof v === 'object' ? JSON.stringify(v) : v}`).join(' · ');
}

/* Roda dentro da página, no servidor da bancada: monta a forma pelo núcleo e pelo adaptador, desenha no estúdio da bancada em cada
   ambiente e lê os mapas do material. Devolve as imagens em data URL. */
async function desenharNaPagina({ receita, nome, ambientes, lado }) {
  const base = '/nos-modelar/src';
  /* o import vai num texto: o vitest reescreve `import()` no código desta função, e a página não conhece a reescrita */
  const importar = new Function('u', 'return import(u)');
  const [{ executarReceita }, { adaptarThree, mapasDoMaterial }, { normalizarMaterial: normalizar }, { criarAmbienteBancada }] = await Promise.all([
    importar(`${base}/autoria/executar-receita.js`), importar(`${base}/autoria/adaptar-three.js`),
    importar(`${base}/autoria/material-da-receita.js`), importar(`${base}/bancada/criar-ambiente.js`),
  ]);
  const canvas = document.createElement('canvas');
  canvas.style.cssText = `width:${lado}px;height:${lado}px;display:block`;
  document.body.append(canvas);
  const { neutro, entrada } = executarReceita(receita);
  const objeto = adaptarThree(neutro, { materiais: entrada.MATERIAIS, nome: 'amostra' }).raiz;
  const ambiente = criarAmbienteBancada(canvas, {});
  ambiente.definirPreferenciasCena({ grade: false, chao: true });
  ambiente.scene.add(objeto);
  ambiente.redimensionar();
  ambiente.definirObjeto(objeto);
  const vistas = {};
  for (const nomeDoAmbiente of ambientes) {
    ambiente.definirAmbienteDeReflexo(nomeDoAmbiente, { fixo: true });
    ambiente.renderer.render(ambiente.scene, ambiente.camera);
    vistas[nomeDoAmbiente] = canvas.toDataURL('image/png');
  }
  ambiente.destruir();
  canvas.remove();
  const mapas = mapasDoMaterial(normalizar(nome, receita.MATERIAIS[nome]), null);
  /* a aspereza do Three.js é lida do canal verde; ela sai em cinza desse canal, e o relevo em RGB */
  const imagemDoMapa = (textura, soVerde = false) => {
    if (!textura) return null;
    const { data, width, height } = textura.image;
    const c = document.createElement('canvas');
    c.width = width; c.height = height;
    const dados = new ImageData(width, height);
    for (let i = 0; i < width * height; i += 1) {
      const [r, g, b] = soVerde ? [data[i * 4 + 1], data[i * 4 + 1], data[i * 4 + 1]] : [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]];
      dados.data[i * 4] = r; dados.data[i * 4 + 1] = g; dados.data[i * 4 + 2] = b; dados.data[i * 4 + 3] = 255;
    }
    c.getContext('2d').putImageData(dados, 0, 0);
    return { url: c.toDataURL('image/png'), largura: width, altura: height };
  };
  return { vistas, relevo: imagemDoMapa(mapas?.normal), aspereza: imagemDoMapa(mapas?.aspereza, true) };
}

/** O HTML da folha: as vistas por ambiente e, ao lado, a cor e os mapas. */
export function htmlDaAmostra({ nome, origem, forma, declaracao, cor, desenho, lado }) {
  const celula = (titulo, conteudo) => `<figure><div class="q">${conteudo}</div><figcaption>${escapar(titulo)}</figcaption></figure>`;
  const imagem = (url) => `<img src="${url}" width="${lado}" height="${lado}">`;
  const mapa = (m, titulo) => celula(m ? `${titulo} (${m.largura}×${m.altura} px)` : `${titulo}: sem mapa`, m ? `<img class="m" src="${m.url}">` : '<div class="vazio"></div>');
  const celulas = [
    ...Object.entries(desenho.vistas).map(([amb, url]) => celula(amb === 'ceu' ? 'céu aberto' : 'estúdio', imagem(url))),
    celula(`cor ${cor}`, `<div class="cor" style="background:${escapar(cor)}"></div>`),
    mapa(desenho.relevo, 'relevo (normal)'),
    mapa(desenho.aspereza, 'aspereza (canal verde)'),
  ].join('');
  return `<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#fff;font:13px sans-serif;color:#222}h1{font-size:15px;margin:8px 12px 2px}p{margin:0 12px 8px;line-height:1.35}main{display:flex;gap:8px;padding:0 12px 12px;align-items:flex-start}figure{margin:0}.q{width:${lado}px;height:${lado}px;display:flex;align-items:center;justify-content:center;background:#f2f2f2}img{display:block}.m{width:${lado}px;height:${lado}px;image-rendering:pixelated}.cor,.vazio{width:${lado}px;height:${lado}px}figcaption{padding-top:4px}</style><h1>${escapar(nome)} · forma ${escapar(forma)} · ${escapar(origem)}</h1><p>${escapar(rotuloDaDeclaracao(declaracao))}</p><main>${celulas}</main>`;
}

/** A amostra inteira. `dependencias` deixa o teste trocar a bancada. */
export async function amostraDoMaterial({ nome, declaracao, origem, forma: pedida = null, saida = null, lado = 384, dependencias = {} }) {
  let normalizado;
  try { normalizado = normalizarMaterial(nome, declaracao); } catch (erro) { throw new ErroDeUso(erro.message); }
  const forma = formaDaAmostra(normalizado, pedida);
  const receita = receitaDaForma(forma, nome, declaracao, { eixo: (Array.isArray(normalizado.relevo) ? normalizado.relevo[0] : normalizado.relevo)?.eixo ?? 'y' });
  const arquivo = resolve(REPO, saida ?? `tmp/material-amostra/${nome}.png`);
  mkdirSync(resolve(arquivo, '..'), { recursive: true });
  const inicio = performance.now();
  const bancada = dependencias.bancada ?? await import('./olhar-bancada.mjs');
  const compartilhada = await bancada.abrirCapturaCompartilhada();
  try {
    const origemDoServidor = new URL(compartilhada.base).origin;
    const pagina = await compartilhada.browser.newPage({ viewport: { width: lado * 5 + 80, height: lado + 120 }, deviceScaleFactor: 1 });
    const endereco = `${origemDoServidor}/nos-modelar/__material-amostra.html`;
    await pagina.route(endereco, (rota) => rota.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset="utf-8"><body style="margin:0"></body>' }));
    await pagina.goto(endereco);
    const desenho = await pagina.evaluate(desenharNaPagina, { receita, nome, ambientes: AMBIENTES_DA_AMOSTRA, lado });
    await pagina.setContent(htmlDaAmostra({ nome, origem, forma, declaracao, cor: normalizado.cor ?? '#c9c9c9', desenho, lado }), { waitUntil: 'load' });
    const png = await pagina.screenshot({ type: 'png', fullPage: true });
    await pagina.close();
    writeFileSync(arquivo, png);
    return { arquivo: rel(arquivo), forma, sha256: createHash('sha256').update(png).digest('hex'), segundos: Math.round((performance.now() - inicio) / 100) / 10 };
  } finally {
    await compartilhada.fechar().catch(() => {});
  }
}

export async function comoCLI(argv, { dependencias = {} } = {}) {
  if (argv.includes('--ajuda') || argv.includes('--help') || argv.includes('-h')) return { codigo: 0, stdout: AJUDA };
  try {
    const soltos = argv.filter((a) => !a.startsWith('-'));
    if (soltos.length !== 1) throw new ErroDeUso(`recebi ${soltos.length} argumento(s) soltos (${soltos.join(' ')}); espero um, <peça>:<material> ou <material.json>.\n${AJUDA}`);
    const lido = lerArgumentos(argv.filter((a) => a.startsWith('-')), { opcoes: OPCOES, bandeiras: [] });
    const lado = lido.opcao('lado') === undefined || lido.opcao('lado') === null ? 384 : Number(lido.opcao('lado'));
    if (!Number.isInteger(lado) || lado < 128 || lado > 1024) throw new ErroDeUso(`--lado vai de 128 a 1024 px, inteiro, e veio '${lido.opcao('lado')}'.`);
    const { nome, declaracao, origem } = await lerMaterialDoAlvo(soltos[0]);
    const r = await amostraDoMaterial({ nome, declaracao, origem, forma: lido.opcao('forma') ?? null, saida: lido.opcao('saida') ?? null, lado, dependencias });
    return { codigo: 0, stdout: `amostra: ${r.arquivo} (forma ${r.forma}, ${r.segundos} s)\nsha256: ${r.sha256}\n`, resultado: r };
  } catch (erro) {
    return { codigo: erro instanceof ErroDeUso || /não conheço|precisa de valor|bandeira/.test(erro.message) ? 2 : 1, stderr: `material:amostra: ${erro.message}\n` };
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const r = await comoCLI(process.argv.slice(2));
  if (r.stdout) process.stdout.write(r.stdout);
  if (r.stderr) process.stderr.write(r.stderr);
  process.exitCode = r.codigo;
}
