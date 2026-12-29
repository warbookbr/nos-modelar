# O que se pergunta de um corpo com ossos antes de ele ser aceito

Este guia vale para todo corpo com ossos do gerador, do humano ao quadrúpede. Quem modela usa as tabelas para saber o que será cobrado. O crítico recebe só as perguntas da seção "As perguntas para o olho". O revisor procura o que as medidas deixam passar. Quem conduz confere que toda pergunta teve resposta. O jeito de fazer o corpo está em [modelar-corpo-com-ossos.md](modelar-corpo-com-ossos.md). Nas tabelas, `corpo guardar` quer dizer `npm run corpo -- guardar <ficha>`, e o mesmo vale para `movimento` e `pacote`. Toda pergunta está escrita de modo que "sim" é a resposta boa.

A situação "barra" quer dizer que um comando ou teste recusa o objeto novo, dentro do que a linha diz que ele mede. "Avisa" é a medida ou prova que só informa, só olha alguns personagens ou depende de alguém rodá-la à mão. "Protótipo" foi feito em ensaio e ainda não confere o que o gerador entrega. "Olho" é o que só alguém olhando ou lendo responde hoje. "Não existe" é o que ninguém responde ainda, e a linha diz o que falta. São 100 perguntas: 22 barram, 23 avisam, 9 estão em protótipo, 13 dependem do olho e 33 ainda não têm resposta.

## Parado

