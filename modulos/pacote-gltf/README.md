# Pacote para o jogo

`npm run pacote -- montar --id=<id> --versao=<a.b.c> --saida=<pasta> --classe=adulto --nivel=perto=<a.glb> --movimentos=<a.movimentos.json>` faz de arquivos `.glb` já exportados a pasta `<saida>/<id>/`, com um `modelo.<nivel>.glb` sem clipes, o `pacote.json` (`modelar.pacote@1`) e o `relatorio.json`, e a pasta `<saida>/comum/<classe>/`, com o esqueleto, os clipes e os movimentos que todos os pacotes da mesma classe usam. `conferir` e `comparar` leem essas pastas; `npm run pacote -- --ajuda` lista as opções.

A classe é um nome declarado e não muda quando o esqueleto ganha um osso: o sha256 do esqueleto fica no manifesto. Montar um pacote cujo esqueleto não é o da pasta comum, ou cujos clipes diferem dos que outros pacotes usam, é recusado sem `--trocar-classe`; com ele, os outros pacotes da classe precisam ser montados de novo.

Materiais lisos de mesma superfície viram um, com a cor no vértice, e o nome dele depende só da superfície (`opaco-r90-m0`, com um resumo no fim quando a superfície tem mais que isso). Material com imagem e material transparente ficam como vieram. A fusão acontece dentro de cada malha. A cor fora de 0 a 1 e a diferença de cor acima de 4 de 255 são recusadas.

`conferir` refaz dos arquivos tudo o que o manifesto deriva deles (nós, malhas, materiais, clipes, esqueleto) e exige igualdade; o que só se declara é repetido no relatório e comparado. O validador do glTF passa em todo `.glb`, e o único aviso aceito é `MESH_PRIMITIVE_GENERATED_TANGENT_SPACE`. O exportador grava em `animations[i].extras.movimento` de cada `.glb` o que o `movimentos.json` diz do clipe (velocidade, fase, contatos, eventos, sha256 do clipe de origem e o resto), e `montar` e `conferir` recusam a diferença entre os dois; `.glb` exportado antes disso é recusado e precisa ser exportado de novo. Os bytes registrados no `sha256` valem como estão: a ferramenta grava um `.gitattributes` com `* -text` na saída, e o instalador, na pasta `Assets/Modelar/`, para o git não converter fim de linha; quando é só isso que mudou, a recusa diz.

Nome de nó, malha, material, osso, clipe, nível e evento é identidade permanente. `comparar` chama de correção a mudança só de valores, de menor a que acrescenta e de maior a que some um nome ou muda o que o jogo montou sobre ele: pai ou transformação de nó, pai ou repouso de osso, ordem ou classe de material, repetição de clipe, quantas vezes um evento ou contato acontece e o mapa de ossos. A maior pede `--tabela`, um JSON como `{ "clipes": { "antigo": "novo" }, "nos": { "antigo": null }, "aceitas": ["ossos:repouso:cabeca"] }`: o nome que sumiu diz o destino (`null` quando saiu de propósito), e cada outra quebra entra em `aceitas` pela chave que a recusa mostra. A tabela e a versão anterior ficam no manifesto. Versão rebaixada é recusada.

A gravação monta ao lado, confere o que está no disco e troca arquivo por arquivo, devolvendo os anteriores se um não troca, e os `.meta` da Unity ficam. Um processo morto no meio da troca deixa a pasta misturada, o que `conferir` acusa.

## Perfis

`--perfil=computador|web|celular` (`computador` sem a opção) diz para onde o pacote vai, e os tetos ficam em `src/perfis.js`. Nível acima de um teto é recusado, com cada excesso escrito, e `conferir --perfil=<nome>` pergunta se um pacote pronto cabe em outro. Os clipes comuns não contam.

