# Corpo e rosto por nível

Provas do plano de corpo e rosto por nível, com o humano de referência. As tentativas ficam em [TENTATIVAS.md](TENTATIVAS.md), e o que a pessoa pode olhar quando quiser, em [PARA-VER.md](PARA-VER.md).

## O que veio de `tmp/` na fatia 10

Trazido em 2026-12-29, porque o git ignora `tmp/`. Rodam daqui, sem nada de lá: [`corpo-reprovado/ler.mjs`](corpo-reprovado/ler.mjs), [`revisao-do-corpo/planta.mjs`](revisao-do-corpo/planta.mjs), [`alvo-do-humano/mede.mjs`](alvo-do-humano/mede.mjs) e [`mede2.mjs`](alvo-do-humano/mede2.mjs). Os outros roteiros são registro: ficaram como rodaram, com os caminhos de `tmp/` e o gerador da época, e não são mantidos.

- Corpo reprovado: as oito malhas com os pesos e o esqueleto, comprimidas, controle das ferramentas 1, 2, 3 e 5. Saem com 3.244 triângulos de perto e 2.136 de longe, e `ler.mjs` confere o sha256.
- Antes do conserto do ombro: [`corpo-reprovado/antes-do-conserto.json.gz`](corpo-reprovado/antes-do-conserto.json.gz), as oito malhas do corpo de antes do degrau, no formato de corpo em ensaio. Do antes para o reprovado, `npm run corpo -- medir <esta pasta>/corpo-reprovado/malhas.json.gz --contra=<esta pasta>/corpo-reprovado/antes-do-conserto.json.gz` mostra a pele dobrada no meio do braço passando de 0 a 0,70 seção do membro.
- Revisão do corpo: a [revisão](revisao-do-corpo/REVISAO.md), com a tabela do degrau e os quatro defeitos que passavam (achados 1 e 5), os dez defeitos plantados, o roteiro da área dobrada ([`braco.mjs`](revisao-do-corpo/braco.mjs)) e a [imagem do degrau](revisao-do-corpo/degrau-do-braco.png).
- Alvo do humano: o [estudo](alvo-do-humano/ESTUDO.md), os [números](alvo-do-humano/alvo.json) e o [corpo medido](alvo-do-humano/corpo-medido.png).
- Juntas: o [estudo](juntas/ESTUDO-JUNTAS.md), os números do [joelho](juntas/joelho.md), do [quadril](juntas/quadril.md) e do [tornozelo](juntas/tornozelo.md), os roteiros de medida e a [imagem do joelho](juntas/joelho.png).
- Ombro: os roteiros dos ensaios citados no plano, a começar por [`anel.mjs`](ombro/anel.mjs), e a [imagem](ombro/ombro.png) do Zumbi B no golpe-a, com o ombro anterior à esquerda e a malha nova da fatia 4 à direita. Os números estão no plano.

## Folha de imagens (ferramenta 3)

`npm run corpo -- imagens <ficha ou ensaio>` grava a folha, e com `--critico` a pasta que vai ao crítico, com o `pedido.md`. No corpo reprovado (`corpo-reprovado/malhas.json.gz#forte`), o degrau entra em `piores.png` sem ninguém indicar o instante, como pele dobrada no braço a 46% do osso, e se vê na célula de perto a 90 graus. No corpo de antes do conserto (`antes-do-conserto.json.gz#forte`) essa entrada não aparece; o teste `tools/corpo/imagens.test.mjs` confere os dois.

## Medidor de proporção e a condição de uso do ANSUR II

Feito em 2026-12-29, ferramenta 4 da fatia 10: `npm run corpo -- medir` compara o corpo parado com [`alvos-de-proporcao.json`](../../../../procedural/familias/corpo/alvos-de-proporcao.json). No corpo reprovado ele repete 174 números do estudo a até 1 mm. Alvo e faixa só avisam, porque saíram da fonte secundária ou de suposição. Recusam seis limites lidos no texto do relatório NATICK/TR-15/007, do 1º percentil das mulheres ao 99º dos homens: largura e comprimento do crânio, envergadura, e o máximo da mão e do pé.

Sobre a condição de uso, o que se leu:

- o [memorando das bases](https://tools.openlab.psu.edu/publicData/ANSURII-MFR.pdf), de 2017, diz "reviewed and cleared for UNLIMITED PUBLIC RELEASE" e cita aplicações comerciais possíveis;
- o [relatório NATICK/TR-15/007](https://archive.org/stream/DTIC_ADA611869/DTIC_ADA611869_djvu.txt) traz "Approved for public release; distribution is unlimited";
- nenhum dos dois declara licença, e a [página do laboratório com os arquivos](https://www.openlab.psu.edu/ansur2/) também não. A licença escrita em cópias de terceiros é de quem fez a cópia, e não vale como prova;
- a página oficial do exército não respondeu, e o DTIC recusou o acesso.

No repositório entram só números, com a fonte. Que obra do governo dos Estados Unidos não tem direito autoral lá é conhecimento geral, não conferido aqui.

Limites conhecidos: o texto lido é o reconhecido por máquina, com as colunas embaralhadas, e cada limite foi conferido contra os percentis 5 e 95 da fonte secundária. Na cabeça com cabelo o máximo só vê a pele de fora do cabelo, e por isso só pega o exagero grande; a cabeça 1,3 vez maior é recusada no corpo sem cabelo. A largura da mão só se mede na malha que tem o anel da base dos dedos do gerador.

## Defeitos plantados (ferramenta 5)

Feito em 2026-12-29: os dez defeitos de [`planta.mjs`](revisao-do-corpo/planta.mjs) e os dez dos testes das medidas ao longo do osso são dados em [`defeitos-plantados.json`](../../../../procedural/familias/corpo/defeitos-plantados.json), aplicados por `defeitos.js`, e `defeitos.test.mjs` cobra de cada um a recusa da medida que o dado nomeia, no `zumbi-b` e no corpo reprovado. Os dez da revisão são acusados. Quatro deles pediram duas medidas novas na conferência: a junta sem peso dividido (joelho de dobra dura, pé preso na canela, ombro sem clavícula) e o ponto que salta (caroço na nádega, limite de 15,5 mm entre os 14,5 da ficha salva e os 16,7 do caroço).

A junta dura dos dois lados só é cobrada da ficha salva, como a manga: de 156 fichas sorteadas que a construção aceitou (192 pedidas, com regiões entre 0,75 e 1,30 nas 40 primeiras e entre 0,85 e 1,20 nas outras), 6 saem com o ombro ou o joelho sem peso dividido e, de perto, sem recusa em pose nem nos 13 clipes.

## Três construções do corpo

Feito em 2026-12-29, depois que três rodadas de ajuste nos tubos pararam na nota 4,5. O mesmo homem médio, com o mesmo esqueleto e até 3.500 triângulos, foi feito por gaiola subdividida (A), por massas musculares (B) e por seções anatômicas (C), e comparado com os tubos (D): [em pé](construcao/em-pe.png) e [tronco](construcao/tronco.png). As notas e as recusas estão em [TENTATIVAS.md](TENTATIVAS.md). As cabeças e as mãos são as do corpo de tubos e não entraram no julgamento, e o sombreado mais liso de A e C vem em parte do ângulo de vinco de cada malha. Os roteiros ficaram em cópia local; a gaiola vai para o gerador na remodelagem.

A gaiola serviu de partida, e o corpo passou a nascer de uma forma detalhada, com músculos e ossos descritos por código, da qual sai a versão leve. No júri cego, [em pé](construcao/juri-em-pe.png) e com o [braço erguido](construcao/juri-braco-erguido.png), A é o detalhado, E o leve, C o leve sem a normal copiada, D a gaiola remendada e B a gaiola de partida.

A forma seguinte foi alisada, passou nas medidas e perdeu para a anterior no júri, que só veio depois das dobras e da versão leve. Desde então a forma parada vai ao júri antes de seguir, e `npm run corpo -- veredito` sai com erro quando a nova fica abaixo da anterior. Na comparação das [quatro formas em pé](construcao/juri-formas-em-pe.png), A é a mistura das duas, B a alisada, C a anterior e D a anterior corrigida músculo por músculo. Os corpos já julgados e as notas estão em [corpos-julgados.json](../../../../procedural/familias/corpo/corpos-julgados.json), e três deles, guardados em [ancoras/](ancoras/), servem de comparação para júris novos.

A terceira forma junta as duas melhores por região. No [júri dela](construcao/juri-terceira-forma-em-pe.png), A é o detalhado anterior, B o leve anterior, C o leve novo, D o intermediário novo e E o detalhado novo.
