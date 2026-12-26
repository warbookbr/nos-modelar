# Formato de esqueleto, movimento e clipe

Três formatos com versão. O esqueleto é o corpo que se move, o movimento é a descrição que a IA escreve, e o clipe é o resultado calculado, que se mede, se toca na página e se exporta. O movimento nunca é exportado; o clipe nunca é escrito à mão.

Unidade: metro, segundo e grau na descrição; quaternion `[x, y, z, w]` no clipe. Eixos: +Y para cima, frente do corpo em +Z, lado esquerdo do corpo em +X. No repouso todo osso tem rotação identidade, e o pivô está no espaço do modelo. Campo desconhecido é recusado com o nome dele.

## `modelar.esqueleto@1`

```json
{
  "formato": "modelar.esqueleto@1",
  "id": "palito-humanoide",
  "ossos": [
    { "nome": "quadril", "pai": null, "pivo": [0, 0.93, 0] },
    { "nome": "coxa.E", "pai": "quadril", "pivo": [0.1, 0.93, 0], "par": "coxa.D",
      "eixos": { "flexao": [1, 0, 0], "abertura": [0, 0, 1], "torcao": [0, 1, 0] },
      "limites": { "flexao": [-120, 30], "abertura": [-30, 45], "torcao": [-40, 40] } }
  ],
  "cadeias": { "perna.E": { "ossos": ["coxa.E", "canela.E", "pe.E"], "dobra": [0, 0, 1] } },
  "apoios": { "pe.E": { "cadeia": "perna.E", "pontos": { "calcanhar": [0.1, 0, -0.05], "ponta": [0.1, 0, 0.14] } } }
}
```

`ossos` é uma lista, com o pai antes do filho; `nome`, `pai` e `pivo` são os que o núcleo já lê em `ESQUELETO`, com o `auxiliar` descrito abaixo, e o resto o núcleo ignora. `cadeias` diz os ossos que a cinemática resolve juntos e `dobra`, a direção para onde o joelho ou cotovelo aponta. `apoios` são as pontas que tocam o chão, com os pontos no espaço do modelo em repouso. A tabela de ossos fundidos entre níveis é `fundidos: { "osso ausente": "osso que o substitui" }`.

O osso auxiliar existe só para a pele. Ele declara `"auxiliar": { "de": "braco.E", "eixo": [x, y, z], "giro": 0.5, "torcao": 0.5 }`, com o mesmo pai e o mesmo pivô do osso `de`, e gira uma fração da dobra e uma fração da torção dele em volta de `eixo`, que tem comprimento 1. Nenhum clipe tem canal nele: o núcleo e o exportador calculam a trilha a partir da do osso `de` (`comAuxiliares`, em `procedural/nucleo/animacao.js`), e por isso o clipe e o hash da aprovação não mudam. O esqueleto do corpo pode ter auxiliares que o dos movimentos não tem. Na troca entre dois clipes a engine mistura a trilha do auxiliar por conta própria, e ele fica um pouco fora da fração do braço misturado.

## `modelar.movimento@1`

Campos comuns: `formato`, `id`, `tipo` (`marcha` ou `poses`), `repete`, `comanda` (lista de cadeias e ossos que o clipe move; ausente quer dizer todos), `saiDe` e `voltaA` (nome de pose ou de movimento), `eventos: [{ "nome", "tempo" }]` e `deslocamento: [[tempo, [x, y, z]]]`, que é dado para o jogo e não se aplica à raiz.

A `marcha` declara `velocidade` (m/s), `cadencia` (passos por minuto; a passada sai das duas), `apoios` por ponta com `fase` (0 a 1), `fracaoDeApoio`, `alturaDoPe` e `arrasta`, e os movimentos do tronco e dos braços como amplitude, atraso e desvio por eixo da junta. Todo clipe de marcha começa no toque do primeiro apoio da lista.

As `poses` declaram uma lista de `{ tempo, corpo, cadeias, giros, contatos }`: `corpo` é a posição e o giro da bacia; `cadeias` dá, por cadeia, `alvo`, `orientacao` e `dobra`; `giros` dá graus nos eixos nomeados de cada osso; `contatos` são os pontos presos até a pose seguinte e a superfície deles. A interpolação entre poses é `linear`, `suave`, `cubica` ou `degrau`, declarada por trecho.

