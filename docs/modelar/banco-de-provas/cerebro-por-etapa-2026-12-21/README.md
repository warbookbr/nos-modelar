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
- Com `sem-rodada.json` válido, uma decisão `muda` ou `pausa` posterior é ignorada. Recomenda-se que a decisão mais nova valha. Resolvido em 2026-12-22, na última seção.
- O resumo do laço e o dossiê imprimem a decisão da pessoa sem o efeito dela; entra na fatia 4, com a ficha de `decidir`. Feito em 2026-12-22.
- A decisão `muda` gravada para a rodada vence um aceite da instância feito depois dela, até ser trocada com `--substituir`. Resolvido em 2026-12-22, na última seção.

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

## A reflexão da ficha de modelar e das três folhas, 2026-12-21

Dois agentes que não escreveram os nós os percorreram, um com um puxador torneado (`modelar-parte`, `revolucao`, `acabamento`) e outro com uma saboneteira facetada (`intersecao-pelas-vistas`). Cada achado foi reproduzido antes da correção.

| Achado | O que se fez |
| --- | --- |
| o perfil do `lathe` escrito descendo dá um sólido ao avesso que passava em toda a medição e nas imagens | a `guarda:acervo` reprova o corpo fechado de volume negativo e diz a parte; o oco fechado dentro da mesma parte passa. 14 peças do acervo já tinham partes assim, quase todas rodas espelhadas do lado esquerdo: nelas é aviso, pela lista `tools/modelar/guardas/corpos-ao-avesso-entregues.json`, que só encolhe |
| o segundo `furoPassante` repetia o alias, e o furo que não atravessa passava na medida | a folha pede `nome` e `ids` por furo e `formas` com o número de furos |
| `superficie` perdeu os três sentidos, e a vista de arame não tinha comando | voltaram à ficha |
| o agente `modelador` recebia da definição dele outros passos e outra entrega | a definição diz que a ficha os substitui; o commit é de quem conduz |
| a decisão `muda` escondia os defeitos do crítico e atribuía o pedido à parte errada | o defeito sem ordem da pessoa aparece com essa marca, e a outra parte responde "nada nesta parte" |
| a ficha sumia quando a última parte ganhava passo | `--parte` a traz também em `criticar`, enquanto a receita de hoje não tem rodada; a primeira linha segue `criticar` |
| o relatório reprovado começava pelos avisos e não dizia a parte | a janela tira os avisos, e a regra 10 cita a parte prometida sem geometria e a que quem modelou marcou como fora do `PLANO` |
| a vizinha com passo quebrado saía como pronta | sai como "com passo" |
| faltavam `espessura`, dois erros de concordância, o chanfro só de cima, `penetracaoMaxima`, a caixa em metro e os campos do `cubo` | entraram na ficha e nas folhas; `contatos` só se grava em `penetracaoMaxima` |
| duas `extrusao` com os eixos da folha davam o corpo de cabeça para baixo | com duas vistas, a terceira é o retângulo que as envolve |
| `semFace` não vê a vista mais alta ou mais estreita, e nenhuma ferramenta o mostrava | `npm run vistas:fidelidade`, que mede cada traço e não reprova |
| a folha não dizia como entram a curva e as camadas, nem que a `vista:rapida` alisa as facetas | uma frase para cada |
| o aviso de dobra saía em todo corpo desta técnica | não sai na `subdivisao` de `niveis: 0` com `liso: false` |

Um ponto se reproduziu só em parte: a vista `lado` virada não aparece no desvio quando a planta é simétrica, porque o corpo virado cumpre os três desenhos. A folha diz que essa troca não é recusada, e quem a vê é a conferência das imagens.

As duas peças foram refeitas só com as fichas, até o pacote da rodada, e apagadas.

A saída de `modelar-parte` no mapa mudou com o aceite da pessoa, "sim, aprovo e pode seguir assim" (por: brigsd, 2026-12-21): "todas as partes do `PLANO` com passo na receita, e a receita diferente da última rodada. O passo escrito não prova geometria: `criticar` começa pela medida, e a receita que ela reprova volta a `modelar-parte` com a rodada registrada sem veredito". O pacote deixa a coluna do fato e fica como entrega, que o `vistas:critica` refaz. Com ela entra, na seção da ferramenta do lugar, a frase de `--parte` em `criticar`.

## As folhas de primitivas, extrusão, arranjo e embutido rente, 2026-12-21

Quem as escreveu as percorreu numa caixa de controle simulada, já apagada: corpo chanfrado, tampa extrudada, janela rente com folga de 0,3 mm e quatro parafusos em duas linhas. As quatro partes passaram na medida na primeira tentativa, até `--acao` dizer `revisar`. A reflexão de quem não as escreveu ainda falta. Cada erro das folhas foi provocado no motor, e os que a medida deixa passar foram provocados nessa caixa.

