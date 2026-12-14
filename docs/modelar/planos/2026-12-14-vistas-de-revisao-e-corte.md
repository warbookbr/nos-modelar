# Vistas de revisão e corte de peça por plano

**Estado:** rascunho

**Núcleo:** sim

**Território:** a declarar ao ativar. Previsto: `procedural/nucleo/` (só a operação de corte e o teste dela), as vistas da bancada em `tools/modelar/` e `docs/modelar/banco-de-provas/vistas-e-corte-2026-12-14/`.

**Responsável:** a definir

**Repositório e base:** este repositório, a partir do ramo `rascunho/jogo` (`rascunho-jogo/prancha.mjs`, `rascunho-jogo/montar-cena.mjs` e as tampas baixa e alta da ala).

## Problema observado

As pranchas que a pessoa aprovou no jogo saíram de um renderizador próprio do ramo, que ganhou o que a bancada não tem: escala comum entre peças, vista de topo, câmera fixa declarada (elevação, azimute, campo de visão e distância), modo cena com peças posicionadas, transparência e o comando gravado para repetir a mesma imagem. Duas vezes o comando de uma prancha se perdeu e outra IA gastou tentativas para refazer o ângulo. Além disso, a vista de dentro da casa exigiu separar peças em parte baixa e alta à mão, e a mesma separação serve para mostrar o interior de qualquer objeto.

## Resultado

A bancada gera pranchas de revisão repetíveis, com câmera e escala declaradas e gravadas junto da imagem, e o núcleo corta uma peça por um plano em partes nomeadas.

## Filtro Agent-First

- Escala comum, vista de topo e câmera declarada: REFATORAR do `prancha.mjs` para as vistas da bancada.
- Comando gravado com a imagem: ENVOLVER como arquivo de configuração ao lado de cada prancha, que basta para refazê-la.
- Modo cena: ADIAR, se as vistas de montagem já cobrirem; avaliar na primeira fatia.
- Corte por plano: REFATORAR como operação do núcleo, sem domínio, que devolve as partes acima e abaixo do plano com nomes e mantém âncoras.

## Incluído

- As opções de vista na bancada e o arquivo de configuração por prancha.
- A operação de corte por plano, com teste numa fixture geral e a prova nas tampas da ala.
- A transparência na revisão, se o plano de material já tiver fechado; senão, a dependência fica registrada.

## Excluído

- Corte por superfície curva e corte booleano entre peças.
- Animação e vídeo.

## Gate de saída

1. `npm run gates` verde, com os testes das vistas e do corte.
2. Uma prancha do jogo refeita só pelo arquivo de configuração, igual à aprovada.
3. As tampas baixa e alta refeitas pela operação de corte, iguais às atuais.

## Fatias

1. Vistas e configuração gravada.
2. Corte por plano no núcleo.
3. Provas com o jogo e fechamento.

## Riscos e parada

Parar se o corte precisar conhecer parede, telhado ou qualquer conceito do objeto cortado.

## Fechamento

A preencher.
