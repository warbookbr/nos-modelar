# Famílias de objetos que o Modelar deve cobrir

O Modelar é para modelagem geral, e a IA é sempre a usuária. Esta lista diz o
que vai ser modelado, para que as capacidades saiam da cobertura do que existe e
não só do problema da vez. Cada objeto dela recebe, em
[ferramentas por objeto](../pesquisas/FERRAMENTAS-POR-OBJETO.md), as ferramentas que deixariam
a IA modelá-lo sem reconstruir a forma a partir de primitivas, e a conferência
`ferramentas:check` reprova quando um objeto daqui fica sem ferramentas lá. A
[pesquisa aberta](../pesquisas/PESQUISA-ABERTA-2026-10.md) reúne projetos e técnicas de fora
de onde essas ferramentas podem vir.

A lista é de tipos de objeto, sem ordem de prioridade. As três últimas famílias,
orgânicas, ficam para uma fase posterior, com a ideia de ligar ferramentas que
já existem em vez de construí-las.

## Fase atual

**Veículos terrestres**: carro de passeio, picape, ônibus, caminhão, carreta,
moto, scooter, bicicleta, triciclo, quadriciclo, kart, trem, vagão, bonde,
carrinho de mão, carrinho de supermercado, patinete, skate, cadeira de rodas.

**Veículos aéreos e espaciais**: avião comercial, avião de pequeno porte,
planador, helicóptero, drone multirrotor, drone de asa fixa, balão, dirigível,
foguete, cápsula, satélite, sonda, estação espacial, rover.

**Embarcações**: barco a remo, lancha, veleiro, jet ski, navio cargueiro, navio
tanque, rebocador, balsa, submarino, boia, plataforma flutuante.

**Máquinas pesadas, de construção e agrícolas**: escavadeira, retroescavadeira,
pá carregadeira, trator de esteira, motoniveladora, rolo compactador,
guindaste, grua, empilhadeira, caminhão betoneira, perfuratriz, trator
agrícola, colheitadeira, pulverizador, plantadeira, enfardadeira.

**Máquinas industriais**: torno, fresadora, furadeira de bancada, prensa,
dobradeira, serra de fita, retífica, injetora, extrusora, esteira
transportadora, linha de montagem, ponte rolante, compressor, gerador
industrial, misturador, caldeira.

**Robôs**: braço industrial, robô SCARA, robô cartesiano, robô delta, robô
móvel com rodas, robô de esteira, humanoide, quadrúpede, garra, efetuador,
exoesqueleto, robô aspirador, drone terrestre.

**Motores, transmissões e mecanismos**: motor a combustão, motor elétrico,
motor de passo, servo, turbina, caixa de câmbio, redutor, diferencial,
embreagem, freio, suspensão, direção, atuador linear, cilindro hidráulico,
cilindro pneumático, bomba, came e seguidor, biela e manivela, catraca.

**Elementos de máquina e fixação**: parafuso, porca, arruela, rebite, pino,
chaveta, mola de compressão, mola de tração, mola de torção, rolamento, bucha,
mancal, engrenagem reta, helicoidal, cônica e sem-fim, polia, correia,
corrente, coroa e pinhão, acoplamento, eixo, junta universal, junta homocinética,
dobradiça, trilho, guia linear, fuso, vedação, anel o-ring.

**Ferramentas**: martelo, chave de boca, chave de fenda, alicate, serrote,
furadeira, parafusadeira, esmerilhadeira, serra circular, lixadeira, tupia,
morsa, grampo, macaco hidráulico, torquímetro, paquímetro.

**Energia**: gerador, painel solar, turbina eólica, bateria, inversor,
transformador, poste de transmissão, subestação, usina em miniatura,
carregador de veículo.

**Transporte vertical**: elevador, escada rolante, esteira rolante,
plataforma elevatória, monta-carga, teleférico.

**Climatização e ventilação**: ar-condicionado, ventilador, exaustor, coifa,
desumidificador, aquecedor, duto, grelha, torre de resfriamento.

