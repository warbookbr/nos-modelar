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

## A medida de porta nos 9 casos (2026-12-04)

Pela decisão da pessoa de 2026-12-04, antes de tocar receita a medida de porta (`src/autoria/porta-confere-forma.js`, que passou ao território do plano) foi conferida em cada uma das 9 portas, com a peça executada por `executarReceita` e a geometria medida em volta da porta. A medida errava em três regras, todas gerais. O cilindro interno era medido como anel, com a face do plano tendo de caber no raio do furo, quando ela é a boca do furo e vai para fora dele; agora ele vale pela boca (a face fica fora do círculo e a borda chega ao raio) ou pelo fundo do poço, como o anel, que é o caso dos poços das rodas da carcaça da empilhadeira e que a primeira versão só com a boca reprovou. O cilindro tinha de ter face no plano do centro, que o contrato não pede, porque a superfície dele é a faixa de `inicio` a `fim`; agora vale a ponta da faixa que está na face. E o plano de apoio só aceitava vértice no plano, e a face curva que o corta sem vértice dava a distância ao vértice mais perto; agora vale também a distância ao longo da normal do ponto declarado até a face da origem. As mensagens abaixo de 1 mm passaram a três casas, porque o desvio de 0,105 mm saía como 0,10 mm, igual à tolerância. Cada regra tem teste com defeito plantado em `porta-confere-forma.test.js` (a placa furada com o furo certo, 2 mm maior e 2 mm menor; o poço; o centro fora da peça com a faixa na face e 5 mm fora dela; a rampa com o plano no ponto da face inclinada e 1 mm acima), e os três testes que passam com a medida nova falham com a antiga.

| Receita | Porta | O que a geometria mostra | Veredito |
| --- | --- | --- | --- |
| `braco-de-prova/elo1` | `juntaDoCotovelo`, cilindro interno de raio 5 mm, centro na face de fora da parede de trás (z = -26) | as faces da origem nesse plano vão de 5,000 mm do eixo (a borda do furo) a 181,218 mm (o canto da parede): é a boca do furo | medida; passa |
| `braco-de-prova/elo1` | `juntaDoOmbro`, cilindro interno de 7,05 mm na face do cubo (z = 26) | a face do cubo vai de 7,050 a 11,000 mm do eixo | medida; passa |
| `braco-de-prova/rolamento` | `furo`, cilindro interno de 4,05 mm (z = -58) | a face vai de 4,050 a 14,000 mm | medida; passa |
| `braco-de-prova/transmissao` | `furoDaPoliaGrande`, cilindro interno de 4,05 mm (z = -11,5) | a face vai de 3,998 a 11,000 mm (a borda 0,052 mm dentro do raio, na tolerância de 0,1 mm) | medida; passa |
| `braco-de-prova/transmissao` | `furoDaPoliaPequena`, cilindro interno de 2,55 mm com o centro na face do motor (z = -26) e a faixa de 14,5 a 30,5 mm | a polia começa em z = -11,5, a ponta `inicio` da faixa, e a face ali vai de 2,511 a 8,000 mm | medida; passa |
| `braco-robotico/ombro` | `apoio`, anel que ocupa, raio externo 103,284 mm, tirado do ponto mais longe da gaiola | a malha subdividida chega a 102,845 mm do eixo no plano y = 0 e a 102,983 mm até 10 mm acima dele: a borda viva de baixo, subdividida, fica 0,30 mm para dentro da gaiola | receita |
| `empilhadeira/carcaca` | `apoioDoBanco`, plano horizontal em y = 1012,9 mm no ponto (0, -950) | o vértice mais perto está a 2,18 mm do plano, mas a vertical pelo ponto corta a tampa do motor em y = 1012,795 mm: o plano está 0,105 mm acima da face, e a sonda de 2026-11-10 que a receita cita deu 1012,9 | medida (2,18 mm em vez de 0,105) e receita (0,105 mm, acima da tolerância) |
| `instalacao-solar/suporte-l` | `naHaste`, plano em y = 0, normal para baixo | y = 0 é a face de baixo da borracha (y mínimo 0,000), mas a porta sai da origem do corpo de alumínio, que começa em y = 1,500 | receita |
| `sedan-chassi-e-lataria/acessorios` | `naLinhaDoOmbro`, plano em y = 890 (a quina do ombro) | a origem, o retrovisor direito, vai de y = 925 a 995 | receita |
| `sedan-chassi-e-lataria/carroceria` | `paraAsRodas`, plano em y = 364 (o centro das rodas) | a origem, a lataria, começa em y = 419 | receita |
| `sedan-chassi-e-lataria/vidros` | `naCarroceria`, plano em y = 890 | a origem, o vidro da porta dianteira direita, vai de y = 1061,9 a 1435,0 | receita |

As três do sedã são planos de referência de pose: o encaixe publica nos dois lados o mesmo ponto do alvo com a normal oposta e a pose sai identidade, de propósito, sem face da peça no plano. A medida está certa nelas; o que diverge é o contrato da guarda, que pede porta na forma.

O veredito da guarda nas 147 receitas, de novo pela varredura repartida de `conferirAcervo`, com a troca da guarda e a medida corrigida, está em `veredito-da-guarda-com-a-medida.json` (6 reprovações, os mesmos 2 avisos e 10 esperando, 382 s). Comparado com `veredito-da-guarda-depois.json`, só mudaram 4 receitas, todas entre as 9: `elo1`, `rolamento` e `transmissao` deixaram de reprovar, e a `carcaca` segue reprovada com o desvio de 0,105 mm no lugar de 2,18 mm. As outras 142 saíram iguais, texto por texto, incluindo as duas portas de poço da `carcaca` (`passagemDoEixoDianteiro` e `passagemDoEixoTraseiro`), que a primeira versão da regra do furo reprovava e que mostraram o caso do fundo do poço. Ficam 6 receitas com porta errada na receita: `braco-robotico/ombro`, `empilhadeira/carcaca`, `instalacao-solar/suporte-l` e as três do sedã. Nenhuma está no território de plano ativo; o plano do robô declara só `procedural/pecas/robo-humanoide/`, e o `braco-robotico` não.

## As 6 portas corrigidas nas receitas (2026-12-04)

Pela decisão da pessoa de 2026-12-04 sobre as 6 receitas que a guarda ainda reprovava com a medida corrigida, cada porta foi corrigida na receita, e a porta que fica fora da forma de propósito ganhou campo no contrato. Antes de mudar cada receita, a execução da receita de antes (o arquivo de `HEAD`) e a de depois foram comparadas campo a campo pela impressão do neutro (`impressaoDoNeutro`), e a impressão de antes de cada uma batia com a gravada pelo portão.

