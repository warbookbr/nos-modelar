# Revisão adversária do corpo sem roupa (`tmp/axila/corpo-final`)

Cópia da revisão como foi escrita em `tmp/`. Os comandos e as imagens que ela cita são de lá; do que foi guardado, ver o [README do banco](../README.md).

**Veredito: não mostrar ainda.** Um defeito impede: o braço dobra sobre si no meio, entre o ombro e o cotovelo, nos clipes de correr, perseguir, golpear e cair. Nasceu do conserto do ombro, e nenhuma medida da entrega o acusa. O resto pode esperar, desde que seja dito à pessoa.

Os comandos rodam desta pasta. Nada fora dela mudou. Não repeti os 102 testes da entrega.

## Impede mostrar

### 1. Degrau no meio do braço, em muito mais que o golpe-a

A PASSAGEM fala de um degrau no golpe-a. Ele aparece também em correr-a, correr-c, perseguir-a, perseguir-c, golpe-b, golpe-c e queda-a, nos quatro corpos, e se vê com o corpo inteiro no quadro. Parece uma manga cortada, com um lábio e um entalhe na silhueta.

`node braco.mjs` soma a área da pele do braço (20 a 200 mm do ombro) cuja face real fica a mais de 75 graus da normal com que é desenhada. Pior instante de cada clipe, em mm²:

| corpo | correr-a | correr-c | perseguir-a | golpe-a | golpe-c | queda-a |
|---|---|---|---|---|---|---|
| Zumbi B aprovado | 358 | 585 | 501 | 527 | 515 | 585 |
| magro, antes do conserto do ombro | até 100 | até 100 | 496 | 727 | até 100 | 3069 |
| magro, agora | 3793 | 3944 | 4025 | 3801 | 3724 | 5551 |
| médio, antes | até 100 | até 100 | 576 | 692 | até 100 | 3953 |
| médio, agora | 4070 | 4228 | 4326 | 4071 | 4208 | 6862 |
| forte, antes | 1307 | 1628 | 2186 | 2651 | 2043 | 5115 |
| forte, agora | 5003 | 7483 | 6170 | 4914 | 5711 | 7774 |
| pesado, antes | 1538 | 2378 | 2094 | 3600 | 3252 | 4763 |
| pesado, agora | 4570 | 6451 | 5940 | 6200 | 5490 | 7120 |

"Antes" é `antigos/quadril.mjs`. Imagens: `de-corpo-inteiro.png`; `degrau-do-braco-medio.png` e `degrau-do-braco-forte.png` (em cada trio: pessoa-1 vestida do repositório, antes, agora); `golpe-a.png` (linhas: pessoa-1, médio antes, médio agora, pesado agora).

De onde vem (`node causa.mjs`, quatro instantes): `gradua.segundo` e `gradua.terceiro`, em `cava.json`, levam a torção do braço para o meio dele. Sem as duas voltas, no médio, a área cai de 4211/4070/1309/3989 para 1173/788/882/771, e a largura do braço no golpe-a sobe de 0,72 para 0,78 (piso 0,68). Tirar só `terceiro` quase não reduz a área nos outros clipes e afina o braço a 0,55. É pista de causa, não conserto: não medi o ombro nem o salto de peso nessa variante.

O processo não pegou. Falta uma medida de pele dobrada no braço, longe do pivô, em todos os clipes, que reprove esta versão.

### 2. As quedas ficaram fora das recusas, e nelas os quatro corpos são recusados

"0 recusas nos quatro corpos" (`tres.mjs`) e o sorteio usam `L.clipes`, que não tem queda-a, queda-b nem queda-c. `node quedas.mjs`: na queda-a a largura do ombro direito é 0,56 a 0,57, com piso 0,60, nos oito casos. `node manga16.mjs`: na queda-a a largura do braço é 0,55 a 0,58, com piso 0,68; nos outros clipes ela passa (três deles com a exceção já escrita em `limites.js`).

O corpo do repositório também é recusado na queda-a (volume 0,64 a 0,68, piso 0,70), então a falha não é só do manequim. O clipe ergue o braço a 170 graus com a clavícula em 18. Para mostrar, basta não afirmar "0 recusas" sem essa ressalva e levar a queda-a como decisão da pessoa.

## Deve ser resolvido antes de entrar no gerador

### 3. O corpo de longe não cabe em nenhum pacote

São 2136 triângulos. O teto de longe é 2000 no computador, na web e no celular (`modulos/pacote-gltf/src/perfis.js`, `TETOS`), no teste da família (`corpo.test.mjs`, 1500 a 2000) e no item 5 do gate do plano de humanoides. O Zumbi B vestido tem 1986.

### 4. Três ossos por ponto, onde o contrato pede dois

De 68 a 84 pontos por corpo pesam em três ossos (`node det.mjs`). O plano, `corpo.test.mjs` e os pacotes web e celular aceitam dois. `exportarCorpo` recusa com `ossos-demais`, e o pacote web recusa. Os 8 bits não são o problema; o número de ossos é.

`tubos.js` usa `limitarPesos(w, 4, ordem)` em `graduarCava` e na dobra, e ignora `ossosPorVertice`: quem pede 2 recebe 3 sem aviso.

