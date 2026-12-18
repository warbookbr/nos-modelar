# Modelagem de carro de passeio: o que já serve, onde a carroceria travou antes e por onde começar

**Estado:** congelado

Congelado em 2026-11-26.

Congelado pela pessoa em 2026-11-26 ("Modelagem do carro congela, e se necessário tambem congela a superfície de produção"), para dar as vagas de plano ativo às recomendações da análise do projeto (processo e CI, laço de modelagem, ferramentas e documentação). Por que: a rota mudou para melhorar o processo e as ferramentas antes de seguir com o carro; nada no plano foi refutado, e a última fatia feita (o ajuste esparso, 2026-11-22) deixou a fatia 4 livre para seguir. Condição de descongelamento: a pessoa pedir o carro de volta, ou fechar o plano do laço de modelagem, que reduz o tempo de cada rodada. O que foi levado: nada; as recomendações da análise valem para o carro quando ele voltar. O que fica parado: a fatia 4 (a chapa estendida ao carro inteiro), as rodadas do quarto traseiro, `tools/modelar/ondulacao-da-superficie.mjs` e o território inteiro, que volta com o plano.

**Território:** `procedural/pecas/carro-fastback/`, `docs/modelar/banco-de-provas/carro-fastback-2026-11-14/`, `tools/modelar/ondulacao-da-superficie.mjs`, `procedural/criterios/veiculo.json`, `procedural/familias/roda-pneu/`

Ativo só para as fatias 1 e 2; as seguintes dependem do ponto de decisão da fatia 3. A pessoa decidiu em 2026-11-14 que `procedural/familias/roda-pneu/` entra neste território, porque o plano do furgão realista foi encerrado na main.

**Responsável:** a IA da sessão conduz e mede, e a pessoa julga a forma por imagem, como crítica de cada rodada. Ativado pela pessoa em 2026-11-14, como quinto na ordem de prioridade.

**Repositório e base:** `warbookbr/nos-modelar`, main de 2026-11-14.

## Problema observado

A pessoa quer modelar um carro de passeio inteiro e saber se o caminho é núcleo, ferramenta geral ou família. As quatro imagens de referência (lateral, frontal, traseira e superior) foram geradas por IA, valem como caráter da forma e ficam fora do repositório; o estudo foi feito pela descrição e conferido contra as imagens quando elas chegaram a `tmp/carro/`, em 2026-11-14, com as correções no parágrafo seguinte. O objeto é um cupê fastback de duas portas: capô longo com duas tomadas de ar rebaixadas e vincos, grade grande e escura, faróis afilados, para-choque com entradas e faróis de neblina, para-brisa inclinado, coluna traseira longa que cai até uma tampa curta com spoiler, para-lama traseiro largo e saliente, lanternas em painel escuro, difusor com duas saídas de escape, retrovisores, maçanetas e rodas de dez raios em pares com disco e pinça à vista.

A forma das imagens lembra um modelo comercial conhecido. Por decisão da pessoa em 2026-11-14, o carro segue as imagens também nos traços: a lanterna, a grade e as tomadas do capô saem como na referência. O contrato continua valendo inteiro: nenhum nome de modelo ou de fabricante, logotipo ou emblema entra em arquivo nenhum, as imagens ficam fora do repositório, e por serem geradas por IA valem como caráter e nunca como medida.

As imagens corrigem a descrição em oito pontos. A grade é um hexágono largo, mais larga à meia altura, com um miolo retangular de lâminas finas, e não um trapézio. As duas tomadas do capô ficam no terço da frente, e entre elas o capô tem um ressalto central largo, limitado por dois vincos que correm do para-brisa à ponta. A lateral tem um rebaixo côncavo em cunha, que nasce atrás do arco dianteiro, atravessa a porta e morre antes do arco traseiro, sob um vinco de ombro que sobe sobre a roda de trás; é uma segunda feição de dupla curvatura, côncava, além do para-lama saliente. O spoiler é um lábio baixo sobre a borda da tampa, de um lado ao outro. As três barras de cada lanterna ficam nas pontas de um painel escuro que atravessa a traseira inteira. O difusor é uma moldura escura com um miolo na cor da lataria e uma saída redonda de cada lado. Há saia lateral e lábio dianteiro em plástico escuro, e o vidro lateral traseiro é um triângulo pequeno atrás da porta. Vista de cima, a saliência do para-lama traseiro é moderada, da ordem de 40 mm sobre a linha da porta, medida que a imagem de IA não fixa e que a prancha declara.

### O que já existe

Para a lataria: `subdivisao` com vincos nomeados, `raio` de aresta e `espessura`; `gaiolaPorEstacoes` com `simetria`, `vaos`, `aneis`, `curvas` e `interpolar`; `gaiolaPorRede`, cuja gaiola segue curvas de feição; `gaiolaPorLacos` para para-choque e retrovisor; `paineisPorVaos` com `curvaDaGaiola`, que corta a chapa em capô, portas, para-lamas e tampa com vão constante; `aberturaPorContorno` com `sentido` e vista por vetor, para farol, grade e lanterna; `friso` e `gaiolaVarrida` para moldura, saia e lábio; `aparar` para o que fica por dentro da chapa. Para medir: `npm run ondulacao`, `raio:aresta`, `vao:partes`, `malha:lascas`, `vistas:superficie` com luz rasante e curvatura no Blender, `silhueta:desvio`, `conferir:vistas` e o `conferir-refino` entre rodadas. Para o alvo: as skills `desenhar-prancha`, `contorno-da-imagem` e `prancha-dos-contornos`, e os critérios de `procedural/criterios/veiculo.json`, com onze regras, sete delas ligadas a conferência da prancha. Para as rodas: a família `roda-pneu` 2.2.0, com nove perfis, posta por `instanciaDeFamilia`. Os guias são `docs/modelar/guias/modelar-carroceria.md`, `modelar-veiculo-em-chassi-e-lataria.md` e `modelar-veiculos.md`.

