# Reconstrução rápida: linha de base e portão de regressão

Banco de provas do plano [`2026-12-03-reconstrucao-rapida.md`](../../planos/2026-12-03-reconstrucao-rapida.md).

## O portão de regressão

`impressao-do-acervo.json` é o sha256 da impressão do neutro (`impressaoDoNeutro`, a comparação bit a bit do cache por passo) de cada uma das 147 receitas de `procedural/pecas`, executadas do zero e sem cache em 2026-12-03, sobre o commit `99d3bae0`, antes de qualquer mudança no núcleo. A gravação levou 408 s, sem nenhuma receita falhando. Depois de cada mudança, o portão roda com

```
npm run reconstruir -- --acervo --do-zero --comparar=docs/modelar/banco-de-provas/reconstrucao-rapida-2026-12-03/impressao-do-acervo.json
```

e sai com 1 quando uma impressão muda, some ou passa a falhar. Uma mudança que de propósito muda a impressão de alguma peça está fora deste plano, que não muda o que receita nenhuma gera. A gravação vai ao disco a cada receita, e `--gravar=<arquivo> --continuar` retoma a interrompida.

A lataria do carro mora no ramo `costura-do-vao` e não está no acervo da main; a impressão dela, refeita do zero numa cópia do ramo fora do repositório, é `08a9ef600f77575b…`, a mesma antes e depois da grade.

## A linha de base (fatia 1)

Medido em Node, do zero e sem cache, por `npm run reconstruir -- <peça> --do-zero`, um processo por medida, cada uma conferida contra outra carga pesada na máquina (a medida que coincidiu foi repetida). A carga é a importação do módulo, a geração é a leitura de `PASSOS` (onde o gerador da receita roda) e a execução é o `nucleo`. Os números variam bastante entre execuções com a mesma máquina e o mesmo código (a execução da lataria do carro foi de 94 a 118 s ao longo da tarde), e por isso a comparação da grade foi feita em pares alternados.

| Peça | Passos | Faces | Geração | Execução | Operação mais cara na execução |
| --- | --- | --- | --- | --- | --- |
| lataria do carro (ramo `costura-do-vao`) | 385 | 182.446 | 33,5 s | 94,0 s | `aberturaPorContorno` 58%, `subtrair` 22%, `espelha` 14% |
| furgão realista | 739 | 261.195 | 1,9 s | 35,4 s | `aberturaPorContorno` 37%, `lathe` 11%, `subtrair` 9% |
| bicicleta urbana | 635 | 59.261 | 0,02 s | 13,6 s | `unir` 68%, `arredondarAresta` 16% |
| quarto traseiro do fastback | 10 | 123.865 | 0,4 s | 56,1 s | `aberturaPorContorno` 48%, `subtrair` 25%, `divisaoPorContorno` 17% |

O perfil de CPU por passo e por função de cada uma, da carga, da geração e da execução em separado, está em `perfil-antes/` (o tempo próprio e o inclusivo das 40 funções mais caras, o tempo por operação e os 40 passos mais caros). Na geração da lataria do carro, a função `primeiro` de `prepararRaios` leva 56% do tempo próprio (18,0 s de 32,1 s), e a geração das outras três peças é pequena e não passa por ela. Na execução da lataria do carro, o coletor de lixo leva 14%, `tamanho` e `limparCostura` da abertura por contorno 19% somadas (24% inclusiva só a limpeza da costura), `nucleoBooleano` 27% inclusiva e o retrato da malha (`retratarEntradas`) 9%; no furgão e no fastback o coletor de lixo passa de 18%, e na bicicleta a booleana de `unir` domina.

## O raio com índice em grade (fatia 2, primeira parte)

`prepararRaios` passou a montar, por conjunto de eixos em que a direção do raio é nula, uma grade sobre esses eixos, e `primeiro` percorre só os triângulos da célula do ponto de partida, na ordem de índice e com o mesmo teste de antes. O raio sem eixo nulo continua na varredura inteira.