Segundo `corpo-e-movimento-2026-12-26/5-revisao.md`, o jogo usa 2 ossos nas qualidades Low, Medium e High. Cortado a dois (`node dois.mjs`), a pele anda até 30 a 33 mm no ombro, aparecem quinas na queda-a, e o corpo reprova no salto de peso (magro e pesado) e nos pisos do ombro e do pescoço (magro). Imagem `dois-ossos.png` (linhas 1 e 3 inteiro, 2 e 4 com dois ossos). É preciso medir com dois, ou decidir mudar o contrato.

### 5. As medidas deixam passar defeito grosseiro

`node planta.mjs magro pesado` passa dez defeitos meus por poses, clipes, pisos das oito juntas, salto, frente do joelho, degrau, quadril, calcanhar e manga. Quatro não são acusados em nenhum dos dois corpos:

- um ponto da panturrilha preso na coxa, que vira um espinho;
- um ponto da barriga com 25% de peso na mão;
- um ponto do antebraço preso no braço, espinho de uns 10 cm;
- um anel da coxa 15% mais fino.

Imagem `plantados-que-passam.png` (em cima certo, embaixo plantado). As medidas olham perto do pivô; o meio de cada osso não é conferido, e é onde está o achado 1. O ponto solto se pegaria recusando peso em osso que não é vizinho e esticão de aresta fora da junta.

Pegaram: dobra do cotovelo 60 mm fora do lugar, joelho sem peso dividido, ponto da coxa preso na canela, pé preso na canela, caroço de 25 mm na nádega e ombro direito sem clavícula. O corpo certo não acusa nada. As medidas não são vazias, mas têm esse buraco.

### 6. As opções novas aceitam dado errado calado

`node contrato.mjs`. Saem sem aviso: `dobra.tubos` com nome errado, meia largura 0, `gradua` com soma 1,4, com `NaN` ou com nome de volta errado, e âncora de `contorno` com nome errado. `dobra` com osso inexistente ou sem `frente` cai em `TypeError` sem dizer o campo. Só `pesosDaVolta` tem recusa escrita.

### 7. O corpo não existe como dado salvo

Perfil, dobra, contorno e cava vivem em `manequim.mjs` e `cava.json` e entram por `base`, que `montar` descreve como coisa de teste. A ficha não diz "sem roupa", então não há como salvar, reabrir nem conferir o sha256. Falta decidir onde isso se declara. `SEM_DOBRA` (manequim) e `MEIO_COXA` (`esqueleto.js`) mudam o resultado pela variável de ambiente e não podem ir junto: a primeira troca a malha, a segunda dá 23 ossos em vez de 21 (`node env.mjs`).

### 8. Triângulos com roupa por cima

De perto são 3244, e o teto da família e da web é 3500: sobram 256 para a roupa. Só cabe tirando a pele coberta, como o plano da roupa prevê. O Zumbi B vestido tem 3488. No computador o teto é 5000.

## Pontos já conhecidos

| ponto | juízo |
|---|---|
| degrau no braço do golpe-a e braço fino junto ao ombro | não aceitável; é o achado 1, e vai muito além do golpe-a |
| dobra na virilha | pode esperar; fina e escura, some a distância de jogo |
| vinco entre barriga e coxa do pesado | pode esperar, mas avise: com a coxa erguida o encontro fica serrilhado e se nota (`d2.png`, linha 1) |
| dentes entre as nádegas agachado | pode esperar; no perseguir-b também há um bico pequeno ali por trás, que o repositório já tem (`contra-aprovado.png`, coluna 3) |

Também vi, sem impedir: bico na nádega vista de lado no perseguir-b, menor que o do corpo aprovado (`contra-aprovado.png`, coluna 4), e faixa horizontal na barriga do pesado parado.

## O que ataquei e aguentou

- **Folgas pequenas.** Fichas novas 9000 a 9183, 184 ao todo, perto e longe, 17 poses e 16 clipes: 0 recusas (`val-m.jsonl`). Dez combinações nos cantos 0,85 e 1,20, como juntas finas com meios grossos: 0 recusas (`extremos.txt`). Com 1,3 em tudo, que a ficha aceita, 10 pares de faces se cruzam parados e a construção recusa. As folgas de 0,004 e 0,011 são contra os pisos por corpo de `juntas.test.mjs`, que o sorteio não usa. O sorteio não inclui as quedas nem a largura da manga.
- **Isolamento.** `node igual.mjs`: 48 malhas, 0 diferentes do repositório.
- **Determinismo.** Mesmas malhas em duas construções, em ordem invertida e com o último bit de seno, cosseno, raiz, arco e potência trocado (`node det.mjs`); o controle com erro de 1e-9 muda a malha (`node det2.mjs`). Pesos espelhados sem diferença.
- **Joelho, tornozelo, cotovelo, punho, pescoço e cintura.** Nos piores instantes por três medidas minhas (`varre.mjs`, imagens `j-*.png`), nada que impeça mostrar.

## Limites

As imagens usam o desenhista de `tmp/ombro-final`, com a normal do repouso girada pelos ossos, e não a Unity. Não exportei nem instalei um pacote: as recusas dos achados 3 e 4 vêm da leitura dos tetos e do código. Rodei renders e contas curtas enquanto o sorteio andava.
`j-quadril-longe.png` é a malha de longe; `golpe-a.png` coluna 2 mostra as arestas.

## Atrito

`npm run comecar`, citado na definição do revisor, não existe mais (`Missing script`); o CLAUDE.md usa `npm run lugar`. Destino: instrução.
