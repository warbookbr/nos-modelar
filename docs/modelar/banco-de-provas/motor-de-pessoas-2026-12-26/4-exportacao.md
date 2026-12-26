# Frente 4: exportação do pacote humanoide
Marcas: [M] medido por mim em 2026-12-26 sobre o commit `874616807`; [L] lido, com o lugar; [S] suposto. Os scripts e as saídas brutas estão em `tmp/motor-humanoide/exportacao/`. A prova na Unity usou 6000.6.11f1 e glTFast 6.22.0, as versões que o estudo anterior registra para o jogo [L `corpo-e-movimento-2026-12-26/5-revisao.md:99`], no renderizador embutido e num PC com RTX 5070. Não medi celular, web nem URP.
## Recomendação
Um pacote é uma pasta com arquivos `.glb` separados (corpo por nível, clipes por classe de estatura, acessórios), imagens e um manifesto. Um módulo geral, `modulos/pacote-gltf/`, adequa, confere e compara pacotes sem saber o que é uma pessoa. O humanoide entra só como um descritor de dados na família do corpo. Um script de editor da Unity, versionado aqui, monta o prefab pelo manifesto. A primeira fatia deve separar os clipes do corpo e fundir os materiais. São os dois maiores ganhos medidos, e nenhum muda a forma nem o movimento.

| Alternativa descartada | Motivo |
| --- | --- |
| Um `.glb` com tudo, como hoje | os 13 clipes são 510 dos 712 KB do arquivo e se repetem por personagem [M] |
| FBX | a Unity o importa com Humanoid pronto, mas exige escrever outro formato e outra conferência; o avatar Humanoid saiu válido a partir do nosso glTF [M] |
| Extensão de nível de distância no glTF (`MSFT_lod`) | o glTFast a lista como não investigada [L documentação do pacote, `features.md`]; o nível vai no manifesto |
| Esperar o glTF 2.1 | terá referência entre arquivos e formas de colisão, mas em junho de 2026 a especificação ainda estava em elaboração [L khronos.org/blog/introducing-gltf-2.1-with-complex-scenes]; os nomes do manifesto devem permitir a passagem depois |
## O que foi medido no Zumbi B
O arquivo tem 712 KB: 510 de clipes (445 de dados e 66 de JSON) e 202 de malha. São 3.264 triângulos, 3.354 vértices, 21 ossos, 16 materiais e 13 clipes, com 16,5 s ao todo. A versão de longe tem 632 KB, 1.986 triângulos e 12 materiais. O validador dá 0 erro. [M]

| Passagem | Resultado [M] |
| --- | --- |
| clipes num arquivo só deles, usados pelo zumbi e pela pessoa | 1.365 posições de osso por corpo, pior desvio 0,001 mm; os dois esqueletos são iguais |
| 16 materiais fundidos em 1, com a cor por vértice | mesmos vértices e nenhum ponto da imagem com diferença acima de 4/255 |
| pele deformada na Unity contra a nossa conta | 3.354 vértices em 3 poses, pior 0,001 mm |
| tipos compactos na malha fundida | 194 para 128 KB no arquivo, até 0,21 mm de desvio; na memória da Unity não muda nada (513 KB nos dois) |
| rotação dos clipes em 16 bits | 502 para 296 KB no arquivo, 0,09 mm; na memória da Unity não muda nada (4.930 KB) |
| tirar chaves por ângulo, 0,05 e 0,2 grau | memória dos clipes de 4.930 para 3.003 e 1.416 KB, mas a mão se desvia 2,7 e 7,1 mm |

Compactar o arquivo serve à web e ao download, e não diminui o jogo na Unity. O que o diminui ali é compartilhar os clipes e tirar chaves. A redução de chaves precisa ser limitada pela posição do osso no mundo, e não pelo ângulo. Custo no jogo de teste, em milissegundos, com sombra e todos os corpos à vista [M]:

| Cópias | Versão | Processador | Placa | Chamadas |
| --- | --- | --- | --- | --- |
| 40 | 16 materiais | 2,2 | 14,8 | 3.172 |
| 40 | 1 material | 2,0 | 7,2 | 202 |
| 40 | 1 material e nível de longe | 2,4 | 4,4 | 202 |
| 200 | 16 materiais | 5,4 | 82,5 | 15.940 |
| 200 | 1 material | 4,2 | 32,0 | 1.000 |
| 200 | 1 material e nível de longe | 5,4 | 15,9 | 999 |

