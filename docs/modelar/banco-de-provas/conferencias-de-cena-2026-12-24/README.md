# Conferências de cena — o formato e as medidas

Provas do plano [encaixe com giro e conferências de cena](../../planos/2026-12-24-encaixe-com-giro-e-conferencias-de-cena.md).

## O comando

`npm run conferir:cena -- <cena.json> [--json]` lê uma cena declarada e acusa cinco defeitos que a medida da peça sozinha não vê, cada um com a regra, as peças, a medida e o limite. Sai com 0 quando a cena passa, com 1 quando alguma conferência acusa e com 2 quando a declaração ou um arquivo não pode ser lido. O exemplo que roda é [`exemplo.json`](exemplo.json): `npm run conferir:cena -- docs/modelar/banco-de-provas/conferencias-de-cena-2026-12-24/exemplo.json`. A conta mora em `src/autoria/conferencias-de-cena/`, em funções puras.

## O formato da declaração

A unidade é o metro, o y aponta para cima e o giro é em graus, em y, positivo de +z para +x, como o `rotY` da âncora do exportador glTF. Todo campo desconhecido e todo nome que não existe na cena é recusado. A cena abre com `"formato": "mecanifica.cena-declarada"` e `"versao": 1`, e pode levar uma `nota`.

| Campo | O que declara |
|---|---|
| `pecas` | A lista de peças: `id`, `glb` (caminho a partir da pasta da cena) ou `caixa` (`{ "min", "max" }`), `posicao` `[x, y, z]`, `giro` (qualquer ângulo, padrão 0), `grupos` (nomes livres, que as regras citam) e `topoDoPiso` (a altura do piso da peça, a partir da posição dela, só na peça que é chão). |
| `camera` | `elevacao` (0 a 90) e `azimute`, numa câmera ortogonal: azimute 0 é a câmera do lado de +z e 90 a do lado de +x. Obrigatória quando há `tela`. |
| `tela` | Regras `{ nome, cobre, alvos, exceto, fracaoMaxima, fracaoDe, qualquerOrdem }`: a peça de `cobre` que está na frente da de `alvos` e tapa mais que `fracaoMaxima` (padrão 0) da caixa projetada. A fração é da caixa do alvo, ou da peça que cobre com `"fracaoDe": "cobre"`. `qualquerOrdem` acusa também a peça que está atrás. |
| `faixas` | Faixas livres `{ nome, centro, tamanho, giro, altura, impede, exceto }`, com `centro` e `tamanho` em x e z. Sem `altura` a faixa vale em toda a altura, e sem `impede` vale para todas as peças. |
| `apoios` | Apoios esperados `{ peca, sobre, altura }`: a base de `peca` na altura do topo da caixa de `sobre`, ou em `altura` contada da posição de `sobre`, com a pegada inteira dentro da dela. Sem `sobre`, `altura` é a do mundo e só a altura se confere. |
| `cruzamentos` | Regras `{ nome, entre, com, exceto, vista, acusa, esperados }`: os pares de `entre` (padrão todas as peças) entre si, ou de `entre` com `com`. `vista` é `volume` (padrão) ou `pegada`, sem a altura; `acusa` é `cruzar` (padrão) ou `conter`, só a peça inteira dentro da outra. `esperados` lista os pares que se cruzam de propósito, `{ "par": [a, b], "motivo" }`. |
| `tolerancias` | `encosto` (0,000001 m), `mesmoPlano` (0,005 m), `areaComum` (0,0001 m²) e `apoio` (0,005 m), cada uma com o padrão que está entre parênteses. |

`cobre`, `alvos`, `impede`, `entre`, `com` e `exceto` são listas de ids de peça ou de grupos. Os pisos no mesmo plano não têm regra a declarar: conferem-se todas as peças com `topoDoPiso`. O resultado diz quais conferências a cena não declarou, e a cena sem nenhuma é recusada.

A medida é entre caixas envolventes giradas. A peça oca ou em L acusa também o vazio dela, e a resposta para isso é o par em `esperados`, com o motivo. O contato exato entre malhas continua na auditoria de interseções da montagem.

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