| Teto por nível | computador | web | celular |
| --- | --- | --- | --- |
| triângulos de perto (médio e longe: 2.000 nos três) | 5.000 | 3.500 | 2.000 |
| vértices | 6.000 | 4.000 | 2.500 |
| ossos; ossos por vértice | 60; 4 | 30; 2 | 24; 2 |
| materiais | 3 | 1 | 1 |
| lado da imagem | 1.024 | 512 | 256 |
| arquivo do nível | 1.024 KB | 250 KB | 150 KB |

São números de partida, sem medida em celular nem em navegador. O módulo não reduz malha nem imagem: quem não cabe volta ao gerador com menos detalhe, ou usa como nível de perto a malha mais leve. Cada nível passa por três passagens, e o `relatorio.json` diz o que cada uma perde e mediu: separar os clipes, fundir materiais e gravar normal, coordenada de imagem e peso em 16 bits (`KHR_mesh_quantization`, que o glTFast lê). Nos perfis web e celular o peso vai em 8 bits, somando 255 em cada vértice, o que no Zumbi B move a pele até 0,4 mm de perto e 0,9 mm de longe; é tipo do próprio glTF, e o instalador lê sem mudança. O PNG é regravado com o filtro que dá o menor arquivo, com os mesmos pontos.

## Medidas de cada clipe

Cada clipe do manifesto leva `medidas`, o espaço que a malha do nível de perto ocupa nele, do primeiro ao último instante, com a pele aplicada. São metros a partir da origem do objeto (a raiz do prefab), nos eixos do arquivo: +Y para cima, +Z à frente e +X à esquerda do objeto, que olha para +Z; na Unity a esquerda dele é -X. `esquerda` e `direita` são o quanto ele vai para cada lado do eixo, `ladoMaior` o maior dos dois, `largura` a soma (a faixa que ele varre), `altura` o ponto mais alto, e `frente` e `atras` o alcance em cada sentido. Passa numa porta de largura L, andando pelo meio, o clipe com `ladoMaior` até L/2; transição entre clipes e desvio do meio não entram.

A amostra é de no máximo 1/120 s e inclui o instante de cada chave. Entre duas amostras um ponto pode passar das duas, e o limite do erro é metade do que ele anda de uma à outra (25 mm para um ponto a 6 m/s). Onde está o extremo o ponto está invertendo o sentido naquele eixo, e no Zumbi B a diferença contra uma amostra 16 vezes mais fina é de até 1 mm, já com o arredondamento ao milímetro.

O campo é opcional: o pacote sem ele continua válido, e `conferir` refaz dos arquivos o que vem gravado. `comparar` e `montar` avisam quando `largura` ou `ladoMaior` de um clipe cresce, com os dois valores, medindo dos arquivos a versão anterior que não traz o campo.

## Como o jogo usa

Instale os pacotes (abaixo) e arraste `Assets/ModelarGerado/<id>/<id>.prefab` para a cena. O componente `PacoteModelar` leva o que o jogo consulta, e o resto é da Unity.

```csharp
var pessoa = Instantiate(prefab).GetComponent<PacoteModelar>();
var animator = pessoa.GetComponent<Animator>();
animator.runtimeAnimatorController = controladorDoJogo;   // feito com os .anim de Assets/ModelarGerado/comum/<classe>/
pessoa.Evento += nome => { if (nome == "evento:contato") AplicarDano(); };   // o instante em que o golpe acerta
var passo = pessoa.Achar("arrastado-a");                    // passo.velocidade é a que não faz o pé escorregar
var naMao = pessoa.GetComponentsInChildren<Transform>().First(t => t.name == "encaixe:na-mao");
```

`passo.temMedidas`, `passo.ladoMaior`, `passo.largura`, `passo.altura`, `passo.frente` e `passo.atras` são as medidas do clipe.

