# Cérebro por etapa e técnica — as reflexões dos nós

Provas do plano [Cérebro por etapa e técnica](../../planos/2026-12-21-cerebro-por-etapa-e-tecnica.md). Cada nó do mapa passa por uma reflexão crítica feita por quem não o escreveu, que o percorre em peças reais e diz onde ele não é prático; aqui fica o que foi achado e o que se fez.

## Decisão Agent-First

A ferramenta do lugar é ENVOLVER: lê os fatos que a peça já grava, pelas leituras de `fluxo-do-objeto.mjs` e `leitura-das-rodadas.mjs`, sem registro paralelo. As fichas e as folhas de técnica são USAR DIRETO pela IA, em texto inteiro. As ferramentas existentes são REFATORAR só no retorno, na fatia 4.

## O mapa, 2026-12-21

O crítico aplicou a regra do lugar ao carro de base, à garrafa de vidro, ao braço robótico e à roda esportiva. Na primeira versão o carro caía em `decidir`, a garrafa em `alinhar`, o braço em `alinhar` por engano (o mapa não conhecia peça feita de partes) e a roda em `alinhar` ou `situacao-irregular`, quando o certo era `decidir`, porque a pessoa pausou o laço.

| Achado | O que se fez |
| --- | --- |
| faltava a peça sem rodada ou com a receita mudada desde a última rodada | regra 7, pelo hash da receita contra a rodada e `sem-rodada.json` |
| faltavam as paradas por limite, sem convergência e pausa | regra 8, que leva a `decidir` |
| o mapa não conhecia peça feita de partes | a leitura percorre as partes citadas pela montagem, na ordem das etapas |
| as regras 4 e 5 liam fatos que nenhum arquivo grava | o esboço ganha `emAberto` e `escolha`, e o ajuste passa a morar em `rodadas/ajustes/` com a marca da absorção; os dois campos entram com as fichas dessas etapas |
| as regras 9 e 10 não nomeavam o fato | a montagem conferida é o `etapas --auditar`; o `PLANO` ganha `destino` opcional |
| a referência casava com imagens de caráter | a regra lê o papel `principal` de `referencias/papeis.json` |
| o aceite e a decisão da pessoa não tinham lugar nomeado | a seção "Aceite" do `ALINHAMENTO.md` e `rodadas/decisoes-da-pessoa.json` |
| a regra da parte sem geometria pedia executar a receita | compara as partes da última rodada com `PLANO.partes` |
| a etapa de rascunho do fluxo não estava no mapa | entra em `escolher-forma` |
| a técnica é prosa, uma parte usa várias e quatro gestos ficavam de fora | campo `tecnicas` com nomes da lista; `embutido-rente`, `arranjo` e `subdivisao` aprovados pela pessoa, e a costura arredondada dentro de `acabamento` |
| achar o lugar era trabalho manual sobre três ferramentas | a ferramenta `npm run lugar`, com teste que fixa o lugar das quatro peças, na fatia 2 |

Ficam para as fichas: o `fluxo:objeto` dá o carro por fechado sem decisão gravada e exige o rascunho, e o `rodada-de-modelagem --acao` não entende a raiz de uma peça feita de partes; as duas ferramentas passam a dizer o mesmo que o mapa quando a ferramenta do lugar entrar.

## A ferramenta do lugar e a ficha de alinhar, 2026-12-21

`npm run lugar` aplica as 13 regras, `npm run abrir` entrega o que a ficha cita, e o campo `tecnicas` entrou no normalizador do `PLANO`. A reflexão da ficha, por quem não a escreveu, ainda falta. O lugar das quatro peças, lido dos arquivos:

| Peça | Lugar | O que a regra lê |
| --- | --- | --- |
| carro de base | `decidir`, regra 10 | a rodada 8 fechou, é da receita de hoje e não há decisão gravada |
| garrafa de vidro | `alinhar`, regra 3 | `PLANO` completo e nenhum `ALINHAMENTO.md` |
| braço robótico | `criticar`, regra 7, foco na base | a receita da base mudou desde a rodada 4, embora a montagem tenha o aceite dela |
| roda esportiva | `situacao-irregular`, regra 1 | seis rodadas e nenhum `ALINHAMENTO.md`; o mapa esperava `decidir`, e a pausa da pessoa não está em arquivo que uma regra leia |