A impressão das 147 receitas do acervo saiu igual à gravada (`as 147 impressões batem com as gravadas`, 402 s), e a da lataria do carro também. Em pares alternados na mesma hora, a geração da lataria do carro foi de 36,5 s para 16,5 s e de 42,6 s para 20,8 s, uns 53% a menos; no perfil, `primeiro` caiu de 18,0 s para 2,6 s inclusivos, e `prepararRaios` inteiro soma 2,3 s próprios mais o `testar`. A geração das outras três peças não muda, porque não lança raio (furgão 1,9 s e 2,1 s, bicicleta 0,02 s e 0,01 s, fastback 0,4 s e 0,6 s, dentro do ruído), e na execução da lataria do carro `prepararRaios` não aparece entre as 40 funções mais caras, antes nem depois. O perfil depois da grade está em `perfil-depois-da-grade/`.

O portão do acervo prova pouco sobre a grade, e a prova dela é o teste unitário. A revisão adversarial de 2026-12-03 contou as consultas: das 232 chamadas de `primeiro` na lataria do carro e no acervo, só 197 passam pela grade, 194 na lataria do carro e 3 nos acessórios do sedan, e as outras caem na varredura inteira (antes da oitava consulta com os mesmos eixos, ou com direção sem eixo nulo). Com a margem da grade sabotada até -1e-7, o portão do acervo não acusa nada. O que acusa a margem errada é o teste de `selecao-geometrica.test.mjs`, que roda o fuzz da revisão (escalas e deslocamentos extremos, triângulos paralelos a um eixo, direções com componente quase nula, pontos a múltiplos da folga da caixa) contra a varredura inteira, com zero diferenças, e acusa 79, 166 e 64 raios diferentes com a margem plantada em 0, -1e-7 e -1e-5; a revisão rodou o mesmo fuzz em 132 mil raios contra o arquivo de antes, bit a bit e sem diferença.

O portão do acervo roda à mão, fora do CI, em uns 7 minutos: ele é a prova de cada fatia deste plano, e não um gate do envio.

## A troca pequena na lataria pesada (2026-12-04)

Medido na lataria do carro do ramo `costura-do-vao` (385 passos), numa cópia fora do repositório com o código da main de `c6d97051` (antes) e com o desta entrega (depois), cada comando num processo novo, do comando ao resultado. A pasta `tmp/` das duas cópias ficou em `/dev/shm`, porque a primeira execução fria com o código de antes encheu o disco da máquina (os 16 pontos do cache por prefixo, de 28 a 76 MB cada, passavam de 760 MB e o disco tinha 1,7 GB livres); o tempo de ler e gravar os pontos sai por isso um pouco menor que no disco. As três medidas partem do estado aquecido da receita original: a cor do material `setaAmbar` (`#e86a00` para `#e86a01`), o parâmetro de forma `frentePecas.seta.ambar.ponta.cimaMm` (14 para 15) e o mesmo comando sem mudança. A captura é `npm run bancada -- carro-quadrado/lataria --selecionadas=setaDianteira --modo=isolar --focar --vistas=frontal`. A geração é a leitura de `PASSOS` (no `descrever` de antes, que não a mede, é o tempo até a linha de progresso da execução), a busca é a leitura do ponto guardado, a execução é o que o núcleo rodou (as duas execuções de um passo das réguas de vinco entram nela) e o resto é o que sobra (as medidas do `descrever`, o servidor e o navegador da bancada). Os segundos são de parede.

