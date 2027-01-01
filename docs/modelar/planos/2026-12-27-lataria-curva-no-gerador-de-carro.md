# O gerador de carro faz lataria de chapa curva

**Estado:** ativo

**Núcleo:** não

**Território:** `procedural/familias/carro-lowpoly/`, `.claude/skills/modelar-carro-low-poly/`, `docs/modelar/banco-de-provas/lataria-curva-2026-12-27/`

**Responsável:** a IA da sessão conduz; a pessoa escolhe a versão por imagem e aprova a forma. Ela pediu: "a ideia é subir ainda mais o nivel de realismo da lataria/ formato" (por: brigsd, 2026-12-27), e aprovou a abertura: "sim, pode abrir o plano e começar pelos desenhos do sedã" (por: brigsd, 2026-12-27).

**Repositório e base:** este repositório, no commit `60b81c64f`, de 2026-12-27.

## Problema observado

A família `carro-lowpoly`, na versão 0.17.0, faz a lataria pela interseção das vistas de lado, de cima e de frente. A operação só dá faces planas, e as quinas arredondadas são faixas de faces planas. O nível detalhado acrescentou peças, e a chapa continuou reta: a lateral é uma parede, o capô e o teto são planos e o arco é um recorte sem volume. Os carros de chapa curva do acervo, o `furgao-realista` e o `carro-quadrado`, foram feitos um a um, com gaiola e subdivisão desenhadas à mão, em dezenas de rodadas, e deles não sai outro carro mudando medidas.

## Resultado

O gerador faz o carro com lataria de chapa curva a partir do mesmo pedido de hoje, com perfil e medidas, no grau de realismo que a pessoa escolher.

## Filtro Agent-First

**USAR DIRETO** as operações do núcleo que fazem e cortam chapa curva: a rede de curvas, a subdivisão, a abertura por contorno e os painéis por vãos. **REFATORAR** a família para que o perfil dê as curvas da chapa como hoje dá as vistas. **ADAPTAR** a cabine dos conversíveis ao carro fechado e a articulação do projeto às portas. **ADIAR** a pintura com verniz e o capô e a tampa que abrem.

## Incluído

- as laterais abauladas, com a linha de cintura e a estufa que se fecha para cima;
- capô, teto, tampa e vidros com curvatura;
- para-lamas com volume em volta das rodas;
- frente e traseira arredondadas, com faróis, lanternas, grade e para-choques que seguem a chapa;
- as linhas de porta, capô e tampa na chapa curva;
- as três construções do mesmo carro, como opção do gerador: `inteiro`, com as portas riscadas na chapa; `portas`, com a carroceria oca e cada porta uma peça que abre com o vidro e o retrovisor dela; `interior`, que soma bancos, painel, volante e forros, com os vidros das janelas transparentes;
- a conferência da superfície, com defeito plantado: ondulação, dobra que ninguém pediu, encontro aberto e peça fora da chapa.

## Excluído

- mudança de forma nos carros já aprovados, simples, detalhados, `brinquedo` e `minimo`;
- carro que copie modelo ou marca real;
- capô e tampa do porta-malas que abrem, e material novo fora dos faróis, das lanternas e dos vidros;
- operação nova no núcleo: se a fatia 1 mostrar que falta uma, a fatia para e a pessoa decide.

## Gate de saída

1. a pessoa escolhe a versão entre os desenhos e fixa o teto de triângulos, aceita 4 carros e depois os perfis que ela quiser;
2. os 76 carros de hoje saem com o mesmo hash;
3. os carros de chapa curva saem fechados, com as medidas pedidas a 1 mm, 0 peça solta no ar, 0 recusa, 0 achado da conferência da superfície e dentro do teto;
4. nos tamanhos vizinhos, a até 7% das medidas, no máximo 5 de 190 com achado;
5. um agente novo, só com a skill, faz um carro de chapa curva nas medidas pedidas, com nota 8 ou mais do crítico;
6. `familias:check` verde, com a decisão Agent-First registrada.

## Fatias