| Nº | Área | Pergunta | Quem | Com que comando ou imagem | Situação |
| --- | --- | --- | --- | --- | --- |
| P1 | visual | Cabeça, ombros, tórax, coxas, mãos, pés e braços têm a proporção de um adulto medido? | medida | `corpo medir` compara o corpo parado com a tabela por compleição de `alvos-de-proporcao.json`; só os limites lidos no original recusam, e `corpo guardar` não a roda | avisa |
| P2 | visual | De lado, a lombar entra e a nádega chega ao plano das costas? | medida | `corpo medir`, no perfil de lado da mesma tabela; só avisa | avisa |
| P3 | visual | O braço, o antebraço e a perna voltam a engrossar onde ficam os músculos? | medida | `corpo medir`, nas voltas de braço, antebraço, coxa e panturrilha; só avisa | avisa |
| P4 | visual | Magro, médio, forte e pesado têm a massa que o nome promete? | medida | `corpo medir --compleicao=<c>`, com o IMC pelo volume e as regiões contra o alvo dela; só avisa | avisa |
| P5 | visual | Olhos, nariz, boca, orelhas e queixo estão no lugar? | medida | `corpo guardar`; faixas em `medidas-do-rosto.js` | barra |
| P6 | visual | O rosto da pessoa viva parece vivo? | crítico | rosto de frente e em três quartos, sem legenda | olho |
| P7 | visual | O cabelo tem mechas e contorno próprio, visto de costas e de lado? | crítico | `corpo imagens`, cabeça com a nuca, e a folha em silhueta | olho |
| P8 | visual | O pé descalço lê como pé, com calcanhar, peito do pé e dedos? | crítico | pé de lado, de cima e em três quartos; hoje o gerador só faz a forma de sapato | protótipo |
| P9 | visual | O contorno do tronco, do pescoço à coxa, corre sem degrau nas emendas? | medida | mudança de inclinação ao longo do contorno; o pescoço ainda está fora | protótipo |
| P10 | visual | Com luz de lado, a pele está lisa onde deveria ser lisa? | medida | falta medir o ângulo entre faces vizinhas; até lá, crítico com cor neutra | não existe |
| P11 | visual | Todas as partes parecem do mesmo modelo? | crítico | `corpo imagens`, repouso em cor neutra na luz de estúdio | olho |
| P12 | visual | Dois personagens lado a lado parecem pessoas diferentes? | crítico | `npm run humanoide:lote -- pagina`; a medida de semelhança não foi feita | olho |
| P13 | visual | Cada detalhe que o nível gráfico promete aparece na malha? | crítico | falta escrever a lista de cada nível; depois, os dois níveis na mesma luz | não existe |
| P14 | visual | Toda mancha tem causa que se reconhece, e a ferida parece um rasgo com fundo? | crítico | corpo pintado de perto, de frente e de costas, e cada ferida com luz de lado | olho |
| P15 | visual | A cor passa pelas emendas da imagem sem salto à vista? | medida | `pintor.test.mjs`; só mede dois personagens | avisa |
| P16 | visual | O desenho cai na pele sem espelhar, sem esticar e com pontos suficientes no rosto? | medida | `medidas-da-imagem.js`; só roda no teste das quatro fichas salvas | avisa |
| P17 | mecânica | A malha é fechada, com as faces para fora, sem face atravessar outra? | medida | `corpo guardar`; na versão em partes, uma peça pode entrar na outra | barra |
| P18 | mecânica | Todo ponto da pele tem peso com a soma certa, em osso que existe e que está perto dele? | medida | `corpo guardar`; na versão de longe, um ponto da coxa com 40% na canela passa em parte dos corpos | barra |
| P19 | mecânica | Em volta de cada junta, o peso muda aos poucos entre pontos vizinhos? | medida | `corpo guardar` recusa a junta sem nenhum ponto de peso dividido; a diferença por aresta só foi feita no ombro | protótipo |
| P20 | mecânica | Cada braço e cada perna têm a mesma grossura dos dois lados, sem anel estrangulado? | medida | `corpo guardar`; anel leve e igual dos dois lados passa, na versão de longe também o do antebraço 35% mais fino, e tronco, mão e pé ficam fora | barra |
| P21 | mecânica | Cada ponto de um lado tem o par do outro, na posição e no peso? | medida | conta de pontos sem par; assimetria de propósito se declara | protótipo |
| P22 | mecânica | Nenhum ponto isolado salta para fora ou afunda? | medida | `corpo guardar` recusa o ponto que salta para fora dos vizinhos; a cabeça, a mão, o pé e o ponto afundado ficam fora | barra |
| P23 | mecânica | O pivô de cada junta fica dentro do membro, na altura em que a pele dobra? | medida | falta medir o pivô contra o centro do corte da malha | não existe |
| P24 | mecânica | De perto, os dedos existem, separados, com tamanho de dedo e punho sem quebra? | medida | `corpo guardar`; limites em `medidas-da-mao.js` | barra |
| P25 | mecânica | De frente, a axila não deixa ver o fundo? | medida | `ombro.test.mjs`; só mede o Zumbi B | avisa |
| P26 | física | O centro de massa cai dentro da área dos pés apoiados? | medida | falta somar a massa por osso; vale também no início e no fim do golpe | não existe |
| P27 | otimização | Sobram, no teto da plataforma, triângulos e ossos para roupa, cabelo e acessórios? | medida | falta a reserva escrita por plataforma | não existe |
| P28 | processo | A ficha salva, reaberta em outra máquina, dá a mesma malha, cor e imagem? | medida | `corpo conferir`, repetido no CI | barra |
| P29 | processo | O corpo mostrado ao crítico ou à pessoa sai inteiro de uma ficha salva? | revisor | `corpo imagens` escreve o nome e o sha256 da ficha em cada figura, menos no modo do crítico | avisa |
| P30 | processo | Um dado errado é recusado dizendo o campo a consertar? | medida | `corpo guardar`; opção nova pede um caso errado por campo no teste | barra |
| P31 | processo | Com um defeito de cada tipo plantado, as medidas acusam todos, e nenhum no corpo certo? | medida | `defeitos.test.mjs`, com os defeitos de `defeitos-plantados.json` num corpo salvo e no reprovado; o corpo novo não entra sozinho | avisa |
| P32 | processo | De um sorteio grande de personagens que ninguém ajustou, a parte combinada passa em tudo? | medida | falta o sorteio com taxa mínima; os de hoje são pequenos, do ombro e da mão | não existe |
| P33 | processo | O menor de idade tem tronco, quadril e pernas cobertos na malha pronta? | medida | falta contar as faces de pele; hoje se confere só o que a ficha declara | não existe |
| P34 | processo | Todo limite que recusa diz de onde veio, para quem vale e o que é suposição? | revisor | leitura dos arquivos da seção "Onde está cada limite" | olho |
| P35 | processo | Para este tipo de corpo, cada pergunta tem limite próprio ou um "não se aplica" escrito? | revisor | falta a tabela por tipo de corpo | não existe |

