# Técnica: `familia`

A peça que é um caso de uma família de `procedural/familias/`: roda, cadeira, móvel de caixa, mola, parafuso, engrenagem, tubo. A receita escolhe um perfil, muda os números que o objeto pede e recebe os passos.

Não serve para a forma que nenhum parâmetro alcança: essa sai na receita, pela técnica dela, ou vira opção da família, como dito abaixo. A forma de dentro se faz pela técnica que o `PLANO` traz ao lado de `familia`.

## As operações

- `npm run familia -- ver` lista as famílias e os perfis; com `<família> --perfil=<perfil>`, diz os parâmetros com valor e faixa, as restrições e as partes que saem.
- `chamar(familia, id, parametros)`: `perfil` preenche tudo e o que vier junto vale mais. Comprimento em milímetro, ou em razão quando `ver` diz, e ângulo em graus. O número que o nome não explica, como uma forma de 1 a 3, se entende pelo valor que cada perfil lhe dá.
- `expandirChamadasDeComposicao` dá os passos já em metro, com o passo `parte` de cada parte.

## O trecho que roda

Uma cadeira de assento mais largo que o do perfil, com uma almofada que só este objeto tem:

```js
import { chamar, criarRegistroDeFamilias } from '../../familias/index.js';
import { expandirChamadasDeComposicao } from '../../nucleo/composicoes.js';
const familias = criarRegistroDeFamilias();
export const TABELA = { cadeira: { perfil: 'cadeira-de-madeira', larguraDoAssento: 480, alturaDoAssento: 450 }, almofada: { largura: 300, altura: 30, fundo: 200 } };
export function derivar(T = TABELA) {
  return { cadeira: chamar(familias.obter('cadeira'), 'cadeira', T.cadeira) };
}
export function gerarPassos(T = TABELA) {
  const { passos } = expandirChamadasDeComposicao(familias.registroComposicoes, [derivar(T).cadeira]);
  const nome = (n) => n.replace(/-(\w)/g, (_, c) => c.toUpperCase());
  return [
    ...passos.map(([op, a]) => (op === 'parte' ? [op, { ...a, nome: nome(a.nome) }] : [op, a])),
    ['cubo', { origemId: 1001, larg: m(T.almofada.largura), alt: m(T.almofada.altura), prof: m(T.almofada.fundo), em: [0, m(T.cadeira.alturaDoAssento), 0] }],
    ['parte', { nome: 'almofada', sel: { origem: { op: 'cubo', id: 1001 } } }],
  ];
}
```

A família numera as origens dela a partir de 1; as suas começam em 1001. O `PLANO` tem uma entrada para cada parte que a família dá, com o nome sem hífen, como `ver` o escreve, e traz `familiaProcedural`.

## A relação com as partes prontas

A medida que a família divide com outra parte é a mesma chave da `TABELA` nos dois lados. A família nasce na origem dela: `transladar` e `rotaciona` levam cada parte ao lugar, com a `sel` do passo `parte`.

## Os erros conhecidos

- "Aceito: valor em mm dentro da faixa": o número passou do limite, ou foi escrito em metro.
- "Aceito: parâmetro conhecido da família": o nome não existe, e a mensagem lista os que existem.
- A recusa por restrição diz a conta e o motivo. Mude o parâmetro que o alinhamento deixa livre.
- "`origemId` 1 ambígua", e partes sem face: um passo seu repetiu um número da família.
- "Parte(s) entregue(s) sem promessa", ou prometida e não entregue: o `PLANO` foi escrito sem `ver`, e parâmetro em zero ou outro perfil muda as partes. Devolva a quem conduz os nomes certos.
- "Material não existe em MATERIAIS": a família já pinta as partes; declare em `MATERIAIS` os nomes que a mensagem cita.

Quando a família não dá o pedido: o outro corpo entra na receita, como a almofada. A forma errada em todo objeto da família se conserta nela. O que só este objeto pede vira nela uma opção declarada, um parâmetro cujo padrão deixa os outros como estão. As duas últimas pedem novo aceite da família: devolva a quem conduz, com o parâmetro que proporia. Não mude à mão os passos que ela devolveu, nem a copie para a receita.

## Como conferir

A caixa do `descrever` contra as medidas combinadas, e a lista de partes contra o `PLANO`. A família que funde as partes numa malha só faz sair AVISO de casca aberta em todas: não se conserta, e o par delas não entra em `contatos`. Olhe a `vista:rapida` isométrica contra o que o alinhamento descreve: o perfil errado passa em toda a medida.
