# Os seis pedidos abertos

Clientes inventados em 2026-12-29 por agentes que não leram o repositório. Cada pedido é prova de capacidade geral e nunca motivo de código só para ele. A entrega mínima diz o que se faz agora; o resto do pedido é recusado por escrito antes de começar.

## Treino de massagem cardíaca em óculos de realidade virtual

Cliente: Coordenadora de treinamento de uma rede de fábricas, que precisa reciclar 1.200 brigadistas por ano

> Quero que o funcionário coloque os óculos e veja alguém cair no refeitório. Um colega faz a massagem no peito e depois é a vez dele. Tem que ser certo de verdade, porque o médico da empresa vai conferir: mão no lugar, braço esticado, peito afundando e voltando. Precisa parecer gente, mas sem assustar ninguém. Tem adulto e também uma criança, por causa do dia da família. Ah, e as mãos não podem atravessar o peito, na versão antiga atravessavam e todo mundo ria.

Personagens: Vítima adulta, homem de cerca de 1,75 m e 85 kg, com camisa de uniforme que abre para expor o peito; Vítima criança de cerca de 8 anos, com corpo de criança e não adulto reduzido; Colega socorrista, mulher de cerca de 1,62 m, com calça e bota de trabalho; Colega que traz o desfibrilador e fala ao telefone.

Estilo: Realista contido, com pele e roupa simples, sem sangue e sem expressão de sofrimento

Nível: Médio para tempo real em óculos sem computador, com o detalhe concentrado em mãos, peito, ombros e rosto da vítima

Movimentos: Vítima perde a força e cai de lado, terminando de costas no chão; Socorrista ajoelha ao lado, verifica resposta tocando os ombros e observa a respiração; Ciclo de 30 compressões com as duas mãos sobrepostas, cotovelos esticados e força vinda do quadril; Peito da vítima afunda e volta inteiro a cada compressão, com cabeça e barriga reagindo de leve; Versão na criança, com profundidade própria e opção de uma só mão; Abrir a camisa e colar as duas pás do desfibrilador; Dois socorristas trocam de lugar com pausa curta; Demonstração de erros: cotovelo dobrado, peito que não volta, ritmo lento.

Destino: Unity, óculos de realidade virtual autônomo, personagens e animações em FBX, escala 1 unidade igual a 1 metro

Limites: Até 20 mil triângulos por personagem e 4 personagens em cena; até 75 ossos, 4 influências por vértice; um conjunto de texturas de 2048 por personagem; 72 quadros por segundo, ou 13,8 ms por quadro para tudo; pacote de personagens e animações até 150 MB

O que o cliente confere:

- No adulto, a profundidade medida no centro do peito fica entre 5 e 6 cm em todas as compressões corretas
- Na criança, a profundidade fica em torno de 5 cm e perto de um terço da espessura do tórax
- O ritmo medido entre os pontos mais baixos fica entre 100 e 120 compressões por minuto
- Entre compressões, o peito volta à altura inicial com diferença máxima de 3 mm
- A palma apoia na metade inferior do osso do peito, com distância ou invasão máxima de 3 mm em todos os quadros
- O ângulo do cotovelo do socorrista fica acima de 170 graus nas compressões corretas e abaixo de 155 na versão errada
- Joelhos no chão não deslizam mais de 1 cm durante o ciclo de 30
- A cena com 4 personagens mantém 72 quadros por segundo por 5 minutos no próprio aparelho

Etapa: Agora, no humano de referência: fatia 10 de docs/modelar/planos/2026-12-26-corpo-por-nivel.md. O colega e a vítima completos ficam para depois da fatia 7 (mãos), da fatia 11 (alturas) e do plano de contato. Destino: Unity, óculos de realidade virtual.

O que a prova mostra: Mostra se ombro, cotovelo, quadril e joelho do humano de referência aguentam uma postura que ninguém ajustou: ajoelhado, tronco inclinado, braços esticados e peso para baixo. No arquivo exportado se mede: cotovelo acima de 170 graus nas compressões certas e abaixo de 155 na versão errada; ritmo de 100 a 120 por minuto; joelho apoiado deslizando no máximo 5 mm, limite que o módulo de movimento já usa; palma a até 3 mm do ponto marcado; volume e quina das juntas dentro dos limites atuais. O apoio de joelho e o alvo da mão já existem no formato de movimento.