## Em movimento

| Nº | Área | Pergunta | Quem | Com que comando ou imagem | Situação |
| --- | --- | --- | --- | --- | --- |
| M1 | visual | De corpo inteiro, no pior instante de cada movimento, o corpo ainda parece um corpo? | crítico | `corpo imagens --critico`, de qualquer ficha ou corpo em ensaio, com os piores instantes da medida e uma vista sorteada | olho |
| M2 | visual | Sem rótulo, o andar da pessoa viva se separa do andar do zumbi? | crítico | `movimento tira`, de lado e de frente; ainda não há movimento de pessoa viva | olho |
| M3 | mecânica | Dobrada, cada junta guarda volume, seção e cintura, e a pele do pescoço não estica demais? | medida | `corpo guardar`, nas poses e em todos os movimentos do corpo | barra |
| M4 | mecânica | No meio de cada osso e na manga, a pele não dobra sobre si nem afina? | medida | `corpo guardar`, com exceções nomeadas na manga; tronco, pescoço, mão e pé ficam fora | barra |
| M5 | mecânica | No resto do corpo, a pele não estica demais? | medida | falta a mesma conta para axila, virilha e joelho | não existe |
| M6 | mecânica | Joelho, cotovelo, ombro, virilha, nádega e calcanhar dobram sem bico? | medida | ângulo da quina em cada junta; no repositório só há o do ombro, em poucos personagens, e falta a barriga contra a coxa | protótipo |
| M7 | mecânica | Nenhuma face vira do avesso nem some? | medida | `corpo medir` conta, sem limite | avisa |
| M8 | mecânica | Nenhuma parte do corpo entra em outra? | medida | `corpo medir` lista as partes e o instante; só `candidatos.test.mjs` barra, para a mão, em dois corpos | avisa |
| M9 | mecânica | Todas as juntas foram medidas em todos os movimentos que o personagem usa? | medida | `corpo guardar` e `medir`, em todos os movimentos do corpo da biblioteca, dizendo o que não mediu e por quê; as quedas saem à parte e não recusam | avisa |
| M10 | mecânica | Na passagem de um movimento a outro, a pele guarda os mesmos limites? | medida | mistura de dois clipes com o osso auxiliar à parte; ensaiado, sem teste | protótipo |
| M11 | mecânica | Em cada posição da mão e no caminho entre elas, os dedos dobram sem se atravessar? | medida | medida da mão com ossos de dedo, que o gerador ainda não tem | protótipo |
| M12 | mecânica | A roupa de malha própria ou a peça presa ao osso fica no lugar, sem a pele furar? | medida | falta medir o vão e a entrada entre camadas | não existe |
| M13 | mecânica | No corpo de peças rígidas, as peças vizinhas dobram sem abrir vão? | medida | falta medir; a versão em partes sai sem medida de movimento | não existe |
| M14 | física | O pé apoiado fica no lugar, sem escorregar, entrar no chão nem flutuar? | medida | `movimento medir`; mede os pontos do osso, em chão plano | barra |
| M15 | física | A sola da malha, calçada ou descalça, encosta no chão no apoio? | medida | falta medir os pontos da sola deformada | não existe |
| M16 | física | Todo pé encostado no chão tem o contato declarado naquele trecho? | medida | falta procurar o pé perto do chão sem contato | não existe |
| M17 | física | Mão, joelho, peito e cabeça ficam fora do chão? | medida | `movimento medir`, com o palito e sem limite; falta com a malha | avisa |
| M18 | física | O clipe que repete termina na pose em que começa? | medida | `movimento medir` | barra |
| M19 | física | Nenhum osso dá tranco, inclusive na emenda do ciclo? | medida | `movimento medir` mostra osso e instante, sem limite | avisa |
| M20 | física | Cada junta fica no limite escrito no esqueleto? | medida | `movimento medir`; conta interna, porque os limites não têm fonte e os do punho estão errados | barra |
| M21 | física | Cada junta fica no que uma pessoa medida consegue dobrar, com a clavícula acompanhando o braço? | medida | `movimento anatomia`; `aprovar` recusa a pessoa viva, e o zumbi só recebe aviso | barra |
| M22 | física | Entre duas velocidades vizinhas de andar, o pé apoiado não escorrega? | medida | `movimento medir`, nos pares de `procedural/movimentos/index.js` | barra |
| M23 | física | Entre andar, golpe, queda e parado, a passagem não faz o pé deslizar? | medida | falta misturar os clipes pelo tempo de troca do jogo | não existe |
| M24 | física | Os apoios seguem a ordem da marcha pedida, com o braço oposto à perna na pessoa viva? | crítico | `movimento tira`; no quadrúpede a ordem muda com a marcha | olho |
| M25 | física | No ar, o corpo sobe e cai no ritmo da gravidade? | medida | falta medir o centro de massa por instante | não existe |
| M26 | física | O golpe tem o preparo combinado antes do contato? | medida | `movimento.test.mjs` | barra |
| M27 | física | A volta do golpe parece natural, sem aceleração estranha? | pessoa | `movimento pagina`, em velocidade normal | olho |
| M28 | física | No instante do contato, a mão está no alcance e na altura declarados? | medida | falta declarar o alcance e medir | não existe |
| M29 | física | O movimento passa nas medidas com o esqueleto de outra altura? | medida | ensaio de adaptação do passo pela perna | protótipo |
| M30 | processo | Depois de um conserto, nenhuma medida do corpo inteiro piorou? | medida | `corpo medir <depois> --contra=<antes>`, na forma parada e, por junta e osso, em movimento; `--gravar` guarda o antes | avisa |

