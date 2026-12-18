# Entrega por guia: âncora com giro, variantes intercambiáveis e limites lidos do guia

**Estado:** rascunho

**Núcleo:** não

**Território:** a declarar ao ativar. Previsto: `modulos/exportador-gltf/`, `tools/modelar/exportar-gltf.mjs` e o teste dele, uma ferramenta nova de entrega em `tools/modelar/` e `docs/modelar/banco-de-provas/entrega-por-guia-2026-12-14/`.

**Responsável:** a definir

**Repositório e base:** este repositório, a partir do ramo `rascunho/jogo` (`modulos/exportador-gltf/src/conferencia.js`, `rascunho-jogo/exportar.sh` e o guia `rascunho-jogo/GUIA-DE-ESTILO-V2.md`).

## Problema observado

Três coisas do jogo dependeram de conferência à mão. A âncora com giro (quarto número em graus, gravado como rotação do nó e em `extras.rotY`) já está no exportador do ramo do jogo, mas não foi homologada. Os níveis 1, 2 e 3 de cada peça precisam da mesma pegada, origem, frente e âncoras para o jogo trocar um pelo outro, e só se notou quando algo quebrava. A exportação usava limites próprios por peça, mais folgados que os do guia: o gate do jogo barrou sete peças, e um nome de marca passou num material sem ninguém acusar.

## Resultado

Uma entrega de peças lê o guia do destino, recusa o que passa dos limites ou fere as regras dele, confere o contrato entre variantes e exporta só as peças pedidas, com âncoras que carregam o giro.

## Filtro Agent-First

- Âncora com giro: USAR DIRETO o que já está no exportador, com o teste existente, e documentar no formato salvo.
- Contrato de variantes: ENVOLVER como declaração de grupo (peças, o que deve coincidir e as exceções declaradas) com uma conferência que mede as caixas e âncoras dos GLBs.
- Limites e regras do guia: REFATORAR o `exportar.sh` numa entrega que lê uma tabela de categorias, com teto de triângulos e de KB, e uma lista de termos proibidos.
- Reexportar só as peças pedidas: USAR DIRETO a ideia do filtro por receita do `exportar.sh`.

## Incluído

- A âncora com giro homologada, com teste e documentação.
- A declaração de grupo de variantes e a conferência dela, com mensagem que diz a peça e a medida que diverge.
- A tabela de limites por categoria lida do guia e a recusa por termo proibido.
- A prova com as peças do jogo: as sete que passavam do limite e o material com nome de marca reprovam na versão antiga.

## Excluído

- Materiais e transparência, que têm plano próprio.
- O conteúdo de cada guia de estilo, que é do destino.

## Gate de saída

1. `npm run gates` verde, com os testes da âncora, das variantes e dos limites.
2. A entrega do jogo reproduzida sem nenhuma conferência à mão.
3. O registro do formato da declaração de grupo e da tabela de limites.

## Fatias

1. Âncora com giro homologada.
2. Contrato de variantes.
3. Limites e termos lidos do guia, com a exportação seletiva.
4. Fechamento.

## Riscos e parada

Parar se a tabela de limites precisar conhecer categorias de um destino específico dentro do código, em vez de lê-las do guia.

## Fechamento

A preencher.
