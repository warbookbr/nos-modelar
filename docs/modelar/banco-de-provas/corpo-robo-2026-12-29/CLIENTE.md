# O robô que anda pela rua bombardeada e mede o ar

Pedido inventado em 2026-12-29 para guiar e provar o [plano do robô](../../planos/2026-12-29-robo-humanoide.md), no formato dos [clientes simulados](../clientes-simulados-2026-12-29/PEDIDOS.md).

Cliente: Estúdio de quatro pessoas que faz um jogo educativo sobre segurança depois de bombardeio, encomendado por uma organização humanitária. Fala pela diretora do estúdio, com um técnico de medição que revisa tudo.

> A gente quer um robô que anda sozinho por uma rua destruída, do tamanho de uma criança de nove anos, desses de laboratório que já existem, com motor aparecendo no joelho e no ombro. Nada de cara, nada de olhinho, e não pode parecer um homem de armadura. Ele anda, para, levanta o medidor, espera a leitura e segue. Quem joga precisa entender de longe que ele está medindo. Tem que rodar no celular e, na abertura, a câmera chega bem perto dele. Não pode dar medo nem parecer soldado, e não quero que ninguém diga que copiamos o robô de alguma empresa.

Personagens: Robô humanoide de 1,30 m, de peças duras, com um motor à vista em cada eixo de giro, visor liso no lugar do rosto e dois ou três cabos curtos à vista; Medidor de mão com haste curta, preso à mão direita do robô.

Estilo: Realista e sóbrio, de equipamento de trabalho. Carcaça clara e fosca, motores escuros, sola de borracha e uma só cor forte, no medidor. Sem marca, letreiro, bandeira nem arma.

Nível: Quatro versões do mesmo robô: celular, página da internet, computador e uma de cena próxima, com a câmera a 50 cm do joelho e do medidor

Movimentos: Andar em chão plano, em ciclo, a 0,8 m/s; Parar com os dois pés no chão; Erguer o medidor até 1 m do chão, esperar 5 segundos e recolher; Virar para os dois lados no lugar; Subir e descer um degrau de 15 cm; Passar por cima de uma viga caída; Agachar para medir perto do chão; Perder o equilíbrio, dar um passo de correção e continuar; Desligar em pé, com o corpo baixando devagar.

Destino: Unity 6 com URP, para Android, iPhone e computador, e página da internet, em .glb. A cena de abertura é feita na própria Unity.

Limites: Metas do projeto: até 2.000 triângulos e 24 ossos no celular, 3.500 na página, 5.000 no computador e 40.000 na cena próxima, com os mesmos ossos e os mesmos movimentos nas quatro; 1 material no celular e na página e até 3 nas outras; até 150 KB por robô no celular e 250 KB na página; 10 robôs em tela a 30 quadros por segundo no aparelho de entrada combinado.

O que o cliente confere:

- Cinco pessoas que não conhecem o jogo dizem que é um robô de verdade, e nenhuma diz pessoa de armadura, brinquedo ou soldado
- Ninguém aponta olhos, boca ou sobrancelhas, nem reconhece o robô de uma empresa
- Em cada junta que dobra, o técnico aponta no modelo o motor em torno do qual ela gira
- Do começo ao fim de cada movimento, nenhuma peça atravessa outra e nenhuma peça dobra ou estica
- O comprimento de cada cabo varia menos de 2% entre a posição mais fechada e a mais aberta
- O pé apoiado não escorrega mais de 5 mm, e a sola inteira encosta no chão
- Durante os 5 segundos de leitura, o medidor fica a 1 m do chão, com erro de até 2 cm, afastado ao menos 30 cm do tronco e sem se mover mais de 5 mm
- A 15 metros, no tamanho em que aparece no celular, quem olha diz se ele está andando ou medindo
- Trocando a versão de computador pela de celular na distância prevista, o contorno é o mesmo e o motor do joelho continua visível
- Uma cena com 10 robôs mantém 30 quadros por segundo por cinco minutos no aparelho combinado

Etapa: Etapa 3 (robô humanoide) de docs/modelar/planos/rascunhos/2026-12-29-outros-corpos-com-ossos.md, que a pessoa pôs à frente do cartoon e da ossada. É a primeira entrega de teste desse corpo; o robô de esteiras do pedido 'O robô que mede o ar depois do bombardeio' vem depois e prova que o método serve a outra máquina. Destino da entrega mínima: Unity, a partir do .glb.

O que a prova mostra: Mostra se o gerador faz um corpo de peças duras com ossos, juntas, movimento, níveis e exportação, sem tratar o robô como pessoa de lata. No arquivo exportado se mede: cada peça presa a um osso só; o eixo de cada osso no centro do motor que se vê, a até 0,5 mm; nenhuma peça atravessando outra em nenhum instante dos dois clipes; cabo variando menos de 2%; pé apoiado deslizando até 5 mm; folga das juntas igual nos dois níveis; os mesmos 24 ossos e os mesmos clipes nos dois. O crítico, sem saber do pedido, diz o que é o objeto e separa este andar do andar de pessoa viva posto no mesmo corpo, em 5 de 5 folhas. Nenhuma condição no código cita robô, radiação ou nome do pedido fora da família dele.

Entrega mínima: Um robô, com o medidor fixo na mão e um cabo à vista, em dois níveis, computador e celular, com dois clipes: andar em ciclo a 0,8 m/s e parar, erguer o medidor, esperar 5 segundos e recolher. O chão é plano e liso, ao lado de uma régua de 1,80 m, e a entrega é vista numa cena da Unity. O cliente é avisado antes de que ficam fora a cidade, os escombros, o degrau, a viga, a poeira, a versão da página, a cena próxima, os outros movimentos, o desgaste, a promessa de quadros por segundo sem o aparelho na mão e qualquer afirmação sobre o valor da radiação ou sobre o jeito certo de medi-la.