Entrega mínima: Só o socorrista adulto de 1,80 m, ajoelhado, fazendo 30 compressões sobre um bloco que desce 5,5 cm e volta, mais uma versão errada com o cotovelo dobrado. Sai em .glb e é vista numa cena da Unity. O movimento é ensaio do banco de provas e não entra na biblioteca aprovada. Ficam fora, com aviso escrito ao cliente: a vítima, a criança, as mãos sobrepostas, a validação médica e os 72 quadros por segundo no aparelho.

## Atendente em Libras para totem de hospital público

Cliente: Secretaria de saúde de uma cidade média, com uma associação de surdos que participa da aprovação

> Queremos uma atendente virtual que sinalize em Libras as frases da recepção: pegar senha, onde dói, tomou remédio, espere aqui. A associação de surdos avisou que não adianta boneca bonita com mão dura: eles precisam ler os dedos e o rosto. O computador do totem é antigo e a internet cai todo dia. A mesma atendente vai no celular. Tem que ser simpática, mas séria, porque às vezes a notícia é ruim. São quarenta frases agora e depois a gente mesmo quer montar outras juntando os sinais.

Personagens: Atendente mulher adulta de cerca de 35 anos, com uniforme liso que contrasta com a pele das mãos; Atendente homem adulto, usando os mesmos sinais em corpo de proporção diferente.

Estilo: Semirrealista limpo, com mãos e rosto fáceis de ler, fundo liso, sem anel, manga larga, unha chamativa ou cabelo sobre o rosto

Nível: Baixo no corpo e alto em mãos, sobrancelhas, olhos, boca e bochechas

Movimentos: Quarenta frases de recepção em Libras, com posição de descanso no começo e no fim; Soletração do alfabeto manual e números de 0 a 99 para a senha; Sobrancelhas, olhos, boca e inclinação da cabeça como parte da frase, com diferença entre pergunta e afirmação; Toques exatos de dedo no queixo, testa, peito e na outra mão; Passagem de um sinal para outro em qualquer ordem, sem parar no meio nem criar sinal falso; Espera com piscar de olhos e respiração discreta, sem mexer as mãos; Repetição da frase em velocidade reduzida.

Destino: Página da internet guardada no aparelho para funcionar sem conexão, em GLB, no totem e no celular; arquivos de trabalho em Blender

Limites: Até 25 mil triângulos, com pelo menos 5 mil nas duas mãos; até 90 ossos e 30 formas de rosto; uma textura de 1024 para o corpo e uma de 1024 para rosto e mãos; atendente até 2,5 MB e cada frase até 60 KB; pacote das 40 frases sem conexão até 6 MB; 30 quadros por segundo em computador com 4 GB de memória e vídeo integrado

O que o cliente confere:

- Cinco pessoas surdas fluentes, sem legenda, entendem pelo menos 38 das 40 frases na primeira exibição
- Cada sinal confere com o vídeo aprovado pela associação em forma da mão, lugar, movimento, direção da palma e expressão do rosto
- Nos sinais com toque, a ponta do dedo fica a no máximo 2 mm da pele, e nenhum dedo atravessa outro dedo ou o rosto
- Os toques continuam no lugar certo quando os sinais passam da atendente mulher para o atendente homem
- As mesmas palavras em pergunta e em afirmação são distinguidas por quem assiste sem outra pista
- Cem combinações sorteadas de sinais passam de um para outro sem tranco nem mão atravessando o corpo
- Mãos e rosto ficam inteiros dentro da tela em todas as frases, no totem em pé e no celular
- Com a internet desligada, as 40 frases e a senha funcionam
- No totem antigo, nenhuma frase cai abaixo de 30 quadros por segundo

Etapa: A mão completa, que a fatia 7 de docs/modelar/planos/2026-12-26-corpo-por-nivel.md deixa à espera de um plano de núcleo, por passar do teto de ossos. Até lá só existe a mão simples, que não serve a este pedido. O rosto fica para depois da decisão sobre rosto que se move. Destino: página da internet, em .glb.