| Medida | Antes | Depois | Geração | Busca | Execução (série dos pontos) | Resto | Recomeço |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `descrever`, sem mudança | 75,7 s | 40,0 s | 37 → 0 s | 0 → 0 s | 4,7 → 0 s | 34,0 → 40,0 s | execução lida de `tmp/cache-de-medida/` |
| `descrever`, cor do material | 84,6 s | 58,0 s | 35 → 16,5 s | 1,5 → 1,5 s | 6,1 → 2,1 s | 42,0 → 37,9 s | do fim (385 de 385) |
| `descrever`, forma do pisca | 140,4 s | 65,7 s | 32 → 18,2 s | 1,1 → 1,2 s | 68,0 (39,2) → 11,8 (5,5) s | 39,3 → 34,5 s | do passo 87 → do 134 |
| guarda, sem mudança | 33,9 s | 36,8 s | 0 → 0 s | 0 → 0 s | 0 → 0 s | 33,9 → 36,8 s | execução lida |
| guarda, cor do material | 54,7 s | 53,4 s | 17,6 → 16,7 s | 1,6 → 1,4 s | 2,0 → 2,3 s | 33,5 → 33,0 s | do fim |
| guarda, forma do pisca | 106,8 s | 65,9 s | 17,7 → 15,9 s | 1,5 → 1,1 s | 51,5 (30,8) → 10,6 (5,5) s | 36,1 → 38,3 s | do 179 → do 134 |
| captura, sem mudança | 38,1 s | 35,3 s | 0 → 0 s | 0 → 0 s | 0 → 0 s | 38,1 → 35,3 s | execução lida |
| captura, cor do material | 65,1 s | 62,7 s | 17,5 → 17,3 s | 1,7 → 1,5 s | 2,5 → 2,1 s | 43,5 → 41,7 s | do fim |
| captura, forma do pisca | 119,3 s | 73,3 s | 18,2 → 19,5 s | 1,4 → 1,3 s | 59,3 (36,3) → 10,9 (4,7) s | 40,4 → 41,6 s | do 179 → do 134 |
| `descrever` frio, sem cache guardado | 261,4 s | 167,8 s | 38 → 19,6 s | 0 s | 181,3 (57,9 em 83 pontos) → 106,2 (10,9 em 22) s | 42 → 42 s | do zero |

Onde cada uma recomeça e por quê. A troca de cor recomeça do fim, antes e depois: nenhum passo lê o valor de um material (as operações `material`, `parte` e `divisaoPorContorno` só perguntam se o nome existe), e o ponto do último passo serve; o que ela paga é a geração dos passos, 16 a 18 s, porque a chave dos passos em disco é a assinatura das fontes, e a cor mudada em `receita.js` muda a assinatura. Nenhum passo lê a tabela inteira. A troca de `ponta.cimaMm` muda o texto de quatro passos (185, 189, 193 e 197, as `subdivisao` do âmbar), e a cadeia diverge no passo 185; os 200 passos de depois (27 `espelha`, 49 `subdivisao`, 99 `parte`, 12 `lathe`, nenhuma booleana) rodam de novo do último ponto guardado antes dele. Antes, o `descrever` recomeçava do passo 87, porque o índice, cheio, tirava um a um os pontos de menor custo, e os do fim da receita, de passos baratos, saíam todos; a guarda e a captura achavam o 179, que a execução anterior deixara. Depois, o ponto mais perto que a primeira execução fria deixou é o 134. As execuções extras da guarda (a só dos passos, `#so-passos`, e a da casca aberta, `motivoDeCascaAberta`) não rodaram em nenhuma medida: a lataria reprova no `descrever`, e a guarda devolve o veredito antes delas.

O que mudou, em ordem de ganho medido. O ponto que sairia logo ao entrar no índice deixou de ser serializado: na execução fria eram 83 pontos serializados para ficar 16 (57,9 s de 181), e na troca do pisca 33 a 47 (31 a 39 s); depois, 22 e 5 a 6. O `descrever` com o cache passou a pedir a cópia lida da receita, com os passos em disco, como a guarda já fazia, e deixou de gerar os passos três vezes por comando (34 a 37 s na lataria, 0 sem mudança). Vira ponto o passo em que o tempo desde o último ponto chega ao limiar (era o tempo do passo sozinho), e o custo do ponto da cadeia que sai passa ao seguinte. `espelha` declara que só acrescenta: na execução fria, a execução da receita fora a série caiu de 117 para 93 s com as duas mudanças juntas, e os 40 passos deixaram de comparar as 360 mil entradas. O cache tem teto de 512 MB de pontos por receita e reserva de 512 MB de disco livre antes de gravar um ponto ou a execução guardada; na troca do pisca o teto deixou uns 7 pontos.

As invariantes. A saída do `descrever` e a da guarda, antes e depois, são iguais nos três estados, menos o tempo do passo no aviso da chapa inteira (17,4 e 17,6 s); a guarda reprova a lataria com o mesmo texto nos três. A captura com o cache e a captura com `--sem-cache` no estado do pisca saem iguais byte a byte (`b760ae0e`), e as capturas de antes e de depois em cada estado também. A impressão da lataria e a do acervo inteiro pelo portão estão no Andamento do plano.

