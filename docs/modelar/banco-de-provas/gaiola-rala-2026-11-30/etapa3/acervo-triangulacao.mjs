#!/usr/bin/env node
/* acervo-triangulacao.mjs — o efeito da correção da triangulação (fatia 4) no acervo inteiro: por peça, quantas faces de quatro ou mais cantos mudam de
 * triangulação entre a `triangularFace` de antes e a de agora, e quantas saem com triângulo invertido (e quantos mm² fora) de cada lado.
 *   node acervo-triangulacao.mjs --antiga=/caminho/triangulacao-antiga.js [--saida=acervo-triangulacao.json] [peca ...]
 * A antiga é `git show <commit-antes>:procedural/nucleo/triangulacao-face.js`. O retrato do acervo (`retrato-do-acervo.mjs`) mede caixa, volume, área e
 * faces pelo polígono, e não pela triangulação; este script mede a malha triangulada, que é o que a bancada e a exportação desenham. */
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { triangularFace as nova } from '../../../../../procedural/nucleo/triangulacao-face.js';
import { executarReceita } from '../../../../../src/autoria/executar-receita.js';
import { resolverCaminhoReceita } from '../../../../../tools/modelar/resolver-caminho-receita.mjs';
import { pecasParaMedir } from '../../../../../tools/modelar/reguas-de-malha/resumo-do-acervo.mjs';
import { medirTrianguloInvertido } from '../../../../../tools/modelar/reguas-de-malha/triangulo-invertido.mjs';

const args = process.argv.slice(2);
const opcao = (n) => args.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const antigaCaminho = opcao('antiga'); if (!antigaCaminho) { console.error('falta --antiga=<arquivo>'); process.exit(2); }
const { triangularFace: antiga } = await import(pathToFileURL(resolve(antigaCaminho)).href);
const pedidas = args.filter((a) => !a.startsWith('--'));
const pecas = pedidas.length ? pedidas : pecasParaMedir();
const linhas = [];
for (const peca of pecas) {
  try {
    const modulo = await import(pathToFileURL(resolverCaminhoReceita(peca)).href);
    const receita = modulo.default ?? modulo.receita;
    if (!receita || !Array.isArray(receita.PASSOS) || !receita.PASSOS.length) { linhas.push({ peca, motivo: 'sem passos' }); continue; }
    const { neutro } = executarReceita(receita);
    let mudam = 0, poligonos = 0, mudamSemDefeito = 0, mudamCruzadas = 0;
    for (const f of neutro.F.values()) {
      if (f.vs.length < 4) continue; poligonos++;
      const pts = f.vs.map((v) => neutro.V.get(v));
      if (JSON.stringify(antiga(pts)) !== JSON.stringify(nova(pts))) {
        mudam++;
        /* a face que muda sem que a triangulação de antes a deixasse invertida seria mudança fora do defeito */
        const so = { V: new Map(pts.map((p, i) => [i, p])), F: new Map([[0, { id: 0, vs: pts.map((_, i) => i) }]]) };
        const a1 = medirTrianguloInvertido(so, { triangular: antiga });
        if (!a1.total && !a1.cruzadas.length) mudamSemDefeito++;
        if (a1.cruzadas.length) mudamCruzadas++;
      }
    }
    const a = medirTrianguloInvertido(neutro, { triangular: antiga }), n = medirTrianguloInvertido(neutro, { triangular: nova });
    linhas.push({ peca, faces: neutro.F.size, poligonos, mudam, mudamSemDefeito, mudamCruzadas, invertidasAntes: a.total, invertidasAgora: n.total, cruzadasAntes: a.cruzadas.length, cruzadasAgora: n.cruzadas.length, areaForaCruzadasAntesMm2: +(a.cruzadas.reduce((x, f) => x + f.areaForaM2, 0) * 1e6).toFixed(3), areaForaCruzadasAgoraMm2: +(n.cruzadas.reduce((x, f) => x + f.areaForaM2, 0) * 1e6).toFixed(3), areaForaAntesMm2: +(a.areaForaM2 * 1e6).toFixed(3), areaForaAgoraMm2: +(n.areaForaM2 * 1e6).toFixed(3), idsInvertidasAgora: n.faces.slice(0, 5).map((f) => f.id) });
  } catch (e) { linhas.push({ peca, motivo: `não executou: ${String(e.message).split('\n')[0].slice(0, 120)}` }); }
}
const soma = (k) => linhas.reduce((s, l) => s + (l[k] ?? 0), 0);
const resumo = { pecasMedidas: linhas.filter((l) => !l.motivo).length, pecasQueMudam: linhas.filter((l) => l.mudam).length, facesQueMudam: soma('mudam'), facesQueMudamSemDefeitoAntes: soma('mudamSemDefeito'), facesCruzadasQueMudam: soma('mudamCruzadas'), areaForaCruzadasAntesMm2: +soma('areaForaCruzadasAntesMm2').toFixed(3), areaForaCruzadasAgoraMm2: +soma('areaForaCruzadasAgoraMm2').toFixed(3), invertidasAntes: soma('invertidasAntes'), invertidasAgora: soma('invertidasAgora'), cruzadasAntes: soma('cruzadasAntes'), cruzadasAgora: soma('cruzadasAgora'), areaForaAntesMm2: +soma('areaForaAntesMm2').toFixed(3), areaForaAgoraMm2: +soma('areaForaAgoraMm2').toFixed(3) };
const saida = { resumo, pecas: linhas };
if (opcao('saida')) writeFileSync(opcao('saida'), `${JSON.stringify(saida, null, 1)}\n`);
console.log(JSON.stringify(resumo, null, 1));
for (const l of linhas) if (l.mudam || l.invertidasAgora || l.cruzadasAgora) console.log(l.peca, 'mudam', l.mudam, 'invertidas antes/agora', l.invertidasAntes, l.invertidasAgora, 'cruzadas', l.cruzadasAgora);
if (resumo.facesQueMudamSemDefeitoAntes || resumo.facesCruzadasQueMudam || resumo.areaForaCruzadasAntesMm2 !== resumo.areaForaCruzadasAgoraMm2 || resumo.invertidasAgora) { console.log('FALHOU: face mudou sem defeito, cruzada mudou ou sobrou invertida'); process.exitCode = 1; }
console.log(`sem execução: ${linhas.filter((l) => l.motivo).length}`);