| Receita | O que mudou | Campos da impressão que mudaram |
| --- | --- | --- |
| `braco-robotico/ombro` | o raio externo da porta `apoio` sai da borda de baixo já subdividida, pela mesma gaiola e a mesma chamada de `subdividirCatmullClark` do passo `subdivisao` (o vértice mais longe do eixo no plano y = 0): 102,845 mm, contra 103,284 mm do ponto mais longe da gaiola; o ponto limite da regra do vinco, (p₋₁ + 4p + p₊₁)/6, daria 102,791 mm, e a malha de dois níveis é a que o anel da cintura toca | só `portas`: a malha e as partes ficam iguais bit a bit |
| `empilhadeira/carcaca` | `apoiosDoPosto.banco.ponto` de 1012,9 para 1012,8 mm (a tampa do motor está em 1012,795 na vertical do ponto) | só `portas` |
| `empilhadeira/banco` (sem mudar o arquivo) | a porta `naTampaDoMotor` do banco segue o apoio da carcaça mais a folga, de 1013,4 para 1013,3 mm | só `portas` |
| `instalacao-solar/suporte-l` | a porta `naHaste` sai da borracha (`extrusao` 108), cuja face de baixo é o plano y = 0, e não do corpo de alumínio, que começa em y = 1,5 | `portas` e `facesDasPortas` |
| `sedan-chassi-e-lataria/acessorios`, `carroceria`, `vidros` | `naLinhaDoOmbro`, `paraAsRodas` e `naCarroceria` declaradas de referência, com o motivo | só `portas` |

A porta de referência é um campo do passo `publicarPorta`, `deReferencia: { motivo }`, geral e sem nome de objeto, com o motivo obrigatório: o motivo vazio, só com espaços, que não é texto, ou o campo que não é objeto ou traz outra chave, é recusado com o passo e o valor. O núcleo guarda o campo na porta só quando ele existe, e as outras portas do acervo saem iguais. `conferirPortasNaForma` não confere a porta de referência contra a forma, e `portasDeReferencia` a lista com o motivo, que a guarda imprime em uma linha por porta. Os testes de `porta-confere-forma.test.js` plantam o plano 20 mm acima do cilindro: como porta comum ele reprova (`porta-fora-do-plano`), como de referência passa e sai listado, e sem motivo é recusado em sete escritas. O teste das portas das partes fixas do braço passou a executar a receita (`executarReceita`), com TOPO, aliases e materiais, como a guarda: com o ombro de antes ele reprova o `apoio` (102,983 mm contra 103,284 mm), e com o de agora passa.

A mudança do apoio do banco quebrou o aceite da etapa `banco` da montagem da empilhadeira, que guarda a pose citada (`tools/modelar/guardas/etapas-do-acervo.test.mjs`: `apoioDoBanco ... 1.0129 → 1.0128`). A etapa foi reaberta com `npm run etapas -- procedural/pecas/empilhadeira/montagem.json --reabrir banco`, citando a decisão da pessoa, e o novo aceite dela espera a pessoa; as outras etapas seguem fixas.

O portão do acervo (`npm run reconstruir -- --acervo --do-zero --comparar=...`) acusou 7 impressões mudadas, as 6 receitas e o banco da empilhadeira, todas pelas portas acima, e as outras 140 bateram. A referência `impressao-do-acervo.json` foi regravada só nessas 7 linhas, com a impressão de cada uma refeita do zero por `reconstruirDoZero`; os passos e as faces de cada uma ficaram os mesmos.

O veredito da guarda nas 147 receitas, de novo pela varredura repartida de `conferirAcervo`, está em `veredito-da-guarda-com-as-portas.json`: 0 reprovações, os mesmos 2 avisos e 10 esperando, e as 3 portas de referência do sedã listadas (430 s). Comparado com `veredito-da-guarda-com-a-medida.json`, só mudaram as 6 receitas, que deixaram de reprovar; as outras 141 saíram iguais, texto por texto.

As imagens do ombro para a pessoa foram tiradas na bancada com o ombro e a porta `apoio` desenhada como um anel vermelho de 2 mm, 0,5 mm abaixo do pé, de `raioExterno - 10 mm` a `raioExterno`, numa peça temporária apagada depois, porque a malha do ombro não muda e a bancada não desenha porta. No recorte de cima, na quina de trás em (-68,1; 0; -77,1) mm, com corte em y = 1 mm, o anel de antes aparece fora do pé, numa faixa de 58 pixels por linha, e o de agora, 2,8 pixels por linha, na borda.

A guarda local da bateria pulava com "nenhuma peça mudou" quando o código dela mudava sem peça mudada. `guardaDoAcervoLocal` (`tools/gates/seletor.mjs`) passou a rodar o acervo inteiro na bateria local quando um arquivo mudado está no fecho dos imports de `guarda-acervo.mjs`, com teste no repositório de ensaio. Em `npm run gates`, ela saiu com "o código dela mudou ('procedural/nucleo/nucleo.js'), roda o acervo inteiro aqui", e rodada à parte passou (`guarda:acervo ok — 137 peça(s) medida(s); 10 planejada(s) esperando a etapa`, 390 s).

Os gates pararam em `rodadas:check`, que reprova 13 partes sem rodada em objeto que o envio mudou: `braco-robotico/ombro-tambor` e `empilhadeira/banco`, cuja assinatura das fontes muda porque importam o ombro e a carcaça, e as 11 partes da `instalacao-solar`, que não têm rodada nenhuma e entram porque o objeto mudou. Rodados um por um, os gates caros deram `recusas:check`, `origens:check`, `build` e `test:rapidos` (614 arquivos, 6766 testes) verdes, e `dossie:check` reprovou: o braço robótico, a empilhadeira, a instalação solar e o sedã mudaram e não têm `DOSSIE.md`. Os dois pedem a pessoa (a declaração `rodadas/sem-rodada.json` com o nome dela, ou rodadas de modelagem, e o dossiê com as seções escritas à mão), e a marca de não juntar fica.

## A mudança só de porta nos gates (2026-12-04)