Dois veículos de aparência real já foram feitos. O furgão realista (`procedural/pecas/furgao-realista/`, plano ativo) tem 127 partes numa receita: lataria numa chapa só com os vãos de vidro, frestas de porta, saia, para-choques e molduras por varredura, rodas da família, vidros com borracha, interior em volumes simples, faróis com lente, conchas e lâmpadas, lanterna de quatro faixas, retrovisores, maçanetas e antena. O sedã em alta definição (`procedural/pecas/sedan-chassi-e-lataria/`, etapas fixas em 2026-11-13) tem 98 partes numa montagem v5 de cinco etapas: lataria de baixo e cabine em gaiolas com simetria, painéis cortados com vão de 4,00 a 4,07 mm iguais nos dois lados, raio dentro de 20% em 25 de 29 arestas e 9 falhas de ondulação, quase todas abaixo de 1,1 mm.

Em andamento fora da main: a roda esportiva de dez raios em pares, com pneu e freio previstos, no branch `claude/roda-esportiva`, e o disco de freio ventilado aprovado no branch `claude/pecas-automotivas`.

### Onde as tentativas de carroceria travaram, com a medida

O registro de decisão de 2026-11-13 guarda nove hipóteses reprovadas em agosto: seção digitada à mão, `loft` ou envelope longitudinal como pele (dá cápsula), mais polígonos, suavização depois, blocagem multivista, interseção de silhuetas (IoU frontal de 0,7645) e três vistas como determinação da seção (82% das estações escondidas). A decisão de 2026-08-19 fixou a pele por subdivisão com vincos.

A carroceria por subdivisão (outubro) chegou a 1,4 mm de distância mediana em sete testes cegos e parou no F1 dos vincos, que não passou de 0,36, porque a grade de estações não segue as feições. A gaiola que segue as feições chegou a 1,9 e 2,3 mm sem rugas, com os detalhes de borda na escala errada. A rede de curvas teve a primeira nota 7 do trecho inteiro e 5 na região da janela, e a pessoa fixou o nível oficial: lataria lisa, com os detalhes de borda como peças à parte, que ficam em torno de 5 e não sobem com mais rodadas.

O furgão está aberto desde 2026-10-30, passou da rodada 19 e parou três vezes para a ferramenta aprender: a abertura de contorno livre, o corte de um corpo fechado por um lado só e o corte na diagonal da quina. A forma do farol ficava presa às linhas da gaiola até a `aberturaPorContorno` existir. A receita dele leva 135 s para executar.

O sedã em alta definição fechou a lataria e travou no carro montado. O ciclo 5 levou cerca de 4 horas e 10 minutos, mais da metade em espera de montagem e medida: a etapa da carroceria executa em 242 s, o `descrever` dela leva 275 s, cada `vao:partes` do carro 12 a 16 minutos e o relato de contatos 17 minutos. Ficaram sem solução a face de área nula que faz o modo estrito recusar com 42 itens, o chassi que não se apara pela pele de dentro de uma chapa subdividida, a aba de borda do painel (o `paineisPorVaos` passa na fixture e não fecha a união no sedã), o rebaixo de fundo fechado para maçaneta, placa e lanterna, a porta com quadro e o espelho de gaiola por laços, feito por um `espelho.mjs` da peça.

A roda esportiva recebeu notas 5, 5 e 4 em três rodadas julgadas de quatro, com a emenda dos raios no aro serrilhada e as faces finas subindo de 194 para 288 numa delas.

### A prova barata desta pesquisa

A dúvida real era se a régua de ondulação aceita o para-lama traseiro saliente, que o sedã e o furgão não têm. Uma receita de dois passos em `tmp/carro-prova/`, fora do repositório, fez meia lataria de 4.600 mm numa chapa só, com 15.064 faces, em 2 s no `npm run descrever` e 5 s no `npm run ondulacao`. Com a saliência de 60 mm em 520 mm de meia extensão e estações a cada 200 mm, a régua acusa o para-lama desenhado como calombo de 3,57 mm no ponto exato do pico (x 923, z 850) e o dianteiro como 2,03 mm; com a saliência em zero as duas falhas somem. Com estações a cada 100 mm o mesmo calombo cai para 1,78 mm, e com a saliência espalhada em 900 mm cai para 1,43 mm. O limiar da régua é 0,3 mm, e ela não tem como receber uma saliência declarada, ao contrário das dobras, que têm `PLANO.dobrasAceitas`. Num carro de para-lama saliente, a régua fica vermelha na forma pedida, e o caminho mais curto para o modelador silenciá-la é achatar o para-lama.

