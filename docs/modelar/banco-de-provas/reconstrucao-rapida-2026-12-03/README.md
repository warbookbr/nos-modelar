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

## Tentativas

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| o raio testa cada triângulo da pele contra cada consulta, e é a maior parte da geração da lataria | perfil de CPU da geração, `npm run reconstruir -- carro-quadrado/lataria --do-zero --perfil=<pasta>` numa cópia do ramo `costura-do-vao` | `primeiro` com 56% do tempo próprio da geração (18,0 de 32,1 s) | ficou |
| a grade nos eixos em que a direção é nula descarta exatamente o que a caixa do triângulo já descartava, e o resultado fica igual bit a bit | grade com margem do dobro da folga da caixa e os candidatos em ordem de índice; comparação com a varredura inteira em 900 raios sorteados e o acervo inteiro pelo portão | impressão igual nas 147 receitas e na lataria do carro; geração da lataria de 36,5 s para 16,5 s e de 42,6 s para 20,8 s em pares alternados | ficou |
| a margem da grade importa e o teste enxerga a perda | defeito plantado: margem de -1e-3 na grade, numa malha de tamanho 1 | o teste acusa, mas com margem 0, -1e-7 ou -1e-5 acha 0 diferenças (achado da revisão) | descartada |
| o fuzz da revisão chega à borda da célula | o fuzz no teste, contra a varredura inteira, com margem 0, -1e-7 e -1e-5 plantadas | 79, 166 e 64 raios diferentes; zero com a margem certa | ficou |
| o portão do acervo prova a grade | contagem das consultas que passam pela grade, e o portão com a margem sabotada (revisão) | 197 consultas pela grade, 194 delas na lataria do carro; margem -1e-7 não muda impressão nenhuma | descartada: a prova da grade é o teste |
