#!/usr/bin/env node
/* valencia-2.mjs — por que a abertura recusa a chapa juntada. `node .../valencia-2.mjs [--ate=91] [--lados=normal,juncao,transicao,todas,tirando]`
 *
 * A conferência de casca da booleana (`cascaAberta`, procedural/nucleo/operacoes/booleanas.js) conta como não-manifold o vértice que tem menos de três faces.
 * Na malha uniforme nenhum vértice tem duas faces; na juntada, o meio da aresta da gaiola entre duas faces juntadas tem exatamente duas. Este script executa
 * os `--ate` primeiros passos (91: tudo o que vem antes do primeiro corte de janela) e conta, por lado, os vértices com menos de três faces, e, dos que sobram
 * no lado `tirando`, quantos são canto de verdade nas duas faces (a aresta da gaiola é curva, o vértice não sai sem mudar a superfície). */
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..');
const ARGS = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const { importarReceita, receitaDoModulo } = await import('../../../../tools/modelar/importar-receita.mjs');
const { resolverCaminhoReceita } = await import('../../../../tools/modelar/resolver-caminho-receita.mjs');
const { executarReceita, REGISTRO_DA_RECEITA } = await import('../../../../src/autoria/executar-receita.js');
const { registroComJuncao, cantosAlinhados } = await import('./juntar-coplanares.mjs');
const receita = receitaDoModulo(await importarReceita(resolverCaminhoReceita('furgao-realista', { raiz: REPO })));
const r = { ...receita, PASSOS: receita.PASSOS.slice(0, Number(ARGS.ate ?? 91)) };
const OPCOES = { normal: null, juncao: {}, transicao: { triangulos: 'transicao' }, todas: { triangulos: 'todas' }, tirando: { triangulos: 'transicao', tirarAlinhados: true } };
for (const lado of String(ARGS.lados ?? Object.keys(OPCOES).join(',')).split(',')) {
  const registro = OPCOES[lado] ? registroComJuncao(REGISTRO_DA_RECEITA, { ...OPCOES[lado], passos: r.PASSOS }) : REGISTRO_DA_RECEITA;
  const { neutro } = executarReceita(r, { registroOperacoes: registro });
  const faces = new Map();
  for (const f of neutro.F.values()) for (const v of f.vs) (faces.get(v) ?? faces.set(v, []).get(v)).push(f);
  const poucos = [...faces].filter(([, fs]) => fs.length < 3);
  let canto = 0, triangulo = 0;
  for (const [v, fs] of poucos) {
    if (fs.some((f) => f.vs.length === 3)) { triangulo++; continue; }
    const retos = fs.map((f) => { const n = f.vs.length, k = f.vs.indexOf(v); return cantosAlinhados([neutro.V.get(f.vs[(k - 1 + n) % n]), neutro.V.get(v), neutro.V.get(f.vs[(k + 1) % n])]) > 0; });
    if (retos.every((x) => !x)) canto++;
  }
  console.log(`${lado.padEnd(10)} faces ${neutro.F.size}, vértices com menos de 3 faces ${poucos.length} (canto de verdade nas duas faces ${canto}, numa face triângulo ${triangulo}), recusas ${neutro.orfaos.length}`);
}