## A guarda sobre a execução da receita: o veredito antes e depois (2026-12-04, parada)

Pela decisão da pessoa de 2026-12-04, a guarda passaria a conferir porta, face degenerada e casca aberta no neutro que o `descrever` acabou de medir (`executarReceita`, com TOPO, aliases e materiais), sem a execução só com os passos. O veredito da guarda nas 147 receitas, pela varredura repartida de `conferirAcervo`, foi gravado com o código da main em `veredito-da-guarda-antes.json` (0 reprovações, 2 avisos de face abaixo do piso da peça inteira, 10 partes esperando a etapa, 417 s) e com a troca em `veredito-da-guarda-depois.json` (9 reprovações, os mesmos 2 avisos e 10 esperando, 370 s). Nenhuma reprovação ou aviso de antes sumiu. As 9 diferenças são todas novas, todas `PORTA FORA DA FORMA`, e em todas a porta reprovada não existia na forma que a guarda conferia antes: a execução só com os passos perdia os aliases ou os pontos nomeados que a receita passa por TOPO e pelo dicionário, a seleção da porta ficava vazia e a conferência das portas passava sem porta nenhuma para medir.

| Receita | Reprovação nova | Execução só com os passos (antes) | Execução da receita (depois) |
| --- | --- | --- | --- |
| `braco-de-prova/elo1` | `juntaDoCotovelo` com raio 5,00 mm e a peça a 181,22 mm do eixo no plano; `juntaDoOmbro` 7,05 mm e 11,00 mm | 28 órfãos (alias `cilindro201` e material `estrutura` inexistentes), nenhuma porta | 0 órfãos, 3 portas |
| `braco-de-prova/rolamento` | `furo` com raio 4,05 mm e a peça a 14,00 mm | 8 órfãos (alias `cilindro100`), nenhuma porta | 0 órfãos, 2 portas |
| `braco-de-prova/transmissao` | `furoDaPoliaGrande` 4,05 mm e 11,00 mm; `furoDaPoliaPequena` com a face a 14,50 mm do plano | 24 órfãos (alias `furopoliaPequena`), nenhuma porta | 0 órfãos, 2 portas |
| `braco-robotico/ombro` | `apoio` com raio 103,28 mm e a peça a 102,98 mm | 6 órfãos (ponto `a0_o0` fora do dicionário), só `juntaDoOmbro` | 0 órfãos, 2 portas |
| `empilhadeira/carcaca` | `apoioDoBanco` com a face a 2,18 mm do plano | 85 órfãos (ponto `painel_e0_inicio0`), 6 de 10 portas, sem `apoioDoBanco` | 0 órfãos, 10 portas |
| `instalacao-solar/suporte-l` | `naHaste` com a face a 1,50 mm do plano | 10 órfãos (alias `cil101`), nenhuma porta | 0 órfãos, 2 portas |
| `sedan-chassi-e-lataria/acessorios` | `naLinhaDoOmbro` com a face a 35,00 mm do plano | 15 órfãos (ponto `retrovisorDir_l0_baixo0`), nenhuma porta | 0 órfãos, 1 porta |
| `sedan-chassi-e-lataria/carroceria` | `paraAsRodas` com a face a 55,00 mm do plano | 299 órfãos (ponto `traseira_fundo`), nenhuma porta | 0 órfãos, 4 portas |
| `sedan-chassi-e-lataria/vidros` | `naCarroceria` com a face a 171,93 mm do plano | 57 órfãos, 0 faces, nenhuma porta | 0 órfãos, 1 porta |

As contagens de porta e de órfão por execução saíram de um script que executa as duas formas de cada receita e passa cada uma por `conferirPortasNaForma`. A troca ficou parada aqui: com ela, `npm run guarda:acervo` e os gates reprovam 9 peças do acervo, e corrigir cada porta (ou a medida de porta, onde ela se engana com a face coplanar, que é o que o raio de 181 mm do `elo1` sugere) é trabalho nas receitas dessas peças, fora do território deste plano. A medida do tempo na lataria pesada, a prova por defeito plantado e o portão do acervo esperam a decisão.

