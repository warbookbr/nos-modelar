/* campos-de-material.mjs — a conferência dos campos de material: o efeito declarado de cada campo e a receita que lê valor de material.
 *
 * Plano da ferramenta de material, fatia 7. Duas perguntas que antes só a imagem respondia.
 *
 * O EFEITO DE CADA CAMPO. `conferirEfeitosDosCampos` cobra, nos dois sentidos, que todo campo de `CAMPOS` (o schema do material,
 * `src/autoria/material-da-receita.js`) tenha declaração em `EFEITO_DOS_CAMPOS` (`src/autoria/adaptar-three.js`) e que toda
 * declaração seja de um campo do schema. Depois mede: monta um quadrado com o material no padrão e com o campo mudado (e os campos
 * de `com` postos nos dois), e compara a fotografia do material e da geometria que o adaptador devolve. `traduzido` que não muda
 * nada reprova, e `guardado` ou `semEfeito` que muda também. Por fim lê o comentário do adaptador, as linhas `traduzido:`,
 * `guardado:` e `semEfeito:`, e cobra que cada uma liste exatamente os campos daquela categoria.
 *
 * A RECEITA QUE LÊ VALOR DE MATERIAL. A troca de material sobre a malha já executada (`--materiais` da bancada) reaproveita o neutro;
 * se um passo usou um valor de material para gerar geometria ou cor de face (`MATERIAIS[usa].cor` num pincel, por exemplo), o neutro
 * guardado fica com o valor velho e nada avisa. `leiturasDeMaterial` acha, no texto da receita e dos módulos locais que ela importa,
 * toda leitura de valor (`X.campo` ou `X[...]`) do objeto que a receita exporta como `MATERIAIS`; a declaração e `Object.keys` não
 * contam. É conferência de texto e pode apontar a leitura que só monta outro material: o aviso diz onde, e quem usa decide.
 *
 * Determinístico: lê só o disco do repositório e não usa relógio nem acaso. */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { CAMPOS, CAMPOS_ACEITOS } from '../../src/autoria/material-da-receita.js';
import { adaptarThree, EFEITO_DOS_CAMPOS } from '../../src/autoria/adaptar-three.js';

export const EFEITOS = Object.freeze(['traduzido', 'guardado', 'semEfeito']);
const ADAPTADOR = new URL('../../src/autoria/adaptar-three.js', import.meta.url);

/** Um valor fora do padrão para o campo, tirado da própria tabela do schema. */
export function valorFora(spec) {
  switch (spec.tipo) {
    case 'numero': case 'inteiro': {
      if (spec.padrao === null) return spec.tipo === 'inteiro' ? Math.round((spec.min + spec.max) / 2) : (spec.min + spec.max) / 2 * 0.7;
      return spec.padrao === spec.max ? spec.min : spec.max;
    }
    case 'cor': return '#c02010';
    case 'booleano': return !spec.padrao;
    case 'opcao': return [...spec.opcoes].reverse().find((o) => o !== spec.padrao);
    case 'relevo': return { tipo: 'prismas' };
    case 'imagem': return { gerador: 'xadrez', lado: 256 };
    default: throw new Error(`campos-de-material: tipo de campo '${spec.tipo}' sem valor de prova.`);
  }
}

const QUADRADO = () => ({
  V: new Map([[1, [0, 0, 0]], [2, [0.2, 0, 0]], [3, [0.2, 0.2, 0]], [4, [0, 0.2, 0]]]),
  F: new Map([[7, { id: 7, parte: 'p', vs: [1, 2, 3, 4], material: 'm', uv: { 1: [0, 1], 2: [1, 1], 3: [1, 0], 4: [0, 0] } }]]),
  partes: { p: {} },
  orfaos: [],
});

const cor = (c) => (c?.isColor ? c.getHexString() : null);
function somaDosDados(textura) {
  if (!textura?.image?.data) return null;
  const d = textura.image.data;
  let s = 0;
  for (let i = 0; i < d.length; i += 97) s = (s * 31 + d[i]) % 1_000_000_007;
  return [textura.image.width, textura.image.height, d.length, s, textura.repeat?.x];
}

