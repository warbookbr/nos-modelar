# Encaixe com giro, normal suave na exportação e cinco conferências de cena

**Estado:** concluído

**Núcleo:** não

**Território:** `modulos/exportador-gltf/`, `tools/modelar/exportar-gltf.mjs`, `tools/modelar/exportar-gltf.test.mjs`, `src/autoria/conferencias-de-cena/`, `tools/modelar/conferir-cena.mjs`, `tools/modelar/conferir-cena.test.mjs`, `docs/modelar/banco-de-provas/conferencias-de-cena-2026-12-24/`

**Responsável:** a IA da sessão conduz; a pessoa aprovou: "faça em paralelo trazer as ferramentas, sim, pode abrir" (por: brigsd, 2026-12-24).

**Repositório e base:** este repositório, no commit 314accc4d. A origem é o ramo `rascunho/jogo`, commit 94930b61a, que não é juntado: dele se lê o código e se refaz o que serve.

## Problema observado

O ramo `rascunho/jogo` tem três capacidades que a main não tem, medidas em 2026-12-24 no commit 94930b61a. O exportador glTF de lá grava na âncora o giro que a peça encaixada recebe, e aceita tirar as normais mantendo a quebra das faces sólidas. O `rascunho-jogo/gerar-cena.mjs` tem cinco conferências, cada uma nascida de um defeito que a pessoa viu na imagem: sobreposição só na tela da câmera, pisos no mesmo plano, objeto na faixa de passagem, apoio que não acontece e peça dentro de outra. Elas moram num script com nomes de casa, e outro conjunto de peças comete os mesmos erros sem aviso.

## Resultado

O exportador grava o giro da âncora e oferece a normal suave com quebras, e um comando confere qualquer cena declarada e acusa os cinco defeitos, dizendo a peça, a regra e a medida.

## Filtro Agent-First

- Âncora com giro e normal com quebras: **USAR DIRETO** a mudança do ramo, com teste próprio e o README do exportador.
- As cinco conferências: **REFATORAR** para funções puras que recebem a cena, a câmera e as tolerâncias como dado.
- Faixa livre e apoio: **ENVOLVER** como declaração na cena.

## Incluído

- o quarto número da âncora, em graus, gravado na rotação do nó e em `extras.rotY`;
- `--sem-normais=quebras`;
- as cinco conferências, o formato da declaração e o comando;
- um caso certo e um com defeito plantado por conferência;
- a cena do ramo como prova, lida fora do repositório;
- os cinco achados do kit japonês anotados no backlog.

## Excluído

- peças, paletas, cenas e arquivos 3D dos dois ramos;
- aspereza e transparência de material, que pedem plano próprio;
- contrato de variantes e limites lidos do guia, que ficam no rascunho da entrega por guia;
- física, colisão dinâmica e articulação.

## Gate de saída

1. sem o quarto número e sem a opção nova, os bytes exportados das peças dos testes são idênticos aos de antes, com 0 diferença;
2. o giro da âncora sai certo em 4 direções e num ângulo quebrado, somado ao giro da peça, com erro de até 0,001 grau;
3. as 5 conferências aprovam o caso certo e reprovam o defeito plantado, com peça, regra e medida na mensagem;
4. a cena do ramo dá o mesmo resultado que o `gerar-cena.mjs` nas 5 regras, no caso certo e nos defeitos plantados, e a diferença que houver está explicada;
5. nenhum nome de casa, móvel, planta, veículo ou destino no código novo;
6. o formato da declaração escrito, com um exemplo que roda.

## Fatias

1. O exportador: âncora com giro e normal com quebras.
2. As cinco conferências e o comando.
3. A prova com a cena do ramo e a documentação.
4. Fechamento.

## Riscos e parada

Parar se alguma conferência precisar saber o que é a peça para funcionar, ou se a mudança do exportador alterar a saída de quem não pediu nada novo.

## Andamento

As fatias 1, 2 e 3 foram feitas em 2026-12-24, com as medidas em [conferências de cena, o formato e as medidas](../banco-de-provas/conferencias-de-cena-2026-12-24/README.md). O exportador grava o giro da âncora e aceita `--sem-normais=quebras`, com onze arquivos de antes e depois iguais byte a byte. O comando `npm run conferir:cena` roda as cinco conferências, e a cena do ramo dá o mesmo resultado que o script dela no caso certo e nos defeitos plantados. As diferenças que o sorteio de posições achou vêm do giro, que aqui mede a caixa girada, e da ordem na tela, que aqui sai do plano que separa as caixas; as duas estão explicadas no registro. Falta o fechamento, com a citação do comando numa ficha ou guia, que o registro de ferramentas cobra quando o plano deixar de estar ativo.

## Fechamento

Concluído em 2026-12-24, com os seis itens do gate medidos no registro do banco de provas: 11 arquivos iguais byte a byte, 32 giros dentro de 0,001 grau, 33 testes das conferências e do comando, e a cena do ramo com 0 achados no caso certo e os mesmos achados nos 18 defeitos plantados. A comparação com o ramo usou um tradutor que ficou fora do repositório, e o CI não a refaz. A normal suave não foi vista num programa de destino.

Devolução ao Cérebro: `.claude/skills/auditar-montagem/SKILL.md`, `.claude/skills/auditar-montagem/references/revalidar.md`, `docs/modelar/usar/EXPORTACAO.md`
