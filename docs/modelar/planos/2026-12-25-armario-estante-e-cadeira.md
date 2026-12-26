# Armário, estante e cadeira do jogo

**Estado:** concluído

**Núcleo:** não

**Território:** `procedural/familias/armario/`, `procedural/familias/estante/`, `procedural/familias/cadeira-giratoria/`, `procedural/familias/cadeira/`, `tools/fixtures/armario-estante-e-cadeira/`, `docs/modelar/ferramentas-por-objeto.json`, `docs/modelar/pesquisas/FERRAMENTAS-POR-OBJETO.md` e `docs/modelar/banco-de-provas/armario-estante-e-cadeira-2026-12-25/`.

**Responsável:** a IA da sessão conduz e mede; a pessoa aprova o plano, a forma de cada família e a troca de qualquer peça do jogo. Aprovado e ativado em 2026-12-25: "sim, aprovo" (por: Tiago, 2026-12-25), em resposta à pergunta se aprovava o plano com agentes em paralelo.

**Repositório e base:** este repositório, a partir do commit 07e21bed6. O consumidor é o jogo em Unity (`Jogo02`), lido no commit 7d30db5 dele, de 2026-12-25.

## Problema observado

Entre os móveis do jogo que as [famílias anteriores](../decisoes/PLANOS-ENCERRADOS.md) não cobrem estão 38 armários, estantes e cadeiras, cada um com receita própria e medidas escritas à mão.

O backlog recomendava ampliar `movel-de-caixa` e `cadeira`. A medida de 2026-12-25, no commit 07e21bed6, mudou a primeira metade. O `movel-de-caixa` constrói um móvel que funciona, com corrediça, rasgo e caixa de gaveta, e o gaveteiro dele, de 5 gavetas, tem 984 triângulos, dos quais uns 170 por gaveta. O `jp-gaveteiro-parafusos` tem 42 gavetas em 1.044 triângulos; por aquela construção passaria de 7.000. O móvel do jogo precisa de uma caixa com a frente desenhada, que é outra construção.

A `cadeira` já é feita de caixas, e os perfis dela têm de 128 a 476 triângulos, contra 440 e 496 das duas cadeiras de madeira do jogo. A ela faltam assento de menos de 440 mm e almofada. A cadeira de coluna com rodízios não tem nenhuma parte em comum com ela.

## Resultado

Três famílias novas e a `cadeira` ampliada refazem, por parâmetro e com a forma aceita pela pessoa, ao menos 30 das 38 peças da tabela, e fazem variantes que o jogo não tem sem receita nova.

## As famílias

A lista saiu das partes, das medidas e de uma imagem de cada peça. A fatia 1 a confirma.

| Família | Peças do jogo que ela deve refazer | O que varia |
| --- | --- | --- |
| `armario`, nova | 23: `jp-armario-alto`, `jp-armarios`, `jp-armario-correr`, `jp-armario-cozinha`, `jp-armario-remedios`, `jp-armario-fraldas`, `jp-arquivo`, `jp-arquivo-moderno`, `jp-criado`, `jp-criado-hospital`, `jp-criado-moderno`, `jp-gavetas-cofre`, `jp-gavetas-frias`, `jp-gaveteiro-parafusos`, `jp-guarda-roupa`, `jp-guarda-roupa-moderno`, `jp-guarda-roupa-pequeno`, `jp-sapateira`, `jp-tv-rack`, `jp-rack-moderno`, `jp-aparador-moderno`, `jp-aparador-cafe`, `jp-estante-executiva` | medidas; até três faixas de frente empilhadas, cada uma aberta, de portas, de gavetas ou de vidro, com colunas e linhas; porta lisa, com quadro ou de correr; puxador; rodapé, pés ou base recuada; tampo |
| `estante`, nova | 9: `jp-estante`, `jp-estante-moderna`, `jp-estante-garrafas`, `jp-estante-lencois`, `jp-estante-paes`, `jp-prateleira`, `jp-prateleira-baixa`, `jp-prateleira-conservas`, `jp-prateleira-metal` | medidas; laterais inteiras ou montantes; níveis; fundo; testeira; borda da prateleira |
| `cadeira-giratoria`, nova | 4: `jp-cadeira-escritorio`, `jp-cadeira-giratoria`, `jp-cadeira-executiva`, `jp-banqueta` | altura; encosto baixo, alto ou nenhum; braços; estrela com rodízios ou base redonda; aro para os pés |
| `cadeira`, ampliada | 2: `jp-cadeira`, `jp-cadeira-cafe` | assento de 340 mm para cima e almofada |

