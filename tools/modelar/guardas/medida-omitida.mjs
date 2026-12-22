/* medida-omitida.mjs — acha, na lista de passos, a medida que o gerador completa sozinho, sem executar nada.
 *
 * POR QUE EXISTE. Os geradores básicos dão um tamanho à medida que o passo não traz: sem `alt`, a chapa de 8 mm sai com 1 metro. O passo é
 * válido, a malha fecha e a peça passava em toda medição (reflexão da montagem, 2026-12-21). O nome errado na `TABELA` não cai aqui: ele
 * chega como `NaN`, e o núcleo o recusa.
 *
 * O padrão de cada campo é o que está em `procedural/nucleo/operacoes/` (`primitivas-basicas.js`, `primitivas-superficie.js`, `perfis.js`), em
 * milímetro. O campo de contagem (`lados`, `aneis`) fica de fora, porque o padrão dele não muda o tamanho da peça. */
const CAIXA = { larg: 1000, alt: 1000, prof: 1000 };
const REDONDO = { raio: 500, altura: 1000 };
export const MEDIDAS_COM_PADRAO = Object.freeze({
  cubo: CAIXA, chamferBox: { ...CAIXA, chanfro: 100 }, cilindro: REDONDO, cone: REDONDO, esfera: { raio: 500 }, extrusao: { altura: 1000 },
});

/** Os campos omitidos: `[{ passo, op, id, campo, milimetros }]`, com `passo` a posição na lista. O `lado` da caixa vale pelas três medidas dela. */
export function medidasOmitidas(passos) {
  return passos.flatMap(([op, a = {}] = [], passo) => Object.entries(Object.hasOwn(MEDIDAS_COM_PADRAO, op) ? MEDIDAS_COM_PADRAO[op] : {})
    .filter(([campo]) => a[campo] == null && !(Object.hasOwn(CAIXA, campo) && a.lado != null))
    .map(([campo, milimetros]) => ({ passo, op, id: a.origemId ?? null, campo, milimetros })));
}

/** O texto do aviso, ou null quando nenhum passo omite medida. */
export function avisoDeMedidaOmitida(passos) {
  const achados = medidasOmitidas(passos);
  if (!achados.length) return null;
  return `${achados.length} MEDIDA(S) OMITIDA(S)\n${achados.slice(0, 8).map((o) => `  passo ${o.passo}, \`${o.op}\`${o.id === null ? '' : ` de origemId ${o.id}`}: falta \`${o.campo}\`, que vale ${o.milimetros} mm`).join('\n')}\n  Não reprova. Escreva a medida no passo.`;
}