A mesma prova repetiu, sem necessidade, o que o registro já media: a chapa única gerada por uma seção ao longo do comprimento sai como cápsula, com a cabine fundida ao corpo. A consulta ao registro antes do experimento, que é a regra V-31, teria poupado essa parte.

### Achados de processo

O processo não pegaria sozinho a régua vermelha na forma pedida: a ondulação reprova e nada distingue o defeito da saliência desenhada. A correção é a declaração de saliência na régua, na fatia 2.

`docs/modelar/pesquisas/FERRAMENTAS-POR-OBJETO.md` lista para o carro de passeio a superfície suave por seções, que a decisão de 2026-08-19 recusa como pele. O `ferramentas:check` não cruza a pesquisa com os registros de decisão, e é o mesmo tipo de falta que o estudo do robô achou na coluna do que já existe. As duas linhas vão ao backlog juntas.

Nenhuma regra ou pergunta do alinhamento trata da referência cuja forma lembra um modelo comercial sem trazer marca escrita. A regra do contrato cobre a imagem com logotipo e o nome em arquivo, e a forma parecida passa. A pessoa viu a questão e decidiu seguir a referência, de modo que nenhuma pergunta nova entra nos critérios por este plano.

## Resultado

O carro fastback das imagens de referência inteiro montado na bancada como montagem v5 em etapas aprovadas pela pessoa por imagem, começando pelo quarto traseiro, que é a região que nenhum veículo do acervo provou.

## Veredito: onde investir

A recomendação é modelar o carro como objeto da família `veiculo` com o método do sedã em alta definição, corrigir duas ferramentas gerais de medida no caminho e extrair famílias de componente só onde a segunda ocorrência já existe.

Investir no núcleo de formas não se sustenta: toda parte do carro tem operação, e as pendências de núcleo que tocam o carro já têm dono. O rebaixo de fundo fechado é do plano do rebaixo por contorno, em rascunho. A aba de borda do painel e a face de área nula ficaram com o fechamento da fatia 4c do plano do núcleo para qualquer mecanismo. `procedural/nucleo/operacoes/` é território do plano ativo do núcleo para quem escreve receita. Este plano registra onde o carro esbarra nelas e segue com o contorno já usado no sedã (forro por trás do vão, peça à parte no lugar do rebaixo).

A ferramenta geral é onde a medida mandou investir, em dois pontos. O primeiro é a saliência declarada na régua de ondulação, sem a qual a lataria deste carro não fecha rodada limpa. O segundo é o tempo de medida do carro inteiro: com 12 a 17 minutos por medida, a rodada do objeto montado custa mais em espera do que em escrita, e o plano mede por etapa e por região (`--recorte`, `--ate-passo`, cache de medida) antes de pedir qualquer mudança. Os dois servem a qualquer casca de forma livre, inclusive às do robô.

A família de objeto já existe (`veiculo`, com critérios em dados), e o carro entra nela sem pasta de domínio nova. Famílias de componente entram pela regra da segunda ocorrência, tratada adiante.

O custo, pela história medida: o sedã em alta definição levou perto de 11 horas de trabalho em cinco ciclos, mais a conversão em receitas e quatro rodadas de crítico, numa forma facetada de origem. Este carro tem dupla curvatura no para-lama e na queda do teto, e a previsão é de duas a três vezes isso, com a maior parte na lataria. O risco principal é a lataria não chegar a 7 no quarto traseiro, e por isso ele vem primeiro.

## Decomposição em partes e superfícies

| Parte | Com que se faz hoje | Qualidade medida | Lacuna |
|---|---|---|---|
| Lataria contínua (capô, para-lamas, portas, teto, coluna, tampa) | gaiolas com `simetria` por andar (corpo de baixo e cabine), ou `gaiolaPorRede` pelas curvas de caráter; `subdivisao` com vinco de `raio` | sedã: 9 falhas de ondulação, raio em 25 de 29 arestas; furgão: nota 8 na chapa | a união sem degrau da coluna traseira com o para-lama, que o sedã resolve com quina no ombro; a saliência declarada na ondulação |
| Para-lama traseiro saliente e rebaixo côncavo da lateral | colunas da gaiola deslocadas por estação, com perfil sem quina no pé | prova desta pesquisa: a saliência sai e a régua acusa 3,57 mm; o rebaixo côncavo não foi medido | a declaração de saliência e de rebaixo na régua; densidade de estações na região |
| Vincos do capô e da lateral | vinco por coluna ou estação com `de` e `ate`; rede de curvas para o vinco em diagonal | F1 de vincos 0,36 por estações; a rede deu a primeira nota 7 | o vinco que segue curva livre está no backlog; onde a quina morre, o sedã mediu 15,4 mm de emenda |
| Vãos de porta, capô e tampa | `paineisPorVaos` com `curvaDaGaiola` | 4,00 a 4,07 mm, lados iguais | aba de borda e porta com quadro pendentes; mensagem de recusa sem a linha nem o ponto |
| Vidros embutidos | chapa própria por gaiola no vão, borracha por `friso` | sedã e furgão aprovados, nota 8 | nenhuma de forma; regra `vidro-com-interior` pede o interior |
| Grade e tomadas do capô | `aberturaPorContorno`, lâminas por `arranja`, peça rebaixada por trás | furgão: grade aprovada | tomada rebaixada de fundo fechado depende do plano do rebaixo; hoje é abertura com peça |
| Faróis e lanternas | `aberturaPorContorno` por vista ou vetor, lente recuada, carcaça, concha por `lathe` | furgão: aprovados depois de três pausas de ferramenta | borda aberta conforme o raio do canto, no backlog |
| Para-choques, difusor e spoiler | `gaiolaPorLacos` com raio na ponta; aletas por `arranja`; escape por `lathe` | sedã: raio de 5,8 a 7,0 mm para 6 pedidos; 1 falha de ondulação por barra | espelho de gaiola por laços fora do núcleo |
| Retrovisor | `gaiolaPorLacos` com raio (sedã) ou carcaça com braços (furgão) | aprovados nos dois | terceira ocorrência; candidato a família |
| Maçaneta | caixa ou alça sobre placa | aprovadas, simplificadas | o rebaixo atrás dela não existe |
| Rodas, pneus e freios | família `roda-pneu`; roda esportiva e disco nos branches | família aprovada; roda esportiva em nota 4 a 5 | raio de liga fundido ao aro; garras do pneu; pinça nunca feita |
| Interior visto pelo vidro | volumes simples, como no furgão; família `cadeira` para o banco | furgão aprovado | nenhuma no nível pedido |
| Forro dos arcos e assoalho | `gaiolaVarrida` e chapa, como no furgão | aprovado, regra `forro-do-arco` | nenhuma |