## Exportação

| Nº | Área | Pergunta | Quem | Com que comando ou imagem | Situação |
| --- | --- | --- | --- | --- | --- |
| E1 | processo | A pessoa viu esta versão exata, parada e em movimento, e aprovou? | pessoa | `corpo guardar` tira a aprovação do que mudou; `corpo exportar` não a consulta | avisa |
| E2 | processo | O movimento da biblioteca é o que a pessoa aprovou? | medida | `movimento conferir` | barra |
| E3 | processo | O pacote sem aprovação é recusado ou sai marcado como rascunho? | medida | falta; o pacote não lê a aprovação | não existe |
| E4 | processo | Qualquer personagem salvo vira pacote por comando, sem passo manual? | medida | falta; `corpo exportar` só aceita os corpos do catálogo | não existe |
| E5 | mecânica | Cada ponto da pele usa no máximo os ossos que a plataforma aceita? | medida | `corpo guardar` conta contra o pacote da web; exportador e `pacote montar` | barra |
| E6 | mecânica | A malha do arquivo final, com os números arredondados, passa nas mesmas medidas? | medida | falta ler o `.glb` do pacote e medir de novo | não existe |
| E7 | mecânica | A Unity põe cada osso onde a nossa conta põe? | jogo | ensaio feito à parte; a prova do pacote não compara posição de osso | protótipo |
| E8 | mecânica | Os nomes de osso, malha, material, clipe, nível e evento seguem iguais, ou a troca foi declarada? | medida | `pacote montar` e `pacote comparar`; sem a versão anterior na pasta, nada se compara | barra |
| E9 | processo | O número da versão subiu o bastante para a mudança? | medida | `pacote montar` recusa versão menor e avisa a subida pequena | avisa |
| E10 | processo | O arquivo final sai igual em outra máquina? | medida | falta; o `.glb` só se compara em duas gerações na mesma máquina | não existe |
| E11 | física | Os colisores cobrem o corpo e acompanham os ossos? | medida | falta gerar e medir; o pacote já os aceita | não existe |
| E12 | física | Em todos os movimentos, o corpo cabe no espaço e na porta do jogo? | medida | `pacote montar` mede cada clipe e avisa o que alargou; falta o tamanho aceito | avisa |
| E13 | otimização | Cada nível cabe nos tetos de triângulos, vértices, ossos, materiais, imagem e tamanho? | medida | `pacote montar`; só se descobre nessa hora, e os movimentos não entram no tamanho | barra |
| E14 | otimização | Os movimentos são gravados uma vez só para o mesmo esqueleto? | medida | `pacote montar` recusa clipes diferentes entre níveis e entre personagens da classe | barra |
| E15 | otimização | Os movimentos cabem num teto de tamanho? | medida | `pacote montar` mostra o tamanho; falta o teto | avisa |
| E16 | otimização | Existe um nível para multidão, com menos triângulos e ossos que o de longe? | medida | falta; a ficha só tem perto e longe | não existe |