O que fica dentro ou em cima do móvel (livros, garrafas, frascos, etiquetas, televisão) não faz parte da família, e a comparação usa só as partes do móvel. Cada folha e cada frente de gaveta sai como parte com nome próprio, para o jogo poder movê-la.

## Filtro Agent-First

- Caixa, tubo, torno e extrusão: USAR DIRETO.
- Assento e encosto macios: USAR DIRETO o gomo da família `estofado`, como a `cama` já faz.
- `movel-de-caixa`: USAR DIRETO onde o móvel precisa abrir de verdade; não muda. O cadastro de ferramentas por objeto passa a dizer qual das duas usar.
- `cadeira`: REFATORAR só as faixas e a almofada, com os 5 perfis atuais gerando os mesmos bytes.
- Rodízio com garfo, leito clínico e carrinho: ADIAR. O rodízio daqui é a roda simples das cadeiras do jogo.

## Incluído

- as quatro famílias da tabela, com contrato, restrições que dizem o valor que serve, perfis, perguntas de forma e aprovação mecânica;
- uma receita por peça e por variante em `tools/fixtures/armario-estante-e-cadeira/`;
- a comparação com a peça do jogo em medida, triângulos, cor e imagem lado a lado;
- a tabela de tentativas no banco de provas.

## Excluído

- trocar peça no jogo, que é decisão tomada lá;
- operação nova no núcleo, mudança no exportador, textura, material novo e paleta nova;
- as peças com forma própria: `jp-cadeira-maid`, `jp-cadeira-concha`, `jp-cadeira-barbeiro`, `jp-cadeira-de-rodas`, `jp-poltrona-amamentacao`, `jp-banco`, `jp-banquinho`, `jp-armario-de-armas`, `jp-estante-tintas`, `jp-gondola`, `jp-nicho-banho` e os carrinhos;
- os objetos guardados nos móveis.

## Invariantes

O núcleo não ganha nada que fale de móvel. A mesma entrada dá os mesmos bytes. O `movel-de-caixa`, as cinco famílias anteriores e as peças do acervo não mudam. O material continua como escolha por peça.

## Gate de saída

1. ao menos 30 das 38 peças refeitas por perfil, com cada medida externa a até 5 mm da peça do jogo;
2. cada peça refeita com no máximo 110% dos triângulos das partes equivalentes da peça do jogo;
3. 0 par de faces da mesma parte se atravessando, 0 face sem parte e 0 vértice solto;
4. ao menos 2 variantes por família que o jogo não tem, feitas só com parâmetros, entre elas um armário de 8 portas;
5. todo extremo de faixa constrói ou é recusado por restrição declarada, e cada família tem ao menos 1 teste de pedido errado recusado;
6. o mesmo sha256 em 2 gerações, nesta máquina e no CI, e os 5 perfis atuais da `cadeira` com o sha256 de antes;
7. cada tom igual ao da peça do jogo de mesmo nome, conferido por comando em 100% das receitas;
8. a forma de cada família aprovada pela pessoa, com ao menos 1 peça de cada família vista na Unity numa cena de teste.

O item 7 é novo: no plano anterior, o tom errado do tampo da mesa de jantar passou por todas as provas e só apareceu na Unity.

## Fatias