Material: tinta com verniz, vidro, plástico escuro e metal já saem do plano dos materiais realistas, por escolha de peça na receita. Nada de paleta nova.

## Duas ideias da pessoa, aplicadas ao carro

A primeira ideia é o esqueleto iterável com a régua do planejado contra o executado. O veredito é aceitar, e no carro ela custa menos que no robô porque metade já é o fluxo oficial. O esqueleto de um carro são os pontos duros (comprimento, largura, altura, entre-eixos, bitola, diâmetro do pneu, balanços, altura do capô e da cintura) e as curvas de caráter nomeadas (silhueta de lado, linha do ombro, arcos das rodas, contorno dos vidros). A prancha cotada da `desenhar-prancha` guarda as duas coisas, confere envelope, simetria e coerência entre vistas, e foi iterada com a pessoa no furgão em mais de dez rodadas com escolhas lado a lado. O executado já se compara com ela pela silhueta (`silhueta:desvio`, `conferir:vistas`), pelos `PONTOS` da receita e pelas regras de veículo com conferência.

Faltam duas coisas. A caixa por parte nos dois sentidos e a parte esquecida são a régua `planejado-contra-executado` do plano do robô, e o carro a usa em vez de ganhar outra; para isso a lataria, as rodas, os vidros e as luzes ganham volume no `andaime.json` da peça. A outra é própria de carroceria: a comparação das linhas de caráter executadas com as planejadas, que foi onde a subdivisão por estações travou (F1 de 0,36). O ajuste recomendado é fazer a gaiola nascer das curvas da prancha por `gaiolaPorRede`, de modo que a linha planejada é a aresta da gaiola, e medir o desvio com `linhas:modelo` e `casamento:vista`, que existem. O esqueleto é posição, proporção e linha; a blocagem como base de forma segue reprovada pelo registro de 2026-11-13.

A segunda ideia é a pré-modelagem por famílias extraídas na segunda ocorrência. O veredito por candidato:

- Roda e pneu: já é família. Falta o tipo de roda de liga com raios fundidos ao aro e a garra do ombro do pneu, que saem da roda esportiva quando ela for aprovada. Faz sentido, depois dela.
- Freio a disco: o disco tem uma ocorrência aprovada e terá a segunda na etapa 2 da roda esportiva; a pinça não tem nenhuma. Faz sentido como família de disco e pinça depois dessa etapa, com este carro como primeiro cliente.
- Retrovisor: duas ocorrências feitas à mão, de tipos diferentes (carcaça com braços no furgão, corpo com pé na porta no sedã). Este carro é a terceira. Faz sentido extrair no fim deste plano, com o tipo como parâmetro.
- Maçaneta: duas ocorrências, as duas simplificadas pela falta do rebaixo. Extrair agora fixaria o contorno. Faz sentido só depois do plano do rebaixo.
- Farol e lanterna: duas ocorrências. O contorno é livre em cada carro, e o que se repete é a sequência de vão por contorno, aba, lente recuada, carcaça e concha. Fica recusado como família de forma e aceito como ajudante geral de luz embutida, decidido no relatório deste carro. A concha com lâmpada e soquete é candidata a família na segunda ocorrência, que é esta.
- Grade, para-choque, difusor e spoiler: recusados; a forma é livre e a técnica já é operação.
- Banco: a família `cadeira` cobre o volume visto pelo vidro; perfil de banco de carro fica adiado.
- Plataforma ou chassi: o sedã pediu a família (34 partes à mão). Este carro não mostra chassi, e ela fica fora.

## Filtro Agent-First

- `subdivisao`, gaiolas, `paineisPorVaos`, `aberturaPorContorno`, `friso`, `gaiolaVarrida`, `instanciaDeFamilia`: USAR DIRETO.
- Régua de ondulação: REFATORAR para ler regiões de saliência declaradas no `PLANO`, com a amplitude e a extensão pedidas, e reprovar só o desvio em relação a elas.
- Prancha cotada e `andaime.json`: USAR DIRETO como esqueleto; a régua do planejado contra o executado é a do plano do robô.
- Critérios de veículo: USAR DIRETO, sem pergunta nova.
- Ajudante de luz embutida e famílias de retrovisor, freio e concha: ADIAR até o relatório do carro.
- Operação nova de forma e pasta de domínio: ADIAR sem data.