| Achado | O que se fez |
| --- | --- |
| a ferramenta que para antes da superfície deixa o vão fechado por dentro, a janela não aparece, e a medida passa | a folha diz o sinal, 2 em `corpos`; nenhum gate o vê |
| a janela com folga de 5 mm, ou zero, passa na medida | a folha manda comparar a caixa da peça com a do vão |
| o `filete` de raio maior que a altura desce abaixo da base sem recusa | a folha diz o sinal; a recusa é do núcleo, que esta fatia não toca |
| a medida omitida em `cubo` ou `cilindro` vale 1 metro, sem aviso | a folha diz o sinal, 1.000 mm na caixa |
| a origem do `cilindro` não traz as tampas, e o `arranja` não aceita alias | a folha manda fazer o pino por `lathe` |
| a face rente na superfície curva não sai de uma extrusão só | a folha ensina a cópia do corpo cortada pelo mesmo contorno, que serve também à face plana |
| o material posto na ferramenta passa às paredes do bolsão | a folha o usa para o fundo escuro |
| a cópia espelhada por `prof` negativa é reprovada como corpo ao avesso, e a mensagem não cita `espelha` | a folha de `arranjo` ensina `espelha` e `vira` |

O chanfro só de cima saiu de `acabamento` e entrou em `primitivas`.

## As folhas de `perfil-varrido`, `subdivisao`, `chapa-de-lataria` e `familia`, 2026-12-21

Quem escreveu as folhas as percorreu em objetos simulados, já apagados: um pote com alça varrida e tampa suavizada, uma cadeira de família e um para-lama genérico. Os três chegaram a `revisar`. O pote passou na primeira medida; a cadeira, na terceira; o para-lama passou na primeira com o arco errado, que só a imagem mostrou. Cada erro das folhas foi provocado. A reflexão de quem não as escreveu ainda falta.

| Achado | O que se fez |
| --- | --- |
| a seção girada e a alça que se cruza na curva fechada passam na medida | as duas estão nos erros de `perfil-varrido`; nenhuma régua as pega |
| o `loft` em y sem `orientacao` lê o contorno como `[z, -x]`, com o segundo eixo invertido, o que a seção simétrica escondia | a folha dá os três eixos e ensina a declarar `orientacao` |
| a chapa com as colunas na ordem contrária cresce para fora da medida, e só o campo `avisos` da gaiola diz | o trecho da folha transforma o aviso em erro |
| o arco de roda desenhado nas colunas saiu em forma de sino, com a medida aprovada | a folha corta o arco na chapa pronta, e a chapa pede `borda: 'cantos'` |
| não havia como ver o que uma família aceita sem abrir o `familia.json`, de até 27 mil bytes | `npm run familia -- ver`, com os perfis, as faixas, as restrições e as partes |
| a família dá nomes de parte com hífen, que o `PLANO` recusa, e partes que o alinhamento não previu | `ver` escreve os nomes como o `PLANO` os aceita, o trecho da folha os troca, e a ficha de `alinhar` manda consultar `ver` |
| a cadeira de família sai com AVISO de casca aberta em toda parte, com a ordem de fechá-la, porque a família funde as partes | a folha diz que não se conserta; o texto do aviso segue igual |
| os pontos de uma gaiola vão no `TOPO`, e o teste das folhas não o passava à receita | o teste passa os `pontos` que `derivar` devolve |

A malha fechada segue cobrada em todas as folhas, sem exceção: a chapa com `espessura` é um sólido. O nome `peca-de-familia` saiu da porta, porque a folha de `familia` o substitui, e cinco nomes entraram com as seções do guia de carroceria.

## A reflexão das folhas de `perfil-varrido`, `subdivisao`, `chapa-de-lataria` e `familia`, 2026-12-21

Quem não escreveu as folhas as percorreu com um regador lido de imagem, um criado-mudo de família e uma tampa em chapa. Esta seção traz os achados das quatro folhas e das ferramentas que elas citam. Cada um foi reproduzido antes da correção.

| Achado | O que se fez |
| --- | --- |
| `familia -- ver` listava as partes pelos passos: no criado-mudo, `prateleira` oito vezes e `cabideiro`, que não saem | `ver` executa os passos e lista, sem repetir, só os nomes com face. As 162 combinações de família e perfil executam em 25 s ao todo, a mais lenta em cerca de 1 s |
| a alça que se cruza na curva passava calada | `tools/modelar/caminho-do-loft.mjs`, aviso do `descrever` com a parte e a posição. Nos 134 `loft` do acervo e das famílias só acusa a `carcacaTurbina` do `turbocompressor`, com 0,1 mm |
| a `orientacao` no plano da curva girava a seção sem recusa | a mesma régua avisa abaixo de 45 graus entre ela e o caminho; no acervo o menor ângulo é 79, na `bicicleta-urbana` |
| toda parte fundida saía com a ordem de fechar a casca | a aresta que outra parte também usa não conta como solta, e as partes sem borda livre saem numa linha só |
| `ondulacao -- --ajuda` lia `--ajuda` como peça, e as ajudas de `contorno` e `contorno:prancha` tinham uma linha | as três dizem as opções, e as duas últimas o formato do arquivo que leem |
| o esqueleto não trazia `tecnicas` nem o `ALINHAMENTO.md` da peça única | traz os dois. A seção das partes sai sem lista numerada, porque o fluxo lê cada item como uma peça de `partes/` |
| a folha só ensinava a alça em arco | o trecho passa por pontos lidos, com `curvaCentripeta`, que já existia em `procedural/nucleo/gaiola-interpolada.js` |
| a folha de `subdivisao` não dizia quanto o corpo encolhe nem citava `compensar` | um bojo de 160 mm sai com 143, e com `compensar`, com 160,4; no contorno reto com quina, a tampa de 120 mm incha para 127,8 |