O que a prova mostra: Mostra se cada dedo se move sozinho e se a posição da mão se lê a distância. Um crítico que não sabe o que foi pedido olha cada mão e diz quais dedos estão esticados, quais estão dobrados e para onde aponta a palma; precisa acertar 6 de 6. Nenhum dedo atravessa a palma, o vizinho ou o rosto. No toque, a ponta do dedo fica a até 2 mm da pele. As mesmas posições rodam em outro tamanho de mão da faixa do sorteio, sem ajuste à mão.

Entrega mínima: Um corpo adulto com a mão completa, seis posições de mão, dois toques (queixo e testa) e a passagem entre elas, numa página que abre sem conexão. A entrega se chama prova de mão e não diz que sinaliza em Libras. Só pessoa surda fluente pode aprovar um sinal, e as quarenta frases ficam fora até haver essa pessoa.

## A cidade pendurada por fios

Cliente: Produtora de uma série de suspense para adultos. Fala pela pessoa responsável pela abertura, contratada pelo criador da série.

> É a abertura, quarenta e cinco segundos, sem ninguém falando. Uma cidade de madeira em cima de uma mesa, com bonecos pendurados por fios, e a câmera passeia sem corte até a gente ver que quem segura os fios também é um boneco. Quero que pareça filmado de verdade, quadro por quadro, com aquele tremidinho, só que a câmera tem que ser lisinha. Tudo casa com a música, que ainda está mudando. Os nomes da equipe aparecem no cenário. E cada episódio devia ter um detalhe diferente.

Personagens: Boneca principal de madeira com 25 cm, juntas de gancho, vestido de pano gasto e nove fios; Boneco titereiro com 90 cm, terno de tecido, mãos de madeira articuladas dedo por dedo e fios próprios que sobem para o escuro; Multidão de 40 bonecos simples, montados com 6 corpos, 8 cabeças e 5 roupas; Corvo de madeira com asas de lâminas articuladas.

Estilo: Objeto artesanal filmado em mesa: madeira entalhada com marcas de faca, tinta descascada, tecido de trama grossa na escala da miniatura. Luz baixa de abajur, sombras longas, foco curto que revela o tamanho pequeno.

Nível: Alto, com câmera a 5 cm dos objetos e plano único sem corte

Movimentos: Andar de marionete: o fio puxa primeiro, o joelho sobe depois e o pé quase não pesa no chão; Cair mole quando os fios afrouxam e se erguer quando eles esticam; Virar a cabeça em passos secos, em cima da batida; Multidão se curvar em onda, com cada boneco um pouco atrasado; Dedos do titereiro mexerem a cruzeta, com efeito visível na boneca; Corvo abrir as asas de lâminas e voar por um trilho; Um fio se romper e chicotear, e o braço correspondente despencar; Portas e janelas da cidade abrirem para mostrar os nomes.

Destino: Blender, com render por traçado de raios. Entrega em sequência EXR 3840x1608, 24 quadros por segundo, com nomes da equipe em camada separada e uma lista de marcas de tempo da música que pode ser trocada.

Limites: Boneca principal: até 200 mil polígonos, 25 a 35 peças rígidas e 60 ossos contando os fios. Titereiro: até 300 mil polígonos e 90 ossos. Cada boneco da multidão: 15 a 20 mil polígonos, com peças repetidas na memória. Imagens de madeira em 4K, com 8K só nos rostos. São 1.080 quadros de câmera e 540 poses de boneco, porque os bonecos mudam a cada 2 quadros. Até 8 minutos por quadro, 144 horas de máquina. Cena abaixo de 24 GB de memória de vídeo. Cada variação de episódio altera no máximo 72 quadros.

O que o cliente confere:

- Os bonecos mudam de pose exatamente a cada 2 quadros, enquanto a câmera muda em todos os 1.080, sem fazer o boneco parecer escorregar na mesa
- Todo fio esticado é uma reta e mantém o comprimento com variação menor que 1%; fio frouxo forma curva
- Em nenhum quadro um fio esticado atravessa outro boneco, telhado ou a mão do titereiro
- Parando em qualquer quadro, dá para seguir os nove fios da boneca até a cruzeta na mão do titereiro
- As peças de madeira não dobram nem esticam: só giram nas juntas, com os ganchos visíveis de perto
- Trocando a lista de marcas da música, as batidas principais voltam a casar com erro de até 1 quadro, sem refazer toda a animação
- Na multidão de 40, ninguém encontra dois bonecos idênticos lado a lado
- Os nomes ficam legíveis por pelo menos 2 segundos numa TV de 32 polegadas a 3 metros

Etapa: Etapa 2 (ossada, com peças presas a ossos) de docs/modelar/planos/rascunhos/2026-12-29-outros-corpos-com-ossos.md, logo depois da primeira ossada. Destino: Blender.

O que a prova mostra: Mostra se a construção por peças rígidas serve a um corpo que não é a ossada, mudando só dados. Mede-se no clipe inteiro: as peças só giram, sem dobrar nem esticar; o vão e a entrada entre peças vizinhas ficam dentro do limite da ossada; os bonecos mudam de pose exatamente a cada 2 quadros; o fio esticado é reto e varia menos de 1% no comprimento. O sha256 da ossada não muda.

Entrega mínima: A boneca principal, com 25 cm, juntas de gancho, vestido rígido, nove fios até uma cruzeta e um andar em ciclo. Sai em .glb, com os fios refeitos pelo addon de cabo que já existe para o Blender. Ficam fora a cidade, o titereiro, a multidão, o corvo, a música, os letreiros e a direção da câmera.

## RPG de celular com quatro heróis que trocam de roupa

Cliente: Estúdio de oito pessoas que vai lançar o primeiro jogo gratuito para Android e iPhone e pretende vender conjuntos de armadura.

> Quero quatro heróis fofinhos, cabeçudos, cada um com um corpo bem diferente: um baixinho largo, uma comprida e magra, uma criança e um grandalhão. Toda armadura tem que servir em todos, porque não vou pagar quatro vezes a mesma peça. As ombreiras são enormes, mas o braço precisa levantar até o alto sem atravessar nada. O capacete cobre a cabeça, só que o jogador escolheu o cabelo e quer ver o cabelo. Na luta eles aparecem pequenos; na tela da mochila, enormes. Tem que rodar no celular da minha mãe.

Personagens: Herói baixo e largo, com 3 cabeças de altura; Heroína alta e magra, com 4 cabeças de altura; Criança aprendiz, com 2,5 cabeças de altura; Grandalhão de braços compridos e pernas curtas, com 4 cabeças de altura; Três conjuntos de equipamento (couro, metal e tecido de mago), cada um com capacete, ombreira, peito, luva e bota; Quatro cabelos, uma espada, um cajado, um arco e um escudo.

Estilo: Cartoon de formas grandes e arredondadas, cores chapadas com sombra pintada na textura, poucos detalhes pequenos e silhueta que se reconhece com o boneco pequeno na tela.

Nível: Leve para celular, com duas versões do mesmo boneco: uma para a luta e outra para a tela da mochila.

Movimentos: Parado respirando, com uma pose própria para cada herói; Andar e correr; Golpe de espada em sequência de três; Disparo de arco e lançamento de magia com o cajado; Defesa com o escudo; Levar golpe, cair e levantar; Comemorar a vitória com os dois braços para cima; Girar na tela da mochila e olhar para a peça que acabou de vestir.

Destino: Unity 6 com URP, para Android e iPhone. FBX por corpo e por peça de equipamento, esqueleto compatível com o Humanoid da Unity e um material compartilhado por conjunto.