1. O desenho: o mesmo sedã em três versões de lataria, a suavizada, a intermediária e a realista, ao lado do detalhado de hoje, com os triângulos, o tempo de geração e o que cada uma pede do gerador; a pessoa escolhe a versão e o teto.

   Feita em 2026-12-28, com as medidas em [`TENTATIVAS.md`](../banco-de-provas/lataria-curva-2026-12-27/TENTATIVAS.md). A pessoa escolheu a versão realista, já com o teto firme, as linhas de porta limpas e a lente transparente com cores novas só nos faróis e lanternas: "sim, aprovo e pode construir os quatro, só antes disso precisa ajustar os retrovisores dentro da moldura da janela ou aonde ele pertence" (por: brigsd, 2026-12-28). Os faróis A, B e C ficam os três: "as 3 variações pode ser, já que o motor pode gerar né" (por: brigsd, 2026-12-28). O teto de triângulos ela fixa ao ver os quatro carros; o sedã do desenho tem 284.352. Os conversíveis ainda quebram e as picapes saem com a caçamba tampada.
2. O retrovisor no lugar certo e o sedã no gerador nas três construções, uma de cada vez e nesta ordem: `inteiro`, `portas` e `interior`, com os três faróis como opção e a conferência da superfície. A pessoa pediu as portas: "e não tem como fazer as portas peças a parte? Para poderem abrir, com o vidro nelas em si como abertura bonitinho?", e aprovou: "sim, aprovo e pode começar pelo sedã. Assim da pra ensinar o gerador/ motor a fazer carro fechado da maneira como esta agora, sem as portas separadas, depois com elas separadas, depois com interior. Assim o gerador passa a cobrir as variações" (por: brigsd, 2026-12-28). A porta abre sem atravessar a carroceria em todo o curso, e o aceite vê o sedã de portas fechadas e abertas. O hatch, o SUV e a picape vêm depois do aceite do sedã, nas mesmas três construções.

   Em 2026-12-28 o `inteiro` saiu no gerador, na versão 0.18.0, com os três faróis e só no sedã, à espera da palavra da pessoa. O retrovisor no triângulo preto da janela foi aceito e as portas, liberadas: "ficou bom o retrovisor, pode seguir com as portas" (por: brigsd, 2026-12-28). O carro tem de 124 a 139 mil triângulos, leva perto de 15 s, passa na conferência da superfície, e os 76 carros de antes saem com o mesmo hash. As medidas e a imagem ao lado do desenho estão em [`TENTATIVAS.md`](../banco-de-provas/lataria-curva-2026-12-27/TENTATIVAS.md). 

   No mesmo dia saiu a construção `portas`, na versão 0.19.0, nos cinco perfis de sedã e com os três faróis, e a pessoa aceitou a forma por `sedan-com-portas.png`, avisada de dois acertos em curso, a borda da porta na cor da lataria e o degrau da coluna preta: "sim, aceito as portas e pode seguir com o interior" (por: brigsd, 2026-12-28). Cada porta é uma peça fechada, com o vidro, a maçaneta e o retrovisor dela, e abre até 68 graus em duas dobradiças sem atravessar a carroceria nem a vizinha. O carro tem de 151 a 180 mil triângulos, e o `inteiro` e os 76 carros de antes saem com o mesmo hash.

   Ainda em 2026-12-28 saiu a construção `interior`, na versão 0.20.0, nos mesmos perfis e faróis, mostrada à pessoa em `sedan-com-interior.png`. O carro tem de 193 a 228 mil triângulos, dentro da meta de 250 mil, e as medidas de quem senta e dirige estão em [`TENTATIVAS.md`](../banco-de-provas/lataria-curva-2026-12-27/TENTATIVAS.md). As portas ganharam a borda da cor da lataria e a borracha recuada, e por isso a imagem delas foi refeita. Em 2026-12-29 a pessoa aceitou o interior e o teto de 250 mil triângulos por carro, liberou o hatch, o SUV e a picape nas três construções e apontou um defeito nas portas: "sim, aceito o interior e o limite, pode seguir com os três mas tem algo de errado com as portas, mesmo abertas parece ter algo ainda no lugar delas fechadas" (por: brigsd, 2026-12-29). A causa medida é a coluna do para-brisa vazada por dentro: a aba do batente fica solta no vão, como um arco com o desenho da moldura da porta. O acerto vem antes dos três carros.

   Em 2026-12-29, na versão 0.21.0, o interior ganhou costuras retas no banco de trás, a divisa de cor reta na borda das portas e o acabamento da borracha por cima da janela, e a conferência passou a reprovar os três e a porta com menos de 0,9 mm de folga. Os testes do carro realista foram repartidos por perfil. A imagem tem uma vista a mais, a do banco de trás, e a forma continua à espera da palavra da pessoa.

   Ainda em 2026-12-29, na versão 0.22.0, o vão das portas foi corrigido: a coluna do para-brisa é maciça, e a parede e a aba têm a cor da lataria até uma borracha só. O defeito tinha duas causas, o recorte do para-brisa, que cruzava a coluna, e a fundura do batente, contada da chapa errada. Uma conferência nova mede o vão em volta inteira e acusa a versão anterior, e o antes e o depois estão em `vao-das-portas.png`. Perguntada se aceitava as portas como ficaram na imagem, a pessoa respondeu: "Esta melhor sim" (por: brigsd, 2026-12-29). Ela notou o vão entre a porta traseira aberta e a coluna do meio, que vai de cerca de 1 cm nas dobradiças a 18 cm no alto da janela, porque a lateral se inclina para dentro e o eixo fica embaixo, e o aprovou: "Entendi, deixamos como está, aprovado!" (por: brigsd, 2026-12-29).

   Ainda em 2026-12-29, na versão 0.23.0, o hatch saiu nas três construções e com os três faróis, em `hatch-realista.png`, e a pessoa aceitou a forma e liberou o SUV: "sim, aceito o hatch e pode começar o SUV" (por: brigsd, 2026-12-29). As medidas, os defeitos que ele mostrou e a corrida dos tamanhos vizinhos estão em [`TENTATIVAS.md`](../banco-de-provas/lataria-curva-2026-12-27/TENTATIVAS.md). A picape vem depois do SUV, e perua, van e conversível continuam recusados.

   Ainda em 2026-12-29, na versão 0.24.0, o SUV saiu nos três tamanhos, o curto com duas portas, nas três construções e com os três faróis, em `suv-realista.png` e `suv-tres-tamanhos.png`. As medidas e a corrida dos tamanhos vizinhos estão em [`TENTATIVAS.md`](../banco-de-provas/lataria-curva-2026-12-27/TENTATIVAS.md).

   Em 2026-12-30 a pessoa olhou o SUV de lado e apontou a quina de trás, em volta da lanterna: "tem uns pequenos defeitos de "amassado" na parte de tras" (por: brigsd, 2026-12-30). A causa medida é a chapa de trás feita de duas faces quase iguais, a da cabine e a do corpo, misturadas uma na outra: a sombra voltava até 11,7 graus na quina. Na versão 0.25.0 os três SUVs têm uma face de trás só, do para-choque ao teto, e a conferência passou a medir a ondulação da chapa pronta na tampa e na quina, com limite de 2,5 graus, e a dobra do lado do vidro de trás, com limite de 2. Ela reprova os três SUVs da versão anterior e aprova os novos, que voltam no máximo 1,7 grau. O antes e o depois estão em `suv-traseira-lisa.png`, e a pessoa aceitou a forma: "sim, aceito os três SUVs com a traseira nova" (por: brigsd, 2026-12-30).

   Medidas depois no código final, 40 variações de tamanho em volta de cada sedã, e 15 do de base, deram achado em 131 de 175, com lataria virada, porta furada e porta que raspa; o SUV longo deu 37 de 190, sem lataria virada. Os tamanhos aceitos passam. Os sedãs são corrigidos antes da picape, que usa a mesma base e é a próxima, sem mudar as formas aceitas.

   Ainda em 2026-12-30, na versão 0.26.0, os sedãs foram corrigidos: das mesmas 175 variações uma tem achado, a divisa de duas cores na borda de uma porta, que passa pouco do limite de 1 mm. As 81 assinaturas dos carros aceitos continuam iguais. A picape começa sobre essa versão, e o SUV é medido de novo nela.
   Ainda em 2026-12-30, na versão 0.27.0, a picape saiu nos três tamanhos de cabine, nas três construções e com os três faróis, em `picape-realista.png` e `picape-tres-tamanhos.png`. As cabines simples e estendida têm duas portas e só os bancos da frente, e a dupla tem quatro portas e banco de trás. A caçamba é aberta e tem conferência própria. Os 27 carros passam sem achado, e das 40 variações de tamanho de cada cabine nenhuma tem achado. As 81 assinaturas e os 76 carros de antes continuam iguais. As medidas estão em [`TENTATIVAS.md`](../banco-de-provas/lataria-curva-2026-12-27/TENTATIVAS.md), e a forma espera a palavra da pessoa.

   A pessoa aceitou a forma das três picapes e pediu mais espaço na dupla: "sim, aceito as três picapes, mas a de cabine dupla da pra estender um pouco mais então para caber as pernas" (por: brigsd, 2026-12-30). Ela viu a dupla de hoje ao lado da mesma com 120 mm a mais de cabine, no mesmo comprimento de carro, e escolheu a alongada, também nos estilos simples: "sim, pode trocar a cabine dupla em todos os estilos" (por: brigsd, 2026-12-30). O espaço dos joelhos passa de 511 para 561 mm, e a caçamba, de 1.351 para 1.231 mm.

   Na mesma conversa ela pediu os para-choques como peças: "ai da pra ensinar a fazer parachoque também separado (só tem que cuidar a parte dos combros do arco, já que ocupa parte do parachoque)" (por: brigsd, 2026-12-30). Eles vêm depois da troca da dupla. A divisa corta o ombro do arco, e o volume dele continua igual dos dois lados; o desenho da divisa vai a ela antes da construção.

   A pessoa viu a dupla alongada nos quatro estilos simples e o para-choque pintado no sedã, separado pela linha que o carro já tem embaixo dos faróis e das lanternas, com a parte de baixo do ombro do arco junto dele: "sim, aceito a dupla e pode construir os para-choques separados" (por: brigsd, 2026-12-30). Por dentro, na borda, a caçamba da dupla passa de 1.152 para 1.032 mm; os números de cima vão até a face de fora da tampa. Os para-choques separados são para todos os carros de lataria curva e vêm depois do acerto dos SUVs. O estilo brinquedo tem medidas de cabine próprias, encolhidas, e a dupla dele não mudou.

   Em 2026-12-31, na versão 0.28.0, os três SUVs passaram nas variações de tamanho com interior: 190 do `suv-longo`, 60 do `suv` e 60 do `suv-curto`, sem achado. `medir` e `vizinhos` cobram também o teto de triângulos e os contatos declarados. As 108 assinaturas e os 76 carros antigos não mudaram.

   Ainda em 2026-12-31, na versão 0.29.0, os para-choques saíram como peças nas construções `portas` e `interior`, em todos os perfis e faróis, mostrados em [`para-choques-separados.png`](../banco-de-provas/lataria-curva-2026-12-27/para-choques-separados.png). As medidas estão em [`TENTATIVAS.md`](../banco-de-provas/lataria-curva-2026-12-27/TENTATIVAS.md), e a forma espera a palavra da pessoa.

   A pessoa viu os para-choques em `para-choques-separados.png`, em quatro carros, avisada de que o carro fechado continua uma peça só e de que a linha da frente do compacto desceu 12 mm: "sim, aceito os para-choques, confirmo o sedã e pode enviar" (por: brigsd, 2026-12-31). A mesma frase confirma a receita do sedã de base, cuja forma não mudou, e autoriza o envio.
3. Os outros perfis, com o aceite e a assinatura.
4. A skill, a prova com o agente novo e o fechamento.

## Riscos e parada

A chapa curva mostra no reflexo todo erro que a face plana esconde, e os carros feitos à mão levaram dezenas de rodadas; por isso o desenho mede a superfície antes de a pessoa escolher. Se as curvas de uma versão não saírem das medidas do perfil, e pedirem ajuste à mão em cada carro, essa versão não serve ao gerador, e isso se diz a ela junto com a imagem. Se um carro levar mais de 60 s para sair, a fatia 2 começa pelo tempo.

## Fechamento

Preencher somente ao concluir ou cancelar.