## Incluído

O alinhamento pela `alinhar-modelagem`, com a escala, a lista de partes e os critérios de reprovação. A prancha cotada do fastback, com os traços da referência. O quarto traseiro como piloto. A lataria inteira, os painéis, os vidros, a frente e a traseira, os acessórios, o interior simples e as rodas, como montagem v5 em etapas. A saliência declarada na ondulação, com fixture neutra. O relatório de atritos e as linhas de backlog dos achados de processo.

## Excluído

Operação nova de forma no núcleo. Chassi, suspensão, motor e porta que abre. Rebaixo de fundo fechado, aba de borda e a face de área nula, que são de outros planos. Material fora da paleta. Qualquer imagem de referência, nome de modelo ou de fabricante no repositório. Mudança no furgão ou no sedã.

## Invariantes

O núcleo não conhece veículo. O acervo sai com a mesma malha. A ondulação sem saliência declarada dá o mesmo resultado de antes. A forma é aprovada pela pessoa por imagem, e nenhuma medida a aprova sozinha.

## Fatias

1. Alinhamento e prancha. A pessoa fixa as medidas de classe, o nível e as partes. A prancha cotada das quatro vistas guarda só o esqueleto: medidas, silhueta, vidros com o para-brisa e a coluna A, porta, saia, arcos e curvas de caráter. Ela passa pela leitura combinada contra a referência e pela pessoa, e a diferença que persiste por duas rodadas é medida pelo contorno da imagem em milímetro (`contorno-da-imagem`) antes do aceite. Saída: `ALINHAMENTO.md`, a prancha e o `andaime.json` com os pontos duros.
2. Feita em 2026-11-21, pelo sim da pessoa com a última nota do crítico em 6 (a linha de base da série deu 7), e não pela nota 7 que a saída pede; os registros e o veredito estão em `procedural/pecas/carro-fastback/partes/lataria/rodadas/` e no `ALINHAMENTO.md`. Quarto traseiro como piloto, do meio da porta para trás, meio carro: para-lama saliente, coluna caindo até a tampa, vão do vidro lateral, arco da roda e o vão da lanterna na quina, numa chapa contínua pelas curvas da prancha. O rebaixo côncavo da lateral entra no piloto do arco traseiro até o meio da porta. Antes do crítico entra a saliência declarada na ondulação, para fora e para dentro, com fixture neutra e teste. Validações: ondulação sem falha fora da saliência declarada, `raio:aresta` dentro de 20%, luz rasante e curvatura, silhueta contra a prancha na tolerância do alinhamento, crítico cego e, depois dele, a pessoa como crítica da rodada. Saída: a região com nota 7 ou mais e o sim da pessoa, ou a parada.
3. Feita em 2026-11-21: a lataria segue numa chapa só (decisão abaixo). Ponto de decisão. A pessoa vê o piloto e decide se a lataria segue numa chapa só ou em dois andares, com a recomendação do relatório.
4. Lataria inteira com simetria e painéis por `paineisPorVaos`, medida por etapa.
5. Frente e traseira: para-choques, grade, faróis, lanternas, difusor, escapes, spoiler e tomadas. Entram aqui também os recortes de baixo, como abertura na chapa com a peça por trás: no para-choque dianteiro a entrada do farol de neblina com a luz de canto acima dela, e no traseiro o refletor e o recorte do difusor. Eles, o farol, a lanterna, o retrovisor e a maçaneta não entram na prancha: são decididos sobre a chapa, com o 3D lido contra a referência.
6. Vidros, borrachas, interior simples, retrovisores e maçanetas.
7. Rodas e freios pela roda esportiva aprovada, ou pelo perfil `carro` da família como provisório, com forro dos arcos.
8. Objeto inteiro: montagem v5 em etapas fixas, auditoria, crítico do objeto e aprovação. Relatório de atritos e a extração das famílias que ele confirmar.

## Gate de saída

1. O carro resolve como montagem v5, com cada etapa fixa pela pessoa e nota 8 do crítico sem contexto no objeto.
2. Nenhuma falha de ondulação fora das saliências declaradas, vãos de painel dentro de 0,2 mm do declarado e iguais nos dois lados.
3. Nenhum arquivo traz nome de modelo ou de fabricante, logotipo ou emblema, e nenhuma imagem de referência está no repositório.
4. Cada correção de ferramenta tem fixture sem domínio, teste e o acervo com o mesmo resultado.
5. Cada achado do relatório responde se o processo o teria pego sozinho.
6. `npm run gates` verde e a decisão Agent-First registrada para cada interface tocada.

## Riscos e parada

Se o quarto traseiro não chegar a 7 em três rodadas, o plano para e volta à pessoa com o registro, como no furgão. Se a união da coluna com o para-lama pedir operação nova, o plano para, porque isso contradiz o inventário. Se a medida de uma etapa passar de 10 minutos, a etapa é dividida antes de seguir. Se a roda esportiva não fechar, o carro usa o perfil `carro` da família e a roda de liga fica como pendência. O traço que dobra a quina, como a lanterna, pode não sair como no desenho plano: no furgão a lanterna da quina saiu em dois vãos e o farol escolhido em placa plana saiu estranho na chapa, e por isso a lanterna só vale como decidida depois de aberta sobre a chapa curva do piloto e vista pela pessoa.