## No jogo

| Nº | Área | Pergunta | Quem | Com que comando ou imagem | Situação |
| --- | --- | --- | --- | --- | --- |
| J1 | visual | De perto e de longe, dá para dizer se é vivo ou zumbi, para que lado está virado e o que faz? | crítico | `corpo imagens`, o tamanho da tela a 4, 15 e 25 m, e depois a tela do jogo | olho |
| J2 | visual | O corpo de perto e o de longe têm a mesma silhueta e as mesmas cores? | medida | falta sobrepor os dois contornos na distância da troca | não existe |
| J3 | visual | Em movimento, a troca de perto para longe passa despercebida? | crítico | `corpo imagens`, quadros seguidos; a troca de malha na distância ainda não entra | olho |
| J4 | visual | A pessoa viu o personagem no jogo, com a luz e a câmera de lá, e gostou? | pessoa | jogo aberto; a lista está em [PARA-VER.md](../banco-de-provas/corpo-por-nivel-2026-12-26/PARA-VER.md) | olho |
| J5 | mecânica | Nada faltou na instalação, nem arquivo nem imagem? | medida | o instalador do pacote recusa | barra |
| J6 | mecânica | O que foi montado é igual ao que geramos, e atualizar mantém o que o jogo pôs? | revisor | `prova-unity/rodar.mjs`, à mão, porque o CI não tem Unity | avisa |
| J7 | mecânica | A qualidade gráfica do jogo usa os ossos por ponto que a pele pede? | jogo | falta o instalador ler `skinWeights` e avisar | não existe |
| J8 | mecânica | O personagem segue desenhado quando só um braço está na tela? | medida | o instalador calcula a caixa em todos os clipes; a prova não se repete sozinha | avisa |
| J9 | física | O personagem anda no jogo à velocidade que o clipe declara? | jogo | falta comparar a velocidade no jogo com a do pacote | não existe |
| J10 | física | O pé se ajusta ao chão inclinado? | jogo | falta; é do jogo, a partir dos eventos de contato | não existe |
| J11 | física | Solto na física, o corpo para, sem atravessar o chão nem passar do limite das juntas? | jogo | falta gerar o boneco e escrever os limites | não existe |
| J12 | otimização | Os personagens em cena cabem no tempo por quadro reservado, com poucos desenhos por cópia? | jogo | `prova-unity/medir.mjs` contra o tempo de [5-revisao.md](../banco-de-provas/corpo-e-movimento-2026-12-26/5-revisao.md), item 6; falta o teto de desenhos | avisa |
| J13 | otimização | O custo se mantém com muitos personagens diferentes entre si? | medida | falta o lote de corpos distintos em `prova-unity/medir.mjs` | não existe |
| J14 | otimização | A imagem ocupa pouca memória, em formato comprimido? | medida | `prova-unity/medir.mjs` mostra formato e tamanho; falta o teto e a compressão | avisa |
| J15 | otimização | A troca de malha acontece na distância prevista com a qualidade do jogo? | jogo | falta o instalador ler `lodBias` e avisar | não existe |
| J16 | otimização | A troca seca ou gradual foi escolhida por escrito? | pessoa | falta comparar as duas no jogo; hoje é seca | não existe |
| J17 | otimização | Fora da tela, o personagem para de gastar sem perder evento de que o jogo precisa? | revisor | falta escolher o modo de animação e escrevê-lo na entrega | não existe |
| J18 | otimização | Criar um lote durante a partida cabe num quadro? | jogo | falta medir o primeiro instante das cópias | não existe |
| J19 | otimização | O pacote foi medido num aparelho real de cada plataforma prometida? | pessoa | falta; ela diz as plataformas, e a medida roda nelas | não existe |

## O que é geral e o que é só de humano

Só no humano e no que deriva dele, como o zumbi, valem P1, P2, P3, P4, P5, P6, P7, P8, P24, P33, M2, M11 e M21. No zumbi, a proporção e a anatomia só avisam, porque ele foge do normal de propósito. P6 e M2 pedem uma pessoa viva.