O que o mapa ainda não resolve, visto ao construir a ferramenta:

| Achado | Como a ferramenta está hoje |
| --- | --- |
| a peça recém-aceita, sem passo nem rodada, casa com a regra 7 e cai em `criticar`, sem geometria para criticar | segue o mapa |
| a última rodada reprovada na medida, sem veredito ou com nota baixa e sem defeito não casa com regra nenhuma e cairia em `fechada` | responde `situacao-irregular`, sem número de regra |
| a peça parada no limite segue em `decidir` depois de a pessoa aceitar, porque a regra 8 não olha a decisão gravada | segue o mapa |
| a decisão gravada que pede mudança conta como decisão, e a peça segue para `fechada` | segue o mapa |
| a parte aceita na montagem cuja receita mudou só no texto volta a `criticar` | segue o mapa |
| o aceite "da forma atual" da regra 11 pede executar a montagem | lê só se o último evento da instância é um aceite |
| o `PLANO` com `destino` é recusado pelo normalizador | o `destino` é lido à parte até a ficha de `exportar` |
| a marca da absorção do ajuste não tinha nome | o campo lido é `absorvidoPor`, com o hash da receita |
| o esboço em arquivo `.mjs` não se lê sem executar | a regra 5 lê só `.esboco.json` |
| o nome de peça digitado errado cai em `alinhar`, como peça nova | o fato que falta diz que a pasta não existe |

Essa tabela é o retrato da primeira versão da ferramenta. O que mudou depois da reflexão está na seção seguinte.

## A reflexão da ficha de alinhar e das regras, 2026-12-21

Um agente que não escreveu a ficha seguiu-a ao pé da letra numa caneca com alça e numa luminária de várias peças, e leu as 13 regras contra os casos possíveis. As regras foram reescritas por ele e estão no mapa.

| Achado | O que se fez |
| --- | --- |
| a guarda do acervo reprovava a peça avulsa ainda sem geometria | ela confere o `PLANO`, as referências e os nomes de `contatos` e `separados`, e responde que a peça espera a modelagem |
| as perguntas do alinhamento só rodavam com o `PLANO` completo | leem o `PLANO` cru, e na ficha vêm logo depois das partes; a `--ajuda` passou a imprimir a ajuda |
| o objeto sem imagem não tinha o que escrever em `referencias` | a ficha manda escrever `referencias/alvo.md` |
| o objeto de várias peças era montado à mão | `receita:esqueleto --pecas` cria as receitas, a montagem e o `ALINHAMENTO.md`; a guarda e as perguntas aceitam o nome do objeto |
| curso e eixo da junta e grau de realismo não tinham onde ficar | seção `## Juntas` e a linha do grau de realismo em `## Medidas` |
| a ficha curta chegava com técnicas e alinhamento faltando | regra 2 reescrita: a ficha inteira fica até faltar só o aceite |
| uma recusa da pessoa podia ser gravada como aceite | a ficha curta só grava a resposta que aprova, por `npm run alinhamento`; o sentido das palavras segue com quem conduz |
| os comandos da ficha traziam o nome de outra peça | janelas `{{peca}}` e `{{foco}}` |
| a peça recém-aceita ia para `criticar` | regra 7: a parte sem passo na receita leva a `modelar-parte` |
| o nome digitado errado recebia a ficha inteira | recusa com os nomes parecidos, e `--nova` para a peça nova |
| todo `sem-rodada.json` válido era lido como de data futura | o dia que serve de limite não passa mais ao ano 10000 |
| a declaração de receita anterior e a peça citada sem receita eram irregulares | a primeira cai em `criticar` e a segunda em `alinhar` |
| pasta com `partes/` e sem montagem dizia que faltava a receita | o fato que falta passou a ser o `montagem.json` |
| `fluxo:objeto` e `comecar` dizem outra coisa sobre a mesma peça | nada agora; é das fatias 4 e 5, e a ficha não os cita |
| `emAberto` e `destino` ainda não existem no formato | o mapa diz que as regras 5 e 12 só casam na fatia 4, e a ficha resolve a escolha de forma antes do aceite |
| o pedido de mudança da pessoa valia como aceite da forma | a decisão gravada tem `efeito` (`aceita`, `muda` ou `pausa`) e, com `muda`, `partes`; o arquivo do furgão foi migrado com as mesmas palavras |
| havia rodada julgada que nenhuma regra recebia | a regra 10 recebe todo o resto da rodada da receita de hoje |
| o teste se prendia a quatro peças vivas | as regras se provam em peças montadas no teste, e do acervo só se confere que toda peça tem lugar |
| o papel recusado não sabia como pedir a ficha | a recusa diz o comando do agente despachado |
| a porta entregava seções alheias, caminhos que não abria e um exemplo antigo | entrega só as seções que servem, troca o caminho pelo comando, e tem um exemplo novo com `PLANO` e `ALINHAMENTO.md` |