## Decisões da pessoa

Em 2026-11-14 a pessoa redefiniu o foco: este plano é de estudo, e o produto principal é o esquema que facilita modelagens futuras (ferramentas gerais, réguas, esqueleto, famílias e instruções), e não o objeto pronto. Cada fatia de modelagem serve para medir o que falta e é cortada quando já respondeu à pergunta dela; o objeto completo só segue com nova decisão da pessoa.
Decidido em 2026-11-14, com seis das sete recomendações aprovadas e a primeira mudada depois. A pessoa viu três opções genéricas de lanterna, de grade e de capô em placas planas, achou-as distantes das imagens e decidiu que o carro segue a referência nos traços, sem trocá-los; os esboços das opções saíram do branch. Fica a lição do furgão para os traços: o que dobra a quina se confirma sobre a chapa curva, e a lanterna é aberta e mostrada à pessoa no piloto da fatia 2. As medidas de classe são 4.750 mm de comprimento, 1.900 de largura, 1.380 de altura, 2.720 de entre-eixos e pneu de 680 mm. O nível é o oficial de carroceria, com interior em volumes simples, sem chassi e sem porta que abre. As rodas usam o perfil `carro` da família `roda-pneu` até a roda esportiva fechar. As tomadas do capô e a maçaneta saem como abertura com peça por trás, sem esperar o plano do rebaixo. O retrovisor é extraído como família no fim, o freio depois da roda esportiva, a maçaneta só depois do rebaixo, e farol e lanterna ficam como ajudante geral de luz embutida.

A condição da ativação, que eram as quatro imagens em `tmp/carro/`, cumpriu-se em 2026-11-14, e o plano passou a ativo no mesmo dia, como quinto na ordem de prioridade e só com as fatias 1 e 2. A pasta `procedural/familias/roda-pneu/` entra no território por decisão da pessoa, porque o plano do furgão realista foi encerrado na main.

Decidido também em 2026-11-14, para este plano e para o do robô humanoide: a própria pessoa atua como crítica de forma em cada rodada. Quem conduz entrega a ela, na hora da rodada, a imagem e a lista do que analisar nela, tirada dos critérios de reprovação e das perguntas de forma da família. O crítico cego continua como primeiro filtro, e a imagem só vai à pessoa depois de as medidas passarem e de o crítico não apontar defeito que a rodada possa corrigir sozinha.

O processo de hoje não registra esse veredito como rodada. A `rodada-de-modelagem` guarda o relato do modelador e o veredito do crítico, e o que a pessoa diz entra só como pedido de alteração em `pedidos.json`, que exige o id de uma regra que faltou e conta por etapa, sem nota nem defeito no vocabulário do veredito. O processo não pegaria sozinho a rodada fechada sem o olhar da pessoa. Até a ferramenta mudar, o veredito dela fica escrito no `ALINHAMENTO.md` da peça, por rodada, e os pedidos em `pedidos.json`; o campo de veredito da pessoa no registro da rodada, com a recusa de fechar a rodada sem ele nas peças que o declararem, vai ao backlog por este plano, porque a ferramenta está fora do território.

Decidido pela pessoa em 2026-11-16: a meta da lataria é superfície de qualidade de produção, com continuidade de curvatura (G2) e inspeção por reflexo, e o projeto não aceita a subdivisão como teto, mesmo que isso peça um módulo de superfície novo. O limite medido da subdivisão Catmull-Clark (G1 e curvatura divergente nos vértices extraordinários, pela pesquisa em `modulos/pesquisa/novidades-2026-11/alisamento-de-superficie.md`) é um problema a resolver, não uma ressalva a escrever. O plano das ferramentas de correção, que sai da rodada 2 do quarto traseiro, mede o G2 que a subdivisão alcança com o alisamento e as emendas, e, onde ela não alcançar, propõe o caminho para chegar lá (vértice extraordinário tratado, subdivisão guiada, ou superfície NURBS própria no núcleo), com a medida que decide entre eles.

Decidido pela pessoa em 2026-11-16, ao ver o alisamento das curvas (fatia 3 das ferramentas de correção) numa cópia da lataria: na rodada 3, as curvas do para-lama traseiro e do rebaixo lateral podem se afastar até 3 mm da prancha pelo alisamento (`alisarCurvas` com tolerância de 3 mm nessas curvas), e as demais até 1 mm. Em 2026-11-17, com o método corrigido, 1 mm aplicado às curvas todas deixou o para-lama pior que sem alisamento (o ruído das curvas passa de 1 mm e cada curva acaba com uma rigidez diferente); a pessoa manteve os 3 mm nas duas regiões (`toleranciaPorCurva`) e pediu que a rodada 3 meça se o 1 mm ajuda ou atrapalha no resto antes de fixá-lo. Com 3 mm o índice do para-lama caiu de 879 para 256 e o do rebaixo de 43 para 28; a chapa principal quase não muda (349 para 333), porque a ondulação dela vem do degrau do ombro e dos cantos da tampa, que as próximas fatias das ferramentas tratam. A rodada 3 também usa o corte com simetria (`aberturaPorContorno` com `simetria: 'x'` e a subdivisão com `costuraExata`) para os vãos saírem nos dois lados.

