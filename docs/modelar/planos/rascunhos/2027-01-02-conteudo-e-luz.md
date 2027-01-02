# Conteúdo e luz: produtos, recipientes e luminárias por família

**Estado:** rascunho

**Núcleo:** não

**Território:** a declarar ao ativar: `procedural/familias/aneis-empilhados/`, `procedural/familias/produto-de-bloco/`, `procedural/familias/hortalica/`, `procedural/familias/luminaria-redonda/`, `procedural/familias/luminaria-reta/`, `tools/objetos/`, `tools/fixtures/objetos-de-cenario/`, `docs/modelar/pesquisas/FERRAMENTAS-POR-OBJETO.md`, `docs/modelar/guias/modelar-pecas-low-poly.md`, `docs/COMECE-AQUI.md` e `docs/modelar/banco-de-provas/objetos-de-cenario-2027-01-02/`.

**Responsável:** a IA da sessão conduz e mede; a pessoa aprova o plano e a forma de cada família.

**Repositório e base:** este repositório, sobre 07be67437. É a leva 1 do [plano-raiz dos objetos de cenário](2027-01-02-objetos-de-cenario.md).

## Problema observado

Os armários e as estantes que já saem por família saem vazios, e no consumidor eles têm garrafas, caixas, livros e frascos desenhados dentro da própria peça. Trocar o móvel hoje faria sumir o que se vê. Esse conteúdo e as luminárias são 39 objetos, de 7.158 triângulos no total, com receita própria cada um, [medidos em 2027-01-02](../../banco-de-provas/objetos-de-cenario-2027-01-02/README.md).

A conferência das levas anteriores não serve como está: aprova a peça deslocada da origem e o vidro opaco, e as provas de face atravessada, malha aberta e parte que entra em outra ficaram fora do repositório.

## Resultado

Cinco famílias refazem por parâmetro ao menos 35 dos 39 objetos, e uma estante e dois armários da main ficam com o conteúdo do original, montado por essas famílias.

## As famílias

| Família | Objetos | O que varia |
| --- | --- | --- |
| `aneis-empilhados` | 12: lata, pilha de latas, garrafa, pote, pão, garrafão, panela, tambores, transformador, caixa d'água, cones e cestos de palha | até seis anéis, com raio e altura; lados; tampa; faixa de outro tom; quantidade, passo e pilha |
| `produto-de-bloco` | 9: caixa, caixinha, pão de forma, pacote, saco, baguete, sacos de farinha, pilha de caixas e cesto de roupa | medidas; chanfro; aba, borda ou cobertura em cima; etiqueta e tarja; quantidade, passo e pilha |
| `hortalica` | 5: fruta, melancia, repolho, maço e nabo | forma do corpo; talo, folhas ou listras; quantidade |
| `luminaria-redonda` | 7: abajur, lanterna, pendente, de chão, de teto, vermelha e foco cirúrgico | mesa, chão, teto ou parede; haste; braço; perfil da cúpula; uma ou duas cúpulas |
| `luminaria-reta` | 6: de parede, calha, lustre, de cobertura, embutida e quadrada | medidas; difusor; tubos; hastes |

Livro e pasta entram como variantes de `produto-de-bloco`, e copo, prato e frasco, de `aneis-empilhados`, porque os móveis da prova precisam deles. Estrado, alças, pés e canos ficam na receita de cada objeto.

## Filtro Agent-First

- Caixa, torno e extrusão: USAR DIRETO.
- `torneado` da família `estofado`: USAR DIRETO.
- `conferir.mjs` e `medir.mjs` das duas levas anteriores: REFATORAR num comando geral em `tools/objetos/`, que lê um arquivo por leva.
- Desenho lado a lado: ENVOLVER `npm run prancha:revisao`, com a configuração gerada desse arquivo.

## Incluído

- a conferência única, com defeitos plantados que ela tem de acusar;
- as cinco famílias, com contrato, restrições, perfis, perguntas de forma e aprovação mecânica;
- uma receita por objeto e por variante em `tools/fixtures/objetos-de-cenario/`;
- o conteúdo de `jp-estante`, `jp-estante-garrafas` e `jp-armario-remedios`;
- o peso e o tempo do registro antes e depois;
- a tabela de tentativas no banco de provas.

## Excluído

- trocar peça no consumidor;
- operação nova no núcleo, textura, material novo e paleta nova;
- caixa de papelão, tanque de água quente, caldeira e compressor, que são peças próprias;
- o conteúdo dos outros móveis, que vem na leva de cada um.

## Invariantes

O núcleo não ganha nada que fale de produto nem de luminária. A mesma entrada dá os mesmos bytes. As famílias e as peças que já existem não mudam.

## Gate de saída

1. ao menos 35 dos 39 objetos refeitos por perfil, com os seis limites da caixa a até 2% da medida do original, no mínimo 1 mm e no máximo 5 mm;
2. cada objeto com no máximo 110% dos triângulos do original e com a família fazendo ao menos metade deles;
3. a conferência acusa 6 de 6 defeitos plantados: origem deslocada, faces no mesmo plano, parte sem apoio, material de vidro trocado, tom trocado e face atravessada;
4. 0 face atravessada, 0 malha aberta, 0 face sobreposta no mesmo plano e 0 vértice solto nas receitas entregues;
5. 3 de 3 móveis da prova com a peça inteira comparada ao original, em até 110% dos triângulos;
6. ao menos 2 variantes novas por família, feitas só com parâmetros, e no máximo 25 parâmetros em cada uma;
7. cada família com até 1,5 MB de composições, e o registro montando em até 120% do tempo de antes;
8. o mesmo sha256 em 2 gerações, nesta máquina e no CI, e 100% dos tons iguais aos do original;
9. a forma de cada família aprovada pela pessoa, com ao menos 1 peça de cada uma e 1 móvel da prova vistos na Unity numa cena de teste.

## Fatias

1. Conferência única e linha de base, com os defeitos plantados.
2. `aneis-empilhados`.
3. `produto-de-bloco`.
4. `hortalica`.
5. `luminaria-redonda` e `luminaria-reta`.
6. Os três móveis com o conteúdo, a prancha para a pessoa, o teste na Unity e o fechamento.

As fatias 2 a 5 não dividem arquivo e vão a agentes em paralelo, depois da 1. O registro, os índices e o envio ficam com quem conduz.

## Riscos e parada

`aneis-empilhados` junta tamanhos muito diferentes, da lata de 112 mm à caixa d'água. Se passar de 25 parâmetros, saem primeiro a panela e os cestos de palha. Se menos de 35 objetos couberem ao fim das fatias 2 a 5, parar e levar à pessoa o que ficou de fora antes da fatia 6.

## Fechamento

Preencher somente ao concluir ou cancelar.