Os nomes de clipe, evento, encaixe e colisor são os do manifesto e não mudam entre versões sem tabela. Os colisores (`colisor:<id>`) vêm como filhos dos ossos, sem camada, que é o jogo que escolhe; `altura`, `raio`, `centroDeMassa` e `olhos` vêm quando `temDados`. O movimento no mundo é do jogo: `applyRootMotion` fica desligado. Ponha o que é do jogo em componentes e filhos, que a atualização mantém, e não em transformações de osso nem em curvas dos `.anim`, que ela regrava.

## O formato e como ele cresce

Além do que o pacote sempre leva, o manifesto aceita `encaixes`, `colisores`, `boneco`, `dados` (altura, raio, centro de massa, olhos), `pecas` (id, lugar, regiões que esconde, com que não combina), `zonas`, `importador`, `versaoAnterior`, `tabela` e arquivos com os papéis `peca` e `imagem`. O que ninguém produz fica ausente; lista vazia é recusada. `--declaracoes` e `--importador` os informam.

Campo novo opcional sobe a versão menor do formato (`modelar.pacote@1.1`); o leitor de `@1` recusa dizendo que não conhece a versão ou o campo. A exceção é o dado que se refaz dos arquivos e que o instalador pode ignorar, como `medidas`: ele fica em `@1` dentro do clipe, onde o instalador não recusa campo que não conhece, e só o leitor em Node anterior a ele o recusa. Mudar o que um campo quer dizer, ou tornar um obrigatório, é `@2`.

## Como o jogo instala

`unity/` é um pacote UPM (`com.modelar.pacote`). O projeto o acrescenta pelo Package Manager, com "Add package from disk" no `unity/package.json`, ou copiando a pasta para `Packages/`; ele pede o glTFast 6.22.0 ou mais novo. Os `.meta` de `unity/` são parte do pacote: sem eles o prefab perde o script numa cópia nova.

O menu "Modelar/Instalar pacotes de uma pasta..." recebe a pasta que tem os pacotes e a `comum/`. Em lote é `Unity -batchmode -projectPath <jogo> -executeMethod Modelar.Pacote.Editor.Instalador.EmLote -modelarOrigem <pasta> [-modelarPacotes a,b] [-modelarRelatorio <arquivo>]`, sem `-quit`; sai com 1 quando algum pacote é recusado, e o relatório fica em `Logs/modelar-pacote.txt`. "Modelar/Remontar os pacotes instalados" refaz os prefabs do que já está no projeto.

Antes de copiar qualquer arquivo, o instalador confere formato, campos, sha256, o papel e a extensão de cada arquivo (só `.glb`, `.json` e `.png` nos lugares deles), o osso de cada encaixe e colisor, clipes declarados contra `clipes.glb`, versão não rebaixada, o destino na tabela do nome que sumiu, script faltando no prefab instalado, prefab aberto com alteração não salva e se todo arquivo que vai mudar aceita escrita. Pasta sem pacote nenhum é recusa. O que falhar depois da cópia devolve byte por byte o que havia e apaga o que foi criado; os pacotes de uma classe entram ou voltam juntos, e os das outras classes seguem. Os arquivos novos vão para `Assets/Modelar/`, e o que se monta vai para `Assets/ModelarGerado/`: o prefab de cada pacote, o avatar, os `.anim` por classe e um controlador de teste que só serve para ver os clipes. O que o jogo mover é achado pelo guid gravado em `instalado.json` e pelo id em `PacoteModelar` e atualizado onde está; mais de um candidato é recusa. Só os assets gerados são gravados, e reinstalar o mesmo pacote não muda arquivo. O prefab sai sem controlador; o jogo põe o dele no Animator e usa os `.anim`.