É uma rodada só, com mediana de 4 s por caso, e as cópias são do mesmo zumbi; 40 personagens distintos podem custar mais. O nível de longe economiza placa e custou um pouco mais de processador.
### Estimativa para 8, 40 e 200 personagens distintos
Conta sobre as medidas acima, com nível de perto e de longe por personagem. "Repetidos" grava os clipes uma vez por personagem.

| Parcela, em MB | 8 | 40 | 200 |
| --- | --- | --- | --- |
| arquivos de hoje (perto e longe, cada um com os clipes) | 10,5 | 52,5 | 263 |
| arquivos com clipes comuns e tipos compactos | 1,9 | 8,3 | 40 |
| no jogo da Unity, malhas mais clipes repetidos | 21 | 104 | 522 |
| no jogo da Unity, malhas mais clipes comuns | 5,4 | 18 | 82 |
| somar imagem própria de 512 em BC7, com mipmaps (0,33 cada) | 2,7 | 13 | 67 |
| somar 8 imagens comuns no lugar das próprias | 2,7 | 2,7 | 2,7 |

As linhas do jogo usam o tamanho gravado no jogo compilado: 257 KB por malha de perto, 151 por malha de longe e 2.264 pelos clipes [M]. Cada classe de estatura a mais soma um conjunto de clipes. A imagem é conta, porque a pintura ainda não existe no HEAD.
## 1. O pacote
```
pacotes/<id>/
  pacote.json                 manifesto
  corpo.perto.glb  corpo.medio.glb  corpo.longe.glb
  pecas/<id-da-peca>.glb      roupa ou acessório separado, preso ao esqueleto ou a um encaixe
  imagens/<papel>-<px>.png    cor; normal e aspereza só no perfil realista
  relatorio.json              o que a adequação mudou e as medidas
comum/<classe>/
  esqueleto.json  clipes.glb  movimentos.json
```

O manifesto, `modelar.pacote@1`, leva: `id` estável; `versao` (maior.menor.correção); `perfil`; `origem` (ficha e sha256, commit); `licenca` e autoria; `arquivos` (papel, caminho, bytes, sha256); `esqueleto` (classe, sha256, tabela para os nomes Humanoid); `clipes` (id, sha256, duração, repete, velocidade, contatos, golpe); `niveis` (arquivo e fração da altura da tela); `materiais` (id, imagem, zonas); `encaixes` (id, osso, posição, giro); `colisores` e `boneco` (osso, forma, medidas, massa, limites); `dados` (altura, raio, centro de massa, olhos); `pecas` (id, lugar no corpo, regiões escondidas, com que não combina). Campo desconhecido é recusado, e há migração por versão, como na ficha. Roupa: fundida no corpo para multidão, separada para personagem que troca de roupa no jogo. O perfil escolhe. A separada usa os mesmos ossos e esconde as regiões de pele que declara. Colisores e boneco solto saem de cápsulas por osso, medidas da malha pela ferramenta, com os limites de junta que o esqueleto já declara. A massa sai do volume e pede revisão no jogo.
## 2. Perfis
Números de partida nossos [S], a confirmar com o jogo e no aparelho. O repositório cita só um guia antigo da Unity: 300 a 1.500 triângulos no celular e 1.500 a 4.000 no desktop [L `2-corpo-e-pele.md:93`].

| Teto por personagem | Móvel | Web | PC | Realista |
| --- | --- | --- | --- | --- |
| triângulos de perto, médio e longe | 2.000, 900, 300 | 3.500, 1.500, 500 | 5.000, 2.000, 600 | 60.000, 20.000, 5.000 |
| vértices de perto | 2.500 | 4.000 | 6.000 | 70.000 |
| ossos | 24 | 30 | 60 | 120 |
| ossos por vértice | 2 | 2 | 4 | 4 |
| materiais | 1 | 1 | 2 | 5 |
| imagem | 256 | 512 | 1.024 | 4.096 |
| arquivos do personagem, sem clipes | 150 KB | 250 KB | 1 MB | 40 MB |
| desvio aceito na adequação | 2 mm | 2 mm | 1 mm | 0,3 mm |

