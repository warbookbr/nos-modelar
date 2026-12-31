# Modelar

Quem chega sem conhecer o projeto começa por
[`docs/COMECE-AQUI.md`](docs/COMECE-AQUI.md), que explica em poucos minutos o
que o Modelar é, para quem é e como uma peça nasce e é aprovada.

Oficina procedural para IA criar, organizar, inspecionar, medir e corrigir
objetos 3D mecânicos: núcleo geométrico, receitas determinísticas, bancada de
inspeção e ferramentas de validação.
A bancada, a única aplicação, fica publicada em
[warbookbr.github.io/nos-modelar/bancada.html](https://warbookbr.github.io/nos-modelar/bancada.html),
com as peças do acervo, e roda também localmente (`npm run dev`, abaixo), que é
onde a sessão ativa de um agente e o ajuste de juntas funcionam. O repositório é
público.

## Como se trabalha

A unidade geométrica editável é a **peça**, gerada por receita. A unidade de
composição é a **montagem**, que pode conter outras montagens até formar uma
máquina inteira, e nenhuma máquina é uma receita única: a IA trabalha num alvo
reduzido, observa os componentes que escolhe, mantém as dependências e
revalida as montagens afetadas depois de cada alteração. Composição, relações e
dependências são dado estruturado do sistema, e MCP, CLI e API são portas para
ele. A definição completa está em
[`docs/modelar/usar/FLUXO-DO-OBJETO.md`](docs/modelar/usar/FLUXO-DO-OBJETO.md#por-que-o-modelo-é-assim).

Uma modelagem nova tem quatro etapas. Primeiro vem o alinhamento com a pessoa,
que fica escrito na receita: o objeto, as imagens de referência, a medida que dá
a escala, as partes, quais partes se tocam e o que reprova a peça. Se houver
imagem, pode vir antes o contorno por partes e a prancha com cotas. Depois vem o
laço de modelagem: um agente modelador escreve a receita, a peça é medida na
bancada neutra, e um crítico que não sabe como ela foi feita julga as imagens.
Por fim, a pessoa aprova a forma, porque nenhuma métrica aprova sozinha. O
material entra só como escolha por parte na receita. O caminho com mais detalhe
está em [`docs/COMECE-AQUI.md`](docs/COMECE-AQUI.md#como-uma-peça-nasce-e-é-aprovada).

## Ferramentas

- **esboço 2.0** ([`modulos/esboco-nucleo`](modulos/esboco-nucleo/README.md), skill
  `esbocar-opcoes`): as opções de forma em disputa saem das operações do núcleo,
  as mesmas da peça, lado a lado e com a mesma câmera da bancada
  (`npm run esboco:nucleo`); numa peça que já existe, as variantes de valores da
  `TABELA` saem do mesmo jeito (`npm run variantes`). O esboço antigo, com
  desenhista próprio, saiu em 2026-11-05
  ([histórico](./docs/modelar/decisoes/HISTORICO-RETIRADO.md)).
- **motor de prancha** (`tools/modelar/prancha/prancha.mjs`, skill
  `desenhar-prancha`): desenha em 2D o contorno de referência de um invólucro
  antes de existir geometria 3D, e `prancha-referencia.mjs` compara a silhueta
  modelada com ela em milímetro.
- **crítico visual** (`.claude/agents/critico-visual.md`): agente sem contexto
  que só olha imagem e diz se o modelo bate com o alvo.
- [`contorno-da-imagem`](modulos/contorno-da-imagem/): tira de uma imagem de
  referência o contorno de cada parte, em milímetro.
- [`exportador-cad`](modulos/exportador-cad/) e
  [`exportador-obj`](modulos/exportador-obj/): exportam a malha neutra para STEP
  e para OBJ com partes nomeadas.
- [`textura`](modulos/textura/): gera em JavaScript a imagem de cor de um
  material (madeira e liso) como tile contínuo.
- **conferência de topologia** (`procedural/nucleo/topologia.js`): aponta
  defeitos de traçado da malha, e com a triangulação ligada também a face torta
  e o triângulo de área nula (`npm run malha:conferir`).

Os módulos em `modulos/` têm `package.json`, `src/` e `tests/` próprios e não
importam o núcleo procedural, exceto o esboço, que lê o avaliador de expressões.

## Estado

As operações do motor estão em
[`docs/modelar/gerado/CATALOGO-CAPACIDADES.md`](docs/modelar/gerado/CATALOGO-CAPACIDADES.md),
gerado do registro do motor, e o catálogo é a fonte da convenção de cada uma.
Não existem ainda solver geral de encaixe, verificação de colisão em movimento
nem material PBR (o material é escolha por peça, com textura gerada); a superfície
subdividida existe no núcleo (`subdivisao`), e o resto do vocabulário poligonal da
bancada (bisel, corte em anel) está num
[plano congelado](docs/modelar/planos/congelados/2026-09-17-vocabulario-poligonal-da-bancada.md).
Intenção que o catálogo não resolve vira registro de lacuna pelo formato de
[`LACUNAS-DE-CAPACIDADE-V1.md`](docs/modelar/contratos/LACUNAS-DE-CAPACIDADE-V1.md),
e não operação inventada dentro da receita.

Além da peça existem a montagem persistida, o mapa canônico de dependências, a
revalidação em cascata e um perfil MCP de escrita que vem desligado. O acervo, em
`procedural/pecas/`, tem veículos, eletrodomésticos, móveis, o avião e o braço
robótico, e `npm run lugar -- <peça>` diz em que etapa cada uma está. Os gates rodam de uma
vez por `npm run gates`, e `reguas:check` reprova quando a lista local e a do CI
divergem.

Planos ativos: <!-- planos-ativos:inicio -->[Exportar a receita para o nos, com a lista de pendências para a IA](docs/modelar/planos/2026-12-21-exportar-receita-para-o-nos.md), [Corpo e rosto por nível](docs/modelar/planos/2026-12-26-corpo-por-nivel.md), [Contrato da pessoa e lote de prova](docs/modelar/planos/2026-12-26-contrato-da-pessoa.md), [Pacote pronto para o jogo](docs/modelar/planos/2026-12-26-pacote-para-o-jogo.md), [Movimento de pessoa viva](docs/modelar/planos/2026-12-29-movimento-de-pessoa-viva.md), [Robô humanoide](docs/modelar/planos/2026-12-29-robo-humanoide.md) e [O gerador de carro faz lataria de chapa curva](docs/modelar/planos/2026-12-27-lataria-curva-no-gerador-de-carro.md).<!-- planos-ativos:fim -->

Já fecharam [ajustes no núcleo dos veículos](./docs/modelar/decisoes/PLANOS-ENCERRADOS.md) em 2026-10-30;
Já fecharam [veículos de referência livre](./docs/modelar/decisoes/PLANOS-ENCERRADOS.md) em 2026-10-20; [objetos externos
como famílias](./docs/modelar/decisoes/PLANOS-ENCERRADOS.md) em 2026-10-20; [receitas com material e
textura](./docs/modelar/decisoes/PLANOS-ENCERRADOS.md) em 2026-10-19; [aparelhos de
caixa](./docs/modelar/decisoes/PLANOS-ENCERRADOS.md) em 2026-10-19; [importar objeto de
código](./docs/modelar/decisoes/PLANOS-ENCERRADOS.md) e [gates em poucos
minutos](./docs/modelar/decisoes/PLANOS-ENCERRADOS.md) em 2026-10-16; o anterior, [o avião do esboço à
receita](./docs/modelar/decisoes/PLANOS-ENCERRADOS.md), fechou em
2026-10-16 com o avião aprovado pela pessoa.

## Peças são exemplos

**Nenhuma peça deste repositório é homologada como base de produto, e nenhuma serve de molde de forma.** Cada
uma existe para provar uma capacidade do núcleo, com medidas escolhidas para
isso, e pode mudar ou sair sem aviso nem migração. O contrato do repositório é
o núcleo e as capacidades provadas, e uma mudança boa no núcleo que quebre uma
peça de exemplo se resolve refazendo a peça.


## Desenvolvimento

```bash
npm ci
npm run dev
npm run build
npm test
npm run descrever -- <nome-da-peca>
npm run descrever:montagem:persistida -- --arquivo=<raiz.json> --raiz-montagens=<dir> --raiz-pecas=<dir>
```

Abra `http://localhost:5173/nos-modelar/bancada.html`. O que se
faz em cada tarefa sai de `npm run lugar` ([o mapa](docs/modelar/cerebro/README.md)), a entrada de
quem muda o projeto é [`docs/modelar/INDEX.md`](docs/modelar/INDEX.md) e o
inventário completo é [`docs/MAPA.md`](docs/MAPA.md). Os documentos de
`docs/nos-herdado/` e de `docs/modelar/historico/` descrevem o NÓS e
resultados já medidos e não autorizam trabalho novo.

## Licença e origem

O código e os documentos do projeto estão sob a licença [MIT](LICENSE). As
bibliotecas de terceiros mantêm as suas licenças, listadas em
[`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md). O histórico Git original foi
preservado para comparação e contribuições futuras.
