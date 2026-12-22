# As cotas da prancha

Apoio da skill `prancha-dos-contornos`. Abra antes de escrever ou mudar o `<imagem>.prancha.json`, ou quando o comando recusar uma cota.

## Por que há desenhista

O comando é `npm run contorno:prancha`, e a etapa faz parte do fluxo descrito em `docs/modelar/usar/FLUXO-DO-OBJETO.md`. Ela sai inteira dos contornos, e o que o agente decide é o que o comando não sabe: as cotas de cada parte, a conferência da calibração e o que a imagem esconde. Sem esse trabalho o crítico aprovaria uma cópia do contorno.

## Nomes, posição e seção

Os nomes das partes ficam em duas colunas fora da silhueta; medida escondida nesta vista vem de outra imagem de referência com contornos (`origem`), e nota de texto sem número sai na lista de FALTA. O desenhista declara a posição de cada cota e de cada nome em `<imagem>.prancha.json`, usa `medivel: false` com motivo onde uma parte esconde a outra e confere em recorte ampliado a região de cada cota. Largura e altura por `de` e `ate` vão de borda a borda: ponto a mais de um pixel da imagem da borda da parte é recusado com código 1, e é assim que um mapa de partes regenerado acusa a cota que ficou com o número velho. A seção por `em` abaixo de um quarto da maior seção da parte também é recusada, salvo `secaoParcial` com o motivo. Entre `de` e `ate`, a largura é só a horizontal e a altura só a vertical, mesmo com os pontos desalinhados. `"em": "extensao"` mede a parte de ponta a ponta, por fora dela, e é o que o comando usa quando a cota não traz `em` e a seção padrão corta só a ponta.

## As colisões

Não aceite a devolução se `npm run contorno:prancha` sair com código diferente de zero: ele sai com 3 enquanto houver texto sobreposto ou cruzado por linha que não é a dele, número sobre contorno de parte, chamadas coladas ou quase paralelas juntas, cota que invade outra parte ou sai da sua sobre outro contorno, marca de nome na borda da parte e chamada que atravessa outra parte tendo saída livre, e o crítico não recebe prancha com colisão. Chamada de parte cercada dos dois lados sai como aviso.

## A cota com origem e a que prevalece

Cota com `origem` cuja medida discorda desta vista além de 3% ou 5 mm, ou cuja linha sairia da parte, é recusada com código 1 antes de desenhar; o desenhista escolhe outro `em`, declara `de` ou passa a `medivel: false`. Quando a pessoa decidiu qual vista vale para aquela medida, a cota leva `prevalece: "<motivo>"` citando a decisão; aí ela é aceita, sai externa com o número da origem e a marca "(<vista>, prevalece)", e o relatório imprime uma linha PREVALECE com as duas medidas e o motivo.

## A cota externa e as linhas de extensão

A cota cuja linha cai toda fora da parte, a pelo menos 6 px da medida (lado `acima`, `abaixo`, `direita`, `esquerda` ou `afasta`), é externa e ganha as linhas de extensão, que descem das duas pontas da medida até a linha da cota, como no desenho técnico. Elas contam como colisão quando atravessam parte alheia (a parte que contém a da cota não conta), quando cruzam a chamada de outra parte ou o número de outra cota. A extensão da largura e a da altura da mesma parte se cruzam sem colisão. Parte numa fenda de outra, em que o contorno da outra a envolve em 90% das direções ou mais, como a deriva na planta do avião, conta como contida para a regra de cota sobre outra parte. A cota de altura que não cabe na silhueta, como o comprimento da fuselagem na planta, leva `"alemDosNomes": true` (e `"lado": "esquerda"` se for o caso, direita por padrão): a linha vai para além do texto mais largo da coluna de nomes daquele lado, onde nenhuma chamada passa, uma faixa de 28 px por cota. Vale só para altura e não se combina com `afasta`. Se a imagem tem silhueta em vários pedaços (a parte fora do modelo a corta), as cotas gerais medem a união deles. As cotas gerais também ganham as linhas de extensão, dos cantos da caixa da silhueta até a linha da cota; a silhueta não é parte alheia para elas, e elas cruzam linha de cota e extensão de outra cota (a além dos nomes que passa do fim da silhueta) sem colisão, mas colidem com chamada, número e parte. `"rotulo": "por janela"` numa cota escreve o texto depois do número, no desenho e no roteiro do crítico, para a parte que é um conjunto de pedaços (as 8 janelas) dizer que o número é de um só; conta na colisão do texto, e é recusado vazio ou em cota `medivel: false`.

## As duas cotas de cada parte

Toda parte da prancha declara as duas cotas, largura e altura, e cada uma fica medida nesta vista, vinda de outra vista por `origem` (com ou sem `prevalece`) ou `medivel: false` com motivo. Faltando alguma, o comando para antes de desenhar com código 4 e lista as faltas por parte (`FALTA COTA <parte>: largura e altura`). O roteiro do crítico abre cada etapa com as duas cotas esperadas e o estado de cada uma; o crítico cobra essas duas e não outras, e o desenhista trabalha pela mesma lista.

## O roteiro do crítico e a leitura combinada

Despache o `critico-visual` com a imagem de referência como alvo, `<imagem>.prancha.png` como modelo e o roteiro `<imagem>.prancha.pacote/roteiro.md`, que o comando grava a cada prancha e tem uma etapa por parte: as duas medidas da vista (na lateral comprimento e altura, no topo largura e comprimento), nome e linhas livres. Antes de levar a prancha à pessoa, rode também a leitura combinada da prancha contra a imagem (grade e partes, três críticos cada, e `--consolidar`), descrita em [`CONFERIR-CONTRA-REFERENCIA.md`](../../../../docs/modelar/usar/CONFERIR-CONTRA-REFERENCIA.md), e leve o `consolidado.md` junto.
