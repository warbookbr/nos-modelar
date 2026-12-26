# Movimento

Valida o esqueleto, o movimento e o clipe do contrato em [FORMATO.md](FORMATO.md), calcula o clipe a partir da descrição e mede os defeitos dele. Não conhece humanoide nem personagem: ossos, cadeias, eixos e pontos de apoio vêm do esqueleto. A mesma entrada dá sempre os mesmos bytes. A conferência do clipe é a do núcleo (`procedural/nucleo/animacao.js`), reexportada aqui.

```js
import { resolverMovimento, medirClipe, medirMistura } from './src/index.js';
const { clipe, alcance } = resolverMovimento(esqueleto, movimento, { movimentos });
const { medidas, recusas } = medirClipe(esqueleto, clipe, { velocidadeAlvo: 1, volumes, excecoes });
```

`movimentos` é a biblioteca onde `saiDe` e `voltaA` são procurados. `alcance` diz, por cadeia, a maior extensão da perna (1 é a perna reta) e quando ela acontece. O resolvedor recusa, com o movimento, a cadeia e o instante, o alvo fora de alcance, o alvo em cima da raiz da cadeia e a dobra quase ao longo do alvo, que faria o joelho dar meia volta. O hash da aprovação está em `src/hash.js`, separado da porta pública porque usa o Node e o resto roda no navegador. Os movimentos já escritos ficam em `procedural/movimentos/`, e `npm run movimento -- medir|tira|pagina [nomes]` mede, desenha a tira de quadros e gera a página que os toca.

O que a pessoa aprovou está em `procedural/movimentos/aprovacao.json`, com o sha256 do clipe e o do esqueleto em que ela o viu. `npm run movimento -- conferir` recusa clipe a mais, a menos ou diferente; `comparar <nome> --com=<commit>` diz o maior deslocamento contra a versão daquele commit; `aprovar <nome> --pessoa=<aaaa-mm-dd>` regrava só o nome pedido, depois de a pessoa ver.

## A marcha

A raiz fica parada e o pé apoiado recua na velocidade declarada. Além dos campos do contrato, cada apoio aceita os que seguem, em grau, metro ou fração.

| campo | o que diz | padrão |
|---|---|---|
| `toque`, `meio`, `saida` | inclinação do pé ao tocar, no meio do apoio e ao sair; positiva é calcanhar no alto | 0, 0, 35 |
| `assenta`, `descola` | fração do apoio em que o pé acaba de assentar e em que o calcanhar começa a subir | 0,15 e 0,55 |
| `ar`, `pico` | ponta caída no balanço e a fração dele em que o pé está mais alto | 10 e 0,45 |
| `frente`, `lado` | desvio do lugar do apoio em relação ao repouso | 0 |
| `abre`, `circula` | giro do pé para o lado e o arco lateral do balanço | 0 |

O corpo e cada eixo de osso recebem um número ou uma onda, `{ desvio, amplitude, atraso, vezes }`, que vale `desvio + amplitude · cos(2π · vezes · (fase − atraso))`; `ondas` soma várias. O atraso crescente da bacia para a cabeça e as mãos é o que dá peso.

## As poses

A pose que não cita um número não tem chave para ele, e a curva passa direto por ela. `corpo.posicao` soma ao repouso, `alvo` é a posição da ponta da cadeia no espaço do modelo, e `orientacao` é o giro dela em graus, `[x, y, z]`. A última pose do ciclo e a que volta a outro movimento não declaram corpo, cadeias nem giros, porque os herdam. O contato prende o ponto até a pose seguinte, e o alvo que discorda dele em mais de 1 mm é recusado.

## As medidas

Cada uma devolve o valor, o osso e o pior instante, medidos também entre as chaves.

| medida | limite |
|---|---|
| `desvioDoApoio`, o ponto apoiado contra a velocidade declarada | 5 mm |
| `entradaNoChao`, o ponto de apoio abaixo do chão | 5 mm |
| `emendaDoCiclo`, o último valor contra o primeiro | 0 |
| `velocidade`, a do pé e a pedida contra a declarada | 5% |
| `medirMistura`, o pé na mistura meio a meio de duas marchas na mesma fase | 0,2 m/s |
| `peFlutuando`, a altura do contato que não arrasta | 5 mm |
| `apoioSemContato`, o apoio da marcha sem nenhum contato preso | 0 |
| `limiteDeJunta`, o que passa do limite declarado no esqueleto | 2 graus |
| `entradaDoVolume`, com `volumes` dado: quanto o corpo entra no chão | só informa |
| `percursoDoArrasto`, `velocidadeDoArrasto`, `alturaDoArrasto` | só informam |
| `saltoDeVelocidade`, `saltoNaEmenda` | só informam |

`entradaNoChao` olha só os pontos de apoio. O contato que arrasta não tem posição esperada, e por isso o percurso, a velocidade e a altura dele se informam sem limite. O clipe parado que não declara contato sai com o aviso de que nada foi medido.

`excecoes` é uma lista `{ medida, osso, ate, motivo }`, hoje lida só em `limiteDeJunta`: aceita a junta nomeada até o número escrito. As dos clipes aprovados estão em `procedural/movimentos/excecoes.js`. A mistura é comparada com a passada média dividida pela duração média, que é a velocidade que o jogo deve usar; `contraAMedia` traz a comparação com a média simples das duas velocidades, que dá números maiores. `varrerMistura` repete a medida nos pesos de 0,1 a 0,9 e fica com o pior.

A mistura também entra no chão e flutua, porque a média dos giros de duas pernas dobradas de jeito diferente não deixa o pé na altura certa. Isso só se informa (`entrada` e `flutua`): as velocidades do jogo são três valores fixos, cada um com o clipe dele, e a mistura dura só a transição. Um jogo que parasse numa velocidade intermediária precisaria de um clipe para ela ou de correção do pé.

## O que não faz

Não simula física nem dinâmica, não evita que um membro atravesse o outro, só conhece o chão plano e só resolve cadeias de dois ou três trechos mais a ponta. A cadeia de um osso serve apenas para dar pontos de apoio a joelho, peito ou mão.
