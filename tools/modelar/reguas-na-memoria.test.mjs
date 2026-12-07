/* reguas-na-memoria.test.mjs — as réguas de dobra, de vinco e de face degenerada na memória das medidas (plano da reconstrução rápida).
 * Com o armazém, a saída é a mesma de sem ele, a frio e a quente; a quente nenhuma superfície é refeita; a superfície cujo vértice mudou,
 * e a parte cuja face mudou, são medidas de novo e dão o que a régua direta dá sobre o estado novo; e o armazém de outra versão do código
 * não serve a medida guardada pela versão de antes. */
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { executarReceita } from '../../src/autoria/executar-receita.js';
import { idDoPasso } from '../../procedural/nucleo/nucleo.js';
import { dobraDaReceita } from './dobra-da-superficie.mjs';
import { importarReceita, receitaDoModulo } from './importar-receita.mjs';
import { resolverCaminhoReceita } from './resolver-caminho-receita.mjs';
import { medirFaceDegenerada } from './reguas-de-malha/face-degenerada.mjs';
import { vincoOcultoDaReceita } from './vinco-oculto.mjs';

const hash = (dado) => createHash('sha256').update(dado).digest('hex').slice(0, 32);
function armazemNaMemoria(versao, guardadas = new Map()) {
  const contagem = { lidas: 0, medidas: 0 };
  return {
    versao, hash, contagem, guardadas,
    ler(chave) { if (!guardadas.has(chave)) return undefined; contagem.lidas += 1; return structuredClone(guardadas.get(chave)); },
    gravar(chave, valor) { guardadas.set(chave, structuredClone(valor)); contagem.medidas += 1; },
  };
}
const semDesenho = ({ _desenho, ...resto }) => resto;
const reguas = (receita, executada, armazem) => ({
  dobra: dobraDaReceita(receita, {}, executada, { armazem }),
  vinco: semDesenho(vincoOcultoDaReceita(receita, {}, executada, { armazem })),
});
/* o mesmo estado com um vértice da pele do passo `passo` levado 5 cm para fora */
function comVerticeMovido(executada, passo, k) {
  const V = new Map(executada.neutro.V);
  const id = idDoPasso(passo, k);
  const p = V.get(id);
  V.set(id, [p[0] + 0.05, p[1] + 0.05, p[2] + 0.05]);
  return { entrada: executada.entrada, neutro: { ...executada.neutro, chapas: executada.neutro.chapas, V } };
}