O prefab leva um esqueleto só, com as malhas de todos os níveis e um `LODGroup` pelas frações (nenhum quando há um nível), o avatar Generic no osso raiz, `loopTime` conforme o manifesto, os eventos `contato:<apoio>/<ponto>`, `solta:<apoio>/<ponto>` e `evento:<nome>`, recebidos em `PacoteModelar.Evento`, a velocidade de cada clipe em `PacoteModelar.clipes`, os limites para fora da tela medidos nos clipes, e os encaixes, colisores e dados quando o manifesto os traz. `boneco`, `pecas` e `zonas` ainda não são montados. Os clipes do pacote são curvas de osso, e a Unity com avatar Humanoid só anima por curva de músculo: a montagem e o instalador recusam `--avatar=humanoid` em pacote com clipes, e quem os quer tocando fica no Generic, que é o de partida. `--avatar=humanoid` com `--mapa` só vale para pacote sem clipes, para animação de fora, sem promessa de que ela sirva. A fração da tela em que um nível dá lugar ao próximo é a do perfil (`FRACOES`, em `src/perfis.js`), e `--fracao` a troca.

Instalar uma versão nova edita o mesmo prefab: guid, objetos, componentes e filhos que o jogo pôs, controlador, camada, tag, eventos próprios nos `.anim` e material trocado pelo jogo continuam. Nó, malha de outro nível (`nome@nível`) ou clipe renomeado pela tabela mantém a identidade. No `LODGroup` e nos colisores e encaixes, o instalador só troca o valor que ainda é o que ele gravou: distância, tamanho, posição, giro e medida mudados pelo jogo ficam, com aviso, e um `LODGroup` posto pelo jogo não é mexido. Colisor e encaixe são o mesmo pelo `id`, não pela posição na lista.

Volta ao valor do pacote a cada instalação: no osso e no nó, o nome, o pai, a posição, o giro e a escala locais; no `.anim`, as curvas, os ajustes de ciclo (`loopTime` e companhia) e os eventos `ModelarEvento`, e o que o jogo editar nisso se perde; no `PacoteModelar`, todos os campos.

Clipe renomeado pela tabela guarda o `.anim` e a referência do controlador, e o instalador avisa cada um, com as duas velocidades quando ela muda: nomes de estado e valores escritos no jogo não mudam sozinhos. Osso que sai do pacote continua no prefab, com aviso de cada um. `-modelarRemoverOssos` o retira quando o jogo não pôs nada nele. Um osso novo pede montar de novo todos os pacotes da classe, e o instalador recusa mudar a pasta comum se algum instalado dela não vier junto. O Humanoid que a Unity não aceita é recusa, sem cair para Generic.

Depois de importar, o instalador confere o que o glTFast anotou de erro em cada `.glb` e se cada imagem dos materiais chegou numa textura do mesmo tamanho; o que faltar é recusado com a causa, e o projeto volta ao que era. O pacote UPM pede os módulos Image Conversion e Unity Web Request Texture, sem os quais o glTFast segue sem a pintura.

A prova do instalador precisa da Unity e não roda no CI: `node modulos/pacote-gltf/prova-unity/rodar.mjs` monta os pacotes, cria um projeto descartável, instala e mede, e sai com 0 só quando tudo passa. Um segundo projeto, com o pacote UPM sem os módulos de imagem, prova a recusa do corpo pintado. O editor sai de `MODELAR_UNITY` ou da instalação mais nova do Hub. Rodá-la é obrigatório ao mexer em `unity/`.

`node modulos/pacote-gltf/prova-unity/medir.mjs <saida> <id>[,<id>...] --clipe=<id>` mede 40 cópias animadas dos pacotes de `<saida>` num executável, cinco rodadas com a mediana, e a procura do instalador num projeto com 5.000 prefabs a mais (`--so=copias` ou `--so=prefabs` faz uma só). Abre uma janela por rodada, mede a carga da máquina antes de cada uma e marca as que começaram ocupadas, cujos tempos são teto e não valor limpo. Recusa a medida quando o `.glb` tem imagem e a cena não mostra. Chamadas de desenho, triângulos e memória não dependem da carga. Celular não se mede daqui.

O módulo não conhece objeto nenhum: não importa família, e um teste recusa palavra de domínio no código dele. O que o pacote ainda não leva é câmera, alvo de morfo, compressão e arquivo de fora, e cada um é recusado.
