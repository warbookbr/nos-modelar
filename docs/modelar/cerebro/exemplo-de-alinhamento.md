# Exemplo: a caixa com tampa articulada

Um alinhamento inteiro de um objeto de duas peças e uma junta, sem imagem de referência. O objeto não existe no acervo. A pasta nasceu de `npm run receita:esqueleto -- caixa-com-tampa --pecas=caixa,tampa --escala="largura da caixa:200"`.

## `partes/caixa/receita.js`

```js
export const PLANO = {
  objeto: 'caixa de madeira com tampa articulada: a caixa, sem o fecho',
  referencias: ['../../referencias/alvo.md'],
  escala: { medida: 'largura da caixa', milimetros: 200 },
  partes: [
    { nome: 'corpo', forma: 'caixa aberta em cima, com paredes de 8 mm e quinas vivas',
      tecnica: 'caixa chanfrada com o vão recortado por cima', tecnicas: ['primitivas', 'acabamento'] },
    { nome: 'pino', forma: 'cilindro deitado ao longo da borda de trás, com 6 mm de diâmetro',
      tecnica: 'cilindro encostado na face de trás do corpo', tecnicas: ['primitivas'] },
  ],
  criteriosDeReprovacao: ['a caixa é maciça', 'o pino atravessa a parede de trás'],
};

export const CONTATOS = [{ par: ['corpo', 'pino'], motivo: 'o pino encosta na face de trás do corpo' }];
```

## `partes/tampa/receita.js`

```js
export const PLANO = {
  objeto: 'caixa de madeira com tampa articulada: a tampa, com a manga da dobradiça',
  referencias: ['../../referencias/alvo.md'],
  escala: { medida: 'largura da caixa', milimetros: 200 },
  partes: [
    { nome: 'chapa', forma: 'chapa reta de 8 mm, do tamanho da caixa por fora, com a aresta de cima quebrada',
      tecnica: 'caixa chanfrada', tecnicas: ['primitivas', 'acabamento'] },
    { nome: 'manga', forma: 'tubo na borda de trás, com furo de 6,4 mm para o pino da caixa',
      tecnica: 'coroa circular puxada ao longo do eixo do pino', tecnicas: ['extrusao'] },
  ],
  criteriosDeReprovacao: ['a tampa fechada deixa fresta na frente', 'a manga não tem furo'],
};

export const CONTATOS = [{ par: ['chapa', 'manga'], motivo: 'a manga é soldada na borda de trás da chapa' }];
```

## `referencias/alvo.md`

```md
Caixa de madeira para guardar chá, com a tampa presa atrás por uma dobradiça de pino. Quem usa levanta a tampa pela frente, e ela para em
pé, um pouco inclinada para trás. A pessoa disse: 200 mm de largura, 120 mm de fundo, 80 mm de altura fechada.
```

## `ALINHAMENTO.md`

```md
# Caixa com tampa articulada: alinhamento

## Medidas

Grau de realismo: todos os corpos com a aresta trabalhada.

| Medida | Milímetros | Fonte |
| --- | --- | --- |
| largura da caixa | 200 | a pessoa |
| fundo | 120 | a pessoa |
| altura fechada | 80 | a pessoa |
| espessura da parede | 8 | proposta de quem conduz, aceita |

## Partes

1. `caixa`: o corpo aberto em cima e o pino da dobradiça.
2. `tampa`: a chapa e a manga que abraça o pino.

## Juntas

| Junta | Peças | Eixo em relação à junta anterior | Curso | Folga | O que não pode se tocar em nenhuma posição |
| --- | --- | --- | --- | --- | --- |
| dobradiça | caixa e tampa | a primeira; paralelo à borda de trás | gira de 0° a 100° | 0,2 mm entre o pino e a manga | a chapa da tampa e a parede de trás da caixa |

## Aceite

- alinhamento: aceito pela pessoa em 2026-12-21, "é isso, pode fazer" (por: Fulana de Tal)
```

A última linha saiu de `npm run alinhamento -- caixa-com-tampa --aceite "Fulana de Tal, 2026-12-21: é isso, pode fazer"`.