Pela decisão da pessoa de 2026-12-04 ("não precisa remodelar, por exemplo as \"11 partes da instalação solar\""), `rodadas:check` e `dossie:check` deixam de cobrar rodada e dossiê do objeto cuja mudança é só de porta. A regra mora em `tools/modelar/mudanca-so-de-porta.mjs` e é a mesma para qualquer objeto. A mudança do objeto é só de porta quando todo arquivo que o envio mudou nele é fonte de alguma receita dele (pela `impressaoDasFontes` das rodadas, na base ou agora) ou o registro das etapas, quando as receitas do objeto são as mesmas na base e agora, e quando cada receita cujas fontes mudaram, executada na versão da base e na de agora, dá a mesma impressão do portão (`hashDaImpressao` de `reconstruir.mjs`, que ganhou a opção `sem`) sem os campos `portas` e `facesDasPortas`. A versão da base é tirada com `git archive` para `tmp/mudanca-so-de-porta/`, com o resto do repositório ligado por atalho, e as duas versões rodam com o mesmo código fora do objeto: a comparação isola o que o envio mudou no objeto, e a mudança do núcleo fica com o portão do acervo.

No envio das 6 portas, a regra executou 26 receitas: o ombro do braço robótico, as 19 partes da empilhadeira (todas importam a carcaça), o suporte em L da instalação solar e as 5 partes do sedã (todas importam o `_comum`), com a impressão sem as portas igual dos dois lados em todas. `rodadas:check` saiu com "só de porta, sem rodada" para os quatro objetos e `dossie:check` com "o dossiê não é cobrado" para eles.

| Execução da regra nos 4 objetos | Tempo |
| --- | --- |
| do zero, sem cache (`cache: false`) | 415 s |
| com o cache por prefixo frio (`tmp/cache-por-prefixo/`, 820 MB gravados) | 290 s |
| com o cache por prefixo quente (`rodadas:check`) | 105 s |
| com as impressões guardadas pela assinatura das fontes (`dossie:check` logo depois) | 11 s |

As duas execuções de uma receita dividem o cache por prefixo, e a impressão de cada lado fica guardada em `tmp/mudanca-so-de-porta/impressoes/` pela assinatura das fontes (`assinaturaConfiavel`: a receita, o que ela importa, o núcleo, o `package-lock.json` e o Node). No CI, que começa frio, a regra custa de 290 a 415 s no primeiro dos dois gates nos envios que mudam esses objetos, e nada no envio que não muda objeto.

Os testes de `mudanca-so-de-porta.test.mjs` plantam num repositório de ensaio um objeto de duas partes sem rodada: a porta que sobe 10 mm sem mudar a malha é só de porta e nenhum dos dois gates cobra; a porta com o cubo de 0,10 para 0,11 reprova pelo motivo e cobra as duas partes; a malha mudada noutra parte reprova pelo objeto; a `montagem.json` mudada reprova e o registro das etapas não; a receita nova, o objeto novo e a receita que não importa não são só de porta. Os mutantes, cada um rodado contra os testes: a isenção desligada em `rodadas:check` derruba 1 teste, e em `dossie:check` também 1; a impressão que não compara nada derruba 2; a impressão com as portas dentro derruba 3; a regra que aceita qualquer arquivo mudado derruba 1. Nos testes antigos dos dois gates, a mudança de exemplo que só acrescentava comentário, ou trocava o parâmetro de `caixa`, operação que não existe, deixou de ser cobrada, e passou a mudar a malha.

A etapa `banco` da empilhadeira, reaberta porque a porta desceu 0,1 mm, foi refixada sem imagem nova pelo comando de etapas, com o aceite humano e a pessoa citada no `por`:

```
npm run etapas -- procedural/pecas/empilhadeira/montagem.json --fixar banco --aceite-humano --por 'a pessoa, 2026-12-04: Sim, pode seguir assim, o ombro ficou aprovado. Mas realmente, não precisa remodelar, por exemplo as "11 partes da instalação solar"'
```

Todas as etapas da empilhadeira ficaram fixas, e `etapas-do-acervo.test.mjs` passou (12 testes).

Com as duas mudanças, `npm run gates` fechou verde na bateria local: 31 de 36 gates, com 5 para o CI, `guarda:acervo` com 137 peças medidas em 418 s, `rodadas:check` em 24,7 s e `dossie:check` em 23 s (as impressões já guardadas). A main não tinha andado desde a base `77c2557e`, e a marca de não juntar do commit `03c6e78a` foi tirada num commit novo, sem reescrever o histórico.

## A revisão adversarial da mudança só de porta e da medida (2026-12-04)

A revisão adversarial da entrega acima achou nove furos, e cada um foi corrigido com teste de defeito plantado que falha com o código de antes, rodado de novo com a correção revertida.

A isenção só de porta comparava só a impressão do neutro, e a receita que mudava a porta junto com os critérios de reprovação do `PLANO`, os `contatos`, a descrição do `meta`, o texto do `TOPO` ou um alias passava por só de porta. A regra passou a comparar também os dados da receita fora de `PASSOS` (`dadosDaReceita`): cada campo do objeto da receita, com os getters lidos, e cada dado que o módulo exporta, serializados em ordem fixa, fora o `PASSOS` e o `PARAMS`, que são a entrada da execução e cujo efeito a impressão do neutro confere. O `PARAMS` fica fora porque a correção de porta da carcaça da empilhadeira muda a tabela (o ponto do apoio do banco) sem mudar a malha. O teste muda cada um dos cinco dados junto com a porta, com a malha igual, e cada um reprova com o campo no motivo; com a comparação dos dados desligada, o teste cai.

O registro das etapas era isento por inteiro, e um aceite forjado no envio passava. Agora a mudança nele só vale como refixação (`refixacaoSoDePorta`): os eventos da base ficam iguais e na ordem, e cada evento novo é a reabertura de uma etapa aceita ou o aceite logo depois dela, com a mesma forma, os mesmos parâmetros, juntas, portas citadas e anteriores do aceite anterior, os mesmos defeitos aceitos e sem origem de migração; mudam só a pose e a interface das portas citadas. Como a montagem não pode mudar num envio só de porta e a forma é a mesma, a pose só muda pela porta, e a guarda das etapas confere o aceite novo contra a medida de agora. A refixação do banco da empilhadeira passa pela regra. O teste planta o aceite de outra forma depois da reabertura, o aceite sem reabertura, o defeito novo aceito, a origem de migração, outra porta citada, o evento da base mudado ou apagado, a reabertura de etapa não aceita, outro tipo de evento e o registro que entra no envio; com a conferência desligada, o aceite forjado passa e o teste cai.

