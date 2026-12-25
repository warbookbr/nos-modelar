# Famílias de objetos do jogo: estofado, cama, mesa, balcão e porta

**Estado:** rascunho

**Núcleo:** não

**Território:** a declarar ao ativar: `procedural/familias/estofado/`, `procedural/familias/cama/`, `procedural/familias/mesa/`, `procedural/familias/balcao/`, `procedural/familias/porta-e-vao/`, `procedural/criterios/` (só os arquivos dessas cinco), `tools/fixtures/familias-do-jogo/`, `docs/modelar/ferramentas-por-objeto.json`, `docs/modelar/pesquisas/FERRAMENTAS-POR-OBJETO.md` e `docs/modelar/banco-de-provas/familias-do-jogo/`, com a data da ativação.

**Responsável:** a IA da sessão conduz e mede; a pessoa aprova o plano, a forma de cada família e a troca de qualquer peça do jogo.

**Repositório e base:** este repositório, a partir do commit 3492aeee7. O consumidor é o jogo em Unity (`Jogo02`), lido no commit bea7db8 dele, de 2026-12-24.

## Problema observado

O jogo tem 301 arquivos `.glb`, e nenhuma das 258 peças feitas pelos dois geradores dele chama uma família daqui (varredura de 2026-12-25). Cada sofá, mesa ou porta é uma receita própria, com as medidas escritas à mão. Mudar a largura de um balcão ou fazer um sofá de três lugares pede editar ou copiar a receita.

A almofada e o gomo de estofado são a única forma que falta aqui. As receitas do jogo os fazem com duas funções locais, `fofo` (17 receitas) e `gomo` (16), e nenhuma ferramenta do Modelar as substitui. O plano do [tecido](../../decisoes/PLANOS-ENCERRADOS.md) deixou almofada e estofado de fora, para plano próprio. As outras formas das cinco famílias já têm operação equivalente: caixa, tubo, torno e extrusão.

## Resultado

Cinco famílias aprovadas refazem, por parâmetro e com a forma aceita pela pessoa, ao menos 35 das 46 peças da tabela, e fazem variantes que o jogo não tem sem receita nova.

## As cinco famílias

A lista vem dos nomes e das medidas dos `.glb`. A fatia 1 abre cada peça e confirma quais entram; a que não couber sai da tabela com o motivo.

| Família | Peças do jogo que ela deve refazer | O que varia |
| --- | --- | --- |
| `estofado` | 8: `jp-sofa`, `jp-sofa-dois`, `jp-sofa-couro`, `jp-sofa-reto`, `jp-poltrona-moderna`, `jp-espera-moderna`, `jp-banco-espera`, `jp-almofada` | lugares, largura, altura, braço, encosto solto ou inteiro, pé ou trave, almofadas soltas |
| `cama` | 5: `jp-cama-casal`, `jp-cama-solteiro`, `jp-cama-casal-moderna`, `jp-cama-moderna`, `jp-cama-de-cela` | largura, cabeceira (madeira, estofada, nenhuma), pés, alturas do estrado e do colchão, travesseiros, coberta |
| `mesa` | 13: `jp-mesa-jantar`, `jp-mesa-jantar-moderna`, `jp-mesa-centro-moderna`, `jp-mesa-reuniao`, `jp-mesa-quadrada`, `mesa-quadrada-escura`, `jp-mesa-alta`, `jp-mesa-baixa`, `jp-mesa-de-aco`, `jp-mesa-vitrine`, `jp-mesa-trabalho`, `jp-escrivaninha`, `jp-escrivaninha-moderna` | tampo retangular ou redondo, pés ou coluna, saia, prateleira, gaveteiro |
| `balcao` | 8: `jp-balcao-modulo`, `jp-balcao-cafe`, `jp-balcao-maid`, `jp-balcao-claro`, `jp-balcao-maquina`, `jp-balcao-vidro`, `jp-balcao-recepcao`, `jp-recepcao-moderna` | largura, altura, rodapé, frente (lisa, ripas, painel, vidro), tampo, degrau do atendimento |
| `porta-e-vao` | 12: as folhas `jp-porta-moderna-folha`, `jp-porta-interna-folha`, `jp-porta-rua-folha`, `jp-porta-sacada-folha`, `jp-porta-vidro-folha` e `jp-porta-maca-folha`, e os marcos `jp-porta-interna-marco`, `jp-porta-rua-marco`, `jp-porta-sacada-marco`, `jp-porta-vidro-marco`, `jp-porta-maca-marco` e `jp-marco-largo` | vão, espessura da parede, quadro, vidro, ripas, visor, folha de abrir ou de correr |

O que vai em cima do móvel (computador, louça, caixa registradora) não faz parte da família. A comparação usa só as partes do móvel.

## Filtro Agent-First

- Almofada e gomo: ENVOLVER, como operação própria da família `estofado`, do mesmo jeito que `tecido` traz `panoQueCai`. A `cama` importa a geometria dela, como `movel-de-caixa` já faz com `dobradica`.
- Caixa, tubo, torno e extrusão: USAR DIRETO.
- Coberta da cama: USAR DIRETO a família `tecido`.
- Apoio de travesseiro e almofada solta: USAR DIRETO `assentar` e `npm run vestir -- <arquivo> --pousado=<partes>`.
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

1. ao menos 35 das 46 peças refeitas por perfil, com cada medida externa a até 5 mm da peça do jogo;
2. cada peça refeita com no máximo 110% dos triângulos das partes equivalentes da peça do jogo;
3. nenhum par de faces da mesma parte se atravessando e 0 almofada ou travesseiro sem apoio;
4. em cada família, ao menos 2 variantes que o jogo não tem, feitas só com parâmetros, aprovadas junto;
5. todo extremo de faixa constrói ou é recusado por restrição declarada, pela aprovação da família, e cada família tem ao menos 1 teste de pedido errado recusado;
6. o mesmo sha256 em 2 gerações, nesta máquina e no CI;
7. a forma de cada família aprovada pela pessoa, com ao menos 1 peça de cada família vista na Unity numa cena de teste, com o sombreado conferido.

## Fatias

1. Linha de base: abrir as 46 peças, confirmar a lista, medir tamanho, triângulos e partes, e mostrar à pessoa o que cada família vai cobrir.
2. `estofado`: a almofada e o gomo, depois os sofás, a poltrona e os bancos de espera.
3. `cama`: a estrutura, com o colchão e o travesseiro da fatia 2 e a coberta da família `tecido`.
4. `mesa`.
5. `balcao`.
6. `porta-e-vao`.
7. Fechamento: a lição no guia de peças low poly, o cadastro de ferramentas por objeto e a recomendação da leva seguinte.

Cada família termina com a imagem para a pessoa aprovar e o teste na Unity antes de a próxima começar. Assim um defeito que só aparece no jogo, como o pano facetado do plano do tecido, não se repete em cinco famílias.

## Riscos e parada

Parar e voltar à pessoa se a almofada feita aqui não ficar ao menos igual à do jogo dentro do mesmo número de triângulos, porque `estofado` e `cama` dependem dela. Se uma família precisar de mais de 25 parâmetros para cobrir as peças da tabela, ela é grande demais: dividir ou deixar peças de fora, com a decisão da pessoa. Se a fatia 1 confirmar menos de 35 peças, a meta se refaz com ela antes de qualquer família começar.

## Fechamento

Preencher somente ao concluir ou cancelar.