As outras valem para todo corpo com ossos, e o limite muda com o tipo. No quadrúpede mudam a ordem dos apoios em M24 e as juntas de M6. O robô e a ossada dependem de M12 e M13, e o que fala de pele dobrada recebe "não se aplica" escrito. Os limites de hoje foram medidos em corpo humano e não passam a outro tipo sem ensaio. Um tipo novo começa por P35: resultado sem recusa não vale quando a medida não olhou aquele corpo.

## As perguntas para o olho

Quem conduz copia só o grupo das imagens que mandou. Não conta o que é o personagem, o que mudou nem o que espera ver, e o crítico não é quem construiu.

```text
Responda olhando só as imagens. Diga a vista ou o quadro em cada resposta. O que não dá para ver recebe "não aparece nas vistas".

[Corpo parado, cor neutra, luz de estúdio, quatro vistas]
1. O que é isto, e que idade e estado de saúde você daria?
2. Em que lugares o contorno muda de direção de repente?
3. Que marcas há na superfície, onde ficam e o que cada uma parece ser?
4. Que parte, se houver alguma, parece ter vindo de outro modelo, e por quê?
[Cabeça de frente, de lado, de costas e em três quartos]
5. Como está este personagem, e o que no rosto diz isso? O que há sobre a cabeça?
[Mão, pé ou marca da pele, de perto]
6. O que é esta parte, e que divisões se contam nela?
[Dois personagens, ou dois níveis do mesmo, lado a lado]
7. Quantos personagens diferentes há, e que detalhes aparecem num e faltam no outro?
[Quadros seguidos de um movimento, de lado e de frente]
8. O que ele está fazendo, em que estado está e o que diz isso?
9. Em que quadro e lugar o corpo muda de forma, e como?
10. Em que quadros cada pé está no chão, e que braço vai à frente com cada perna?
[Tamanho da tela do jogo, em quadros seguidos]
11. O que é, para que lado está virado e o que faz? Responda as três coisas à parte.
12. Em que quadro a aparência dele muda, se muda, e o que muda?
13. Sempre, no fim: o que mais parece estranho e não foi perguntado?
```

## O que barra a entrega

Barra a entrega qualquer recusa de comando ou teste, qualquer defeito que o crítico ou o revisor veja sem ajuda no corpo inteiro ou na distância do jogo, e a falta do sim da pessoa para aquela versão, parada e em movimento. Aviso não barra sozinho, mas vai escrito na entrega com a razão de ter sido aceito. Pergunta em protótipo, sem medida ou não respondida vai na entrega como "não respondida", e nunca como aprovada.

Nenhuma medida aprova forma. Passar em todas só autoriza mostrar o corpo ao crítico e, depois dele, à pessoa, que é quem aprova. O defeito que só o olho achou vira medida ou pergunta nova aqui antes de o conserto ser dado por pronto.

## Onde está cada limite

Os números ficam só nestes arquivos. Dobra, volume, manga, pescoço, peso solto, grossura e ponto que salta estão em [limites.js](../../../procedural/familias/corpo/limites.js). Os alvos de proporção estão em [alvos-de-proporcao.json](../../../procedural/familias/corpo/alvos-de-proporcao.json). O rosto, a mão e a imagem têm cada um o seu: [medidas-do-rosto.js](../../../procedural/familias/corpo/medidas-do-rosto.js), [medidas-da-mao.js](../../../procedural/familias/corpo/medidas-da-mao.js) e [medidas-da-imagem.js](../../../procedural/familias/corpo/medidas-da-imagem.js). Apoio, chão, ciclo, velocidade e folga das juntas estão no [medidas.js do movimento](../../../modulos/movimento/src/medidas.js), e o limite de cada junta e as exceções aceitas em [esqueletos.js](../../../procedural/movimentos/esqueletos.js) e [excecoes.js](../../../procedural/movimentos/excecoes.js). Os tetos por plataforma e as distâncias de troca estão no [perfis.js do pacote](../../../modulos/pacote-gltf/src/perfis.js). As provas da Unity são [rodar.mjs](../../../modulos/pacote-gltf/prova-unity/rodar.mjs) e [medir.mjs](../../../modulos/pacote-gltf/prova-unity/medir.mjs).
