# Pendências para homologar as peças do rascunho

Este ramo não passa pelos gates. Antes de juntar as peças ao ramo oficial, cada uma precisa do que está listado aqui; ao final, tudo se resolve de uma vez e os gates rodam uma vez.

Para toda peça nova: categoria no PLANO, DOSSIE.md com as seções à mão, rodada registrada ou declaração sem rodada aprovada pela pessoa, exceção de malha em `tools/arquitetura/termos-proibidos.mjs` com o blob final do GLB, e a paleta v2 levada para o lugar definitivo se for aprovada.

| Peça | Estado | Falta para homologar |
|---|---|---|

Pendências gerais do ramo: a opção `--sem-normais=quebras` e a aspereza vinda da paleta no exportador precisam de teste próprio e passam pelos gates na homologação; a paleta v2 com aspereza é paleta nova e pede plano antes de entrar na main; o script `rascunho-jogo/prancha.mjs` decide-se na homologação se vira ferramenta ou fica fora. O carrinho escolhido foi o perto da referência (jogo-carrinho-referencia); ele substitui o carrinho da primeira entrega na homologação, e a variação adulta (jogo-carrinho-adulto) não entra.

## Carros (gerador carro-lowpoly)

- Os carros n1 a n3 saem de `rascunho-jogo/carro-lowpoly/` (aprovados pela pessoa em 2026-12-10). Na homologação seguem o plano em rascunho `docs/modelar/planos/2026-12-10-carro-lowpoly-pela-interseccao.md` (no ramo claude/charming-pasteur-4hgj0c): a interseção de vistas vai ao núcleo e o resto vira família.
- `lataria-pela-prancha.mjs` (lataria suavizada) fica como tentativa registrada e não entra; `contornos-da-prancha.mjs` e `conferir-lateral.mjs` entram como ferramentas registradas.
- Orçamento dos carros: 4.500 triângulos e 110 KB (o n1 usa 105,6 KB).