/** A fotografia do que o adaptador faz com um material `m` num quadrado: tipo e propriedades do material, mapas e uv. */
export function fotografiaDoMaterial(definicao, { adaptar = adaptarThree } = {}) {
  const { partes } = adaptar(QUADRADO(), { materiais: { m: definicao } });
  return partes.get('p').children.filter((o) => o.isMesh).map((malha) => {
    const m = malha.material;
    const uv = malha.geometry.getAttribute('uv');
    return {
      tipo: m.type, cor: cor(m.color), aspereza: m.roughness, metalicidade: m.metalness, emissivo: cor(m.emissive),
      intensidadeEmissiva: m.emissiveIntensity, transparente: m.transparent, opacidade: m.opacity, lado: m.side, profundidade: m.depthWrite,
      verniz: m.clearcoat ?? null, asperezaDoVerniz: m.clearcoatRoughness ?? null, transmissao: m.transmission ?? null, ior: m.ior ?? null,
      espessura: m.thickness ?? null, atenuacao: cor(m.attenuationColor), distanciaDeAtenuacao: m.attenuationDistance ?? null,
      normal: somaDosDados(m.normalMap), mapaDeAspereza: somaDosDados(m.roughnessMap), imagem: somaDosDados(m.map),
      uv: uv ? Array.from(uv.array) : null,
    };
  });
}

/** As linhas `traduzido:`, `guardado:` e `semEfeito:` do comentário do adaptador, como listas de campos. */
export function listasDoComentario(fonte) {
  const listas = {};
  for (const efeito of EFEITOS) {
    const achado = fonte.match(new RegExp(`^\\s*${efeito}:\\s*(.*)$`, 'm'));
    listas[efeito] = achado === null ? null : achado[1].trim() === '(nenhum)' ? [] : achado[1].split(',').map((c) => c.trim()).filter(Boolean);
  }
  return listas;
}

/**
 * As recusas da conferência dos efeitos (lista vazia é verde). As três entradas têm padrão nos módulos de verdade e o teste as troca
 * para plantar o defeito.
 */
export function conferirEfeitosDosCampos({ campos = CAMPOS, efeitos = EFEITO_DOS_CAMPOS, fonteDoAdaptador = null, adaptar = adaptarThree } = {}) {
  const recusas = [];
  const nomes = Object.keys(campos);
  for (const campo of nomes) if (!Object.hasOwn(efeitos, campo)) recusas.push(`campo '${campo}' do schema sem declaração de efeito em EFEITO_DOS_CAMPOS`);
  for (const campo of Object.keys(efeitos)) if (!Object.hasOwn(campos, campo)) recusas.push(`declaração de efeito do campo '${campo}', que o schema não tem`);
  for (const [campo, dec] of Object.entries(efeitos)) {
    if (!Object.hasOwn(campos, campo)) continue;
    if (!EFEITOS.includes(dec?.efeito)) { recusas.push(`campo '${campo}': efeito '${dec?.efeito}' fora de ${EFEITOS.join(', ')}`); continue; }
    if (dec.efeito === 'guardado' && !dec.por) recusas.push(`campo '${campo}': guardado sem dizer quem o lê (por)`);
    const com = dec.com ?? {};
    const antes = JSON.stringify(fotografiaDoMaterial({ ...com }, { adaptar }));
    const depois = JSON.stringify(fotografiaDoMaterial({ ...com, [campo]: valorFora(campos[campo]) }, { adaptar }));
    const muda = antes !== depois;
    if (dec.efeito === 'traduzido' && !muda) recusas.push(`campo '${campo}': declarado traduzido, mas mudar o valor não muda o material da cena`);
    if (dec.efeito !== 'traduzido' && muda) recusas.push(`campo '${campo}': declarado ${dec.efeito}, mas mudar o valor muda o material da cena`);
  }
  const fonte = fonteDoAdaptador ?? readFileSync(ADAPTADOR, 'utf8');
  const listas = listasDoComentario(fonte);
  for (const efeito of EFEITOS) {
    if (listas[efeito] === null) { recusas.push(`o comentário do adaptador não tem a linha '${efeito}:'`); continue; }
    const esperado = Object.keys(efeitos).filter((c) => efeitos[c]?.efeito === efeito).sort();
    const escrito = [...listas[efeito]].sort();
    if (JSON.stringify(esperado) !== JSON.stringify(escrito)) {
      recusas.push(`o comentário do adaptador lista em '${efeito}:' ${escrito.join(', ') || '(nenhum)'}, e a tabela tem ${esperado.join(', ') || '(nenhum)'}`);
    }
  }
  return recusas;
}