A recusa por superfície dobrada com `compensar: true` não se reproduziu na tampa da folha: ali a gaiola avisa e a peça incha. A folha descreve o que se reproduziu.

Uma caneca com alça por nove pontos lidos, um criado-mudo com o `PLANO` que `ver` dita e uma tampa em chapa com recorte redondo foram refeitos só pelas folhas, chegaram a `revisar` e foram apagados. Na alça, a curva fechada e a `orientacao` errada, plantadas, saíram no aviso.

## A reflexão da montagem, 2026-12-21

Quem não escreveu os nós percorreu uma caixa de três peças, do alinhamento a `fechada`. Cada achado se reproduziu antes da correção.

| Achado | O que se fez |
| --- | --- |
| o objeto fechava com uma peça enterrada na outra | `--fixar` recusa a interpenetração sem declaração e a peça que não diz onde fica, por `posicoes` ou pela `pose` da instância. O aceite já gravado vale como está, e a regra 11 não muda |
| a ficha da segunda peça não dizia onde está a primeira | as duas fichas de `modelar-parte` trazem as peças construídas que a junta liga, com as portas, a posição e os vínculos, só na peça de montagem |
| a porta acrescentada depois do aceite reabria a peça | quem modela publica uma porta por junta, com a parte de onde ela sai; quem conduz escreve `posicoes` e `vinculos` antes de despachar a peça que encaixa |
| o `parte` do corpo pronto, antes do `subtrair`, deixava faces sem identidade | a folha do embutido e a ficha mandam mudá-lo de lugar; `substituir: true` cala o órfão e não conserta |
| o `descrever` não dizia onde a parte começa | uma coluna na tabela curta |
| o guia ensinava `macho` e `femea` no cilindro | corrigido; o anel e os campos que o núcleo recusa também estavam errados |
| o eixo aceito rente à parede não deixava lugar para a manga | `alinhar` pergunta o que ocupa a volta do eixo |
| o vão fechado por dentro e a medida omitida passavam calados | saem como aviso na guarda e em `--acao`, sem reprovar |
| o guia de montagem era longo para quem só encaixa | `npm run abrir -- encaixe-entre-pecas`, que separa o aceite da forma, `--efeito=aceita`, do aceite do encaixe, `--fixar` |

O percurso foi refeito só pelas fichas, com aceites e vereditos simulados, e apagado. A tampa caiu no lugar pela porta da dobradiça, com o furo tirado do pino. O trinco sem posição foi recusado, o trinco 3 mm dentro da parede também, e a 0,5 mm dela passou, e o lugar disse `fechada`.

Para a ficha de `montar`, na fatia 4: nenhuma ficha diz como conferir o curso de uma junta, e a dobradiça de 0 a 100 graus só foi medida fechada.

## A reflexão do caminho com imagem, 2026-12-21

Quem não escreveu os nós percorreu um objeto com imagem de referência até o pacote da rodada. Cada achado se reproduziu antes da correção, num objeto simulado de três partes, já apagado.

| Achado | O que se fez |
| --- | --- |
| sem `papeis.json`, o aceite era gravado e a etapa `referencia` sumia sem aviso | antes do aceite, a imagem sem papel é falta da regra 2, também a que o `PLANO` cita de `locais/`; a imagem das opções de um esboço não conta |
| a prancha com colisões e sem nenhuma rodada bastava à regra 4 | a regra cobra o fechamento do contorno que tem `.regioes.json` e o da prancha que tem `.prancha.json`; a feita por `.prancha.mjs`, ou sem as escolhas, vale pelo arquivo |
| o corte do relatório levava a causa e deixava os avisos | `tools/modelar/relatorio-da-medida.mjs` tira os avisos de cada falha antes do corte |
| a peça certa no eixo errado era recusada sem dizer o eixo | a recusa do contorno e a ficha de `alinhar` dizem para onde aponta a direita da imagem; o estado do modelador mostra a origem do `TOPO` |
| o estado listava as imagens sem papel, prancha nem contornos | a principal vem primeiro, com prancha, contornos, escala e eixo, depois o apoio com o motivo; a substituída fica fora |
| com parte ainda sem geometria, a silhueta reprovava a parte certa | a medida confere só os contornos das partes presentes e diz quais a silhueta espera |
| a ficha proibia gravar os pontos no `TOPO` e os `import`, oferecia só a vista espelhada, e `referencia-da-parte` mandava esperar a pessoa | corrigidas as três instruções |

Nenhuma peça do acervo mudou de lugar com as regras novas, na comparação das 82 antes e depois. Em peças antigas sem aceite, o texto do que falta em `alinhar` passou a citar também o papel das imagens.

Para a ficha de `referencia`, na fatia 4:

- o eixo de cada vista e as duas âncoras de pixel para milímetro, com o formato do arquivo de regiões; na lateral, `mm` é `[z, y]`;
- a imagem em PNG e com o nome começando por `lateral`, `frontal` ou `superior`: `contorno` só lê PNG, e a medida ignora o contorno de outro nome, inclusive `topo`, que a prancha aceita;
- a ordem contorno, crítico, prancha, crítico, com o fechamento, e não o arquivo, como fato de saída;
- as duas cotas obrigatórias por parte e a saída `medivel: false` com motivo;
- o que nenhuma vista mostra, levado à pessoa;
- o aviso para desenho com traço escuro, em que a região de uma parte engole os traços de todas e `medidas.json` dá 1 mesmo assim;
- quem conduz, desenhador e desenhista em fichas separadas; o `comecar` de hoje traz a receita nova inteira e não serve a esta etapa.

Fica em aberto o fechamento que envelhece: o contorno ou as escolhas mudados depois da nota não reabrem a etapa, e o registro da rodada aceita nota 9 numa prancha com colisão.

## O teste cego, 2026-12-22

Três modeladores que só tiveram a ficha fizeram, em sequência, uma jarra com alça e bico a partir de imagem, e o resultado foi medido contra um gabarito que eles não viram. O corpo saiu com 144 por 214 mm, exatos, e o raio ao longo da altura difere até 0,4 mm. A alça vai a z -100,34, contra -100,2. O bico termina em y 221 e z 60,3, contra 61, com 35,8 mm de largura, contra 36. No contorno lateral a silhueta deu 0,999, o corpo 0,997, a alça 0,98 e o bico 0,903. A medida passou.

| Atrito de quem modelou | O que se fez |
| --- | --- |
| `revolucao` não ensinava a curva lida da imagem nem que a borda feita com `espessura` sai reta | o trecho da folha usa `contornoPorTrechos` e escreve a parede de dentro em `derivar`, com raio na borda |
| ninguém perguntou a espessura da parede, a largura escondida nem se o bico era aberto | `alinhar` pergunta, por parte, o que nenhuma vista mostra; a resposta vai para a `forma` no `PLANO`, e sem a pessoa, para as decisões que dependem dela |
| a ponta inclinada furava a parede, e citar `loft` e `lathe` deixava a parte sem faces | `perfil-varrido` ensina a aparar por `subtrair` e a citar só a origem dele. O alias que a mensagem do núcleo sugere não resolve, e ela não foi tocada |
| o corte sai translúcido e a parede não se lê | proposta: o `--corte` não tem opção que preencha a seção, e fazê-la é obra na bancada |
| a recusa por triângulo invertido não dizia onde e culpava a operação | as mensagens de triângulo invertido e de face de área zero dão a parte, a posição em milímetro e o conserto na receita antes de culpar a operação |
| o recorte da `vista:rapida` parecia defeito | uma frase na ajuda |
| `limparLascas` recusou por falta de `tolerancia` | nenhuma ficha ou folha o cita; a mensagem da guarda, que passou a sugeri-lo, traz a `tolerancia` |

| Achado de quem preparou a referência | O que se fez |
| --- | --- |
| a cota por `de` e `ate` media a distância inclinada | a largura mede na horizontal, a altura na vertical, e o comando lista os pontos desalinhados; `distancia` segue inclinada |
| a cota de parte curva era recusada | `em: "extensao"`, usada também quando a seção padrão é recusada; o roteiro do crítico diz se o número é de seção ou de extensão |
| o veredito fechava sem autor | `--registrar` exige `por`, e o estado diz quem fechou; o registro antigo não se reescreve e sai como sem autor |
| o aviso da chamada citava campo que não existe e reclamava da silhueta | cita `marca`, `coluna` e `nivel`, e não avisa quando só cruza a silhueta |
| o esqueleto não criava `referencias/`, e os comentários `A PREENCHER` ficavam | cria a pasta com o `papeis.json` vazio, e o aceite apaga os comentários |
| a ficha de `alinhar` trazia seções que não serviam | mecanismo e agente despachado vêm pela porta; a de várias peças entra quando a pasta as tem |
| o lugar `referencia` apontava um comando que não serve | aponta as skills `contorno-da-imagem` e `prancha-dos-contornos` até a ficha existir |

Nenhuma prancha gravada foi refeita. As do braço robótico e a da jarra não mudam de número. As do avião, no banco de provas de 2026-10-11, mudariam se refeitas, com o aviso de pontos desalinhados: na lateral, `barbatana.largura` de 1316 para 1288; no topo, `flapEsq.largura` de 3785 para 3774 e `flapDir.largura` de 4008 para 3990.

Para a ficha de `referencia`, na fatia 4, além do que está na seção anterior: o contorno da imagem de apoio que mostra medida ausente na principal, sem o qual essa medida chega ao modelador sem escala, e os comandos `--acao`, os despachos e os registros das duas skills.

## As fichas de referência e de escolha de forma, 2026-12-22