## `modelar.ajustes-de-movimento@1`

Muda um clipe já resolvido sem reescrever o movimento, e fica em `procedural/movimentos/ajustes.json`, com `adotados`, que valem em tudo, e `candidatos`, que só saem quando pedidos e existem para a pessoa comparar. Cada um é por clipe:

```json
{ "bracos": { "braco.D": { "abre": [[0, 0], [0.5, 13], [1.3, 13], [1.55, 0]] } }, "volta": { "de": 0.64, "duracao": 1.2 } }
```

`bracos` afasta o osso de um lado do corpo, em graus: `abre` gira em volta do eixo da frente e `gira`, em volta do vertical, e o positivo afasta nos dois lados. O valor é um número ou chaves `[tempo, graus]` no tempo do clipe de origem; no clipe que repete, o primeiro e o último são iguais. O giro entra no espaço do pai, por cima do que o clipe faz. `volta` toca o que vem depois de `de` mais depressa, para o clipe durar `duracao`; até `de` ele é o mesmo, e a velocidade não salta ali. `npm run movimento -- trocar [nomes] --pessoa=<dia>` passa o candidato a adotado e regrava a aprovação dele, e `medir --candidatos` mede os candidatos.

## `modelar.clipe@1`

```json
{
  "formato": "modelar.clipe@1",
  "id": "andar", "esqueleto": "palito-humanoide", "duracao": 1.18, "repete": true,
  "velocidade": [0, 0, 1.0], "fase": { "pe.E": 0, "pe.D": 0.5 },
  "canais": [ { "osso": "coxa.E", "caminho": "rotacao", "interpolacao": "linear", "tempos": [0, 1.18], "valores": [[0, 0, 0, 1], [0, 0, 0, 1]] } ],
  "contatos": [ { "apoio": "pe.E", "ponto": "calcanhar", "de": 0, "ate": 0.3, "arrasta": false } ],
  "eventos": [], "comanda": null, "saiDe": null, "voltaA": null, "deslocamento": []
}
```

`caminho` é `rotacao` (relativa ao pai) ou `translacao` (soma ao repouso, em metro). `interpolacao` é `linear` ou `degrau`; curva suave é amostrada antes de gravar. Os quaternions vêm com norma 1 e com o sinal do vizinho anterior, os tempos sobem, e os valores são arredondados a 6 casas. No clipe que repete, o último valor é igual ao primeiro. Todo clipe tem ao menos um canal com chave em 0 e outra em `duracao`, e os tempos vizinhos continuam diferentes em precisão simples, que é a do `.glb`. O osso que dá uma volta inteira num ciclo não cabe num clipe que repete, porque o quaternion volta com o sinal oposto. A conferência do clipe é uma só, a `validarClipe` do núcleo; o módulo de movimento e o exportador a usam. O hash da aprovação é o sha256 do clipe em JSON com as chaves em ordem.

## Arquivo ao lado do `.glb`

`<nome>.movimentos.json`, `modelar.movimentos-do-glb@1`: por clipe, `id`, `duracao`, `repete`, `velocidade`, `fase`, `contatos`, `eventos`, `comanda`, `saiDe`, `voltaA`, `deslocamento` e o `sha256` do clipe. É o que o script do jogo aplica.

Na troca de uma marcha para outra, com peso `w` da segunda, as duas na mesma fase, o corpo misturado anda em `v(w) = [(1-w)·v1·d1 + w·v2·d2] / [(1-w)·d1 + w·d2]`, em que `v` é a velocidade e `d` a duração de cada clipe. Essa velocidade é menor que a média simples das duas. O jogo move o personagem nela, ou ajusta a velocidade do Animator para a que ele já usa; fora disso o pé escorrega. A conta é a da ferramenta e não foi medida na Unity.

## Os formatos antigos

`ESQUELETO` do núcleo é lido deste mesmo formato, sem segundo contrato. `ANIMACOES` fica só para parte rígida: a trilha que aponta um osso passa a ser recusada, com a indicação do clipe. O andaime de `npm run esqueleto` segue para robô rígido.