Decidido pela pessoa em 2026-11-17, depois das rodadas 4 e 5 do quarto traseiro (registros 03 e 04, 6,8 nas duas ordens, com a silhueta conferida nas três pranchas sobrepostas e o degrau das lanternas que ela apontou já lido): a borda de baixo da traseira fica reta em 304 mm, como a prancha lateral comporta, e não nos 210 da prancha traseira; e as rodadas do carro param até o plano [curvas lisas e zebra numérica](../../decisoes/PLANOS-ENCERRADOS.md) entregar o ajuste de curva lisa e a medida da onda longa, porque a ondulação que reprova vem das curvas lidas ponto a ponto da prancha (a medida de controle da rodada 5 levou as ilhas da porta de 27 a 4 com curvas lisas) e a planta não coube a 3 mm sem ajuste no núcleo. A própria ferramenta da rodada deu `parar-sem-convergencia` no registro 04.

Decidido pela pessoa em 2026-11-21 ("Aprovo esta versão" e, sobre as recomendações, "sim, pode seguir"), depois da rodada 8 do quarto traseiro (registro 07: a tampa partida pela quina tirou a crista do canto da cauda, de 9 laços para 0 na zebra numérica, e o crítico deu 6 pela ondulação do flanco): o piloto fecha a fatia 2; a soleira fica em 170 mm, como a prancha lateral aceita, e a descida até o chão é a peça da saia, numa etapa própria; a planta segue com 3 mm de tolerância, e a ilha do alargamento do para-lama em z -833 fica como está; e a ondulação do flanco não volta às rodadas antes de ferramenta nova de superfície, a do plano sucessor do G2 no backlog.

Decidido pela pessoa em 2026-11-21 ("sim"), na fatia 3, depois de ver o piloto em pintura e zebra: a lataria inteira segue numa chapa só, pela rede de curvas com o vinco no ombro, e não em dois andares. A recomendação: o piloto já une a coluna ao para-lama sem degrau, a ondulação que sobra fica no corpo de baixo e não muda com dois andares, e a emenda entre andares pede a quina no ombro, com que o sedã terminou com 9 falhas de ondulação. As fatias 4 em diante seguem só com nova decisão da pessoa.

## Fechamento

Preencher somente ao concluir ou cancelar.

## Andamento

Em 2026-11-14 a prancha lateral cotada está em `procedural/pecas/carro-fastback/referencias/lateral.prancha.mjs`, com as correções da pessoa (ombro traseiro em curva, frente em bico, colunas e teto medidos na imagem, lanterna colada à quina e recortes de baixo), e espera o aceite dela; a última versão não voltou ao crítico (notas 8 e 7 nas anteriores). Depois, no mesmo dia, três rodadas da leitura combinada corrigiram farol, lanterna, traseira e para-brisa, e a pessoa decidiu reduzir a prancha ao esqueleto, porque o detalhe desenhado em 2D é redecidido sobre a chapa e um erro da prancha passaria por todas as medidas do 3D, que comparam com ela. Saíram da prancha lateral o farol, a lanterna, o retrovisor, a maçaneta, as divisas dos para-choques e os recortes de baixo. Daqui em diante toda rodada do 3D passa também pela leitura combinada contra a referência (`leitura:regioes --modelo`); quando o modelo bate com a prancha e pelo menos dois críticos acusam a mesma parte contra a referência, o defeito é da prancha e se corrige nela primeiro. A pessoa aceitou a prancha lateral reduzida em 2026-11-14; agora vêm a frontal, a traseira e a superior, no mesmo formato. A frontal (`frontal.prancha.mjs`) passou por uma rodada da leitura combinada, com teto mais plano, para-brisa mais largo em cima, borda do capô mais baixa e pé da coluna sem degrau, e a pessoa a aceitou em 2026-11-14. O lábio fica em 190 mm como na lateral, embora a imagem frontal o mostre uns 50 mm mais baixo. A análise do que é manual no desenho virou o plano [prancha menos manual](../rascunhos/2026-11-14-prancha-menos-manual.md). A traseira (`traseira.prancha.mjs`) teve a silhueta medida por linha de pixel e passou por uma rodada da leitura combinada, já com `--fora` para o detalhe deixado de fora; ganhou a aba do spoiler, os vidros laterais vistos de trás, cantos de baixo recolhidos e vidro de cantos mais vivos, e a pessoa a aceitou em 2026-11-14. A superior (`superior.prancha.mjs`) teve a silhueta medida por coluna de pixel e os vidros pela cor, e passou por uma rodada da leitura combinada: os vidros laterais viraram faixas largas que vão da coluna A ao vidro traseiro, o para-brisa e o vidro traseiro ganharam bordas curvas, e os cantos da frente ficaram mais fechados; a pessoa a aceitou em 2026-11-14, e a prancha das quatro vistas está fechada. O `ALINHAMENTO.md` junta as decisões da pessoa com a prancha e o `andaime.json`, que guarda os pontos duros e quatro volumes (corpo de baixo, cabine e rodas) validados pelo formato do andaime; quatro decisões da família `veiculo` esperam a pessoa (coluna e faixa de teto, seção do plástico de baixo, para-lama saliente sem moldura e simetria). Ao escrevê-lo, o `fluxo:objeto` deu o alinhamento como aceito porque uma frase sobre a prancha "aceita pela pessoa" casava com o registro anterior ao formato; o processo não pegaria isso sozinho, e a ferramenta passou a ignorar esse registro quando o arquivo tem a seção de decisões pendentes, com teste. A pessoa aceitou as quatro recomendações em 2026-11-14, o alinhamento ficou registrado como aceito e a fatia 1 está fechada; o `fluxo:objeto` passa ao rascunho, e o plano segue para o piloto do quarto traseiro. Em 2026-11-15 a rodada 1 do quarto traseiro (`partes/lataria/`, commit b640556f) foi registrada sem veredito, porque a medição reprovou por duas faces finas no corte do arco, com 26 falhas de ondulação de até 1,45 mm e a silhueta até 27,7 mm fora na vista traseira; a rodada 2 corrige o que a medição acusou. A pessoa olhou as imagens e não conseguiu julgar a superfície, e um teste de reflexo fora do repositório mostrou ondulação na chapa inteira, que a foto fosca escondia e a régua só acusava perto da traseira. O processo não pegaria isso sozinho, e a correção é o plano [reflexo na bancada](../../decisoes/PLANOS-ENCERRADOS.md), que leva a zebra e uma visão de pintura brilhante ao comando de captura e ao pacote do crítico.

