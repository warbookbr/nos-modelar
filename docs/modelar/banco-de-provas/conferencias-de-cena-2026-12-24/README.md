# Conferências de cena: as medidas

Provas do plano [encaixe com giro e conferências de cena](../../decisoes/PLANOS-ENCERRADOS.md).

O comando e o formato da declaração estão no guia [conferir uma cena](../../usar/CONFERENCIAS-DE-CENA.md), e o exemplo que roda é [`exemplo.json`](exemplo.json).

## Fatia 1: o giro da âncora e a normal com quebras

Onze arquivos foram exportados antes e depois da mudança, com `sha256sum` igual nos onze: cinco sem opção nenhuma (a caixa de prova, a peça transparente, o abajur, os materiais de prova e a montagem do braço), a caixa nos quatro valores de `--frente` com `--origem=chao`, e a caixa e o abajur com `--sem-normais`. Em `npx vitest run tools/modelar/exportar-gltf.test.mjs` o giro da âncora é lido do quaternio gravado, para oito ângulos (0, 90, 180, 270, 37,25, -12,3, 359,999 e 725,5) somados aos quatro giros da peça, e o erro fica dentro de 0,001 grau nos 32 casos. Com `--sem-normais=quebras` a caixa de prova sai sem o atributo de normal, com o mesmo número de vértices da saída com normal e mais vértices que a de `--sem-normais`.

## Fatia 2: as cinco conferências

Em `npx vitest run src/autoria/conferencias-de-cena tools/modelar/conferir-cena.test.mjs` (33 testes) a cena certa passa nas cinco, e cada defeito plantado é acusado só pela conferência dele, com a peça e a medida conferida contra a conta à mão. Outros casos cobrem o que cada regra não pode acusar: a peça encostada, a que está em cima de outra, o canto vazio da peça girada 45 graus. A ordem na tela é provada por raios sorteados contra pares de caixas, com a conta do raio feita no teste.

## Fatia 3: a cena do ramo de rascunho

O script do ramo, com a cena e os arquivos 3D dele, foi extraído para uma pasta temporária e rodou lá, sem que nada entrasse neste repositório. A cena tem três níveis, de 253, 306 e 367 itens. Um tradutor, também fora do repositório, escreveu cada nível no formato novo e comparou os achados dos dois pares a par. As caixas lidas dos 61 arquivos 3D são idênticas às que o script lê.

| Ensaio | Resultado |
|---|---|
| Caso certo, três níveis | 0 achados nos dois |
| 18 ensaios plantados à mão, entre eles o piso rebaixado, a faixa ocupada, o apoio 20 mm acima e a peça dentro de outra | os mesmos achados nos 18; em 2 deles nenhum dos dois acusa |
| Uma peça sorteada posta em lugar sorteado, giro múltiplo de 90 | 390 de 390 casos iguais, 548 achados |
| O mesmo, com giro qualquer | 333 de 390 casos iguais |
| O mesmo, com a caixa alinhada ao mundo no lugar da girada | 386 de 386 casos iguais |
| Só a peça que tapa outra na tela, giro múltiplo de 90 | 386 de 400 casos iguais |
| Só a peça que tapa outra na tela, giro qualquer | 310 de 400 casos iguais |

Os dois ensaios sem achado são os que põem a árvore em (8,3; 5,5), que as notas do ramo dizem ser pego. No script de hoje quem o pega é a distância mínima entre a árvore e as vizinhas, que não é uma das cinco regras; na tela ela não tapa nada nessa posição. A árvore posta na diagonal do carro é acusada na tela pelos dois.

As diferenças têm duas causas. A primeira é o giro: o script do ramo mede a caixa alinhada ao mundo que envolve a peça girada, e a ferramenta mede a caixa girada, de modo que o canto vazio deixa de ser acusado. No sorteio com giro qualquer, os 111 achados a mais são todos do ramo, e trocar a caixa girada pela alinhada zera a diferença. Os dois achados a mais de peça dentro de outra no sorteio da peça que tapa, com giro múltiplo de 90, têm a mesma causa, porque a outra peça do par está girada 45 graus.

A segunda é a ordem na tela. O script do ramo compara a posição x e z das duas peças para dizer qual está na frente, e a ferramenta usa o plano que separa as duas caixas. No sorteio com giro múltiplo de 90 sobram 12 diferenças, conferidas por 3600 raios cada uma: em 3 o ramo acusava uma peça que está atrás, e em 9 as duas caixas se cruzam no espaço, caso em que não há uma na frente da outra e a regra de peça dentro de outra as acusa. Com giro qualquer são 33: 4 em que a peça está atrás, 16 em que nenhuma linha de visão passa pelas duas, 11 em que as caixas se cruzam e 2 em que a fração da caixa girada fica abaixo do limite.

O script do ramo tem outras regras, próprias daquela cena, que ficam fora destas cinco: as distâncias mínimas entre peças, a peça que precisa estar dentro de uma área, o alinhamento do portão com a calçada e a passagem mínima.
