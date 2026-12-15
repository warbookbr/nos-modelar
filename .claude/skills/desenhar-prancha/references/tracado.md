# Apoio do traçado da prancha

Aberto pela skill `desenhar-prancha` quando houver dúvida numa regra do traçado. Traz, de cada regra do corpo, o exemplo, a tabela, o porquê e o caso que a motivou, no texto de antes da migração (2026-12-15).

Esta skill produz o **alvo**: o desenho contra o qual a geometria futura será
medida. Não produz malha, não toca o núcleo procedural e não substitui a
bancada.

Ferramentas:
`tools/modelar/prancha/prancha.mjs` (motor) e
`tools/modelar/prancha/prancha-geometria.mjs` (traçado e medida).
Exemplo de uso do motor: `tools/modelar/prancha/prancha-dos-contornos.mjs`. A
prancha de um chassi de agosto (P0, já fora do repositório) teve os landmarks
inventados e usados como alvo por rodadas, e o perfil
medido de um cupê real põe o alto do nariz 321 mm abaixo do que o P0 declarava
(V-27). O programa de carroceria está congelado; esta skill continua valendo
para qualquer carenagem ou invólucro.

## Porta zero: declarar se o alvo pode existir

Antes de traçar, inclua `autoria` conforme o
[`CONTRATO-AUTORIA-PRANCHA.md`](../../../../docs/modelar/usar/CONTRATO-AUTORIA-PRANCHA.md):
intenção, fonte com evidência, confiança e incertezas. Sem medida independente
ou quatro vistas coerentes, declare `estado: 'bloqueada'`, confiança baixa e a
incerteza que bloqueia. O motor desenha o diagnóstico, mas ele **não** pode
orientar modelagem precisa. `modo: 'quatro-vistas'` só é válido se lateral,
frontal, traseira e planta forem desenhadas de fato.

## A regra que governa tudo

> **Nunca julgue o desenho só olhando.**

O modo de falha desta tarefa é sempre o mesmo: desenhar, olhar, achar ruim,
mexer, repetir. Isso não converge — produz forma genérica arredondada e consome
rodadas. O motor emite um relatório medido da própria saída; **leia o relatório
antes de olhar o desenho.** Se o relatório acusa, corrija sem renderizar.

O olho entra depois, e só para o que a métrica não cobre: caráter e intenção.

## 1. Calibrar antes de traçar

Antes da primeira linha, fixe e escreva:

- dimensões rígidas: comprimento, largura, altura, entre-eixos, bitolas,
  diâmetro de roda, balanços;
- consistência aritmética entre elas — `balanços + entre-eixos = comprimento`;
- consistência física — a roda cabe sob a carroceria:
  `meia bitola + meia largura de pneu < meia largura máxima`;
- de 10 a 20 landmarks com coordenada, que são a verdade dimensional.

Nunca comece a desenhar para "descobrir" a proporção. Sem alvo, qualquer
desenho passa.

## 2. Ancorar em proporção, não em milímetro chutado

Use `criarAncoras({ entreEixos, altura, meiaLargura })`:

```js
const A = criarAncoras({ entreEixos: 2650, altura: 1190, meiaLargura: 1000 });
A.fz(0)     // eixo traseiro
A.fz(1)     // eixo dianteiro
A.fz(0.45)  // base do para-brisa a 45% do entre-eixos
A.fy(0.82)  // 82% da altura total
```

Referência se lê em proporção. Traduzir de cabeça para milímetro introduz erro
sistemático. Milímetro absoluto só onde a medida é rígida.

## 3. Traçar com filete, não com spline

**Esta é a decisão de forma mais importante da skill.**

Carroceria é feita de **trechos retos ou quase retos ligados por raios curtos**.
Spline por pontos (`suave`) distribui a curvatura pela linha inteira e produz
sabonete: teto vira cúpula, ombro vira bolha, aresta de tampa desaparece.

O tipo padrão é `filete`, com raio por vértice em milímetros:

```js
{ vista: 'lateral', nome: 'teto', pts: [
  [1200, 980],        // canto vivo
  [400, 1290, 260],   // filete de 260 mm
  [-1800, 1180],
]}
```

`suave` continua válido onde a forma é genuinamente spline — contorno de planta,
perfil de capô. Se estiver em dúvida, use filete.

## 4. Ordem obrigatória das camadas

Uma de cada vez, medindo entre elas. Não desenhe tudo de uma vez.

