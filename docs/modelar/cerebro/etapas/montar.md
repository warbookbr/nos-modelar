# Montar: a pessoa aceita o objeto montado

Todas as peças estão modeladas e com a forma aceita. Aqui se confere que cada uma encaixa nas outras, que o que se move percorre o curso sem bater, e a pessoa aceita o conjunto olhando para ele. O aceite é por peça, na ordem de montagem, e no fim a auditoria do objeto inteiro fica gravada.

## O estado do foco

{{estado-do-foco}}

## As decisões em vigor

{{decisoes-em-vigor}}

## Como fazer

### Passo: a peça a fixar

1. Confira que o `montagem.json` diz onde a peça fica: uma entrada em `posicoes`, ou a `pose` escrita na instância. A primeira da ordem não precisa. O formato está em `encaixe-entre-pecas`.
2. Se ela se move, confira a junta em `articulacoes.json`: o eixo sai das portas das duas peças, e o curso e a folga são os da tabela do `ALINHAMENTO.md`. O formato está em `curso-das-juntas`.
3. Meça o encaixe e o curso. `REPROVA` se corrige na posição, no vínculo, na junta ou na receita. O toque que é o próprio encaixe se declara, com o motivo.
4. Desenhe o conjunto e abra as imagens antes de mostrar. Procure peça solta, enterrada, virada ou do lado errado.
5. Mande à pessoa a imagem do conjunto, a de perto da peça e, se há junta, a do fim do curso, sem termo interno, e diga como ela se prende, o que se move e quanto. O que a medida não decidiu ou o que ainda incomoda se diz. Termine perguntando se o encaixe está aceito.
6. Grave a resposta que aceita, com as palavras dela. Se ela pediu mudança na forma, grave a mudança como decisão da peça; se pediu outro lugar ou outra folga, acerte o `montagem.json` e mostre de novo.

### Passo: a peça que mudou

O aceite de antes era de outra receita ou de outra vizinha. A mudança pode não ter mexido na forma nem no encaixe, e quem diz é a medida.

1. Rode a conferência gravada. A peça que se lê `fixa` continua aceita, e o comando já grava isso: a pessoa não responde de novo.
2. A que se lê `quebrada` diz o que mudou. Desenhe o conjunto, mostre à pessoa o que mudou e pergunte se aceita o encaixe de agora.
3. Com a resposta, reabra e fixe, os dois com as palavras dela. Só a pessoa reabre. Se ela não aceita, a peça volta a ser modelada com o pedido dela, e o aceite fica como está até lá.

### Passo: a auditoria

Toda peça está fixa. Rode a conferência gravada, que mede todos os pares do objeto e leva cada junta pelo curso.

- `REPROVA` num par: corrija a causa. Se a correção mudar uma peça já aceita, ela volta a esta etapa.
- `REPROVA` no curso: o comando diz a posição, as peças e até onde a junta vai livre. Corrija a receita, ou leve à pessoa um curso menor. Contato pretendido no caminho se declara na junta, em `permitidos`.
- Par que a medida não decide: mostre-o de perto à pessoa e repita o comando com `--por` e as palavras dela.

## As ferramentas daqui

- Ver em que estado está cada peça: `npm run etapas -- {{montagem}}`
- Medir o encaixe e o curso, sem gravar: `npm run etapas -- {{montagem}} --auditar --curso`
- Desenhar o conjunto: `npm run etapas -- {{montagem}} --olhar --vistas=isometrica,direita,frontal`. Com `--foco=<instância>`, de perto; com `--junta=<id>=<valor>`, no fim do curso.

### Passo: a peça a fixar

- Gravar o aceite do encaixe, trocando só o texto entre aspas: `{{fixar}}`
- Gravar a mudança de forma que ela pediu: {{mudar}}

### Passo: a peça que mudou

- Conferir e gravar: `npm run etapas -- {{montagem}} --auditar --gravar`
- Reabrir: `npm run etapas -- {{montagem}} --reabrir {{instancia}} --por "<quem>, <AAAA-MM-DD>: <palavras>"`
- Fixar de novo: `{{fixar}}`
- Gravar a mudança de forma que ela pediu: {{mudar}}

### Passo: a auditoria

- Conferir e gravar: `npm run etapas -- {{montagem}} --auditar --gravar`

## O que se pode gravar

O `montagem.json`, o `articulacoes.json` e, só pelos comandos acima, o `montagem.etapas.json` e o `montagem.conferencia.json`. O aceite tem quem, a data e as palavras da pessoa; silêncio e decisão de agente não são aceite. A receita não se muda aqui: a mudança passa por `modelar-parte`.

## A saída

Toda peça fixa e a auditoria do conjunto de hoje gravada. A última linha de cada comando que grava diz o lugar seguinte. Se ele for uma peça por modelar, o objeto só volta aqui depois dela.

## O que existe e não veio

Peça pelo nome, com `npm run abrir -- <nome>`:

- `curso-das-juntas`: quando algo gira ou desliza, para escrever o `articulacoes.json`.
- `encaixe-entre-pecas`: para escrever posição, vínculo ou o contato que é o encaixe.
- `auditoria-da-montagem`: quando a auditoria reprovar um par e for preciso saber o que ela mede.
- `medidas-avulsas`: quando a medida que falta não está entre os comandos daqui.