Decidido pela pessoa em 2026-11-18, depois da rodada 6 do quarto traseiro (registro 05, nota 7, a primeira com a planta pelo ajuste de curva lisa), com "Vamos seguir suas recomendações para a 1 e para a 2": o quarto traseiro segue para a rodada 7, passando também o teto, a quina do teto e o perfil da traseira pelo ajuste de curva lisa e suavizando a faixa escura da frente do para-lama sem tirar o alargamento; o serrilhado das bordas das regiões `paralamaTraseiro` e `rebaixoLateral` vai para o backlog como defeito da seleção por caixa; e fica aceito o esperado novo do ponto "canto de cima da frente" (933,3 mm, a planta lisa no z da frente da caixa do para-lama, no lugar de `planta[3][1] - 10`, cujo desconto de 10 mm compensava a chapa que o alisamento antigo encolhia), que o modelador redeclarou depois de a medida reprovar.


Decidido pela pessoa em 2026-11-18, depois da rodada 7 e do debate das melhorias: o carro não tem limite de rodadas, por ser peça de estudo além de modelagem ("não usaremos limites de rodadas de modelagem e estudo para ele"), gravado em `rodadas/limite.json` da lataria; e entra neste plano a conferência da saliência declarada (a amplitude medida na superfície limite contra a declarada em `PLANO.saliencias`, com fração mínima, em `tools/modelar/ondulacao-da-superficie.mjs`), para que nenhum alisamento apague de novo uma feição como o degrau das lanternas, que saía com 1 mm no eixo onde a tabela declara 34.

Decidido pela pessoa em 2026-11-18 ("faz sentido, deixo conforme sua análise e recomendação"): as rodadas do quarto traseiro param de novo depois da rodada 7, porque com a técnica atual elas ficam entre 6 e 7 e o que reprova é a continuidade da chapa de subdivisão. Antes de nova rodada vêm só as ferramentas que liberam medir (as regiões novas da zebra numérica, o cache nas medidas e as guardas da ferramenta das rodadas), e depois os degraus da curvatura contínua garantida da fatia 5 do plano [ferramentas de correção de superfície](../../decisoes/PLANOS-ENCERRADOS.md), com a medida e as opções levadas à pessoa em imagem.

Em 2026-11-22, no começo da fatia 4, a pessoa mandou medir antes de escolher como a chapa cresce. A receita da lataria passou a ler a tabela só por `this.PARAMS` (os pontos, as saliências do plano, os aliases e os ajustes guardados), e as medidas aceitam `--params` nela; a receita do arquivo dá os mesmos passos, plano, pontos e pedidos de ajuste que antes. O ensaio de escala do ajuste da gaiola está em `docs/modelar/banco-de-provas/carro-fastback-2026-11-14/`: o tempo da subdivisão cresce com expoente 3,1 sobre os vértices e a memória com 2,0, e a chapa do carro inteiro levaria de 4,3 a 6,8 minutos e de 3,8 a 5,1 GB só na subdivisão, a cada execução. A escolha entre um solver esparso no núcleo e a chapa partida nas frestas dos painéis fica com a pessoa.

Decidido pela pessoa em 2026-11-22, depois do ensaio de escala ("Solver esparso"): a lataria segue numa chapa só, e o ajuste da gaiola passa a um solver esparso no núcleo, pelo plano [ajuste esparso da gaiola](../../decisoes/PLANOS-ENCERRADOS.md), em rascunho. A chapa partida nas frestas dos painéis fica descartada. A fatia 4 espera esse plano fechar antes de estender a chapa ao carro inteiro.

Em 2026-11-22 o ajuste esparso da gaiola cumpriu o gate dele: o quarto traseiro com a rede no tamanho do carro inteiro (passo 35, 10.220 incógnitas) subdivide em 10,6 s sem subir a memória, e a lataria de hoje (passo 70) caiu de 30 s para 3,3 s, com a mesma malha a 6e-15 m. A chapa inteira cabe, e a fatia 4 pode seguir.