1. **silhueta** de cada vista, fechada nas pontas;
2. **aberturas** — arcos de roda, vãos envidraçados — como loops;
3. **cortes de painel** — portas, capô, tampa;
4. **cotas, landmarks e legenda**.

Com imagem de referência, a prancha guarda só o esqueleto (medidas, silhueta,
vidros, cortes de painel, arcos e curvas de caráter). Farol, lanterna,
retrovisor, maçaneta, cromo e recortes de baixo ficam fora dela e são decididos
sobre a chapa, no 3D lido contra a referência: o detalhe desenhado em plano é
redecidido na superfície, e o erro dele passaria pelas medidas do 3D, que
comparam com a prancha. Sem imagem, o detalhe entra por último, depois de a
silhueta fechar, porque antes disso vira ruído que esconde o erro estrutural.

A diferença que a leitura combinada acusa em duas rodadas seguidas deixa de
ser corrigida a olho: o contorno daquela parte sai da imagem em milímetro pela
skill `contorno-da-imagem`, com a mesma calibração, e é sobreposto ao traçado
antes do aceite.

## 5. Declarar a leitura de cada vista

Toda vista declara o que ela é:

- `leitura: 'projecao'` — enxerga o corpo inteiro, como uma prancha de convenção.
  Tem de bater com o extremo global daquele eixo;
- `leitura: 'secao'` — corta numa estação, como uma frontal desenhada no eixo
  dianteiro. Só precisa **caber dentro** do corpo.

O motor compara as vistas pelos eixos que elas compartilham: lateral e planta
compartilham `z`; lateral, frontal e traseira compartilham `y`; planta, frontal
e traseira compartilham `x`. Sem essa declaração, as quatro vistas podem
discordar sobre o mesmo corpo e ninguém percebe.

Declare também o `envelope` — comprimento, largura, altura — e o motor confere
contra o que foi de fato traçado, no lugar de `throw` escrito à mão.

**Não declare `secao` para calar um desacordo.** Se todas as vistas de um eixo
forem seção, ninguém estabelece a extensão do corpo naquele eixo, e o motor
acusa exatamente isso.

## 6. Declarar a expectativa junto com a linha

Toda linha de caráter recebe `nome` e `esperado`. É o que transforma "achei que
ficou abaulado" em alerta automático:

```js
{ vista: 'lateral', nome: 'linhaDoTeto', classe: 'contorno',
  pts: [...],
  esperado: { concentracaoMax: 0.25, inversoesMax: 0, raioMinMin: 120 } }
```

Métricas emitidas por camada nomeada:

| métrica | o que é | como ler |
|---|---|---|
| `concentracao` | fração do comprimento que concentra 90% do giro | perto de 0 = retas com raios curtos; perto de 1 = abaulado |
| `retidao` | fração praticamente reta | alta em rampa e aresta |
| `inversoes` | trocas de sinal de curvatura | 0 em linha de caráter; >0 é ondulação |
| `raioMin` | menor raio do traçado | confirma que o filete pedido existe |

`concentracao` é o discriminador principal. **Retidão sozinha não separa rampa
de cúpula** — uma spline por três pontos também é quase toda reta, ela só espalha
a curva pelo meio.

Por vista, o relatório também dá `contornoFechado` e `pontosForaDoContorno`.

Quando a peça tem família em `procedural/criterios/`, declare `familia` na
especificação: o motor executa as conferências das regras de desenho dela que se
aplicam às camadas (`tools/modelar/prancha/prancha-conferencias.mjs`), e a regra
que se aplica sem dados reprova. Os dados de cada uma vão em
`conferencias.<nome>` e os números em `medidasNomeadas`; o mínimo e as faixas
moram na regra, no catálogo. O furgão realista é o exemplo.


## Sobrepor ao alvo e os limites do método

Abrir o alvo e sobrepor a silhueta do modelo a ele antes de qualquer julgamento
(seção 2), e saber onde o método diagnóstico para de render (seção 4, com o
detalhe em
[`METODO-DIAGNOSTICO-E-SEU-LIMITE.md`](../../../../docs/modelar/usar/METODO-DIAGNOSTICO-E-SEU-LIMITE.md)),
estão em [`LACO-VISUAL.md`](../../../../docs/modelar/usar/LACO-VISUAL.md). Sem
alvo desenhado, esta skill é o que o produz.