Um pote com alça, de duas partes e com imagem neutra de lado e de frente, andou do alinhamento até `modelar-parte` só pelas fichas, com vereditos simulados: contorno da lateral com nota 7, correção e nota 9; contorno da frontal; prancha com nota 8 por defeito de forma, que voltou ao contorno; contorno mudado, que reabriu as duas séries; e a escolha da ponta da alça. Um gancho sem imagem andou do aceite à escolha. Os dois foram apagados. Os vereditos foram simulados, então nenhuma nota aqui mede a ficha do crítico.

| O que o percurso mostrou | O que se fez |
| --- | --- |
| a imagem em JPG era recusada | `contorno` grava o PNG ao lado e usa o que já existe |
| semente e âncora pediam ler pixel na imagem inteira | `contorno --ampliar=<x0,y0,x1,y1>` grava o recorte com a régua em pixel |
| duas cores de cinza parecido deram 0 na borda, e semente nenhuma resolve | as fichas mandam refazer a imagem com mais contraste |
| `lado` contrário ao sinal de `afasta` era ignorado, e quatro tentativas saíram em vão | o comando recusa e diz o sinal; nenhuma prancha do acervo tem o caso |
| o fechamento continuava valendo com o desenho mudado | a rodada e o aceite guardam a impressão da forma julgada; a rodada antiga, sem ela, segue valendo |
| a nota 9 entrava numa prancha com colisão ou num contorno reprovado | o registro e o aceite recusam |
| a resposta do crítico tinha de ser recortada à mão | o registro lê a resposta inteira |
| `esboco:nucleo` ignorava `--vista=frontal` | aceita o sinal de igual e recusa opção desconhecida; `--referencia` põe a imagem ao lado das opções |
| o exemplo da ficha chamava de arredondada uma caixa chanfrada | corrigido; a conferência da imagem antes de mostrá-la é que pegou |

O contorno do apoio já entrava na medida, porque ela compara todo contorno da pasta com vista no nome; um teste planta a forma errada só no apoio e cobra a recusa. `topo` passou a contar como superior. O apoio diz em `mede` as medidas que só ele mostra, e a regra 4 cobra o contorno dele. Nenhuma das 82 peças do acervo mudou de lugar.

A redação das regras 2, 4 e 5 está no [mapa](../../cerebro/README.md), já com o que a reflexão abaixo corrigiu, e espera o aceite da pessoa.

## A reflexão sobre as duas etapas, 2026-12-22

Quem não as escreveu percorreu as fichas com dois objetos simulados, já apagados: um lampião de três partes, com lateral principal e frontal de apoio que mede a largura da alça, e um suporte com a ponta da alça em aberto. Os vereditos e as decisões foram simulados, e nenhum crítico de verdade leu a ficha dele nesta passagem.

| O que o percurso mostrou | O que se fez |
| --- | --- |
| o veredito de um desenho anterior, ou de outra imagem, fechava o desenho de hoje, embora a ficha dissesse que não | a ficha do crítico traz o código do desenho, a resposta o devolve e o registro recusa o que não bate; a resposta sem código ainda entra |
| um segundo veredito, com 9, fechava o mesmo desenho que acabara de levar 7 | recusado; se o crítico errou, quem fecha é a pessoa |
| a prancha se registrava com o contorno por julgar | recusada até fechar o contorno dela e o das vistas de que ela tira cota |
| a parte sem semente sumia dentro da vizinha com o comando aprovando, até a que o apoio tinha de medir | o estado lista as partes do `PLANO` sem região e as regiões de nome estranho |
| a escolha escrita à mão com uma opção que não existe, ou sem quem escolheu, saía da etapa | a regra 5 continua casando e o estado diz por quê; `emAberto` que não é verdadeiro ou falso é recusado |
| o desenho reaberto depois de fechado herdava a contagem, e a primeira nota baixa ia à pessoa | as três rodadas contam desde o último fechamento por nota |
| duas imagens principais, ou nenhuma, passavam sem ninguém notar | não se recusam, porque há objeto com duas; a ficha do aceite mostra o papel de cada imagem e diz quando nenhuma vira prancha |
| a imagem posta sem papel depois do aceite não aparecia em `referencia` | o estado a lista |
| a ficha da prancha não dizia de onde `afasta` conta, e a primeira tentativa deu 17 colisões | diz que conta da linha da seção, e da borda só com `extensao` |
| quem conduz lia que o apoio empresta cotas à prancha, e o desenhista, que a largura não cabe nela | quem conduz lê que a medida chega pelo contorno do apoio |
| a ficha do crítico e o roteiro davam formatos diferentes de resposta | a ficha diz que vale o dela |
| quem escreve as opções não recebia medidas, formas nem imagens, e os `args` não tinham onde se ler | o estado as traz, e a ficha cita `npm run capacidade` |

Ficam como proposta: tirar do subtítulo da prancha a frase "pelo watershed com sementes", que conta ao crítico como o desenho foi feito, porque ela muda a impressão de toda prancha refeita; recusar a resposta do crítico sem código, quando as skills antigas saírem de uso; uma opção de `npm run escolha` para trocar a escolha gravada, que hoje pede apagar o campo à mão, como a recusa explica; e um papel para a imagem que só dá o caráter da forma, para dizer por que nenhuma é principal.

