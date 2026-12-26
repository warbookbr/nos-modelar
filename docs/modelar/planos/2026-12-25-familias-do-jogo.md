# Famílias de objetos do jogo: estofado, cama, mesa, balcão e porta

**Estado:** concluído

**Núcleo:** não

**Território:** `procedural/familias/estofado/`, `procedural/familias/cama/`, `procedural/familias/mesa/`, `procedural/familias/balcao/`, `procedural/familias/porta-e-vao/`, `procedural/criterios/estofado.json`, `procedural/criterios/cama.json`, `procedural/criterios/mesa.json`, `procedural/criterios/balcao.json`, `procedural/criterios/porta-e-vao.json`, `tools/fixtures/familias-do-jogo/`, `docs/modelar/ferramentas-por-objeto.json`, `docs/modelar/pesquisas/FERRAMENTAS-POR-OBJETO.md` e `docs/modelar/banco-de-provas/familias-do-jogo-2026-12-25/`.

**Responsável:** a IA da sessão conduz e mede; a pessoa aprova o plano, a forma de cada família e a troca de qualquer peça do jogo. Aprovado e ativado pela pessoa em 2026-12-25: "Aprovo o plano" (por: Tiago, 2026-12-25).

**Repositório e base:** este repositório, a partir do commit 3492aeee7. O consumidor é o jogo em Unity (`Jogo02`), lido no commit bea7db8 dele, de 2026-12-24.

## Problema observado

O jogo tem 301 arquivos `.glb`, e nenhuma das 258 peças feitas pelos dois geradores dele chama uma família daqui (varredura de 2026-12-25). Cada sofá, mesa ou porta é uma receita própria, com as medidas escritas à mão. Mudar a largura de um balcão ou fazer um sofá de três lugares pede editar ou copiar a receita.

A almofada e o gomo de estofado são a única forma que falta aqui. As receitas do jogo os fazem com duas funções locais, `fofo` (17 receitas) e `gomo` (16), e nenhuma ferramenta do Modelar as substitui. O plano do [tecido](../decisoes/PLANOS-ENCERRADOS.md) deixou almofada e estofado de fora, para plano próprio. As outras formas das cinco famílias já têm operação equivalente: caixa, tubo, torno e extrusão.

## Resultado

Cinco famílias aprovadas refazem, por parâmetro e com a forma aceita pela pessoa, ao menos 35 das 44 peças da tabela, e fazem variantes que o jogo não tem sem receita nova.

## As cinco famílias

A fatia 1 abriu e desenhou cada peça e confirmou estas 44. Saíram `jp-mesa-de-aco` e `jp-mesa-vitrine`, com o motivo na [linha de base](../banco-de-provas/familias-do-jogo-2026-12-25/README.md).

| Família | Peças do jogo que ela deve refazer | O que varia |
| --- | --- | --- |
| `estofado` | 8: `jp-sofa`, `jp-sofa-dois`, `jp-sofa-couro`, `jp-sofa-reto`, `jp-poltrona-moderna`, `jp-espera-moderna`, `jp-banco-espera`, `jp-almofada` | lugares, largura, altura, braço, encosto solto ou inteiro, pé ou trave, almofadas soltas |
| `cama` | 5: `jp-cama-casal`, `jp-cama-solteiro`, `jp-cama-casal-moderna`, `jp-cama-moderna`, `jp-cama-de-cela` | largura, cabeceira (madeira, estofada, nenhuma), pés, alturas do estrado e do colchão, travesseiros, coberta |
| `mesa` | 11: `jp-mesa-jantar`, `jp-mesa-jantar-moderna`, `jp-mesa-centro-moderna`, `jp-mesa-reuniao`, `jp-mesa-quadrada`, `mesa-quadrada-escura`, `jp-mesa-alta`, `jp-mesa-baixa`, `jp-mesa-trabalho`, `jp-escrivaninha`, `jp-escrivaninha-moderna` | tampo retangular ou redondo, pés ou coluna, saia, prateleira, gaveteiro |
| `balcao` | 8: `jp-balcao-modulo`, `jp-balcao-cafe`, `jp-balcao-maid`, `jp-balcao-claro`, `jp-balcao-maquina`, `jp-balcao-vidro`, `jp-balcao-recepcao`, `jp-recepcao-moderna` | largura, altura, rodapé, frente (lisa, ripas, painel, vidro), tampo, degrau do atendimento |
| `porta-e-vao` | 12: as folhas `jp-porta-moderna-folha`, `jp-porta-interna-folha`, `jp-porta-rua-folha`, `jp-porta-sacada-folha`, `jp-porta-vidro-folha` e `jp-porta-maca-folha`, e os marcos `jp-porta-interna-marco`, `jp-porta-rua-marco`, `jp-porta-sacada-marco`, `jp-porta-vidro-marco`, `jp-porta-maca-marco` e `jp-marco-largo` | vão, espessura da parede, quadro, vidro, ripas, visor, folha de abrir ou de correr |

