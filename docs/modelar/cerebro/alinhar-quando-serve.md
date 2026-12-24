# Alinhar: o que só serve a alguns objetos

Cada seção vem pela porta, `npm run abrir -- <nome>`. A do objeto de várias peças entra sozinha na ficha de `alinhar` quando a pasta já tem as peças.

## O objeto de várias peças

`npm run receita:esqueleto` com `--pecas` cria a receita de cada peça em `partes/<peça>/receita.js`, o `montagem.json` com a ordem de montagem e o `ALINHAMENTO.md`, que fica na raiz com as referências. Escreva no `montagem.json` a `categoria` do objeto: `veiculos`, `moveis`, `robotica`, `eletronica` ou `utensilios`. Cada peça tem o seu `PLANO` e cita a referência como `../../referencias/alvo.md`. A seção `## Partes` leva a lista numerada na ordem de montagem. O que liga uma peça a outra vai em `## Juntas`, porque `contatos` e `separados` são de dentro de uma receita.

## O mecanismo

Pergunte também o curso de cada movimento, o eixo de cada junta em relação ao da junta anterior, o que não pode se tocar em nenhuma posição, e o que envolve o eixo e quanto ocupa em volta dele, para o eixo não nascer rente a uma parede. Confira cada eixo contra o movimento que a junta deve fazer, e não só contra a imagem.

As respostas vão para a tabela da seção `## Juntas` do `ALINHAMENTO.md`: a junta, as peças, o eixo em relação à junta anterior, o curso, a folga, com o espaço ocupado em volta do eixo, e o que não pode se tocar em nenhuma posição.

## Sem a pessoa na rodada

O agente despachado não faz perguntas nem escreve o aceite. Ele põe cada escolha que a referência não decide, e cada medida que nenhuma vista mostra, na seção `## Decisões que dependem da pessoa`, um parágrafo por escolha, com a recomendação dele, e devolve o trabalho a quem conduz. A forma que só se decide vendo fica só no `.esboco.json`: a pessoa escolhe vendo as opções, em `escolher-forma`, depois do aceite e antes de modelar.