O Zumbi B passa hoje em web e PC, menos nos materiais, e não passa no móvel, onde a versão de longe serviria de perto. A adequação é uma lista de passagens em ordem fixa. Cada uma declara o que perde, mede o resultado e o escreve no relatório. A ordem é: escolher os níveis no gerador, pelo detalhe; reduzir a malha pronta só quando não há gerador; tirar pele escondida sob roupa separada, deixando uma margem sob a barra, com prova nos clipes; fundir materiais de mesma natureza, com cor por vértice ou imagem comum; juntar imagens num atlas, com margem entre as ilhas; cortar influências e fundir ossos pela tabela `fundidos`, que o formato já prevê [L `modulos/movimento/FORMATO.md`]; tirar chaves dos clipes até o desvio aceito no mundo, sem tocar nos instantes de contato; compactar os tipos numéricos, só na web. Quando a passagem que falta mudaria a forma além do desvio aceito, o módulo recusa e diz quanto falta. Transparente, emissivo e opaco não se fundem.
## 3. Unity e outros motores
O glTFast lê pele com 4 ossos por vértice, cor por vértice, `KHR_mesh_quantization`, `EXT_meshopt_compression`, `KHR_texture_basisu` e `KHR_texture_transform` [L `features.md` do pacote]. Os clipes chegam prontos para o Animator, sem ficar ligados a ele. O clipe `golpe`, que não repete, já chegou marcado como repetido na prova anterior, e o script corrige [M naquela prova]. A Unity inverte o X; a escala é 1 e a frente é +Z.

| Script daqui, versionado em `modulos/pacote-gltf/unity/` | Do jogo |
| --- | --- |
| avatar, LODGroup, eventos de contato e golpe, repetição, encaixes, colisores, boneco solto, limites do corpo fora da tela, conferência do sha256 e do manifesto | shader, máquina de estados, inteligência, dano, som, camadas de física, distâncias finais dos níveis |

Montei por script, na Unity, o avatar Generic, o Humanoid, o LODGroup com os dois níveis no mesmo esqueleto e um evento gravado no clipe [M]. O Humanoid saiu válido no repouso de hoje e com os braços em T, embora a documentação peça T [L docs.unity.com, Configuring the Avatar]. Um clipe nosso tocando num avatar Humanoid não foi testado, e a qualidade da troca de corpo também não. Recomendo Generic para os nossos clipes e o Humanoid como opção do pacote. Unreal, Godot e web leem os mesmos arquivos; cada um ganha um leitor do manifesto só quando houver consumidor.
## 4. Conferência automática
Todo pacote passa por: validador do glTF com 0 erro, e aviso só em lista declarada; ida e volta, lendo o arquivo e comparando malha, pesos, clipes e materiais dentro do desvio do perfil; duas gerações com o mesmo sha256 no Windows e no CI; manifesto em que todo sha256, osso, clipe, encaixe e imagem existe; e os tetos do perfil.
Na Unity em lote conferem-se osso, pele e eventos, com até 0,1 mm sem compactar. A silhueta da página contra a da Unity, na mesma câmera e sem luz, deve ter ao menos 99% de sobreposição [S], com defeito plantado reprovado. A prova de lote levou 95 s, com o jogo compilado [M]. Ela roda aqui sob pedido e na entrega. No CI não, porque a licença da Unity é da máquina. A medida de custo abre uma janela e fica à parte.
## 5. Atualização
Troquei no mesmo caminho o arquivo do zumbi pelo da pessoa [M]. Os 13 clipes, a malha e os 13 materiais de mesmo nome guardaram o id. Os nós da hierarquia perderam todos os ids (0 de 23), porque o nome da cena mudou de `corpo-zumbi` para `corpo-neutro`. Com o nome da cena mantido, 23 de 23 ficaram. A referência na Unity depende dos nomes, portanto:
- nome de cena, nó, osso, malha, material e clipe é id permanente: não leva versão, perfil nem número de ordem;
- o nome da cena passa a ser fixo (`personagem`), e o caminho do arquivo e o `.meta` ficam os mesmos;
- `npm run pacote -- comparar <a> <b>` lista o que entrou, saiu e mudou, com o maior desvio, e classifica: correção (só valores), menor (acrescenta), maior (some id, muda osso, repouso ou encaixe);
- mudança maior exige tabela de nome antigo para nome novo, ou o pacote é recusado.
## 6. Outros objetos
O módulo recebe um descritor com partes, níveis, materiais, pontos, colisores, clipes e dados, e trata tudo como nó, malha e ponto. Quem monta o descritor é a família: `procedural/familias/corpo/pacote.js` agora, carro, porta ou arma depois. O esqueleto é opcional. Um teste do módulo usa uma caixa sem ossos, e outro recusa importação de `procedural/familias/` e palavras de corpo dentro do módulo.
## O que existe, e o que falta
Aproveita-se: `gerarGltf`, a pele, os clipes e o osso auxiliar; a leitura do `.glb`; paleta, orçamento, âncoras e manifesto de peças de `conferencia.js`; o `movimentos.json`; os sha256 da ficha; `Prova.cs` e `Medidor.cs`. Falta: exportar clipes sem malha; fundir materiais; âncora presa a osso (hoje pele e hierarquia de montagem não se combinam em `gerarGltf`); nível médio; manifesto de personagem; perfis; comparação; script da Unity; colisores; dados do personagem. O comando `corpo exportar` só conhece os corpos do catálogo, e não qualquer ficha salva [L `tools/corpo/corpo.mjs`]. Todo material sai de dupla face, e o corpo fechado não precisa.
## Fatias
| # | Entrega visível | Gate | Arquivos |
| --- | --- | --- | --- |
| 1 | Zumbi B e pessoa em pasta, com clipes comuns e 1 material, tocando na Unity | desvio até 0,1 mm; imagem igual a menos de 4/255; corpo sem clipes até 200 KB; até 6 chamadas por corpo com sombra | `modulos/pacote-gltf/` novo, `tools/pacote/` novo, `procedural/familias/corpo/pacote.js` novo |
| 2 | manifesto, conferência e `comparar` | 10 de 10 defeitos plantados recusados; 23 de 23 nós com o id guardado | `modulos/pacote-gltf/`, `tools/pacote/` |
| 3 | script da Unity que monta o prefab inteiro | prefab em lote, com níveis, eventos e encaixes; troca de versão sem referência perdida | `modulos/pacote-gltf/unity/` |
| 4 | perfis móvel, web e PC, com relatório | o mesmo zumbi cabe nos três ou é recusado com o número que falta | `modulos/pacote-gltf/src/` |
| 5 | encaixes, colisores e boneco solto, vistos na página e na Unity | encaixe a até 1 mm do osso em 13 clipes; cápsula cobre ao menos 90% do volume de cada osso | `procedural/familias/corpo/pacote.js`, `tools/corpo/pagina/`, `modulos/exportador-gltf/src/pele.js` |
| 6 | roupa separada, pele escondida e atlas | 0 ponto de pele aparecendo nos 13 clipes; uma chamada por material | espera a frente de roupa |
| 7 | lote de 40 personagens distintos no jogo | cabe no tempo que o jogo reservar | consumidor |