O que vai em cima do móvel (computador, louça, caixa registradora) não faz parte da família. A comparação usa só as partes do móvel.

## Filtro Agent-First

- Almofada e gomo: ENVOLVER, como operação própria da família `estofado`, do mesmo jeito que `tecido` traz `panoQueCai`. A `cama` importa a geometria dela, como `movel-de-caixa` já faz com `dobradica`.
- Caixa, tubo, torno e extrusão: USAR DIRETO.
- Coberta da cama: USAR DIRETO a família `tecido`.
- Apoio de travesseiro e almofada solta: USAR DIRETO `assentar`. O `--pousado` do `vestir` serve ao travesseiro deitado; a almofada em pé, que se apoia também no encosto, é conferida pelo teste da família.
- Rodízio com garfo, leito clínico, cadeira giratória, expositor, luminária e máquina de tambor: ADIAR.

## Incluído

- as cinco famílias, cada uma com contrato, restrições que dizem o valor que serve, perfis das peças da tabela, critérios de forma e aprovação mecânica;
- uma receita de prova por família em `tools/fixtures/familias-do-jogo/`, exportada em `.glb` e, se o importador de peças do jogo a pedir, entregue com a receita;
- a comparação de cada peça com a do jogo, em tamanho, triângulos e imagem lado a lado;
- a tabela de tentativas no banco de provas.

## Excluído

- trocar peça no jogo, que é decisão tomada lá;
- operação nova no núcleo e mudança no exportador;
- textura, material novo e paleta nova;
- ampliar `movel-de-caixa` (armário com mais de quatro portas ou cinco gavetas) e `cadeira` (assento de menos de 440 mm), que merecem plano próprio depois deste;
- peças únicas, como tomógrafo, altar e caixa eletrônico, que ficam como peça;
- pano sobre malha qualquer e pano sobre pano.

## Invariantes

O núcleo não ganha nada que fale de móvel. A mesma entrada dá os mesmos bytes. As famílias e as peças do acervo que já existem não mudam. O material continua como escolha por peça.

## Gate de saída

1. ao menos 35 das 44 peças refeitas por perfil, com cada medida externa a até 5 mm da peça do jogo;
2. cada peça refeita com no máximo 110% dos triângulos das partes equivalentes da peça do jogo;
3. nenhum par de faces da mesma parte se atravessando e 0 almofada ou travesseiro sem apoio;
4. em cada família, ao menos 2 variantes que o jogo não tem, feitas só com parâmetros, aprovadas junto;
5. todo extremo de faixa constrói ou é recusado por restrição declarada, pela aprovação da família, e cada família tem ao menos 1 teste de pedido errado recusado;
6. o mesmo sha256 em 2 gerações, nesta máquina e no CI;
7. a forma de cada família aprovada pela pessoa, com ao menos 1 peça de cada família vista na Unity numa cena de teste, com o sombreado conferido.

## Fatias

1. Linha de base: abrir as 46 peças da primeira lista, confirmar a lista, medir tamanho, triângulos e partes, e mostrar à pessoa o que cada família vai cobrir.
2. `estofado`: a almofada e o gomo, depois os sofás, a poltrona e os bancos de espera.
3. `cama`: a estrutura, com o colchão e o travesseiro da fatia 2 e a coberta da família `tecido`.
4. `mesa`.
5. `balcao`.
6. `porta-e-vao`.
7. Fechamento: a lição no guia de peças low poly, o cadastro de ferramentas por objeto e a recomendação da leva seguinte.

Cada família termina com a imagem para a pessoa aprovar e o teste na Unity antes de a próxima começar. Assim um defeito que só aparece no jogo, como o pano facetado do plano do tecido, não se repete em cinco famílias.

## Riscos e parada

