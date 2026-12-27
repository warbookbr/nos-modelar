# Pacote para o jogo, fatias 1 e 2

Medidas de 2026-12-26 na Unity 6000.6.11f1 com glTFast 6.22.0, no renderizador embutido, sobre os corpos `zumbi` (Zumbi B), `zumbi-longe` e `neutro` (pessoa 1) do catálogo, cuja malha tem o mesmo sha256 das fichas `zumbi-b` e `pessoa-1`. O análise de partida está em [a frente de exportação](../motor-de-pessoas-2026-12-26/4-exportacao.md), e os ensaios em [TENTATIVAS](TENTATIVAS.md). O projeto de prova fica em `tmp/pacote/unity/` e não é versionado.

| Medida | Resultado |
| --- | --- |
| mesmos clipes no Zumbi B (perto e longe) e na pessoa 1, 1.365 posições de osso em cada | pior 0,0015 mm contra a conta do núcleo |
| imagem com e sem fusão, 4 rumos de 600 por 800 (Zumbi B perto e longe, pessoa 1, pessoa 1 com imagem) | nenhum ponto muda mais de 4/255; maior 1, e 0 no corpo com imagem |
| controle: imagem do Zumbi B contra a da pessoa 1 | 252.619 pontos mudam, maior 192 |
| corpo de perto sem clipes | Zumbi B 193,9 KB (eram 712); pessoa 1 141,2 KB (eram 661) |
| corpo de longe sem clipes | Zumbi B 114,8 KB (eram 632) |
| clipes comuns | 511,3 KB, uma vez por classe |
| materiais | 16 para 1, 12 para 1 e 13 para 1 |
| troca do Zumbi B pela pessoa 1 no mesmo caminho | 23 de 23 nós, 23 de 23 transformações, malha e material com o mesmo id |
| troca por uma versão com um osso a mais | 23 de 23 nós antigos guardados |
| Animator guardado antes da troca (controlador, avatar e prefab), com o pacote trocado no lugar pela ferramenta | guid dos clipes e dos `.meta` igual, 13 de 13 estados com clipe, 22 ossos na pele sem nulo, pior 0,0015 mm |
| controle: um clipe renomeado em `clipes.glb` | 12 de 13 estados com clipe, pior 384 mm |
| controle: troca dos arquivos exportados, sem o pacote | 0 de 23 nós |

A revisão adversária das duas fatias achou a conferência aceitando manifesto e arquivo alterados. Depois da correção, `campos.test.js` altera um de cada vez cerca de 470 campos do manifesto e cada propriedade dos `.glb` sem sobrevivente, e 42 mutações do código (conferência, ida e volta, fusão e comparação) derrubam ao menos um teste.

## Fatia 3, instalador da Unity

Medidas de 2026-12-26 num projeto limpo com `com.modelar.pacote` por caminho local, sobre o Zumbi B (corpo pintado da fatia 5 de humanoides de perto e cor lisa de longe, com 2 encaixes, colisores e dados declarados), a pessoa 1 e uma caixa sem ossos. O projeto e o roteiro de prova ficam em `tmp/pacote/` e não são versionados.

| Medida | Resultado |
| --- | --- |
| instalar os 3 pacotes em lote, sem passo manual | 2,5 s no instalador e 14 s com a Unity abrindo |
| ossos do prefab pelos clipes dele, 1.365 posições | pior 0,0015 mm |
| imagem do prefab contra o `.glb` de origem, 4 rumos | perto, pessoa e caixa: nenhum ponto muda mais de 4/255; longe: 1 ponto em 239.695 muda 22 |
| a mesma imagem numa cópia com URP 17.6.0, sem nada baixado | nenhum ponto muda mais de 4/255 |
| malha fora dos limites para fora da tela, 38 instantes de cada clipe | 0 mm |
| eventos em execução | golpe 12 de 12, trote 8 de 8 |
| atualizar para a versão com um osso a mais, com componentes, filhos, controlador, material e cena do jogo | 74 de 74 referências, 13 de 13 estados com clipe |
| nó renomeado pela tabela | mesmo objeto, com o que o jogo pôs |
| defeitos: arquivo adulterado, clipe faltando, versão rebaixada, classe mudando sem os outros, nome sumido sem tabela | 5 de 5 recusados, `Assets` igual byte a byte |

### Correções da revisão do script

Mesmos casos da revisão antes e depois, numa cópia do projeto dela. Depois das correções o projeto de prova acima foi refeito com os `.glb` acrescidos de `extras.movimento`, com os mesmos resultados da tabela, inclusive a imagem em URP.

| Caso | Antes | Depois |
| --- | --- | --- |
| prefab com script faltando | diz MONTADO, prefab não gravado e `instalado.json` na versão nova | recusado com o nome do objeto, antes de copiar |
| arquivo só de leitura | exceção, até 15 arquivos mudados | recusado, 0 mudados |
| pacote que falha no meio, foto do personagem | 16.958 pontos viram 0 | 16.958 |
| `LODGroup` e colisores ajustados pelo jogo | distâncias voltam, o grupo de um nível some, gatilho e camada trocam de colisor | ficam |
| pasta ou prefab movido | duplicado, e o original invisível | atualizado onde está |
| reinstalar o mesmo pacote | 1 arquivo muda nas duas primeiras vezes | 0 |
| prefab aberto com alteração | ao salvar, volta a 1.0.0 com `instalado.json` em 1.1.0 | recusado |
| pasta sem pacote | 0 montados, 0 recusados, saída 0 | recusado, saída 1 |
| `.cs` ou `.meta` no manifesto | copiados para `Assets` | recusados |

