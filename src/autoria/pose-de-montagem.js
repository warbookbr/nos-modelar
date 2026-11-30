/* pose-de-montagem.js — a conta de pose única: a montagem resolvida levada a uma pose, juntas em cadeia incluídas.
 *
 * Plano `2026-11-14-modelagem-de-robo`, fatia 1 do método dos encaixes. Este módulo é puro (sem disco, sem relógio, sem sorteio) e é a conta de
 * girar a montagem em torno de um eixo por um ponto: a conferência de articulação, a família do cabo, a perna de prova e o esqueleto de bolas chamam as funções
 * daqui em vez de repetir a rotação de Rodrigues. `src/autoria/posicao-por-porta.js` ainda tem uma cópia idêntica de `rotacaoEmTorno` (para o giro da referência da porta),
 * fora do território do plano `2026-11-14-modelagem-de-robo`, que fica para quem tiver esse arquivo no território.
 *
 *   rotacaoEmTorno     a matriz de rotação (regra da mão direita) de um ângulo em radiano em torno de um eixo unitário.
 *   poseNoValor        a pose de uma instância com UMA junta no valor dado (radiano ou metro): gira em torno do eixo por `centro`, ou desliza.
 *   posarMontagem      a montagem resolvida com várias juntas em cadeia: `juntas` na ordem da raiz para a ponta, `valores` por id de junta.
 *
 * Cada junta é `{ id, tipo, eixo, centro, moveis }`: `eixo` unitário e `centro` em metro, ambos na pose zero (a porta do atuador da peça fixa), e `moveis` os ids das instâncias que ela leva (o móvel e o que acompanha, inclusive o que pende de juntas filhas). A junta filha
 * leva consigo o que pende dela, e por isso a conta aplica as juntas da ponta para a raiz, todas com o eixo e o centro da pose zero: o giro da
 * junta de fora move o eixo da de dentro junto, e juntas de centro coincidente e eixos diferentes (ombro de dois eixos) compõem pela ordem declarada. */

const ponto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const aplicarMatriz = (m, v) => [ponto(m[0], v), ponto(m[1], v), ponto(m[2], v)];
const multiplicarMatrizes = (a, b) => [0, 1, 2].map((i) => [0, 1, 2].map((j) => a[i][0] * b[0][j] + a[i][1] * b[1][j] + a[i][2] * b[2][j]));
const menos = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mais = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** A rotação de `angulo` (radiano, regra da mão direita) em torno do eixo unitário `k`, pela fórmula de Rodrigues. */
export function rotacaoEmTorno(k, angulo) {
  const c = Math.cos(angulo); const s = Math.sin(angulo); const t = 1 - c;
  return [
    [t * k[0] * k[0] + c, t * k[0] * k[1] - s * k[2], t * k[0] * k[2] + s * k[1]],
    [t * k[0] * k[1] + s * k[2], t * k[1] * k[1] + c, t * k[1] * k[2] - s * k[0]],
    [t * k[0] * k[2] - s * k[1], t * k[1] * k[2] + s * k[0], t * k[2] * k[2] + c],
  ];
}

const TOLERANCIA_DO_EIXO = 1e-6;
/** Confere o tipo (revolucao ou prismatica) e o eixo (vetor de 3 números de norma 1) da junta; sem isso um tipo escrito errado viraria giro em silêncio. */
function lerJunta(j) {
  if (j.tipo !== 'revolucao' && j.tipo !== 'prismatica') throw new Error(`pose da montagem: a junta '${j.id}' tem tipo ${JSON.stringify(j.tipo)}; esperado 'revolucao' ou 'prismatica'`);
  if (!Array.isArray(j.eixo) || j.eixo.length !== 3 || !j.eixo.every(Number.isFinite) || Math.abs(Math.hypot(...j.eixo) - 1) > TOLERANCIA_DO_EIXO) {
    throw new Error(`pose da montagem: o eixo da junta '${j.id}' é ${JSON.stringify(j.eixo)}; esperado um vetor de três números de norma 1 (tolerância ${TOLERANCIA_DO_EIXO}), que o giro e o deslize pedem unitário`);
  }
}

