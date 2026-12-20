# Carro low poly de base: alinhamento

Leitura conjunta das imagens aprovada pela pessoa em 2026-12-18: "Sim, confirmo a leitura e aprovo" e, sobre o teto, "Pode ser os 3 sim" (por: brigsd, 2026-12-18); a aba chanfrada entre os vidros e o teto saiu depois, a pedido da pessoa (ver as decisões de 2026-12-19). É a fatia 2 do [plano 1](../../../docs/modelar/decisoes/PLANOS-ENCERRADOS.md), a partir da [descrição combinada](../../../docs/modelar/banco-de-provas/carro-lowpoly-base-2026-12-18/DESCRICAO.md). O carro é objeto de estudo: serve de base às outras modelagens de carro low poly e ao motor do plano 2.

## O objeto e as referências

O objeto é um sedã compacto de três volumes, genérico e sem marca, inteiro, em low poly de faces planas e arestas vivas. As duas imagens foram geradas por IA pela pessoa e valem como caráter da forma, nunca como medida: `referencias/lateral.jpg` é a principal, lateral sem perspectiva com a linha do chão, e `referencias/tres-quartos.jpg` é apoio, com a frente, o capô e o teto (`referencias/papeis.json`). Nenhuma das duas tem marca, logotipo ou texto.

Medida na lateral, tomando 4.000 mm de comprimento, a imagem dá 1.424 mm de altura, entre-eixos de 0,61 do comprimento, balanço dianteiro de 0,18 e traseiro de 0,21, base das janelas a 0,64 da altura e pneu perto de 650 mm. A escala e as medidas da prancha são fixadas pela pessoa na fatia 3.

## Medidas fixadas pela pessoa

Propostas pela IA da sessão a partir da lateral e da descrição, e aprovadas pela pessoa em 2026-12-18: "Vamos com suas medidas" (por: brigsd, 2026-12-18). A largura vem da descrição, porque nenhuma imagem a mostra de frente.

| medida (nome no motor) | valor |
|---|---|
| comprimento | 4.120 mm (era 4.000; ver a nota de 2026-12-19 abaixo) |
| altura | 1.420 mm |
| largura da lataria, sem ombro | 1.650 mm |
| entreEixos | 2.540 mm (era 2.420) |
| balancoDianteiro e balanço traseiro | 730 mm e 850 mm |
| diametroPneu | 620 mm |
| alturaDaCintura (base das janelas) | 910 mm |
| pico do teto | 30 mm acima das bordas do para-brisa e do vidro traseiro no teto `tres-faces`; no teto plano do carro de base, os vidros sobem até o alto (1.420) |
| para-brisa | 38° em relação ao chão (era cerca de 40°; mudado pela pessoa em 2026-12-19 ao aprovar a prancha: "Aprovo com o para-brisa a 38 graus", por: brigsd, 2026-12-19) |

## Partes lidas na imagem

A lataria, com capô descendo para a frente, cabine e porta-malas curto e reto, e os arcos de roda recortados nela. A estufa, com o para-brisa bem inclinado, o vidro traseiro e duas janelas laterais escuras por lado, com colunas na cor da lataria. Quatro portas marcadas só por sulco. Os para-choques dianteiro e traseiro, blocos cinza-escuros que saem da lataria. Os dois faróis amarelos e a grade escura entre eles. As duas lanternas vermelhas estreitas. As quatro rodas, com pneu poligonal de cerca de 12 lados e calota de 10.

## Decisões sobre o que a imagem mostra diferente