`modulos/pacote-gltf/prova-unity/rodar.mjs` é a prova versionada: 19 de 19 conferências nesta data.

## Fatia 4, perfis, peso e custo

Gate 6, pela CLI, sobre o Zumbi B pintado e a pessoa 1. Os tetos estão em `modulos/pacote-gltf/src/perfis.js`.

| Pacote | computador e web | celular |
| --- | --- | --- |
| Zumbi B, perto (3.264 triângulos, 3.492 vértices, imagem 512, 247,2 KB) e longe | passa | recusado: 1.264 triângulos, 992 vértices, 256 de lado de imagem e 99.556 bytes acima |
| malha de longe como nível de perto (1.986 triângulos, 1.946 vértices, 92,2 KB) | passa | passa |
| pessoa 1 (2.742 triângulos) | passa | recusado: 742 triângulos acima |

Os bytes do corpo pintado de perto eram 301,6 KB: imagem 103.104, peso 55.872, normal 41.904, posição 41.904, coordenada de imagem 27.936, índices 19.584 e juntas 13.968. Com peso, normal e coordenada de imagem em 16 bits são 247,2 KB, e o longe vai de 114,8 para 92,2 KB; a imagem não muda. A margem de perto sob os 250 KB é de 2,9 KB. Na Unity, contra o `.glb` de origem em ponto flutuante, em 65 instantes dos 13 clipes, o pior vértice posado difere 0,0035 mm e a pior normal 0,028 grau; a imagem e os limites repetem os números da fatia 3 no renderizador embutido. Em URP, nenhum ponto muda mais de 4/255, maior 1. Nos dois, a textura de 512 do corpo pintado no prefab é igual ponto a ponto ao PNG do `.glb` decodificado fora da Unity.

40 cópias animadas num executável, 1280 por 720, sombra suave, Direct3D12, RTX 5070 e i5-13600KF, medianas de 5 rodadas. A placa estava livre; o processador tinha de 10 a 40% de uso por outros trabalhos, e os tempos dele são teto. A cena não é a do plano, e os tempos não se comparam com os de lá.

| Caso | Placa | Processador (principal) | Chamadas | Trocas | Triângulos desenhados |
| --- | --- | --- | --- | --- | --- |
| Zumbi B, perto | 1,40 ms | 0,79 ms | 204 | 9 | 654.486 |
| Zumbi B, longe | 0,84 ms | 0,76 ms | 204 | 9 | 398.886 |
| pessoa 1 | 1,02 ms | 0,70 ms | 204 | 9 | 550.086 |
| 20 de cada, perto | 1,35 ms | 0,79 ms | 204 | 13 | 602.286 |
| 20 de cada, longe | 1,08 ms | 0,76 ms | 204 | 13 | 474.486 |


A imagem do corpo pintado ocupa 1,44 MB de memória, uma vez para as 40 cópias, e a pessoa 1 não tem imagem; malhas somam de 369 a 1.145 KB e os 13 clipes 2,25 MB. Celular não foi medido.

Com 5.000 prefabs vazios a mais no projeto, a procura do instalador pelos instalados leva 0,39 s (0,01 s sem eles) e reinstalar dois pacotes vai de 1,28 para 2,18 s.

`rodar.mjs` passou a 22 de 22, com três casos: nível renomeado pela tabela, cópias do prefab com o original no lugar e mais de um candidato movido. O primeiro mostrou que renomear um nível exigia na tabela o destino de cada nó dele, e a comparação e o instalador passaram a levar os nós junto do nível.

## Imagem perdida sem aviso

Um projeto que só tinha o pacote UPM não trazia os módulos Image Conversion e Unity Web Request Texture. O glTFast anotava o erro `ImageConversionNotEnabled` no `.meta`, seguia sem a imagem, e o instalador dizia MONTADO. O pacote UPM passou a pedir os dois módulos, e o instalador confere, depois de importar, os erros anotados e a textura de cada material com imagem. `rodar.mjs` compara a textura do prefab com os pontos que ele mesmo pintou, recusa um PNG estragado e, num segundo projeto com o pacote sem os dois módulos, recusa o corpo pintado. `medir.mjs` recusa medir quando a cena não mostra a imagem do pacote.

O projeto descartável só tinha os módulos padrão na primeira abertura, em que o Unity o trata como novo; da segunda em diante ficava só com o que o pacote pede. Rodaram assim `rodar.mjs` (19 de 19 e 22 de 22, só com corpos sem imagem, que não podiam acusar) e uma medida de 40 cópias, descartada. As comparações de imagem das fatias 3 e 4, no renderizador embutido e em URP, rodaram em projetos com os módulos, e foram refeitas com o instalador novo, com os mesmos números. Com a correção, `rodar.mjs` passa 24 de 24 no projeto com os módulos e 3 de 3 no outro.