/**
 * A pose `{ rotacao, deslocamento }` depois de uma junta no valor `valor`: de revolução (`valor` em radiano), a pose girada em torno do eixo da junta
 * por `centro`; prismática (`valor` em metro), deslocada ao longo do eixo. O resto dos campos da pose (a escala) segue como veio.
 */
export function poseNoValor(pose, junta, valor) {
  lerJunta(junta);
  const { rotacao, deslocamento } = pose;
  if (junta.tipo === 'prismatica') return { ...pose, rotacao, deslocamento: mais(deslocamento, junta.eixo.map((v) => v * valor)) };
  const giro = rotacaoEmTorno(junta.eixo, valor);
  return { ...pose, rotacao: multiplicarMatrizes(giro, rotacao), deslocamento: mais(aplicarMatriz(giro, menos(deslocamento, junta.centro)), junta.centro) };
}

/**
 * A montagem resolvida na pose: cada instância que uma junta move é levada pelo valor dela em `valores` (id da junta para radiano ou metro; a junta sem valor fica parada).
 * `juntas` vêm da raiz para a ponta (a junta filha depois da pai) e são aplicadas ao contrário, a ponta primeiro. Devolve outra montagem, com as mesmas
 * instâncias e só o `poseMundo` das que se movem trocado; a entrada não muda.
 */
export function posarMontagem(resolvida, juntas, valores = {}) {
  const ids = new Set(resolvida.instancias.map((i) => i.id));
  const vistos = new Set();
  const conjuntos = juntas.map((j) => {
    lerJunta(j);
    if (vistos.has(j.id)) throw new Error(`pose da montagem: a junta '${j.id}' aparece duas vezes; cada junta tem um id só`);
    vistos.add(j.id);
    const moveis = new Set(j.moveis);
    if (moveis.size !== j.moveis.length) throw new Error(`pose da montagem: a junta '${j.id}' lista a mesma instância mais de uma vez em moveis (${j.moveis.join(', ')}); cada instância entra uma vez, ou a junta a giraria duas vezes`);
    for (const id of j.moveis) if (!ids.has(id)) throw new Error(`pose da montagem: a junta '${j.id}' move '${id}', que a montagem não tem; instâncias: ${[...ids].join(', ')}`);
    return moveis;
  });
  /* a ordem da raiz para a ponta: para cada par, a junta de depois move um subconjunto do que a de antes move (a filha pende da pai) ou nada em comum (ramos irmãos) */
  for (let i = 0; i < juntas.length; i += 1) for (let j = i + 1; j < juntas.length; j += 1) {
    const dentro = [...conjuntos[j]].filter((id) => conjuntos[i].has(id));
    if (dentro.length !== 0 && dentro.length !== conjuntos[j].size) {
      throw new Error(`pose da montagem: a junta '${juntas[j].id}' (move ${juntas[j].moveis.join(', ')}) vem depois de '${juntas[i].id}' (move ${juntas[i].moveis.join(', ')}) e não está dentro dela nem separada dela: as juntas vão da raiz para a ponta, e o que a de depois move é um subconjunto do que a de antes move, ou nada em comum; ponha '${conjuntos[i].size < conjuntos[j].size ? juntas[j].id : juntas[i].id}' antes`);
    }
  }
  for (const id of Object.keys(valores)) {
    if (!vistos.has(id)) throw new Error(`pose da montagem: valor para a junta '${id}', que não foi declarada; juntas: ${[...vistos].join(', ') || '(nenhuma)'}`);
    if (typeof valores[id] !== 'number' || !Number.isFinite(valores[id])) throw new Error(`pose da montagem: o valor da junta '${id}' é ${JSON.stringify(valores[id]) ?? String(valores[id])}; esperado um número finito (radiano ou metro), e a junta sem valor se deixa fora de valores`);
  }
  const poses = new Map(resolvida.instancias.map((i) => [i.id, i.poseMundo]));
  for (const junta of [...juntas].reverse()) {
    if (!Object.hasOwn(valores, junta.id)) continue;
    for (const id of junta.moveis) poses.set(id, poseNoValor(poses.get(id), junta, valores[junta.id]));
  }
  return { ...resolvida, instancias: resolvida.instancias.map((i) => (poses.get(i.id) === i.poseMundo ? i : { ...i, poseMundo: { ...i.poseMundo, ...poses.get(i.id) } })) };
}
