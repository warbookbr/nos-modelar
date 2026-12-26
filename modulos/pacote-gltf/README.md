# Pacote para o jogo

`npm run pacote -- montar --id=<id> --versao=<a.b.c> --saida=<pasta> --classe=adulto --nivel=perto=<a.glb> --movimentos=<a.movimentos.json>` faz de arquivos `.glb` já exportados a pasta `<saida>/<id>/`, com um `modelo.<nivel>.glb` sem clipes, o `pacote.json` (`modelar.pacote@1`) e o `relatorio.json`, e a pasta `<saida>/comum/<classe>/`, com o esqueleto, os clipes e os movimentos que todos os pacotes da mesma classe usam. `conferir` e `comparar` leem essas pastas; `npm run pacote -- --ajuda` lista as opções.

A classe é um nome declarado e não muda quando o esqueleto ganha um osso: o sha256 do esqueleto fica no manifesto. Montar um pacote cujo esqueleto não é o da pasta comum, ou cujos clipes diferem dos que outros pacotes usam, é recusado sem `--trocar-classe`; com ele, os outros pacotes da classe precisam ser montados de novo.

Materiais lisos de mesma superfície viram um, com a cor no vértice, e o nome dele depende só da superfície (`opaco-r90-m0`, com um resumo no fim quando a superfície tem mais que isso). Material com imagem e material transparente ficam como vieram. A fusão acontece dentro de cada malha. A cor fora de 0 a 1 e a diferença de cor acima de 4 de 255 são recusadas.

`conferir` refaz dos arquivos tudo o que o manifesto deriva deles (nós, malhas, materiais, clipes, esqueleto) e exige igualdade; o que só se declara é repetido no relatório e comparado. O validador do glTF passa em todo `.glb`, e o único aviso aceito é `MESH_PRIMITIVE_GENERATED_TANGENT_SPACE`. A velocidade e o sha256 do clipe de origem vêm do `movimentos.json` de quem exportou e não se conferem contra o `.glb`; a duração se confere.

Nome de nó, malha, material, osso, clipe, nível e evento é identidade permanente. `comparar` chama de correção a mudança só de valores, de menor a que acrescenta e de maior a que some um nome ou muda o que o jogo montou sobre ele: pai ou transformação de nó, pai ou repouso de osso, ordem ou classe de material, repetição de clipe, quantas vezes um evento ou contato acontece e o mapa de ossos. A maior pede `--tabela`, um JSON como `{ "clipes": { "antigo": "novo" }, "nos": { "antigo": null }, "aceitas": ["ossos:repouso:cabeca"] }`: o nome que sumiu diz o destino (`null` quando saiu de propósito), e cada outra quebra entra em `aceitas` pela chave que a recusa mostra. A tabela e a versão anterior ficam no manifesto. Versão rebaixada é recusada.

A gravação monta ao lado, confere o que está no disco e troca arquivo por arquivo, devolvendo os anteriores se um não troca, e os `.meta` da Unity ficam. Um processo morto no meio da troca deixa a pasta misturada, o que `conferir` acusa.

## O formato e como ele cresce

Além do que o pacote sempre leva, o manifesto aceita `encaixes`, `colisores`, `boneco`, `dados` (altura, raio, centro de massa, olhos), `pecas` (id, lugar, regiões que esconde, com que não combina), `zonas`, `importador`, `versaoAnterior`, `tabela` e arquivos com os papéis `peca` e `imagem`. O que ninguém produz fica ausente; lista vazia é recusada. `--declaracoes` e `--importador` os informam.

Campo novo opcional sobe a versão menor do formato (`modelar.pacote@1.1`); o leitor de `@1` recusa dizendo que não conhece a versão ou o campo. Mudar o que um campo quer dizer, ou tornar um obrigatório, é `@2`.

## Como o jogo instala

`unity/` é um pacote UPM (`com.modelar.pacote`). O projeto o acrescenta pelo Package Manager, com "Add package from disk" no `unity/package.json`, ou copiando a pasta para `Packages/`; ele pede o glTFast 6.22.0 ou mais novo. Os `.meta` de `unity/` são parte do pacote: sem eles o prefab perde o script numa cópia nova.

O menu "Modelar/Instalar pacotes de uma pasta..." recebe a pasta que tem os pacotes e a `comum/`. Em lote é `Unity -batchmode -projectPath <jogo> -executeMethod Modelar.Pacote.Editor.Instalador.EmLote -modelarOrigem <pasta> [-modelarPacotes a,b] [-modelarRelatorio <arquivo>]`, sem `-quit`; sai com 1 quando algum pacote é recusado, e o relatório fica em `Logs/modelar-pacote.txt`. "Modelar/Remontar os pacotes instalados" refaz os prefabs do que já está no projeto.

Antes de copiar qualquer arquivo, o instalador confere formato, campos, sha256, clipes declarados contra `clipes.glb`, versão não rebaixada e, para nome que sumiu, o destino na tabela. Os arquivos vão para `Assets/Modelar/`, e o que se monta vai para `Assets/ModelarGerado/`: o prefab de cada pacote, o avatar, os `.anim` por classe e um controlador de teste que só serve para ver os clipes. O prefab sai sem controlador; o jogo põe o dele no Animator e usa os `.anim`.

O prefab leva um esqueleto só, com as malhas de todos os níveis e um `LODGroup` pelas frações (nenhum quando há um nível), o avatar Generic no osso raiz, `loopTime` conforme o manifesto, os eventos `contato:<apoio>/<ponto>`, `solta:<apoio>/<ponto>` e `evento:<nome>`, recebidos em `PacoteModelar.Evento`, a velocidade de cada clipe em `PacoteModelar.clipes`, os limites para fora da tela medidos nos clipes, e os encaixes, colisores e dados quando o manifesto os traz. `boneco`, `pecas` e `zonas` ainda não são montados. Humanoid só com `--avatar=humanoid` e `--mapa` na montagem, sem promessa de que animação de fora sirva.

Instalar uma versão nova edita o mesmo prefab: guid, objetos, componentes e filhos que o jogo pôs, controlador, eventos próprios nos `.anim` e material trocado pelo jogo continuam. Nó ou clipe renomeado pela tabela mantém a identidade. O que saiu do pacote e tem algo do jogo fica, e o relatório avisa. Um osso novo pede montar de novo todos os pacotes da classe, e o instalador recusa mudar a pasta comum se algum instalado dela não vier junto.

O módulo não conhece objeto nenhum: não importa família, e um teste recusa palavra de domínio no código dele. O que o pacote ainda não leva é câmera, alvo de morfo, compressão e arquivo de fora, e cada um é recusado.
