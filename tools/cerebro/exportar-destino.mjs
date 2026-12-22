#!/usr/bin/env node
/* exportar-destino.mjs — gera o arquivo que o `destino` do PLANO declara, confere e grava o registro que fecha a etapa `exportar`.
 *
 * O arquivo mora em `exportacoes/`, que o git ignora, e se gera de novo da receita. O que fica é o `exportacao.json` ao lado da receita: o destino,
 * as fontes de que o arquivo saiu e a impressão de cada arquivo. A regra 12 do mapa compara as fontes com as de hoje.
 *
 * Recusa fora de `exportar` e de `fechada`, com o lugar certo. A exportação avulsa, para olhar uma peça a meio, é a dos comandos `exportar:*`, que
 * não gravam registro. A peça de montagem com parâmetro vindo de um vínculo só sai sozinha quando a TABELA dela traz o mesmo valor: a receita
 * exportada sem a montagem sairia de outro tamanho.
 *
 * Uso: npm run exportar:destino -- <peça> [--ajuda] */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lerArgumentos } from '../modelar/argumentos.mjs';
import { importarReceita, receitaDoModulo } from '../modelar/importar-receita.mjs';
import { lerFatos, linhaDoLugar, lugarDosFatos, REPO } from './lugar.mjs';
import { arquivoDaExportacao, fontesDoDestino } from './montar-e-exportar.mjs';

/* Cada exportador só é importado quando o destino o pede. Devolve `{ arquivos, prova }`, com a prova em uma linha. */
const EXPORTADORES = {
  step: async ({ u, saida }) => {
    const { diagnostico: d } = await (await import('../modelar/exportar-step.mjs')).exportarArquivoStep({ arquivo: u.ref, saida, unidade: u.destino.unidade, sobrescrever: true });
    return { arquivos: [saida], prova: provaDaMalha(d) };
  },
  obj: async ({ u, saida }) => {
    const { diagnostico: d } = await (await import('../modelar/exportar-obj.mjs')).exportarArquivoObj({ arquivo: u.receita, saida, unidade: u.destino.unidade, sobrescrever: true });
    return { arquivos: [saida], prova: provaDaMalha(d) };
  },
  glb: async ({ f, u, saida }) => {
    const objeto = u.destino.oQue === 'objeto';
    const { diagnostico: d } = await (await import('../modelar/exportar-gltf.mjs')).exportarArquivoGltf({ peca: objeto ? f.peca : u.ref, saida, ...(objeto && f.articulacoes.length ? { articulacoes: f.articulacoes } : {}) });
    return { arquivos: [saida], prova: `${d.partes} ${objeto ? 'peça(s)' : 'parte(s)'}, ${d.triangulos} triângulos${d.juntas ? `, ${d.juntas} junta(s)` : ''}${d.facesPuladas?.length ? `; ${d.facesPuladas.length} face(s) de área nula ficaram de fora` : ''}` };
  },
  ficha: async ({ f, saida }) => {
    const { ficha, caminhoFicha, caminhoMalha } = await (await import('../modelar/exportar-ficha.mjs')).exportarFicha({ objeto: f.peca, saida });
    return { arquivos: [caminhoFicha, caminhoMalha], prova: `${ficha.pecas.length} peça(s), ${ficha.juntas.length} junta(s), aceita pelo esquema` };
  },
};
const provaDaMalha = (d) => `${Array.isArray(d.corpos) ? d.corpos.length : d.corpos ?? '?'} corpo(s)`;

/* O parâmetro que a montagem dá à peça e a TABELA dela não traz. */
async function conferirVinculos(f, u, medir) {
  if (!f.montagem || u.destino.oQue === 'objeto') return;
  const instancias = u.instancias.filter((i) => (f.montagem.vinculos ?? []).some((v) => v.alvo?.instancia === i));
  if (!instancias.length) return;
  const { etapas } = await (medir ?? (await import('../modelar/etapas-da-montagem.mjs')).medirAgora)(join(f.pasta, 'montagem.json'));
  const tabela = receitaDoModulo(await importarReceita(u.receita))?.PARAMS ?? {};
  for (const i of instancias) for (const { param, valor, unidade } of etapas[i]?.parametros ?? []) {
    if (Math.abs(Number(tabela[param]) - valor) > 1e-9) {
      throw new Error(`${u.ref} sozinha sairia de outro tamanho: a montagem dá ${valor} ${unidade} a '${param}', e a TABELA dela traz ${tabela[param]}. Escreva ${valor} na TABELA, ou declare o destino com oQue: 'objeto'.`);
    }
  }
}

