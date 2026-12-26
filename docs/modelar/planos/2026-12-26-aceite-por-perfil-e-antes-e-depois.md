# O aceite da pessoa não se perde, e o antes e depois mostra os dois lados

**Estado:** ativo

**Núcleo:** não

**Território:** `tools/modelar/aprovacao-da-familia.mjs`, `tools/modelar/aprovacao-da-familia.test.mjs`, `tools/modelar/familia.mjs`, `tools/modelar/familia.test.mjs`, `tools/modelar/antes-e-depois.mjs`, `tools/modelar/antes-e-depois.test.mjs`

**Responsável:** a IA da sessão conduz; a pessoa aprovou: "sim, pode abrir o plano curto" (por: brigsd, 2026-12-26).

**Repositório e base:** este repositório, no commit 7bc1f06be, de 2026-12-26.

## Problema observado

No plano das faces finas do carro, em 2026-12-26 (commit 0dab2cdb2), 4 dos 19 perfis do `carro-lowpoly` mudaram. O `familia -- aprovar` esvaziou a camada `pessoa` inteira, com as assinaturas dos 15 perfis iguais e as palavras da pessoa, e ela voltou à mão. A imagem de antes e depois desses quatro saiu, na primeira vez, com o depois nos dois lados: a receita da outra árvore foi expandida pelo código desta. Só a contagem de faces igual denunciou, e nenhuma ferramenta avisou.

## Resultado

Reaprovar uma família conserva as assinaturas e as palavras da pessoa, e um comando faz a imagem de antes e depois entre dois commits, cada lado pelo código do seu commit.

## Filtro Agent-First

`familia -- aprovar`: **REFATORAR**, porque quem reaprova não tem como saber que precisa guardar a camada. A imagem entre commits: **ENVOLVER** a captura lado a lado que já existe, num comando que recebe a peça ou os perfis e o commit de antes.

## Incluído

- ao reaprovar, a camada `pessoa` com assinatura por perfil fica como está; a do perfil que mudou guarda o hash antigo, e o `familias:check` segue reprovando até a pessoa assinar a forma nova;
- `npm run antes-e-depois`, com a peça, ou a família e os perfis, o commit de antes e a imagem de saída, na mesma câmera;
- a recusa do painel que não mudou, com o nome dele, os hashes e o que fazer.

## Excluído

- assinar pela pessoa, ou mudar o que o crítico e a pessoa julgam;
- mudar `npm run variantes` ou a captura que ele usa, além do necessário para receber a malha pronta.

## Gate de saída

1. numa família de prova com 3 perfis assinados, mudar 1 e reaprovar conserva as 3 assinaturas e o texto, e a conferência reprova só o que mudou; o caso de hoje, em que nada mudou, continua igual;
2. a família assinada sem perfis continua esvaziada quando a forma muda;
3. `base`, `grande`, `hatch` e `baixo` do `carro-lowpoly`, de 201c7fbeb a 7bc1f06be, saem com 1.842, 1.832, 1.818 e 1.842 faces antes e 1.818, 1.816, 1.806 e 1.840 depois;
4. o perfil `compacto`, igual nos dois commits, é recusado com 0 imagem gravada;
5. a árvore da pessoa fica com 0 arquivo mudado, e nenhuma árvore temporária sobra, nem quando o comando falha.

## Fatias

1. O aceite conservado ao reaprovar.
2. O antes e depois entre commits, e o fechamento.

## Riscos e parada

Se um commit antigo não puder executar a receita com as dependências instaladas hoje, o comando recusa e diz por quê; ele não troca o código do commit. Se conservar a assinatura fizer passar na conferência uma forma que a pessoa não viu, o plano para.

## Fechamento

Preencher ao concluir ou cancelar.
