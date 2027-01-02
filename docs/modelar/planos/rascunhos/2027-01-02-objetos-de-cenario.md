# Objetos de cenário: plano-raiz dos 271 objetos sem família

**Estado:** rascunho

**Núcleo:** não

**Tipo:** raiz

**Território:** nenhum. Este plano não muda código; ele gera um plano por leva, e cada um declara o próprio território ao ser ativado.

**Responsável:** a pessoa aprova este plano, a ordem e a forma de cada família; a IA da sessão escreve os filhos, conduz e decide o técnico de forma reversível.

**Repositório e base:** este repositório, sobre 07be67437. O consumidor é lido no commit ba424bf dele, e as receitas originais, em b3fab8e07, no ramo `claude/kit-casa-japonesa`.

## Problema observado

O consumidor usa 347 objetos, cada um com receita própria e medidas escritas à mão. Em 2027-01-02, 76 deles já saem por parâmetro das nove famílias de móvel e de porta que estão na main, e 271 só existem no ramo de rascunho. Uma variação nova deles pede outra receita.

Em 2027-01-02 a pessoa pediu que os 271 viessem à main por grupos, em que cada grupo vira uma receita que gera variações (por: brigsd, 2027-01-02).

## Resultado

227 objetos saem por parâmetro de 29 famílias novas e de seis que já existem, em nove levas. Os quatro carros vão pelo gerador de carro, e as 40 peças próprias esperam a decisão da pessoa.

## As levas

A [divisão e a medida de cada objeto](../../banco-de-provas/objetos-de-cenario-2027-01-02/README.md) ficam no banco de provas. A família agrupa pela construção, e não pelo cômodo.

| Leva | Objetos | Famílias novas | Famílias ampliadas ou usadas |
| --- | --- | --- | --- |
| 1. Conteúdo e luz | 39 | `aneis-empilhados`, `produto-de-bloco`, `hortalica`, `luminaria-redonda`, `luminaria-reta` | nenhuma |
| 2. Móveis pelas famílias que já existem | 24 | nenhuma | `armario`, `estante`, `mesa`, `balcao` |
| 3. Móveis, portas e janelas | 38 | `armario-de-colunas` | `armario`, `estante`, `mesa`, `porta-e-vao` |
| 4. Paredes, panos e placas | 38 | `quadro`, `painel-de-pe`, `regua-com-tiras`, `placa-redonda`, `tapete` | `tecido` |
| 5. Armações, postes e rodízios | 26 | `carrinho`, `poste`, `grade`, `arara`, `pedestal` | `armario` |
| 6. Pias e banhos | 13 | `pia`, `tanque-de-banho`, `posto-de-lavar` | `armario`, `armario-de-colunas` |
| 7. Loja e cozinha | 19 | `expositor`, `camara-de-vidro`, `aparelho-de-frente-reta`, `aparelho-de-porta-redonda` | `balcao` |
| 8. Máquinas e peças de mão | 24 | `corpo-com-testeira`, `maquina-de-fliperama`, `maleta`, `lixeira`, `planta-em-vaso` | `armario` |
| 9. Leitos e poltrona | 6 | `leito-clinico` | `estofado`, `tecido` |

A leva 1 vem antes porque dela sai o que fica dentro e em cima dos móveis, o que o [backlog](../BACKLOG.md) já pedia. A 2 quase só usa o que está pronto. A 5 entrega o rodízio, e a 6, a torneira, que as seguintes importam.

## Regras para todos os filhos

- Um plano por leva, um de cada vez. O seguinte nasce quando o anterior fecha, com o que ele ensinou.
- Nenhuma família passa de 25 parâmetros. A que passaria se divide, ou o objeto vira peça própria.
- O objeto conta como refeito quando a família faz ao menos metade dos triângulos dele. Cada parte do original recebe um destino por escrito: família, conteúdo de outra família ou parte própria. A peça inteira também é comparada.
- As famílias que mudam mantêm o sha256 de todos os perfis atuais.
- A comparação usa os seis limites da caixa em relação à origem, com erro de até 2% da medida, no mínimo 1 mm e no máximo 5 mm. A peça que se move traz o eixo e é comparada sozinha.
- O vidro tem o material de mesmo nome do original, e uma peça com vidro por família é vista na Unity com a transparência ligada. Nenhum `.glb` do consumidor guarda transparência, e a conferência anterior aprovaria vidro opaco.
- Nenhum par de faces fica sobreposto no mesmo plano, porque pisca.
- A tela e o cartaz são comparados desenho a desenho, em posição e em tom. O pano tem 0 face atravessada e a marca de superfície lisa no arquivo exportado.
- Cada família nova ocupa até 1,5 MB de composições no registro. Em 2027-01-02, 36 famílias ocupam 50,5 MB e levam 1,9 s para importar e 1,9 s para montar.
- O nome do consumidor não entra em pasta, ferramenta nem contrato.

## Fora das levas

- **Os quatro carros** (`jp-carro`, `jp-viatura`, `jp-ambulancia`, `jp-carro-elevador`): a pasta do gerador é do plano ativo da [lataria curva](../2026-12-27-lataria-curva-no-gerador-de-carro.md). Viram um plano depois que ele fechar, a começar pelo estilo `minimo`, que já cabe nos triângulos deles.
- **As 40 peças próprias**: objeto sem construção em comum com outro, como tomógrafo, bicicleta, cadeira de rodas e palco. Trazê-las como estão não dá variação nenhuma. A recomendação é trazer só a que for pedida, ou a que passar a usar uma família em parte dela, e deixar as outras no ramo.
- **Trocar peça no consumidor**: é decisão da pessoa, tomada lá.
- Textura, paleta nova e operação nova no núcleo. Se a leva 4 mostrar que as formas chatas aplicadas sobre uma face precisam do núcleo, isso vira um plano próprio dele.

## Filtro Agent-First

- Famílias de móvel, porta, tecido e estofado: USAR DIRETO, e REFATORAR só o que a leva 3 amplia.
- Conferência, medida e desenho lado a lado das duas levas anteriores: REFATORAR numa ferramenta só, na leva 1. Três das provas ficaram em pasta temporária e foram copiadas por cada agente.
- Formas chatas sobre uma face: ENVOLVER como operação trazida por uma família, na leva 4.
- Carregar só as famílias pedidas: ADIAR até a leva 1 medir o registro.

## Gate de saída

1. Ao menos 200 dos 227 objetos refeitos por parâmetro, e cada um dos outros com o motivo escrito.
2. Ao menos duas variantes por família nova que o consumidor não tem, feitas só com parâmetros.
3. Cada família com a forma aprovada pela pessoa.
4. Cada leva encerrada com o que mudou no guia e no cadastro de ferramentas.

## Riscos e parada

O registro pode crescer até pesar em todo comando: se a leva 1 aumentar em mais de 20% o tempo de montá-lo, o carregamento por família vira plano antes da leva 2. Se uma leva refizer menos de 70% dos objetos dela, a divisão das seguintes é revista com a pessoa antes de continuar.

## Fechamento

Preencher ao concluir ou cancelar.