## As fichas de criticar, decidir e absorver-ajuste, 2026-12-22

Quem as escreveu percorreu um apoio de mesa simulado, já apagado, com vereditos e decisões simulados e nenhum crítico de verdade: três receitas reprovadas pela medida, o pacote, a rodada 1 com um defeito de posição, a correção, a rodada 2 fechada, o pedido de mudança, a rodada 3, a pausa, o aceite, e um ajuste capturado de uma cópia da receita com a coluna 10 mm mais alta, guardado, medido fora, reescrito e absorvido. Falta a reflexão de quem não as escreveu.

| Achado | O que se fez |
| --- | --- |
| o pedido do crítico trazia as atribuições das rodadas anteriores | a seção saiu; um teste compara o pedido com e sem rodadas na pasta |
| depois de fechada a rodada, o laço dizia `parar-fechou` mesmo com a mudança pedida pela pessoa | a decisão `muda` da última rodada abre mais uma rodada, só uma, também além do limite |
| a decisão e a declaração sem rodada disputavam pela regra, e não pela data | vale a mais nova, e a redação está no [mapa](../../cerebro/README.md) |
| a folha para mostrar à pessoa e o `sem-rodada.json` eram feitos à mão | `npm run folha:decisao` e `--sem-rodada` |
| o `absorver` comparava a receita reescrita com ela mesma e nunca acusava parâmetro novo; o hash era copiado à mão | compara com a cópia da última rodada; `--guardar` e `--gravar` |
| ajuste sem parte nenhuma saía como `CHEGOU` | é recusado |
| `--registrar` gravava e depois saía com aviso, porque a linha do lugar esperava o próprio módulo | a linha de comando deixou de usar `await` no topo, e há teste |
| o atrito que quem conduz anota não chegava a `decidir` | sai no estado da ficha |

O que ficou em aberto aqui se resolveu na seção seguinte.

## A reflexão de criticar, decidir e absorver-ajuste, 2026-12-22

Quem não escreveu as três fichas percorreu um pote de cozinha simulado, já apagado, com vereditos e decisões simulados, e tentou os erros de uma sessão distraída. A medida reprovada, o veredito de outra receita, a falta de pacote, a decisão sem palavras, sem data ou de rodada inexistente e o ajuste que não chega já eram recusados.

A seção de pontos já atribuídos nasceu em 2026-11-11, porque o crítico trocava de defeitos com a mesma nota e repetia o que já fora dado ao plano ou à ferramenta. A saída dela está certa, porque contava rodadas. O prejuízo que ela evitava existe: a pessoa pede uma mudança e aceita outra diferença, o crítico a cobra de novo, a rodada não fecha e o mapa manda corrigir o que ela aceitou.

| Achado | O que se fez |
| --- | --- |
| o crítico não tinha como saber o que a pessoa já aceitou | `CRITICA.diferencasAceitas` na receita, com as palavras dela; o pedido traz só a forma combinada, e texto que conta história é recusado |
| as vistas isoladas só das partes que mudaram diziam onde houve correção | entram até duas partes que ficaram iguais; o motivo de cada uma fica no `pacote.json` |
| a referência sem lado no nome levava o pedido a mandar não comparar vista nenhuma com ela | o pacote avisa e diz o campo a declarar |
| a decisão e a declaração sem rodada disputavam por data, com exceção para o mesmo dia | a resposta dada depois mora na própria declaração, e não há data a comparar; nenhuma peça do acervo mudou de lugar |
| peça declarada sem rodada não tinha onde gravar `muda` | `--decisao-da-pessoa` sem `--rodada` |
| o `limite.json` era escrito à mão | `--limite`, com `--por` e `--motivo` |
| `critico-visual` e "a pessoa" passavam como quem decidiu | a linha de comando exige o nome de uma pessoa |
| `--sem-rodada` era aceito na receita que já tinha rodada, e escondia a decisão | é recusado, com o comando certo |
| o ajuste de outra peça podia ser guardado e prendia a peça na etapa | é recusado com o nome da dona |
| a folha da decisão dizia não haver referência quando a imagem do `PLANO` era de apoio | a imagem entra |
| as duas skills mandavam gravar só a pedido explícito, colar o texto do pedido e rodar os gates | alinhadas às fichas |

Em aberto: a nota editada à mão numa rodada já gravada não é detectada; o caminho das imagens traz `rodada-NN` e diz ao crítico quantas rodadas houve; e falta um crítico de verdade julgar um pedido com diferença aceita.

## As fichas de montar, exportar e fechada, e as bordas, 2026-12-22

Uma base com pino e batente e um braço que gira no pino, objeto simulado de duas peças, andou do esqueleto até `fechada` só pelas fichas: encaixe, curso da junta, imagem, aceite, auditoria e exportação em STEP, depois em glTF do conjunto. As respostas da pessoa e as decisões de forma foram simuladas, sem crítico. Depois do aceite, uma peça mudou só no texto e outra vez na medida, e cada borda teve um caso. O objeto foi apagado.