Na medida de porta (`porta-confere-forma.js`), três regras aceitavam demais. O cilindro com o centro fora da peça valia pela ponta da faixa encostada na face mesmo com a faixa inteira no ar; agora um trecho da faixa maior que a tolerância tem de cair dentro da extensão da origem ao longo do eixo, com um vértice da origem no raio declarado dentro dele. O furo pela boca aceitava qualquer anel da boca que chegasse ao raio (nos degraus de 10, 12 e 14 mm, os três); agora o raio declarado tem de ser o da parede, o menor raio da origem dentro da faixa declarada, fora o vértice no eixo, e só 10 mm passa no chanfro raso, no chanfro de 12 mm de fundura e nos degraus. O plano pela reta da normal aceitava a face íngreme em qualquer altura e com a normal em qualquer sentido; agora a face atravessada tem de ter a normal de fora a até 60 graus da declarada, no mesmo sentido, e a rampa de 45 graus segue passando. Com o arquivo de antes, os três testes novos caem.

A porta de referência aceitava qualquer forma, e nada conferia o encaixe que a usa. O núcleo passou a recusar `deReferencia` fora de `forma: 'plano'`, e a guarda das etapas, onde a montagem já é resolvida, lista os encaixes (`posicoes`) com porta de referência de um dos lados e reprova o que não sai com a pose identidade contra a porta oposta (`encaixesDeReferencia`, tolerância de 1e-7). Os três do sedã saem com desvio 0 (`acessoriosNaOsAcessorios`, `rodasNaAsRodas`, `vidrosNaOsVidros`), e o teste do acervo passou a exigir os três. Numa montagem de ensaio de duas caixas, o plano repetido nos dois lados passa e o plano deslocado 5 mm reprova com desvio de 5 mm; com a conferência desligada, o teste cai.

A bateria local rodava o acervo inteiro quando mudava qualquer arquivo do fecho dos imports da guarda (383 arquivos, o núcleo inteiro), contra a decisão de 2026-10-28 de deixar o pesado para o CI. Agora o acervo inteiro roda só quando muda o código da guarda (`guarda-acervo.mjs` e os módulos de `tools/modelar/guardas/` que ela importa: `origem-dos-contornos.mjs` e `guarda-referencial.mjs`) ou a medida de porta; o núcleo fica com o portão do acervo e o CI. Com o seletor de antes, o teste que muda só o núcleo cai.

Os dois gates perguntavam a isenção por todo objeto mudado antes de saber se havia o que cobrar. Agora `rodadas:check` pergunta só pelo objeto que tem parte acusada sem contar as etapas (`acusacaoSemRodada`, que não mede a montagem) e mede o fluxo só do que não é isento, e `dossie:check` pergunta só pelo objeto que ficaria sem dossiê ou com seção por escrever (`problemasDoEnvio`). A cópia da base é a de todos os objetos do envio, para os dois gates acharem as mesmas impressões guardadas, e a pergunta roda com uma trava em `tmp/mudanca-so-de-porta/.trava`, de modo que os dois gates frios em paralelo não executam as mesmas receitas: o segundo espera e lê as impressões do primeiro. Só quem tem a trava apaga as cópias de outras bases; antes a cópia nova apagava as outras sem trava. Os mutantes, cada um contra os testes: a pergunta de `dossie:check` por todo objeto (o objeto com dossiê executa 2 receitas em vez de 0), a trava desligada (3 testes caem, os dois gates ao mesmo tempo executam 4 receitas em vez de 2) e a limpeza de antes (a cópia de outra base some com a trava de outro processo vivo).

| Custo, medido com a pergunta contada (`execucoesFeitas`) | Antes | Depois |
| --- | --- | --- |
| envio de ensaio que muda a malha e registra a rodada da parte mudada, os dois gates | 0 execuções (a rodada é arquivo de fora das receitas e a regra parava antes de executar) | 0 execuções |
| envio de ensaio que muda só a porta de um objeto com `DOSSIE.md`, `dossie:check` | 2 execuções | 0 execuções |
| envio atual, `rodadas:check` com as impressões apagadas e o cache por prefixo quente | 97,2 s | 98,7 s, 52 execuções (as 26 receitas dos 4 objetos, que têm todos parte acusada sem rodada) |
| envio atual, `dossie:check` logo depois | 1,3 s | 1,3 s, 0 execuções |

No envio atual os quatro objetos são cobrados pelos dois gates sem a isenção, e por isso a pergunta executa o mesmo que antes; os dois gates seguem passando, com os quatro objetos isentos e o motivo com os dados fora de `PASSOS`. A primeira medida do envio atual com o código novo deu 284 s, com o cache por prefixo esvaziado pelas execuções do sedã feitas no meio; o par de 97,2 s e 98,7 s foi tirado em seguida, nas mesmas condições.

O veredito da guarda nas 147 receitas, de novo pela varredura repartida de `conferirAcervo`, com a medida de porta revista, saiu igual byte a byte a `veredito-da-guarda-com-as-portas.json`: 0 reprovações, os mesmos 2 avisos, os 10 esperando e as 3 portas de referência do sedã (406 s).

## O custo fixo por fase, antes das fatias 4 e 7 (2026-12-04)

Pela decisão da pessoa de atacar primeiro o custo fixo, a medida veio antes de qualquer mudança. A cópia da lataria pesada foi montada em `/dev/shm` como a da troca pequena: a árvore deste ramo em `ed246d70` (`git archive`), com a diferença de `procedural/` e `src/` entre a base comum `7bec7a1e` e `costura-do-vao` `2fe55c8d` aplicada por cima (aplicou limpa) e `npm ci` nela. As fases saíram de marcas de tempo pela pré-carga `--import`, postas só na cópia (`globalThis.__fase` nas etapas que as três ferramentas já anunciam e em seis pontos da ativação), e o tempo do processo inteiro, do comando ao resultado. Cada comando rodou num processo novo, partindo do estado aquecido da receita original, e a troca do pisca é a de `ponta.cimaMm` de 14 para 15, desfeita e reaquecida entre um comando e o seguinte. O `descrever` sem mudança saiu igual ao gravado, menos o tempo do passo no aviso da chapa inteira, como antes. Os números são de uma rodada cada, com a máquina dividida com outros agentes (carga média de 1,4): o `descrever` sem mudança deu 51,7 s, contra 40,0 s na medida da véspera.