## Tentativas

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| o raio testa cada triângulo da pele contra cada consulta, e é a maior parte da geração da lataria | perfil de CPU da geração, `npm run reconstruir -- carro-quadrado/lataria --do-zero --perfil=<pasta>` numa cópia do ramo `costura-do-vao` | `primeiro` com 56% do tempo próprio da geração (18,0 de 32,1 s) | ficou |
| a grade nos eixos em que a direção é nula descarta exatamente o que a caixa do triângulo já descartava, e o resultado fica igual bit a bit | grade com margem do dobro da folga da caixa e os candidatos em ordem de índice; comparação com a varredura inteira em 900 raios sorteados e o acervo inteiro pelo portão | impressão igual nas 147 receitas e na lataria do carro; geração da lataria de 36,5 s para 16,5 s e de 42,6 s para 20,8 s em pares alternados | ficou |
| a margem da grade importa e o teste enxerga a perda | defeito plantado: margem de -1e-3 na grade, numa malha de tamanho 1 | o teste acusa, mas com margem 0, -1e-7 ou -1e-5 acha 0 diferenças (achado da revisão) | descartada |
| o fuzz da revisão chega à borda da célula | o fuzz no teste, contra a varredura inteira, com margem 0, -1e-7 e -1e-5 plantadas | 79, 166 e 64 raios diferentes; zero com a margem certa | ficou |
| o portão do acervo prova a grade | contagem das consultas que passam pela grade, e o portão com a margem sabotada (revisão) | 197 consultas pela grade, 194 delas na lataria do carro; margem -1e-7 não muda impressão nenhuma | descartada: a prova da grade é o teste |
| o cache em disco do jeito da main cabe na máquina dos agentes | primeira execução fria da lataria pesada com o código da main, `npm run descrever -- carro-quadrado/lataria`, numa cópia | os 16 pontos passaram de 760 MB e o disco foi a 974 MB livres antes de a execução parar à mão | descartada: entrou o teto de 512 MB por receita e a reserva de 512 MB de disco |
| a troca de material ou de forma tardia recomeça cedo porque um passo lê a tabela inteira | a execução instrumentada (busca, execução, ponto de recomeço) e a primeira diferença entre os passos da receita original e os da forma mudada | a cor recomeça do fim; a forma diverge no passo 185 e recomeçava do 87 pela falta de ponto, e não por leitura | descartada: nenhum passo lê a tabela inteira |
| a serialização dos pontos que o índice descarta logo depois é a maior parte da execução que sobra | o tempo de `guardar` na execução instrumentada, e o ponto que sairia ao entrar não serializado | 57,9 s de 181 na execução fria e 31 a 39 s na troca do pisca; depois, 10,9 s e 5,5 s | ficou |
| o `descrever` sozinho gera os passos a cada comando | os passos contados pela pré-carga `contar-leituras-dos-passos.mjs` num segundo processo do `descrever` | 3 gerações por comando, 34 a 37 s na lataria; com a cópia lida, 0 | ficou |
| a sequência de passos baratos do fim da receita perde todos os pontos | o índice depois da troca do pisca, com o critério pelo tempo desde o último ponto e o custo de quem sai passado ao seguinte | o recomeço foi do 87 ao 134; o 184, que a troca deixou, sai pelo custo pequeno | ficou (parcial) |
| `espelha` só acrescenta entradas | a declaração `acrescenta` conferida pelo retrato `conferido` em receitas com `espelha` e num caso sintético, e o defeito plantado de `moveV` declarado como `acrescenta` | a conferência passa; o defeito plantado é recusado | ficou |
| a execução só com os passos da guarda (`#so-passos`) dá a mesma forma que a execução da receita, e só custa tempo | a forma de `nucleo(PASSOS, PARAMS, {}, {}, null, [])` comparada com a de `executarReceita` na lataria da main (`carro-quadrado/lataria`, com TOPO, 4 aliases e 12 materiais) | geometria e partes diferentes, 68 órfãos contra 0: a porta, a face degenerada e a casca aberta da guarda são conferidas numa forma que não é a da peça | descartada: a troca pela execução da receita muda o que a guarda confere, e vai à pessoa |