Limites: Metas do projeto: herói vestido com até 3.500 triângulos na luta e 9.000 na mochila; até 45 ossos na luta; no máximo 4 ossos por vértice, e 2 na versão distante; 20 personagens em tela (8 heróis e 12 inimigos); uma imagem de 1024 x 1024 por conjunto; 30 quadros por segundo no aparelho de entrada (33,3 ms) e 60 no bom (16,7 ms); todos os personagens em até 25 MB e o aplicativo em até 150 MB. Documentação: o Humanoid da Unity exige no mínimo 15 ossos; o manual antigo da Unity (5.5) sugeria de 300 a 1.500 polígonos por malha e menos de 30 ossos em celular, orientação que serve só de referência histórica. A ajuda do Google Play aparece com 200 MB ou 500 MB para o módulo base conforme a versão da página, e a meta de 150 MB cabe nas duas.

O que o cliente confere:

- As 243 combinações possíveis das cinco peças em três conjuntos são montadas em cada um dos quatro corpos, e nenhuma mostra pele atravessando a armadura na pose parada
- Com o braço levantado até a vertical, a ombreira não entra na cabeça nem no pescoço em nenhum dos quatro corpos
- Uma única animação de corrida toca nos quatro corpos sem pé escorregando mais de 2 cm nem mão entrando na coxa
- Com o capacete, uma parte do cabelo escolhido continua visível e nenhum fio atravessa o metal
- Reduzido a 80 pixels de altura e pintado de preto, cada herói é identificado corretamente por cinco pessoas que não conhecem o jogo
- Uma cena com 20 personagens animados mantém 30 quadros por segundo por dez minutos no aparelho de entrada combinado

Etapa: Etapa 1 de rascunhos/2026-12-29-outros-corpos-com-ossos.md, para a proporção cabeçuda e a perna curta, depois das fatias 11 (alturas) e 12 (estilos) de docs/modelar/planos/2026-12-26-corpo-por-nivel.md. O caricato da fatia 12, de 5,9 a 6,6 cabeças de altura, não atende o pedido; fatias 2 a 4 de rascunhos/2026-12-26-gerador-de-roupa.md, para as peças; capacete e ombreira esperam o plano G do motor de pessoas. Destino: Unity para Android e iPhone.

O que a prova mostra: Mostra se estilo é mesmo uma escolha de medidas e se a peça de roupa não depende do corpo em que nasceu. A mesma ficha de roupa veste dois corpos muito diferentes, com 0 cruzamento em repouso e os limites do plano de roupa em movimento. O andar e a corrida dos dois saem da mesma descrição, com o pé deslizando até 5 mm. Em contorno preto com 80 pontos de altura, o crítico separa os dois. Nenhuma condição no código cita herói, cartoon ou nome do pedido.

Entrega mínima: Dois heróis adultos, um baixo e largo com 3 cabeças de altura e uma alta e magra com 4, vestidos com a mesma camiseta e a mesma calça, parados, andando e correndo, em até 3.500 triângulos cada. Se o capacete existir, entra como segunda entrega. Ficam fora a criança, as 243 combinações, os golpes e a promessa de quadros por segundo sem o aparelho na mão.

## O robô que mede o ar depois do bombardeio

Cliente: Organização humanitária que treina equipes de socorro. Fala pela coordenadora de comunicação, com um engenheiro que revisa tudo.

> Precisamos de um vídeo de três minutos com um robô que entra numa cidade bombardeada e mede a radiação no ar antes de as pessoas voltarem. Ele tem que parecer uma máquina que existe, nada de rosto nem olhinhos, mas a gente quer que o público goste dele e torça por ele. Ele sobe nos escombros, para, levanta o medidor, espera e marca o lugar. Vai ficando sujo e amassado ao longo do caminho. Não pode ser assustador, porque vai passar em escola, mas também não pode enfeitar a guerra.

Personagens: Robô sobre duas esteiras, do tamanho de um carrinho de mão, com braço dobrável de quatro articulações, haste com medidor na ponta e caixa de bandeirinhas marcadoras; Socorrista com roupa de proteção folgada, máscara com visor e botas, que lê a tela de longe; Menina de cerca de 9 anos, vista só no fim, de casaco, voltando para a rua liberada.

Estilo: Realista e sóbrio, de documentário técnico. Metal pintado, borracha, cabos e parafusos aparentes. Luz nublada, poeira no ar, cor pouco saturada, com o laranja do robô como único tom forte.

Nível: Alto, com câmera a 30 cm do medidor e das esteiras