As fatias 1 a 4 trabalham sobre o glTF já gerado e quase não tocam no que o outro agente muda agora. A 5 e a 6 esperam a imagem no corpo. O plano ativo já tem `modulos/exportador-gltf/` e `tools/corpo/` no território, então este trabalho precisa de plano próprio com `modulos/pacote-gltf/` e `tools/pacote/`, ou de um acréscimo ao ativo.
## Riscos e parada
Se a fusão mudar a imagem no URP do jogo, a fatia 1 para e troca a cor por vértice pela imagem de paleta. A cor por vértice ocupa 16 bytes por vértice depois de importada [M]. Se a redução de chaves não baixar os clipes à metade dentro de 1 mm, ela sai do perfil, e a economia fica só no compartilhamento. Se o glTFast mudar a regra dos ids, o teste da troca acusa; a versão do pacote fica fixa no manifesto. Se o atlas passar do tamanho do perfil sem perda visível, as imagens ficam separadas por classe de personagem.
## O que não foi citado e entra na conta
A licença e a autoria no manifesto; retirada de personagem que o jogo já usa; mistura de clipes entre classes de estatura; rosto e dedos, que aumentam os ossos; ordem de desenho de cabelo transparente; limites do corpo fora da tela; acesso do jogo a uma versão antiga; e um cadastro do que cada jogo já recebeu.
## Decisões da pessoa
1. Plataforma do primeiro perfil. Recomendo PC, com o móvel conferido desde já, sem prometê-lo antes de medir num aparelho.
2. Roupa fundida ou trocável no jogo. Recomendo fundida para a multidão e separada só para o jogador e personagens principais.
3. Onde fica o script da Unity. Recomendo mantê-lo aqui, com cópia no jogo por versão.
4. Licença gravada no pacote. Recomendo "uso próprio, todos os direitos reservados" até ela dizer outra coisa.