1. Linha de base: confirmar a lista, medir cada peça só pelas partes do móvel, gravar o sha256 dos perfis da `cadeira` e trazer a conferência de cores para o banco de provas.
2. `armario`: a caixa e as faixas da frente, e depois os 23 perfis.
3. `estante`.
4. `cadeira-giratoria`.
5. `cadeira`: a faixa menor e a almofada.
6. Imagens para a pessoa aprovar, teste na Unity e fechamento: guia, cadastro de ferramentas e recomendação seguinte.

As fatias 2 a 5 não dividem arquivo de família e podem ir a agentes em paralelo. O registro, os índices e a conferência ficam com quem conduz.

## Riscos e parada

A `armario` é a mais arriscada, porque 23 peças pedem muita variação. Se passar de 25 parâmetros, parar e voltar à pessoa com a proposta de dividir a família ou deixar peças de fora. As candidatas a sair são `jp-tv-rack` e `jp-armario-fraldas`, que têm divisões lado a lado diferentes na mesma faixa. Se a fatia 1 confirmar menos de 30 peças, a meta se refaz com a pessoa antes de qualquer família começar.

## Andamento

Fatia 1 concluída em 2026-12-25: as 38 peças confirmadas e medidas só pelas partes do móvel, e a conferência das receitas, que inclui os tons, escrita na [linha de base](../banco-de-provas/armario-estante-e-cadeira-2026-12-25/README.md).

Fatias 2 a 5, em 2026-12-25, por quatro agentes em paralelo: 33 das 38 peças saem por perfil, contra a meta de 30, com as medidas a no máximo 3,3 mm das do jogo, no máximo 105% dos triângulos e todos os tons iguais.

- `armario`: 18 peças e 3 variantes, entre elas a de oito portas, com 25 parâmetros ([prancha](../banco-de-provas/armario-estante-e-cadeira-2026-12-25/armario-prancha.png)). Ficaram de fora `jp-tv-rack`, `jp-armario-fraldas`, `jp-armario-cozinha`, `jp-aparador-cafe` e `jp-armario-correr`, que pediriam parâmetros além do limite;
- `estante`: 9 peças e 4 variantes, com 23 parâmetros e cada prateleira na altura da do jogo ([prancha](../banco-de-provas/armario-estante-e-cadeira-2026-12-25/estante-prancha.png));
- `cadeira-giratoria`: 4 peças e 2 variantes, com 21 parâmetros ([prancha](../banco-de-provas/armario-estante-e-cadeira-2026-12-25/cadeira-giratoria-prancha.png)). Os rodízios de duas delas flutuam 3,3 mm no jogo, e aqui tocam o chão;
- `cadeira`: 2 peças e 2 variantes, com 24 parâmetros ([prancha](../banco-de-provas/armario-estante-e-cadeira-2026-12-25/cadeira-prancha.png)). Os 5 perfis que já existiam geram o mesmo hash.

As quatro passaram na aprovação mecânica. Fatia 6, em 2026-12-26: 16 peças entraram na Unity numa cena de teste, apoiadas no chão, com o sombreado e os tons das do jogo. O vidro do armário de remédios não pôde ser avaliado ali, porque a transparência vem da montagem da cidade, e a câmera em movimento não foi testada. As formas foram aprovadas pela pessoa: "Aprovo as formas" (por: Tiago, 2026-12-26). Os 5 perfis antigos da `cadeira` não estavam na prancha e seguem sem aprovação da pessoa. O guia de peças low poly e o cadastro de ferramentas citam as quatro famílias.

## Fechamento

Concluído em 2026-12-26. Das 38 peças da tabela, 33 saem por perfil, contra a meta de 30, com as medidas a no máximo 3,3 mm, no máximo 105% dos triângulos e todos os tons iguais, e as quatro famílias trazem 11 variantes. O conteúdo dos móveis não faz parte delas: antes de trocar uma peça no jogo, livros, remédios, caixas e televisão precisam virar peças separadas. A troca é decisão da pessoa, tomada lá. A leva seguinte recomendada, esse conteúdo, foi ao backlog.

Devolução ao Cérebro: `docs/modelar/guias/modelar-pecas-low-poly.md`, a seção do móvel e da porta por família.