| Fase | `descrever` sem mudança | guarda sem mudança | captura sem mudança | `descrever` pisca | guarda pisca | captura pisca |
| --- | --- | --- | --- | --- | --- | --- |
| total, do comando ao resultado | 51,7 s | 50,4 s | 48,9 s | 85,4 s | 89,9 s | 92,6 s |
| subida do Node e import das ferramentas | 0,4 s | 0,3 s | 0,3 s | 0,3 s | 0,4 s | 0,2 s |
| import da receita | 0,1 s | 0,1 s | 0,1 s | 0,1 s | 0,1 s | 0,1 s |
| geração dos passos (`PASSOS`) | 0 (disco) | 0 (disco) | 0 (disco) | 23,5 s | 25,2 s | 24,4 s |
| execução, ou leitura da execução guardada | 2,5 s (leitura) | 2,1 s (leitura) | 2,2 s (leitura) | 13,7 s | 14,6 s | 14,8 s |
| medidas do `descrever`: as partes e as relações por sólido (`descreverPeca`) | 24,4 s | 23,7 s | | 24,5 s | 25,4 s | |
| medidas: réguas de malha, dobra e vinco | 5,4 s | 5,2 s | | 5,3 s | 5,2 s | |
| medidas: contatos entre as partes | 10,8 s | 10,7 s | 0 (cache) | 10,4 s | 10,6 s | 17,8 s (com a releitura da execução) |
| medidas: vãos e formas prometidas | 7,8 s | 8,2 s | | 7,7 s | 7,7 s | |
| ativação: caixas, portas e materiais | | | 0,5 s | | | 1,3 s |
| ativação: `TOPO`, impressão da receita e o neutro em texto (129 MB) | | | 15,6 s | | | 2,1 s |
| servidor do Vite | | | 0,2 s | | | 0,4 s |
| abertura do navegador | | | 0,5 s | | | 0,6 s |
| carga da página e ponte da bancada | | | 4,1 s | | | 4,0 s |
| o modelo entra na cena (o neutro lido e montado na página) | | | 14,9 s | | | 15,7 s |
| leitura do estado da bancada | | | 6,6 s | | | 7,2 s |
| página assentar, câmera, enquadramento, foto e gravação | | | 3,7 s | | | 3,5 s |

Onde está o que se chamava de custo fixo. No `descrever` e na guarda são as medidas, 48 s, e não a subida: o import das ferramentas e da receita fica em meio segundo e a leitura da execução guardada (a desserialização de uns 90 MB) em 2 a 2,5 s. No perfil de CPU do `descrever` sem mudança (`--cpu-prof`), as relações por sólido entre pares de partes (`relacaoConfirmadaPorSolido`) levam 15,8 s inclusivos, a auditoria dos pares de contato 12,5 s, as formas prometidas 6,3 s (5,6 s na topologia) e o coletor de lixo 11,9 s; tudo isso é por parte ou por par de partes. Na captura sem mudança, 15,6 s vão à ativação, dos quais 8,4 s são a primeira leitura do getter `TOPO` quando os passos vêm do disco (medida isolada; com os passos gerados no mesmo processo ela sai em 0,04 s, porque a derivação já correu) e 1,9 s o neutro em texto, de 129 MB, que a página lê e monta em 14,9 s; a leitura do estado da bancada leva mais 6,6 s, e o servidor, o navegador e a página, 4,8 s. Na troca do pisca a captura não paga o `TOPO`, já derivado pela geração, mas mede os contatos de novo (17,8 s, com a releitura da execução que a ativação acabou de gravar).

A geração dos passos com a tabela mudada não se aproveita no mesmo processo. Num processo que já gerou os passos da receita original (23,3 s), a cópia com `ponta.cimaMm` 15 gerou os dela em 23,4 s, e a original de novo em 11,5 s: o que a receita guarda entre leituras vale só para os mesmos argumentos, e um residente não encurta a geração da troca do pisca.

O que as fatias 4 e 7, como estão escritas, alcançam na troca do pisca. O produto guardado pela impressão do neutro zera o comando sem mudança, mas na troca o neutro muda e as medidas inteiras (48 s) voltam a rodar; só caem com a memória por parte e por par, chaveada pela impressão de cada parte, que é o item da guarda e dos contatos incrementais da fatia 9. O residente tira da captura o servidor, o navegador, a página, o neutro em texto, o modelo inteiro na cena e o `TOPO` (23 s na troca do pisca e 35 s sem mudança, mais o que cair dos 7 s da leitura do estado), e a releitura da execução na medida de contatos, que passa a ser a mesma medida do `descrever`. A geração, de 23 a 25 s por comando em qualquer mudança da receita, fica: sozinha passa da meta de uns 21 s para a troca do pisca no fim do plano, e nenhuma das fatias de 2 a 7 a reduz.

| Troca do pisca, projeção | Hoje | Com as fatias 4 e 7 como escritas | Com a memória por parte e por par junto | Com isso e a execução da fatia 5 (2 a 5 s) |
| --- | --- | --- | --- | --- |
| `descrever` | 85,4 s | uns 85 s | uns 42 s | uns 30 s |
| guarda | 89,9 s | uns 89 s | uns 43 s | uns 31 s |
| captura | 92,6 s | uns 55 s | uns 44 s | uns 33 s |

## O `TOPO` guardado em disco com os passos (2026-12-04)

Pela decisão da pessoa sobre a nova ordem, o primeiro item foi o `TOPO`: `receitaLida` passou a tratar o getter `TOPO` como trata `PASSOS`, guardado pelo texto de `PARAMS` e, com a assinatura das fontes, em `tmp/cache-de-medida/`. O teste de `importar-receita-passos-em-disco.test.mjs` prova que o segundo processo não deriva o `TOPO`, que o zero negativo volta igual e que a tabela mudada deriva de novo; sem o `TOPO` na lista, ele acusa duas derivações onde espera uma. Medido na mesma cópia, a captura sem mudança, do comando ao resultado:

| Medida | Antes | Depois |
| --- | --- | --- |
| captura sem mudança | 50,5 s | 42,5 s e 39,6 s |
| ativação: `TOPO`, impressão e neutro em texto | 14,9 s | 2,6 s e 2,3 s |

A imagem saiu igual byte a byte à de antes, e o `descrever` igual ao gravado, menos o tempo do passo no aviso da chapa inteira. Na troca do pisca o `TOPO` já sai derivado da geração dos passos, e nada muda.

## A memória das medidas por parte e por par (2026-12-04)

Cada medida por parte ou por par do `descrever` passou a ser guardada sob a chave do conteúdo das partes que ela lê (`src/autoria/memoria-das-medidas.js`, com o armazém em disco de `tools/modelar/armazem-das-medidas.mjs`, um arquivo por receita em `tmp/cache-de-medida/`). A chave da parte é o nome e cada face dela, na ordem do neutro, com o id, os ids dos vértices e as coordenadas bit a bit; a do par leva as chaves das duas partes, os nomes e a tolerância; e toda chave leva a versão do código das medidas, que é a assinatura de `contatos-da-peca.js`, `descrever-partes.js`, `forma-da-parte.js`, `contato-de-solidos.js`, da própria memória e do que eles importam. Entram o sólido preparado (só o resumo: a caixa, se fecha, o motivo de inconclusivo; os triângulos são preparados só quando um par não guardado os pede), a auditoria do par, o atravessamento, a distância, a forma da parte (a topologia) e a assinatura geométrica da parte. O `descrever` e a guarda com o cache, e a medida de contatos da captura, usam o armazém; o gate do acervo inteiro roda sem ele. Na troca do pisca só a `setaDianteira` muda de chave, com ou sem os ids, conferido nas duas execuções.