Parar e voltar à pessoa se a almofada feita aqui não ficar ao menos igual à do jogo dentro do mesmo número de triângulos, porque `estofado` e `cama` dependem dela. Se uma família precisar de mais de 25 parâmetros para cobrir as peças da tabela, ela é grande demais: dividir ou deixar peças de fora, com a decisão da pessoa. Se a fatia 1 confirmar menos de 35 peças, a meta se refaz com ela antes de qualquer família começar.

## Andamento

Ativado em 2026-12-25. Fatia 1 concluída no mesmo dia: 44 das 46 peças confirmadas, com tamanho, triângulos e partes na linha de base. 

Fatia 2, `estofado`, em 2026-12-25: as 8 peças do jogo saem por 7 perfis (os sofás de couro e reto são o mesmo, com outras cores), com cada medida a menos de 3 mm da peça do jogo e no máximo 2,6% a mais de triângulos, e mais duas variantes, o sofá de três lugares e o banco de seis. A família tem 18 parâmetros e passou na aprovação mecânica. Os critérios de forma são os de `assento`, que já cobre sofá e poltrona, e por isso não há `estofado.json`. O sofá, a poltrona, o banco de espera e a almofada entraram na Unity numa cena de teste, sem aviso, com o estofado macio e as cores do jogo. A forma foi aprovada pela pessoa pela [prancha lado a lado](../banco-de-provas/familias-do-jogo-2026-12-25/estofado-prancha.png): "Aprovo os estofados" (por: Tiago, 2026-12-25).

Fatias 3 a 6, em 2026-12-25: a pessoa pediu agentes em paralelo para agilizar ("dispara agentes sonnet 5.6 para agilizar e continuar o trabalho"), e por isso as quatro famílias saíram juntas, com a aprovação da forma e o teste na Unity no fim, e não entre uma e outra. As 36 peças do jogo que faltavam saem por perfil, com cada medida a menos de 2 mm e nenhuma com mais triângulos que a do jogo:

- `cama`: 5 peças e 2 variantes, com 20 parâmetros ([prancha](../banco-de-provas/familias-do-jogo-2026-12-25/cama-prancha.png)). A coberta é o gomo do estofado, e não o pano da família `tecido` como o filtro previa, porque o pano com aba nos lados e no pé se atravessa ou abre nas quinas;
- `mesa`: 11 peças e 4 variantes, com 24 parâmetros ([prancha](../banco-de-provas/familias-do-jogo-2026-12-25/mesa-prancha.png));
- `balcao`: 8 peças e 3 variantes, com 25 parâmetros ([prancha](../banco-de-provas/familias-do-jogo-2026-12-25/balcao-prancha.png)). As ripas do módulo ficam centradas, a 10 mm do lugar delas no jogo;
- `porta-e-vao`: 12 peças e 3 variantes, com 24 parâmetros ([prancha](../banco-de-provas/familias-do-jogo-2026-12-25/porta-e-vao-prancha.png)). A origem de cada folha é a da peça do jogo.

As quatro passaram na aprovação mecânica. As perguntas de forma estão no contrato de cada uma, e por isso não há arquivo novo em `procedural/criterios/`. Quinze peças entraram na Unity numa cena de teste, sem aviso, com o sombreado e o vidro como os do jogo, os módulos de balcão encostados sem vão e as portas correndo no lugar das do jogo; o tom do tampo da mesa de jantar estava errado e foi corrigido. As formas foram aprovadas pela pessoa: "Aprovo as formas" (por: Tiago, 2026-12-25).

Fatia 7, em 2026-12-25: a lição está no guia de peças low poly, o cadastro de ferramentas cita as cinco famílias, e a leva seguinte recomendada, que é ampliar `movel-de-caixa` e `cadeira`, está no backlog.

## Fechamento

Concluído em 2026-12-25. As 44 peças da tabela saem por perfil, contra a meta de 35, com as medidas externas a menos de 3 mm e no máximo 2,6% a mais de triângulos, e as cinco famílias trazem 14 variantes que o jogo não tem. A forma de todas foi aprovada pela pessoa, e ao menos uma peça de cada foi vista na Unity. Trocar as peças no jogo continua sendo decisão da pessoa, tomada lá.

Devolução ao Cérebro: `docs/modelar/guias/modelar-pecas-low-poly.md`, a seção do móvel e da porta por família.