| O que o percurso mostrou | O que se fez |
| --- | --- |
| a rodada nova que fechava herdava o aceite da montagem velho | `--fixar` grava as fontes do aceite, e o de outra receita deixa de valer; o aceite antigo, sem fontes, segue como estava |
| mudar um comentário pediria outro aceite da pessoa | `etapas --auditar --gravar` mede, e a peça que segue fixa continua aceita |
| nenhum comando conferia o curso de uma junta | `--curso` leva cada junta de `articulacoes.json` pelo curso; com o curso até 180 graus, o batente reprovou em 156 |
| a pessoa só via o conjunto em repouso | `--olhar --junta=<id>=<valor>` |
| a base mudou, o furo do braço cresceu pelo vínculo, e o arquivo do braço continuava tido como atual | a exportação guarda também as fontes do encaixe |
| a peça exportada sozinha sairia com a medida da `TABELA`, e não com a que a montagem lhe dá | o comando recusa e diz o valor a escrever |
| um JSON quebrado derrubava o comando do lugar | é `situacao-irregular`, com o nome do arquivo |

Nenhuma das 82 peças do acervo mudou de lugar, e nenhum aceite delas foi tocado. A redação das regras 1, 11 e 12, e a frase sobre o aceite da receita de hoje, estão no [mapa](../../cerebro/README.md) e esperam o aceite da pessoa.

Ficam como proposta: a ficha de `alinhar` mandar à pessoa a tabela de juntas já com o sentido do curso, que hoje só se decide ao escrever `articulacoes.json`; e a linha do lugar nos exportadores avulsos, que continuam sem olhar a etapa.

## A reflexão do mapa inteiro, 2026-12-22

Quem não escreveu as últimas fichas levou um suporte giratório simulado, de duas peças com uma junta de 0 a 180 graus, uma imagem própria e um `destino`, do nome novo até `fechada`, só pelas fichas; depois pediu uma mudança, absorveu um ajuste da bancada e tentou os erros de uma sessão distraída. Os vereditos e as respostas da pessoa foram simulados. A saída de cada ficha levou à entrada da seguinte. O objeto foi apagado, e nenhuma das 82 peças do acervo mudou de lugar.

| O que o percurso mostrou | O que se fez |
| --- | --- |
| declarar `destino`, ou mudar um comentário, numa peça fechada pedia outra declaração da pessoa, enquanto na montagem bastava a medida | `rodada-de-modelagem.mjs <peça> --conferir` grava que a última rodada vale, se a malha e o que o crítico lê são iguais; medida mudada, `PONTOS` mudado ou rodada reprovada recusam |
| numa receita dividida em módulos, `--acao` dizia que a peça fechou e o lugar dizia `criticar` | os dois comparam as fontes |
| `--fixar` e `--reabrir` aceitavam o nome do crítico como quem decidiu | recusam o papel de agente, e o texto sem data ou sem palavras |
| nenhuma ficha pedia a `categoria` do `montagem.json`, e o objeto novo só reprovava no envio | a ficha pede, e o aceite do alinhamento a cobra |
| a peça fechada por declaração, com rodada antiga, recebia um comando de mudança que não servia a ela | o pedido vai para a própria declaração |
| o arquivo quebrado que só um comando escreve mandava perguntar à pessoa | a ficha manda apagar e refazer |
| a exportação do conjunto contava peças e escrevia partes | escreve peças |
| o mapa trazia uma data na regra 11 e o comando do lugar sem ficha | a regra lê o campo `fontes`, e o comando saiu |

Foram recusados ou se refizeram sem ajuda: exportar fora de hora, auditar com peça aberta, fixar a peça que quebrou sem reabrir, auditar com junta não declarada e apagar o `montagem.conferencia.json`.

Ficam como proposta: a declaração sem rodada guardar também a impressão da forma, para `--conferir` servir às oito peças que só têm declaração; e o `rodadas:check` medir de novo o que o `conferencia.json` afirma, porque hoje confia nele, como a montagem confia no dela. As frases novas do mapa sobre a mudança só de texto esperam o aceite da pessoa.

## A troca da entrada antiga pelo mapa, 2026-12-22

A pessoa aprovou a troca neste dia: "sim, aprovo e pode trocar a entrada antiga pelo mapa". Os treze roteiros foram comparados com as fichas linha a linha antes de sair.

| Roteiro | Conteúdo | Destino |
| --- | --- | --- |
| `mudar/plano`, `mudar/defeito`, `documentar`, `pesquisar` | o que fazer e a saída | as quatro fichas de `trabalhos/` |
| `modelar/peca/familia` | peça de família e o processo leve | `alinhar`, a folha `familia` e `abrir -- processo-leve` |
| `modelar/peca/nova` | alinhar, criar e começar | `lugar -- <nome> --nova` e `capacidade -- --objeto=<tipo>` |
| `modelar/peca/corrigir` | a mudança que a pessoa pede | `decidir` e `fechada` |
| `modelar/opcoes` | opções lado a lado | `escolher-forma` |
| `modelar/rodada` | laço, registro à mão, refino | `modelar-parte`, `criticar`, `decidir`, e `abrir -- registro-a-mao` e `refino` |
| `modelar/montar` | encaixe e auditoria | `montar`, `encaixe-entre-pecas` e `abrir -- auditoria-da-montagem` |
| `modelar/auditar-peca`, `modelar/auditar-montagem` | conferir uma peça ou um objeto pronto | `abrir -- auditar-peca` e `auditar-montagem`, citadas em `fechada`, `alinhar` e `fora-do-mapa`, sem etapa |
| `modelar/exportar` | formatos e arquivo avulso | `exportar` e `abrir -- exportacao` |

