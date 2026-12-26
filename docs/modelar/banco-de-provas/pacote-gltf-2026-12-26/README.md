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