As provas são de `src/autoria/memoria-das-medidas.test.mjs` e `tools/modelar/armazem-das-medidas.test.mjs`. Cada uma foi vista falhar com o defeito plantado: a chave sem as coordenadas reprova a parte mudada que não é remedida, o par que encosta depois de o vizinho mudar e a chave por bit; a chave do par sem a do vizinho reprova o par cujo vizinho mudou (com as caixas ainda se tocando, porque com o vizinho longe a caixa já descarta o par e o teste não via o defeito); e a chave sem a versão reprova o armazém de outra versão que serve a medida guardada.

A linha de base foi tirada de novo com a máquina parada, cada comando sozinho e a carga anotada antes de cada um (média de 1,2 a 2,2 com só o comando rodando, `nproc` 4: o próprio Node e o Chromium usam mais de um núcleo). A medida anterior, de 51,7 s no `descrever` sem mudança, também foi tirada com um comando por vez, sem outro processo meu em paralelo, e a diferença para os 45,4 s de agora fica sem causa conhecida; a atribuição a outros agentes não tinha prova. Antes é o código do item do `TOPO` (`ddfc0069`) e depois o desta entrega, na mesma cópia, com a mesma sequência de comandos.

| Medida | Antes | Depois | Medidas do `descrever` antes e depois |
| --- | --- | --- | --- |
| `descrever`, sem mudança | 45,4 s | 8,3 s | 42,9 → 5,7 s |
| guarda, sem mudança | 45,6 s | 8,0 s | 43,0 → 5,5 s |
| captura, sem mudança | 34,0 s | 34,3 s | contatos do cache nos dois |
| `descrever`, pisca | 88,8 s | 57,1 s | 49,2 → 15,3 s (a `setaDianteira` medida pela primeira vez) |
| guarda, pisca | 91,6 s | 46,7 s | 48,9 → 6,7 s (o estado do pisca já medido pelo `descrever`) |
| captura, pisca | 100,7 s | 81,5 s | contatos 17,9 → 2,5 s |

O que sobra nas medidas sem mudança são as réguas de malha e de dobra e vinco (uns 5 s), que leem a peça inteira e a receita e ficaram fora da memória, e a leitura da execução guardada (2 s). A saída do `descrever` e a da guarda saíram iguais às de antes nos dois estados, menos o tempo do passo no aviso da chapa inteira, e o `descrever` da troca do pisca com a memória saiu igual ao `--sem-cache`; as imagens da captura saíram iguais byte a byte às de antes, nos dois estados.

## A geração dos passos em paralelo: medida, sem mudança (2026-12-04)

Antes de mudar a geração, cada chamada de `conformarNaChapa` e de `gaiolaPorRede` na geração dos passos da lataria pesada foi medida na cópia, com as duas funções embrulhadas só lá (o tempo, e o resumo dos argumentos pela serialização exata e, quando ela recusa, pela do V8), num processo para a receita original e noutro para a troca do pisca. A geração inteira levou de 22,4 a 25,9 s, e nela há só oito chamadas: duas de `gaiolaPorRede`, uma de 7,2 a 8,1 s (a rede da chapa) e outra de 30 ms, e seis de `conformarNaChapa`, de 1,2 a 2,0 s cada, 8,6 s somadas. O resto, uns 6 s, é o código da própria receita.

O que isso diz do paralelo. As seis chamadas de `conformarNaChapa` recebem cada uma a malha da chapa inteira (31 MB pela serialização do V8, com os `Map` do estado), que um fio de trabalho teria de copiar, e só rendem em paralelo se a receita as fizer juntas, o que pede reescrever o gerador da lataria, que mora no ramo `costura-do-vao`; com quatro núcleos, o ganho máximo é de uns 6 s de 23 s. A chamada grande de `gaiolaPorRede` é uma só, e a rede dela leva uma função de superfície (`retalhos[0].superficie`), que não passa a outro fio; ela só se divide por dentro, em `gaiola-por-rede.js`, que o mesmo ramo muda em 576 linhas. Guardar o resultado pelos argumentos, entre comandos, também não serve à troca do pisca: a chapa leva os recortes do pisca (`recortesDoPiscaNaChapa`), e as seis chamadas de `conformarNaChapa` recebem argumentos diferentes depois da troca. O item ficou na medida, e o que ele pede (o gerador da lataria e os dois arquivos do núcleo, todos mudados em `costura-do-vao`) depende da pessoa.

## `obterPeca`, o produto guardado e o residente (fatias 4 e 7, 2026-12-04)

`obterPeca(alvo, produtos)` (`tools/modelar/obter-peca.mjs`) devolve o neutro, a descrição do `descrever`, o veredito da guarda e os contatos de uma peça, e o `descrever`, a guarda com nomes e o residente pedem os produtos por ela. A descrição e o veredito ficam guardados (`produto-guardado.mjs`) sob a assinatura das fontes da receita tirada na importação, o conteúdo de cada arquivo da pasta do objeto, a versão do código das ferramentas e as opções; a receita com `REFINA`, que lê arquivos de fora da pasta, não tem o produto guardado, e a chave é tirada de novo antes de gravar. A execução de uma receita é uma só por processo (`executarReceitaGuardada` guarda a última na memória), e a guarda pede ao `descrever` a medida sem o produto, porque confere o neutro dele. O residente (`npm run residente -- --iniciar`, `tools/modelar/residente.mjs`) atende os três comandos por um soquete local cujo nome leva o caminho da cópia e a versão do código; ele recusa o pedido e encerra quando o código dele muda no disco ou quando um arquivo que a receita importa mudou depois de carregado, encerra sozinho depois de 20 minutos sem pedido e com `--parar`, e mantém abertos o servidor, o navegador e a página da bancada. Os testes de `residente.test.mjs` foram vistos falhar com a conferência da versão tirada (o comando de outro código e o código mudado no disco eram atendidos) e com a ociosidade tirada (o residente não encerrava).

Medido na cópia da lataria pesada, cada comando sozinho, com a carga anotada antes de cada um (de 1,2 a 2,0 com o comando rodando). O comando sem mudança vem das suítes de antes e depois; a troca é para um valor de `ponta.cimaMm` nunca medido (17 sem o residente e 16 com ele), no fluxo de um agente: o `descrever`, a guarda e a captura, um depois do outro, na mesma troca.

