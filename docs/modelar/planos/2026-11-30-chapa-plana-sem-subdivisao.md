# Chapa plana sem subdivisão a mais: a subdivisão junta os filhos coplanares, com a mesma superfície

**Estado:** cancelado

**Núcleo:** sim

**Território:** `procedural/nucleo/subdivisao.js`, `procedural/nucleo/operacoes/subdivisao.js`, `procedural/nucleo/operacoes/friso.js`, `procedural/nucleo/subdivisao-planos.test.mjs`, `procedural/nucleo/fixtures/chapa-com-planos.js`, `procedural/pecas/furgao-realista/`, `docs/modelar/banco-de-provas/chapa-plana-2026-11-30/`.

Ativado pela pessoa em 2026-11-30 ("aprovadas"), sobre as recomendações do estudo de abordagens: começar só pela fatia 1, que mede; juntar só as faces exatamente planas, sem tolerância; a opção ligada receita por receita; a junção de regiões planas inteiras fora. A pessoa pediu o plano ao fechar o de reduzir polígonos ("quando esse plano fechar, abre o da subdivisão que se adapta já em seguida").

**Responsável:** a IA da sessão mede e implementa; a pessoa decide pela medida da fatia 1 se o plano segue.

**Repositório e base:** `warbookbr/nos-modelar`, main de 2026-11-30 (`8f07cf8`).

## Problema observado

Medido em 2026-11-30 na main `c7af835`: a chapa do `furgao-realista` já está em `niveis: 1`; a gaiola tem 12.514 faces e vira 49.546 faces de pele, e 6.932 faces da gaiola (55,4%, 52% da área, em 67 regiões) dão filhos coplanares a 1e-6 mm. Juntar os filhos de cada face plana leva a pele a cerca de 29.088 faces (41% a menos) sem desvio. A execução do furgão leva 34,1 s em 739 passos, com a subdivisão em 2,8 s e o corte das aberturas em 12,7 s, que percorre a chapa densa. O redutor da exportação tira 52% da carroceria, mas só no derivado; a malha do núcleo continua densa. No `carro-fastback` (lataria em `niveis: 2`) nenhuma face é plana a 1e-6 mm. O `friso` relê a chapa por posição supondo o refino uniforme (`linhaNaSuperficie` em `friso.js`).

## Resultado

O passo `subdivisao` com uma opção declarada entrega a mesma superfície, a até 1e-6 mm, com os filhos coplanares de cada face da gaiola juntos numa face, e as operações seguintes e os frisos continuam passando.

## Filtro Agent-First

REFATORAR o passo `subdivisao`: opção com schema, recusa que diz passo, valor e limite, e exemplo que roda. ENVOLVER o `friso`, que passa a ler a pele guardada em `st.chapas[].pele` em vez de refazer o refino. ADIAR a tolerância maior que zero, a junção de regiões inteiras e a gaiola mais rala na origem, que vão ao backlog.

## Incluído

- a medida da fatia 1, com protótipo fora do núcleo, no banco de provas;
- a junção como função pura em `subdivisao.js`, na pele de fora e na de dentro pelo mesmo critério, sem tirar vértice de vinco nem de curva declarada;
- a opção no passo, desligada por padrão;
- o `friso` lendo a pele guardada;
- a fixture geral (painel plano, quina curva, vão, vinco e simetria);
- o furgão declarando a opção;
- o banco de provas com a tabela de tentativas, `npm run catalogo:gerar` e `npm run mapa`.

## Excluído

- tolerância maior que zero, que muda a forma;
- a junção de regiões planas inteiras e faces com furo;
- refino por curvatura, nível por região e tesselação da superfície limite;
- ligar a opção por padrão no acervo, que é plano seguinte se esta prova sair limpa;
- a gaiola mais rala na receita ou na ferramenta que a monta;
- o carro quadrado, que não está na main.

## Invariantes

Sem a opção, a saída é igual byte a byte e o retrato do acervo não muda. Com a opção, todo id entregue existe na malha uniforme na mesma posição, a casca fica fechada e sem aresta de mais de duas faces, e `st.chapas[].pele` continua uniforme. O núcleo não ganha nome de objeto.

## Gate de saída

1. Na fixture e no furgão, a distância nos dois sentidos entre a malha juntada e a uniforme até 1e-6 mm e a normal igual, medidas por código que não é o da junção.
2. A mesma saída em duas execuções e o retrato do acervo sem divergência.
3. No furgão, faces e tempo por operação antes e depois no banco de provas, e a guarda do acervo verde nas peças com `subdivisao`.
4. As vistas de superfície do furgão antes e depois levadas à pessoa.
5. Revisão adversarial sem bloqueio; `npm run gates` e o CI verdes.

