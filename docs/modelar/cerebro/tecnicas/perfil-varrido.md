# Técnica: `perfil-varrido`

Uma seção que anda por um caminho no espaço e pode mudar de tamanho e de forma: alça, punho, cabo, tubo curvo, bico, lâmina.

Não serve quando o caminho é reto e a seção não muda (`extrusao`), quando ela é redonda em volta de um eixo reto (`revolucao`), nem para a chapa de contorno recortado, que sai em `extrusao`: varrida, ela ganha uma quina no meio da face (`npm run abrir -- armadilhas-do-loft`). A pele aberta é `chapa-de-lataria`.

## As operações

- `loft`, em metro: `secoes` são os pontos do caminho, em ordem, cada um `{ pos, raio }`, seção redonda, ou `{ pos, contorno }`, uma lista de `[u, w]` em sentido anti-horário. A ponta fecha com o polo, `raio: 0`, ou numa quina reta, `aresta: [[u, w], [u, w]]`.
- `lados`: quantos pontos toda seção tem, 8 se não vier. O contorno tem de trazer esse número.
- `orientacao`: a direção do mundo para onde o `u` aponta em todas as seções; o `w` é `u` × caminho. Ela é transversal ao caminho inteiro: na alça num plano, a normal do plano. Sem ela, o contorno lê-se `[z, -x]` num caminho que sobe em y, `[-z, -y]` em x e `[x, -y]` em z.
- Seção constante com raio nos cantos do caminho: `gaiolaVarrida`, com `fechada` e `tampas`, que alimenta uma `subdivisao`. Corpo oco: `passosDaCascaDoLoft`. A ficha das duas: `npm run capacidade -- <nome>`.

## O trecho que roda

Uma alça em arco, de seção oval mais larga nas pontas, presa num corpo redondo de eixo y:

```js
export const TABELA = { raioDoCorpo: 40, parede: 3, alturaDeBaixo: 25, alturaDeCima: 75, saida: 35, larguraNaPonta: 16, larguraNoMeio: 12, espessura: 8, trechos: 16, lados: 16 };
export function derivar(T = TABELA) {
  const x = T.raioDoCorpo - T.parede / 2; const meio = (T.alturaDeBaixo + T.alturaDeCima) / 2; const meia = (T.alturaDeCima - T.alturaDeBaixo) / 2;
  const oval = (largura) => Array.from({ length: T.lados }, (_, k) => {
    const a = (2 * Math.PI * k) / T.lados;
    return [(largura / 2) * Math.cos(a), (T.espessura / 2) * Math.sin(a)];
  });
  const secoes = Array.from({ length: T.trechos + 1 }, (_, k) => {
    const a = Math.PI * (k / T.trechos - 0.5); const t = Math.cos(a);
    return { pos: [x + T.saida * t, meio + meia * Math.sin(a), 0], contorno: oval(T.larguraNaPonta + (T.larguraNoMeio - T.larguraNaPonta) * t) };
  });
  const polo = (y) => ({ pos: [x - 0.5, y, 0], raio: 0 });
  return { secoes: [polo(T.alturaDeBaixo), ...secoes, polo(T.alturaDeCima)] };
}
export function gerarPassos(T = TABELA) {
  const secoes = derivar(T).secoes.map((s) => ({ ...s, pos: s.pos.map(m), ...(s.contorno ? { contorno: s.contorno.map((p) => p.map(m)) } : {}) }));
  return [
    ['loft', { origemId: 1, lados: T.lados, orientacao: [0, 0, 1], secoes }],
    ['liso', { sel: { origem: { op: 'loft', id: 1 } }, angulo: 40 }],
    ['parte', { nome: 'alca', sel: { origem: { op: 'loft', id: 1 } } }],
  ];
}
```

## A relação com as partes prontas

O caminho começa e acaba dentro da outra parte: no corpo oco, no meio da parede. Num corpo redondo, a borda da seção larga fica mais longe do eixo que o meio dela: `√(x² + (largura / 2)²)` também tem de ficar entre o raio de dentro e o de fora. O primeiro trecho sai quase na normal da superfície.

## Os erros conhecidos

- "O contorno tem 16 pontos, precisa ter exatamente 'lados' (8)": falta `lados` no `loft`.
- "Comprimento zero": o polo está na posição da seção vizinha. Afaste-o 0,5 mm no sentido do caminho, para trás na primeira ponta e para a frente na última.
- Seção girada, com a largura no lugar da espessura: passa na medida, e só a caixa da parte mostra. Declare `orientacao`, ou troque o `u` pelo `w`.
- "Paralela à tangente": a `orientacao` está no plano do caminho; use a normal dele.
- "Não é CCW": inverta a ordem do contorno.
- "Não é um sólido fechado", ou "casca aberta": falta o polo ou a `aresta` numa ponta.
- O caminho que dobra mais fechado que meia espessura faz o corpo se cruzar, e isso passa na medida: abra a curva.

## Como conferir

A caixa da parte no `descrever`: na alça num plano xy, o tamanho em z é a largura maior da seção. Olhe de frente para o plano do caminho, onde a curva facetada pede mais `trechos`, e de lado, onde se vê a largura. O corte `--corte=z:0` mostra se a ponta apareceu por dentro.
