# Ferramenta de material para o agente: criar, ver, comparar e aplicar materiais sem rodar a peça inteira

**Estado:** rascunho

**Núcleo:** não

**Território:** a declarar ao ativar; o plano dos [materiais realistas](../decisoes/PLANOS-ENCERRADOS.md), que dividia
com este `src/autoria/material-da-receita.js`, `modulos/textura/` e `src/bancada/`, fechou em 2026-11-08; o `--ambiente` da captura já existe, e a câmera
por ponto e o nome curto passaram ao plano das [ferramentas de conferência e de vista](../decisoes/PLANOS-ENCERRADOS.md).

**Responsável:** Tiago (aprovação por imagem) e a IA da sessão (implementação)

**Repositório e base:** `warbookbr/nos-modelar`, main no fechamento do plano dos materiais realistas.

## Problema observado

Nas fatias 2 e 3 dos materiais realistas (2026-11-08), cada ajuste de material custou uma volta inteira: editar a receita da
peça de prova, rodar a captura da bancada (de 5 a 10 minutos por imagem nesta máquina) e abrir a imagem. Os atritos, nos
relatórios dos agentes:

- A captura não aceita o ambiente pela linha de comando; os agentes usaram um script avulso que injeta `?ambiente=` na URL.
- O nome do arquivo estoura com mais de cinco partes selecionadas, e não há câmera livre nem isométrica de trás.
- Os mapas de relevo só foram vistos por teste ou por uma imagem gerada à mão; não há uma vista do mapa sozinho.
- O material aceita um único `relevo`, e o pneu precisou de dois materiais (banda e letras) e da escolha das faixas do lathe.
- Cada receita repete os números de cada material (verniz, aspereza, transmissão); a mesma tinta em duas peças são duas
  declarações que podem divergir.
- O ambiente saiu de cabeça para baixo na primeira versão e só a imagem mostrou: nada dizia ao agente o material efetivo
  que a bancada montou.

Medido de novo em 2026-12-03, no registro do agente que fez as opções de cor do `furgao-realista` (três brancos, três
plásticos e três aços de roda, contados por script sobre as chamadas de ferramenta, sem a opinião do agente): a tarefa levou
81 minutos e 25 capturas, e 74 desses minutos foram espera de captura, porque cada troca de material reexecuta a receita
inteira do furgão (de 160 a 280 s por imagem; o cache inclui o material). Das 87 chamadas, 5 falharam, todas de preparo
(a pasta de dependências da worktree, uma espera recusada, um monitor e um caminho). O agente escreveu 7 arquivos avulsos
para fazer o que nenhuma ferramenta faz: dois geradores de peça-invólucro, porque a bancada só abre peça dentro do
repositório; três montadores de folha lado a lado; uma conferência de quais campos o adaptador traduz; e uma comparação
de pixels. A captura padrão saiu sem ambiente de reflexo, ao contrário da página da bancada, e quatro capturas foram
repetidas com `--ambiente=estudio` depois de o agente ler o código. A comparação de pixels mostrou que `flocos` não chega à
imagem (de 0,8 a 0, no máximo 5 níveis de cinza, inteiro e a 40 cm), embora o branco escolhido pela pessoa declare 0,8:
hoje o campo vira só um mapa de aspereza, sem cor nem cintilância, e o comentário de `src/autoria/adaptar-three.js` ainda
diz que flocos e relevo estão guardados. A escolha da pessoa foi aplicada trocando linhas da receita à mão, e nada confere a
linha contra a opção aprovada. As nove opções, as folhas e o efeito medido de cada campo estão no [banco de provas das opções de material do furgão](../banco-de-provas/opcoes-de-material-furgao-2026-12-03/README.md).

## Resultado

O agente cria um material por parâmetros, vê em segundos uma folha de opções de material sobre a peça real ou sobre a forma
de prova, com o ambiente de reflexo, e aplica a opção que a pessoa escolheu por nome, conferida contra a folha; declara um
material como uma base nomeada da biblioteca com poucos ajustes; e a bancada diz o material efetivo de cada parte, de onde
veio cada valor e quais campos não chegam à imagem.

## Incluído

- **Amostra rápida:** `npm run material:amostra -- <peça>:<material>` (ou um material avulso em JSON) grava uma folha com a
  forma de prova adequada (placa, esfera, cilindro), no estúdio e no céu aberto, e os mapas de cor, relevo e aspereza ao
  lado, em uma imagem, sem montar a peça.