| Medida | Com a memória das medidas | Com o produto guardado | Com o produto e o residente |
| --- | --- | --- | --- |
| `descrever`, sem mudança | 8,3 s | 0,45 s | 0,37 s |
| guarda, sem mudança | 8,0 s | 0,42 s | 0,53 s |
| captura, sem mudança | 34,3 s | 35,3 s | 7,2 s (a página aberta, só a vista trocada) |
| `descrever`, troca nova | 57,1 s | 53,1 s | 62,1 s |
| guarda, logo depois | | 7,7 s | 6,9 s |
| captura, logo depois | | 34,3 s | 29,5 s |

Na troca, o `descrever` paga a geração dos passos (22,5 s sem o residente e 27 s nele), a execução do ponto guardado (15,6 s e 18,2 s) e as medidas da `setaDianteira` (14,5 s e 16,5 s); o residente não encurta nenhuma das três, e a geração e a execução saíram mais lentas nele, com a memória que ele segura (os módulos das receitas, as execuções e a página). Na captura, ele tira a subida do servidor e do navegador e a abertura da página (uns 5 s), mas a página monta de novo o modelo inteiro (13,6 s) e lê o estado (6,4 s): mandar à página só as partes que mudaram, e a troca de material como atualização de material, não entrou, e é o que falta para a captura da troca cair para perto de 10 s.

As invariantes. O portão do acervo (`npm run reconstruir -- --acervo --do-zero --comparar=...`) deu "as 147 impressões batem com as gravadas". O veredito da guarda nas 147 receitas, pela varredura repartida de `conferirAcervo`, saiu igual byte a byte a `veredito-da-guarda-com-as-portas.json` (679 s, com os gates de outra sessão rodando ao lado no começo). Nos dois fluxos, a imagem da captura saiu igual byte a byte à da captura sem o residente e com `--sem-cache` no mesmo estado, e o `descrever` igual ao `--sem-cache`, menos o tempo do passo no aviso da chapa inteira; a saída do `descrever` e da guarda sem mudança, pelo produto guardado e pelo residente, saiu igual à de antes.

## A revisão adversarial do residente (2026-12-04)

A revisão dos commits de `ed246d70` a `cb7eec74` achou sete pontos, e cada correção foi vista falhar com o defeito plantado de volta (a correção revertida por cópia de segurança e o teste rodado).

| Ponto | Correção | Teste e defeito plantado |
| --- | --- | --- |
| o residente servia a página da bancada com o código velho: a versão seguia só o que o Node importa, e o Vite roda sem recarga | a versão cobre todo arquivo de código, estilo e página de `src/` e de `tools/bancadas/` (menos testes e `out/`), a configuração do Vite e as páginas da raiz (557 arquivos) | `residente.test.mjs`: o arquivo só da página muda a versão, e a saída da captura não; sem a página na versão, falha. Na cópia de trabalho, a reprodução da revisão (a cor de fundo de `criar-ambiente.js` trocada com o residente vivo) deu pelo comando o mesmo hash da captura sem residente, `19612c78…`, porque o comando calcula a versão nova e não acha o residente velho |
| a guarda com várias peças conferia só a receita da primeira | `recusaDoPedido` confere cada peça do pedido | a segunda receita com o import mudado depois de carregada recusa; conferindo só a primeira, falha |
| o residente não recebia o ambiente de quem chama | o pedido leva o ambiente, e o residente recusa quando ele difere numa variável que o código dele ou a receita de uma das peças lê | `ZZ_ALT=1` numa receita que lê a variável recusa, e a variável do código também; sem a comparação, ou sem mandar o ambiente, falha |
| `--sem-cache` era ignorado com a abertura compartilhada | a sessão e os pares de contato da abertura só servem com o cache; sem ele, a ativação e a medida rodam de novo, e a sessão velha sai | `olhar-bancada.test.mjs`: três capturas, a última com `--sem-cache`, dão duas ativações e duas medidas; com o reaproveitamento de antes, uma |
| a etiqueta da medida do sólido era enumerável | não enumerável; `solidosPorParte` copia os descritores | a cópia rasa não leva a etiqueta; enumerável, falha |
| a chave do produto guardado não via a referência do plano fora da pasta do objeto | cada candidato de `PLANO.referencias` fora da pasta entra com o conteúdo ou a falta dele | `produto-guardado.test.mjs`: a referência mudada e a apagada mudam a chave; sem elas, falha |
| `tmp/cache-de-medida/` crescia sem limite com as receitas de teste | a primeira gravação de cada processo numa pasta apaga o arquivo de mais de 7 dias e o `.parcial` de mais de uma hora, e acima de 1 GB os mais velhos | `limpar-cache-de-medida.test.mjs`: sem a idade, dois falham; sem o teto, um |

O teste da execução guardada de `entrada-de-medida.test.mjs` (o formato de antes não serve) falhava desde `d04bf530`, porque a segunda leitura vinha da execução guardada na memória do processo; ele passou a esquecê-la antes de ler o disco. O `npm run gates` daquele envio não o rodou. Os 103 arquivos `x.esboco.json.*`, os `mal.mjs.*` e o `medidas-ok.*` que os testes deixaram na pasta foram apagados.

## A malha por diferença na página da bancada (2026-12-04)

Pela decisão da pessoa de seguir com a malha por diferença, a página que a abertura compartilhada da captura deixa aberta (o residente, e as várias capturas de uma chamada) recebe da sessão nova da mesma peça só o que mudou. A ativação grava o neutro em arquivos binários por parte (`src/bancada/sessao/neutro-por-partes.js`), com o nome pelo conteúdo, numa pasta `partes/` ao lado das sessões: as faces da parte em texto exato e as coordenadas em `Float64Array`; uma cabeça por neutro leva os outros campos e a ordem de inserção das faces e dos vértices; e o campo grande (`procedencia`, 55 MB em texto na lataria, `origens` e `chapas`) vai a um arquivo próprio, que a página lê só quando alguém o pede (a visão de curvatura). A página guarda as partes lidas pela chave e lê só as de chave nova; o adaptador (`adaptarThree` com a memória da página) junta as partes que dividem vértice num grupo, guarda a triangulação e as normais de cada grupo pela chave das partes dele e monta de novo, na ordem de sempre das faces, só os lotes e os materiais, de modo que a troca só de material não refaz a triangulação. A sessão nova entra pela ponte como numa página nova (`carregarPayloadSessao(payload, { comoNova: true })`): a peça é encaixada no estúdio e enquadrada de novo, a leitura periódica da sessão para na página da captura, que a aplicava em dobro, e a camada de edição da peça inteira só se arma quando usada (a topologia dela custava uns 4 s a cada peça que entrava).