/* ---------------------------------------------------------------- a receita que lê valor de material */

const semComentarios = (fonte) => fonte
  .replace(/\/\*[\s\S]*?\*\//g, (t) => t.replace(/[^\n]/g, ' '))
  .replace(/(^|[^:'"`\\])\/\/[^\n]*/g, (t, antes) => antes + ' '.repeat(t.length - antes.length));

/** Os nomes que guardam o objeto de materiais no texto: `MATERIAIS` e o que a receita põe em `MATERIAIS: <nome>`. */
function nomesDosMateriais(fonte) {
  const nomes = new Set(['MATERIAIS']);
  for (const m of fonte.matchAll(/\bMATERIAIS\s*:\s*([A-Za-z_$][\w$]*)/g)) nomes.add(m[1]);
  return nomes;
}

function importsLocais(arquivo, fonte, existe) {
  const saida = [];
  for (const m of fonte.matchAll(/\bfrom\s+['"](\.{1,2}\/[^'"]+)['"]/g)) {
    const alvo = path.resolve(path.dirname(arquivo), m[1]);
    if (existe(alvo) && /\.(m?js)$/.test(alvo)) saida.push(alvo);
  }
  return saida;
}

/**
 * Toda leitura de valor de material no texto da receita e dos módulos locais que ela importa (sem `node_modules` nem núcleo:
 * só o que fica na pasta da peça e acima dela até `procedural/pecas`, `procedural/familias` ou `tools/fixtures`). Devolve
 * `[{ arquivo, linha, trecho }]`, com o arquivo relativo a `raiz`.
 */
export function leiturasDeMaterial(arquivoDaReceita, { raiz = process.cwd(), lerFonte = (a) => readFileSync(a, 'utf8'), existe = existsSync } = {}) {
  const vistos = new Set();
  const fila = [path.resolve(arquivoDaReceita)];
  const leituras = [];
  const dentro = (a) => /[\\/](procedural[\\/](pecas|familias)|tools[\\/]fixtures)[\\/]/.test(a) || a === path.resolve(arquivoDaReceita);
  while (fila.length > 0) {
    const arquivo = fila.shift();
    if (vistos.has(arquivo) || !dentro(arquivo)) continue;
    vistos.add(arquivo);
    const fonte = semComentarios(lerFonte(arquivo));
    const nomes = nomesDosMateriais(fonte);
    const linhas = fonte.split('\n');
    linhas.forEach((texto, i) => {
      for (const nome of nomes) {
        if (new RegExp(`(?<![\\w$.])${nome.replace(/\$/g, '\\$')}\\s*(\\??\\.\\s*[A-Za-z_$]|\\??\\.?\\[)`).test(texto)) {
          leituras.push({ arquivo: path.relative(raiz, arquivo), linha: i + 1, trecho: texto.trim().slice(0, 160) });
          break;
        }
      }
    });
    fila.push(...importsLocais(arquivo, fonte, existe));
  }
  return leituras;
}

/** O aviso que a troca de material sobre a malha já executada dá, ou null quando a receita não lê valor de material. */
export function avisoDaTrocaSobreMalha(arquivoDaReceita, opcoes = {}) {
  const leituras = leiturasDeMaterial(arquivoDaReceita, opcoes);
  if (leituras.length === 0) return null;
  const onde = leituras.slice(0, 5).map((l) => `${l.arquivo}:${l.linha}`).join(', ');
  return `a receita lê valor de material fora da declaração (${onde}${leituras.length > 5 ? `, e mais ${leituras.length - 5}` : ''}); `
    + 'se esse valor gera geometria ou cor de face, a troca sobre a malha já executada a deixa com o valor velho. Para ver a troca '
    + 'inteira, edite MATERIAIS na receita e capture de novo, sem --materiais.';
}

export { CAMPOS_ACEITOS };
