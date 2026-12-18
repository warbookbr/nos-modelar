# Carro low poly paramétrico — a interseção de três vistas no núcleo e a família de carro sobre ela

**Estado:** cancelado

Cancelado em 2026-12-18: a pessoa fez do carro low poly um objeto de estudo em três planos, e este rascunho, preso às peças de um trabalho já concluído, foi refeito como [o motor de carro low poly](rascunhos/2026-12-18-motor-de-carro-lowpoly.md).

**Núcleo:** sim

**Território:** a declarar ao ativar. Previsto: `procedural/nucleo/` (só o arquivo novo da interseção de vistas e o teste dele), `procedural/familias/carro-lowpoly/`, `procedural/pecas/jogo-carro-n1/`, `procedural/pecas/jogo-carro-n2/`, `procedural/pecas/jogo-carro-n3/`, `docs/modelar/banco-de-provas/carro-lowpoly-2026-12-10/`.

**Responsável:** a definir

**Repositório e base:** este repositório, a partir do ramo `rascunho/jogo-carro` (gerador em `rascunho-jogo/carro-lowpoly/`, commit e79a93eea e seguintes).

## Problema observado

Os carros do jogo feitos por lataria suavizada (`gaiolaPorEstacoes` com subdivisão) erraram em quatro rodadas: arco tapado pela lataria, vidro com placa que vaza na quina do teto e borda de vidro em escada a até 50 mm da prancha. A causa é que a subdivisão arrasta a malha para longe das linhas do desenho. O sedã do acervo (`procedural/pecas/carro-sedan-classico`) evita isso com outra técnica: cada volume é a interseção de prismas do perfil lateral, da seção frontal e da planta, e as faces de encontro coincidem por construção. Na rota leve do jogo essa técnica virou um gerador paramétrico (`rascunho-jogo/carro-lowpoly/`), que reproduz o sedã do acervo com IoU de 0,98 nas três vistas e faz os três carros do jogo com 1.200 a 1.700 triângulos, com o n1 a 12 mm da prancha do carro quadrado. O gerador ainda está fora do acervo homologado, sem gates e com a técnica geral misturada ao domínio de carro, o que o núcleo não admite.

## Resultado

Uma IA cria e varia um carro low poly mudando parâmetros nomeados de uma família homologada, e a técnica de interseção de vistas passa a servir a qualquer objeto pelo núcleo.

## Filtro Agent-First

- Interseção de três vistas (perfil, frente e planta extrudados e intersectados, com recorte por faixa): REFATORAR para o núcleo como ajudante sem domínio, porque é geral (carroceria, gabinete, móvel, casco) e determinística.
- Gerador de carro (colunas, traseira, rodas, faróis, bagageiro, predefinições): ENVOLVER como família sobre o ajudante, com validação que diz o parâmetro e o valor que servem.
- `contornos-da-prancha.mjs` e `conferir-lateral.mjs`: USAR DIRETO como ferramentas registradas, já que servem a qualquer peça com prancha. Avaliar a fusão com `comparar-silhueta.mjs`.
- Placas, lente e `conformarNaChapa` para vidro: ADIAR. Ficam fora da família, e os atritos registrados no plano da rota leve vão para o backlog.

## Incluído

- O ajudante de interseção de vistas no núcleo, com teste em fixture geral (uma peça que não seja carro).
- A família `carro-lowpoly` com `familia.json`, derivação, predefinições (sedan-classico, perua-quadrada, hatch-compacto, hatch-moderno) e validação.
- Os carros n1 a n3 do jogo como receitas finas sobre a família.
- O conferidor da lateral contra a prancha, registrado como ferramenta, com o n1 passando.
- A prova de equivalência: o sedan-classico da família contra o do acervo, com IoU de pelo menos 0,97 nas três vistas.
- O banco de provas com a tabela de tentativas, levando a lição das quatro rodadas da lataria suavizada.

## Excluído

- A paleta v2 e o formato `quebras` do exportador, que têm plano próprio.
- Carros com lataria suavizada e o carro quadrado completo.
- PBR e materiais novos.

## Gate de saída

1. `npm run gates` verde, com os testes da família (validação, orçamento, folga da roda, determinismo) e o do ajudante.
2. O conferidor da lateral passando no n1 contra `carro-quadrado/referencias/lateral.prancha.mjs`.
3. A equivalência do sedan-classico na margem declarada.
4. A prancha visual das predefinições e dos três carros na câmera do jogo, aprovada pela pessoa.
5. O registro da decisão Agent-First e o guia da família para outra IA.

## Fatias

1. O ajudante de interseção no núcleo, com a fixture geral e a equivalência do sedã.
2. A família sobre o ajudante, com as predefinições e a validação.
3. Os carros do jogo, o conferidor registrado e as provas visuais.
4. Fechamento.

## Riscos e parada

Parar e redesenhar se o ajudante precisar saber de roda, vidro ou qualquer conceito de veículo para funcionar, ou se a equivalência do sedã cair abaixo de 0,95.

## Fechamento

Cancelado em 2026-12-18, sem implementação: a pessoa fez do carro low poly um objeto de estudo, e a interseção de vistas e o motor passaram ao rascunho do motor de carro low poly, que traz a revisão do mecanismo.
