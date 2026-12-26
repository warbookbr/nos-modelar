# Movimento

Valida o esqueleto, o movimento e o clipe do contrato em [FORMATO.md](FORMATO.md), calcula o clipe a partir da descrição e mede os defeitos dele. Não conhece humanoide nem personagem: ossos, cadeias, eixos e pontos de apoio vêm do esqueleto. A mesma entrada dá sempre os mesmos bytes. A conferência do clipe é a do núcleo (`procedural/nucleo/animacao.js`), reexportada aqui.

```js
import { resolverMovimento, medirClipe, medirMistura } from './src/index.js';
const { clipe, alcance } = resolverMovimento(esqueleto, movimento, { movimentos });
const { medidas, recusas } = medirClipe(esqueleto, clipe, { velocidadeAlvo: 1 });
```

`movimentos` é a biblioteca onde `saiDe` e `voltaA` são procurados. `alcance` diz, por cadeia, a maior extensão da perna (1 é a perna reta) e quando ela acontece. O hash da aprovação está em `src/hash.js`, separado da porta pública porque usa o Node e o resto roda no navegador. Os movimentos já escritos ficam em `procedural/movimentos/`, e `npm run movimento -- medir|tira|pagina [nomes]` mede, desenha a tira de quadros e gera a página que os toca.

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
| `peFlutuando`, `limiteDeJunta`, `saltoDeVelocidade`, `saltoNaEmenda` | só informam |

A entrada no chão olha os pontos de apoio, e não o volume do corpo. O contato que arrasta não tem posição esperada, e nele só se mede a altura. A mistura é comparada com a passada média dividida pela duração média, que é a velocidade que o jogo deve usar; `contraAMedia` traz a comparação com a média simples das duas velocidades, que dá números maiores.

## O que não faz

Não simula física nem dinâmica, não evita que um membro atravesse o outro, só conhece o chão plano e só resolve cadeias de dois ou três trechos mais a ponta. A cadeia de um osso serve apenas para dar pontos de apoio a joelho, peito ou mão.