describe('as réguas de superfície e de malha na memória das medidas', async () => {
  const receita = receitaDoModulo(await importarReceita(resolverCaminhoReceita('empilhadeira/alca')));
  const executada = executarReceita(receita);
  const passos = executada.neutro.chapas.map((c) => c.passo);

  it('dão a mesma saída sem armazém, a frio e a quente, e a quente não medem nada de novo', () => {
    const direta = reguas(receita, executada, null);
    const armazem = armazemNaMemoria('v1');
    expect(reguas(receita, executada, armazem)).toEqual(direta);
    expect(armazem.contagem.medidas).toBe(2 * passos.length);
    const quente = armazemNaMemoria('v1', armazem.guardadas);
    expect(reguas(receita, executada, quente)).toEqual(direta);
    expect(quente.contagem).toEqual({ lidas: 2 * passos.length, medidas: 0 });
    /* o desenho do vinco, que a imagem lê, refaz a superfície e dá o mesmo */
    const desenho = (a) => vincoOcultoDaReceita(receita, {}, executada, { armazem: a })._desenho.map((d) => d.segmentos);
    expect(desenho(armazemNaMemoria('v1', armazem.guardadas))).toEqual(desenho(null));
  });

  it('a superfície com um vértice mudado é medida de novo e dá o que a régua direta dá; a outra vem da memória', () => {
    const armazem = armazemNaMemoria('v1');
    const antes = reguas(receita, executada, armazem);
    const mudada = comVerticeMovido(executada, passos[0], 5);
    const direta = reguas(receita, mudada, null);
    expect(direta).not.toEqual(antes);
    const depois = armazemNaMemoria('v1', armazem.guardadas);
    expect(reguas(receita, mudada, depois)).toEqual(direta);
    expect(depois.contagem).toEqual({ lidas: 2 * (passos.length - 1), medidas: 2 });
  });

  it('a chave leva a versão do código: o armazém de outra versão mede tudo de novo', () => {
    const armazem = armazemNaMemoria('v1');
    reguas(receita, executada, armazem);
    medirFaceDegenerada(executada.neutro, { armazem });
    const outra = armazemNaMemoria('v2', armazem.guardadas);
    reguas(receita, executada, outra);
    medirFaceDegenerada(executada.neutro, { armazem: outra });
    expect(outra.contagem.lidas).toBe(0);
  });

  it('a face degenerada por parte: a mesma saída, e a parte mudada é medida de novo', () => {
    const neutro = executada.neutro;
    const direta = medirFaceDegenerada(neutro);
    const armazem = armazemNaMemoria('v1');
    expect(medirFaceDegenerada(neutro, { armazem })).toEqual(direta);
    const partes = new Set([...neutro.F.values()].map((f) => f.parte).filter(Boolean));
    expect(armazem.contagem.medidas).toBe(partes.size);
    /* uma face de uma parte esmagada num segmento: degenerada no estado novo */
    const face = [...neutro.F.values()].find((f) => f.parte && f.vs.length >= 3);
    const V = new Map(neutro.V);
    const [a, b] = face.vs;
    for (const v of face.vs.slice(2)) V.set(v, [...V.get(a)].map((x, k) => (x + V.get(b)[k]) / 2));
    const mudado = { ...neutro, V };
    const nova = medirFaceDegenerada(mudado);
    expect(nova.faces.length + nova.soNaPecaInteira.length).toBeGreaterThan(direta.faces.length + direta.soNaPecaInteira.length);
    const depois = armazemNaMemoria('v1', armazem.guardadas);
    expect(medirFaceDegenerada(mudado, { armazem: depois })).toEqual(nova);
    expect(depois.contagem.medidas).toBeGreaterThanOrEqual(1);
  });

  it('defeito plantado: a parte que não mudou é julgada de novo quando outra parte muda a caixa da peça, e com ela o piso', () => {
    /* a parte a tem um triângulo de módulo 1e-9: acima do piso dela (caixa de 0,1 m) e abaixo do piso da peça com a parte b a 2 m */
    const neutroCom = (longe) => ({
      V: new Map([[0, [0, 0, 0]], [1, [0.1, 0, 0]], [2, [0.05, 1e-8, 0]], [3, [0, 0.1, 0.1]], [4, [0, 0, 0]], [5, [longe, 0, 0]], [6, [0, longe, 0]]]),
      F: new Map([[0, { id: 0, vs: [0, 1, 2], parte: 'a' }], [1, { id: 1, vs: [0, 1, 3], parte: 'a' }], [2, { id: 2, vs: [4, 5, 6], parte: 'b' }]]),
    });
    const perto = neutroCom(0.1); const longe = neutroCom(2);
    const direta = medirFaceDegenerada(longe);
    expect(direta.soNaPecaInteira.map((f) => f.id)).toEqual([0]);
    expect(medirFaceDegenerada(perto).soNaPecaInteira).toEqual([]);
    const armazem = armazemNaMemoria('v1');
    expect(medirFaceDegenerada(perto, { armazem })).toEqual(medirFaceDegenerada(perto));
    expect(medirFaceDegenerada(longe, { armazem: armazemNaMemoria('v1', armazem.guardadas) })).toEqual(direta);
  });
});

/* A versão das medidas assina o fecho dos imports de cada régua que a memória guarda, contado aqui à parte pelo texto dos imports: a
   subdivisão, o núcleo e a versão do `earcut` (em `package-lock.json`) entram, e a régua que saísse das raízes falha. */
describe('a versão das medidas cobre tudo o que as réguas guardadas importam', async () => {
  const { readFileSync } = await import('node:fs');
  const { dirname, resolve } = await import('node:path');
  const { arquivosDasMedidas } = await import('./armazem-das-medidas.mjs');
  const RAIZ = resolve(import.meta.dirname, '../..');
  const fecho = (inicio) => {
    const vistos = new Set(); const pilha = [inicio];
    while (pilha.length) {
      const f = pilha.pop();
      if (vistos.has(f)) continue;
      vistos.add(f);
      for (const [, alvo] of readFileSync(f, 'utf8').matchAll(/^\s*(?:import|export)\s[^'"]*?from\s+['"](\.{1,2}\/[^'"]+)['"]/gm)) pilha.push(resolve(dirname(f), alvo));
    }
    return vistos;
  };
  it('defeito plantado: cada arquivo do fecho das réguas de dobra, de vinco e de face degenerada está na versão, com o `package-lock.json`', () => {
    const assinados = new Set(arquivosDasMedidas());
    const reguas = ['tools/modelar/dobra-da-superficie.mjs', 'tools/modelar/vinco-oculto.mjs', 'tools/modelar/reguas-de-malha/face-degenerada.mjs'];
    const faltam = reguas.flatMap((r) => [...fecho(resolve(RAIZ, r))]).filter((f) => !assinados.has(f));
    expect(faltam).toEqual([]);
    for (const f of ['procedural/nucleo/subdivisao.js', 'procedural/nucleo/nucleo.js', 'package-lock.json']) expect(assinados.has(resolve(RAIZ, f))).toBe(true);
  });
});