Um ponto da reflexão não se reproduziu: em `carro-fastback/lataria`, duas partes do `PLANO` nascem de `divisaoPorContorno` e não de um passo `parte`. A regra 7 aceita os dois. As duas simulações foram refeitas só com a ficha, do nome novo até depois do aceite: cada comando funcionou como está escrito e as duas peças foram a `modelar-parte`.

Fica para a fatia 4:

- As fichas de `criticar` e `decidir` dizem que um veredito que reprova não serve de linha de base.
- O `etapas --fixar` grava o hash das fontes da receita no aceite da instância. Hoje uma rodada nova que feche herda o aceite velho.
- A roda esportiva segue irregular até ter o aceite do alinhamento, e então a pausa da pessoa se grava com `--efeito=pausa`.

Casos que as regras resolvem de um jeito discutível, com a recomendação:

- A pausa gravada sobre a receita de hoje vale antes da regra 7, para a peça pausada com parte ainda sem passo ficar em `decidir`; há teste.
- Com `sem-rodada.json` válido, uma decisão `muda` ou `pausa` posterior é ignorada. Recomenda-se que a decisão mais nova valha.
- O resumo do laço e o dossiê imprimem a decisão da pessoa sem o efeito dela; entra na fatia 4, com a ficha de `decidir`.
- A decisão `muda` gravada para a rodada vence um aceite da instância feito depois dela, até ser trocada com `--substituir`.

## A ficha de modelar uma parte e as três primeiras folhas, 2026-12-21

Quem escreveu a ficha a percorreu numa caneca com alça simulada, já apagada: o corpo por `revolucao`, com a borda arredondada no perfil, e a alça por `perfil-varrido`, que ainda não tem folha. A reflexão de quem não a escreveu ainda falta. As duas partes chegaram à medida aprovada, o corpo na primeira tentativa e a alça na quarta.

| Achado | O que se fez |
| --- | --- |
| com uma parte ainda sem passo, a medida parava no primeiro contato que a citava, e a parte recém-feita ficava sem medida | o `descrever` mede o resto e segue reprovando pela parte que falta |
| a receita criada pelo esqueleto não tinha a cadeia que a guarda do acervo cobra | o esqueleto nasce com `m`, `derivar`, `gerarPassos` e `PASSOS` |
| `solidoPelasVistas` tinha ficha no código e o `capacidade` não a achava | nada no comando, que cobra uma linha a mais no cabeçalho do núcleo; a folha de `intersecao-pelas-vistas` a ensina |
| a receita mudada leva a `criticar`, e as outras partes com defeito perdiam a ficha | `--parte`, e a ficha manda corrigir todas as citadas na mesma volta |
| a alça falhou três vezes no `loft`: `contorno` sem `lados`, polo na mesma posição da seção e a seção girada, com 12 mm onde o combinado era 8 | as três primeiras linhas de erro da folha de `perfil-varrido`; a seção girada passou em todas as medidas e só a caixa da parte a mostrou |
| `guarda:referencial -- --ajuda` ignora a opção e mede o acervo inteiro | nada; a ficha não cita o comando |

O mapa e as regras divergem na saída desta etapa. O mapa pede "a parte com geometria e o pacote da rodada gerado", e as regras leem só o passo que dá nome à parte e a receita diferente da última rodada. O pacote não é versionado e nenhuma regra pode lê-lo, e a parte cujo passo falha já conta como feita. Recomenda-se que o mapa diga "todas as partes com passo na receita e a receita diferente da última rodada", com o pacote como entrega ao crítico, que a ficha de `criticar` gera de novo quando faltar e só depois de a medida passar. O mapa segue como a pessoa o aprovou.