- **Relevo composto:** `relevo` aceita uma lista, cada item com a região (faixa de u ou v da projeção, ou o lado da parte),
  para a banda e as letras do pneu caberem num só material.
- **Biblioteca de materiais:** materiais nomeados por caráter (tinta sólida com verniz, vidro claro, vidro escurecido, metal
  espelhado, aço pintado, borracha, plástico acetinado), sem objeto nem marca, e a receita declara `base` mais o que muda.
- **Material efetivo:** o normalizador devolve, para cada campo, o valor final e a origem (padrão, base ou receita), e a
  bancada e o `descrever` o mostram.
- **Troca de material sem reexecutar a receita:** a captura da bancada aceita `--materiais=<arquivo.json>`, aplicado sobre a
  malha em cache, por nome de material; o cache da malha deixa de depender do material. Acaba com a peça-invólucro.
- **Folha de opções de material:** `npm run material:opcoes -- <peça> <opcoes.json>` captura N variantes na mesma sessão,
  câmera e luz, com o ambiente de reflexo por padrão, recortes por parte selecionada, e monta a folha rotulada com os
  valores de cada opção.
- **Criar material por parâmetros:** cada campo do schema traz a faixa, o padrão e o efeito na imagem numa ficha que o agente
  lê sem abrir o código, e a folha de opções aceita a varredura de um campo (`--varrer=aspereza:0.3..0.9:4`) a partir de uma
  base. A ferramenta serve a material novo; a aplicação numa peça aprovada continua sendo escolha da pessoa por imagem.
- **Aplicar a escolha:** `npm run material:aplicar -- <peça> <opcoes.json> <opção>` grava na receita os valores da opção
  escolhida, com o nome dela, e o dossiê registra de qual folha a escolha veio.
- **Conferência dos campos:** um gate cobra que cada campo do schema esteja declarado como traduzido, guardado ou sem
  efeito, igual ao que `adaptar-three.js` faz, e a captura avisa quando um material declara campo que não chega à imagem
  ou quando roda sem ambiente de reflexo uma peça com metal ou verniz.

## Excluído

- Mudança de aparência de peça do acervo pela biblioteca: ela nasce com os valores já aprovados.
- Flocos visíveis, com cor, brilho e normal por floco: é tradução nova de material e pede plano próprio, que este deixa
  anotado no backlog com a medida de 2026-12-03.
- O pacote do crítico, que segue neutro.

## Gate de saída

1. A amostra de um material sai em menos de 30 s nesta máquina, determinística, e a folha de três opções de material do
   `furgao-realista` sai em menos de um quinto do tempo medido em 2026-12-03, sem arquivo avulso.
2. O pneu de prova volta a um material só, com a mesma imagem de antes.
3. As peças que adotarem a biblioteca saem com a cena idêntica à de antes.
4. O material efetivo aparece no `descrever` com a origem de cada campo.
5. Um agente de estudo, com só a ficha da capacidade, cria um material novo, mostra a folha de opções e aplica a escolha
   sem ler o código e sem escrever arquivo avulso, contado no registro dele.
6. Nenhum campo do schema fica sem declaração de efeito, e o comentário do adaptador bate com o código.

## Fatias

1. Conferência dos campos e material efetivo com origem.
2. Troca de material sobre a malha em cache, com a medida de tempo contra a de 2026-12-03.
3. Folha de opções de material, varredura de campo e aplicação da escolha.
4. Amostra rápida na forma de prova.
5. Relevo composto, com o pneu de prova num material.
6. Biblioteca de materiais e a adoção nas peças que já declaram material físico.
7. Agente de estudo e fechamento.

## Riscos e parada

Ao ativar, conferir o território contra o do plano do [laço de modelagem mais rápido](2026-11-26-laco-de-modelagem-mais-rapido.md),
que também mexe no cache e na captura. Se a amostra não ficar rápida sem a bancada inteira (o navegador por software leva perto de 1 s por quadro), parar e trazer
à pessoa a troca entre resolução menor e tempo. A biblioteca não pode virar paleta nova: se um valor da biblioteca mudar a
aparência de uma peça já aprovada, a adoção para naquela peça.

## Fechamento

Preencher ao concluir ou cancelar.