## Fatias

1. Só mede e decide: o protótipo junta a malha do passo de subdivisão do furgão fora do núcleo e a entrega às aberturas, frisos e booleanas seguintes; mede faces, tempo por operação, quantas faces de canto alinhado as operações recusam ou repartem, e a variante com a face de transição em triângulos. Volta à pessoa com os números.
2. A função pura e a opção no passo, com a fixture e o `friso`.
3. O furgão com a opção, a conferência independente e as imagens.
4. O fechamento.

## Riscos e parada

Para e volta à pessoa se, na fatia 1, o tempo do furgão cair menos de 10% e a contagem não bastar como motivo. Para se a face com canto alinhado fizer `aberturaPorContorno`, `divisaoPorContorno` ou `limparLascas` recusar, ou gerar lasca que a variante em triângulos não resolve. Para se a espessura exigir mudar `espessura.js` de um modo que altere peça sem a opção.

## Decisão da pessoa

Decidido pela pessoa em 2026-11-30 ("aprovadas"): fatia 1 primeiro e decisão pelo número dela; só a junção exata; a opção por receita; a junção de regiões inteiras fora.

Decidido pela pessoa em 2026-11-30 ("Entendido, aprovado, pode criar o plano novo e encerrar o atual"), depois da fatia 1 e do estudo dos caminhos para menos polígonos: este plano encerra sem a junção, que dá cerca de 5% dos triângulos do furgão e pede três mudanças no núcleo, e o caminho segue pelo plano da gaiola rala na origem.

## Andamento

Fatia 1 medida em 2026-11-30, só no banco de provas (`docs/modelar/banco-de-provas/chapa-plana-2026-11-30/`, números e comandos no README dele); nada mudou no núcleo nem na receita. O protótipo envolve a `subdivisao` no registro e junta os filhos coplanares a 1e-6 mm de cada face da gaiola, na pele de fora e na de dentro, com todos os vértices da borda: a chapa do furgão passa de 102.844 para 62.561 faces (39% a menos), a casca fica fechada e a distância até a malha uniforme é de 4,7e-7 mm, conferida por código que não é o da junção, com os dois defeitos plantados reprovando. A parada dispara pelas duas condições. O tempo do furgão não cai: 34,9 s com a chapa juntada contra 31,0 s normal e 35,8 s com o protótipo envolvido e nada juntado (2,5% a menos contra o controle), e a `aberturaPorContorno` leva 11,3 s contra 11,4 s. E a abertura recusa a chapa juntada: a conferência de casca da booleana trata como não-manifold o vértice de menos de três faces, e a junção cria 24.195 deles (o meio da aresta da gaiola entre duas faces juntadas); a variante da face de transição em triângulos deixa 19.606 e recusa do mesmo modo, e tirar o vértice alinhado deixa 3.614, dos quais 3.578 são canto de verdade que não sai sem mudar a superfície. Numa cópia fora do repositório com a conferência aceitando o vértice de duas faces, os cortes passam, as faces com canto alinhado quase não são tocadas e as lascas ficam iguais, mas a variante em triângulos deixa as janelas grandes 9 vezes mais lentas. O `friso` recusa a face juntada, como o plano previa, e foi simulado devolvendo a malha uniforme durante o passo. Fica de fora da medida: a normal de um triângulo-lasca da pele de dentro (180 graus) e a triangulação do núcleo, que parte 902 dos 13.628 polígonos juntados com um triângulo para fora do polígono. Volta à pessoa: seguir exigiria mudar a conferência de casca (`booleanas.js`, fora do território) para um ganho de tempo medido perto de zero; a recomendação é encerrar o plano e levar o custo das aberturas a outro plano, medindo onde ele está, já que não está na densidade da chapa.

## Fechamento

Cancelado em 2026-11-30, depois da fatia 1. A junção exata dos filhos coplanares tira 39% das faces da chapa do furgão (13% dos triângulos, cerca de 5% do furgão) com a mesma superfície a 4,7e-7 mm, sem ganho de tempo (2,5% contra o controle), e a booleana recusa a chapa juntada pelo vértice de duas faces em `cascaAberta`. As duas paradas do plano dispararam. A medida, o protótipo e a tabela de tentativas ficam no [banco de provas](../banco-de-provas/chapa-plana-2026-11-30/README.md). O excesso está na gaiola de anéis e nas outras partes, e segue no plano da gaiola rala na origem.