/** Exporta cada destino pendente da peça e grava o registro; devolve as linhas do que saiu e o lugar depois. */
export async function exportarDestino(peca, { raiz = REPO, exportadores = EXPORTADORES, medir = null } = {}) {
  const f = await lerFatos(peca, { raiz });
  if (!f.existe) throw new Error(`não há peça \`${peca}\` em procedural/pecas/.`);
  const lugar = lugarDosFatos(f);
  if (!['exportar', 'fechada'].includes(lugar.lugar)) throw new Error(`a peça ainda não chegou à exportação do destino, e nada foi gerado. ${linhaDoLugar(lugar)}\nPara um arquivo avulso, sem fechar a etapa: npm run exportar:step, exportar:obj ou exportar:gltf.`);
  const comDestino = f.unidades.filter((u) => u.destino);
  if (!comDestino.length) throw new Error('o PLANO não declara `destino`, e a peça fecha sem exportar. Para um arquivo avulso: npm run exportar:step, exportar:obj ou exportar:gltf.');
  const linhas = [];
  for (const u of comDestino) {
    await conferirVinculos(f, u, medir);
    const saida = join(u.pasta, u.destino.caminho);
    if (existsSync(saida)) rmSync(saida, { recursive: true, force: true });
    const { arquivos, prova } = await exportadores[u.destino.formato]({ f, u, saida });
    const vazio = arquivos.find((a) => !existsSync(a) || !statSync(a).size);
    if (vazio) throw new Error(`o exportador terminou e ${vazio} não existe ou está vazio; nada foi registrado.`);
    const gravados = arquivos.map((a) => { const bytes = readFileSync(a); return { nome: basename(a), bytes: bytes.length, sha256: `sha256:${createHash('sha256').update(bytes).digest('hex')}` }; });
    writeFileSync(arquivoDaExportacao(u), `${JSON.stringify({ formato: 'mecanifica.exportacao', versao: 1, destino: u.destino, fontes: fontesDoDestino(u, f), prova, arquivos: gravados }, null, 2)}\n`);
    linhas.push(...arquivos.map((a, i) => `gerado: ${relative(raiz, a).split(sep).join('/')}, ${gravados[i].bytes} bytes`), `conferido: ${prova}`);
  }
  return { linhas, lugar: lugarDosFatos(await lerFatos(peca, { raiz })) };
}

const AJUDA = `npm run exportar:destino -- <peça>   (node tools/cerebro/exportar-destino.mjs)
Gera o arquivo que o campo destino do PLANO declara, confere e grava exportacao.json ao lado da receita. Vale para a peça e, no objeto de
várias peças, para cada peça que declara destino. O destino se declara no alinhamento: { formato, caminho, oQue?, unidade? }.

  <peça>     o nome da pasta em procedural/pecas/
  --ajuda    este texto`;

/** A linha de comando: devolve `{ codigo, texto }` sem sair do processo. */
export async function rodar(argv, opcoes = {}) {
  try {
    const lido = lerArgumentos(argv, { bandeiras: ['ajuda'], posicional: { nome: 'a peça', obrigatorio: false } });
    if (lido.bandeira('ajuda')) return { codigo: 0, texto: AJUDA };
    if (!lido.posicional) return { codigo: 2, texto: `exportar:destino: diga a peça.\n${AJUDA}` };
    const { linhas, lugar } = await exportarDestino(lido.posicional, opcoes);
    return { codigo: 0, texto: [...linhas, linhaDoLugar(lugar)].join('\n') };
  } catch (erro) { return { codigo: 2, texto: `exportar:destino: ${erro.message}` }; }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { codigo, texto } = await rodar(process.argv.slice(2));
  (codigo === 0 ? console.log : console.error)(texto);
  process.exitCode = codigo;
}