**Instalações**: tubulação, conexão de tubo, válvula, registro, bomba, caixa
d'água, reservatório, filtro, medidor, eletroduto, eletrocalha, cabo,
quadro elétrico, painel de comando, tomada, interruptor.

**Eletrodomésticos**: geladeira, fogão, forno, micro-ondas, máquina de lavar,
secadora, lava-louças, liquidificador, batedeira, cafeteira, aspirador,
ferro de passar, torradeira.

**Eletrônicos e gabinetes**: computador de mesa, notebook, celular, tablet,
monitor, teclado, mouse, controle, roteador, caixa de som, fone, câmera,
console, gabinete de equipamento, rack de servidor, placa de circuito.

**Móveis**: cadeira, poltrona, sofá, banco, mesa, escrivaninha, armário,
guarda-roupa, cômoda, estante, prateleira, cama, beliche, berço, rack, gaveteiro,
cadeira de escritório.

**Construção e estruturas**: casa, galpão, ponte, torre, andaime, escada,
rampa, portão, cerca, telhado, treliça, viga, pilar, laje, contêiner, abrigo.

**Mobiliário urbano e infraestrutura**: poste de luz, semáforo, placa, banco de
praça, lixeira, ponto de ônibus, hidrante, bicicletário, cancela, guarita,
parquímetro.

**Equipamentos médicos e de laboratório**: maca, cadeira odontológica, cama
hospitalar, prótese, órtese, muleta, andador, microscópio, centrífuga, estufa,
bancada de laboratório, suporte de soro.

**Esporte e lazer**: aparelhos de academia, bicicleta ergométrica, esteira de
corrida, halteres, gol, cesta de basquete, mesa de pingue-pongue, brinquedo de
parquinho, gangorra, balanço, escorregador, carrinho de controle remoto.

**Armas e defesa, históricas e de jogo**: armadura, escudo, espada, catapulta,
trabuco, balista, canhão, torre de cerco.

**Instrumentos musicais**: violão, guitarra, baixo, violino, piano, teclado,
bateria, flauta, trompete, saxofone, pedestal, amplificador.

**Relógios e mecanismos de precisão**: relógio de pulso, relógio de parede,
relógio de pêndulo, câmera fotográfica, fechadura, cadeado, cofre, caixa de
música, autômato mecânico.

**Embalagens e recipientes**: garrafa, lata, frasco, pote, caixa, palete,
engradado, barril, tanque, botijão, contêiner de carga, tampa.

**Utensílios e objetos do dia a dia**: talheres, panela, frigideira, chaleira,
luminária, abajur, óculos, guarda-chuva, mochila, mala, porta-retrato,
vaso, cabide.

**Moda e acessórios**: calçado, bolsa, cinto, relógio, joia, capacete, óculos
de proteção, luva de proteção.

**Peças funcionais para impressão 3D**: suporte, adaptador, gabarito,
caixa de projeto, organizador, engate rápido, clipe, dobradiça impressa,
encaixe por pressão.

**Máquinas têxteis e de embalagem**: máquina de costura, tear, bordadeira,
envasadora, rotuladora, seladora, embaladora.

## Fase posterior

**Cenário e ambientes de jogo**: props, ruínas, masmorras, naves de ficção.

**Natureza**: plantas, árvores, rochas, terrenos.

**Criaturas e personagens**: humanos, animais, criaturas. Antecipada pela pessoa em 2026-12-26 só para o que o plano [Corpo com ossos e movimento](PLANOS-ENCERRADOS.md) inclui, para o plano [Humanoides com variações](PLANOS-ENCERRADOS.md) e para os filhos do [motor de pessoas](../planos/rascunhos/2026-12-26-motor-de-pessoas.md); em 2026-12-29, também para os filhos de [outros corpos com ossos](../planos/rascunhos/2026-12-29-outros-corpos-com-ossos.md), um por vez.