Movimentos: Andar com as esteiras girando na velocidade certa para a distância percorrida; Subir um monte de escombros, com o corpo inclinando e a esteira se apoiando em pedras irregulares; Escorregar meio metro, parar e tentar por outro lado; Desdobrar o braço e erguer a haste até 2 metros de altura; Ficar parado medindo, com o ponteiro ou número subindo e pequenas correções do braço; Fincar uma bandeirinha no chão e soltar; Hesitar e olhar para trás usando só a rotação do corpo e do medidor; Socorrista caminhar com roupa pesada e se agachar para limpar o medidor.

Destino: Unreal Engine 5, com câmera e cenas montadas na linha do tempo do programa. Saída em sequência de imagens e vídeo final 1920x1080, 25 quadros por segundo. O modelo do robô também em FBX e glTF para o manual da organização.

Limites: Robô: 250 a 400 mil triângulos, 45 a 70 ossos sem contar elos, cerca de 60 elos por esteira. Imagens de superfície 4K em até 4 conjuntos, com 4 estados de sujeira e dano. Socorrista: 80 a 120 mil triângulos e 70 a 100 ossos. Vídeo com 4.500 quadros a até 20 segundos cada, 25 horas numa máquina com placa de 16 GB. Versão glTF para o manual com até 60 mil triângulos e 15 MB.

O que o cliente confere:

- Marcando um elo da esteira que toca o chão, ele fica parado em relação ao solo com desvio menor que 1 cm até sair do contato, exceto no trecho em que o robô escorrega de propósito
- O braço dobra e estica por inteiro sem que uma peça atravesse outra, e cada junta gira em torno de um eixo ou pino que se vê no modelo
- Nenhum cabo estica: o comprimento varia menos de 2% entre o braço dobrado e o braço erguido
- Colocando as cenas em ordem, sujeira, arranhões e amassados só aumentam, sempre nos mesmos lugares
- O número de bandeirinhas na caixa diminui de uma em uma, conforme são fincadas
- O engenheiro confere que o medidor fica afastado do corpo do robô e parado durante a leitura
- Em exibição de teste, a maioria dos alunos diz gostar do robô, e nenhum elemento lembra olhos, boca ou sobrancelhas

Etapa: Etapa 3 (robô, com placas e folgas) de docs/modelar/planos/rascunhos/2026-12-29-outros-corpos-com-ossos.md; o acabamento usa rascunhos/2026-11-25-acabamento-hard-surface.md, se a pessoa o aprovar. Destino: Unreal, a partir do .glb.

O que a prova mostra: Mostra se o robô da etapa 3 virou um método ou só um robô humanoide. Mede-se: o braço abre e fecha sem peça atravessar outra; cada junta gira num eixo que aparece no modelo; o comprimento do cabo varia menos de 2%; a folga entre placas é igual nos dois níveis de detalhe. O crítico, sem saber do pedido, diz o que é o objeto e se vê olhos, boca ou sobrancelhas; a resposta certa é que não vê. O arquivo abre na Unreal com tamanho, eixos e juntas certos.

Entrega mínima: O robô com corpo, duas esteiras paradas, braço de quatro articulações, haste com medidor e um cabo, com um clipe: abrir o braço, erguer a haste, esperar e recolher. O cliente é avisado antes de que as esteiras não giram. Ficam fora os escombros, a poeira, o vídeo, as pessoas e qualquer afirmação sobre o valor da radiação.

## A fada que perdeu a cor das asas

Cliente: Produtora pequena de cinema, com roteiro de um filme de 70 minutos aprovado em edital. Fala pela diretora, que vem do teatro e nunca dirigiu animação.

> É um filme sobre uma fada do tamanho de um dedo que vai perdendo a cor das asas. Quero que pareça gente de verdade, com pele, sardas e olho molhado, mas sem ficar estranha, tem que ser um encanto. A câmera chega muito perto do rosto quando ela segura o choro. O vestido é de pétalas e o cabelo é comprido e solto, voando sempre, sem atrapalhar o rosto. As asas são transparentes e batem rápido, mas quero ver o desenho delas. Primeiro preciso de uma cena de um minuto e meio para mostrar aos investidores.

