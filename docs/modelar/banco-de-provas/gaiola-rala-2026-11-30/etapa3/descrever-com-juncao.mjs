#!/usr/bin/env node
/* descrever-com-juncao.mjs — o `descrever` do furgão com a malha juntada, para achar a medida ou a conferência de fora da receita que recusa ou muda.
 *
 *   ETAPA3_NUCLEO=<cópia> node descrever-com-juncao.mjs --lado=normal|juncao|tirando|semduas --saida=/caminho/texto.txt
 *
 * Usa o serviço do `descrever` (`descreverPecaReutilizavel`) com o registro do protótipo no lugar do registro da receita. O texto das duas
 * execuções (normal e juntada) é comparado por `diff`; o que muda é o que lê a malha da chapa. */
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const AQUI = dirname(fileURLToPath(import.meta.url));
const REPO = process.env.ETAPA3_NUCLEO ? resolve(process.env.ETAPA3_NUCLEO) : resolve(AQUI, '../../../../..');
const imp = (p) => import(pathToFileURL(resolve(REPO, p)).href);
const ARGS = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const { REGISTRO_DA_RECEITA } = await imp('src/autoria/executar-receita.js');
const { descreverPecaReutilizavel } = await imp('tools/modelar/descrever-peca.mjs');
const { importarReceita, receitaDoModulo } = await imp('tools/modelar/importar-receita.mjs');
const { resolverCaminhoReceita } = await imp('tools/modelar/resolver-caminho-receita.mjs');
const { registroComJuncaoGeral } = await import('./juntar.mjs');
const lado = ARGS.lado ?? 'normal';
const receita = receitaDoModulo(await importarReceita(resolverCaminhoReceita('furgao-realista', { raiz: REPO })));
const registro = lado === 'normal' ? null : registroComJuncaoGeral(REGISTRO_DA_RECEITA, { passos: receita.PASSOS, friso: 'nucleo', tirarAlinhados: lado === 'tirando', tirarDeDuasFaces: lado === 'semduas', tolMm: Number(ARGS.tol ?? 1e-6) });
const t0 = performance.now();
let r, erro = null;
try { r = await descreverPecaReutilizavel({ peca: 'furgao-realista', registroOperacoes: registro, resumo: !ARGS.completo }); } catch (e) { erro = String(e.stack); }
const texto = erro ? `ERRO\n${erro}\n` : `codigo ${r.codigo}\n--- stdout ---\n${r.stdout}\n--- stderr ---\n${r.stderr}\n`;
writeFileSync(String(ARGS.saida), texto);
console.log(lado, erro ? 'ERRO' : `codigo ${r.codigo}`, Math.round((performance.now() - t0) / 1000), 's');