O portão é a imagem da captura pelo residente, a primeira depois da mudança, igual byte a byte à da captura sem residente e à de `--sem-cache` no mesmo estado. Num ensaio de três cubos: sem mudança, troca de forma (um cubo deslocado), troca só de material, parte removida e parte acrescentada, nas vistas isométrica e frontal, todas iguais. Na lataria pesada (a captura do pisca isolado de frente): sem mudança, troca de forma (`ponta.cimaMm` 19), a volta ao original e troca só de material (a cor do âmbar), todas iguais. A primeira versão desta entrega saía diferente na troca de forma do ensaio (15 pixels de borda, até 8 níveis): a página reaproveitava o encaixe no estúdio da peça de mesmo nome e preservava a câmera, e a sessão nova passou a entrar como peça nova.

Os testes de `malha-por-diferenca.test.js` foram vistos falhar com o defeito plantado: a parte guardada pelo nome, e não pelo conteúdo, não era lida de novo (dois falham, o da parte mudada e o da removida); o material guardado pelo nome deixava a cor velha; a sessão nova barrada pelo resumo do payload já aplicado, ou preservando a câmera, não entrava como nova. Na cena, só na cópia: sem refazer o encaixe, a troca de forma do ensaio saiu diferente da captura sem residente; e sem tirar a peça anterior da cena, a parte removida ficou e a imagem saiu diferente.

Medido na cópia da lataria pesada, com o residente aberto e cada captura sozinha (carga de 1,2 a 2,1 antes de cada uma), a captura logo depois da troca, do comando ao resultado, com o código de antes (`8b3217f0`) e o desta entrega:

| Captura logo depois da troca | Antes | Depois | A parte da página antes | A parte da página depois |
| --- | --- | --- | --- | --- |
| troca de forma (o pisca) | 77,8 s | 61,5 s | 26,9 s (abrir 3,3, o modelo 13,6, o estado 6,7) | 11,8 s (mandar as partes 6,1, o estado 5,3) |
| troca só de material (o âmbar) | 47,1 s | 30,7 s | 26,4 s | 9,9 s |

Na página, a leitura das partes leva 0,5 a 0,7 s (uma parte lida na troca de forma, nenhuma na de material) e o adaptador 0,6 a 0,7 s (27 dos 29 grupos da memória na de forma, todos na de material). O resto da captura é a geração dos passos (12,5 a 24,5 s) e a execução (4 a 17 s), que não são desta entrega, e uns 5 s de desenho da página antes da foto, que acontecem com ou sem mudança (a captura sem mudança com a página aberta leva 6,1 s).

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
| as 9 portas novas são erro da receita | cada porta medida na peça executada: o raio das faces da origem no plano, a vertical pelo ponto do plano, a altura da origem | 5 portas em 3 receitas eram erro da medida (furo medido como anel, centro fora da faixa, plano na face curva); 6 receitas têm a porta errada | descartada: a medida foi corrigida |
| o cilindro interno é sempre a boca de um furo | a regra só da boca no acervo | reprovou os dois poços das rodas da carcaça, cuja face no plano fica dentro do círculo | descartada: vale a boca ou o fundo do poço |
| a porta `apoio` do ombro vale pelo ponto limite da borda viva | o raio da gaiola, o do ponto limite (`limitesDaGaiola`) e o da malha de dois níveis no plano y = 0 e até 10 mm acima | 103,284, 102,791, 102,845 e 102,983 mm; a guarda passa com o limite e com a malha | descartada: vale a malha subdividida, que é a que a peça tem |
| a mudança só de porta se prova executando as receitas tocadas na base e agora, sem custo alto nos gates | as 26 receitas dos 4 objetos do envio, sem cache, com o cache por prefixo e com a impressão guardada pela assinatura das fontes | 415 s, 290 s frio, 105 s quente e 11 s no segundo gate; as 26 impressões sem as portas iguais | ficou |
| a impressão do neutro sem as portas basta para provar que a mudança é só de porta | os dados fora de `PASSOS` (critérios, contatos, descrição, TOPO, alias) mudados junto com a porta, com a malha igual, num repositório de ensaio (revisão adversarial) | os cinco passavam por só de porta | descartada: entrou a comparação dos dados fora de `PASSOS` e `PARAMS` |
| o custo fixo de uns 35 s por comando está na subida (import, servidor, navegador) | marcas de fase nas três ferramentas, sem mudança e com a troca do pisca, numa cópia da lataria pesada | a subida soma menos de 6 s; no `descrever` e na guarda o custo são as medidas por parte e por par (48 s), e na captura a ativação (`TOPO` e o neutro em texto) e o modelo inteiro na página | descartada: o que é fixo de verdade é o comando sem mudança; na troca, as medidas e a página são por parte |
| o residente encurta a geração dos passos da troca do pisca | a cópia da receita com `ponta.cimaMm` 15 gerada num processo que já gerou a original | 23,4 s contra 23,3 s da primeira geração; a original de novo, 11,5 s | descartada: a geração com outra tabela não se aproveita no mesmo processo |
| a geração dos passos da lataria cai pela metade com `conformarNaChapa` e `gaiolaPorRede` em paralelo | cada chamada das duas medida na geração, com o resumo dos argumentos, na receita original e na troca do pisca | 8 chamadas: a rede da chapa, uma só, 7,2 a 8,1 s, e seis `conformarNaChapa` de 1,2 a 2,0 s com a chapa inteira (31 MB) como argumento; os argumentos mudam todos na troca do pisca | descartada como está: rende no máximo uns 6 s de 23 s e pede o gerador e os dois arquivos do núcleo do ramo `costura-do-vao` |
| o residente encurta a troca de forma no `descrever` | o fluxo de um agente na troca do pisca para um valor nunca medido, com e sem o residente, na mesma cópia | 62,1 s com ele contra 53,1 s sem ele: a geração e a execução não se aproveitam e saem mais lentas no processo que segura a memória | descartada para o `descrever`; o residente rende na captura sem mudança (35,3 s para 7,2 s) |
| a página aberta que recebe a sessão nova da mesma peça desenha como uma página nova | o portão no ensaio de três cubos, a captura pelo residente contra a sem residente, na troca de forma | 15 pixels de borda diferentes: a página reaproveitava o encaixe no estúdio e preservava a câmera da peça de mesmo nome | descartada: a sessão nova entra como peça nova, e o portão passou em todos os estados |