Do que o comando antigo fazia além dos roteiros, a busca de nome é `npm run capacidade`, as ferramentas por tipo de objeto são `capacidade -- --objeto`, a lista de famílias é `npm run familia -- ver` e a de peças parecidas sai do próprio `lugar`. A busca de tópico virou o `git grep` da ficha de pesquisar. Saíram sem substituto a vigia, que só ele citava, a leitura de `arquivo#âncora`, as ferramentas tiradas das skills, porque as fichas citam os comandos, e o registro de uso. Três dos invariantes só apareciam na lista gerada e têm gate: o núcleo sem Three.js, a identidade que não é índice e o `docs/MAPA.md` gerado.

| Item do gate | Prova |
| --- | --- |
| 2, a mesma ficha byte a byte | `outra-copia.test.mjs`: o carro de base, a garrafa de vidro e o braço robótico, em dois processos e numa cópia do repositório em outra pasta |
| 3, recusa fora do lugar | o mesmo teste varre as fichas contra [o que grava](../../cerebro/o-que-grava.md) e roda cada linha com a peça noutro lugar: onze comandos recusam e treze avisam |
| 4, o crítico sem histórico | `vistas-para-critica.test.mjs`: o pedido é o mesmo com e sem rodadas, e o caminho dele e das imagens é `para-o-critico`, sem número. A legenda da prancha não diz mais o método, e a prancha julgada com a antiga segue fechada |

O percurso de quem só leu o `CLAUDE.md`, com quatro pedidos: a peça nova chegou a `alinhar` em uma chamada; o defeito de ferramenta e a pergunta sobre o que já se tentou, à ficha do trabalho em uma; e "audite a bicicleta", à auditoria em duas, porque a ficha de `alinhar`, onde ela está, manda à porta quem só quer conferir. Nenhuma das 82 peças mudou de lugar.

## A reflexão da troca da entrada, 2026-12-22

Quem não fez a troca entrou só pelo `CLAUDE.md` e corrigiu um defeito de ferramenta, escreveu um documento curto, procurou o que já se tentara sobre lataria e começou uma peça. Depois fez, só pelas quatro folhas que ainda não tinham reflexão (`primitivas`, `extrusao`, `embutido-rente` e `arranjo`), um controle de portão de quatro partes, que passou na medida na primeira vez, e plantou nele os erros que elas descrevem. Rascunhos simulados, já apagados.

| Achado | O que se fez |
| --- | --- |
| `capacidade -- --objeto` cortava em doze a lista de que manda escolher, e o tipo inexistente saía como sucesso | mostra todos e falha |
| o ajuste da pessoa que chegava antes do veredito fazia o registro da rodada recusar, e o veredito se perdia | só avisa enquanto a receita não foi julgada, com teste |
| `--pecas` recusava a pasta que só tinha `referencias/`, que o próprio lugar manda criar | recusa só quando já há receita, montagem, partes ou alinhamento, com teste |
| a peça pronta não dizia como refazer o `DOSSIE.md`, cobrado no envio, nem o arquivo do `destino` perdido | dois comandos na ficha `fechada` |
| o documento novo reprovava por não ter quem o citasse | a ficha `documentar` o diz |
| implementador e revisor só eram mandados à ficha de plano, e as skills de etapa não citavam a ficha | o implementador cita também a do defeito, e os dois, a da peça; quatro skills dizem que vale a ficha |
| `npm run uso` lia um registro que nada mais alimenta | saiu |
| o ponto repetido no fim de um `contorno` sai com outra mensagem | a folha `extrusao` traz as duas |
| botões que se cruzam dois a dois passam na medida, e a folha só falava do cruzamento no eixo | a folha `arranjo` diz que passa |

A peça de antes do mapa sem rodada e sem aceite, o caso da maioria do acervo, recusa a primeira rodada; está certo, porque a saída é alinhar ou a declaração sem rodada, que só avisa. As fichas do carro de base, da garrafa e do braço saíram iguais num agente despachado, chamadas de outra pasta, com outro fuso e outro idioma. Nenhuma das 82 peças mudou de lugar.

O item 3 do gate não se cumpre ao pé da letra: ele pede que toda ferramenta recuse, e treze só avisam, pelos motivos da tabela. Falta a pessoa aceitar essa diferença. O item 5 espera a leitura dela das quatro fichas de `trabalhos/` e do que mudou em `fechada`.

Ficam como proposta: a medida acusar corpos da mesma parte que se cruzam; as pranchas antigas do braço robótico, que ainda dizem o método na legenda, serem refeitas quando a peça for mexida; e as três skills de imagem e de esboço citarem a ficha, o que hoje passa do teto de palavras delas.
