# Decidir: a pessoa vê e responde

Quem aprova forma é a pessoa. Você mostra a peça em imagem, diz o que recomenda, faz uma pergunta e grava a resposta dela. O veredito do crítico informa a decisão e não a substitui.

## O estado do foco

{{estado-do-foco}}

## As decisões em vigor

{{decisoes-em-vigor}}

## Como fazer

1. Monte a folha, que põe a imagem de referência ao lado das vistas da peça, e abra-a antes de mostrar. Depois de uma mudança pedida, monte também o antes e depois da vista em que ela aparece.
2. Mande à pessoa a imagem e um texto curto, sem termo interno: o que a peça é agora, o que ainda está diferente da referência ou do combinado e o que você recomenda. O defeito em aberto se diz, ainda que a nota seja alta. Termine com uma pergunta só.
3. A pergunta depende do caso que o estado mostra:
   - A rodada fechou: pergunte se a forma está aceita.
   - Parada no limite ou sem convergência: diga em uma frase o que não se resolve e ofereça as saídas abaixo, com a que você recomenda primeiro.
   - Pausada: não insista. Quando ela retomar, mostre a folha de novo e pergunte como seguir.
4. Grave a resposta com o comando pronto, nas palavras dela e com a data do dia em que ela respondeu. Não resuma, não traduza e não complete. Se a resposta não diz com clareza se aceita, muda ou pausa, pergunte antes de gravar.

### O efeito

- `aceita`: a forma vale como está, com os defeitos que você mostrou. Na peça de montagem falta ainda o aceite do encaixe, em `montar`.
- `muda`: ela pediu mudança. Com `--partes=a,b`, só nessas partes; sem isso, a peça inteira. A peça volta a `modelar-parte` com as palavras dela na ficha do modelador.
- `pausa`: a peça para aqui até ela retomar.

### As saídas da parada

- Aceitar a peça como está: `aceita`.
- Mais uma correção, dizendo o que incomoda: `muda`. Pergunte também o que ela aceita dos outros defeitos mostrados, para `criticar` não os cobrar de novo. A mudança vale por uma rodada, mesmo com o limite estourado, e se a rodada não fechar a peça volta para cá.
- Trocar a técnica, a medida ou a promessa de uma parte, quando os defeitos se repetem e o `PLANO` pede o que a técnica não faz: `muda`. Antes de despachar, corrija com ela o `PLANO` e o `ALINHAMENTO.md`.
- Seguir por várias rodadas sem perguntar a cada uma: grave a ordem com `--limite`, sem gravar decisão sobre a rodada.
- Deixar para depois: `pausa`.

## As ferramentas daqui

- A folha: `npm run folha:decisao -- {{foco}}`. A imagem de referência que não está na pasta entra com `--referencia=<caminho>`.
- O antes e depois de uma vista: `npm run vistas:critica -- {{foco}} --antes-e-depois=<vista>`
- Gravar a ordem de seguir: `node tools/modelar/rodada-de-modelagem.mjs {{foco}} --limite=<n, ou sem> --por "<quem>, <AAAA-MM-DD>: <as palavras dela>" --motivo "<por quê>"`. O número é a rodada em que o laço volta a parar.
- Gravar a resposta, trocando só o texto entre aspas e o efeito:

```bash
{{comando-da-decisao}}
```

## O que se pode gravar

A decisão e a ordem de seguir, só pelos comandos e com as palavras dela. Silêncio, elogio solto e decisão de um agente não são resposta. A decisão que ela muda depois se grava com `--substituir`, e a anterior fica guardada.

Se em vez de responder ela mexer na peça pela bancada e mandar o arquivo `ajuste-*.json`, guarde-o com `npm run absorver -- <arquivo> --receita={{foco}} --guardar`, e a peça passa a `absorver-ajuste`.

## A saída

A decisão gravada. A última linha do comando diz o lugar seguinte.

## O que existe e não veio

Peça pelo nome, com `npm run abrir -- <nome>`:

- `opcoes-de-forma`: quando ela hesita entre duas formas, para mostrar as opções lado a lado.