Personagens: Fada adulta jovem, com 7 cm de altura na história, rosto com sardas, cabelo solto até a cintura e quatro asas transparentes com nervuras; Avó da fada, idosa, com rugas profundas, cabelo branco preso e asas rasgadas e opacas; Besouro que serve de montaria, com casca que abre para mostrar as asas de voo.

Estilo: Proporção humana levemente alterada: olhos cerca de 15% maiores que o natural, pescoço e membros finos. Pele, tecido e folhas com aparência realista. Luz de fim de tarde atravessando as folhas, a pele fina das orelhas e as asas.

Nível: Cinema, com rosto ocupando a tela inteira em 4K

Movimentos: Segurar o choro por 12 segundos: queixo treme, olhos enchem, ela engole e desvia o olhar; Piscar e mover os olhos em pequenos saltos, com a pálpebra acompanhando; Bater as asas parada no ar, com o corpo balançando em resposta; Pousar numa folha, que cede com o peso e volta; Fechar as asas nas costas sem atravessar o cabelo nem o vestido; Tocar uma gota de água maior que a mão dela; Conversar de perto com a avó e abraçá-la; Montar no besouro e decolar.

Destino: Blender, com render por traçado de raios. Entrega do arquivo .blend com controles de corpo e rosto e da sequência de imagens EXR em 4K, 24 quadros por segundo.

Limites: Fada: até 150 mil polígonos na malha base, subdividida só no render; 120 a 180 ossos de corpo, asas e vestido, mais 60 a 100 formas de rosto. Imagens de pele em 8K para o rosto e 4K para o corpo. Cabelo com 60 a 100 mil fios no render e cerca de 1.500 fios guia. Cena de 90 segundos são 2.160 quadros; com no máximo 10 minutos por quadro, dá 360 horas de máquina, ou 60 horas em 6 máquinas. Memória de vídeo por quadro abaixo de 24 GB.

O que o cliente confere:

- Com o rosto ocupando a altura toda da imagem em 4K, nenhuma borda reta de polígono aparece no contorno da bochecha, da pálpebra ou da orelha
- Na cena do choro sem som, 8 de 10 pessoas que não leram o roteiro dizem que ela está triste e segurando o choro
- Em todos os 2.160 quadros, nenhuma mecha atravessa o rosto e nenhuma asa atravessa o vestido ou o cabelo
- As nervuras das asas são legíveis nos trechos em que ela plana, e nos trechos de batida rápida aparece borrão de movimento em vez de asas repetidas
- As asas passam da cor cheia ao transparente por um único controle, de 0 a 100%, sem trocar de modelo
- Ao lado da gota, da folha e do besouro, o tamanho dela confere com 7 cm em todos os planos
- Avó e fada têm semelhança de família reconhecível, e as rugas da avó dobram quando ela sorri

Etapa: Etapa 7 (asa com membrana) de docs/modelar/planos/rascunhos/2026-12-29-outros-corpos-com-ossos.md, com o corpo no nível médio da fatia 6 de 2026-12-26-corpo-por-nivel.md e o vestido da fatia 4 do gerador de roupa. É o último dos seis. Destino: Blender.

O que a prova mostra: Mostra se uma parte nova, a asa, entra num corpo pronto sem refazer o corpo. Mede-se: o corpo sem asa mantém o sha256; a asa abre, fecha e dobra sem atravessar as costas, o cabelo nem o vestido; as nervuras se leem na imagem parada; um só valor leva a cor da asa de cheia a transparente. Os olhos 15% maiores e o pescoço fino saem da ficha. Uma asa com outro número de nervuras sai mudando só o dado.

Entrega mínima: A fada adulta estilizada, vista de corpo inteiro e de meio corpo, com cabelo em mechas grossas, vestido simples, quatro asas e dois clipes: bater as asas parada no ar e fechá-las. A cena do Blender leva câmera e luz só para mostrar a peça. O cliente é avisado antes de que o rosto realista em tela cheia, a cena do choro, o cabelo em fios e a avó não fazem parte.