- O arco da roda é redondo e sem lábio na prancha, embora a imagem o mostre poligonal com um lábio leve: o lábio é o ombro do arco, a primeira variação do armário, e o carro de base fica sem ele.
- O teto tem um pico de cerca de 30 mm no meio da cabine, em duas faces planas que se encontram numa aresta, como na imagem (medido: sobe 30 mm da borda do para-brisa ao meio e desce 30 mm até a borda do vidro traseiro). É o ponto `pico` do vocabulário do motor. Em 2026-12-19 o vinco do meio deu lugar a uma face central plana, pela decisão abaixo.
- A ponta do escapamento sob o para-choque traseiro fica de fora.
- Em 2026-12-19 a pessoa pediu, ao ver a prancha, para levar a traseira para trás e sair um pouco da referência porque a porta cortava muito do ombro, e para a borda de cima das janelas não acompanhar as faces do teto: a roda traseira e toda a traseira vão 120 mm para trás (comprimento 4.120, entre-eixos 2.540, balanços de 730 e 850 mantidos), a porta traseira deixa de contornar o arco e a borda de cima das duas janelas fica numa reta paralela ao chão. Aprovado: "sim" (por: brigsd, 2026-12-19).
- A região do ombro do arco termina a 20 mm da linha da porta, como nos carros reais, em que o ombro é moldado no para-lama ou na lateral traseira e para antes do vão da porta. Decisão técnica de quem conduz, reversível, depois de a pessoa notar na prancha que a região invadia as portas e dizer que não sabia como é num carro real (2026-12-19). No motor, o ombro lê a posição da porta e nunca passa dela.
- Ao ver a porta traseira de borda reta, a pessoa reprovou as portas e pediu: "o ideal é a porta contorna o arco, ali na porta traseira" (por: brigsd, 2026-12-19). A porta traseira volta a contornar o arco, com a borda de cima seguindo a coluna traseira, e a janela nasce da abertura da porta com moldura de 40 mm em todos os lados, depois de a pessoa marcar a moldura desigual da porta da frente.
- Sobre o ombro, a pessoa pediu: "reduz um pouco o tamanho dos ombros" (por: brigsd, 2026-12-19). O raio do ombro passou de 480 para 440 mm, 80 mm acima do arco.
- Ao ver as duas laterais, a pessoa marcou a de 4.120 mm e pediu: "eu prefiro o carro sem esse topotras e topoPb, no caso essas dobras. Além disso tem essa dobra trazeira inferior no soalho do carro atras da roda trazeira, não gostei, quero reto. E deve ter algum detalhe nesse ombro trazeiro do arco, alguma coisa que na realidade faz com que ele não fique tão estranho e cortado assim, seja nele ou na porta" (por: brigsd, 2026-12-19). A prancha segue com 4.120 mm, que foi a lateral que a pessoa marcou. O para-brisa e o vidro traseiro sobem direto até a borda do teto, sem a aba chanfrada, e o teto fica com as duas faces do pico. O fundo do balanço traseiro fica reto do arco ao para-choque.
- O recorte da porta traseira em volta do arco passa a ser concêntrico ao arco, no raio do ombro mais a folga de 20 mm, de modo que o ombro aparece inteiro, como uma faixa de largura constante em volta do arco. É a solução da maioria dos sedãs reais, em que a lateral traseira carrega a faixa do arco e a porta dá a volta por fora dela. Decisão técnica de quem conduz, reversível, em resposta ao pedido acima (2026-12-19).
- Ao ver a prancha com essas mudanças, a pessoa disse: "ta melhor mas essa parte superior entre a porta e a coluna frontal ali do parabrisa, esta com um espacamento não muito bom, pouco linear em relação a parte debaixo ali entre a porta e a coluna. [...] Além disso a parte frontal do capô esta muito baixa" (por: brigsd, 2026-12-19). A borda dianteira da porta da frente ficou paralela ao para-brisa, a 47 mm dele em toda a altura, e a frente do capô subiu, com o nariz 80 mm mais alto (de 745 para 825), à espera da escolha da pessoa entre 50, 80 e 110 mm. A pessoa escolheu: "gostei do 8 cm" (por: brigsd, 2026-12-19).
- A pessoa perguntou o que fazer com o ombro dianteiro cortado pelo para-choque. O retorno lateral do para-choque dianteiro passou a terminar 20 mm antes do ombro inteiro, em z 1.730, como nos sedãs dessa época, e o ombro dianteiro ficou inteiro. Decisão técnica de quem conduz, reversível (2026-12-19).
- Lateral aprovada: "assim ficou bom. A lateral estra aprovada" (por: brigsd, 2026-12-19). Em seguida a pessoa perguntou se o teto de um carro é como o da planta, com o vinco transversal do pico, e as opções de teto foram desenhadas lado a lado. A pessoa delegou a escolha: "vamos escolher oque você recomendar e fechar assim" (por: brigsd, 2026-12-19). Ficou o teto em três faces no comprimento, com a face central plana de 600 mm na altura do pico (1.420) e duas faces curtas que descem 30 mm até as bordas do para-brisa e do vidro traseiro, como o painel abaulado de um teto real. Substituída pela decisão do teto de 2026-12-20, abaixo.
- Ao ver as três opções do ombro da cintura lado a lado (duplo, simples e reto), a pessoa escreveu: "vamos com o simples" (por: brigsd, 2026-12-20). O carro de base passa a ter o ombro `simples`, um chanfro só da lateral em y 800 ao pé da estufa, com dois vincos; o padrão da família continua o `duplo`, e as folhas frontal, traseira e superior da peça são as do ombro simples.
- Ao marcar a lataria fina nos cantos de cima do para-brisa e estranhar a rampa do teto, a pessoa viu as três opções do teto lado a lado (tres-faces, plano e plano-sem-chanfro), todas com o ombro simples, e escreveu: "vamos com o plano sem chanfro" (por: brigsd, 2026-12-20). O carro de base passa a ter o teto `plano-sem-chanfro`: o para-brisa e o vidro traseiro sobem até o alto (1.420), o teto é uma face plana só do alto de um ao alto do outro, a estufa sobe reta do pé ao teto, sem o chanfro lateral, e a lataria tem a moldura de 40 mm em toda a volta dos dois vidros. O padrão da família continua o `tres-faces`, e as quatro folhas da peça são as do teto plano sem chanfro com o ombro simples. Substitui a decisão do teto em três faces de 2026-12-19.
- O vidro do para-brisa ia até y 1.395, a 25 mm do teto (1.420), e o alto das janelas laterais fica em y 1.305. Perguntada se alinhava os dois, a pessoa escreveu: "No caso desce o alto do parabrisa, cria tipo uma soleira, digo, aumenta a lataria" (por: brigsd, 2026-12-20). O carro de base passa a ter o alto do para-brisa `nas-janelas`: a borda de cima do vidro fica na altura do alto das janelas laterais (1.305), e a lataria entre o vidro e o teto fica mais larga; a moldura dos lados e de baixo continua de 40 mm. O padrão da família continua o `no-teto`, e o vidro traseiro fica como estava, com a opção alinhada às janelas no grupo `vidroTraseiro` das variantes, para comparação.
- Ao ver as duas opções do alto do vidro traseiro (no-teto e nas-janelas) e as três do porta-malas (com-quebra, sem-quebra e tampa-no-pe), a pessoa escreveu: "sim, alinha o vidro traseiro e vamos com tampa no pé" (por: brigsd, 2026-12-20). O carro de base passa a ter o alto do vidro traseiro `nas-janelas`, como o do para-brisa: a borda de cima do vidro fica na altura do alto das janelas laterais (1.305), e a lataria entre ele e o teto fica mais larga, com a moldura de 40 mm nos lados e no pé. O padrão da família continua o `no-teto`.
- Na mesma resposta, o carro de base passa a ter o porta-malas `tampa-no-pe`: o vidro traseiro desce pela reta dele até o pé da estufa (905), 98 mm mais para trás, e a tampa fica plana nessa altura até a cauda, sem a faceta da quebra e sem nada do porta-malas acima do pé. O padrão da família continua o `com-quebra`, e as quatro folhas da peça são as do porta-malas com a tampa no pé e os dois vidros de rampa no alto das janelas.
- Ao ver as três opções da fresta das portas e da soleira (nenhuma, vinco e linha), a pessoa escreveu: "pode ser por vinco" (por: brigsd, 2026-12-20). O carro de base passa a ter a fresta `vinco`: o sulco aberto de 8 mm de largura e 10 de fundo na lataria, pelo traçado das portas e da soleira da folha lateral, na cor da lataria e sem peça que o encha. O padrão da família continua o `nenhuma`, e a linha de material fica no grupo `frestas` das variantes, para comparação.

## Critérios de reprovação

- A lateral perde a leitura dos três volumes: capô, cabine e porta-malas não se distinguem na silhueta.
- O arco da roda aparece com lábio, ombro ou alargador no carro de base.
- O teto sai em mais de uma face plana, a estufa dobra entre o pé e o teto, a lataria nos lados e no pé dos vidros de rampa não tem largura uniforme, ou o alto do para-brisa ou do vidro traseiro não fica no alto das janelas laterais.
- As rodas não tocam a linha do chão, ou os dois eixos têm pneus de tamanhos diferentes.
- Alguma vista traz superfície curva suave em vez de faces planas.
