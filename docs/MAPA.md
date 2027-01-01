# MAPA — inventário do Modelar, arquivo por arquivo

> **GERADO** por `npm run mapa` — não edite à mão. O resumo de cada arquivo
> mora no próprio arquivo (primeiro comentário; H1 nos `.md`); isto é a
> projeção. `npm run mapa:check` (CI) falha se isto estiver velho ou se
> algum arquivo-fonte estiver sem cabeçalho.

3759 arquivos (código `.js .mjs .cjs .ts .tsx .html` + docs `.md`).

## (raiz)

- `AGENTS.md` — Modelar — instruções para agentes
- `CLAUDE.md` — Modelar — contrato mínimo
- `README.md` — Modelar
- `THIRD-PARTY-NOTICES.md` — Avisos de terceiros
- `bancada.html` — bancada.html — estúdio de inspeção multivista para autoria e validação de montagens.
- `comunicacao.md` — Comunicação entre IAs
- `vite.config.js` — vite.config.js — build estático da BANCADA de autoria, publicada em warbookbr/nos-modelar no GitHub Pages. O produto que o cliente abre vive em warbookbr/mec…
- `vitest.config.ts` — Config do Vitest: cobre os contratos do Modelar e os núcleos herdados em tools/**.

## .claude/

- `REGRAS-DOS-AGENTES.md` — Regras comuns a todo agente despachado

## .claude/agents/

- `critico-visual.md` — Crítico visual sem contexto: compara as vistas do MODELO com o DESENHO ALVO ou julga uma unidade de esboço pelas cinco perguntas do brief. Use antes de fecha…
- `desenhador-de-contorno.md` — Põe as sementes que mapeiam as partes da imagem de referência e gera o pacote do crítico com `npm run contorno`. Depois corrige só as sementes que o crítico …
- `desenhista-de-prancha.md` — Decide cotas, calibração e o que a imagem esconde no `<imagem>.prancha.json` e gera com `npm run contorno:prancha`. Depois corrige só o que o crítico apontou…
- `implementador.md` — Implementa mudanças delimitadas no Modelar, especialmente no núcleo procedural, receitas, bancada e validação, sempre provadas por medição. Use para um brief…
- `modelador.md` — Escreve e corrige a receita procedural de UMA peça a partir do plano e, depois, do veredito de defeitos. Não julga o próprio resultado nem decide quando para…
- `revisor-adversarial.md` — Revisor adversarial do Modelar: tenta quebrar mudanças de núcleo, formato salvo, autoria, montagem ou julgamento antes da integração. Use quando a mudança te…

## .claude/regras-dos-agentes/

- `atritos.md` — O atrito no diário do objeto
- `medida-como-prova.md` — A medida usada como prova
- `porque.md` — Por que as regras comuns dos agentes são assim

## .claude/skills/absorver-ajuste-da-bancada/

- `SKILL.md` — Transforma ajuste da bancada em receita: reescreve TABELA e mede se a receita chega onde a peça ficou. Use ao receber `ajuste-*.json` ou quando a pessoa salv…

## .claude/skills/absorver-ajuste-da-bancada/references/

- `gesto-e-receita.md` — O gesto e a receita

## .claude/skills/alinhar-modelagem/

- `SKILL.md` — Conduz o alinhamento antes de modelar: levanta com a pessoa objeto, referências, escala, partes, contatos e critérios de reprovação, e fecha no PLANO da rece…

## .claude/skills/alinhar-modelagem/references/

- `familia-e-lataria.md` — Regras da família e lataria
- `imagem-e-escala.md` — A imagem de referência e a escala
- `pasta-e-plano.md` — A pasta da peça e o PLANO
- `sem-pessoa.md` — O alinhamento sem pessoa na rodada

## .claude/skills/auditar-montagem/

- `SKILL.md` — Auditar uma montagem persistida do Modelar por contexto semântico, relações, impacto de revalidação e vistas visuais. Use quando a tarefa envolver composição…

## .claude/skills/auditar-montagem/references/

- `achados-e-mcp.md` — O achado reexecutável e as ferramentas MCP
- `descrever.md` — Descrever e olhar a montagem
- `revalidar.md` — Revalidar o impacto, auditar as interseções e comparar poses

## .claude/skills/auditar-peca/

- `SKILL.md` — Verificar uma peça do Modelar pelo fluxo atual de descrição, bancada neutra, revisão do pacote e gates do repositório.

## .claude/skills/auditar-peca/references/

- `gates.md` — Os gates e o que não é requisito
- `modos.md` — Os modos da bancada e a conferência das juntas
- `parametros.md` — Parâmetros vivos e varredura

## .claude/skills/contorno-da-imagem/

- `SKILL.md` — Mapeia as partes de uma referência por watershed com sementes nomeadas e tira o contorno de cada uma em milímetro, com desenhador e crítico. Use quando a ref…

## .claude/skills/contorno-da-imagem/references/

- `borda.md` — A silhueta e a linha de cada borda
- `fechamento.md` — O aceite e o contorno no pacote da peça
- `forma-declarada.md` — A forma declarada de um trecho de borda
- `roteiro.md` — O roteiro do crítico
- `varias-imagens.md` — Objeto com mais de uma imagem

## .claude/skills/criar-peca/

- `SKILL.md` — Criar ou refinar uma peça 3D procedural do Modelar como IA, escrevendo PASSOS e provando o resultado na bancada neutra com medidas, vistas e crítica objetiva.

## .claude/skills/criar-peca/references/

- `casos-do-modelador.md` — Casos que mostraram as regras do modelador
- `comparar-com-a-referencia.md` — Comparar com a referência por comando
- `eletronica.md` — Placa de circuito e componentes eletrônicos
- `entrega-do-modelador.md` — A entrega do modelador
- `operacoes-procedurais.md` — Referência de operações procedurais
- `por-que.md` — Por que cada regra da skill `criar-peca` existe
- `referencia-e-rodadas.md` — Referência por medida e rodadas fora do laço
- `responder-ao-veredito.md` — Responder ao veredito
- `selecao-e-orientacao.md` — Seleção, orientação e armadilhas da receita
- `ver-e-medir.md` — Ver e medir a peça

## .claude/skills/desenhar-prancha/

- `SKILL.md` — Desenha a prancha ortográfica alvo (silhueta, aberturas, painéis e cotas nas vistas lateral, frontal, traseira e superior). Use para produzir ou corrigir o d…

## .claude/skills/desenhar-prancha/references/

- `defeitos-recorrentes.md` — Defeitos recorrentes da prancha
- `referencia.md` — Apoio da comparação com a referência e do crítico
- `tracado.md` — Apoio do traçado da prancha

## .claude/skills/esbocar-opcoes/

- `SKILL.md` — Mostra à pessoa as opções de forma em disputa, lado a lado, feitas pelas operações da peça (esboço 2.0 ou variantes da receita), e pergunta qual se parece ma…

## .claude/skills/esbocar-opcoes/references/

- `esboco-2.md` — O esboço 2.0
- `variantes.md` — Variantes da receita

## .claude/skills/laco-de-modelagem/

- `SKILL.md` — Conduzir o laço de modelagem de uma peça: despachar o modelador com o plano, medir, despachar o crítico sem a história da construção e registrar cada rodada …
- `pacote-e-referencia.md` — O pacote do crítico e a referência
- `parte-por-parte.md` — Parte por parte
- `processo-leve.md` — O processo leve, para objeto de uma família
- `refino.md` — O refino depois da entrega
- `registro-a-mao.md` — O registro montado à mão

## .claude/skills/laco-de-modelagem/references/

- `despacho.md` — O despacho do modelador e do crítico
- `limite.md` — O limite e a decisão da pessoa
- `registro.md` — O registro da rodada

## .claude/skills/modelar-carro-low-poly/

- `SKILL.md` — Faz sedã, hatch, perua, picape, SUV, van ou conversível low poly novos pelo gerador de carros, simples ou detalhado, ou no estilo brinquedo ou mínimo, com um…

## .claude/skills/objeto-de-estudo/

- `SKILL.md` — O que fazer quando a pessoa diz que um objeto é objeto de estudo: a entrega são as ferramentas, skills e instruções que ele ensina, medidas rodada a rodada. …

## .claude/skills/prancha-dos-contornos/

- `SKILL.md` — Faz a prancha de uma vista (lateral, topo ou frontal) pelos contornos do mapa de partes, com desenhista de cotas e crítico. Use depois do mapa, antes da mode…

## .claude/skills/prancha-dos-contornos/references/

- `cotas.md` — As cotas da prancha
- `desenhista.md` — O desenhista de prancha: os campos e as colisões
- `fechamento.md` — O aceite humano e a série nova
- `vistas.md` — A vista da prancha

## docs/

- `COMECE-AQUI.md` — Comece aqui
- `RECURSOS.md` — Recursos e portas de entrada
- `oficina.md` — A Oficina — índice do design

## docs/modelar/

- `INDEX.md` — Modelar — entrada atual
- `MECANISMOS.md` — Mecanismos do Modelar: a visão em uma tela

## docs/modelar/banco-de-provas/

- `BANCO-DE-PROVAS.md` — Banco de provas e registro de custo
- `MEDICAO-DE-TOKENS-2026-10.md` — Onde vão os tokens do esbocista (2026-10-07)
- `MODELO-DE-TENTATIVAS.md` — Modelo da tabela de tentativas
- `README.md` — Banco de provas: as pastas de rodada

## docs/modelar/banco-de-provas/abertura-de-contorno-2026-11-05/

- `README.md` — Abertura de contorno livre — as técnicas medidas, a operação e a lente no lugar

## docs/modelar/banco-de-provas/abertura-em-qualquer-direcao-2026-11-06/

- `README.md` — Abertura em qualquer direção — a bateria de limites da operação

## docs/modelar/banco-de-provas/abrir-peca-com-filtros-2026-11-17/

- `README.md` — Abrir peça com filtros, 2026-11-17

## docs/modelar/banco-de-provas/ajuste-esparso-2026-11-22/

- `README.md` — Ajuste esparso da gaiola: a linha de base do solver denso
- `ensaio-denso-contra-esparso.mjs` — ensaio-denso-contra-esparso.mjs — o gate 4 do plano do ajuste esparso: na lataria do carro-fastback, a mesma receita pelo ajuste esparso (o do núcleo) e pela…
- `ensaio-denso.mjs` — ensaio-denso.mjs — a linha de base do plano do ajuste esparso (fatia 1): o custo do ajuste denso de hoje na gaiola grande neutra (`tools/fixtures/ajuste-espa…
- `ensaio-do-carro.mjs` — ensaio-do-carro.mjs — o gate 1 do plano do ajuste esparso: a subdivisão da lataria do quarto traseiro do carro-fastback com a rede mais densa, pela variante …
- `ensaio-esparso.mjs` — ensaio-esparso.mjs — a fatia 2 do plano do ajuste esparso na gaiola de prova: o tempo do ajuste com peso pelo Cholesky esparso, a estrutura do fator (não nul…
- `ensaio-sela.mjs` — ensaio-sela.mjs — a medida que decide a fatia 3 do plano do ajuste esparso: o preenchimento do LU esparso no sistema de ponto de sela da gaiola de prova, com…

## docs/modelar/banco-de-provas/analise-do-projeto-2026-11-26/

- `README.md` — Análise do projeto: o resumo das quatro frentes
- `documentacao.md` — Análise do projeto: documentação
- `ferramentas.md` — Análise do projeto — frente das ferramentas
- `nucleo.md` — Análise do projeto — frente núcleo
- `processo.md` — Análise do projeto — frente processo

## docs/modelar/banco-de-provas/armario-estante-e-cadeira-2026-12-25/

- `README.md` — Armário, estante e cadeira do jogo: linha de base
- `TENTATIVAS.md` — Tentativas
- `conferir.mjs` — conferir.mjs — compara cada receita de armário, estante e cadeira com a peça do jogo de mesmo nome, só pelas partes do móvel. Uso: node <este arquivo> <pasta…
- `medir.mjs` — medir.mjs — a linha de base dos armários, estantes e cadeiras do jogo: tamanho, triângulos e partes do móvel de cada peça, sem o que está guardado nele ou em…

## docs/modelar/banco-de-provas/atuador-de-junta-2026-11-25/

- `README.md` — Atuador de junta: cilíndrico, de caixa e montagem de duas juntas

## docs/modelar/banco-de-provas/aviao-2026-10-11/

- `ALINHAMENTO.md` — Avião de pequeno porte: alinhamento
- `ATRITOS.md` — Avião de pequeno porte: atritos
- `CLASSIFICACAO.md` — Avião de pequeno porte: classificação dos atritos

## docs/modelar/banco-de-provas/aviao-2026-10-11/esboco/

- `ATRITOS.md` — Atritos do esboço do avião

## docs/modelar/banco-de-provas/aviao-2026-10-11/esboco-r2/

- `ATRITOS.md` — Avião de pequeno porte, segunda rodada: atritos da maquete e do plano de detalhe

## docs/modelar/banco-de-provas/aviao-2026-10-11/esboco-r2/aviao-critico-asas/

- `brief.md` — --- brief para o crítico cego ---

## docs/modelar/banco-de-provas/aviao-2026-10-11/esboco-r2/aviao-critico-empenagem-horizontal/

- `brief.md` — --- brief para o crítico cego ---

## docs/modelar/banco-de-provas/aviao-2026-10-11/esboco-r2/aviao-critico-empenagem-vertical/

- `brief.md` — --- brief para o crítico cego ---

## docs/modelar/banco-de-provas/aviao-2026-10-11/esboco-r2/aviao-critico-fuselagem/

- `brief.md` — --- brief para o crítico cego ---

## docs/modelar/banco-de-provas/aviao-2026-10-11/esboco-r2/aviao-critico-marco-100/

- `brief.md` — --- brief para o crítico cego ---

## docs/modelar/banco-de-provas/aviao-2026-10-11/esboco-r2/aviao-critico-marco-50/

- `brief.md` — --- brief para o crítico cego ---

## docs/modelar/banco-de-provas/aviao-2026-10-11/esboco-r2/aviao-critico-marco-75/

- `brief.md` — --- brief para o crítico cego ---

## docs/modelar/banco-de-provas/aviao-2026-10-11/esboco-r2/aviao-critico-trem-do-nariz/

- `brief.md` — --- brief para o crítico cego ---

## docs/modelar/banco-de-provas/aviao-2026-10-11/esboco-r2/aviao-critico-trens-principais/

- `brief.md` — --- brief para o crítico cego ---

## docs/modelar/banco-de-provas/aviao-2026-10-11/esboco/aviao-critico-asas/

- `brief.md` — --- brief para o crítico cego ---

## docs/modelar/banco-de-provas/aviao-2026-10-11/esboco/aviao-critico-empenagem-horizontal/

- `brief.md` — --- brief para o crítico cego ---

## docs/modelar/banco-de-provas/aviao-2026-10-11/esboco/aviao-critico-fuselagem/

- `brief.md` — --- brief para o crítico cego ---

## docs/modelar/banco-de-provas/aviao-2026-10-11/esboco/aviao-critico-helice/

- `brief.md` — --- brief para o crítico cego ---

## docs/modelar/banco-de-provas/aviao-2026-10-11/esboco/aviao-critico-marco-100/

- `brief.md` — --- brief para o crítico cego ---

## docs/modelar/banco-de-provas/aviao-2026-10-11/esboco/aviao-critico-marco-25/

- `brief.md` — --- brief para o crítico cego ---

## docs/modelar/banco-de-provas/aviao-2026-10-11/esboco/aviao-critico-marco-50/

- `brief.md` — --- brief para o crítico cego ---

## docs/modelar/banco-de-provas/aviao-2026-10-11/esboco/aviao-critico-marco-75/

- `brief.md` — --- brief para o crítico cego ---

## docs/modelar/banco-de-provas/aviao-2026-10-11/esboco/aviao-critico-motor/

- `brief.md` — --- brief para o crítico cego ---

## docs/modelar/banco-de-provas/aviao-2026-10-11/esboco/aviao-critico-trem-do-nariz/

- `brief.md` — --- brief para o crítico cego ---

## docs/modelar/banco-de-provas/aviao-2026-10-11/esboco/aviao-critico-trens-principais/

- `brief.md` — --- brief para o crítico cego ---

## docs/modelar/banco-de-provas/aviao-2026-10-11/referencias/frontal.pacote/

- `roteiro.md` — Roteiro da análise

## docs/modelar/banco-de-provas/aviao-2026-10-11/referencias/lateral.pacote/

- `roteiro.md` — Roteiro da análise

## docs/modelar/banco-de-provas/aviao-2026-10-11/referencias/lateral.prancha.pacote/

- `roteiro.md` — Roteiro da crítica da prancha

## docs/modelar/banco-de-provas/aviao-2026-10-11/referencias/topo.pacote/

- `roteiro.md` — Roteiro da análise

## docs/modelar/banco-de-provas/aviao-2026-10-11/referencias/topo.prancha.pacote/

- `roteiro.md` — Roteiro da crítica da prancha

## docs/modelar/banco-de-provas/aviao-receita-2026-10-15/

- `TRADUCAO.md` — O esboço do avião traduzido para o andaime

## docs/modelar/banco-de-provas/booleana-por-volume-2026-11-29/

- `README.md` — Booleana conferida por volume: a medida (fatia 1)
- `tabela-completa.md` — Tabela completa de volume das booleanas (2026-11-29)

## docs/modelar/banco-de-provas/braco-de-prova-2026-11-23/

- `README.md` — Braço de prova de duas juntas: o alinhamento da forma
- `elos-opcoes.esboco.mjs` — elos-opcoes.esboco.mjs — o braço de prova de duas juntas, com o mesmo mecanismo nas três opções (base redonda, ombro em garfo com o NEMA 23 e a planetária de…

## docs/modelar/banco-de-provas/cabos-2026-11-27/

- `README.md` — Cabos: as provas
- `medir-casos.mjs` — medir-casos.mjs — mede os casos de prova do cabo (`tools/fixtures/cabo/casos.mjs`): o comprimento obtido, o menor raio de curva, as faces e o tempo de cada u…

## docs/modelar/banco-de-provas/cache-por-passo-2026-11-16/

- `README.md` — Cache por passo: a linha de base do laço e onde o cache rende mais
- `levantar-leitura.mjs` — levantar-leitura.mjs — o que cada operação lê de fato da malha, passo a passo, pelo registro de leitura do núcleo (fatia 2 do plano do cache por passo). Exec…
- `medir-linha-de-base.mjs` — medir-linha-de-base.mjs — a linha de base do plano do cache por passo (fatia 1): onde vai o tempo de cada comando do laço numa peça pesada. Uso, da raiz do r…
- `prova-da-captura.mjs` — prova-da-captura.mjs — a captura da bancada com a página lendo o neutro que a ativação gravou é igual, pixel a pixel, à captura com a página executando a rec…

## docs/modelar/banco-de-provas/cadeiras-2026-10-19/

- `medidas.md` — Cadeira: regras construtivas e medida de proporção contra o alvo

## docs/modelar/banco-de-provas/cantos-arredondados-2026-12-26/

- `TENTATIVAS.md` — Cantos arredondados no low poly

## docs/modelar/banco-de-provas/carrinho-de-mao-2026-11-11/

- `ATRITOS.md` — Carrinho de mão: atritos do alinhamento e do rascunho (2026-11-11)
- `CUSTO-POR-PECA.md` — Custo por peça do carrinho de mão

## docs/modelar/banco-de-provas/carrinho-refeito-2026-10-08/

- `ATRITOS.md` — Atritos

## docs/modelar/banco-de-provas/carro-fastback-2026-11-14/

- `README.md` — Carro fastback: quanto custa o ajuste da chapa quando ela cresce
- `ensaio-de-escala.mjs` — ensaio-de-escala.mjs — quanto custa o ajuste da gaiola da lataria do carro-fastback quando a rede cresce até o tamanho do carro inteiro. A rede do quarto tra…

## docs/modelar/banco-de-provas/carro-lowpoly-base-2026-12-18/

- `ATRITOS.md` — Atritos da prancha do carro low poly de base
- `DESCRICAO.md` — Carro low poly de base: descrição e texto para a IA de imagem
- `REVISAO-DO-MOTOR.md` — Revisão dos planos do carro low poly (revisor em Fable, 2026-12-18)
- `TENTATIVAS.md` — Carro low poly de base: tentativas da prancha

## docs/modelar/banco-de-provas/carro-lowpoly-caminhos-2026-12-18/

- `PEDIDO.md` — Pedido: carro urbano low poly
- `TENTATIVAS.md` — Tentativas: três caminhos para um carro low poly novo

## docs/modelar/banco-de-provas/carro-lowpoly-motor-2026-12-18/

- `FICHA-DO-MOTOR.md` — Ficha do motor de carro low poly
- `TENTATIVAS.md` — Motor de carro low poly: tentativas

## docs/modelar/banco-de-provas/casca-chapa-e-gabinete-2026-11-24/

- `README.md` — Casca, chapa dobrada e gabinete

## docs/modelar/banco-de-provas/cerebro-peca-de-gerador-2026-12-24/

- `TENTATIVAS.md` — Tentativas: a entrada do Cérebro para peça que sai de gerador

## docs/modelar/banco-de-provas/cerebro-por-etapa-2026-12-21/

- `README.md` — Cérebro por etapa e técnica — as reflexões dos nós

## docs/modelar/banco-de-provas/cerebro-revisao-2026-12-18/

- `README.md` — Revisão dos planos do Cérebro e do Roteador (2026-12-18)

## docs/modelar/banco-de-provas/chapa-plana-2026-11-30/

- `README.md` — Chapa plana sem subdivisão a mais: a medida da fatia 1
- `autoteste.mjs` — autoteste.mjs — as medidas do protótipo acusam o defeito plantado (regra 12 dos agentes). `node .../autoteste.mjs`; sai com código 1 se alguma falha.
- `conferir-superficie.mjs` — conferir-superficie.mjs — a superfície da chapa juntada contra a uniforme, logo depois do passo `subdivisao`, por código que não é o da junção.
- `juntar-coplanares.mjs` — juntar-coplanares.mjs — o protótipo da fatia 1 do plano da chapa plana (fora do núcleo, só para medir).
- `medir.mjs` — medir.mjs — a medida da fatia 1 do plano da chapa plana: o furgão com a chapa uniforme contra o furgão com a chapa juntada.
- `resumir.mjs` — resumir.mjs — as tabelas do README a partir dos `resultados-*.json` que `medir.mjs --tudo` grava. `node .../resumir.mjs`
- `valencia-2.mjs` — valencia-2.mjs — por que a abertura recusa a chapa juntada. `node .../valencia-2.mjs [--ate=91] [--lados=normal,juncao,transicao,todas,tirando]`

## docs/modelar/banco-de-provas/clientes-simulados-2026-12-29/

- `CORRECAO.md` — Como se corrige a entrega a um cliente simulado
- `PEDIDOS.md` — Os seis pedidos abertos
- `README.md` — Clientes simulados, 2026-12-29

## docs/modelar/banco-de-provas/comparar-com-a-referencia-2026-11-16/

- `README.md` — Comparar com a referência: a linha de base dos comandos repetidos e onde a prancha é montada
- `contar-comandos.mjs` — contar-comandos.mjs — a linha de base do plano de comparar com a referência (fatia 1): os comandos de shell dos registros de uma sessão do Claude Code, conta…
- `medir-montagem.mjs` — medir-montagem.mjs — onde a prancha modelo e foto é montada (fatia 1 do plano de comparar com a referência): no Chromium, que decodifica jpg, webp e png, ou …

## docs/modelar/banco-de-provas/componentes-eletronicos-2026-11-16/

- `README.md` — Componentes eletrônicos (2026-11-16): provas do gate de saída e limitações conhecidas

## docs/modelar/banco-de-provas/conferencias-de-cena-2026-12-24/

- `README.md` — Conferências de cena: as medidas

## docs/modelar/banco-de-provas/conformacao-e-sobreposicao-3d-2026-11-20/

- `README.md` — Banco de provas — conformação na chapa e sobreposição 3D (2026-11-20)

## docs/modelar/banco-de-provas/conversivel-lowpoly-2026-12-25/

- `TENTATIVAS.md` — Tentativas: o conversível low poly

## docs/modelar/banco-de-provas/corpo-e-movimento-2026-12-26/

- `1-inventario.md` — Inventário: o que há para personagem com ossos e animação
- `2-corpo-e-pele.md` — Corpo, esqueleto e pele em níveis de detalhe
- `3-movimento-e-fisica.md` — Movimento e física sem captura de movimento
- `4-auditoria-e-agentes.md` — Como uma IA entende, audita e corrige movimento, e que agentes e ferramentas isso pede
- `5-revisao.md` — Revisão adversarial da proposta
- `README.md` — Corpo com ossos e movimento
- `TENTATIVAS.md` — Tentativas

## docs/modelar/banco-de-provas/corpo-e-movimento-2026-12-26/critico/

- `RESULTADO.md` — Ensaio do crítico de movimento
- `gerar.mjs` — gerar.mjs — as 15 tiras do ensaio do crítico de movimento: 10 com um defeito plantado cada e 5 limpas.

## docs/modelar/banco-de-provas/corpo-e-movimento-2026-12-26/ensaios/

- `corpo-de-teste.mjs` — corpo-de-teste.mjs — grava em tmp/movimento/unity/ o que o teste na Unity abre: o corpo sintético de 22 ossos em duas densidades (.glb e .movimentos.json) e …
- `ensaio-ops.mjs` — Peso sobrevive a unir/arranja/subdivisao-posterior? E a receita com pele passa pelo descrever e pela bancada neutra (adaptar-three)?
- `ensaio-pele.mjs` — Ensaio: braço de dois ossos passa por receita -> núcleo -> adaptador -> animação -> glTF?
- `ensaio-uniao-e-doc.mjs` — Peso apos uniao booleana; formas de ESQUELETO/ANIMACOES que a skill criar-peca documenta.
- `perna.mjs` — Ensaio: perna de 2 ossos, caminhada no lugar, escorregao do tornozelo no apoio. Sem dependencias.

## docs/modelar/banco-de-provas/corpo-por-nivel-2026-12-26/

- `PARA-VER.md` — Para a pessoa ver quando quiser
- `README.md` — Corpo e rosto por nível
- `TENTATIVAS.md` — Tentativas do corpo e rosto por nível

## docs/modelar/banco-de-provas/corpo-por-nivel-2026-12-26/alvo-do-humano/

- `ESTUDO.md` — O alvo do humano: de "boneco de tubos" a medidas
- `mede.mjs` — Mede o corpo sem roupa do estudo (o reprovado, de perto) nos vértices: tronco, pernas, cabeça, braço, mão, pé e anéis. `node mede.mjs [saida.json]`. É o pont…
- `mede2.mjs` — Linha do alto do ombro, flecha da lombar e cabeça do corpo sem roupa do estudo. `node mede2.mjs [saida.json]`.

## docs/modelar/banco-de-provas/corpo-por-nivel-2026-12-26/corpo-reprovado/

- `ler.mjs` — O corpo sem roupa que a revisão de 2026-12-29 reprovou (degrau no meio do braço), gravado em malha para servir de controle às ferramentas 1, 2, 3 e 5 da fati…

## docs/modelar/banco-de-provas/corpo-por-nivel-2026-12-26/juntas/

- `ESTUDO-JUNTAS.md` — Estudo: joelho e ombro com mistura linear
- `calcanhar.mjs` — a quina do calcanhar: a maior virada para fora, em graus, da linha de tras da perna que desce pelo tendao, contorna o calcanhar e segue pela sola ate o meio …
- `degrau.mjs` — o degrau no contorno: a maior mudanca de inclinacao entre dois trechos seguidos de 24 mm, da coxa a costela, de lado, atras e na frente
- `joelho.md` — Passagem: juntas do manequim nas animações
- `juntas-medida.mjs` — a medida de cada junta nas posturas piores dela, e o defeito plantado: os pontos perto do pivo com o peso meio a meio entre a junta e o osso de cima
- `manga.mjs` — a menor largura da manga (15 a 90 mm do ombro) no golpe-a, como em fim.mjs
- `mq.mjs` — a medida do quadril na pose, vista no corte da pele pelos planos que contem o eixo da coxa. quina: a maior virada do contorno de tras, da nadega ate debaixo …
- `quadril.md` — Passagem: juntas do manequim nas animações
- `salto.mjs` — o salto de peso: metade da soma das diferencas de peso entre os dois pontos de uma aresta, em volta do ombro. `alto` tira a axila, que fica presa ao tronco: …
- `tornozelo.md` — Passagem: juntas do manequim nas animações

## docs/modelar/banco-de-provas/corpo-por-nivel-2026-12-26/ombro/

- `10-ombro.mjs` — 10-ombro.mjs — varre a altura dos anéis do ombro, o giro do osso auxiliar e a divisão com o tórax, medindo o golpe-a. Registro do ensaio de 2026-12-26: não r…
- `12-anel.mjs` — 12-anel.mjs — a divisão do anel alto do ombro com o osso do ombro, só na frente ou também atrás, nos golpes a e b. Registro do ensaio de 2026-12-26: não roda…
- `16-janela.mjs` — controle: o mesmo defeito plantado (fracao f do peso do osso auxiliar passa ao braco) em tres larguras de ombro
- `5-joelho.mjs` — 5-joelho.mjs — varre a posição dos anéis e a transição de peso do joelho, nas poses de joelho. Registro do ensaio de 2026-12-26: não roda daqui.
- `8-troca.mjs` — 8-troca.mjs — varre a troca de peso do pescoço nas poses de cabeça, medindo o esticão da pele. Registro do ensaio de 2026-12-26: não roda daqui.
- `9-ombro.mjs` — 9-ombro.mjs — varre os pesos dos anéis do deltoide e do ombro, medindo o golpe-a. Registro do ensaio de 2026-12-26: não roda daqui.
- `anel.mjs` — variantes do anel alto-do-ombro: so peso, nenhum vertice se move
- `cnc.mjs` — cabeca-no-corpo.js — o corpo de um perfil inteiro: os tubos de `tubos.js` até o pescoço, com a cabeça de `cabeca.js` costurada ponto a ponto no último anel d…
- `janela.mjs` — volume da junta com a janela (as faces) tirada de outra malha de mesma topologia: a de referencia
- `lib.mjs` — lib.mjs — o apoio dos ensaios do ombro: fichas sorteadas, malha com o perfil ou os pesos mexidos e as medidas num instante. Registro do ensaio de 2026-12-26:…
- `ombro-torax.mjs` — da peso no osso do ombro aos pontos do anel do tronco (por nome), do lado de cada um: k no ponto mais de lado, zero no meio. Muda so peso.

## docs/modelar/banco-de-provas/corpo-por-nivel-2026-12-26/revisao-do-corpo/

- `REVISAO.md` — Revisão adversária do corpo sem roupa (`tmp/axila/corpo-final`)
- `braco.mjs` — o degrau do braco: area (mm2) das faces do braco, de 20 a 200 mm do pivo no repouso, cuja normal real fica a mais de 75 graus da normal com que ela e desenha…
- `planta.mjs` — Os defeitos plantados da revisão de 2026-12-29: dez defeitos e o corte a dois ossos, cada um uma função que recebe uma malha do corpo e devolve a estragada. …

## docs/modelar/banco-de-provas/corpo-robo-2026-12-29/

- `CLIENTE.md` — O robô que anda pela rua bombardeada e mede o ar
- `LEVANTAMENTO.md` — Medidas lidas em robôs humanoides reais
- `TENTATIVAS.md` — Robô humanoide: o que se tentou

## docs/modelar/banco-de-provas/correcao-de-superficie-2026-11-16/

- `README.md` — Correção de superfície: chapas de prova, linha de base, corte com simetria, alisamento e emenda declarada

## docs/modelar/banco-de-provas/corrente-e-esteira-2026-11-24/

- `README.md` — Corrente e esteira: roda dentada, corrente de rolos e esteira de sapatas

## docs/modelar/banco-de-provas/costura-em-no-de-tubos-2026-11-15/

- `CORDAO.md` — Protótipo do cordão de solda, 2026-11-15
- `README.md` — Cordão de solda na costura de tubos: rodadas de forma e medidas
- `SONDA.md` — Sonda da costura arredondada em nó de tubos, 2026-11-15

## docs/modelar/banco-de-provas/curvas-lisas-2026-11-17/

- `README.md` — Curvas lisas e zebra numérica: a zebra numérica, o ajuste de curva lisa e o objetivo de lisura

## docs/modelar/banco-de-provas/desencontros-do-brinquedo-2026-12-27/

- `TENTATIVAS.md` — Tentativas: os detalhes do carro de brinquedo nas linhas do canto

## docs/modelar/banco-de-provas/desenho-braco-2026-10-14/

- `DESCRICAO.md` — Braço robótico, vista lateral: a descrição
- `RESULTADO.md` — Braço robótico, vista lateral: o resultado da prova
- `coordenadas.mjs` — coordenadas.mjs — o caminho da IA que desenha por coordenadas, sem resolvedor: lê <vista>.partes.json, com cada parte como um polígono em milímetro escrito à…

## docs/modelar/banco-de-provas/desenho-braco-2026-10-14/coordenadas/

- `gera.mjs` — gera.mjs — o gerador que a IA do desenho por coordenadas escreveu para os polígonos do braço (cantos arredondados e círculos em mm), guardado com o resultado…

## docs/modelar/banco-de-provas/desenho-carcaca-2026-10-14/

- `DESCRICAO.md` — Carcaça da empilhadeira, vista lateral: a descrição
- `RESULTADO.md` — Carcaça da empilhadeira, vista lateral: o resultado da prova

## docs/modelar/banco-de-provas/desenho-carcaca-2026-10-14/coordenadas/

- `gera.mjs` — gera.mjs — gera lateral.partes.json da carcaça da empilhadeira (vista lateral, frente à esquerda, base em v = 0) por coordenadas escritas à mão a partir só d…

## docs/modelar/banco-de-provas/desenho-carcaca-2026-10-14/coordenadas-r2/

- `gera.mjs` — gera.mjs — gera lateral.partes.json da carcaça da empilhadeira (vista lateral, frente à esquerda, base em v = 0) por coordenadas escritas à mão a partir só d…

## docs/modelar/banco-de-provas/divisao-por-contorno-2026-11-18/

- `README.md` — Divisão por contorno: fatia 1, a operação e as provas na chapa de teste

## docs/modelar/banco-de-provas/elementos-de-maquina-2026-11-24/

- `README.md` — Elementos de máquina: perfil, guia, rolamento e fuso

## docs/modelar/banco-de-provas/elo-entre-juntas-2026-11-25/

- `README.md` — Elo entre juntas: as provas

## docs/modelar/banco-de-provas/empilhadeira-2026-10-09/

- `ALINHAMENTO.md` — Carcaça da empilhadeira: alinhamento

## docs/modelar/banco-de-provas/empilhadeira-2026-10-09/referencias/carcaca_lateral.pacote/

- `roteiro.md` — Roteiro da análise

## docs/modelar/banco-de-provas/empilhadeira-2026-10-14/referencias/empilhadeira_lateral.pacote/

- `roteiro.md` — Roteiro da análise

## docs/modelar/banco-de-provas/empilhadeira-2026-11-09/

- `ATRITOS.md` — Empilhadeira — atritos
- `CUSTO-POR-PECA.md` — Custo por peça da empilhadeira

## docs/modelar/banco-de-provas/esboco-pelo-nucleo-2026-11-05/

- `README.md` — Esboço pelo núcleo — inventário da fatia 1 e provas das fatias 2, 3 e 5
- `conferir-comparador.mjs` — conferir-comparador.mjs — o comparador de contornos que saiu do módulo antigo (`tools/modelar/comparar-contornos.mjs`) dá o mesmo resultado que o dele (`modu…
- `conferir-formas-simples.mjs` — conferir-formas-simples.mjs — a conta que `formasDoEsbocoSimples` (tools/modelar/esboco-para-passos.mjs) faz é a do módulo antigo.
- `contar.mjs` — contar.mjs — as contagens do inventário do esboço (plano "Esboço pelo núcleo", fatia 1), reexecutáveis.
- `farol-na-chapa.esboco.mjs` — farol-na-chapa.esboco.mjs — gate 1 do plano esboço pelo núcleo: as três opções do farol de 2026-11-05 refeitas pelo esboço 2.0 numa chapa curva de teste, com…
- `gravar-o-que-o-modulo-resolvia.mjs` — gravar-o-que-o-modulo-resolvia.mjs — grava, uma vez, o que o módulo antigo do esboço (`modulos/esboco/`) resolvia para quem fica.
- `medir-conferencia-do-aviao.mjs` — medir-conferencia-do-aviao.mjs — a conferência de forma das sete partes do avião com `REFINA.esboco`, antes e depois de as formas do esboço virarem dado guar…
- `medir-farol.mjs` — medir-farol.mjs — as medidas do gate 1 do plano esboço pelo núcleo: em cada opção do farol na chapa curva (`farol-na-chapa.esboco.mjs`), a borda de fora de c…
- `mesa-com-variantes.js` — mesa-com-variantes — cópia de prova de `procedural/pecas/mesa-quadrada-escura/receita.js` para o gate 2 do plano esboço pelo núcleo: o mesmo código, com este…

## docs/modelar/banco-de-provas/esqueleto-de-proporcao-2026-11-26/

- `README.md` — Esqueleto de proporção: o humanoide de 1.750 mm aprovado em 2026-11-26

## docs/modelar/banco-de-provas/estilos-low-poly-2026-12-26/

- `TENTATIVAS.md` — Estilos do carro low poly

## docs/modelar/banco-de-provas/etapas-pela-impressao-2026-11-17/

- `README.md` — Etapas pela impressão do aceite: provas

## docs/modelar/banco-de-provas/execucao-paralela-2026-11-26/

- `README.md` — Execução paralela: quanto as ferramentas ganham com mais núcleos
- `medir.mjs` — medir.mjs — as medidas do plano da execução paralela (fatia 1). Uso, da raiz do repositório, um modo por processo: node --max-old-space-size=8192 <este arqui…

## docs/modelar/banco-de-provas/exportar-receita-2026-12-21/

- `README.md` — Exportar a receita para o nos — as medidas

## docs/modelar/banco-de-provas/faces-finas-do-carro-2026-12-26/

- `TENTATIVAS.md` — Faces finas do carro low poly
- `medir.mjs` — Faces finas da carroceria em pedidos sorteados perto de cada perfil: node medir.mjs <perfis por vírgula> <pedidos por perfil>.

## docs/modelar/banco-de-provas/familias-de-desenho-2026-10-14/braco/

- `NOTAS.md` — Braço robótico, vista lateral: o desenho por restrições ajustado à referência

## docs/modelar/banco-de-provas/familias-de-desenho-2026-10-14/carcaca/

- `NOTAS.md` — Carcaça da empilhadeira, vista lateral: o desenho por restrições ajustado à referência

## docs/modelar/banco-de-provas/familias-de-desenho-2026-10-14/prova/

- `DESCRICAO.md` — Carcaça da empilhadeira nova, vista lateral: a descrição
- `RESULTADO.md` — Carcaça da empilhadeira nova pela família de desenho: o resultado da prova

## docs/modelar/banco-de-provas/familias-de-desenho-2026-10-14/prova/familia/

- `NOTAS.md` — A carcaça da descrição pela família de desenho

## docs/modelar/banco-de-provas/familias-do-jogo-2026-12-25/

- `README.md` — Famílias de objetos do jogo: linha de base
- `TENTATIVAS.md` — Tentativas
- `medir.mjs` — medir.mjs — a linha de base das famílias do jogo: tamanho, triângulos e partes do móvel de cada peça, sem o que está em cima dele. Uso: node <este arquivo> <…

## docs/modelar/banco-de-provas/ferramenta-de-material-2026-12-17/

- `README.md` — Banco de provas da ferramenta de material (2026-12-17)

## docs/modelar/banco-de-provas/ferramentas-das-rodadas-2026-11-18/

- `README.md` — Ferramentas das rodadas: fatia 2, o cache por passo e `--params` nas medidas

## docs/modelar/banco-de-provas/ferramentas-e-documentacao-2026-11-26/

- `README.md` — Ferramentas e documentação: o registro de ferramentas e a lista do que está sem chamador

## docs/modelar/banco-de-provas/forma-exata-2026-11-13/

- `ESTUDO-DO-METODO.md` — Estudo do método: a forma exata antes da malha, medida em três casos
- `README.md` — Forma exata antes da malha: medidas e estudo

## docs/modelar/banco-de-provas/furgao-realista-2026-10-30/

- `ALINHAMENTO.md` — Furgão realista: alinhamento
- `ATRITOS.md` — Furgão realista: atritos
- `farol-contorno.esboco.mjs` — farol-contorno.esboco.mjs — três tratamentos do contorno do farol A do furgão (2026-11-05), numa chapa curva de prova, para a pessoa escolher: o atual (cinco…
- `farol-e-grade-altura.esboco.mjs` — farol-e-grade-altura.esboco.mjs — o conjunto 1 (limpo) de `farol-e-grade.esboco.mjs`, escolhido pela pessoa em 2026-11-05, com o farol mais baixo: o topo fic…
- `farol-e-grade.esboco.mjs` — farol-e-grade.esboco.mjs — três conjuntos de farol e grade para a frente do furgão (2026-11-05), desenhados de frente para a pessoa escolher o caráter antes …
- `farol-interior.esboco.mjs` — farol-interior.esboco.mjs — opções do interior do farol dianteiro do furgão realista, para a pessoa escolher em 2026-11-07.

## docs/modelar/banco-de-provas/furgao-realista-2026-10-30/detalhes/

- `antena.esboco.mjs` — antena.esboco.mjs — duas formas da antena do teto do furgão, em mm, na bancada neutra. O apoio é um pedaço de teto curvo (360 mm de largura em x, 300 em z, 2…
- `farol-opcoes.capturar.mjs` — farol-opcoes.capturar.mjs — captura as três opções de `farol-opcoes.esboco.mjs` com os materiais do furgão (vidro, cromo, plástico escuro), que o esboço do 2…
- `farol-opcoes.esboco.mjs` — farol-opcoes.esboco.mjs — três opções para o que se vê por dentro do farol dianteiro do furgão realista (2026-11-12), numa chapa da frente de prova, em mm, p…
- `macaneta.esboco.mjs` — macaneta.esboco.mjs — três formas da maçaneta de porta do furgão, em mm, na bancada neutra. O apoio é um pedaço plano de porta de 420 mm (z, a frente em +z) …
- `ponteira.esboco.mjs` — ponteira.esboco.mjs — três formas da ponteira de escapamento do furgão, em mm, na bancada neutra. O apoio é um pedaço do para-choque traseiro (600 x 260 x 14…
- `retrovisor.esboco.mjs` — retrovisor.esboco.mjs — o retrovisor externo do furgão (lado direito, +x), em mm, na bancada neutra, com a carcaça aprovada e os braços e a base refeitos pel…

## docs/modelar/banco-de-provas/gaiola-rala-2026-11-30/

- `README.md` — Gaiola rala na origem: a medida da fatia 1
- `autoteste.mjs` — autoteste.mjs — a conferência da própria medida da raleação (regra 12 dos agentes): o controle, uma forma certa e uma forma sabidamente errada.
- `censo.md` — Censo da gaiola da chapa do furgão
- `censo.mjs` — censo.mjs — o censo da gaiola da chapa do furgão realista (`procedural/pecas/furgao-realista/receita/gaiola.js`): cada anel e cada coluna, de onde vem, a lar…
- `folhas.mjs` — folhas.mjs — monta as folhas de comparação da luz rasante: para cada recorte e vista, uma imagem só com a ORIGINAL e as três tolerâncias lado a lado, com rót…
- `gaiola-do-furgao.mjs` — gaiola-do-furgao.mjs — a gaiola da chapa do furgão realista na forma nomeada que o protótipo da raleação lê, e os nomes citados.
- `medir-raleacao.mjs` — medir-raleacao.mjs — a raleação da gaiola da chapa do furgão, medida de ponta a ponta numa tolerância (fora do núcleo; nada da receita muda).
- `onde-desvia.mjs` — onde-desvia.mjs — onde uma parte do furgão com a gaiola raleada se afasta da de sempre DEPOIS dos passos seguintes (aberturas, booleanas, frisos). node docs/…
- `orcamento.mjs` — orcamento.mjs — o orçamento de triângulos do furgão por parte, numa tolerância do redutor (tools/modelar/reduzir-malha.mjs), com a conferência independente (…
- `passos-do-gerador.mjs` — passos-do-gerador.mjs — a outra via, medida só para comparar: a gaiola mais rala porque a receita pede menos anéis e colunas (os campos `passo_anel`, `passo_…
- `ralear-prototipo.mjs` — ralear-prototipo.mjs — o protótipo da raleação da gaiola nomeada (fora do núcleo, só para medir).
- `ralear.mjs` — ralear.mjs — roda o protótipo da raleação sobre a gaiola da chapa do furgão e escreve `raleada-<tol>-<graus>.json` (o resumo e a lista dos pontos que saíram)…

## docs/modelar/banco-de-provas/gaiola-rala-2026-11-30/etapa1/

- `base.mjs` — base.mjs — o que a etapa 1 usa em comum: executar a receita do furgão (a atual ou uma cópia), contar triângulos por parte, e triangular a malha com ids de pr…
- `comparar.mjs` — comparar.mjs — a etapa 1: executa a receita do furgão (a atual ou --receita=<arquivo>), compara com a malha ORIGINAL guardada (--original=<gz>, de linha-de-b…
- `folhas.mjs` — folhas.mjs — as folhas de imagem da etapa 1: para cada grupo de partes mudadas e para o furgão inteiro, a luz rasante da malha ORIGINAL e da NOVA lado a lado…
- `linha-de-base.mjs` — linha-de-base.mjs — executa a receita atual do furgão, guarda a malha original (gz, em --saida) e a contagem por parte em linha-de-base.json. node linha-de-b…
- `variantes.mjs` — variantes.mjs — a busca da etapa 1: para cada variante (um objeto de valores da TABELA do furgão, mudados em memória), executa a receita, e mede só as partes…

## docs/modelar/banco-de-provas/gaiola-rala-2026-11-30/etapa3/

- `README.md` — Etapa 3, preparo: a junção exata dos filhos coplanares medida no furgão
- `acervo-triangulacao.mjs` — acervo-triangulacao.mjs — o efeito da correção da triangulação (fatia 4) no acervo inteiro: por peça, quantas faces de quatro ou mais cantos mudam de triangu…
- `censo-subdivisoes.mjs` — censo-subdivisoes.mjs — os passos `subdivisao` do furgão atual: nível, espessura, origem, faces da gaiola e da pele. node censo-subdivisoes.mjs (escreve cens…
- `conferir.mjs` — conferir.mjs — o desvio de uma malha do furgão (guardada por `medir.mjs --guardar`) contra a malha normal, por parte, pela conferência independente (`reduzir…
- `descrever-com-juncao.mjs` — descrever-com-juncao.mjs — o `descrever` do furgão com a malha juntada, para achar a medida ou a conferência de fora da receita que recusa ou muda.
- `juntar-no-fim.mjs` — juntar-no-fim.mjs — a outra ordem, só para medir: a receita roda inteira sobre a malha uniforme (as aberturas, as booleanas e os frisos veem a chapa de sempr…
- `juntar.mjs` — juntar.mjs — o protótipo da etapa 3 (fora do núcleo, só para medir): a junção dos filhos coplanares em TODO passo `subdivisao` da receita.
- `medir.mjs` — medir.mjs — a medida da etapa 3: o furgão atual com a junção dos filhos coplanares em todo passo `subdivisao`, uma execução por processo.
- `onde-desvia.mjs` — onde-desvia.mjs — onde uma parte da malha nova se afasta da normal (duas malhas guardadas por `medir.mjs --guardar`), em grupos de 60 mm. node onde-desvia.mj…
- `piso-do-redutor.mjs` — piso-do-redutor.mjs — o piso do redutor (`tools/modelar/reduzir-malha.mjs`) sobre uma malha guardada do furgão de hoje, por parte. node piso-do-redutor.mjs -…
- `regioes.mjs` — regioes.mjs — ESTIMATIVA (conta, não malha) do que a junção de regiões planas inteiras daria na saída de cada passo `subdivisao` do furgão, para comparar com…
- `tabela.mjs` — tabela.mjs — a tabela por parte de várias saídas do `medir.mjs`: node tabela.mjs normal.json a.json b.json [--min=500] Lista as partes em que alguma coluna d…
- `tempo.mjs` — tempo.mjs — resume os `tempo-<lado>-<k>.json` que o `tempo.sh` grava: o total, as operações que leem a chapa e os dois cortes grandes das janelas.
- `triangulacao.mjs` — triangulacao.mjs — o que a `triangularFace` do núcleo faz com as faces de uma malha guardada (`medir.mjs --guardar`): quantas faces saem com um triângulo vir…
- `triangular-certo.mjs` — triangular-certo.mjs — a triangulação que as medidas desta pasta usam para dizer qual é a superfície de uma face. A `triangularFace` do núcleo aceita o leque…

## docs/modelar/banco-de-provas/gaiola-rala-2026-11-30/fatia3/

- `folhas.mjs` — folhas.mjs (fatia 3, os para-choques) — as folhas de imagem, no modelo das da etapa 1: para cada grupo de partes mudadas e para o furgão inteiro, a luz rasan…

## docs/modelar/banco-de-provas/gaiola-rala-2026-11-30/fatia6/

- `README.md` — Fatia 6: o furgão com a junção dos filhos coplanares
- `curvatura-comum.mjs` — curvatura-comum.mjs (fatia 6) — a curvatura da carroceria nos vértices que a malha de antes e a juntada têm em comum.
- `folhas.mjs` — folhas.mjs (fatia 6, a junção) — as folhas de imagem, no modelo das da etapa 1: para cada grupo de partes mudadas e para o furgão inteiro, a luz rasante da m…
- `reguas.mjs` — reguas.mjs (fatia 6) — as réguas de vinco, ondulação e dobra e a vista de curvatura do furgão, com e sem a opção `juntar: true`, na peça real.
- `resumo.mjs` — resumo.mjs (fatia 6) — a folha-resumo: uma linha por folha de `folhas/` (carroceria de três quartos, furgão inteiro, para-choque dianteiro, saias presas), em…

## docs/modelar/banco-de-provas/hatch-lowpoly-2026-12-23/

- `TENTATIVAS.md` — Tentativas: o hatch no gerador de carro low poly

## docs/modelar/banco-de-provas/humanoides-2026-12-26/

- `ESTUDO-PARAMETROS.md` — Como geradores de personagem separam os parâmetros
- `README.md` — Humanoides com variações
- `TENTATIVAS.md` — Tentativas

## docs/modelar/banco-de-provas/importar-objeto-2026-10-15/

- `FONTE.md` — Fonte do objeto-prova da importação de código

## docs/modelar/banco-de-provas/importar-objeto-2026-10-15/sondas-2026-10-16/

- `SONDAS.md` — Sondas de importação de 2026-10-16

## docs/modelar/banco-de-provas/importar-objeto-2026-10-15/sondas-2026-10-16/blendnet/

- `RESULTADO.md` — BlendNet para esboço: sonda de tradução barata e determinística

## docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/

- `ENSAIO-ALINHAR-E-LACO.md` — Prova das skills `alinhar-modelagem` e `laco-de-modelagem`: a preparação
- `ENSAIO-CONTORNO-DA-IMAGEM.md` — Ensaio da skill `contorno-da-imagem`: a preparação
- `ENSAIO-MODELADOR-E-HERDADOS.md` — Ensaio do modelador e prova dos arquivos herdados do plano de ferramentas: preparação e resultados
- `ENSAIO-OPCOES-AJUSTE-E-REVISOR.md` — Ensaio das opções de forma, do ajuste da bancada e do revisor adversarial: preparação e resultados
- `ENSAIO-PRANCHA-E-AUDITORIAS.md` — Ensaios das skills `prancha-dos-contornos`, `auditar-peca` e `auditar-montagem`: preparação e resultados
- `ENSAIOS.md` — A tarefa do ensaio pareado de cada arquivo
- `PILOTO-DESENHAR-PRANCHA.md` — Piloto da skill `desenhar-prancha`: a preparação do ensaio pareado
- `README.md` — Instruções curtas: a medida de partida
- `comparar-contornos.mjs` — comparar-contornos.mjs — mede o resultado do ensaio da skill contorno-da-imagem (fatia 3 do plano das instruções curtas): para cada parte do contorno aceito,…
- `medir.mjs` — medir.mjs — a medida de partida do plano das instruções curtas: palavras e bytes de cada instrução do escopo, a leitura de partida de cada roteiro pelo `come…

## docs/modelar/banco-de-provas/kukri-2026-11-13/

- `ALINHAMENTO.md` — Kukri: o alinhamento com a pessoa
- `ATRITOS.md` — Kukri: custo medido e atritos
- `README.md` — Kukri: o custo de modelar um objeto simples

## docs/modelar/banco-de-provas/laco-mais-rapido-2026-11-26/

- `README.md` — Laço mais rápido: fatia 1, a dobra e o vinco pela execução guardada e a decisão da pessoa ao lado das rodadas

## docs/modelar/banco-de-provas/lataria-curva-2026-12-27/

- `TENTATIVAS.md` — Tentativas: lataria curva no gerador de carro
- `campo.mjs` — campo.mjs — a chapa curva escrita como função do esqueleto da família (ensaio de desenho, nada daqui entra no produto).
- `carro-curvo.mjs` — carro-curvo.mjs — o carro de chapa curva inteiro, como desenho (plano 2026-12-27-lataria-curva-no-gerador-de-carro, fatia 1).
- `carro-do-gerador.mjs` — carro-do-gerador.mjs — um carro realista de qualquer perfil que o gerador aceita. Um carro por processo: a memória da Manifold não volta. `node carro-do-gera…
- `com-interior.mjs` — com-interior.mjs — o sedã com interior. `node com-interior.mjs desenhar` grava `sedan-com-interior.png`: fechado, com a cabine vista pelos vidros, com as dua…
- `com-portas.mjs` — com-portas.mjs — o sedã de portas em peças. `node com-portas.mjs desenhar` grava `sedan-com-portas.png`: fechado, com três portas abertas na mesma vista e um…
- `desenhar.mjs` — desenhar.mjs — as folhas deste ensaio, todas com a página de `folha.mjs` e as câmeras de `vistas.mjs`. `node desenhar.mjs` grava todas; `node desenhar.mjs <f…
- `embrulho.mjs` — embrulho.mjs — a malha de uma forma dada por campo: uma caixa de quadrados pousada na superfície por raios que saem de dentro dela, alisada ao longo da própr…
- `ensaio-dos-caminhos.mjs` — ensaio-dos-caminhos.mjs — os dois caminhos de construção no mesmo pedaço, a lateral da frente do sedã com o arco da roda, antes do carro inteiro: a gaiola qu…
- `farois.mjs` — farois.mjs — três desenhos de farol e lanterna para a versão realista, pelas medidas do esqueleto (ensaio de desenho).
- `folha.mjs` — folha.mjs — a página que desenha as folhas da lataria curva: a mesma luz, o mesmo chão, a mesma pintura e a mesma câmera em toda versão. A luz é um estúdio d…
- `gerador.mjs` — gerador.mjs — o carro realista do gerador ao lado do desenho aprovado. `node gerador.mjs desenhar` grava `sedan-do-gerador.png`, e `node gerador.mjs medir [f…
- `medir-farois.mjs` — medir-farois.mjs — as três opções de farol e lanterna, medidas: aresta aberta, peça solta ou cruzada, pedaço solto dentro de uma peça, o que passa da chapa, …
- `medir-forma.mjs` — medir-forma.mjs — a forma do lado e do teto em números, do carro da versão 3 e do de antes dela. `node medir-forma.mjs <perfil> <realista|realistaAntes>`: um…
- `medir-retrovisor.mjs` — medir-retrovisor.mjs — o retrovisor da versão realista, no triângulo da janela da frente: quem toca quem, a folga do triângulo na moldura, o pé dentro da lin…
- `medir.mjs` — medir.mjs — o que a imagem não prova: as medidas finais contra as pedidas, os triângulos por grupo, o tempo, a casca fechada, as faces finas e viradas, a peç…
- `ondulacao.mjs` — ondulacao.mjs — quanto uma linha da chapa afunda onde devia ser convexa. `linhaDaMalha` corta a malha entregue por um plano e devolve a linha de fora; `afund…
- `para-choques.mjs` — para-choques.mjs — as imagens dos para-choques separados do carro de lataria curva: `para-choques-separados.png`, com o sedã, o hatch, o SUV e a picape monta…
- `receita-do-sedan.js` — receita-do-sedan.js — a prova do gerador: o sedã realista feito só com a tabela da família, sem ajuste à mão. `farol` troca o desenho das luzes. `npm run des…
- `solidos.mjs` — solidos.mjs — os sólidos do ensaio sobre a Manifold. Cada malha que entra leva uma etiqueta com o material e, quando é chapa, o campo de que ela saiu; os cor…
- `todos-os-perfis.mjs` — todos-os-perfis.mjs — a versão pedida em todos os perfis do gerador: o que sai, o que sai com defeito e o que quebra. `node todos-os-perfis.mjs [versão] [per…
- `vao-das-portas.mjs` — vao-das-portas.mjs — o vão das portas da esquerda, abertas, antes e depois. `node vao-das-portas.mjs <raiz de antes>` grava `vao-das-portas.png`: a raiz é um…
- `versoes.mjs` — versoes.mjs — as quatro versões do mesmo pedido no mesmo formato: `{ nome, E, pecas, ms }`, com cada peça em `{ nome, grupo, m, malha }`. A versão 0 é o carr…
- `vistas.mjs` — vistas.mjs — as câmeras e as cores de todas as folhas. As câmeras seguem as medidas do carro, e são as mesmas em toda versão.

## docs/modelar/banco-de-provas/leitura-por-demanda-2026-10/

- `RESULTADO.md` — Resultado da medida de leitura
- `ROTEIRO.md` — Medida de leitura da leitura por demanda
- `tarefa-corrigir.md` — Tarefa de corrigir
- `tarefa-modelar.md` — Tarefa de modelar

## docs/modelar/banco-de-provas/limites-do-solido-por-lacos-2026-11-05/

- `README.md` — Limites do sólido por laços — provas das fatias 1 a 3

## docs/modelar/banco-de-provas/malha-entre-motores-2026-11-29/

- `README.md` — Mesma malha em qualquer motor: a medida (fatia 1)

## docs/modelar/banco-de-provas/material-transparencia-2026-12-14/

- `README.md` — Material com transparência — as medidas

## docs/modelar/banco-de-provas/motor-de-pessoas-2026-12-26/

- `1-corpo.md` — Frente 1 — gerador de corpo e rosto
- `2-esqueleto.md` — Frente 2: esqueleto, rig e movimento em qualquer estatura
- `3-roupa.md` — Frente 3: gerador de roupa, tecido, acessório e armadura
- `4-exportacao.md` — Frente 4: exportação do pacote humanoide
- `5-motor-e-processo.md` — 5. O que o motor de carros ensina, e o processo para fazer pessoas com agentes
- `README.md` — Motor de pessoas: as análises de 2026-12-26
- `TENTATIVAS.md` — Contrato da pessoa: tentativas

## docs/modelar/banco-de-provas/movimento-vivo-2026-12-29/

- `README.md` — Movimento de pessoa viva

## docs/modelar/banco-de-provas/navegacao-de-receitas-2026-11-05/

- `README.md` — Navegação de receitas, 2026-11-05
- `hash-da-malha.mjs` — hash-da-malha.mjs — o hash da malha canônica de uma receita, para provar que a divisão em arquivos não muda nada.

## docs/modelar/banco-de-provas/niveis-de-detalhe-do-carro-2026-12-27/

- `TENTATIVAS.md` — Tentativas: o mesmo carro em mais de um nível de detalhe
- `carro.mjs` — carro.mjs — o sedã de base em três níveis de detalhe, como ensaio de desenho (plano 2026-12-27-niveis-de-detalhe-do-carro, fatia 1).
- `desenhar-gerador.mjs` — desenhar-gerador.mjs — as três imagens dos carros detalhados do gerador, com a página de `folha.mjs`: os quatro ao lado dos de hoje, os quatro de perto e o s…
- `desenhar.mjs` — desenhar.mjs — as duas imagens dos três níveis: a mesma câmera, a mesma luz e as mesmas cores em cada linha. `node desenhar.mjs` grava as duas; `node desenha…
- `ensaiar-quinas.mjs` — ensaiar-quinas.mjs — que quinas da lataria do sedã aceitam raio pequeno, uma por uma e juntas: cada linha diz a recusa do núcleo ou o que saiu, com as faces …
- `folha.mjs` — folha.mjs — a página que desenha as folhas deste ensaio: a mesma luz, o mesmo chão e as mesmas cores em toda vista, com three num navegador sem tela. `abrir(…
- `medir.mjs` — medir.mjs — o que a imagem não prova nos três níveis: os triângulos por grupo, a casca fechada, as faces finas, o contato de cada peça nova com a peça em que…
- `solidos.mjs` — solidos.mjs — as operações do ensaio sobre a Manifold: cada face entra com o material dela e o leva até a malha final. Medidas em mm; [x lateral, y altura, z…

## docs/modelar/banco-de-provas/nucleo-para-receita-2026-11-14/

- `prova-memoria-do-sedan.mjs` — prova-memoria-do-sedan.mjs — a memória de execução na carroceria do sedã: o tempo e o neutro bit a bit. Uso, da raiz do repositório (cada modo leva de 3 a 4 …

## docs/modelar/banco-de-provas/opcoes-de-material-furgao-2026-12-03/

- `README.md` — Opções de material do furgão: brancos, plásticos e aços de roda

## docs/modelar/banco-de-provas/operacoes-repartidas-2026-11-26/

- `README.md` — Operações repartidas entre núcleos: onde vai o tempo dentro do corte das aberturas
- `perfil.mjs` — perfil.mjs — onde vai o tempo dentro de uma operação, pelo perfil de CPU do Node (plano das operações repartidas entre núcleos, fatia 1). Uso, da raiz do rep…

## docs/modelar/banco-de-provas/organizacao-dos-documentos-2026-11-13/

- `README.md` — Organização dos documentos: o levantamento das decisões em vigor
- `decisoes-historico.md` — Decisões em vigor, lote 3 de historico/
- `decisoes-planos-encerrados-1.md` — Decisões em vigor, lote 1
- `decisoes-planos-encerrados-2.md` — Decisões em vigor, lote 2

## docs/modelar/banco-de-provas/pacote-gltf-2026-12-26/

- `README.md` — Pacote para o jogo, fatias 1 e 2
- `TENTATIVAS.md` — Tentativas

## docs/modelar/banco-de-provas/padrao-do-gerador-de-carro-2026-12-22/

- `TENTATIVAS.md` — Padrão do gerador de carro: tentativas

## docs/modelar/banco-de-provas/para-choque-perto-do-arco-2026-12-24/

- `TENTATIVAS.md` — Tentativas: a ponta do para-choque longe do arco da roda

## docs/modelar/banco-de-provas/pecas-do-jogo-2026-12-10/fatia3/

- `TENTATIVAS.md` — Tentativas das peças do jogo

## docs/modelar/banco-de-provas/perna-estreita-2026-11-27/

- `README.md` — Perna estreita: as provas

## docs/modelar/banco-de-provas/perua-lowpoly-2026-12-23/

- `TENTATIVAS.md` — Tentativas: a perua no gerador de carro low poly

## docs/modelar/banco-de-provas/picape-lowpoly-2026-12-24/

- `TENTATIVAS.md` — Tentativas: a picape low poly

## docs/modelar/banco-de-provas/ponte-mecatronica-2026-11-23/

- `README.md` — Ponte com a mecatrônica: a ficha do braço e o pedido de prova

## docs/modelar/banco-de-provas/porta-de-entrada-2026-11-05/

- `README.md` — Linha de base da porta de entrada dos agentes, 2026-11-05

## docs/modelar/banco-de-provas/prancha-apoio-ia-2026-11-20/

- `README.md` — Banco de provas — ferramentas de prancha para IA (2026-11-20)

## docs/modelar/banco-de-provas/processo-e-ci-2026-11-26/

- `README.md` — Processo e CI: a série dos dez envios sem vermelho falso

## docs/modelar/banco-de-provas/rebaixo-por-contorno-2026-11-20/

- `README.md` — Rebaixo por contorno: provas do ajudante e aplicação no `carro-quadrado`

## docs/modelar/banco-de-provas/receitas-externas-2026-10-19/

- `README.md` — Receitas do projeto externo da pessoa no esboço do Mecanifica (2026-10-19)
- `levantamento-do-repo-externo.md` — O que o repositório do projeto externo da pessoa tem de objetos extraídos
- `receita_para_esboco.mjs` — Sonda: receita externo (repositório externo da pessoa) -> .esboco.json do Mecanifica. receita: x leste, y norte, z cima, metros, frente = -y. esboço: y cima,…
- `triagem.md` — Triagem das 66 receitas por família candidata
- `triagem.mjs` — Triagem das receitas do externo por família candidata, sem modelar nada: `node triagem.mjs <pasta de receitas expandidas> > triagem.md`. Mede a caixa envolve…

## docs/modelar/banco-de-provas/receitas-externas-2026-10-19/cadeiras-ajustadas/

- `README.md` — Cadeiras ajustadas (2026-10-19)
- `cadeira_almofadada_clara.md` — cadeira_almofadada_clara: ajustes
- `cadeira_basica_clara.md` — cadeira_basica_clara: relato dos ajustes
- `cadeira_classica_creme.md` — cadeira_classica_creme: ajustes de construção
- `cadeira_classica_vinho.md` — cadeira_classica_vinho: ajustes de construção
- `cadeira_desgastada_madeira.md` — cadeira_desgastada_madeira: ajustes sobre a folha alinhada
- `cadeira_fibra_azul.md` — cadeira_fibra_azul: ajustes de construção
- `cadeira_fibra_roxa.md` — cadeira_fibra_roxa: ajustes de construção
- `cadeira_larga_estofada_amarela.md` — cadeira_larga_estofada_amarela: ajustes de construção
- `cadeira_larga_estofada_clara.md` — cadeira_larga_estofada_clara: ajustes de construção
- `cadeira_ripada_marrom.md` — cadeira_ripada_marrom: ajustes de construção
- `cadeira_ripada_simples.md` — cadeira_ripada_simples: ajustes de construção

## docs/modelar/banco-de-provas/receitas-externas-2026-10-19/defeitos-marcados/

- `README.md` — Defeitos marcados nas cadeiras (2026-10-19)
- `cadeira_almofadada_clara.md` — Defeitos marcados em cadeira_almofadada_clara
- `cadeira_basica_clara.md` — Defeitos marcados em cadeira_basica_clara
- `cadeira_classica_creme.md` — Defeitos marcados em cadeira_classica_creme
- `cadeira_classica_vinho.md` — Defeitos marcados em cadeira_classica_vinho
- `cadeira_desgastada_madeira.md` — Defeitos marcados em cadeira_desgastada_madeira
- `cadeira_fibra_azul.md` — Defeitos marcados em cadeira_fibra_azul
- `cadeira_fibra_roxa.md` — Defeitos marcados em cadeira_fibra_roxa
- `cadeira_larga_estofada_amarela.md` — Defeitos marcados em cadeira_larga_estofada_amarela
- `cadeira_larga_estofada_clara.md` — Defeitos marcados em cadeira_larga_estofada_clara
- `cadeira_ripada_marrom.md` — Defeitos marcados em cadeira_ripada_marrom
- `cadeira_ripada_simples.md` — Defeitos marcados em cadeira_ripada_simples

## docs/modelar/banco-de-provas/receitas-externas-2026-10-19/remodelagem-cadeira-ripada-simples/

- `RELATORIO.md` — cadeira_ripada_simples: remodelagem em PASSOS
- `cadeira_ripada_simples.receita.mjs` — cadeira_ripada_simples.receita.mjs — cadeira de madeira simples (4 pernas, assento, saia, 2 postes de encosto, travessa alta e baixa, 5 ripas), remodelada do…
- `conferir.mjs` — conferir.mjs — executa a receita de cadeira_ripada_simples pelo executor do repositório e confere: (a) caixa total contra o alvo, (b) simetria esquerda/direi…
- `vistas.mjs` — vistas.mjs — as seis vistas de cadeira_ripada_simples (isométricas frente-direita, trás-esquerda e frente-esquerda, frontal, lateral direita e superior) em c…

## docs/modelar/banco-de-provas/receitas-externas-2026-10-19/sonda-passos/

- `RESULTADO.md` — Sonda: do esboço traduzido à receita do Mecanifica, sem agente (2026-10-19)
- `sonda-passos.mjs` — sonda-passos.mjs — converte as caixas de um esboço traduzido em passos `cubo` e `parte` da receita do Mecanifica e compara a caixa envolvente da malha execut…

## docs/modelar/banco-de-provas/reconstrucao-rapida-2026-12-03/

- `README.md` — Reconstrução rápida: linha de base e portão de regressão

## docs/modelar/banco-de-provas/reduzir-poligonos-2026-11-27/

- `README.md` — Reduzir polígonos: o redutor de malha, a exportação e o aviso de densidade (fatias 1 e 2)
- `conferir-reducao.mjs` — conferir-reducao.mjs — a conferência independente do redutor de malha (tools/modelar/reduzir-malha.mjs).
- `densidade-do-acervo.mjs` — densidade-do-acervo.mjs — mede faces por decímetro quadrado e fração plana por parte em todas as peças do acervo, para fixar o limiar do aviso de densidade d…
- `imagens-pecas-pequenas.mjs` — imagens-pecas-pequenas.mjs — as imagens de antes e depois de uma parte pequena do furgão, de perto: luz rasante (10 graus do plano da imagem, dois azimutes) …
- `luz-rasante.mjs` — luz-rasante.mjs — a luz rasante da malha original e da reduzida lado a lado, em software, com a diferença.
- `medir-furgao.mjs` — medir-furgao.mjs — a medida do redutor no furgão realista: triângulos antes e depois por parte, desvio medido por código separado, tempo, repetição e a luz r…
- `medir-pecas-pequenas.mjs` — medir-pecas-pequenas.mjs — a medida da fatia 3: as peças pequenas densas do furgão reduzidas na receita. Executa a receita e (1) `--salvar=<json>` grava a co…

## docs/modelar/banco-de-provas/reduzir-poligonos-2026-11-27/prototipo/

- `colapso.mjs` — protótipo: decimação por colapso de meia-aresta (o vértice some para cima de um vizinho; nenhum vértice novo, nenhuma posição nova) com TETO EXPLÍCITO: todo …
- `comparar-malhas.mjs` — comparar duas malhas (.json do protótipo) por parte: desvio de posição nos dois sentidos e o facetamento (diedros abaixo da quina). Uso: node comparar-malhas…
- `geo.mjs` — geometria de medida: triangulação em leque, distância ponto-triângulo, grade uniforme, desvio unilateral amostrado
- `medir.mjs` — uso: node medir.mjs <raiz da worktree> <caminho relativo da receita> <saida.json> [saida da malha .json]
- `normais.mjs` — normal de cada triângulo reduzido contra o do triângulo original mais perto do centro dele, em histograma por faixa de ângulo. Uso: node normais.mjs <malha.j…
- `rasante.mjs` — luz rasante em software: a malha original e a reduzida na mesma câmera ortográfica e na mesma luz a 10 graus do plano da imagem, normais lisas com quebra a 3…

## docs/modelar/banco-de-provas/reflexo-na-bancada-2026-11-15/

- `README.md` — Reflexo na bancada: a paridade da luz rasante e da curvatura com o Blender
- `estudo-de-leitura.mjs` — estudo-de-leitura.mjs — o estudo de leitura da zebra e da pintura nas chapas de calibração (plano do reflexo na bancada, fatia 7).
- `medir-paridade.mjs` — medir-paridade.mjs — a luz rasante e a curvatura da bancada medidas contra as do Blender na mesma peça e na mesma vista (fatia 5 do plano do reflexo na banca…
- `preparar-prova-cega.mjs` — preparar-prova-cega.mjs — os pedidos da prova cega da leitura do reflexo (plano do reflexo na bancada, fatia 7).

## docs/modelar/banco-de-provas/resgate-dos-ramos-2026-11-25/

- `README.md` — Resgate dos ramos antigos: o inventário de 2026-11-25

## docs/modelar/banco-de-provas/revisao-das-verificacoes-2026-11-13/

- `ESTRAGOS.md` — A medida por estrago de código, ampliada (passo 2)
- `FRAGILIDADE.md` — Os sinais de fragilidade, por busca
- `HISTORICO.md` — O histórico: quanto os testes custaram e o que pegaram
- `MAPA.md` — O mapa dos gates e dos testes
- `README.md` — Revisão das verificações e dos testes: medidas e veredito
- `VEREDITOS.md` — Vereditos por gate e por grupo de testes
- `mapa-e-piloto.md` — O mapa dos testes e o piloto da medida por estrago

## docs/modelar/banco-de-provas/revisao-do-projeto-2026-11-13/

- `README.md` — Revisão do projeto para o trabalho da IA: medidas e relatório
- `RELATORIO.md` — Relatório da revisão do projeto: o que protege, o que só custa e o que decidir
- `mecanismos-que-ficaram-de-fora.md` — Os seis mecanismos que ficaram de fora: o que uma melhoria mudaria no trabalho da IA
- `pergunta-1-2-3-6-processo-documentos-e-agentes.md` — Perguntas 1, 2, 3 e 6: gates e regras, leitura, gerado e manual, sessões e agentes (primeiro levantamento)
- `pergunta-4-pastas-e-modulos.md` — Pergunta 4: pastas e módulos (inventário medido, sem a comparação externa)
- `pergunta-4-projetos-comparaveis.md` — Pergunta 4: como projetos comparáveis organizam núcleo, peças, ferramentas e documentação
- `pergunta-4-projetos-operados-por-ia.md` — Pergunta 4: como se organiza a documentação de um projeto operado por IA
- `pergunta-5-erros-nomes-e-argumentos.md` — Pergunta 5, segunda metade: mensagens de erro, nomes e argumentos das operações
- `pergunta-5-operacoes-e-verbosidade.md` — Pergunta 5 (primeira metade): operações contra uso real e verbosidade das receitas
- `pergunta-5-tempo-por-operacao.md` — Pergunta 5: tempo por operação nas peças mais pesadas
- `pergunta-7-para-quem-o-projeto-serve.md` — Pergunta 7: para quem o projeto serve (primeiro levantamento)
- `proposta-de-organizacao-dos-documentos.md` — Proposta de organização dos documentos, para a decisão da pessoa

## docs/modelar/banco-de-provas/robo-humanoide-2026-11-14/

- `README.md` — Robô humanoide: as provas

## docs/modelar/banco-de-provas/saida-de-manual-2026-11-13/

- `README.md` — Saída de manual: pesquisa e medidas

## docs/modelar/banco-de-provas/sedan-chassi-e-lataria-2026-11-11/

- `ATRITOS.md` — Sedã em chassi e lataria: atritos do alinhamento e do rascunho

## docs/modelar/banco-de-provas/sedan-chassi-e-lataria-2026-11-11/alta-definicao/

- `CICLO-1.md` — Sedã em alta definição, ciclo 1: o corpo de baixo e o capô por dois caminhos
- `CICLO-2.md` — Sedã em alta definição, ciclo 2: o corpo de baixo e o capô pelo caminho A, com as ferramentas novas
- `CICLO-3.md` — Sedã em alta definição, ciclo 3: o andar de cima sobre o de baixo
- `CICLO-4.md` — Sedã em alta definição, ciclo 4: a cabine sem contornos, e a frente e a traseira até o eixo
- `CICLO-5.md` — Sedã em alta definição, ciclo 5: o carro inteiro
- `RECEITA.md` — Sedã em alta definição: o carro em receitas

## docs/modelar/banco-de-provas/solido-por-lacos-2026-11-05/

- `README.md` — Sólido por laços — provas das fatias 1 a 3

## docs/modelar/banco-de-provas/superficie-g2-2026-11-22/

- `README.md` — Superfície de produção (G2): os instrumentos e a linha de base do quarto traseiro
- `custo-da-opcao.mjs` — custo-da-opcao.mjs — quanto a opção `alisarSuperficie` da gaiolaPorRede custa na subdivisão do quarto traseiro do carro-fastback (gate 4 do plano do G2: até …

## docs/modelar/banco-de-provas/suporte-tubo-2026-10-10/

- `README.md` — Suporte de tubo sem identificador numérico
- `alvo.md` — Alvo do suporte-tubo
- `receita.js` — suporte-tubo — suporte em L de chapa grossa que prende um tubo de 30 mm a uma parede.

## docs/modelar/banco-de-provas/suv-lowpoly-2026-12-25/

- `TENTATIVAS.md` — Tentativas: o SUV low poly

## docs/modelar/banco-de-provas/tecido-2026-12-24/

- `README.md` — Tecido: a linha de base dos panos feitos à mão
- `TENTATIVAS.md` — Tecido: as tentativas
- `medir.mjs` — medir.mjs — mede os panos de um .glb já pronto: separa a malha em corpos soltos (vértices soldados pela posição), dá triângulos, caixa e fechamento de cada u…

## docs/modelar/banco-de-provas/textura-2026-10-19/

- `README.md` — Madeira em Node ao lado da do Blender (2026-10-19)

## docs/modelar/banco-de-provas/tolerancia-do-step-2026-11-22/

- `README.md` — Tolerância do STEP: o acervo exportado antes e depois da tolerância em milímetro
- `comparar.mjs` — comparar.mjs — compara duas medidas de `medir.mjs` peça a peça e imprime a tabela em markdown.
- `medir.mjs` — medir.mjs — exporta cada peça do acervo em STEP, em memória, com as opções padrão do comando, e grava o resultado.

## docs/modelar/banco-de-provas/topologia-de-vao-2026-11-27/

- `README.md` — Topologia de vão: as tentativas no estudo dos arcos do carro quadrado

## docs/modelar/banco-de-provas/transmissao-2026-11-23/

- `README.md` — Transmissão: polias, correias, engrenagens e cremalheira

## docs/modelar/banco-de-provas/trilhas-da-placa-2026-11-23/

- `PROPOSTA-DO-ITEM.md` — Proposta para o nos-mecatronica: o item `ligacoes` no pedido 1.1
- `README.md` — Trilhas da placa: a linha de base, as regras e a lista de exemplo

## docs/modelar/banco-de-provas/tubulacao-2026-11-23/

- `README.md` — Tubulação com conexões

## docs/modelar/banco-de-provas/van-lowpoly-2026-12-25/

- `TENTATIVAS.md` — Tentativas: a van low poly

## docs/modelar/banco-de-provas/vistas-e-corte-2026-12-14/

- `README.md` — Vistas de revisão e corte por plano — as medidas

## docs/modelar/blender/

- `COMO-COMECAR.md` — Como começar com o Blender
- `FLUXO-GENERICO.md` — Fluxo genérico de modelagem com Blender
- `INSTALAR-E-CONVERTER.md` — Instalar o Blender e converter para GLB
- `README.md` — Blender com o Modelar
- `REGUA-E-PACOTE-CEGO.md` — Régua, pacote cego e oráculo da subdivisão
- `USOS-E-LIMITES.md` — Usos do Blender, limites e regras

## docs/modelar/cerebro/

- `README.md` — O mapa do Cérebro
- `alinhar-quando-serve.md` — Alinhar: o que só serve a alguns objetos
- `encaixe-entre-pecas.md` — O encaixe entre peças
- `exemplo-de-alinhamento.md` — Exemplo: a caixa com tampa articulada
- `o-que-grava.md` — O que grava, e o que acontece fora do lugar

## docs/modelar/cerebro/etapas/

- `absorver-ajuste.md` — Absorver o ajuste: o que a pessoa puxou na bancada vira receita
- `alinhar-aceite.md` — Alinhar: falta o aceite da pessoa
- `alinhar-gerador.md` — Alinhar: peça que um gerador faz
- `alinhar.md` — Alinhar: o que a peça vai ser
- `criticar-gerador.md` — Criticar: a peça de gerador passa pelo crítico uma vez
- `criticar.md` — Criticar: a receita ganha o julgamento de quem não a fez
- `decidir-gerador.md` — Decidir: a pessoa vê a peça de gerador e responde
- `decidir.md` — Decidir: a pessoa vê e responde
- `escolher-forma.md` — Escolher a forma: a pessoa decide vendo
- `exportar.md` — Exportar: o arquivo que a pessoa pediu
- `fechada.md` — Fechada: não há próximo passo
- `fora-do-mapa.md` — Fora do mapa: o trabalho não é modelagem de peça
- `modelar-parte-conduzir.md` — Modelar a parte: a ficha de quem conduz
- `modelar-parte.md` — Modelar a parte: a ficha do modelador
- `montar.md` — Montar: a pessoa aceita o objeto montado
- `referencia-conduzir.md` — Referência: a ficha de quem conduz
- `referencia-contorno.md` — Referência: a ficha de quem desenha o contorno
- `referencia-critico.md` — Referência: o roteiro do crítico
- `referencia-prancha.md` — Referência: a ficha de quem desenha a prancha
- `situacao-irregular.md` — Situação irregular: os arquivos da peça se contradizem

## docs/modelar/cerebro/tecnicas/

- `acabamento.md` — Técnica: `acabamento`
- `arranjo.md` — Técnica: `arranjo`
- `chapa-de-lataria.md` — Técnica: `chapa-de-lataria`
- `embutido-rente.md` — Técnica: `embutido-rente`
- `extrusao.md` — Técnica: `extrusao`
- `familia.md` — Técnica: `familia`
- `intersecao-pelas-vistas.md` — Técnica: `intersecao-pelas-vistas`
- `perfil-varrido.md` — Técnica: `perfil-varrido`
- `primitivas.md` — Técnica: `primitivas`
- `revolucao.md` — Técnica: `revolucao`
- `subdivisao.md` — Técnica: `subdivisao`

## docs/modelar/cerebro/trabalhos/

- `defeito.md` — Corrigir um defeito
- `documentar.md` — Escrever, mover ou cortar documento
- `pesquisar.md` — Saber o que já se tentou
- `plano.md` — Mudar pelo plano: ferramenta, núcleo, gate ou estrutura

## docs/modelar/contratos/

- `ARQUITETURA-SESSAO-E-SEGURANCA.md` — Arquitetura de Sessão Ativa, Hospedagem Estática e Segurança Corporativa
- `ARQUITETURA.md` — Arquitetura atual
- `COMPOSICAO-PROCEDURAL-V1.md` — Composição procedural v1
- `CONTEXTO-MONTAGEM-IA.md` — Contexto de montagem para IA
- `CONTEXTO-VISUAL-REVALIDACAO.md` — Contexto visual, revalidação e catálogo de montagem
- `CONTRATO-ACEITE-VISUAL.md` — Contrato de aceite visual
- `CONTRATO-DA-FAMILIA.md` — Contrato da família
- `CONTRATO-FORMA-GLOBAL-N2.md` — Contrato de forma global N2
- `COORDENACAO-REPOS.md` — Coordenação entre os repositórios Modelar
- `ESCRITA-TRANSACIONAL-MONTAGEM.md` — Escrita transacional de montagem
- `EXTENSOES-NATIVAS-V1.md` — Extensões nativas v1
- `FILETE-V2.md` — Filete v2 — Escopos A e B implementados
- `INVENTARIO.md` — Inventário e fontes de verdade
- `LACUNAS-DE-CAPACIDADE-V1.md` — Lacunas de capacidade v1
- `MAPA-CANONICO-DEPENDENCIAS.md` — Mapa canônico de dependências
- `MATRIZ-TESTES-ACOPLADOS.md` — Matriz de testes acoplados ao acervo
- `MONTAGEM-PERSISTIDA.md` — Montagem persistida
- `PERFIS-DE-AUTORIA.md` — Perfis de autoria
- `README.md` — Contratos
- `SERVICOS-PROCEDURAL-V1.md` — Serviços procedurais v1

## docs/modelar/decisoes/

- `AGENT-FIRST.md` — Filtro Agent-First
- `CONTINUIDADE-ARQUITETURAL.md` — Continuidade arquitetural do Modelar
- `FAMILIAS-DE-OBJETOS.md` — Famílias de objetos que o Modelar deve cobrir
- `HISTORICO-RETIRADO.md` — Histórico retirado: do que trata cada arquivo
- `PLANOS-ENCERRADOS.md` — Planos encerrados: o que cada um entregou ou decidiu
- `README.md` — Decisões
- `UPSTREAM-NOS.md` — Capacidades candidatas ao NÓS
- `VISAO.md` — Visão do Modelar

## docs/modelar/decisoes/registros/

- `2026-08-19-pele-da-carroceria-por-subdivisao.md` — A pele exterior da carroceria nasce de subdivisão com vincos, e não de loft, envelope varrido, campo implícito nem kernel próprio
- `2026-08-20-potrace-e-inkscape-fora-do-caminho-critico.md` — Potrace e o traçador do Inkscape ficam fora do caminho crítico da prancha por licença e por semântica
- `2026-09-03-ciencia-de-materiais-no-repositorio-irmao.md` — A ciência de materiais mora no repositório irmão, sem import nos dois sentidos
- `2026-10-07-occt-so-na-exportacao-step.md` — O OCCT é kernel só da exportação STEP e não da autoria
- `2026-10-14-borda-subpixel-e-resolvedor-de-restricoes.md` — Potrace e VectorCraft não substituem a borda subpixel do contorno da imagem
- `2026-10-25-importadores-fora-com-o-desenho-guardado.md` — Os importadores de .csg, STEP e STL saíram, e o desenho deles fica guardado para quem os recriar
- `2026-10-27-grafo-de-capacidades-fora.md` — O grafo de capacidades saiu e só volta se o motor ganhar tipos intermediários de artefato
- `2026-10-30-sem-glossario-separado.md` — Não há glossário separado: o termo é definido no documento que o governa
- `2026-11-05-esboco-antigo-fora.md` — O esboço 2D antigo só se recria se voltar a haver objeto sem forma de referência
- `2026-11-08-material-gerado-de-numeros.md` — Textura, relevo e ambiente são gerados de números, sem imagem de fora
- `2026-11-13-hipoteses-de-forma-reprovadas-e-regras-de-processo.md` — As hipóteses de forma reprovadas em 38 falhas de autoria não voltam como base, e duas regras de processo valem antes de abrir experimento

## docs/modelar/gerado/

- `CATALOGO-CAPACIDADES.md` — Catálogo de capacidades procedural
- `INDEX.md` — Artefatos gerados do catálogo procedural
- `indice-do-cerebro.md` — Índice do Cérebro

## docs/modelar/guias/

- `BANCADA-E-APRESENTACAO.md` — Bancada e apresentação
- `LEITURA-POR-TAREFA.md` — Leitura por tarefa
- `MATERIAL.md` — Ficha da capacidade de material
- `README.md` — Guias
- `modelar-carroceria.md` — Modelar carroceria de chapa contínua
- `modelar-corpo-com-ossos.md` — Modelar corpo com ossos e movimento
- `modelar-pecas-low-poly.md` — Modelar peças low poly de paleta fixa
- `modelar-veiculo-em-chassi-e-lataria.md` — Modelar um veículo em chassi e lataria
- `modelar-veiculos.md` — Modelar veículos a partir de uma fonte de referência
- `qualidade-de-corpo-com-ossos.md` — O que se pergunta de um corpo com ossos antes de ele ser aceito

## docs/modelar/pesquisas/

- `ANALISES-DE-2026-10.md` — Análises de 2026-10
- `ATRITOS-AUTORIA.md` — Atritos de autoria — resumo atual
- `DOSSIE-EXPORTACAO-CAD-STEP.md` — Dossiê técnico — exportação CAD/STEP
- `DOSSIE-MODELADOR-INVERSO-PRIORS-FAMILIA.md` — Dossiê — modelador inverso com priors por família
- `FERRAMENTAS-POR-OBJETO.md` — Ferramentas por objeto
- `HOMOLOGACAO-FLUXO-IA.md` — Homologação do fluxo de IA
- `PESQUISA-ABERTA-2026-10.md` — Pesquisa aberta de 2026-10
- `README.md` — Pesquisas

## docs/modelar/planos/

- `2026-12-26-contrato-da-pessoa.md` — Contrato da pessoa e lote de prova
- `2026-12-26-corpo-por-nivel.md` — Corpo e rosto por nível: o ombro primeiro, depois o corpo sem roupa
- `2026-12-26-pacote-para-o-jogo.md` — Pacote pronto para o jogo
- `2026-12-27-lataria-curva-no-gerador-de-carro.md` — O gerador de carro faz lataria de chapa curva
- `2026-12-29-movimento-de-pessoa-viva.md` — Movimento de pessoa viva e limites da anatomia
- `2026-12-29-robo-humanoide.md` — Robô humanoide de 1,30 m, completo: forma, juntas, movimento, níveis e exportação
- `BACKLOG.md` — Backlog aberto
- `MODELO.md` — [ID] — resultado curto
- `README.md` — Planos do Modelar

## docs/modelar/planos/concluidos/

- `2026-08-02-assentamento-anular.md` — AUT-2026-11 — assentamento anular declarado
- `2026-08-02-camera-livre-reproduzivel.md` — AUT-2026-05 — câmera livre reproduzível
- `2026-08-02-canto-composto.md` — AUT-2026-04 — canto composto de aresta arredondada
- `2026-08-02-concordancia-por-ponto.md` — AUT-2026-02 — discretização por concordância
- `2026-08-02-contagem-por-desvio.md` — AUT-2026-01 — contagem circular por desvio
- `2026-08-02-contato-local-cilindrico.md` — AUT-2026-10 — contato local cilíndrico e alerta global
- `2026-08-02-estados-de-encaixe.md` — AUT-2026-09 — estados explicáveis de encaixe cilíndrico
- `2026-08-02-identidade-porta-estavel.md` — AUT-2026-14 — identidade estável de porta
- `2026-08-02-interfaces-de-encaixe.md` — AUT-2026-06 — interfaces mensuráveis de encaixe
- `2026-08-02-portas-espelho-arranja.md` — AUT-2026-15 — portas sob espelho e arranja
- `2026-08-02-pose-derivada-roda.md` — AUT-2026-07 — pose derivada de um encaixe cilíndrico
- `2026-08-02-pose-em-referencial.md` — AUT-2026-08 — pose de encaixe em referencial transformado
- `2026-08-02-recusa-estrutural-montagem.md` — AUT-2026-13 — recusa estrutural de montagem
- `2026-08-02-tolerancias-de-montagem.md` — AUT-2026-12 — tolerâncias de montagem explícitas
- `2026-08-02-triangulacao-de-furos.md` — AUT-2026-03 — triangulação robusta de vários furos
- `2026-08-03-consulta-subarvore-ia.md` — AUT-2026-18 — consulta de subárvore para IA
- `2026-08-03-hierarquia-semantica-minima.md` — AUT-2026-16 — hierarquia semântica mínima de partes
- `2026-08-03-inspecao-reproduzivel-de-par.md` — AUT-2026-19 — inspeção reproduzível de par
- `2026-08-03-selecao-subarvore-semantica.md` — AUT-2026-17 — seleção de subárvore semântica
- `ENCERRAMENTO-PLANO-MESTRE-2026-08-02.md` — Encerramento do plano mestre — 2 de agosto de 2026

## docs/modelar/planos/congelados/

- `2026-08-25-modelador-inverso-priors-familia-p0.md` — Modelador inverso com priors por família — execução do P0
- `2026-08-25-modelador-inverso-priors-familia.md` — Modelador inverso com priors por família
- `2026-09-10-carroceria-por-casca-deformavel.md` — Carroceria por casca deformável ajustada contra referência
- `2026-09-17-vocabulario-poligonal-da-bancada.md` — Vocabulário poligonal da bancada
- `2026-11-14-leitura-por-partes.md` — Leitura por partes: a prancha e o esboço conferidos contra a referência, parte por parte
- `2026-11-14-modelagem-de-carro.md` — Modelagem de carro de passeio: o que já serve, onde a carroceria travou antes e por onde começar
- `2026-11-14-modelagem-de-robo.md` — Modelagem de robô humanoide: o que já serve, o que falta na montagem e por onde começar
- `2026-11-22-superficie-de-producao-g2.md` — Superfície de produção (G2): a chapa de subdivisão sem a ondulação que o crítico acusa, sem sair da forma
- `README.md` — Planos congelados

## docs/modelar/planos/mcp/

- `INDEX.md` — Programa MCP — índice de planos

## docs/modelar/planos/mcp/concluidos/

- `01-fatia-1a-piloto-leitura.md` — MCP — encerramento da Fatia 1A somente leitura

## docs/modelar/planos/rascunhos/

- `2026-11-14-prancha-menos-manual.md` — Prancha menos manual: desvio medido, leitura combinada de um comando e o que ficou de fora declarado
- `2026-11-16-eletronica-no-modelar.md` — O lado Modelar da mecatrônica: plano-raiz que gera a família de componentes e a ponte
- `2026-11-22-curva-paralela-na-rede.md` — Curva paralela na rede de curvas: os anéis em volta de um vão sem desenhar ponto a ponto
- `2026-11-25-acabamento-hard-surface.md` — Acabamento de hard surface: chanfro e arredondamento em qualquer aresta, linhas de painel e recortes na casca
- `2026-12-14-entrega-por-guia.md` — Entrega por guia: variantes intercambiáveis e limites lidos do guia
- `2026-12-21-exportar-receita-para-o-nos.md` — Exportar a receita para o nos, com a lista de pendências para a IA
- `2026-12-26-gerador-de-roupa.md` — Gerador de roupa
- `2026-12-26-motor-de-pessoas.md` — Motor de pessoas: plano-raiz do corpo, esqueleto, roupa e pacote
- `2026-12-29-outros-corpos-com-ossos.md` — Outros corpos com ossos: da ossada ao dragão

## docs/modelar/usar/

- `AJUSTE-DA-BANCADA.md` — Ajuste da bancada
- `ATIVACAO-BANCADA-SESSAO-ATIVA.md` — Ativação de Peças e Montagens na Bancada 3D (Sessão Ativa)
- `AUDITORIA-DA-MONTAGEM.md` — O apoio no chão e a auditoria da montagem construída
- `AUTORIA-DE-PECA.md` — Autoria de peça — o contrato
- `AUTORIA-RECEITA-DECLARATIVA.md` — Autoria de receita declarativa
- `CACHE-POR-PASSO.md` — O cache por passo da receita
- `CONFERENCIAS-DE-CENA.md` — Conferir uma cena de peças postas
- `CONFERIR-CONTRA-REFERENCIA.md` — Conferir a peça contra uma foto de referência
- `CONTRATO-AUTORIA-PRANCHA.md` — Contrato de autoria de prancha v1
- `CRITICA-VISUAL-CONTRATO-E-CASOS.md` — Crítica visual — contrato do achado e casos aplicados
- `EXPORTACAO.md` — Exportação
- `FLUXO-DO-OBJETO.md` — Fluxo do objeto
- `GOTCHAS-AUTORIA-VISUAL.md` — Gotchas de autoria visual
- `GOTCHAS-POR-OPERACAO.md` — Gotchas por operação: os casos completos
- `INTENCAO-PECA-V1.md` — Intenção semântica opcional de peça — v1
- `LACO-VISUAL.md` — O laço visual — olhar, sobrepor, despachar
- `MEDIDAS-AVULSAS.md` — Medidas avulsas: quando usar cada uma
- `METODO-DIAGNOSTICO-E-SEU-LIMITE.md` — Método diagnóstico, e onde ele para
- `MONTAGENS-SEMANTICAS.md` — Montagens semânticas
- `PARAMETROS-VIVOS.md` — Parâmetro vivo e parâmetro decorativo
- `PARE-E-ANALISE.md` — Pare e analise
- `README.md` — Usar o Modelar
- `REFERENCIA-E-CRITICA-VISUAL.md` — Referência e crítica visual — protocolo de modelagem
- `RODADA-DE-ALINHAMENTO-EXEMPLO.md` — Rodada de alinhamento, preenchida: o quadro de bicicleta

## docs/nos-herdado/

- `README.md` — Herança do NÓS
- `TETO.md` — O TETO — medir o que a Oficina de fato cria
- `oficina-contrato.md` — Oficina — contrato procedural preservado
- `oficina-projeto.md` — Oficina — o registro de projeto
- `oficina-referencia.md` — Oficina — aviso de compatibilidade
- `playground.md` — O Playground — o épico da criação por IA

## modulos/contorno-da-imagem/src/

- `borda-subpixel.js` — borda-subpixel.js — a linha de cada parte passa pela borda da imagem dentro do pixel, e não pela borda da máscara.
- `colunas.js` — colunas.js — nomes em duas colunas fora do desenho, com chamada até a parte.
- `desenho.js` — desenho.js — o que o crítico e a pessoa olham.
- `forma-declarada.js` — forma-declarada.js — a forma que o desenhador de contorno declara para um trecho da borda de uma parte.
- `index.js` — index.js — a porta do módulo contorno-da-imagem: segmentação, desenho, medida e rodadas.
- `medida.js` — medida.js — o contorno de cada parte contra as bordas da própria imagem. Para cada parte, a fração do perímetro que fica a até `distancia` pixels de uma bord…
- `opencv.js` — opencv.js — carrega o OpenCV uma vez. Carregado por require, e só quando usado: importado como módulo ES, o pacote quebra dentro do vitest. E o módulo volta …
- `regioes.js` — regioes.js — as partes da imagem, separadas por watershed com sementes.
- `rodadas.js` — rodadas.js — a conversa entre quem produz e o crítico, com limite. Vale para o mapa de partes e para a prancha.

## modulos/contorno-da-imagem/tests/

- `ajudas-subpixel.js` — ajudas-subpixel.js — imagens sintéticas antisserrilhadas e medidas de geometria para os testes da borda abaixo do pixel e da forma declarada.
- `borda-subpixel.test.js` — borda-subpixel.test.js — a linha de cada borda passa pelo meio-tom da imagem, dentro do pixel. Casos sintéticos antisserrilhados, em que a posição real da bo…
- `contorno.test.js` — contorno.test.js — cada peça do módulo vista num caso construído de propósito: duas partes do mesmo cinza separadas pela semente, a pintura com a opacidade p…
- `forma-declarada.test.js` — forma-declarada.test.js — o desenhador declara que um trecho da borda é reta, curva ou detalhe; a ferramenta ajusta quando a imagem concorda e avisa, sem aju…

## modulos/esboco-nucleo/

- `README.md` — Esboço pelo núcleo

## modulos/esboco-nucleo/src/

- `contatos.js` — contatos.js — o relato de contatos de uma opção do esboço 2.0: quem encosta, quem atravessa e com quanto, e a folga entre as formas que ficam perto, com o qu…
- `erros.js` — erros.js — a recusa do esboço 2.0: o que o núcleo ou o atalho não fazem volta com o motivo e o lugar.
- `geometria.js` — geometria.js — as contas do atalho do esboço 2.0 sobre a malha que o núcleo gerou: a malha de uma parte, a caixa, as âncoras da caixa, o giro e o espelho de …
- `ler-esboco.js` — ler-esboco.js — abre no esboço 2.0 os `.esboco.json` de opções de forma que já existem, sem reescrevê-los.
- `milimetro.js` — milimetro.js — o esboço 2.0 é escrito em milímetro, como o esboço antigo, e o núcleo trabalha em metro: este arquivo converte.
- `opcao.js` — opcao.js — o esboço 2.0: cada opção de forma é uma pequena receita do núcleo, montada em memória, e este arquivo a monta.
- `variantes.js` — variantes.js — as variantes de uma receita: a mesma receita rodada com trocas de valores na TABELA, para a pessoa escolher entre opções de forma pelo que a p…

## modulos/esboco-nucleo/tests/

- `atalho.test.js` — atalho.test.js — o atalho de posição do esboço 2.0, em mm: centro, sobre, ponta, desloca e rotacao resolvidos pela caixa da malha que o núcleo gerou, as form…
- `conexo-em-metro.test.js` — conexo-em-metro.test.js — o conversor de mm para metro do esboço e os passos `parte` com `onde.conexo` que `paineisPorVaos` devolve: `de` e `ate` são medidas…
- `contatos-declarados.test.js` — contatos-declarados.test.js — a opção só de passos crus executada uma vez, com o mesmo neutro do caminho de antes, e o contato declarado na opção (`contatos`…
- `espelhados.test.js` — espelhados.test.js — o par de partes Dir e Esq que medem diferente aparece como assimetria no relato de contatos. O sedã de alta definição chegou ao modo est…
- `formas-ocas.test.js` — formas-ocas.test.js — o anel, o toro e a bacia saem fechados pelas operações que já existem, escritos como o agente os escreve no esboço 2.0, em mm. O backlo…
- `haste.test.js` — haste.test.js — a barra entre dois pontos do esboço 2.0 (`haste: { de, para, raio | secao }`): as pontas da malha caem nos dois pontos pedidos em qualquer di…
- `leitor.test.js` — leitor.test.js — o leitor dos esboços antigos: cada `.esboco.json` versionado abre no esboço 2.0 ou é recusado com o motivo, as treze opções de forma de peça…
- `montar-sem-relato.test.js` — montar-sem-relato.test.js — `montarOpcoes` com `relato: false` não calcula o relato de contatos e devolve o mesmo neutro, as mesmas partes e o resto do paine…
- `posicao.test.js` — posicao.test.js — a fatia 5 do esboço 2.0: a posição sem conta (âncora, encosta até a malha tocar, alinha, pivô do giro), a cópia pelo arranja e pelo espelha…
- `solido-inconclusivo.test.js` — solido-inconclusivo.test.js — o relato de contatos diz por que a parte ficou inconclusiva. A face de cantos alinhados que o corte deixa fazia o relato escrev…
- `variantes.test.js` — variantes.test.js — o gate 2 do plano esboço pelo núcleo: a cópia de prova da mesa com três variantes declaradas dá, na variante com o valor aceito, a mesma …

## modulos/exportador-cad/src/

- `contrato.js` — contrato.js — contrato e validação de opções do exportador CAD.
- `index.js` — index.js — porta pública do módulo exportador CAD.
- `separar-corpos.js` — separar-corpos.js — separação determinística de componentes conexos por parte.
- `triangular-faces.js` — triangular-faces.js — decomposição determinística de faces poligonais em triângulos. O leque a partir do primeiro canto é a triangulação de sempre; ele só mu…
- `validar-malha.js` — validar-malha.js — validação pura de integridade e topologia da malha neutra.

## modulos/exportador-cad/src/backends/

- `step-facetado.js` — step-facetado.js — backend de exportação STEP facetado via OCCT WASM.

## modulos/exportador-cad/tests/

- `canto-colinear.test.js` — canto-colinear.test.js — perfil de extrusão com um vértice no meio de uma aresta (caso 2 do plano dos veículos), no STEP.
- `exportador-cad.test.js` — exportador-cad.test.js — suíte de testes do exportador CAD cobrindo R01, R02 e R04.

## modulos/exportador-gltf/

- `README.md` — Exportador glTF 2.0 binário

## modulos/exportador-gltf/src/

- `addon-do-blender.js` — addon-do-blender.js — o addon do Blender do cabo vivo (`blender/addon_cabo_vivo/`) empacotado como `.zip` instalável: a extensão do Blender 4.2 ou mais nova …
- `arvore.js` — arvore.js — a hierarquia de uma montagem com articulação, em dados puros: cada junta vira um nó vazio posto no pivô dela, com o eixo dela como o eixo +Y loca…
- `conferencia.js` — conferencia.js — as conferências e as transformações opcionais da exportação glTF para um destino com regras próprias (paleta fixa, orçamento, frente, origem…
- `gerar-gltf.js` — gerar-gltf.js — monta o JSON e o BIN do glTF 2.0 a partir da malha neutra e do catálogo de materiais da receita. Sem Three.js, sem disco, sem relógio nem aca…
- `glb.js` — glb.js — o contêiner glTF binário (.glb): cabeçalho de 12 bytes, o pedaço JSON (preenchido com espaços até múltiplo de 4) e o pedaço BIN (preenchido com zero…
- `index.js` — index.js — porta pública do exportador glTF 2.0 binário (.glb) da malha neutra.
- `montagem.js` — montagem.js — junta as instâncias posicionadas de uma montagem num glTF só: um nó por instância, com o nome dela, a malha da peça no referencial da própria p…
- `pele.js` — pele.js — o que o .glb ganha com `esqueleto` e `clipes`: os ossos em árvore de nós, a pele (matrizes inversas de ligação), JOINTS_0 e WEIGHTS_0 por vértice, …
- `script-do-blender.js` — script-do-blender.js — o script do Blender que monta o cabo vivo (`blender/cabo-vivo.py`), lido do disco para quem o grava ao lado do .glb.

## modulos/exportador-gltf/tests/

- `articulacao.test.js` — articulacao.test.js — o glTF da montagem com junta e cabo (gate 6 do plano dos cabos), na fixture dos dois atuadores com o cabo de 150 mm entre as portas `ca…
- `caixas.js` — caixas.js — a conferência do glTF de montagem: a caixa de cada nó lida do ARQUIVO (bytes, com a matriz do nó aplicada) e a da mesma instância posicionada pel…
- `corpo-sintetico.js` — corpo-sintetico.js — o corpo de prova da pele e dos clipes: um humanoide de 22 ossos (a `raiz` sem malha e 21 com um tubo cada), em repouso com os braços a 4…
- `exportador-gltf.test.js` — exportador-gltf.test.js — estrutura do glTF, extensões, TEXCOORD só com relevo, determinismo, unidade e o validador oficial.
- `montagem.test.js` — montagem.test.js — o glTF de uma montagem pequena, de fixture: três instâncias (a peça de prova duas vezes, uma delas girada 90° em y e deslocada, e a peça d…
- `pele.test.js` — pele.test.js — ossos, pele e clipes no .glb. A conferência lê o ARQUIVO (nós, JOINTS_0, WEIGHTS_0, matrizes inversas e animações, com interpolação própria da…

## modulos/exportador-obj/

- `README.md` — Exportador Wavefront OBJ

## modulos/exportador-obj/src/

- `contrato.js` — contrato.js — tipos, erros e validação de opções do exportador Wavefront OBJ.
- `gerar-mtl.js` — gerar-mtl.js — serializador do arquivo .mtl que liga cada material à sua imagem. Só escreve a referência: não gera nem grava a imagem.
- `gerar-obj.js` — gerar-obj.js — serializador Wavefront OBJ (.obj) puro e determinístico com suporte a multipartes e coordenadas de textura.
- `index.js` — index.js — porta pública do módulo exportador Wavefront OBJ.
- `validar-malha.js` — validar-malha.js — validação e normalização de malha neutra para exportação OBJ.

## modulos/exportador-obj/tests/

- `canto-colinear.test.js` — canto-colinear.test.js — perfil de extrusão com um vértice no meio de uma aresta (caso 2 do plano dos veículos). O polígono é válido; o leque do canto 0 o tr…
- `exportador-obj.test.js` — exportador-obj.test.js — suíte de testes do exportador Wavefront OBJ.
- `textura.test.js` — textura.test.js — material por parte, arquivo .mtl, usemtl, coordenadas vt em mapeamento planar e recusas.
- `tolerancia.test.js` — tolerancia.test.js — tolerância de triângulo degenerado e regressão de saída sem texturas.

## modulos/exportador-receita/

- `README.md` — Exportador de receita

## modulos/exportador-receita/src/

- `classificar.js` — classificar.js — a classificação de uma receita executada contra o vocabulário do contrato versão 0 do consumidor.
- `index.js` — index.js — a porta pública do exportador de receita (fatia 1, modo de leitura): a tabela e a classificação.
- `tabela.js` — tabela.js — a tabela de classificação do exportador de receita: por operação do núcleo, se ela cabe direto no vocabulário do contrato versão 0 do consumidor …

## modulos/ficha-do-objeto/

- `README.md` — Ficha do objeto

## modulos/ficha-do-objeto/src/

- `ficha.js` — ficha.js — monta a ficha do objeto (contrato da ponte com a mecatrônica, esquema 1.1) a partir do que o Modelar sabe: as instâncias da montagem resolvida, co…
- `index.js` — index.js — a porta pública do módulo da ficha do objeto: a ponte do Modelar com o nos-mecatronica.
- `massa.js` — massa.js — a massa, o centro de massa e o tensor de inércia de um sólido de densidade uniforme, pela malha triangulada dele.
- `pedido.js` — pedido.js — lê um pedido da mecatrônica contra a ficha a que ele responde e escreve a resposta de cada item, medindo a forma do Modelar. O pedido nunca muda …
- `validar.js` — validar.js — confere uma ficha ou um pedido da ponte com a mecatrônica: o esquema da versão que o arquivo declara, pela cópia conferida em `../esquemas/` (de…

## modulos/ficha-do-objeto/tests/

- `ficha.test.js` — ficha.test.js — a ficha montada de um objeto de prova de duas peças e uma junta: sai em milímetro, passa na cópia do esquema, igual em duas montagens, com o …
- `massa.test.js` — massa.test.js — as propriedades de massa pela malha batem com as fórmulas fechadas do cubo deslocado e do cilindro facetado, e a malha virada para dentro dá …
- `pedido.test.js` — pedido.test.js — a resposta de cada item do pedido em formas de prova: uma caixa oca para o espaço, uma chapa com furo quadrado para a saída de ar, a posição…
- `validar.test.js` — validar.test.js — a cópia dos esquemas da ponte confere com o SHA-256 da última versão do `versoes.json` copiado junto (decisão 0004 do nos-mecatronica), e o…

## modulos/manual/

- `README.md` — Manual

## modulos/manual/src/

- `capturador.mjs` — capturador.mjs — a captura de vistas de várias montagens com UM servidor e UM navegador. `capturarMontagem` abre e fecha o servidor e o Chromium a cada chama…
- `cotas.js` — cotas.js — valida as cotas que uma receita declara no export opcional `COTAS`. O programa não escolhe cotas: só confere e normaliza as declaradas.
- `desenho-svg.js` — desenho-svg.js — a página do desenho técnico: três vistas em terceiro diedro (cima sobre a frente, lado direito à direita da frente), linha visível cheia, es…
- `desenho.mjs` — desenho.mjs — `npm run manual -- --desenho <peça>`: o desenho técnico de uma peça, três vistas com linha visível e escondida e as cotas que a receita declara…
- `lista-de-pecas.js` — lista-de-pecas.js — a lista de peças de uma montagem resolvida. Função pura: não lê arquivo, não abre navegador e não conhece peça nenhuma pelo nome; roda so…
- `manual.mjs` — manual.mjs — `npm run manual -- <montagem.json>`: a lista de peças e o passo a passo de uma montagem persistida.
- `pagina.js` — pagina.js — a página única do manual: HTML com o CSS embutido, sem script e sem recurso de rede. As imagens entram embutidas (data URI de PNG) quando o passo…
- `passos.js` — passos.js — o que entra em cada etapa de uma montagem resolvida, e a montagem pintada de cada passo. Núcleo do passo a passo, sem navegador: recebe a montage…
- `projecao.js` — projecao.js — projeção ortográfica de uma malha neutra em vistas, com linha visível e escondida. Função pura, sem navegador.

## modulos/manual/tests/

- `desenho.test.js` — desenho.test.js — o desenho técnico: projeção com linha visível e escondida num bloco com furo passante medido, recusa de cota mal declarada, cotas de duas p…
- `lista-de-pecas.test.js` — lista-de-pecas.test.js — a lista de peças sobre uma montagem sintética: agrupamento, caixa em milímetro, determinismo e ausência de nome de peça no módulo.
- `manual-real.test.mjs` — manual-real.test.mjs — o manual sobre uma montagem do acervo: a lista confere com a contagem independente das instâncias, a saída é igual byte a byte e a opç…
- `passos.test.js` — passos.test.js — o agrupamento de etapas seguidas, o texto por passo e os nomes de exibição, sobre montagens mínimas.

## modulos/movimento/

- `FORMATO.md` — Formato de esqueleto, movimento e clipe
- `README.md` — Movimento

## modulos/movimento/src/

- `ajuste.js` — ajuste.js — a mudança pequena ao lado de um movimento, sem reescrevê-lo: trocar giros em poses-chave, antes de resolver; afastar um braço e encurtar o fim, s…
- `anatomia.js` — anatomia.js — os ângulos anatômicos de um movimento contra os tetos de uma tabela, `modelar.anatomia@1`.
- `cinematica.js` — cinematica.js — onde cada osso está (cinemática direta) e que giros levam a ponta ao alvo (cinemática inversa).
- `hash.js` — hash.js — o sha256 do clipe em JSON com as chaves em ordem, que a aprovação guarda. Fica à parte porque usa `node:crypto`.
- `index.js` — index.js — a porta pública do módulo de movimento: validar, resolver e medir.
- `marcha.js` — marcha.js — o corpo em qualquer fase de um ciclo de apoios, com qualquer número de pés.
- `medidas.js` — medidas.js — os defeitos de um clipe em número, com o osso e o pior instante.
- `poses.js` — poses.js — o corpo em qualquer instante de uma lista de poses-chave.
- `quadro.js` — quadro.js — um instante do corpo: os giros declarados primeiro, e depois cada cadeia com alvo resolvida sobre eles.
- `resolver.js` — resolver.js — do movimento descrito ao clipe gravado (`modelar.clipe@1`), sempre com os mesmos bytes para a mesma entrada.
- `validar.js` — validar.js — a recusa do esqueleto, do movimento e do clipe (../FORMATO.md), com o caminho do campo e o nome que não existe.
- `vetor.js` — vetor.js — vetor de três, quaternion `[x, y, z, w]` e curvas, sem estado e sem dependência. Ângulo entra em radiano.

## modulos/movimento/tests/

- `anatomia.test.js` — anatomia.test.js — a conferência de anatomia num corpo que não é de gente: a conta vem da tabela, e não do nome do osso. --- defeito: tabela com osso, teto o…
- `cinematica.test.js` — cinematica.test.js — a ponta chega ao alvo, a dobra vai para o lado pedido e os ângulos voltam iguais. --- defeito: ponta da cadeia que não chega ao alvo, jo…
- `corpo-de-prova.js` — Duas pernas e uma bacia, sem nenhum corpo do produto: o bastante para a marcha, as poses e as medidas.
- `medidas.test.js` — medidas.test.js — cada medida num clipe certo e num com o defeito plantado. --- defeito: medida que não vê o pé que escorrega, entra no chão ou flutua, o cic…
- `resolver.test.js` — resolver.test.js — determinismo, ciclo fechado, velocidade do pé, herança de poses e contato preso. --- defeito: clipe que muda entre duas execuções, ciclo q…
- `validar.test.js` — validar.test.js — o que é recusado sai com o nome do campo ou da referência. --- defeito: campo desconhecido ou referência inexistente aceitos, ou recusados …

## modulos/pacote-gltf/

- `README.md` — Pacote para o jogo

## modulos/pacote-gltf/prova-unity/

- `medir.mjs` — medir.mjs — o custo de 40 cópias num executável e a procura do instalador num projeto com muitos prefabs, num comando: node modulos/pacote-gltf/prova-unity/m…
- `rodar.mjs` — rodar.mjs — a prova do script da Unity, que o CI não roda por não ter Unity. Obrigatória ao mexer em ../unity/: node modulos/pacote-gltf/prova-unity/rodar.mj…
- `unity.mjs` — unity.mjs — o que os roteiros daqui têm em comum: achar o editor, montar um projeto descartável que usa ../unity/ e rodar um método nele.

## modulos/pacote-gltf/src/

- `base.js` — base.js — o que o módulo inteiro usa: a recusa com código, o JSON em ordem, o sha256 e a ordem de texto igual em qualquer sistema.
- `clipes.js` — clipes.js — a parte comum de um objeto que se move: o esqueleto (os nós que a pele ou um clipe usa, com os pais) e o arquivo só de clipes. A classe do esquel…
- `compactar.js` — compactar.js — tipos menores para os atributos que o glTF lê igual: normal em 16 bits com sinal (KHR_mesh_quantization), coordenada de imagem e peso em 16 bi…
- `comparar.js` — comparar.js — o que mudou de uma versão do pacote para outra, e de que tamanho é a mudança para quem já a usa no jogo: correção (só valores), menor (acrescen…
- `conferir.js` — conferir.js — o pacote gravado contra ele mesmo. Tudo o que o manifesto diz e se pode tirar dos arquivos é refeito e precisa ser igual; o que só se declara é…
- `descrever.js` — descrever.js — o que um .glb de nível quer dizer para o motor, independente da ordem de vértices, triângulos e materiais: a árvore de nós com a pele, os triâ…
- `documento.js` — documento.js — lê um .glb em dados tipados e escreve outro, sem compressão nem conta que mude com a máquina. Serve a qualquer objeto: só conhece o glTF. O qu…
- `fundir.js` — fundir.js — o arquivo de um nível: sem clipes, com o nome de cena fixo e com os materiais lisos de mesma superfície num só, a cor passando para o vértice. Ma…
- `ida-e-volta.js` — ida-e-volta.js — lê o arquivo que saiu e o que entrou e compara o que o motor veria: nós, pele, triângulos com material, imagem e peso, cor e clipes. A ordem…
- `index.js` — index.js — porta pública do pacote para o jogo.
- `manifesto.js` — manifesto.js — o `modelar.pacote@1`: a forma do pacote.json, e a recusa de tudo o que ela não declara. Campo novo opcional sobe a versão menor do formato (`@…
- `medidas.js` — medidas.js — o espaço que o objeto ocupa em cada clipe: a malha de um nível posta nas poses dos clipes, com a conta do glTF (pele e nó). Os eixos são os do a…
- `montar.js` — montar.js — dos .glb exportados e do movimentos.json à pasta do pacote, em memória: `<id>/` com o arquivo de cada nível, o manifesto e o relatório, e `comum/…
- `perfis.js` — perfis.js — o que cada plataforma aceita de um objeto, como dado, e a medida de um nível contra isso. Os números são o ponto de partida dos planos (o nível d…
- `png.js` — png.js — regrava o PNG de um pacote escolhendo o filtro das linhas pelo menor resultado, sem mudar ponto nenhum. Testa cada filtro na imagem inteira e o esco…

## modulos/pacote-gltf/tests/

- `campos.test.js` — campos.test.js — um de cada vez, cada campo do manifesto e cada propriedade dos .glb é alterado, e a conferência precisa recusar. Nos .glb o sha256 do manife…
- `casos.js` — casos.js — o material dos testes do pacote: uma caixa sem ossos, o objeto sintético com pele e clipes do exportador e os modos de estragar um pacote já montado.
- `defeitos.test.js` — defeitos.test.js — o pacote defeituoso é recusado e a versão que quebraria o jogo é acusada. Cada defeito refaz o sha256 quando o que está em teste é o conte…
- `medidas.test.js` — medidas.test.js — o espaço que cada clipe ocupa, gravado no manifesto: os números contra uma forma de medida conhecida, o pacote que não os traz e o aviso do…
- `pacote.test.js` — pacote.test.js — o que entra num pacote sai igual: clipes numa pasta comum, um material por superfície lisa, a mesma entrada com os mesmos bytes, e o módulo …
- `unity.test.js` — unity.test.js — o que se confere do instalador da Unity sem a Unity: a forma do pacote UPM e os nomes que o C# lê do manifesto. --- defeito: o instalador lê …

## modulos/pesquisa/

- `README.md` — Pesquisa

## modulos/pesquisa/bibliotecas/

- `BIBLIOTECAS.md` — Bibliotecas avaliadas e ainda fora

## modulos/pesquisa/novidades-2026-11/

- `agentes-de-ia-para-cad.md` — Agentes que geram CAD ou 3D por código: pesquisa 2024 a 2026
- `alisamento-de-superficie.md` — Alisamento de curvas e gaiolas, continuidade G1/G2 e emendas: estado da arte para o Modelar
- `captura-sem-placa-de-video.md` — Captura da bancada mais rápida: opções e medição (2026-11-16)
- `manifold-3-5-5.md` — Manifold (manifold-3d): versões depois da 3.5.4, até 2026-11-16

## modulos/textura/

- `README.md` — Textura

## modulos/textura/scripts/

- `folha-madeira.mjs` — Gera a folha de amostras da madeira: node modulos/textura/scripts/folha-madeira.mjs <pasta-de-saida> [--blender <pasta com blender-A.png ... blender-E.png>] …
- `folha-metal-tecido.mjs` — Gera as folhas de amostras do metal e do tecido: node modulos/textura/scripts/folha-metal-tecido.mjs <pasta-de-saida> [--blender <pasta com blender-<tipo>-<i…

## modulos/textura/src/

- `cor.js` — Conversão entre sRGB 0-255 e luz linear 0-1.
- `desgaste.js` — Camada de uso por cima da cor base (porte de `_aplicar_desgaste` do Blender, em linear): tinta amarelada, encardido, escorridos, ferrugem e tinta lascada.
- `erro.js` — Erro de entrada ou de tipo de material que o gerador ainda não cobre.
- `estrago.js` — Estrago por cima do material (porte de `_aplicar_estrago` do Blender, sem `podre`, que é da madeira): manchas irregulares com auréola amarelada de umidade e …
- `imagem-de-cor.js` — imagem-de-cor.js — as imagens de cor que um material cita por gerador: `imagem: { gerador: 'xadrez', lado: 512, quadrado: 32 }`. A imagem nunca vem de arquiv…
- `index.js` — Gerador determinístico da imagem de cor de um material, em JavaScript puro (sem Blender, sem Three.js e sem o núcleo do Modelar). A entrada é o material no f…
- `liso.js` — Cor chapada de tinta ou plástico com variação suave e ruído fraco (porte de `_liso` do Blender).
- `madeira.js` — Madeira (porte de `_madeira` do Blender para um tile contínuo).
- `mapas.js` — Mapas de relevo (normal e altura) e de aspereza que acompanham a imagem de cor. Mesma regra do módulo: a mesma entrada e a mesma semente dão os mesmos bytes,…
- `metal.js` — Metal (porte de `_metal` do Blender para um tile contínuo).
- `pintura.js` — pintura.js — as peças gerais de quem pinta uma imagem por código: preencher os triângulos da imagem, sangrar a borda, ruído e mancha no espaço, e mistura de …
- `png.js` — png.js — escreve PNG só com conta inteira, sem o zlib do Node: cada versão do zlib comprime de um jeito, e o mesmo desenho sairia com outro sha256 no servido…
- `ruido.js` — Ruído determinístico e contínuo nas bordas do tile (gradiente de Perlin com rede periódica). Sem Math.random: todo número vem de um hash inteiro da semente e…
- `tecido.js` — Tecido (porte de `_tecido` do Blender para um tile contínuo): trama simples de dois fios que se cruzam alternados (xadrez de fios por cima e por baixo), cada…

## modulos/textura/tests/

- `imagem-de-cor.test.js` — A imagem de cor por gerador: o xadrez numerado, o PNG escrito sem zlib e a declaração no material, certos e com defeito plantado. --- defeito: imagem com out…
- `mapas.test.js` — Testes dos mapas de relevo e de aspereza: determinismo, tile sem emenda, escala em metros, normal unitária, banda centrada e simétrica, letras numa linha e r…
- `metal-tecido.test.js` — Testes de metal e tecido: determinismo, tile contínuo, efeito de cada campo, e regressão de madeira e liso.
- `pintura.test.js` — As ferramentas gerais de pintar uma imagem: preencher triângulos, sangrar a borda, mancha e mistura, certas e com defeito plantado. --- defeito: pixel fora d…
- `textura.test.js` — Testes do gerador de textura: determinismo, tile contínuo, veio, tábuas, liso e recusas.

## procedural/

- `README.md` — procedural — núcleo, receitas, famílias e extensões

## procedural/criterios/

- `index.js` — Critérios por família de objeto: cada `<id>.json` desta pasta (formato `mecanifica.criterios-do-objeto@1`) traz as perguntas de forma que o brief do crítico …

## procedural/extensoes/articulacao/

- `declaracao.js` — declaracao.js — leitura da articulação declarada entre duas peças.
- `fixture.js` — fixture.js — articulação sintética da extensão: a folha de uma porta que gira noventa graus no eixo da porta publicada pelo batente. As peças e as portas vêm…
- `implementacao.js` — implementacao.js — a articulação não emite vértice nem face. Recebe somente a resolução numérica do contexto e lê a declaração; declaração inválida descarta …
- `manifesto.js` — manifesto.js — contrato versionado da extensão de articulação.

## procedural/extensoes/casca/

- `fixture.js` — fixture.js — receita sintética da extensão: caixa oca aberta em cima.
- `implementacao.js` — implementacao.js — lê o sólido pela seleção, calcula a parede e emite só o que se soma a ele.
- `manifesto.js` — manifesto.js — contrato versionado da extensão `casca`: sólido oco de parede com espessura constante.

## procedural/extensoes/chapa-dobrada/

- `caixa.js` — caixa.js — a caixa de chapa de cantos abertos, como sai da dobradeira: a base plana com uma aba dobrada em cada uma das quatro bordas, o alívio de canto e o …
- `caixa.test.mjs` — caixa.test.mjs — a caixa de chapa: sai num pedaço só, com as abas para cima ou para baixo; a área do planificado é a da base mais a de cada aba aberta, confe…
- `chapa.js` — chapa.js — a conta da chapa dobrada: contorno da seção com as dobras no raio pedido e as medidas de chapa.
- `fixture.js` — fixture.js — receita sintética da extensão, sem publicação de peça: um L de chapa de 2 mm, raio interno 2 mm, 30 mm de largura.
- `implementacao.js` — implementacao.js — extrusa o contorno da chapa dobrada numa largura e, com `origemId`, publica a origem estrutural dela; recebe somente emissor transacional …
- `index.js` — index.js — o pacote registrável da extensão chapa dobrada: manifesto, implementação e a conta das medidas.
- `manifesto.js` — manifesto.js — contrato versionado da extensão chapa dobrada: espessura, raio interno e abas, com as medidas de chapa.

## procedural/extensoes/estrutura-de-barras/

- `estrutura.js` — estrutura.js — valida e constrói a estrutura de barras: barras entre nós nomeados, cortadas ou encaixadas em cada nó, unidas num sólido só.
- `fixture.js` — fixture.js — receita sintética da extensão: um quadro plano de tubos quadrados, sem publicação de peça.
- `implementacao.js` — implementacao.js — emite a malha unida da estrutura de barras pelo contexto limitado da extensão nativa.
- `manifesto.js` — manifesto.js — contrato versionado da extensão nativa estruturaDeBarras: nós nomeados, barras com perfil, juntas cortadas e unidas.
- `perfis.js` — perfis.js — seções transversais da estrutura de barras: tubo redondo, quadrado, retangular e cantoneira, em geometria pura.

## procedural/extensoes/prisma-triangular/

- `fixture.js` — fixture.js — receita sintética da extensão, sem publicação de peça.
- `implementacao.js` — implementacao.js — recebe somente emissor transacional e resolução numérica.
- `manifesto.js` — manifesto.js — contrato versionado da extensão neutra de prova.

## procedural/familias/

- `familias.test.js` — familias.test.js — o registro explícito de famílias e a porta `chamar` ponta a ponta: uma receita com `get CHAMADAS_COMPOSICOES` chama a família de prova, ex…
- `index.js` — index.js — o registro explícito das famílias e a porta de entrada `chamar`.

## procedural/familias/aparelho-de-caixa/

- `aparelho-de-caixa.test.mjs` — aparelho-de-caixa.test.mjs — a família de aparelho de caixa: as combinações que ela declara, a caixa envolvente do perfil do forninho medida na malha, a fren…
- `composicoes.js` — composicoes.js — as composições procedurais da família `aparelho-de-caixa`, geradas por laço porque a quantidade de botões, a presença do painel, do visor e …
- `derivar.js` — derivar.js — dos parâmetros do aparelho de caixa (milímetro) à chamada de composição (metro).
- `geometria.js` — geometria.js — as medidas do aparelho de caixa a partir dos parâmetros da família, em milímetro.
- `index.js` — index.js — a família `aparelho-de-caixa` carregada: o contrato `familia.json`, as composições e o `derivar`.

## procedural/familias/armario/

- `armario.js` — armario.js — dos parâmetros da família às partes do móvel, em milímetro: x na largura, com o meio em zero, y para cima, com o chão (ou a parte de baixo do mó…
- `armario.test.mjs` — A família `armario`: as peças do jogo refeitas por perfil, com medida, triângulos, malha, apoio, pedido errado recusado, extremos e o .glb. --- defeito: peça…
- `composicoes.js` — composicoes.js — as composições da família `armario`. A repartição da frente dá nomes e quantidades demais para uma composição por conjunto de partes, e por …
- `derivar.js` — derivar.js — a chamada da composição do armário: os parâmetros vão em milímetro, como vieram, e a operação da família os converte. Cada parte leva o nome e o…
- `extensao.js` — extensao.js — a operação `armario`, que a família traz: emite o móvel com cada parte numa malha fechada, em metro. A quantidade de partes muda com os parâmet…
- `index.js` — index.js — a família `armario`: móvel leve de guardar, com a frente repartida em até três faixas e cada porta e gaveta como parte nomeada.

## procedural/familias/atuador-de-junta/

- `atuador-de-junta.test.mjs` — atuador-de-junta.test.mjs — a família `atuador-de-junta`: cada tamanho da tabela sai com a carcaça e a flange de saída, cada uma num pedaço só; a saída só en…
- `composicoes.js` — composicoes.js — as composições da família `atuador-de-junta`, três por forma: o atuador inteiro (o id da forma, que a família chama) e cada peça sozinha (`<…
- `derivar.js` — derivar.js — dos parâmetros do atuador (milímetro) à chamada de composição (metro).
- `geometria.js` — geometria.js — o atuador de junta cilíndrico, em milímetro, com o eixo da junta em y.
- `index.js` — index.js — a família `atuador-de-junta`: o atuador cilíndrico de junta de robô (carcaça com motor e redutor como volume, flange de fixação atrás, flange de s…
- `montagem.js` — montagem.js — a montagem v5 que a família gera: a carcaça e a saída do atuador, peças soltas no mesmo referencial, ligadas por uma articulação de revolução e…
- `servo.js` — servo.js — o atuador de caixa (forma 2, o servo de robô pequeno), em milímetro, com o eixo da saída em y.
- `tabela.js` — tabela.js — os atuadores de junta cilíndricos, por diâmetro da carcaça, em milímetro. Não há norma pública de atuador de robô; os tamanhos são regra da famíl…

## procedural/familias/balcao/

- `balcao.js` — balcao.js — dos parâmetros da família às partes do balcão, em milímetro: x na largura, com o meio em zero, y para cima, com o chão em zero, e z do lado de qu…
- `balcao.test.mjs` — A família `balcao`: as peças do jogo refeitas por perfil, com medida, triângulos, malha, apoio, encaixe dos módulos e o .glb. --- defeito: peça fora da medid…
- `composicoes.js` — composicoes.js — as composições da família `balcao`, uma por conjunto de partes, porque a composição v1 só substitui valores. Cada uma chama a operação da fa…
- `derivar.js` — derivar.js — a chamada da composição do balcão: os parâmetros vão em milímetro, como vieram, e a operação da família os converte. Cada parte leva o raio que …
- `extensao.js` — extensao.js — a operação `balcao`, que a família traz: emite o balcão com cada parte numa caixa fechada, em metro. A quantidade de partes muda com os parâmet…
- `index.js` — index.js — a família `balcao`: balcão em módulo e balcão de recepção de baixa contagem, com cada parte nomeada para a receita dar o material.

## procedural/familias/cabo/

- `acessorios.js` — acessorios.js — a geometria dos acessórios do cabo, em milímetro: o terminal das pontas (capa cilíndrica ou olhal) e a braçadeira de uma passagem.
- `cabo.test.mjs` — cabo.test.mjs — a família `cabo`: cada caso de prova sai como um sólido fechado num pedaço só, com o comprimento pedido a menos de 0,5%, o raio de curva nunc…
- `caminho.js` — caminho.js — do cabo como haste de nós à linha de estações do tubo, em milímetro.
- `composicoes.js` — composicoes.js — as composições da família `cabo`: o tubo de seção circular ao longo do caminho, pelo `friso` de polilinha com uma normal por estação (o quad…
- `curva.js` — curva.js — a curva do cabo: a elástica discreta entre duas pontas, em milímetro.
- `definicao.js` — definicao.js — a família `cabo` carregada e as medidas do cabo que uma chamada pede; o `index.js` a reexporta junto com o pedido (`pedido.js`).
- `derivar.js` — derivar.js — dos parâmetros do cabo (milímetro) à chamada de composição (metro). O plano (`plano.js`) escolhe a composição pelo número de estações; as pontas…
- `exportacao.js` — exportacao.js — os dados do cabo que a exportação glTF grava em `extras` do nó do cabo, para Blender e Unreal.
- `index.js` — index.js — a família `cabo`: o cabo flexível entre dois pontos, de seção circular, com o comprimento pedido, a curva de menor energia de dobra (`curva.js`), …
- `montagem.js` — montagem.js — o cabo na montagem com articulação: as pontas presas a portas de peças, o cabo refeito em cada pose do curso de uma junta e a conferência do cu…
- `montagem.test.mjs` — montagem.test.mjs — o pedido por portas do cabo na montagem: as recusas dizem o recebido e o aceito, e a ponta sai do centro e do eixo da porta.
- `pedido.js` — pedido.js — o jeito de pedir um cabo sem conta: `cabo({ de, para, comprimento | folga, diametro, ... })`.
- `pedido.test.mjs` — pedido.test.mjs — o jeito de pedir o cabo (`cabo({ de, para, ... })`), as passagens com braçadeira, os terminais e o feixe: a conversão do pedido nos parâmet…
- `plano.js` — plano.js — dos parâmetros do cabo (milímetro, graus) ao plano do tubo: as estações, as normais, as faces e as medidas.
- `proximidade.js` — proximidade.js — o cabo contra os sólidos da montagem, em medida: onde a ponta pousa na face de uma peça, a folga do cabo a cada sólido e o ponto do cabo mai…
- `proximidade.test.mjs` — proximidade.test.mjs — as contas de proximidade do cabo contra um sólido conhecido: um cubo de 20 mm de aresta, de 0 a 20 mm em cada eixo.

## procedural/familias/cadeira/

- `almofada.js` — almofada.js — a almofada solta do assento da cadeira: o gomo da família `estofado`, com os números da almofada do jogo, a partir das medidas em metro que a c…
- `cadeira-do-jogo.test.mjs` — A família `cadeira` 1.3.0: as cadeiras do jogo refeitas por perfil, as variantes, a almofada solta, e os perfis antigos sem mudança. --- defeito: perfil anti…
- `cadeira.test.mjs` — cadeira.test.mjs — a família de cadeira: as combinações, as faixas e restrições, a solidez da malha, o determinismo do hash, as partes nomeadas, as regras co…
- `composicoes.js` — composicoes.js — as composições procedurais da família `cadeira`, geradas por laço porque a quantidade de tábuas do assento e de ripas, e a presença de poste…
- `derivar.js` — derivar.js — dos parâmetros da cadeira (milímetro) à chamada de composição (metro).
- `extensao.js` — extensao.js — a operação `almofadaDeAssento`, que a família `cadeira` traz: emite a almofada solta do assento, uma malha fechada, em metro. A malha sai pront…
- `geometria.js` — geometria.js — as caixas da cadeira a partir dos parâmetros da família, em milímetro.
- `index.js` — index.js — a família `cadeira` carregada: o contrato `familia.json`, as composições e o `derivar`.

## procedural/familias/cadeira-giratoria/

- `cadeira-giratoria.js` — cadeira-giratoria.js — dos parâmetros da família às partes da cadeira de coluna, em milímetro: a coluna no eixo y, com x = 0 e z = 0, y para cima, com o chão…
- `cadeira-giratoria.test.mjs` — A família `cadeira-giratoria`: as cadeiras de coluna do jogo refeitas por perfil, com medida, triângulos, malha, apoio e ligação. --- defeito: peça fora da m…
- `composicoes.js` — composicoes.js — as composições da família `cadeira-giratoria`, uma por conjunto de partes, porque a composição v1 só substitui valores. Cada uma chama a ope…
- `derivar.js` — derivar.js — a chamada da composição da cadeira giratória: os parâmetros vão em milímetro, como vieram, e a operação da família os converte. Cada parte leva …
- `extensao.js` — extensao.js — a operação `cadeiraGiratoria`, que a família traz: emite a cadeira inteira, com cada parte numa malha fechada, em metro. A malha sai pronta por…
- `formas.js` — formas.js — os três corpos da cadeira giratória que o `estofado` não tem, em milímetro, com faces em triângulos viradas para fora: o estofado de anéis de con…
- `index.js` — index.js — a família `cadeira-giratoria`: cadeira de escritório, de diretor e banqueta de balcão, de coluna única e de baixa contagem, com cada parte nomeada…

## procedural/familias/cama/

- `cama.js` — cama.js — dos parâmetros da família às partes da cama, em milímetro: x na largura, com o meio em zero, y para cima, com o chão em zero, e z da cabeceira (zer…
- `cama.test.mjs` — A família `cama`: as peças do jogo refeitas por perfil, com medida, triângulos, malha, o colchão escondido pela coberta, o apoio dos travesseiros, pedido rec…
- `composicoes.js` — composicoes.js — as composições da família `cama`, uma por conjunto de partes, porque a composição v1 só substitui valores. Cada uma chama a operação da famí…
- `derivar.js` — derivar.js — a chamada da composição da cama: os parâmetros vão em milímetro, como vieram, e a operação da família os converte. Cada parte leva o raio que a …
- `extensao.js` — extensao.js — a operação `cama`, que a família traz: emite a cama inteira, com cada parte numa malha fechada, em metro. A malha sai pronta porque o colchão, …
- `index.js` — index.js — a família `cama`: cama de casal, de solteiro e de cela, com a estrutura, o colchão, a coberta e os travesseiros nomeados para a receita dar o mate…

## procedural/familias/carro-lowpoly/

- `arredondado.js` — arredondado.js — o carro com `raioDosCantos` acima de zero, em mm: as quinas da lataria arredondadas em faces planas, pelas `quinas` de `solidoPelasVistas` (…
- `arredondado.test.mjs` — O carro com `raioDosCantos`, no estilo brinquedo dos 19 perfis: fechado, sem face fina, no teto de triângulos, com o raio que cabe em cada um e com as faixas…
- `cabine-aberta.js` — cabine-aberta.js — a cabine do conversível (`perfilDaTraseira: 'conversivel'`), em mm: o vão, a moldura do para-brisa, a barra e a capota recolhida, pelas ân…
- `cacamba.js` — cacamba.js — a caçamba da picape (`perfilDaTraseira: 'picape'`): as vistas, na entrada de `solidoPelasVistas` (procedural/nucleo/lacos-pelas-vistas.js), dos …
- `camadas.js` — camadas.js — as vistas de cada camada do carro low poly de base e das rodas, na entrada de `solidoPelasVistas` (procedural/nucleo/lacos-pelas-vistas.js): cad…
- `cantos.test.mjs` — Os cantos da lataria acima do para-choque do carro low poly, a escolha `cantos` do contrato, pedida pela pessoa em 2026-12-21 ao estranhar o encontro do cort…
- `composicoes.js` — composicoes.js — as composições da família `carro-lowpoly`: os passos da operação própria da família (`carroLowpoly`, em `extensao.js`), a carroceria, as qua…
- `conferencia-da-cacamba.js` — conferencia-da-cacamba.js — o que a caçamba da picape de lataria curva promete, medido nos triângulos prontos da carroceria e comparado com as medidas do con…
- `conferencia-da-distancia.js` — conferencia-da-distancia.js — a que distância dois conjuntos de corpos ficam, para as conferências do carro realista saberem onde a conta cara da Manifold é …
- `conferencia-da-distancia.test.mjs` — A peneira das conferências do carro realista: ela só deixa de pedir à Manifold o que não é o mais apertado nem se toca, e o que sai é igual à conta cara feit…
- `conferencia-das-portas.js` — conferencia-das-portas.js — o curso das portas do carro realista, medido nos corpos fechados de `carroRealistaDe`: cada porta gira em torno do eixo dela, com…
- `conferencia-do-detalhado.js` — conferencia-do-detalhado.js — o que a imagem não prova no carro detalhado, medido na malha pronta de `solidoDoCarro`, em mm:
- `conferencia-do-interior.js` — conferencia-do-interior.js — o que a construção `interior` do carro realista promete, medido nos corpos de `carroRealistaDe`:
- `conferencia-do-realista.js` — conferencia-do-realista.js — o que a imagem não prova no carro realista, medido nos corpos prontos de `carroRealistaDe`, em mm e graus:
- `conferencia-do-vao.js` — conferencia-do-vao.js — o vão de cada porta do carro realista, medido na carroceria sozinha, em volta inteira. A parede vai da chapa até a aba do batente, a …
- `conferencia-dos-para-choques.js` — conferencia-dos-para-choques.js — os dois para-choques do carro realista em peças, medidos nos corpos fechados de `carroRealistaDe`:
- `contornos.js` — contornos.js — os contornos 2D da família carro-lowpoly nas vistas lateral, frontal e planta (a de cima), por conta direta dos parâmetros da ficha do motor (…
- `contornos.test.mjs` — A prova 2D da família carro-lowpoly: os contornos que ela tira dos parâmetros do carro de base ficam nos limites do gate da ficha do motor contra as folhas l…
- `contrato.js` — contrato.js — o contrato `mecanifica.familia@1` da família carro-lowpoly, que mora em `familia.json` e é lido por `lerFamilia` (src/autoria/familia.js); este…
- `conversivel.test.mjs` — O conversível (`perfilDaTraseira: 'conversivel'`) nos três perfis que a pessoa aprovou por desenho, o de quatro lugares, o roadster e o compacto: a malha fec…
- `derivar.js` — derivar.js — dos parâmetros completos da família à chamada da composição: os parâmetros passam como vieram, nas unidades do contrato, para a operação `carroL…
- `detalhado-linhas.js` — detalhado-linhas.js — as linhas do capô e da tampa de trás do carro detalhado, no sulco das portas (`LARGURA_DA_FRESTA` por `PROFUNDIDADE_DA_FRESTA`), como r…
- `detalhado-luzes.js` — detalhado-luzes.js — a frente e a traseira com profundidade do carro detalhado, em mm: cada farol e cada lanterna com a moldura rente e a lente recuada dentr…
- `detalhado-pecas.js` — detalhado-pecas.js — as peças pequenas do carro detalhado, cada uma presa a uma linha do esqueleto, em mm: maçanetas, retrovisores, limpadores, placas lisas …
- `detalhado-solidos.js` — detalhado-solidos.js — os sólidos simples de que as peças do carro detalhado são feitas, no formato do ajudante das vistas (`{ vertices, triangulos, faces, f…
- `detalhado.js` — detalhado.js — o carro detalhado (`detalhe: 'detalhado'`), uma camada sobre o perfil: as mesmas medidas, com o arco e o pneu de mais lados e as peças que o c…
- `detalhado.test.mjs` — O carro detalhado (`detalhe: 'detalhado'`, detalhado.js) nos 19 perfis: a lataria fechada e sem face fina, a peça encostada onde diz, nada enterrado, os dois…
- `detalhes.js` — detalhes.js — a camada 5 do carro low poly, os detalhes: as vistas, na entrada de `solidoPelasVistas` (procedural/nucleo/lacos-pelas-vistas.js), de cada deta…
- `detalhes.test.mjs` — A camada de detalhes do carro low poly (`detalhes.js`), pedida pelo crítico da rodada 5 do carro de base: as escolhas `fresta` (as linhas das portas e da sol…
- `estilos.test.mjs` — Os estilos do carro low poly (`estilos`, familia.json): cada estilo em cada perfil sai fechado, sem face fina, com as rodas dentro da lataria e no teto de tr…
- `extensao.js` — extensao.js — a operação `carroLowpoly`, a extensão nativa que a família traz (`definirFamilia({ extensoes })`), porque o sólido do carro sai de uniões pela …
- `extremos-do-padrao.test.mjs` — O carro com as escolhas do padrão nas sondas da aprovação (o ponto médio, a varredura, os cinco perfis e a escala deles), com os para-choques e os faróis int…
- `faces-finas.test.mjs` — As faces finas da lataria (a régua `LIMITE_DE_FACE_FINA`) fora do tamanho dos perfis: nos perfis e em pedidos sorteados em volta de cada um, o acerto (`solid…
- `familia.test.mjs` — A família carro-lowpoly chamada por uma receita, como as outras do registro: a composição emite pela operação própria `carroLowpoly` a carroceria, as quatro …
- `hatch.test.mjs` — O hatch (`perfilDaTraseira: 'hatch'`), a traseira em pé que a pessoa escolheu: a malha fechada e dentro do orçamento, a estufa que não passa da face de trás …
- `index.js` — index.js — a família carro-lowpoly carregada: o contrato `familia.json`, a composição, o `derivar` e a operação própria `carroLowpoly` (`extensao.js`), que g…
- `interior.js` — interior.js — o que fica dentro do vão do conversível (`cabine-aberta.js`), em mm: os bancos, o painel com o console, os comandos (volante, alavanca de march…
- `luzes.test.mjs` — As luzes e o aro do carro low poly (`detalhes.js`, `contornos.js`), pedidos pelo crítico da rodada 6 do carro de base: as escolhas `farois`, `lanternas` e `a…
- `medir-cabine.js` — medir-cabine.js — as medidas da cabine aberta do conversível que os testes leem (conversivel.test.mjs), pela Manifold e pela malha pronta: o que cada corpo d…
- `medir-coluna-fina.js` — medir-coluna-fina.js — as medidas do SUV e da van que os testes deles leem (suv.test.mjs e van.test.mjs): as posições contra o desenho, a coluna da frente, a…
- `medir-picape.js` — medir-picape.js — as medidas da picape que os testes das três cabines leem (picape.test.mjs e picape-cabines.test.mjs): a caçamba por dentro, numa grade de v…
- `montagem.js` — montagem.js — o que a receita de um carro declara e a família já sabe: as partes que saem do pedido, os pares que se tocam por desenho, a ilha das rodas e a …
- `montagem.test.mjs` — A receita do carro de base faz o carro detalhado trocando só a TABELA: toda face tem parte e material com cor, e o que a receita declara por `montagemDoCarro…
- `ombro-na-frente.test.mjs` — O chanfro do ombro no capô do carro low poly, a escolha `ombroNaFrente` do contrato, pedida pelo crítico da rodada 7 do carro de base (2026-12-21): no `afina…
- `ombro.test.mjs` — O ombro da cintura do carro low poly, a escolha `ombro` do contrato: os vincos que correm o carro no pé das janelas e nas bordas do capô e do porta-malas, pe…
- `opcoes-de-antes.js` — opcoes-de-antes.js — as opções que eram o padrão da família até 2026-12-22, quando ele passou às escolhas do carro de base. Elas continuam no contrato e se p…
- `padrao.test.mjs` — O padrão da família é o carro que a pessoa aprovou: a chamada só com o perfil dá, vértice a vértice e face a face, a geometria da variante de mesmo nome da r…
- `perua.test.mjs` — A perua (`perfilDaTraseira: 'perua'`), a que a pessoa desenhou por cima do esboço: a malha fechada e dentro do orçamento, sem aba nem canto cortado, com duas…
- `picape-cabines.test.mjs` — A picape de cabine estendida e a de cabine dupla, pelas mesmas provas da simples (picape.test.mjs): a malha fechada em até 2.000 triângulos, a caçamba aberta…
- `picape.test.mjs` — A picape de cabine simples (`perfilDaTraseira: 'picape'`), a que a pessoa aprovou por desenho: a malha fechada em até 2.000 triângulos, a caçamba aberta por …
- `pontas.js` — pontas.js — onde os detalhes do carro de cantos arredondados acabam fora das linhas dele, lido na malha pronta de `solidoDoCarro`.
- `porta-malas.test.mjs` — O porta-malas do carro low poly, a escolha `portaMalas` do contrato, pedida para a pessoa comparar na rodada 4: `com-quebra` é o carro da prancha, com a face…
- `provas-do-realista.mjs` — provas-do-realista.mjs — o que os testes do carro realista cobram de um pedido, em listas de frases, vazias quando está tudo certo: `receitaDesmentida` execu…
- `realista-articulacao.js` — realista-articulacao.js — as portas do carro realista como articulações do projeto (`procedural/extensoes/articulacao/`, tipo `revolucao`): a montagem resolv…
- `realista-cacamba.js` — realista-cacamba.js — a caçamba da picape de lataria curva: o vão que se tira do corpo, o volume sobre cada roda, e as linhas da tampa de trás e da divisa co…
- `realista-campo.js` — realista-campo.js — a chapa curva do carro realista, escrita como função do esqueleto da família.
- `realista-campo.test.mjs` — O campo da chapa do carro realista pula a conta da parede que não chega à mistura, por um limite barato de cada uma. Aqui ele se compara com o campo em que n…
- `realista-contornos.js` — realista-contornos.js — os contornos que o carro realista desenha sobre a chapa, em [z, y] vistos de lado: as janelas, a faixa de vidro inteira, o triângulo …
- `realista-enxugar.js` — realista-enxugar.js — a malha de um corpo do carro realista com menos triângulos e sem as lascas que os cortes deixam. Cada vértice que sai vai para um vizin…
- `realista-hatch.test.mjs` — O hatch realista inteiro: os três faróis passam na conferência da superfície, a receita feita só com a tabela diz a verdade, e os defeitos que o hatch mostro…
- `realista-interior-alto.test.mjs` — O interior do carro realista no perfil alto: a cabine tem tudo, uma pessoa senta e dirige, ninguém vê a lataria de dentro, nada se atravessa nem fica solto c…
- `realista-interior-baixo.test.mjs` — O interior do carro realista no perfil baixo: a cabine tem tudo, uma pessoa senta e dirige, ninguém vê a lataria de dentro, nada se atravessa nem fica solto …
- `realista-interior-base.test.mjs` — O interior do carro realista no perfil base: a cabine tem tudo, uma pessoa senta e dirige, ninguém vê a lataria de dentro, nada se atravessa nem fica solto c…
- `realista-interior-compacto.test.mjs` — O interior do carro realista no perfil compacto: a cabine tem tudo, uma pessoa senta e dirige, ninguém vê a lataria de dentro, nada se atravessa nem fica sol…
- `realista-interior-grande.test.mjs` — O interior do carro realista no perfil grande: a cabine tem tudo, uma pessoa senta e dirige, ninguém vê a lataria de dentro, nada se atravessa nem fica solto…
- `realista-interior-hatch.test.mjs` — O interior do carro realista no hatch: a cabine tem tudo, uma pessoa senta e dirige, ninguém vê a lataria de dentro, nada se atravessa nem fica solto com as …
- `realista-interior-picape-dupla.test.mjs` — O interior do carro realista na picape dupla: a cabine tem duas filas de bancos, uma pessoa senta e dirige, ninguém vê a lataria de dentro, nada se atravessa…
- `realista-interior-picape-estendida.test.mjs` — O interior do carro realista na picape estendida: a cabine tem uma fila de bancos e o espaço atrás deles, uma pessoa senta e dirige, ninguém vê a lataria de …
- `realista-interior-picape.test.mjs` — O interior do carro realista na picape: a cabine tem uma fila de bancos, uma pessoa senta e dirige, ninguém vê a lataria de dentro, nada se atravessa nem fic…
- `realista-interior-suv-curto.test.mjs` — O interior do carro realista no SUV curto: a cabine tem tudo, uma pessoa senta e dirige, ninguém vê a lataria de dentro, nada se atravessa nem fica solto com…
- `realista-interior-suv-longo.test.mjs` — O interior do carro realista no SUV longo: a cabine tem tudo, uma pessoa senta e dirige, ninguém vê a lataria de dentro, nada se atravessa nem fica solto com…
- `realista-interior-suv.test.mjs` — O interior do carro realista no SUV: a cabine tem tudo, uma pessoa senta e dirige, ninguém vê a lataria de dentro, nada se atravessa nem fica solto com as po…
- `realista-interior.js` — realista-interior.js — a construção `interior` do carro realista: a cabine aberta até os vidros, com o forro na parede dela, e o que vai dentro: os bancos, o…
- `realista-interior.test.mjs` — O interior do carro realista reprova o defeito plantado: cada conferência, num carro de base com uma peça mexida. Que o carro certo passa, com a receita dele…
- `realista-linhas.test.mjs` — A linha de cada porta do carro realista cai inteira na chapa, nos tamanhos vizinhos de cada perfil. Só o contorno e o campo, sem malha. --- defeito: linha da…
- `realista-luzes.js` — realista-luzes.js — os três desenhos de farol e lanterna do carro realista, pelas medidas do esqueleto: `projetores` (dois projetores redondos e a tira de lu…
- `realista-malha.js` — realista-malha.js — a malha de uma forma dada por campo: uma caixa de quadrados pousada na superfície por raios que saem de dentro dela, alisada ao longo da …
- `realista-montagem.js` — realista-montagem.js — o que a receita do carro realista declara: as partes, os pares que se tocam por desenho, a forma de cada parte e os critérios de repro…
- `realista-ondulacao.js` — realista-ondulacao.js — a onda da chapa pronta de trás do carro realista, que se vê como amassado. O gerador a usa para achar o tamanho em que o enxugo da ma…
- `realista-para-choques.js` — realista-para-choques.js — as construções `portas` e `interior` do carro realista: o para-choque da frente e o de trás saem da lataria pronta, pela linha que…
- `realista-para-choques.test.mjs` — Os para-choques em peças do carro realista: cada um fechado e de um pedaço só, a fresta igual em toda a volta, a chapa contínua de um lado ao outro, sobretud…
- `realista-pecas.js` — realista-pecas.js — as peças pequenas do carro realista: a maçaneta, o retrovisor no triângulo da janela, os limpadores, a placa, a ponteira do escapamento e…
- `realista-pedido.js` — realista-pedido.js — o que o carro realista (`detalhe: 'realista'`) aceita do pedido, e o que cada opção dele traz: as partes e os materiais. O que ainda não…
- `realista-pedido.test.mjs` — O pedido do carro realista: o que ainda não sai é recusado com o motivo e com o que serve, as escolhas dele não mudam os outros carros, e a malha que perde t…
- `realista-picape-dupla.test.mjs` — A picape de cabine dupla realista inteira: os três faróis passam nas conferências da chapa e da caçamba, e a receita feita só com a tabela diz a verdade. Os …
- `realista-picape-estendida.test.mjs` — A picape de cabine estendida realista inteira: os três faróis passam nas conferências da chapa e da caçamba, e a receita feita só com a tabela diz a verdade.…
- `realista-picape.test.mjs` — A picape de cabine simples realista inteira: os três faróis passam nas conferências da chapa e da caçamba, e a receita diz a verdade. Aqui estão os defeitos …
- `realista-portas-alto.test.mjs` — As portas em peças do carro realista no perfil alto: as quatro abrem até o fim do curso sem atravessar nada nem chegar a menos de 0,9 mm, e a receita feita s…
- `realista-portas-articulacao.test.mjs` — As quatro portas do carro realista passam na régua de articulação da montagem, a mesma das outras peças que abrem: cada uma no curso inteiro, com passo fino …
- `realista-portas-baixo.test.mjs` — As portas em peças do carro realista no perfil baixo: as quatro abrem até o fim do curso sem atravessar nada nem chegar a menos de 0,9 mm, e a receita feita …
- `realista-portas-compacto.test.mjs` — As portas em peças do carro realista no perfil compacto: as quatro abrem até o fim do curso sem atravessar nada nem chegar a menos de 0,9 mm, e a receita fei…
- `realista-portas-grande.test.mjs` — As portas em peças do carro realista no perfil grande: as quatro abrem até o fim do curso sem atravessar nada nem chegar a menos de 0,9 mm, e a receita feita…
- `realista-portas-hatch.test.mjs` — As portas em peças do carro realista no hatch: as quatro abrem até o fim do curso sem atravessar nada nem chegar a menos de 0,9 mm, e a receita feita só com …
- `realista-portas-picape-dupla.test.mjs` — As portas em peças do carro realista na picape dupla: abrem até o fim do curso sem atravessar nada nem chegar a menos de 0,9 mm, e a receita feita só com a t…
- `realista-portas-picape-estendida.test.mjs` — As portas em peças do carro realista na picape estendida: abrem até o fim do curso sem atravessar nada nem chegar a menos de 0,9 mm, e a receita feita só com…
- `realista-portas-picape.test.mjs` — As portas em peças do carro realista na picape: abrem até o fim do curso sem atravessar nada nem chegar a menos de 0,9 mm, e a receita feita só com a tabela …
- `realista-portas-suv-curto.test.mjs` — As portas em peças do carro realista no SUV curto: abrem até o fim do curso sem atravessar nada nem chegar a menos de 0,9 mm, e a receita feita só com a tabe…
- `realista-portas-suv-longo.test.mjs` — As portas em peças do carro realista no SUV longo: abrem até o fim do curso sem atravessar nada nem chegar a menos de 0,9 mm, e a receita feita só com a tabe…
- `realista-portas-suv.test.mjs` — As portas em peças do carro realista no SUV: abrem até o fim do curso sem atravessar nada nem chegar a menos de 0,9 mm, e a receita feita só com a tabela diz…
- `realista-portas.js` — realista-portas.js — a construção `portas` do carro realista: a lataria pronta, já com as frestas, vira a carroceria oca e as portas da esquerda, e cada port…
- `realista-portas.test.mjs` — As portas em peças do carro realista, no perfil de base: abrem até o fim do curso sem atravessar nada, em qualquer combinação com a vizinha, e a receita feit…
- `realista-receita-altos.test.mjs` — A receita do carro realista inteiro, feita só com a tabela, nos perfis alto e grande: as partes, os materiais, os contatos e as formas que ela declara são os…
- `realista-receita.test.mjs` — A receita do carro realista inteiro, feita só com a tabela, nos perfis base, baixo e compacto: as partes, os materiais, os contatos e as formas que ela decla…
- `realista-solidos.js` — realista-solidos.js — os sólidos do carro realista sobre a Manifold. Cada malha que entra leva uma etiqueta com o material, até quantos graus duas faces vizi…
- `realista-suv-curto.test.mjs` — O SUV curto realista inteiro: os três faróis passam na conferência da superfície, e a receita feita só com a tabela diz a verdade, e os defeitos que o SUV cu…
- `realista-suv-longo.test.mjs` — O SUV longo realista inteiro: os três faróis passam na conferência da superfície, e a receita feita só com a tabela diz a verdade, e os defeitos que o SUV lo…
- `realista-suv.test.mjs` — O SUV realista inteiro: os três faróis passam na conferência da superfície, e a receita feita só com a tabela diz a verdade. As portas em peças e o interior …
- `realista-vao.test.mjs` — O vão das portas do carro realista, na carroceria sozinha: a parede e a aba do batente são maciças em volta inteira e têm uma cor só até a borracha. O recort…
- `realista-variacoes-altos.test.mjs` — Variações de sedã realista feitas inteiras e passadas por todas as conferências: dois tamanhos do alto. Cada uma é um tamanho que o contrato aceitava e saía …
- `realista-variacoes-baixos.test.mjs` — Variações de sedã realista feitas inteiras e passadas por todas as conferências: o baixo e o compacto. Cada uma é um tamanho que o contrato aceitava e saía c…
- `realista-variacoes-cabine.test.mjs` — Variações de sedã realista feitas inteiras e passadas por todas as conferências: dois em que a cabine corta o banco de trás. Cada uma é um tamanho que o cont…
- `realista-variacoes-grandes.test.mjs` — Variações de sedã realista feitas inteiras e passadas por todas as conferências: o grande e o baixo comprido. Cada uma é um tamanho que o contrato aceitava e…
- `realista-variacoes-suvs-atras.test.mjs` — Variações do SUV longo realista no vidro de trás, que entrava na chapa, e nas faces compridas e finas da carroceria. --- defeito: vidro de trás 0,422 mm dent…
- `realista-variacoes-suvs-entrada.test.mjs` — Variação do SUV curto realista na entrada de ar, cuja moldura deixava uma lâmina dentro da lataria. --- defeito: moldura da entrada de ar 0,548 mm dentro da …
- `realista-variacoes-suvs-longos.test.mjs` — Variações do SUV longo realista: a porta da frente que raspava ao abrir, e a borda dela à vista de quem senta atrás. --- defeito: porta que passa a 0,72 mm d…
- `realista-variacoes-suvs-tampa.test.mjs` — Variação do SUV longo realista na tampa de trás: a face comprida que o enxugo deixava, e em que a sombra voltava. --- defeito: chapa da tampa de trás em que …
- `realista-variacoes-suvs-vidros.test.mjs` — Variações dos SUVs realistas nos vidros: a janela que entrava na porta mais do que a bancada aceita, e a fresta em cima da emenda da lente. --- defeito: vidr…
- `realista-variacoes-suvs.test.mjs` — Variações dos SUVs realistas: o carro acima do teto de triângulos, o teto e os contatos que a prova cobra sem executar a receita, e o banco de trás que saía …
- `realista-variacoes.test.mjs` — O que quebrava nas variações dos sedãs realistas e se mede sem fazer o carro: só o campo, os contornos, a disposição da cabine e uma peça de cada vez. --- de…
- `realista-vista.js` — realista-vista.js — o que se vê de um ponto de dentro do carro realista. O gerador a usa para achar o tamanho em que a borda da porta aparece por trás da col…
- `realista.js` — realista.js — o carro realista (`detalhe: 'realista'`): as medidas e as linhas do perfil, com a lataria de chapa curva. A pessoa escolheu a forma por desenho…
- `realista.test.mjs` — O carro realista: os três faróis passam na conferência da superfície, que acusa um defeito plantado de cada tipo, e o carro sai igual duas vezes. O que a rec…
- `roda-com-raios.js` — roda-com-raios.js — a roda do carro detalhado: o pneu da roda com calota (`PERFIL_DA_RODA`, roda.js), a borda do aro, a parede escura dele até o fundo, cinco…
- `roda.js` — roda.js — a roda da família `carro-lowpoly` com o aro (a escolha `aro` na `calota`), a terceira das opções desenhadas na pasta da picape (docs/modelar/banco-…
- `roda.test.mjs` — A roda com o aro (a escolha `aro` na `calota`), a terceira das opções desenhadas, escolhida pela pessoa: o perfil do desenho em razão do pneu, um sólido fech…
- `solido.js` — solido.js — o sólido do carro low poly de base: cada camada de `camadas.js` é uma chamada de `solidoPelasVistas` (o ajudante do núcleo), a carroceria é a uni…
- `solido.test.mjs` — O sólido do carro da prancha pela família carro-lowpoly, com as opções de antes ditas por nome, em camadas pelo ajudante `solidoPelasVistas`: o contrato tem …
- `sondas.test.mjs` — O carro low poly em todas as sondas da aprovação por perfis (o ponto médio, a varredura, os cinco perfis e a escala deles), com as opções de antes (as do pad…
- `suv.test.mjs` — O SUV (`perfilDaTraseira: 'suv'`) nos três perfis que a pessoa aprovou por desenho: a malha fechada em até 2.000 triângulos, cada posição de lado contra o de…
- `teto.test.mjs` — O teto do carro low poly, a escolha `teto` do contrato: `tres-faces` é o carro da prancha, com as rampas do pico às bordas dos vidros e o canto cortado pelo …
- `topo-dos-vidros.test.mjs` — O alto do para-brisa e o do vidro traseiro do carro low poly, as escolhas `topoDoParaBrisa` e `topoDoVidroTraseiro` do contrato, pedidas pela pessoa em 2026-…
- `van.test.mjs` — A van (`perfilDaTraseira: 'van'`) nos três perfis que a pessoa aprovou por desenho, a minivan, o furgão e a van de passageiros: a malha fechada em até 2.000 …
- `vidros.js` — vidros.js — a camada 4 do carro low poly, os vidros: as vistas, na entrada de `solidoPelasVistas` (procedural/nucleo/lacos-pelas-vistas.js), de cada vidro e,…
- `vidros.test.mjs` — Os vidros do carro low poly (camada 4): as janelas laterais saem do vão das portas da família deslocado `molduraDaJanela` para dentro, com a coluna B entre e…
- `vizinhos-do-realista.mjs` — vizinhos-do-realista.mjs — o carro número `n` em volta de um perfil do realista: as oito medidas livres sorteadas a até 7%, com o sorteio do comando `vizinho…

## procedural/familias/cilindro-hidraulico/

- `cilindro-hidraulico.test.js` — cilindro-hidraulico.test.js — a família `cilindro-hidraulico` medida contra contas feitas à mão: a camisa de casca nativa com a parede pedida, o êmbolo que p…
- `composicoes.js` — composicoes.js — as composições procedurais do cilindro hidráulico: a camisa, a haste e o conjunto dos dois.
- `derivar.js` — derivar.js — dos parâmetros da família (milímetro) aos argumentos das composições (metro).
- `geometria.js` — geometria.js — as medidas do cilindro hidráulico a partir dos parâmetros da família, puras e em milímetro.
- `index.js` — index.js — a família `cilindro-hidraulico`: atuador linear de dupla ação, camisa de casca nativa e haste ligada a ela por uma articulação prismática, com a m…
- `montagem.js` — montagem.js — a montagem v5 que a família gera: a camisa e a haste, peças distintas, ligadas por uma articulação prismática com o curso declarado.

## procedural/familias/componente-eletronico/

- `componente-eletronico.test.js` — componente-eletronico.test.js — a família `componente-eletronico`: cada um dos cinco encapsulamentos gerado com os parâmetros dele no mínimo, no padrão e no …
- `composicoes.js` — composicoes.js — as composições procedurais da família `componente-eletronico`, uma por variante de encapsulamento.
- `derivar.js` — derivar.js — dos parâmetros do componente eletrônico (milímetro) à chamada de composição (metro).
- `geometria.js` — geometria.js — as constantes de construção da família `componente-eletronico` e as contas puras em milímetro.
- `index.js` — index.js — a família `componente-eletronico` carregada: o contrato `familia.json`, as composições e o `derivar`, e a escolha de material por peça.
- `outros-encapsulamentos.js` — outros-encapsulamentos.js — os passos dos encapsulamentos da fatia 2 da família `componente-eletronico`: o capacitor cerâmico de disco, o LED de 3 e 5 mm, o …
- `placa-de-prova.js` — placa-de-prova.js — a placa de prova da fatia 3 do plano `docs/modelar/planos/2026-11-16-familia-componentes-eletronicos.md`: uma placa declarada de 100 por …
- `placa-de-prova.test.js` — placa-de-prova.test.js — a placa de prova da fatia 3 do plano da família `componente-eletronico`, pela malha gerada: sem passo sem efeito, com cada component…
- `placa.js` — placa.js — a placa declarada: o contorno, a espessura, os furos de fixação e a lista de componentes da família `componente-eletronico`, cada um com posição, …
- `placa.test.js` — placa.test.js — a placa declarada da família `componente-eletronico` (fatia 3 do plano da família), sem a placa de prova, que tem arquivo próprio (`placa-de-…
- `portas-eletricas.js` — portas-eletricas.js — o tipo elétrico de cada terminal de um componente da família, no vocabulário de portas da ficha da ponte com a mecatrônica (versão 1.1)…
- `portas-eletricas.test.js` — portas-eletricas.test.js — o tipo elétrico dos terminais dos componentes da placa de prova: os passivos pela natureza, o driver de passo pela pinagem padrão …
- `prancha-2.js` — prancha-2.js — a peça de prova da fatia 2 da família `componente-eletronico`: os encapsulamentos restantes e o dissipador lado a lado numa placa, para a pran…
- `prancha.js` — prancha.js — a peça de prova da família `componente-eletronico`: os cinco encapsulamentos da fatia 1 lado a lado numa placa, para a prancha que a pessoa apro…
- `terminais.js` — terminais.js — onde cada terminal de um encapsulamento encontra a placa, no referencial do componente, em milímetro.

## procedural/familias/componente-eletronico/cobre/

- `chave.js` — chave.js — a chave das entradas de um traçado: o SHA-256 da declaração da placa (sem o cobre), da lista de redes e das regras, em forma canônica (as chaves d…
- `conferir.js` — conferir.js — o conferidor do cobre de uma placa declarada: as regras de projeto e a conectividade, medidas pelo cobre.
- `conferir.test.js` — conferir.test.js — o conferidor do cobre sobre o traçado declarado à mão na placa de prova: o certo passa sem violação, cada traçado errado é recusado pela r…
- `geometria.js` — geometria.js — o cobre traçado de uma placa declarada, em mm, no plano [x, z] da placa: os polígonos de cada trecho e de cada via, e a união de polígonos de …
- `tracador.js` — tracador.js — o traçador automático do cobre de uma placa declarada: um roteador em grade sobre as duas faces, com via onde troca de face.

## procedural/familias/corpo/

- `base-2-compleicoes-dado.test.mjs` — As compleições da base 2: 0 e 0 é o médio byte a byte, o mesmo pedido dá os mesmos bytes e a faixa é cobrada. --- defeito: compleição que muda o médio, que d…
- `base-2-compleicoes.test.mjs` — As compleições da base 2 não mudam faces e não atravessam a pele em repouso, nas três versões. --- defeito: compleição que atravessa a pele em repouso ou que…
- `base-2.test.mjs` — A base 2 do corpo sai do construtor byte a byte igual à construção de que veio, fechada, dentro dos tetos, e o ponto de troca funciona. --- defeito: dado ou …
- `beiras-da-imagem.js` — beiras-da-imagem.js — a troca de cor entre a roupa, ou o lábio, e o que está ao lado cai na aresta da malha, como na cor lisa. Dentro de uma ilha as duas zon…
- `cabeca-no-corpo.js` — cabeca-no-corpo.js — o corpo de um perfil inteiro: os tubos de `tubos.js` até o pescoço, com a cabeça de `cabeca.js` costurada ponto a ponto no último anel d…
- `cabeca.js` — cabeca.js — a malha de uma cabeça a partir de medidas nomeadas, em milímetro e grau, costurada ponto a ponto no último anel do pescoço.
- `cabeca.test.mjs` — A cabeça: os quatro rostos prontos na mesma malha-base, as medidas do rosto, a ferida e a costura no pescoço, certos e com defeito plantado. --- defeito: ros…
- `camadas.js` — camadas.js — as escolhas de cada camada da ficha, como dados: portes, compleições, cabeças, cabelos, roupas, estados e pinturas, e as fichas curtas de que sa…
- `comparacao.js` — comparacao.js — o que muda entre duas versões de uma malha do corpo: quanto a forma parada se deslocou e, por junta e por osso, o que melhorou e o que piorou…
- `composicoes.js` — composicoes.js — as composições da família `corpo`, uma por corpo, nível e detalhe, porque a composição v1 só substitui valores. O corpo contínuo é uma parte…
- `conferencia.js` — conferencia.js — a ficha conferida inteira: as malhas de todas as versões (fechadas, sem cruzar em repouso, com o rosto no lugar), a mão de dedos da de perto…
- `coordenada-de-imagem.test.mjs` — A coordenada de imagem por canto, do núcleo às saídas: o que cada operação faz com ela, a forma canônica, a bancada, o glTF, o OBJ, a paleta e o adaptador da…
- `corpo-de-base.js` — corpo-de-base.js — o corpo antes das camadas, no formato de `tubos.js`, em milímetro, sobre o esqueleto `palito-humanoide` de 1,80 m. Cada seção tem um `pont…
- `corpo.js` — corpo.js — dos parâmetros da família à malha: o corpo contínuo no nível 1 e o de partes rígidas no nível 0, em milímetro, com o chão em y = 0 e a frente em +z.
- `corpo.test.mjs` — A família `corpo`: a malha dos dois corpos nos dois níveis e nos dois detalhes, os pesos, o .glb com movimento e as medidas da deformação, num corpo certo e …
- `defeitos-de-longe.test.mjs` — defeitos-de-longe.test.mjs — os defeitos de `defeitos-plantados.json` na versão de longe: cada um é recusado nos três corpos, por alguma medida, nas poses ou…
- `defeitos.js` — defeitos.js — planta em qualquer corpo um defeito descrito como dado (`defeitos-plantados.json`), para o teste ver se alguma medida o acusa. Não mexe na malh…
- `defeitos.test.mjs` — defeitos.test.mjs — cada defeito de `defeitos-plantados.json`, plantado numa ficha salva e no corpo reprovado em 2026-12-29, é acusado pela medida que o dado…
- `derivar.js` — derivar.js — a chamada da composição do corpo: os parâmetros vão como vieram, e a operação da família faz a malha.
- `desenho.js` — desenho.js — a malha posta desenhada sem GPU nem biblioteca: fundo claro, cor neutra (ou só o contorno preto), luz de lado em relação à câmera e a normal com…
- `esqueleto.js` — esqueleto.js — o esqueleto dos corpos da família: o `HUMANOIDE` dos movimentos, com o mesmo nome, porque os clipes são dele, e um osso auxiliar em cada ombro…
- `extensao.js` — extensao.js — a operação `corpoDeTubos`, que a família traz: emite o corpo em metro, com os pesos de cada vértice, e publica as zonas de aparência como orige…
- `ferida.js` — ferida.js — a ferida aberta na pele: uma elipse irregular dentro de um lugar da malha, com a beira saltada, a parede e o fundo. O lugar é uma volta de pontos…
- `ficha-campos.test.mjs` — Todo campo da ficha muda alguma malha ou cor: o teste passa por cada um, mexe e gera. O que não muda nada está na lista de exceções, com o motivo. --- defeit…
- `ficha.js` — ficha.js — o personagem como dados, no formato `modelar.humanoide@1`: a ficha curta escolhe uma coisa em cada camada, `resolver` escreve todos os valores, e …
- `ficha.test.mjs` — A ficha do personagem: o formato, as camadas, os pontos nomeados, o estado sobre qualquer pessoa e as fichas salvas, certos e com defeito plantado. --- defei…
- `folha.js` — folha.js — o que entra na folha de imagens padrão de um corpo: em repouso e em silhueta, a cabeça com a nuca, as pontas (mãos, pés), o tamanho da tela a 4, 1…
- `grupos.js` — grupos.js — as zonas de aparência, os ângulos de sombreado e os ossos com peça de cada corpo, por nível (0 em partes, 1 contínuo) e detalhe. É declarado, e n…
- `imagem-no-corpo.test.mjs` — O lugar de cada face do corpo na imagem: as ilhas, as medidas delas, o mesmo ponto no mesmo pixel em qualquer personagem e o corpo exportado com o xadrez, ce…
- `index.js` — index.js — a família `corpo`: o corpo com ossos e pesos, contínuo ou em partes rígidas. A receita que a chama declara `ESQUELETO: ESQUELETO_DO_CORPO`.
- `limites.js` — limites.js — os pisos da deformação, por pose e por clipe, em fração do repouso. Abaixo deles a junta estrangula à vista; acima, a forma ainda é da pessoa. A…
- `lugares-da-imagem.js` — lugares-da-imagem.js — onde cada ilha do molde fica na imagem de 512 por 512: `[x, y, quartos de volta, pixels por milímetro]`, com x e y em pixels do ponto …
- `luz-de-estudio.js` — luz-de-estudio.js — a malha posta sob luz de estúdio, sem GPU nem biblioteca, com os mesmos bytes para a mesma entrada; é a luz das imagens que se julgam. Tr…
- `manga.test.mjs` — A manga cortada de través do braço nos clipes, nas fichas salvas: o golpe de braço erguido de antes reprova, e o de hoje passa. --- defeito: pose de braço er…
- `mao-sorteio.test.mjs` — A mão de dedos nas larguras que ninguém desenhou: a grade de mão e polegar, que variam separados, e um sorteio fixo de fichas, contra a mesma ficha com a mão…
- `mao.js` — mao.js — a mão de dedos do corpo visto de perto, no formato de `tubos.js`: a palma acaba no anel das membranas, e o fim do braço se divide em quatro ramos, o…
- `mao.test.mjs` — A mão de dedos do corpo de perto: os dedos inteiros e separados, iguais dos dois lados, e o corpo de longe e o de partes sem eles. --- defeito: um dedo some …
- `mapa-da-imagem.js` — mapa-da-imagem.js — o lugar de cada canto do corpo na imagem do personagem. O corpo de base é aberto uma vez em ilhas (`molde-da-imagem.js`), postas em `luga…
- `medidas-da-imagem.js` — medidas-da-imagem.js — o que se confere no lugar de cada face na imagem: dobra, face virada ou sem área, uma ilha em cima da outra, a folga entre elas, e qua…
- `medidas-da-mao.js` — medidas-da-mao.js — o que se cobra da mão de dedos do corpo de perto: os dedos todos, com comprimento e grossura de dedo, separados, sem uma face atravessar …
- `medidas-do-osso.js` — medidas-do-osso.js — a pele ao longo do comprimento de cada osso, onde as medidas de junta não olham: o peso solto, o aperto e a diferença entre os lados no …
- `medidas-do-osso.test.mjs` — medidas-do-osso.test.mjs — a pele ao longo do osso: a ficha de membro fino e junta grossa passa, a recusa diz o osso e a altura e as medidas servem outro esq…
- `medidas-do-rosto.js` — medidas-do-rosto.js — recusa o rosto com as partes fora do lugar, medindo a malha pronta pelos pontos nomeados, e não as medidas de entrada. Não diz que o ro…
- `medidas.js` — medidas.js — o que a pele faz quando os ossos giram: volume e seção de cada junta contra o repouso, triângulo que vira ou some, malha que se atravessa longe …
- `molde-da-imagem.js` — molde-da-imagem.js — a pele do corpo de base aberta em ilhas planas, em milímetro. Cada canto de face tem um nome, `ilha|anel|lado` nos tubos e `ilha|ponto` …
- `ombro-sem-a-boca.test.mjs` — O corpo sem a boca do braço no mesmo sorteio do ombro: é a régua de ombro-sorteio.test.mjs.
- `ombro-sorteio.mjs` — ombro-sorteio.mjs — as fichas sorteadas e os cantos do ombro, e a conta que diz se uma ficha é recusada, dos dois testes do sorteio.
- `ombro-sorteio.test.mjs` — O ombro num sorteio fixo de fichas e nos cantos de ombro e peito, contra o corpo sem a boca.
- `ombro.js` — ombro.js — a escolha da emenda do braço de cada ficha. O corpo de base traz a boca desenhada; a ficha em que ela atravessa a si mesma em repouso, ou derruba …
- `ombro.test.mjs` — O ombro, o joelho e o pescoço em movimento, e a axila parada: cada caso com a malha de hoje e com o defeito plantado de volta. --- defeito: o ombro sem a boc…
- `perfis.js` — perfis.js — os corpos da família pelo nome, cada um montado da ficha salva em `personagens/`.
- `pintor-lugares.js` — pintor-lugares.js — os lugares do personagem onde a pintura se ancora, todos em milímetro no corpo parado: os pontos nomeados do rosto, os pivôs do esqueleto…
- `pintor-mao.js` — pintor-mao.js — o que se pinta só na mão de dedos: a sombra da palma, que passa por graus porque cada dedo dobra para um lado e a troca seca de tom cairia em…
- `pintor-pele.js` — pintor-pele.js — o que se pinta na pele, no rosto, no cabelo, nos olhos, na boca e nos dentes. Cada material tem três ou quatro tons em massas grandes, e o t…
- `pintor-roupa.js` — pintor-roupa.js — o que se pinta na roupa e por cima de tudo: barra, gola, costura, dobras em lugares fixos, sujeira e sangue. As dobras são traços largos an…
- `pintor.js` — pintor.js — a imagem de cor de um personagem, pintada por código a partir da ficha: as cores por zona, a camada `pintura` e a própria malha. Cada pixel acha …
- `pintor.test.mjs` — O pintor do personagem: mesma imagem em toda geração, emenda sem corte, poucos tons por material e recusa do que não existe. --- defeito: imagem que muda sem…
- `planificar.js` — planificar.js — abre no plano um pedaço da pele, em milímetro: parte de um desenho sem dobra e o relaxa até cada triângulo ficar o mais perto possível do tam…
- `poses-do-exame.js` — poses-do-exame.js — as posturas em que o corpo se mostra a quem julga, com os ângulos de uma pessoa, dentro dos limites de junta (`procedural/movimentos/anat…
- `poses-extremas.js` — poses-extremas.js — as poses em que as juntas de um corpo humanoide são medidas e vistas: graus nos eixos nomeados de cada osso do esqueleto. O repouso tem o…
- `proporcao.js` — proporcao.js — a proporção do corpo parado contra a anatomia: alturas, larguras, profundidades, voltas, o perfil de lado e as cabeças de altura, medidos nos …
- `receita.js` — receita.js — a receita pronta de um corpo da família: os passos, o esqueleto e as cores. É a entrada de `executarReceita` e de `exportarGltf`.
- `rostos.js` — rostos.js — o rosto e as cores de cada ficha salva, como `cabeca.js` os consome. O zumbi B e a pessoa 1 são os dos perfis `zumbi` e `neutro`. O zumbi A e a p…
- `tubos.js` — tubos.js — a malha de um corpo a partir de cadeias de ossos, em milímetro: um tubo por cadeia, com seções declaradas ao longo de cada osso, e a costura de ca…

## procedural/familias/corpo-robo/

- `acoes.js` — acoes.js — os cinco movimentos de poses do robô, na ordem do plano; cada um é `{ movimento, objetos, palmas?, medicao? }`.
- `agachar.js` — agachar.js — agachar de sola plana e voltar: a bacia sobe um nada antes de descer, desce de uma vez e para seco; os braços vêm à frente puxados pelo tronco.
- `blocos.js` — blocos.js — o robô em blocos, do tamanho da ficha: caixas e discos fechados, cada um preso a um osso do esqueleto de motores, em milímetro no repouso. O disc…
- `carcaca-contato.js` — carcaca-contato.js — quanto uma peça entra em outra de outro osso numa postura: eixos separadores pelas faces e arestas de cada peça. Exato entre convexas; n…
- `carcaca-desenhos.js` — carcaca-desenhos.js — os três desenhos de carcaça como conjuntos de valores: nenhum código pergunta qual deles é. Frações da peça, do raio do motor ou milíme…
- `carcaca-solidos.js` — carcaca-solidos.js — os sólidos fechados de que a carcaça é feita: seção de n lados, casca entre seções, peça extrudada, disco chanfrado e as normais por vin…
- `carcaca.js` — carcaca.js — o robô em blocos desenhados: os mesmos ossos e os mesmos motores de `blocos.js`, com a casca que um conjunto de valores de `carcaca-desenhos.js`…
- `carcaca.test.mjs` — As três carcaças do robô: os mesmos motores dos blocos, sólidos fechados, o teto de perto, nada atravessando em repouso, parado e andando, e a medida de entr…
- `corpo-robo.test.mjs` — A família `corpo-robo`: a ficha e as recusas dela, os 24 ossos e os blocos que saem só da ficha, o parado e os dois andares nos dois robôs, e a repartição do…
- `desligar.js` — desligar.js — o corpo se recolhe em ordem: os cotovelos quase esticam, os joelhos cedem devagar até o agachado, o tronco cai à frente por último com os braço…
- `esqueleto.js` — esqueleto.js — os dois esqueletos que saem da ficha: o de controle, com 14 ossos de até três eixos, que o módulo de movimento resolve, e o de motores, com 24…
- `ficha.js` — ficha.js — a ficha do robô: os campos que o código lê, a faixa de cada um e a recusa com o campo, o número e o que é aceito. Comprimento em milímetro, ângulo…
- `ik.js` — ik.js — a conta do braço no plano do ombro: os ângulos que levam o punho a um ponto, e o quanto o ombro abre para as palmas ficarem a uma distância do meio d…
- `linha-do-tempo.js` — linha-do-tempo.js — o que os movimentos de poses do robô têm em comum: cada número tem a sua linha de tempo, com o perfil de um motor (acelera curto, corre e…
- `medidas.js` — medidas.js — o que se mede nos movimentos além das medidas do módulo: a reserva de curso de cada motor, o centro de massa sobre os pés, as palmas na caixa, a…
- `medidas.test.mjs` — As medidas que a família do robô acrescenta nos movimentos de poses, cada uma com um defeito plantado: joelho para a frente e tornozelo no batente, peso fora…
- `medir.js` — medir.js — de pé, a mão direita ergue o medidor até 1 m do chão, o cotovelo puxa o ombro, o tronco vira um pouco depois, espera 5 segundos imóvel e desce.
- `movimentos.js` — movimentos.js — o parado e o andar do robô, descritos para o módulo de movimento sobre o esqueleto de controle. Os comprimentos do movimento são frações da p…
- `movimentos.test.mjs` — Os cinco movimentos de poses do robô (virar, agachar, pegar, medir e desligar) no primeiro robô: as medidas do módulo, a repartição e as da família, o perfil…
- `pegar.js` — pegar.js — agachar, abrir os braços por fora da caixa, fechar as duas palmas nela e levantar com ela. Depois de pegar, o ombro compensa o tronco e o cotovelo…
- `pesado.test.mjs` — O robô pesado nos cinco movimentos de poses: sai só da ficha dele e passa nas mesmas medidas do primeiro, do módulo, da repartição e da família. --- defeito:…
- `realista-arranjo.js` — realista-arranjo.js — o contrato do nível realista: onde cada um dos 23 motores fica no próprio eixo, com diâmetro e espessura, os ossos a mais, os seis mate…
- `realista-bracos-contato.js` — realista-bracos-contato.js — o contato das mãos com o que seguram: no pegar, as duas na caixa; no medir, a direita no medidor. Para a palma, cada ponta de de…
- `realista-bracos-mao.js` — realista-bracos-mao.js — a mão do nível realista: a palma numa almofada de borracha sobre o miolo de metal, que cobre a base do polegar, o dorso esculpido co…
- `realista-bracos-ombro.js` — realista-bracos-ombro.js — o ombro do nível realista: a carcaça em garfo sobre o motor de abrir, com as duas faces, a ponte por fora e por cima, a tampa para…
- `realista-bracos-pele.js` — realista-bracos-pele.js — o que as peças do braço e da mão usam sobre uma concha de eixo y: o ponto e a normal da pele, a placa que a acompanha e o parafuso …
- `realista-bracos.js` — realista-bracos.js — a parte dos braços do nível realista: o flange que vem do tronco, a carcaça do ombro (em `realista-bracos-ombro.js`), o braço e o antebr…
- `realista-bracos.test.mjs` — O contato das mãos com a caixa do pegar: o caso bom encosta sem entrar, a mão solta não encosta as pontas e a caixa 8 mm mais larga entra nas palmas. --- def…
- `realista-conferencia.js` — realista-conferencia.js — o que a medida dos movimentos não vê: cada junta 3 graus para cada lado nas poses-chave, o curso inteiro das juntas do pescoço, que…
- `realista-conferencia.test.mjs` — As quatro conferências que a medida dos movimentos não faz no robô realista, cada uma com o defeito plantado: junta fora da pose, curso do pescoço, casca sol…
- `realista-contato.js` — realista-contato.js — quanto uma peça entra em outra de outro osso, para peças côncavas e finas. Amostra a superfície de uma (vértices e pontos a cada `PASSO…
- `realista-dedos.js` — realista-dedos.js — as poses dos dedos, em graus por junta, da raiz para a ponta: a mão solta, a que leva o medidor e a que abraça a caixa. São as da carcaça…
- `realista-detalhe.js` — realista-detalhe.js — a opção de detalhe das formas do realista. Sem ela, cada forma sai como sempre saiu. Dentro de `comDetalhe({ flecha, vinco, normais }, …
- `realista-detalhe.test.mjs` — A opção de detalhe das formas do realista e a base do nível principal: sem a opção, o realista e os dois níveis leves exportam a mesma malha de antes; com el…
- `realista-lisa-bracos.js` — realista-lisa-bracos.js — o ombro, o braço e o antebraço da carcaça lisa. O ombro é uma capa clara numa malha só: um disco grosso de beirada redonda sobre o …
- `realista-lisa-bracos.test.mjs` — Os ombros e os braços da carcaça lisa: o ombro abre e o cotovelo dobra pelo menos até onde a medida achou livre, a tampa do ombro fica à vista na volta intei…
- `realista-lisa-cabeca.js` — realista-lisa-cabeca.js — a cabeça e a gola da carcaça lisa: um casco escuro só, largo em cima e que afina até o queixo, com o rosto vazado de lado a lado. O…
- `realista-lisa-cabeca.test.mjs` — A cabeça da carcaça lisa: gira e inclina o curso inteiro sem encostar na gola nem no pescoço, a luz do rosto aparece na volta inteira, o rosto é vazado e nad…
- `realista-lisa-cintura.js` — realista-lisa-cintura.js — a cintura da carcaça lisa: uma coluna escura e fina de discos sobre o motor, que afina para cima e termina no travessão em que o p…
- `realista-lisa-maos.js` — realista-lisa-maos.js — a mão da carcaça lisa: a palma escura num corpo só, com arcos de pega em volta do polegar, e o dorso claro numa malha só, com quatro …
- `realista-lisa-maos.test.mjs` — As mãos da carcaça lisa: cada dedo dobra de um limite declarado ao outro sem bater, nada fica solto na mão e não se vê através dos nós. --- defeito: dorso, p…
- `realista-lisa-movimentos.test.mjs` — A carcaça lisa em movimento: nenhuma peça que mudou atravessa a vizinha agachada nem pegando a caixa. --- defeito: coxa ou bacia da carcaça lisa que entra na…
- `realista-lisa-pegar.test.mjs` — Pegar a caixa com a carcaça lisa passa nas medidas de peso nos pés, de palma e de reserva das juntas. --- defeito: pele da carcaça lisa que muda a palma ou a…
- `realista-lisa-peito.js` — realista-lisa-peito.js — o tronco da carcaça lisa: uma casca clara só na frente, larga e quase reta até embaixo, com a mudança de plano num arco raso; os fla…
- `realista-lisa-peito.test.mjs` — O tronco da carcaça lisa: o peito, as costas e os flancos não encostam no braço, de pé nem pegando a caixa, e a sombra das duas cascas é igual dos dois lados…
- `realista-lisa-pele.js` — realista-lisa-pele.js — a pele dos membros da carcaça lisa por anéis: os pontos espalhados numa curva, a pilha de anéis numa malha fechada e a pele que envol…
- `realista-lisa-pernas.js` — realista-lisa-pernas.js — o joelho, a canela e o pé da carcaça lisa. Por fora do joelho, a canela sobe numa face clara com a tampa rente; por dentro, o tambo…
- `realista-lisa-pernas.test.mjs` — As pernas da carcaça lisa: o joelho e o tornozelo dobram o que os movimentos pedem, com reserva, nada fica solto e a sola apoia no chão. --- defeito: coxa, c…
- `realista-lisa-quadril.js` — realista-lisa-quadril.js — o quadril da carcaça lisa: a bacia num bloco escuro, estreito entre as pernas e aberto em cima, e a coxa numa peça clara contínua …
- `realista-lisa.js` — realista-lisa.js — a carcaça lisa do nível realista, opção declarada sobre os mesmos ossos: volumes contínuos e claros nos membros, com as juntas e a bacia e…
- `realista-lisa.test.mjs` — A carcaça lisa do nível realista: veste os mesmos ossos da de placas, fecha cada peça dentro da cota e deixa o disco do quadril à vista na volta inteira. ---…
- `realista-movimento.test.mjs` — O robô realista em movimento: nada atravessa em repouso, com a mão solta nem em instantes do andar, do virar e do agachar, e a mesma medida acha a peça que a…
- `realista-nivel-celular.js` — realista-nivel-celular.js — o robô realista no nível de celular, e de longe no computador: os 24 ossos comuns, um motor por eixo de 4 a 10 lados e cada volum…
- `realista-nivel-celular.test.mjs` — O nível de celular do robô realista: os 24 ossos comuns, um motor por eixo no lugar do realista, o teto de triângulos e vértices, nenhuma peça em outra nem s…
- `realista-nivel-perto-abaixado.test.mjs` — realista-nivel-perto-abaixado.test.mjs — a peça contra peça do nível de computador ao agachar, pegar, medir e desligar. --- defeito: peça de um osso que entr…
- `realista-nivel-perto-bracos.js` — realista-nivel-perto-bracos.js — os braços e as mãos do nível de computador: ombro em garfo com os discos, braço, cotovelo, antebraço e a mão de um osso só, …
- `realista-nivel-perto-formas.js` — realista-nivel-perto-formas.js — as formas de poucas seções do nível de computador: casca entre anéis, cilindro, chapa de contorno, tubo, arco com espessura …
- `realista-nivel-perto-luz.test.mjs` — realista-nivel-perto-luz.test.mjs — a luz sobre as poucas faces do nível de computador: a normal de canto não depende da diagonal do quadrilátero, e a face d…
- `realista-nivel-perto-pernas.js` — realista-nivel-perto-pernas.js — a bacia e as pernas do nível de computador, com as tabelas de medida do realista em poucas seções: bacia, motores do quadril…
- `realista-nivel-perto-tronco.js` — realista-nivel-perto-tronco.js — a cintura, o tronco, o pescoço e a cabeça do nível de computador, sobre as mesmas superfícies do realista: peito em V com a …
- `realista-nivel-perto.js` — realista-nivel-perto.js — o nível de computador do robô realista, visto de perto: os 24 ossos comuns, os 23 motores no lugar do arranjo com poucos lados e os…
- `realista-nivel-perto.test.mjs` — O nível de computador do robô realista: os 24 ossos comuns, até 4.500 triângulos, 5.400 vértices no arquivo e três materiais, peças fechadas num osso só, sem…
- `realista-nivel-principal-bracos-mao.js` — realista-nivel-principal-bracos-mao.js — a mão do nível principal: os cinco dedos de três falanges de oito lados, com a junta em tambor embutido na largura d…
- `realista-nivel-principal-bracos.js` — realista-nivel-principal-bracos.js — os braços e as mãos do nível principal, em até 6.100 triângulos nos dois lados. Peças próprias sobre as medidas e as seç…
- `realista-nivel-principal-bracos.test.mjs` — Os braços e as mãos do nível principal: cabem em 6.100 triângulos e 1,1 vértice por triângulo, cada peça é fechada e virada para fora, nenhuma casca fica sol…
- `realista-nivel-principal-contato-abaixando.test.mjs` — A peça contra peça do nível principal ao agachar, no fim do giro de cada junta; os 60 quadros por movimento ficam com a medida à mão. --- defeito: peça de um…
- `realista-nivel-principal-contato-andando-2.test.mjs` — A peça contra peça do nível principal ao andar, no fim do giro de cada junta, nos instantes ímpares; os pares ficam em `...-andando`, e os 60 quadros por mov…
- `realista-nivel-principal-contato-andando.test.mjs` — A peça contra peça do nível principal ao andar, no fim do giro de cada junta, nos instantes pares; os ímpares ficam em `...-andando-2`, e os 60 quadros por m…
- `realista-nivel-principal-contato-desligando.test.mjs` — A peça contra peça do nível principal ao desligar, no fim do giro de cada junta; os 60 quadros por movimento ficam com a medida à mão. --- defeito: peça de u…
- `realista-nivel-principal-contato-devagar-2.test.mjs` — A peça contra peça do nível principal ao andar devagar, no fim do giro de cada junta, nos instantes ímpares; os pares ficam em `...-devagar`, e os 60 quadros…
- `realista-nivel-principal-contato-devagar.test.mjs` — A peça contra peça do nível principal ao andar devagar, no fim do giro de cada junta, nos instantes pares; os ímpares ficam em `...-devagar-2`, e os 60 quadr…
- `realista-nivel-principal-contato-medindo.test.mjs` — A peça contra peça do nível principal parado e ao medir, no fim do giro de cada junta; os 60 quadros por movimento ficam com a medida à mão. --- defeito: peç…
- `realista-nivel-principal-contato-pegando.test.mjs` — A peça contra peça do nível principal ao pegar a caixa, no fim do giro de cada junta; os 60 quadros por movimento ficam com a medida à mão. --- defeito: peça…
- `realista-nivel-principal-contato-virando-2.test.mjs` — A peça contra peça do nível principal ao virar, no fim do giro de cada junta, nos instantes ímpares; os pares ficam em `...-virando`, e os 60 quadros por mov…
- `realista-nivel-principal-contato-virando.test.mjs` — A peça contra peça do nível principal ao virar, no fim do giro de cada junta, nos instantes pares; os ímpares ficam em `...-virando-2`, e os 60 quadros por m…
- `realista-nivel-principal-inteiro.test.mjs` — O nível principal inteiro: sem casca solta nem vão nas emendas, sem quina na diagonal de um quadrilátero, com a face de motor à vista iluminada pela própria …
- `realista-nivel-principal-motores.js` — realista-nivel-principal-motores.js — os 23 motores do nível principal, no lugar e com as medidas dos do realista, com 16 a 24 lados. O que o realista tem e …
- `realista-nivel-principal-pernas-formas.js` — realista-nivel-principal-pernas-formas.js — as formas de que as pernas do nível principal são feitas: o torno de poucos lados, o anel oval de um loft, a varr…
- `realista-nivel-principal-pernas.js` — realista-nivel-principal-pernas.js — a bacia, as pernas e os pés do nível principal, em até 5.700 triângulos, com as tabelas de medida do realista em poucas …
- `realista-nivel-principal-pernas.test.mjs` — A bacia, as pernas e os pés do nível principal: até 5.700 triângulos e 1,1 vértice por triângulo, peças fechadas e viradas para fora, dentro da caixa do osso…
- `realista-nivel-principal-reducao.js` — realista-nivel-principal-reducao.js — o ponto de partida do nível principal: as peças de uma parte do realista, feitas com a opção de detalhe, menos as miúda…
- `realista-nivel-principal-tronco-cabeca.js` — realista-nivel-principal-tronco-cabeca.js — o pescoço e a cabeça do nível principal, nas medidas de `realista-tronco-cabeca.js`, com as formas enxutas. Os pa…
- `realista-nivel-principal-tronco-corpo.js` — realista-nivel-principal-tronco-corpo.js — a cintura, o peito, os flancos e as costas do nível principal, nas medidas de `realista-tronco*.js`, com as formas…
- `realista-nivel-principal-tronco-formas.js` — realista-nivel-principal-tronco-formas.js — as formas enxutas do tronco e da cabeça do nível principal. A normal de cada ponto vem da superfície que a peça c…
- `realista-nivel-principal-tronco.js` — realista-nivel-principal-tronco.js — o tronco com a cintura, o pescoço e a cabeça do nível principal, em até 5.200 triângulos. Este arquivo tem um dono só. A…
- `realista-nivel-principal-tronco.test.mjs` — O tronco do nível principal, com a cintura, o pescoço e a cabeça: cabe em 5.200 triângulos e 1,1 vértice por triângulo, cada peça tem o osso, o material e as…
- `realista-nivel-principal.js` — realista-nivel-principal.js — o nível principal do robô realista: o personagem de um jogo de computador, visto de perto. Os 56 ossos, os oito movimentos e as…
- `realista-partes.js` — realista-partes.js — o que as três partes do nível realista têm em comum: a gola sob um motor de giro e o lado direito, que é o espelho do esquerdo no osso d…
- `realista-pernas-loft.js` — realista-pernas-loft.js — duas superfícies que as pernas usam e a caixa de ferramentas não tem: o loft de voltas ovais com quatro meias medidas, que dá perfi…
- `realista-pernas-pecas.js` — realista-pernas-pecas.js — as peças repetidas das pernas do nível realista: o parafuso de cabeça sextavada no rebaixo e o ponto e a placa sobre a volta oval …
- `realista-pernas.js` — realista-pernas.js — a bacia e as pernas do nível realista: a bacia compacta com o flange no alto e o miolo que abriga os motores de inclinar, o bloco de cad…
- `realista-solidos.js` — realista-solidos.js — a caixa de ferramentas de superfície do nível realista: concha lofteada com cantos e bordas arredondados, contorno livre, garfo, tampa,…
- `realista-tronco-cabeca.js` — realista-tronco-cabeca.js — o pescoço e a cabeça do realista. O pescoço é uma coluna só, que sai de um colar em curva no alto do tronco e leva o tambor do ei…
- `realista-tronco-casca.js` — realista-tronco-casca.js — a superfície em que o tronco e a cabeça do nível realista são desenhados: um loft de seções de cantos redondos, e placas fechadas …
- `realista-tronco-costas.js` — realista-tronco-costas.js — as costas do tronco realista sobre a casca do peito: duas omoplatas de cada lado de uma coluna escura com travessas, as ventilaçõ…
- `realista-tronco-pecas.js` — realista-tronco-pecas.js — as ferragens que o tronco, o pescoço e a cabeça do nível realista repetem: cilindro, anel, parafuso com sextavado num rebaixo, fio…
- `realista-tronco-peito.js` — realista-tronco-peito.js — o peito e os flancos do tronco realista, em cascas curvas sobre uma superfície só: o peitoral, que avança sobre a casca das costel…
- `realista-tronco.js` — realista-tronco.js — o tronco do nível realista, com o pescoço e a cabeça. O tronco é um miolo preto sob cascas curvas, com os colares dos motores de ombro, …
- `realista.js` — realista.js — o robô realista montado: os 24 ossos comuns mais os do pescoço e dos dedos, os motores do arranjo, as três partes, a mão relaxada como pose e o…
- `realista.test.mjs` — O nível realista do robô: os 24 ossos comuns com os do pescoço e dos dedos depois, um motor por eixo, peças fechadas dentro do teto, cada parte na cota dela,…
- `reparticao.js` — reparticao.js — o clipe do esqueleto de controle repartido em um giro por motor, e a conferência: o giro que os eixos dos motores não explicam e a diferença …
- `robo.js` — robo.js — a ficha levada ao robô: os dois esqueletos, os blocos e cada movimento resolvido, medido e repartido em motores.
- `virar.js` — virar.js — 45 graus para a esquerda em dois passos, quase parado em cada instante: o tronco olha primeiro, a bacia passa o peso para um pé, o outro sobe, gir…

## procedural/familias/corpo/base-2/

- `codec.js` — codec.js — a malha da base 2 em binário. A forma é resultado de meses de edição acumulada (gaiola escrita ponto a ponto, mãos, pés, cabeça e reduções ajustad…
- `compleicoes.js` — compleicoes.js — as compleições da base 2 como deslocamento da mesma malha, por dois números: `gordura`, de -1 (magro) a 1 (pesado), e `musculo`, de 0 a 1 (f…
- `esqueleto.js` — esqueleto.js — o esqueleto de cada versão da base 2: o do corpo de hoje mais os ossos auxiliares da versão. O auxiliar leva uma fração da dobra (`giro`) e da…
- `forma.js` — forma.js — leva uma forma parada nova da versão alta da base 2 às três versões. A alta recebe a forma e a malha dela, com os pesos de partida (as juntas saem…
- `index.js` — index.js — o construtor da base 2, a segunda base da família de corpos. A primeira (tubos, `corpo.js`) não muda.
- `partes.js` — partes.js — a que assunto cada ponto pertence (tronco, membros, cabeça, mão, pé), pelo osso que mais pesa nele. Serve para trocar a forma de uma parte só.
- `versoes.js` — versoes.js — a versão da base 2 e o que cada uma das três formas é: alta (forma detalhada), intermediária e leve. `pesar` é o passo de peso aplicado aos dado…

## procedural/familias/corpo/base-2/pesos/

- `contato.js` — contato.js — a prega por dentro do joelho e do cotovelo. Onde a pele passaria do plano do meio da dobra, o alvo é o próprio plano (a carne achata e encosta),…
- `curvas.js` — curvas.js — as passagens lisas de que os pesos das juntas são feitos.
- `juntas.js` — juntas.js — os pesos de cada junta da versão alta, na ordem em que valem, por cima dos pesos de partida que vêm nos dados. É o ponto de troca dos pesos da ba…
- `membros.js` — membros.js — joelho e cotovelo como campo liso, sem ajuste ponto a ponto. Cada ponto acompanha uma fração do giro da junta, de 0 (osso de cima) a 1 (osso de …
- `tronco.js` — tronco.js — onde o tronco encontra os membros: o ombro, o flanco da axila e o quadril por trás. Só o lado esquerdo é calculado, menos o fundo entre as pernas.

## procedural/familias/corrente/

- `composicoes.js` — composicoes.js — a composição da família `corrente`: para cada um dos quatro trechos (reto de cima, volta da roda 2, reto de baixo e volta da roda 1), o rolo…
- `derivar.js` — derivar.js — dos parâmetros da corrente (milímetro) à chamada de composição (metro).
- `geometria.js` — geometria.js — a corrente de rolos fechada em volta de duas rodas dentadas, em milímetro.
- `index.js` — index.js — a família `corrente`: a corrente de rolos simples da ISO 606, série B, fechada em volta de duas rodas dentadas, com rolos, pinos e placas internas…
- `tabela.js` — tabela.js — a corrente de rolos simples da ISO 606, série B, em milímetro: passo, diâmetro do rolo, largura entre as placas internas, diâmetro do pino, altur…
- `transmissao.js` — transmissao.js — a transmissão por corrente: as duas rodas dentadas da família `roda-dentada` e a corrente da família `corrente` entre elas, com a distância …

## procedural/familias/cremalheira/

- `composicoes.js` — composicoes.js — a composição da família `cremalheira`: a barra é uma `extrusao` do retângulo em [x, z], ao longo de y; o vão de um dente é outra `extrusao`,…
- `cremalheira.test.mjs` — cremalheira.test.mjs — a família `cremalheira`: cada perfil sai numa parte só e sem órfão, a barra tem dentes × passo de comprimento, a cabeça 1 módulo acima…
- `derivar.js` — derivar.js — dos parâmetros da cremalheira (milímetro) à chamada de composição (metro).
- `geometria.js` — geometria.js — as medidas de uma cremalheira da família `cremalheira`, em milímetro.
- `index.js` — index.js — a família `cremalheira`: a cremalheira reta pelo perfil de referência da ISO 53, que engrena com a engrenagem reta de mesmo módulo. `chamar(CREMAL…

## procedural/familias/dobradica/

- `composicoes.js` — composicoes.js — as composições procedurais da família `dobradica`, geradas por laço porque o número de nós e de furos muda a quantidade de passos e a compos…
- `derivar.js` — derivar.js — dos parâmetros da dobradiça (milímetro) à chamada de composição (metro).
- `dobradica.test.mjs` — dobradica.test.mjs — a família `dobradica`: contrato, recusas, geometria medida contra a conta, a montagem v5 que ela gera (resolvida pelo resolvedor real) e…
- `geometria.js` — geometria.js — as medidas da dobradiça de abas a partir dos parâmetros da família, em metro.
- `index.js` — index.js — a família `dobradica` carregada: o contrato `familia.json`, as composições, o `derivar` e o gerador da montagem v5. A família é o objeto de `defin…
- `montagem.js` — montagem.js — a mini-montagem v5 que a família gera: o pino e as duas folhas como peças soltas, ligadas por uma articulação de revolução com o curso declarad…

## procedural/familias/elo-entre-juntas/

- `chapa.js` — chapa.js — a chapa reta do elo entre juntas (`forma` 2), em milímetro: uma placa de espessura uniforme presa pela face às flanges das duas juntas, no lugar d…
- `composicoes.js` — composicoes.js — a composição da família `elo-entre-juntas`: a carenagem oca do elo (o `loft` de fora menos o `loft` da cavidade, os dois calculados no `deri…
- `derivar.js` — derivar.js — dos parâmetros do elo (milímetro) à chamada de composição (metro): as seções do `loft` de fora e da cavidade, que vêm da casca pela receita (`pa…
- `elo-com-curva-dupla.test.mjs` — elo-com-curva-dupla.test.mjs — o elo com curva também na boca A (`desvioA`, `azimuteA`): com desvioA zero é o elo de antes, bit a bit; o caminho é arco, trec…
- `elo-com-desvio-forma.test.mjs` — elo-com-desvio-forma.test.mjs — o elo curvo: a boca B no ponto e na direção do caminho, a parede na espessura pedida também na curva e a elíptica de 431 mm a…
- `elo-com-desvio-secoes.test.mjs` — elo-com-desvio-secoes.test.mjs — o elo curvo das três seções (elíptica, redonda e de cantos arredondados), em azimutes diferentes, sem órfão, lasca nem porta…
- `elo-com-desvio.test.mjs` — elo-com-desvio.test.mjs — a família `elo-entre-juntas` com o eixo em curva (`desvio`, `azimute`, `deslocamentoLateral`): o desvio zero é o elo reto de antes,…
- `elo-de-chapa.test.mjs` — elo-de-chapa.test.mjs — a chapa reta da família `elo-entre-juntas` (`forma` 2): a pista de espessura uniforme, de pontas arredondadas em volta de cada boca, …
- `elo-entre-juntas.test.mjs` — elo-entre-juntas.test.mjs — a família `elo-entre-juntas`: cada seção sai com a parte `elo` num pedaço só, sem órfão, a mesma malha em duas chamadas, a parede…
- `geometria.js` — geometria.js — o elo entre duas juntas em milímetro, com o eixo do elo em y: a boca A em y = 0 e a boca B em y = comprimento.
- `index.js` — index.js — a família `elo-entre-juntas`: a carenagem oca do membro de um robô, de uma flange de atuador de junta à outra, por seção (elíptica, redonda ou de …
- `medidas-do-elo-com-desvio.mjs` — medidas-do-elo-com-desvio.mjs — o que os testes do elo com desvio compartilham: a família, a execução, o hash da malha e a espessura da parede da casca medid…
- `tabela.js` — tabela.js — os parâmetros do elo entre juntas a partir das flanges que ele liga, em milímetro.

## procedural/familias/engrenagem/

- `composicoes.js` — composicoes.js — as composições da família `engrenagem`, uma por número de pontos do vão: a reta (vão evolvente) e a catraca (vão de dente de serra). O corpo…
- `derivar.js` — derivar.js — dos parâmetros da engrenagem (milímetro) à chamada de composição (metro). O tipo escolhe a composição.
- `engrenagem.test.mjs` — engrenagem.test.mjs — a família `engrenagem`: cada perfil sai numa parte só e sem órfão, a reta tem os diâmetros de cabeça e de pé da ISO 53 e o dente com me…
- `engrenamento.js` — engrenamento.js — o par de engrenagens retas da família e o pinhão com a cremalheira, em milímetro e graus.
- `geometria.js` — geometria.js — as medidas de uma engrenagem da família `engrenagem`, em milímetro, a partir dos parâmetros.
- `index.js` — index.js — a família `engrenagem`: a engrenagem reta de dente evolvente pelo perfil de referência da ISO 53 e a catraca de dente de serra, com cubo e furo. `…

## procedural/familias/estante/

- `composicoes.js` — composicoes.js — as composições da família `estante`, uma por quantidade de partes: a composição chama a operação da família uma vez e nomeia cada parte pelo…
- `derivar.js` — derivar.js — a chamada da composição da estante: os parâmetros vão em milímetro, como vieram, e a operação da família os converte. Cada parte leva o nome e o…
- `estante.js` — estante.js — dos parâmetros da família às partes da estante, em milímetro: x na largura, com o meio em zero, y para cima, com o chão em zero, e z com as cost…
- `estante.test.mjs` — A família `estante`: as estantes e prateleiras do jogo refeitas por perfil, com medida, triângulos, alturas dos níveis, malha, apoio, nomes e o .glb. ---
- `extensao.js` — extensao.js — a operação `estante`, que a família traz: emite os lados, o topo, o fundo, a base, os níveis e as bordas, com cada parte numa malha fechada, em…
- `index.js` — index.js — a família `estante`: estante e prateleira abertas, de laterais inteiras ou de montantes, com cada parte nomeada para a receita dar o material.

## procedural/familias/esteira/

- `composicoes.js` — composicoes.js — a composição da família `esteira`: para cada um dos quatro trechos, a bucha por `lathe` em y, os dois trilhos e a sapata por `extrusao` em y…
- `derivar.js` — derivar.js — dos parâmetros da esteira (milímetro) à chamada de composição (metro). O vão do dente da motriz sai girado para cair na primeira bucha do enrola…
- `esteira.test.mjs` — esteira.test.mjs — a família `esteira`: cada passo da tabela fecha em volta da motriz e da guia sem órfão; as buchas, as sapatas, a guia e os roletes só enco…
- `geometria.js` — geometria.js — a esteira de sapatas em volta da roda motriz e da roda guia, com os roletes por baixo, em milímetro.
- `index.js` — index.js — a família `esteira`: a esteira de sapatas de aço em volta da roda motriz (com o dente da roda dentada da ISO 606) e da roda guia, com os roletes p…
- `tabela.js` — tabela.js — a esteira de sapatas de aço, por passo, em milímetro. Não há norma pública de esteira de trator; os valores são regra da família, na proporção da…

## procedural/familias/estofado/

- `composicoes.js` — composicoes.js — as composições da família `estofado`, uma por conjunto de partes, porque a composição v1 só substitui valores. Cada uma chama a operação da …
- `derivar.js` — derivar.js — a chamada da composição do estofado: os parâmetros vão em milímetro, como vieram, e a operação da família os converte. Cada parte leva o raio qu…
- `estofado.js` — estofado.js — dos parâmetros da família às partes do móvel, em milímetro: x na largura, com o meio em zero, y para cima, com o chão em zero, e z da parede pa…
- `estofado.test.mjs` — A família `estofado`: as peças do jogo refeitas por perfil, com medida, triângulos, malha, apoio da almofada e o .glb. --- defeito: peça fora da medida ou pe…
- `extensao.js` — extensao.js — a operação `estofado`, que a família traz: emite o sofá, a poltrona, o banco ou a almofada, com cada parte numa malha fechada, em metro. A malh…
- `formas.js` — formas.js — os corpos do estofado, em milímetro, com as faces em triângulos virados para fora: o gomo (estofado de borda redonda e face abaulada), a almofada…
- `index.js` — index.js — a família `estofado`: sofá, poltrona, banco de espera e almofada de baixa contagem, com cada parte nomeada para a receita dar o material.

## procedural/familias/exemplo/

- `exemplo.test.js` — O exemplo de peça de família que o ramo `modelar/peca/familia` entrega: ele executa, cada parte da família sai com material, o PLANO é válido e o referencial…
- `receita.js` — exemplo/receita.js — a receita mínima de uma peça que sai de uma família, para copiar.

## procedural/familias/fixador/

- `composicoes.js` — composicoes.js — as composições da família `fixador`: o parafuso de cada cabeça em cinco hastes (lisa, roscada até a cabeça e roscada só na ponta, as duas ro…
- `derivar.js` — derivar.js — dos parâmetros do fixador (milímetro) à chamada de composição (metro). A peça, a cabeça e a haste escolhem a composição.
- `fixador.test.mjs` — fixador.test.mjs — a família `fixador`: cada perfil sai sem órfão e com as partes certas, as medidas seguem a tabela ISO, a rosca cosmética chega ao diâmetro…
- `geometria.js` — geometria.js — as medidas do fixador em milímetro, a partir dos parâmetros da família e da tabela ISO.
- `index.js` — index.js — a família `fixador`: parafuso de cabeça sextavada, allen ou abaulada, porca sextavada e arruela lisa, de M3 a M24 pela tabela ISO de rosca grossa,…
- `tabela.js` — tabela.js — as medidas métricas de rosca grossa, em mm, por diâmetro nominal: passo (ISO 261), sextavado da cabeça e da porca (ISO 4017 e ISO 4032: chave s, …

## procedural/familias/fuso/

- `composicoes.js` — composicoes.js — a composição da família `fuso`: o núcleo por `lathe`, o filete por `friso` com `helice` (como a rosca do `fixador`) e a castanha flangeada p…
- `derivar.js` — derivar.js — dos parâmetros do fuso (milímetro) à chamada de composição (metro). O filete do trapezoidal tem quatro pontos e repete o último para chegar aos …
- `fuso.test.mjs` — fuso.test.mjs — a família `fuso`: cada fuso da tabela sai com o núcleo, o filete e a castanha, sem órfão; o filete cosmético assenta no núcleo como a rosca d…
- `geometria.js` — geometria.js — o fuso e a castanha, em milímetro, com o eixo em y, de 0 ao comprimento.
- `index.js` — index.js — a família `fuso`: o fuso trapezoidal (ISO 2904) e o de esferas (ISO 3408-2, só o volume de fora), com a castanha flangeada numa posição ao longo d…
- `tabela.js` — tabela.js — os fusos, em milímetro.

## procedural/familias/gabinete/

- `composicoes.js` — composicoes.js — a composição da família `gabinete`: cada metade é a extrusão em y do retângulo de cantos arredondados menos o vão de dentro; a base ganha o …
- `derivar.js` — derivar.js — dos parâmetros do gabinete (milímetro) à chamada de composição (metro).
- `gabinete.test.mjs` — gabinete.test.mjs — a família `gabinete`: cada perfil sai com a base e a tampa, cada uma num pedaço só e sem órfão; a tampa só encosta na base (borda e encai…
- `geometria.js` — geometria.js — o gabinete de plástico, em milímetro: a caixa de cantos arredondados partida em base e tampa num plano horizontal, com o encaixe entre as duas…
- `index.js` — index.js — a família `gabinete`: a caixa de equipamento de plástico, partida em base e tampa, com o encaixe entre as duas e os ressaltos para parafuso. A geo…

## procedural/familias/guia-linear/

- `composicoes.js` — composicoes.js — a composição da família `guia-linear`: o trilho por `extrusao` da seção com os furos com rebaixo tirados por `subtrair` (um `lathe` em z rep…
- `derivar.js` — derivar.js — dos parâmetros da guia (milímetro) à chamada de composição (metro).
- `geometria.js` — geometria.js — o trilho e o carro da guia linear, em milímetro.
- `guia-linear.test.mjs` — guia-linear.test.mjs — a família `guia-linear`: cada tamanho sai com o trilho e o carro, cada um num pedaço só; o carro apoia no topo do trilho só encostando…
- `index.js` — index.js — a família `guia-linear`: o trilho de perfil com a furação e o carro de esferas montado sobre ele, por tamanho (15, 20, 25 e 30). A tabela está em …
- `tabela.js` — tabela.js — a guia linear de esferas de perfil, por tamanho, em milímetro.

## procedural/familias/mesa/

- `composicoes.js` — composicoes.js — as composições da família `mesa`, uma por conjunto de partes que os parâmetros alcançam, porque a composição v1 só substitui valores. Cada u…
- `derivar.js` — derivar.js — a chamada da composição da mesa: os parâmetros vão em milímetro, como vieram, e a operação da família os converte. Cada parte leva o raio que a …
- `extensao.js` — extensao.js — a operação `mesa`, que a família traz: emite o tampo, o apoio e o gaveteiro, com cada parte numa malha fechada, em metro. A malha sai pronta po…
- `index.js` — index.js — a família `mesa`: mesa de jantar, de centro, de reunião, de trabalho e escrivaninha de baixa contagem, com cada parte nomeada para a receita dar o…
- `mesa.js` — A família `mesa`: dos parâmetros da família às partes do móvel, em milímetro: x na largura, com o meio em zero, y para cima, com o chão em zero, e z com o me…
- `mesa.test.mjs` — A família `mesa`: as mesas e escrivaninhas do jogo refeitas por perfil, com medida, triângulos, malha, ligação ao chão, nomes e o .glb. --- defeito: peça for…

## procedural/familias/mola/

- `composicoes.js` — composicoes.js — as três composições da família `mola`, uma por forma, porque a composição v1 só substitui valores e o número de passos muda com a forma (o g…
- `derivar.js` — derivar.js — dos parâmetros da mola (milímetro) à chamada de composição (metro). A forma escolhe a composição.
- `geometria.js` — geometria.js — as medidas da mola em milímetro, a partir dos parâmetros da família.
- `index.js` — index.js — a família `mola`: mola de compressão, de tração com ganchos e de torção com braços, varrida ao longo do caminho helicoidal do núcleo. `chamar(MOLA…
- `mola.test.mjs` — mola.test.mjs — a família `mola`: as três formas saem com as partes certas e sem órfão, a compressão ocupa o comprimento livre com as pontas encostadas, e as…

## procedural/familias/movel-de-caixa/

- `composicoes.js` — composicoes.js — as composições procedurais da família `movel-de-caixa`.
- `derivar.js` — derivar.js — dos parâmetros do móvel de caixa (milímetro) à chamada de composição (metro).
- `geometria.js` — geometria.js — as medidas do móvel de caixa a partir dos parâmetros da família, em milímetro.
- `index.js` — index.js — a família `movel-de-caixa` carregada: o contrato `familia.json`, as composições, o `derivar` e o gerador da montagem v5. A família é o objeto de `…
- `montagem.js` — montagem.js — a montagem v5 que a família gera: o corpo, as portas, as gavetas e os guias e as duas metades de cada dobradiça como peças soltas, com uma arti…
- `movel-de-caixa.test.mjs` — movel-de-caixa.test.mjs — a família `movel-de-caixa`: contrato, recusas, os perfis, o roupeiro como antes, a malha medida contra as contas (zonas, frentes em…

## procedural/familias/perfil-estrutural/

- `composicoes.js` — composicoes.js — as composições da família `perfil-estrutural`: a seção extrudada em y, com o furo central no alumínio, e um ou dois prismas triangulares ext…
- `derivar.js` — derivar.js — dos parâmetros do perfil (milímetro) à chamada de composição (metro). O tipo e o corte escolhem a composição.
- `geometria.js` — geometria.js — a seção e o comprimento do perfil estrutural, em milímetro.
- `index.js` — index.js — a família `perfil-estrutural`: o perfil I e H (IPE, HE A), o U (UPN) e o alumínio ranhurado, reto ou com corte a 45° nas pontas. A tabela de norma…
- `perfil-estrutural.test.mjs` — perfil-estrutural.test.mjs — a família `perfil-estrutural`: cada perfil da tabela sai num pedaço só; a área da seção do IPE, do HE A e do UPN bate com a mass…
- `tabela.js` — tabela.js — os perfis estruturais da série europeia, em milímetro: altura h, largura b, alma tw, aba tf, raio de concordância r (e, no U, o raio da ponta da …

## procedural/familias/polia-e-correia/

- `composicoes.js` — composicoes.js — as composições da família `polia-e-correia`, uma por número de pontos do perfil, porque a composição v1 só substitui valores: a dentada de v…
- `correia.js` — correia.js — a correia dentada fechada em volta de duas polias dentadas da família, em milímetro, e os passos que a desenham, em metro.
- `derivar.js` — derivar.js — dos parâmetros da polia (milímetro) à chamada de composição (metro). O tipo, as flanges e os canais escolhem a composição.
- `geometria.js` — geometria.js — as medidas de uma polia da família `polia-e-correia`, em milímetro, a partir dos parâmetros.
- `index.js` — index.js — a família `polia-e-correia`: polia dentada (GT2, HTD 3M, HTD 5M e T5), em V (Z, A e B, de um a quatro canais) e lisa, com cubo e furo. `chamar(POL…
- `polia-e-correia.test.mjs` — polia-e-correia.test.mjs — a família `polia-e-correia`: cada perfil sai numa parte só e sem órfão, a dentada tem o externo e a raiz que o passo e os dentes p…

## procedural/familias/porta-e-vao/

- `composicoes.js` — composicoes.js — as composições da família `porta-e-vao`, uma por quantidade de partes: o nome, o raio e o sombreado de cada parte entram como argumento, por…
- `derivar.js` — derivar.js — a chamada da composição da porta: os parâmetros vão em milímetro, como vieram, e a operação da família os converte. Cada parte leva o nome, o so…
- `extensao.js` — extensao.js — a operação `porta`, que a família traz: emite a folha ou o marco, com cada parte numa malha fechada, em metro. A malha sai pronta para que uma …
- `index.js` — index.js — a família `porta-e-vao`: folha de porta de correr ou de abrir e marco do vão, de baixa contagem, com cada parte nomeada para a receita dar o mater…
- `porta-e-vao.test.mjs` — A família `porta-e-vao`: as folhas e os marcos do jogo refeitos por perfil, com a origem, os triângulos, a malha, o par fechado e o .glb. --- defeito: folha …
- `porta.js` — porta.js — dos parâmetros da família às partes da folha ou do marco, em milímetro: x para a direita de quem olha a frente, y para cima e z para a frente. A o…

## procedural/familias/roda-dentada/

- `composicoes.js` — composicoes.js — a composição da família `roda-dentada`: a coroa por `lathe` da seção com o furo e o cubo, e o vão de um dente por `extrusao` em [x, z], repe…
- `derivar.js` — derivar.js — dos parâmetros da roda dentada (milímetro) à chamada de composição (metro).
- `geometria.js` — geometria.js — a roda dentada de corrente de rolos pela forma de dente da ISO 606, em milímetro, com o eixo em y.
- `index.js` — index.js — a família `roda-dentada`: a roda dentada simples de corrente de rolos com a forma de dente da ISO 606, série B europeia (06B a 16B), com o cubo e …
- `roda-dentada.test.mjs` — roda-dentada.test.mjs — a família `roda-dentada`: cada corrente da tabela, de 9 a 80 dentes, sai num pedaço só e sem órfão; o diâmetro de raiz é d − 2 ri da …
- `tabela.js` — tabela.js — as correntes de rolos simples da ISO 606, série B europeia, em milímetro: passo p, diâmetro do rolo d1 e largura entre as placas internas b1, lid…

## procedural/familias/roda-pneu/

- `composicoes.js` — composicoes.js — as composições da família `roda-pneu`: a roda de disco e as duas raiadas, cada uma com a banda lisa ou com relevo.
- `derivar.js` — derivar.js — dos parâmetros da família `roda-pneu` (o diâmetro em milímetro, as medidas em proporção do diâmetro, as contagens em contagem) aos argumentos da…
- `index.js` — index.js — a família `roda-pneu` carregada: o contrato `familia.json`, as composições e o `derivar`. O registro do produto (`procedural/familias/index.js`) i…
- `roda-pneu.test.js` — roda-pneu.test.js — a família `roda-pneu` medida na malha. As quatro partes (pneu, aro, cubo, disco) e o volume de cada uma contra a fórmula; a banda (pneumá…

## procedural/familias/rolamento/

- `composicoes.js` — composicoes.js — as composições da família `rolamento`: cada peça (anel externo, anel interno, esferas e, na forma 3, o mancal) é uma lista de sólidos tornea…
- `derivar.js` — derivar.js — dos parâmetros do rolamento (milímetro) à chamada de composição (metro). A forma escolhe a composição.
- `geometria.js` — geometria.js — o rolamento rígido de esferas e o mancal de pedestal, em milímetro, com o eixo do rolamento em y, de 0 à largura B.
- `index.js` — index.js — a família `rolamento`: o rolamento rígido de esferas das séries 60 e 62, aberto, vedado ou alojado no mancal de pedestal. A tabela está em `tabela…
- `rolamento.test.mjs` — rolamento.test.mjs — a família `rolamento`: cada designação da tabela sai com os dois anéis e as esferas, sem órfão; as esferas ficam soltas na folga das pis…
- `tabela.js` — tabela.js — o rolamento rígido de uma carreira de esferas das séries 60 e 62, em milímetro: furo d, diâmetro externo D, largura B e chanfro mínimo r.

## procedural/familias/superficie-aerodinamica/

- `composicoes.js` — composicoes.js — as composições da família `superficie-aerodinamica`: a superfície (semi ou inteira, com ou sem comando) e a hélice.
- `derivar.js` — derivar.js — dos parâmetros da família `superficie-aerodinamica` (a envergadura em milímetro, as medidas em proporção da envergadura, os ângulos em graus, as…
- `geometria.js` — geometria.js — a superfície aerodinâmica em seções, em metro e em graus.
- `index.js` — index.js — a família `superficie-aerodinamica` carregada: o contrato `familia.json`, as composições e o `derivar`. O registro do produto (`procedural/familia…
- `superficie-aerodinamica.test.js` — superficie-aerodinamica.test.js — a família `superficie-aerodinamica` medida na malha e nos argumentos que o `derivar` entrega. O perfil NACA (o bordo de fug…
- `superficie.js` — superficie.js — as seções do `loft` de uma superfície aerodinâmica: a parte fixa, o comando de cada lado e as portas, em metro.

## procedural/familias/tecido/

- `apoio.js` — apoio.js — a peça pousada sobre outras: `apoio` diz se ela fica em pé onde está e `assentar` a pousa no lugar que a segura, em milímetro. As malhas são fecha…
- `apoio.test.mjs` — O apoio da peça pousada: acusa a que fica no ar ou só de um lado, e pousa o rolo no vão entre os de baixo. --- defeito: peça que não toca em nada embaixo, ou…
- `composicoes.js` — composicoes.js — a composição da família `tecido`: o pano pela operação da família, a parte `pano`, o sombreado macio e o sólido dela. A parte é achada por u…
- `conferir-forma.mjs` — conferir-forma.mjs — a conferência de um pano pronto, usada pelos testes da família: malha fechada, para fora, sem cruzar, fora do móvel, dentro do teto e, q…
- `derivar.js` — derivar.js — a chamada da composição do pano: os parâmetros vão como vieram, em milímetro, e a operação da família os converte. A semente é o ponto a meio mi…
- `extensao.js` — extensao.js — a operação `panoQueCai`, que a família traz: solta o pano sobre o móvel (`vestir.js`), ou o pendura, dobra ou enrola pela conta (`formas.js`), …
- `formas.js` — formas.js — o pano que sai de conta, sem queda, em milímetro: a cortina presa nas argolas (`pender`), a toalha dobrada (`dobrar`) e a enrolada (`enrolar`). A…
- `formas.test.mjs` — A cortina, a toalha dobrada e a enrolada, que saem de conta: fechadas, para fora, sem se cruzar, no tamanho e no teto pedidos. --- defeito: pano pendurado ou…
- `index.js` — index.js — a família `tecido`: o pano solto sobre um móvel, que sai já caído numa peça só, a parte `pano`.
- `pedido.js` — pedido.js — dos parâmetros da família (`familia.json`) ao pedido do `vestir`, em milímetro. O móvel fica com o fundo em z = 0 e a frente em +z; o encosto erg…
- `queda.js` — queda.js — o pano que cai sobre um apoio, em milímetro: a grade alinhada às quinas do apoio, a queda por restrições de posição e a malha fechada com espessura.
- `receita.test.mjs` — A família `tecido` chamada por uma receita: as duas partes saem, em metro, sem cruzar uma com a outra, e a chamada recusa o que não dá. --- defeito: pano que…
- `vestir-na-cama.test.mjs` — O pano sobre a cama, as duas quedas mais demoradas, conferido por fora. --- defeito: pano que entra no móvel ou cruza com ele mesmo sem recusa, malha aberta,…
- `vestir.js` — vestir.js — o jeito simples de pôr um pano sobre um móvel, em milímetro: diz-se o móvel, quanto o pano passa de cada lado e o nível de realismo, e sai a malh…
- `vestir.test.mjs` — O pano que cai: as formas certas passam nos limites medidos por fora, e cada limite recusa a forma errada dele. --- defeito: pano que entra no móvel ou cruza…

## procedural/familias/tubulacao/

- `composicoes.js` — composicoes.js — as composições da família `tubulacao`: o trecho e o tampão por `lathe` da seção fechada, e a curva por dois `friso` de seção circular ao lon…
- `derivar.js` — derivar.js — dos parâmetros da peça de tubulação (milímetro) à chamada de composição (metro). A forma escolhe a composição.
- `geometria.js` — geometria.js — as medidas de uma peça da família `tubulacao`, em milímetro: o trecho reto, a curva e o tampão, ocos.
- `index.js` — index.js — a família `tubulacao`: o trecho reto, a curva e o tampão ocos, por diâmetro externo e parede. A rede inteira, do traçado às peças, sai de `rede.js…
- `rede.js` — rede.js — a rede de tubos de um traçado, como a lista das peças da família `tubulacao` com a pose de cada uma, em metro.
- `tabela.js` — tabela.js — as bitolas da tubulação, em milímetro, por material.
- `tracado.js` — tracado.js — a leitura e a conferência do traçado de uma rede de tubos, em milímetro.

## procedural/humanoide/

- `cilindro.prova.mjs` — cilindro.prova.mjs — a superfície de resposta conhecida dos testes: um esqueleto de três ossos e cilindros de raio dado em volta deles.
- `contas.js` — contas.js — a geometria dos formatos do humanoide: normais, raio e ponto contra triângulo e aresta, e o arredondamento que repete entre máquinas. Só lê vérti…
- `contrato.js` — contrato.js — a recusa dos formatos do humanoide: diz a camada (o formato), o campo e o valor.
- `esqueleto.js` — esqueleto.js — o que os formatos pedem do `modelar.esqueleto@1`: o sha256 dele, as direções em volta de um trecho declarado e que ossos são de cada membro.
- `ficha.js` — ficha.js — `modelar.humanoide@2`: a pessoa como dados, em medidas e sem saber que gerador a faz. A pessoa é uma ficha só, com os níveis de detalhe dentro.
- `lugar.js` — lugar.js — `modelar.lugar@1`: um ponto do esqueleto com direção, e a resposta de uma superfície sobre onde está a pele ali.
- `lugar.test.mjs` — O lugar numa superfície de resposta conhecida: o cilindro de raio dado responde o raio em qualquer direção; a peça com espessura responde por fora, o raio qu…
- `superficie.js` — superficie.js — `modelar.superficie-do-corpo@1`: a superfície de um corpo, ou de uma peça já vestida, que a roupa, o acessório e o pacote leem sem saber como…
- `superficie.test.mjs` — Os contratos defeituosos: cada um é recusado com a camada, o campo e o valor, e as superfícies certas (fechada, aberta, com espessura, com imagem que repete)…
- `vao.js` — vao.js — a menor distância entre um membro e outro numa superfície publicada: o espaço que a roupa tem na cava e entre as pernas. Mede do vértice à face, e n…

## procedural/movimentos/

- `anatomia.js` — anatomia.js — até onde vai cada junta de uma pessoa, e como medir isso no `palito-humanoide`. A conta é a de `modulos/movimento/`.
- `esqueletos.js` — esqueletos.js — os dois corpos de palitos em que os movimentos são julgados antes de existir corpo de verdade.
- `excecoes.js` — excecoes.js — o que um clipe aprovado pela pessoa passa do limite de uma medida, por clipe e osso, até o número escrito.
- `index.js` — index.js — a biblioteca de movimentos em palitos: cada grupo é um movimento que a pessoa julga, com as variantes dele.
- `marchas.js` — marchas.js — andar arrastado (1,0 m/s), andar rápido (2,5 m/s), correr atrás (3,8 m/s), perseguir (5,5 m/s) e o andar de quatro apoios.
- `poses.js` — poses.js — parado, golpe e queda, escritos como poses-chave. O golpe e a queda saem da primeira pose de `parado`.
- `vivos.js` — vivos.js — parado, andar e correr de um adulto vivo e saudável de 1,80 m, pelo mesmo cálculo de apoios e poses das marchas do zumbi.

## procedural/nucleo/

- `CLAUDE.md` — Núcleo: o que só vale nesta pasta
- `aceite.js` — aceite.js — o que a pessoa aceitou mudar numa malha sem mudar a forma parada: `{ texto, data, de, para }`, com o sha256 de cada versão da malha antes e depoi…
- `adaptador.js` — adaptador.js — projeção visual do neutro; não conhece receitas nem execução.
- `ajuste-de-curva-lisa-lisura.test.mjs` — ajuste-de-curva-lisa-lisura.test.mjs — o objetivo de lisura de `ajustarCurvaLisa` e as opções da forma (pontos esparsos, trecho mínimo, rumo fixo nas pontas)…
- `ajuste-de-curva-lisa-planta.test.mjs` — ajuste-de-curva-lisa-planta.test.mjs — a planta da lataria do carro-fastback (a TABELA da receita, só leitura, o contorno do polígono com filete da prancha) …
- `ajuste-de-curva-lisa.js` — ajuste-de-curva-lisa.js — a curva lida de pontos (da prancha, de uma imagem) ajustada a poucos trechos de curvatura monótona, com o desvio de cada ponto medido
- `ajuste-de-curva-lisa.test.mjs` — ajuste-de-curva-lisa.test.mjs — o ajuste de curva lisa em curvas analíticas conhecidas (arco, clotoide, elipse, S), limpas e com ruído de leitura, com o núme…
- `algebra-esparsa.js` — Álgebra esparsa do núcleo: a matriz simétrica montada por soma de termos, a ordenação de grau mínimo, o Cholesky esparso e a substituição. Tudo é determiníst…
- `algebra-esparsa.test.mjs` — a matriz de uma grade nx × ny com o estêncil de cinco pontos mais a diagonal, positiva definida e diagonal dominante
- `alisar-curvas.js` — alisar-curvas.js — os pontos-chave de uma curva declarada alisados pelo resíduo do ajuste polinomial local, sem mexer na forma
- `alisar-curvas.test.mjs` — alisar-curvas.test.mjs — o alisamento pelo resíduo do ajuste polinomial local: não mexe no arco, no círculo nem na parábola, tira o ruído, deixa os pontos du…
- `animacao.js` — animacao.js — animação rígida e skinning sobre lotes já adaptados.
- `aparar.test.ts` — aparar.test.ts — `aparar`: o sólido cortado pelo lado de dentro de uma chapa subdividida, a `folga` da pele de dentro dela. Mede, numa calota de gaiola de ci…
- `apoio-do-vinco.js` — apoio-do-vinco.js — o raio de uma aresta de caráter, em milímetro, convertido na distância das colunas de apoio.
- `apoio-do-vinco.test.ts` — apoio-do-vinco.test.ts — o raio em milímetro de uma aresta de caráter, convertido em colunas de apoio (apoio-do-vinco.js) e ligado ao vinco de `gaiolaPorEsta…
- `arcos-do-contorno.js` — arcos-do-contorno.js — o anel de pontos 2D simplificado, com os trechos curvos declarados trocados pelo círculo ajustado
- `arcos-do-contorno.test.mjs` — arcos-do-contorno.test.mjs — o anel simplificado com os arcos declarados no círculo ajustado: o raio sai do ruído, o anel sem arco volta igual, os trechos dã…
- `arrumacao.test.mjs` — arrumacao.test.mjs — segura a arrumação do plano "o núcleo mora num lugar só" (2026-09-22). Antes dele, os testes do núcleo moravam espalhados por `tools/` e…
- `artefatos.js` — artefatos.js — contrato neutro e procedência determinística da execução procedural.
- `artefatos.test.mjs` — artefatos-procedencia.test.mjs — prova o artefato neutro e a origem das entidades finais.
- `caminho-helicoidal.js` — caminho-helicoidal.js — os pontos e as normais de uma hélice, para o friso varrer um perfil ao longo dela.
- `casca-pela-receita.js` — casca-pela-receita.js — a casca de espessura constante de um `loft`, calculada pelas seções da receita e não pela malha.
- `casca-pela-receita.test.mjs` — casca-pela-receita.test.mjs — a casca de um `loft` com cintura, que a `casca` pela malha recusa por não ser convexo: sai fechada para dentro e para fora, com…
- `casca.js` — casca.js — casca com espessura constante de um sólido facetado: função pura sobre posições e listas de vértices.
- `casca.test.mjs` — casca.test.mjs — a extensão `casca` medida sobre a malha que ela devolve, não sobre a conta que a produz. A espessura é conferida por uma medida independente…
- `catalogo.js` — catálogo.js — projeções puras e determinísticas do registro de operações. Não executa receita, não lê arquivos e não conhece visor, MCP ou domínio.
- `catalogo.test.mjs` — catálogo-capacidades.test.mjs — R05: descoberta deriva do registro, sem tabela paralela.
- `chapa-de-contorno.js` — chapa-de-contorno.js — a chapa de espessura dada por um contorno 2D fechado, com chanfro, quina quebrada e canto arredondado por trecho
- `chapa-de-contorno.test.mjs` — chapa-de-contorno.test.mjs — a chapa de contorno em cunha, medida pelas réguas de malha (face degenerada e face fina), com a ponta fechada, o chanfro, a quin…
- `composicoes.js` — composicoes.js — subgrafos procedurais declarativos, sem estado global ou I/O.
- `composicoes.test.mjs` — composicoes-procedurais.test.mjs — R06: subgrafos declarativos e reutilizáveis.
- `concordancia-por-ponto.test.ts` — concordancia-por-ponto.test.ts — A-35: cada curva de um mesmo passo pode declarar seu próprio custo sem obrigar todas as outras a usarem o maior.
- `conformar-na-chapa-estruturas.test.mjs` — conformar-na-chapa-estruturas.test.mjs — as estruturas da chapa (o raio, a grade e as faces de cada vértice) feitas uma vez por conteúdo (plano da reconstruç…
- `conformar-na-chapa.js` — conformar-na-chapa.js — conforma peças em trilho aberto ou contorno fechado sobre a superfície real de uma malha
- `conformar-na-chapa.test.mjs` — conformar-na-chapa.test.mjs — provas numéricas de conformação sobre chapa curva sintética (trilho aberto, contorno fechado, adaptação automática à mudança de…
- `contorno.js` — contorno.js — contorno 2D puro: retângulo de cantos arredondados, recuo por meia-esquadria, área com sinal e convexidade.
- `contorno.test.mjs` — contorno.test.mjs — retângulo arredondado, recuo por meia-esquadria, área e convexidade do contorno 2D.
- `corpo-de-secao-variavel.js` — corpo-de-secao-variavel.js — o corpo fechado cuja seção (superelipse) muda ao longo de um eixo, com sulcos e tampas
- `corpo-de-secao-variavel.test.mjs` — corpo-de-secao-variavel.test.mjs — o corpo de seção variável com sulcos, medido pelas réguas de malha (face degenerada e face fina) e pelas seções dos planos.
- `corpo-por-fatias.js` — corpo-por-fatias.js — o corpo liso que passa por contornos fechados livres dados em posições ao longo de um eixo, com as pontas tampadas
- `corpo-por-fatias.test.mjs` — corpo-por-fatias.test.mjs — o corpo por fatias de contorno livre: volumes de casos de conta fechada, posições de vértice, as réguas de malha e cada recusa.
- `curva-da-gaiola.js` — curva-da-gaiola.js — a curva sobre a superfície de uma gaiola, tirada dela sem digitar coordenada
- `curva-da-gaiola.test.ts` — curva-da-gaiola.test.ts — a curva sobre a superfície da gaiola, tirada de `gaiolaPorEstacoes` e de `gaiolaPorLacos` sem digitar coordenada. A chapa em L de `…
- `curva2d.js` — curva2d.js — contorno 2D escrito por trechos (reto, arco, arco tangente, concordância e spline), puro.
- `curva2d.test.mjs` — curva2d.test.mjs — contorno 2D por trechos (reto, arco, arco tangente, concordância e spline).
- `encontro-das-faixas.js` — encontro-das-faixas.js — onde as faixas de quina arredondada de um corpo pronto acabam em ponta, saem estreitas, morrem no meio de uma face, encontram faixa …
- `encontro-das-faixas.test.mjs` — encontro-das-faixas.test.mjs — a conferência das faixas de quina arredondada num corpo pronto: calada num gabinete limpo e na união de dois, e cada um dos ci…
- `entrada.js` — oficina.js — fachada pública compatível do motor procedural. A implementação é separada por responsabilidade; esta entrada preserva o contrato usado por rece…
- `espessura.js` — espessura.js — dá espessura a uma superfície aberta e devolve o sólido fechado
- `espessura.test.mjs` — espessura.test.mjs — a espessura da superfície aberta: a função pura sobre placa, caixa aberta e tubo, o passo `subdivisao` com `espessura` (sólido fechado, …
- `executor.js` — executor.js — orquestra núcleo, adaptador e animação sem duplicar execução.
- `expressoes.js` — expressoes.js — aritmética determinística e fechada para parâmetros da Oficina. A expressão só existe em um campo numérico e sempre começa com `=`. Ela aceit…
- `expressoes.test.ts` — expressoes.test.ts — contrato da aritmética fechada de PARAMS/TOPO (O-5).
- `extensao-articulacao.test.mjs` — articulacao.test.mjs — a articulação como extensão nativa: o manifesto cabe no SDK, o contrato de uso é descobrível, o passo não emite geometria e a declaraç…
- `extensao-chapa-dobrada-origem.test.mjs` — extensao-chapa-dobrada-origem.test.mjs — a origem estrutural da chapa dobrada: com `origemId` a chapa publica as abas, as dobras, os lados de dentro e de for…
- `extensao-chapa-dobrada.test.mjs` — chapa-dobrada.test.mjs — a extensão chapa dobrada: L, U, Z e caixa aberta medidos na malha, planificado contra a conta, determinismo e recusas que dizem camp…
- `extensao-estrutura-de-barras.test.mjs` — estrutura-de-barras.test.mjs — a extensão estruturaDeBarras: quadro plano, treliça triangular, cubo de 12 barras, juntas sem fresta, comprimentos de corte, p…
- `extensoes.js` — extensoes.js — SDK nativo: manifesta, limita e combina extensões sem estado global.
- `extensoes.test.mjs` — extensoes-nativas.test.mjs — R07: SDK confinado, prova e ausência explícita.
- `faixa-da-quina.js` — faixa-da-quina.js — a medida de uma faixa de quina arredondada na malha: a largura dela, quanto afina em cada fim e contra que face, com o limite que o ajuda…
- `faixa-de-contorno-na-rede.js` — faixa-de-contorno-na-rede.js — gera anéis concêntricos de relevo (chanfro, ombro vincado, bojo suave e aba interna) para composição direta em `gaiolaPorRede`…
- `faixa-de-contorno-na-rede.test.mjs` — faixa-de-contorno-na-rede.test.mjs — testes unitários e de integração de faixaDeContornoNaRede e guardas de vão/superfície em gaiolaPorRede.
- `friso-aba-pele.test.mjs` — friso-aba-pele.test.mjs — a aba numa chapa sem espessura (fatia 3 do plano da gaiola que segue as feições). O pacote cego entrega só a pele externa da carroc…
- `friso-aba.test.mjs` — friso-aba.test.mjs — a aba que dobra a borda livre de um vão (fatia 25, item 6 do plano da carroceria por subdivisão). A chapa de referência dobra uns 90 gra…
- `friso-contato.test.mjs` — friso-contato.test.mjs — o contato declarado do gate da fatia 13 do plano da carroceria por subdivisão (e o da aba da fatia 25): na chapa curva com vão de `f…
- `friso-largura-variavel.test.mjs` — friso-largura-variavel.test.mjs — o friso com a largura (e o ângulo da aba) como função da posição ao longo da linha, por pontos nomeados, e o canto vivo em …
- `friso-refinar.test.mjs` — friso-refinar.test.mjs — a moldura que segue a curva da borda do vão na superfície limite (fatia 4c do plano do núcleo para qualquer mecanismo, atrito 4 do c…
- `friso.js` — friso.js — varredura de um perfil 2D ao longo de uma linha 3D, e a linha de uma gaiola de subdivisão refinada.
- `friso.test.mjs` — friso.test.mjs — o friso ao longo de curva: a varredura pura (volume, sólido fechado, esquadria, ponta fechada e grito da curva fechada demais), a cadeia na …
- `furo-passante.js` — furo-passante.js — os passos de um furo redondo que atravessa um sólido qualquer, com a boca sem face fina
- `furo-passante.test.mjs` — furo-passante.test.mjs — o furo passante num corpo de superfície curva subdividida, reto e oblíquo, medido pelas réguas de malha e pela distância da parede a…
- `gaiola-aneis-gota.test.mjs` — gaiola-aneis-gota.test.mjs — os anéis de gaiola no vão real de uma carroceria: a gota estreita, o recuo por lado e a abertura que é a própria borda
- `gaiola-aneis-rebaixo.test.mjs` — gaiola-aneis-rebaixo.test.mjs — o rebaixo por relevo de anel: a faixa de recuo que monta numa chapa plana de grade uniforme (os números do guia), o aviso de …
- `gaiola-aneis.js` — gaiola-aneis.js — anéis de gaiola em volta de um vão, opção da gaiola por estações
- `gaiola-aneis.test.mjs` — gaiola-aneis.test.mjs — os anéis de gaiola em volta de um vão e de um arco, na chapa curva desenhada por código
- `gaiola-captura.js` — gaiola-captura.js — a captura das gaiolas montadas durante uma chamada
- `gaiola-interpolada.js` — gaiola-interpolada.js — estações interpoladas e colunas por curva de seção, opções da gaiola por estações
- `gaiola-interpolada.test.mjs` — gaiola-interpolada.test.mjs — as opções `interpolar` e `curvas` da gaiola por estações: a interpolação monótona das colunas entre estações-chave reproduz uma…
- `gaiola-leitura.test.mjs` — gaiola-leitura.test.mjs — a leitura de imagem declarada na gaiola por estações e o peso padrão do passo `subdivisao` (fatia 2 do plano da gaiola que segue as…
- `gaiola-local.test.mjs` — gaiola-local.test.mjs — a gaiola por estações adensada só num trecho (fatia 12 do plano de carroceria por subdivisão): a região com estações parciais e colun…
- `gaiola-origem.test.mjs` — gaiola-origem.test.mjs — a gaiola por estações publica de onde vem cada ponto.
- `gaiola-por-estacoes.js` — gaiola-por-estacoes.js — monta a gaiola da operação `subdivisao` a partir de estações e colunas nomeadas
- `gaiola-por-estacoes.test.mjs` — gaiola-por-estacoes.test.mjs — o ajudante que monta a gaiola da subdivisão por estações e colunas nomeadas: faces, transições de três e cinco lados, vãos, vi…
- `gaiola-por-lacos.js` — gaiola-por-lacos.js — monta a gaiola fechada da operação `subdivisao` a partir de laços, um contorno por plano ao longo de um eixo
- `gaiola-por-lacos.test.ts` — gaiola-por-lacos.test.ts — o ajudante `gaiolaPorLacos` em peças pequenas feitas aqui: a barra da ficha, a reamostragem por trecho, a escada da tampa, a fusão…
- `gaiola-por-rede-contato.test.mjs` — gaiola-por-rede-contato.test.mjs — o contato declarado da moldura de 10 mm com a chapa por rede de curvas
- `gaiola-por-rede-emenda.test.mjs` — gaiola-por-rede-emenda.test.mjs — a emenda com continuidade declarada da gaiola por rede (`continuidade: 'G1' | 'G2'` na curva), na gaiola: as recusas, a jun…
- `gaiola-por-rede-liso.js` — gaiola-por-rede-liso.js — o miolo dos retalhos alisado pela normal, para a tangente não quebrar nas curvas compartilhadas
- `gaiola-por-rede-liso.test.mjs` — gaiola-por-rede-liso.test.mjs — o alisamento do miolo dá o MESMO resultado de antes de a montagem do sistema e o gradiente conjugado passarem a trabalhar sob…
- `gaiola-por-rede-marcas.test.mjs` — gaiola-por-rede-marcas.test.mjs — a opção `marcarCurvas` da `gaiolaPorRede` (fatia 5 do plano das ferramentas de correção de superfície): as curvas vão ao pa…
- `gaiola-por-rede-origem.test.mjs` — gaiola-por-rede-origem.test.mjs — a gaiola por rede de curvas publica de onde vem cada ponto, as entradas editáveis e a estrutura.
- `gaiola-por-rede-prova.test.mjs` — gaiola-por-rede-prova.test.mjs — o gate da fatia 2 do plano da carroceria por rede de curvas: a chapa lateral de 1000 × 600 mm
- `gaiola-por-rede.js` — gaiola-por-rede.js — monta a gaiola da operação `subdivisao` a partir de uma rede de curvas nomeadas e dos retalhos que elas fecham
- `gaiola-por-rede.test.mjs` — gaiola-por-rede.test.mjs — o ajudante que monta a gaiola da subdivisão por uma rede de curvas nomeadas e os retalhos que elas fecham
- `gaiola-varrida.js` — gaiola-varrida.js — a gaiola de uma superfície varrida: uma seção dada ao longo de um trilho dado, com estações, alargamento e recortes
- `gaiola-varrida.test.mjs` — gaiola-varrida.test.mjs — a gaiola varrida: uma régua em reta, um friso em arco com as pontas cortadas numa altura, uma seção com borda rolada e alargamento,…
- `lacos-pelas-vistas.js` — lacos-pelas-vistas.js — os laços de `gaiolaPorLacos` tirados de três vistas (a silhueta de lado, a largura por altura e a planta), e o sólido de faces planas…
- `lacos-pelas-vistas.test.mjs` — lacos-pelas-vistas.test.mjs — os laços tirados de três vistas: a ponta acompanha a planta em toda altura, a gaiola por laços os aceita e as entradas que não …
- `lacunas.js` — lacunas.js — diagnóstico e planejamento estrutural puros sobre o catálogo. Não executa receita, não grava disco e não decide promoção de capacidade.
- `lacunas.test.mjs` — lacunas-capacidade.test.mjs — R08: diagnóstico persistível e busca estrutural.
- `lados-por-desvio.test.ts` — lados-por-desvio.test.ts — A-34: a IA declara uma tolerância geométrica e o núcleo deriva a menor contagem circular, sem adivinhar números sem unidade.
- `lamina-sobre-a-superficie.js` — lamina-sobre-a-superficie.js — a lâmina de vão varrida sobre a superfície de uma chapa, com a seção perpendicular a ela
- `limpar-contorno.test.mjs` — limpar-contorno.test.mjs — `limparContorno`: tira ponto repetido e, se pedido, ponto colinear, sem mexer na entrada.
- `limpar-lascas-escala.test.mjs` — limpar-lascas-escala.test.mjs — o piso de área da limpeza segue a escala da peça, e não a da seleção (atrito 11 do RECEITA.md do sedã).
- `limpar-lascas-tiras.test.mjs` — limpar-lascas-tiras.test.mjs — `limparLascas` com a fileira de tiras paralelas.
- `limpar-lascas.js` — limpar-lascas.js — o cálculo da limpeza de lascas depois de uma booleana: função pura sobre vértices e faces, sem passo, sem Manifold e sem domínio de objeto…
- `limpar-lascas.test.ts` — limpar-lascas.test.ts — `limparLascas`: a limpeza das faces finas que uma booleana deixa. Mede, em fixtures sem domínio de objeto: (a) o cálculo puro, na pon…
- `linha-de-base-do-furo.test.ts` — canon-linha-de-base.test.ts — fotografia do furo antes de portas novas do ciclo 6: raios iguais devem conservar exatamente a geometria atual.
- `linha-de-base-do-nucleo.mjs` — Corpus sintético da R00. Cada caso dá uma entrada mínima e independente a uma capacidade do núcleo; ele congela o resultado observável, não a sua implementaç…
- `linha-de-base-do-nucleo.test.mjs` — Guarda determinismo e compatibilidade da linha de base R00 do núcleo.
- `liso-por-angulo.js` — liso-por-angulo.js — a normal suave de um canto de face, com ângulo limite.
- `liso-por-angulo.test.js` — liso-por-angulo.test.js — o valor gravado e a média filtrada por ângulo.
- `loft-aresta.test.js` — loft-aresta.test.js — a ponta do loft fecha numa linha, com malha fechada e sem leque nem triângulo dobrado.
- `manifold.js` — manifold.js — o ÚNICO ponto onde o núcleo toca a biblioteca Manifold (`manifold-3d`, WebAssembly). As booleanas (`unir`, `subtrair`, `intersectar`) ENVOLVEM …
- `medidas-com-peso.test.mjs` — medidas-com-peso.test.mjs — a medida com peso da subdivisão (fatia 11 do plano de carroceria por subdivisão).
- `memoria-da-geracao.js` — memoria-da-geracao.js — o resultado das ajudantes caras da geração dos passos guardado entre processos, pela chave do conteúdo da entrada (plano da reconstru…
- `memoria-de-execucao.js` — memoria-de-execucao.js — guarda o estado do núcleo depois de certos passos, para a receita que muda só um passo adiante não refazer os que vêm antes.
- `memoria-de-execucao.test.mjs` — memoria-de-execucao.test.mjs — a memória de execução nunca muda o resultado: o neutro com memória é igual, bit a bit, ao sem memória.
- `memoria-de-pura.js` — memoria-de-pura.js — guarda o resultado das últimas chamadas de uma função pura, para a mesma chamada não ser refeita.
- `memoria-de-pura.test.mjs` — memoria-de-pura.test.mjs — a memória das últimas chamadas de uma função pura devolve o que a função devolveria, sem refazer a conta.
- `molde-de-dentro.js` — molde-de-dentro.js — o volume que fica por dentro de uma chapa, a `folga` da pele de dentro dela: o molde com que `aparar` corta um sólido.
- `moldura-do-vao.js` — moldura-do-vao.js — a conferência geral da moldura em volta de um vão de uma chapa.
- `moldura-do-vao.test.mjs` — moldura-do-vao.test.mjs — a conferência geral da moldura em volta de um vão, sobre faixas desenhadas à mão no plano.
- `nomes-de-face.test.ts` — nomes-de-face.test.ts — os NOMES publicados por `origem` são formato salvo, e este arquivo é a única coisa que os prende à geometria.
- `normal-da-gaiola.js` — normal-da-gaiola.js — confere para onde olha a normal das faces de uma gaiola, e avisa quando ela olha para dentro
- `normal-da-gaiola.test.ts` — normal-da-gaiola.test.ts — o aviso de normal ao contrário: `fora` declarado em gaiolaPorEstacoes e o volume da gaiola fechada. Fixtures sem domínio: um paine…
- `nucleo.js` — nucleo.js — implementação única da OFICINA procedural (passo 1). Executa a lista de PASSOS de uma peça-objeto e devolve o objeto pronto pro visor. Duas camad…
- `opacidade-padrao.test.js` — opacidade-padrao.test.js — o adaptador da Oficina e o normalizador do material dão a mesma opacidade ao material transparente.
- `operador-das-medidas.test.mjs` — operador-das-medidas.test.mjs — a gaiola ajustada pelas medidas vista como transformação linear da declarada.
- `paineis-por-vaos-aba.test.mjs` — paineis-por-vaos-aba.test.mjs — a opção `aba` de `paineisPorVaos`: a borda de cada painel cortado dobra para dentro com uma perna, e o vão entre dois painéis…
- `paineis-por-vaos-curva.test.ts` — paineis-por-vaos-curva.test.ts — a linha de vão dada como curva 3D sobre a chapa (`linhas[i].curva`), que sobe a quina arredondada. A chapa é a de `fixtures/…
- `paineis-por-vaos-grande.test.ts` — paineis-por-vaos-grande.test.ts — o ajudante numa chapa de mais de 130 mil faces (lento: está em tools/testes-lentos.mjs). O que ele prova: a caixa da chapa …
- `paineis-por-vaos-separa.test.ts` — paineis-por-vaos-separa.test.ts — a prova de separação de cada linha, a curva que corre sobre a borda, o fundo da lâmina contra a pele de dentro e as mensage…
- `paineis-por-vaos-superficie.test.ts` — paineis-por-vaos-superficie.test.ts — o modo `superficie` de `paineisPorVaos`: a lâmina varrida sobre a chapa, com as paredes normais a ela. Mede, em fixture…
- `paineis-por-vaos.js` — paineis-por-vaos.js — uma chapa partida em painéis por linhas de vão desenhadas em vistas, com o vão medido ao longo da chapa
- `paineis-por-vaos.test.ts` — paineis-por-vaos.test.ts — o ajudante `paineisPorVaos` em peças de teste sem domínio: uma caixa de chapa de 1 mm com uma face a 38 graus da vista, cortada po…
- `pedacos-convexos.js` — pedacos-convexos.js — de triângulos coplanares a faces convexas.
- `pedacos-convexos.test.mjs` — pedacos-convexos.test.mjs — a fusão pelos vizinhos dá os mesmos pedaços, na mesma ordem e com o mesmo canto de partida, que a varredura que recomeçava do pri…
- `pedacos-da-divisao.js` — pedacos-da-divisao.js — os pedaços que a `divisaoPorContorno` deixa de cada face que corta, para quem lê faces por origem.
- `perfil2d.js` — perfil2d.js — perfil 2D com furos e deslocamento de contorno, sobre a CrossSection da Manifold (Clipper2).
- `perfil2d.test.mjs` — perfil2d.test.mjs — perfil 2D com furos e deslocamento de contorno sobre a CrossSection da Manifold.
- `pesos-e-clipe.test.mjs` — pesos-e-clipe.test.mjs — malha com ESQUELETO e pesos: a recusa de vértice sem peso, o peso que acompanha `extruda`, `espelha` e `unir`, a recusa de trilha em…
- `ponto-na-malha.js` — ponto-na-malha.js — o ponto mais próximo de uma malha de triângulos, com grade espacial
- `ponto-na-malha.test.mjs` — ponto-na-malha.test.mjs — o ponto mais próximo de uma malha, com a grade, dá o mesmo que a varredura de todos os triângulos.
- `ponto-nomeado.test.ts` — ponto-nomeado.test.ts — um nome pode guardar um ponto inteiro (A-8 e A-29).
- `pose-de-criacao.test.ts` — pose-de-criacao.test.ts — a prova de `em` e `eixo` nos geradores (A-4 / O-7).
- `quinas-arredondadas.js` — quinas-arredondadas.js — a quina de um corpo de faces planas arredondada por poucos planos tangentes a um cilindro, com o vértice em que três delas se encont…
- `quinas-arredondadas.test.mjs` — quinas-arredondadas.test.mjs — as quinas arredondadas de `solidoPelasVistas`, num gabinete de máquina: o raio medido na malha, a faixa que dobra com a face i…
- `rastreio-ataque.test.ts` — rastreio-ataque.test.ts — casos de ataque ao rastreio declarado do retrato ('tocados'), trazidos da revisão adversarial de 2026-11-14: booleanas coincidentes…
- `rastreio-do-retrato.test.ts` — rastreio-do-retrato.test.ts — o atalho do retrato da procedência devolve exatamente a procedência da conta completa.
- `rebaixo-por-contorno.js` — rebaixo-por-contorno.js — os passos de um rebaixo, faixa em volta ou sulco estampado num sólido sem atravessá-lo
- `rebaixo-por-contorno.test.mjs` — rebaixo-por-contorno.test.mjs — provas do ajudante rebaixoPorContorno (rebaixo fechado, faixa em volta, sulco, raio e recusas).
- `recortar-arco.test.mjs` — recortar-arco.test.mjs — `recortarArcoNoPerfil`: o arco poligonal recortado na borda de baixo do contorno, com a fusão do corte que cai perto de um vértice.
- `referencia-posicional.js` — referencia-posicional.js — A REGRA ÚNICA de "isto é referência por id posicional?", para o formato salvo da Oficina.
- `referencia-posicional.test.ts` — referencia-posicional.test.ts — prova do A-22: a regra de "isto é referência por id posicional?" é UMA SÓ, e ela distingue as duas coisas que a chave `de` ca…
- `registro.js` — registro.js — configuração explícita, determinística e sem estado global de operações.
- `registro.test.mjs` — registro-operacoes.test.mjs — prova configuração explícita e despacho determinístico da R02.
- `retrato-de-passo.test.mjs` — retrato-de-passo.test.mjs — o retrato que a procedência tira entre dois passos dá os mesmos ids mudados que a serialização direta de cada entrada, que era co…
- `selecao-geometrica.js` — selecao-geometrica.js — o seletor `onde` de `sel`: face ou aresta por propriedade geométrica.
- `selecao-geometrica.test.mjs` — selecao-geometrica.test.mjs — `sel.onde`: face e aresta por propriedade geométrica, sem identificador numérico. As expectativas vêm de contas sobre as coorde…
- `selecao-nas-edicoes.test.mjs` — selecao-nas-edicoes.test.mjs — `sel` no lugar do id em moveV, moveF, moveA, vira, mescla, pesar e filete.
- `sha256.js` — sha256.js — SHA-256 síncrono, portátil e sem dependência de Node.
- `somas-do-rastreio.js` — somas-do-rastreio.js — a soma que uma operação faz ao conjunto de ids "tocados" do passo, para o rastreio declarado do retrato (nível 'tocados' em `ESCRITA_D…
- `subdivisao-energia-de-curvatura.test.mjs` — subdivisao-energia-de-curvatura.test.mjs — a energia de variação de curvatura como regularização do ajuste das cotas com peso (`regularizacao: { tipo: 'varia…
- `subdivisao-grupos.test.ts` — subdivisao-grupos.test.ts — os grupos de faces da gaiola do passo `subdivisao` (campo `grupos`): cada grupo é uma lista de nomes de ponto, as faces dele são …
- `subdivisao-juncao.test.mjs` — subdivisao-juncao.test.mjs — a junção exata dos filhos coplanares da subdivisão, depois do último passo (plano `gaiola rala na origem`, fatia 5): a função pu…
- `subdivisao-limite-exato.test.mjs` — subdivisao-limite-exato.test.mjs — o oráculo da superfície limite (`superficieLimite`), a descendência das linhas e a medida na linha (`descendenciaDasLinhas…
- `subdivisao-ponto-repetido.test.mjs` — subdivisao-ponto-repetido.test.mjs — a recusa geral do ponto que dois passos `subdivisao` gravam sem declaração (ciclo 5 do sedã, atrito 2). O nome de ponto …
- `subdivisao.js` — subdivisao.js — superfície de subdivisão Catmull-Clark com vincos
- `subdivisao.test.mjs` — subdivisao.test.mjs — a subdivisão Catmull-Clark e a operação `subdivisao` contra a saída congelada do oráculo, com determinismo, ponto limite, interpolação,…
- `superficie-declarada.js` — superficie-declarada.js — a superfície-guia de um retalho de `gaiolaPorRede` declarada como dado, no lugar da função.
- `superficie-declarada.test.mjs` — superficie-declarada.test.mjs — a superfície-guia de `gaiolaPorRede` declarada como dado (plano da reconstrução rápida, a superfície como dado): a declaração…
- `topologia.js` — topologia.js — organizador de topologia: diz o que há de errado no traçado de uma malha, e nunca a reescreve. Até 2026-10-27 morava em `modulos/topologia/`; …
- `topologia.test.js` — topologia.test.js — cada regra é vista REPROVANDO um defeito construído de propósito, e APROVANDO a malha sã correspondente.
- `triangulacao-colinear.test.mjs` — triangulacao-colinear.test.mjs — face com canto colinear não sai em triângulo de área nula. O polígono com um canto no meio de uma aresta é válido (a boolean…
- `triangulacao-face.js` — triangulacao-face.js — triangulação dos triângulos de UMA face plana. O leque a partir do canto 0 põe dezenas de triângulos longos e finos num único vértice …
- `triangulacao-giro.test.mjs` — triangulacao-giro.test.mjs — a face côncava não sai com triângulo invertido (fatia 4 do plano "gaiola rala na origem"). O leque do canto 0 era aceito sem con…
- `uso-operacoes.js` — uso-operacoes.js — contratos Agent-First executáveis das operações nativas. A tabela descreve como chamar a capacidade; o executor continua decidindo a geome…
- `volume-da-booleana.js` — volume-da-booleana.js — a medida que confere o que uma booleana entregou: o volume com sinal da malha fechada que o núcleo devolveu, contra o volume que a Ma…
- `volume-da-booleana.test.mjs` — volume-da-booleana.test.mjs — a medida de volume da booleana nos dois sentidos: acerta onde o volume é conhecido e acusa o defeito plantado (malha de volume …

## procedural/nucleo/auxiliares/

- `auxiliares.test.mjs` — auxiliares.test.mjs — cada auxiliar dá o mesmo número, bit a bit, que a cópia que as receitas fazem hoje.
- `index.js` — auxiliares — as contas que quase toda receita reescreve: milímetro para metro, área com sinal, sentido anti-horário e espelho de meia seção. Medido em 2026-1…

## procedural/nucleo/fixtures/

- `aba-prova.js` — aba-prova.js — a chapa curva com um vão de janela nomeado e a aba que dobra a borda dele, desenhadas por código.
- `borda-enrolada.js` — borda-enrolada.js — a borda enrolada de prova da gaiola local, desenhada só por código
- `chapa-em-l-prova.js` — chapa-em-l-prova.js — a chapa de prova da curva sobre a quina arredondada, sem domínio
- `faixa-de-contorno-prova.js` — faixa-de-contorno-prova.js — fixture neutra (sem domínio de objeto) para provar `faixaDeContornoNaRede`: chapa curva de 800 × 450 mm com abertura semicircula…
- `friso-prova.js` — friso-prova.js — a chapa curva com vão e os frisos desenhados por código para o teste do passo `friso`.
- `gaiola-aneis-prova.js` — gaiola-aneis-prova.js — a chapa curva com um vão de janela de cantos arredondados e um arco recortado na borda, desenhada por código
- `gaiola-borda-livre-prova.js` — gaiola-borda-livre-prova.js — a metade de uma chapa curva com um vão aberto pelas colunas que terminam e começam
- `gaiola-gota-prova.js` — gaiola-gota-prova.js — a chapa curva com um vão em forma de gota, de ponta estreita, desenhada por código na escala de uma carroceria
- `gaiola-interpolada-prova.js` — gaiola-interpolada-prova.js — a forma de prova da gaiola interpolada, desenhada só por código
- `gaiola-por-estacoes-prova.js` — gaiola-por-estacoes-prova.js — a forma de prova da gaiola por estações, desenhada só por código
- `gaiola-por-rede-prova.js` — gaiola-por-rede-prova.js — a chapa lateral desenhada por código para a prova da gaiola por rede de curvas
- `medidas-de-malha.js` — medidas-de-malha.js — medidas de teste sobre malha poligonal por índice, sem Three.js: área, volume com sinal, distância de pontos a triângulos e cruzamento …
- `medidas-de-malha.test.mjs` — medidas-de-malha.test.mjs — `distancias` para com erro quando não há triângulo a medir, em vez de abrir anéis de células para sempre.
- `moldura-prova.js` — moldura-prova.js — a chapa curva com vão de `friso-prova.js` e as molduras em volta da borda dele, desenhadas por código para a conferência da moldura (`mold…
- `no-de-tubos.js` — no-de-tubos.js — a fixture geral do nó de tubos: tubos de seção circular, fechados nas pontas por um polo, que saem de um ponto comum ou nascem na lateral de…
- `varredura-prova.js` — varredura-prova.js — as três peças varridas de prova da `gaiolaVarrida`, desenhadas por código

## procedural/nucleo/forma-exata/

- `casos-medidos.test.mjs` — casos-medidos.test.mjs — os três casos do estudo do método (plano "forma exata antes da malha", fatia 3), cada um medido no método atual do núcleo e no protó…
- `contorno-exato.js` — contorno-exato.js — o contorno 2D guardado como retas e arcos, e não como pontos (protótipo do estudo do método, plano "forma exata antes da malha", fatia 3).
- `forma-exata.js` — forma-exata.js — a peça de aresta dura guardada como forma exata, com a malha gerada só no fim (protótipo do estudo do método, plano "forma exata antes da ma…
- `forma-exata.test.mjs` — forma-exata.test.mjs — o protótipo da forma exata antes da malha: o contorno de retas e arcos e o recuo dele, a triangulação da região plana, as operações de…
- `juncao-de-tubos.js` — juncao-de-tubos.js — o encontro em T de dois cilindros com arredondamento na costura, por construção direta a partir das curvas exatas (protótipo do estudo d…
- `juncao-de-tubos.test.mjs` — juncao-de-tubos.test.mjs — o encontro em T de dois cilindros com arredondamento, construído das curvas exatas: a malha fecha, o volume confere com a conta do…
- `medir-malha.js` — medir-malha.js — as medidas de uma malha {V, F} que o estudo do método compara: volume, estanqueidade e a menor área de face (protótipo do plano "forma exata…
- `triangular-regiao.js` — triangular-regiao.js — a triangulação de uma região plana delimitada por laços de pontos, com pontos novos por dentro (protótipo do estudo do método, plano "…

## procedural/nucleo/operacoes/

- `abertura-por-contorno-guarda-chapa-mudada.test.ts` — abertura-por-contorno-guarda-chapa-mudada.test.ts — a guarda da chapa do `aberturaPorContorno` (plano `docs/modelar/planos/2026-11-26-operacoes-repartidas-en…
- `abertura-por-contorno-guarda-conferida.test.ts` — abertura-por-contorno-guarda-conferida.test.ts — a guarda da chapa do `aberturaPorContorno` (plano `docs/modelar/planos/2026-11-26-operacoes-repartidas-entre…
- `abertura-por-contorno-guarda.test.ts` — abertura-por-contorno-guarda.test.ts — a guarda da chapa do `aberturaPorContorno` (plano `docs/modelar/planos/2026-11-26-operacoes-repartidas-entre-nucleos.m…
- `abertura-por-contorno-simetria.test.ts` — abertura-por-contorno-simetria.test.ts — o vão por contorno que segue a simetria declarada (`simetria: 'x'` do passo `aberturaPorContorno`) e a costura da su…
- `abertura-por-contorno.js` — abertura-por-contorno.js (operação) — `aberturaPorContorno`: um vão na chapa pela curva que a receita desenha numa vista, sem depender das linhas da gaiola. …
- `abertura-por-contorno.test.ts` — abertura-por-contorno.test.ts — a operação `aberturaPorContorno` na peça de teste `tools/fixtures/abertura-de-prova/`, pelos gates do plano da abertura de co…
- `arestas-em-cadeia.js` — arestas-em-cadeia.js — arredondar de uma vez a cadeia de arestas que continua em tangência a partir da escolhida.
- `arestas-em-grupos.js` — arestas-em-grupos.js — arredondar ou chanfrar uma aresta cujo lado é uma face PARTIDA em várias coplanares.
- `arranja-contrato.test.ts` — arranja-contrato.test.ts — o que a op `arranja` PROMETE no comentário e não estava afirmado em lugar nenhum.
- `arranja-no-lugar.test.ts` — arranja-no-lugar.test.ts — `arranja` linear com `coincidente: true`: a cópia de um sólido no lugar, para um sólido construído uma vez servir de ferramenta a …
- `arredondar-aresta.test.ts` — arredondar-aresta.test.ts — contrato de aceitação do Escopo A do filete v2. Escrito antes da op: uma aresta simples de cubo ganha uma faixa de arco com vário…
- `arredondar-cadeia.test.ts` — arredondar-cadeia.test.ts — `arredondarAresta` com `cadeia`: a aresta escolhida e as que continuam em tangência a partir dela, arredondadas como uma varredur…
- `arredondar-canto.test.ts` — arredondar-canto.test.ts — o vértice onde duas ou três arestas arredondadas (ou chanfradas) se encontram.
- `arredondar-chapa-furada.test.ts` — arredondar-chapa-furada.test.ts — as três recusas que sobravam ao arredondar as arestas de uma chapa de 6 mm com furos oblongos.
- `arredondar-costura-convexa.test.ts` — arredondar-costura-convexa.test.ts — fatia 7b do plano "União de sólidos": o `arredondarCostura` arredonda também a borda CONVEXA de uma booleana (a beira do…
- `arredondar-costura-no.test.ts` — arredondar-costura-no.test.ts — o `arredondarCostura` no nó de tubos (plano da costura em nó de tubos, 2026-11-15). Medido na fatia 1: a malha fecha com dois…
- `arredondar-costura-placa-e-barril.test.ts` — arredondar-costura-placa-e-barril.test.ts — a opção `limpar` do arredondarCostura numa placa de janelas unida à parede de um barril.
- `arredondar-costura-pontas.test.ts` — arredondar-costura-pontas.test.ts — a ponta solta do arredondamento por fatias. A fixture é a coluna do braço robótico reduzida ao essencial: um disco de eix…
- `arredondar-costura-pular.test.ts` — arredondar-costura-pular.test.ts — `pularOQueNaoCabe`: onde nenhum raio coube, o passo recusava a costura inteira (e tudo que citava a origem do arredondamen…
- `arredondar-costura-tubos-altos.test.ts` — arredondar-costura-tubos-altos.test.ts — dois tubos de mesmo diâmetro em T, o vertical mais alto que o raio, unidos e arredondados. Com 144 lados as geratriz…
- `arredondar-costura.test.ts` — arredondar-costura.test.ts — fatia 4 do plano "União de sólidos": o encontro côncavo de uma união é arredondado com raio declarado, e o `liso` com ângulo não…
- `arredondar-facetado.test.ts` — arredondar-facetado.test.ts — arredondarAresta numa forma facetada não devolve a face vizinha torta. O arco anda no plano perpendicular à aresta e o canto da…
- `arredondar-tampa-partida.test.ts` — arredondar-tampa-partida.test.ts — arredondarAresta e filete numa aresta cujo lado é uma tampa partida.
- `atributos.js` — atributos.js — operações do grupo, isoladas por serviços explícitos do núcleo.
- `aviso-de-degrau.test.ts` — aviso-de-degrau.test.ts — o arredondamento que termina em degrau não passa mais calado.
- `booleana-cantos-quase-coincidentes.test.ts` — booleana-cantos-quase-coincidentes.test.ts — a segunda tentativa reforçada da união (`reforco` em booleanas.js) e o que ela não pode fazer.
- `booleana-casca-raspada.test.ts` — booleana-casca-raspada.test.ts — o canto solto que a booleana deixava quando o corte cruza a casca de um loft (achado na rodada das asas do avião, em 2026-10…
- `booleana-faces-fundidas.test.ts` — booleana-faces-fundidas.test.ts — fatia 10 do plano "Ajustes no núcleo dos veículos" (docs/modelar/planos/encerrados/2026-10-21-ajustes-no- nucleo-dos-veicul…
- `booleana-juntas-vizinhas-da-bicicleta.test.mjs` — As uniões das juntas soldadas do quadro da bicicleta em medidas vizinhas das que sempre funcionaram: a coroa do garfo a 396 e a 404 mm e o topo dos estais a …
- `booleana-quebras-de-sombra.test.ts` — booleana-quebras-de-sombra.test.ts — defeito achado na carcaça da empilhadeira em 2026-11-10: a booleana sobre um corpo subdividido com vinco vivo deixava em…
- `booleanas-carga.test.ts` — booleanas-carga.test.ts — fatia 5 do plano "União de sólidos". O núcleo carrega a Manifold sozinho, por await no topo de `manifold.js`: quem só importa a fac…
- `booleanas-por-escala.test.mjs` — booleanas-por-escala.test.mjs — teste de propriedade da booleana em geometria gerada por sementes fixas, em várias escalas (plano da booleana conferida por v…
- `booleanas-revisao-2.test.ts` — booleanas-revisao-2.test.ts — regressões da segunda revisão adversarial das booleanas (2026-09-29): tolerâncias que dependiam da posição, costura mista que s…
- `booleanas-varreduras.test.ts` — booleanas-varreduras.test.ts — as varreduras que a booleana deixou de repetir (plano das operações repartidas entre núcleos, fatia 3): os vértices soltos ach…
- `booleanas.js` — booleanas.js — `unir`, `subtrair` e `intersectar`: dois ou mais SÓLIDOS fechados viram uma superfície fechada só, sem face interna.
- `booleanas.test.ts` — booleanas.test.ts — fatias 1 a 3 do plano "União de sólidos" (docs/modelar/planos/encerrados/2026-09-28-uniao-de-solidos.md). A fixture é neutra: dois cubos …
- `cantos-arredondados.js` — cantos-arredondados.js — o remate do vértice onde duas ou três arestas arredondadas (ou chanfradas) se encontram.
- `cortar-por-plano.js` — cortar-por-plano.js (operação) — `cortarPorPlano`: corta uma malha triangular fechada por um plano e devolve duas partes nomeadas e fechadas, a de cima (lado…
- `cortar-por-plano.test.ts` — cortar-por-plano.test.ts — prova da fatia 2 do plano de vistas e corte: volumes, fechamento, tampas iguais, âncoras, parte vazia, determinismo, face inclinad…
- `divisao-por-contorno-origens.test.mjs` — divisao-por-contorno-origens.test.mjs — a `divisaoPorContorno` e quem cita as faces depois dela: a origem de cada gerador, a cópia (espelha e arranja, com a …
- `divisao-por-contorno.js` — divisao-por-contorno.js (operação) — `divisaoPorContorno`: uma chapa se divide em partes ao longo de um contorno desenhado numa vista. As faces que o contorn…
- `divisao-por-contorno.test.mjs` — divisao-por-contorno.test.mjs — a operação `divisaoPorContorno` numa chapa de teste (a chapa por grade de `tools/fixtures/aberturas-em-teste/chapas.js`, de d…
- `edicao-direta.js` — edicao-direta.js — edições locais por identidade, via serviços explícitos do núcleo.
- `encostar.test.ts` — encostar.test.ts — contato derivado no lugar de coordenada digitada (A-6).
- `espelha.test.ts` — espelha.test.ts — o passo `espelha` medido por número: a reflexão por plano fora da origem nos três eixos, a ordem e a numeração dos ids novos, a soldagem do…
- `estouro-de-bloco.test.ts` — estouro-de-bloco.test.ts — nenhum passo que passa de BLOCO ids lança erro: espelha, arranja, furo e os geradores com lados:{desvio} continuam na faixa estend…
- `estruturais.js` — estruturais.js — operações do grupo, isoladas por serviços explícitos do núcleo.
- `extrusao-de-perfil.test.ts` — extrusao-de-perfil.test.ts — `extrusao` e o `lathe` com `furos` e `deslocar`: perfil 2D com furo e deslocamento de contorno, levantado ou revolucionado em só…
- `face-plana.js` — face-plana.js — a face continua plana depois de mover os cantos? A operação que move cantos compartilhados (arredondarAresta) altera faces que ela não declar…
- `friso-na-costura.test.ts` — friso-na-costura.test.ts — o `friso` que segue a costura de uma união e o perfil `cordao`, o chanfro de solda posto a cada ponto no canto entre os dois sólid…
- `friso-recusas.test.ts` — friso-recusas.test.ts — cada recusa de entrada do passo `friso` com a entrada ruim e o campo que a recusa cita. A revisão das verificações (2026-11-13) tirou…
- `friso.js` — friso.js (operação) — nervura, tubo ou friso que segue uma linha nomeada, com perfil declarado. A linha é uma sequência de pontos nomeados da gaiola de um pa…
- `furo-em-aneis.js` — furo-em-aneis.js — a face furada refeita em anéis (plano "costuras e furos limpos", fatia 4), e a região plana de várias faces como face de entrada.
- `furo-em-aneis.test.ts` — furo-em-aneis.test.ts — a fatia 4 do plano "costuras e furos limpos": o `furo` lê uma região plana de várias faces (a tampa em leque do `lathe`) como face de…
- `furo-raio-por-grupo.test.ts` — furo-raio-por-grupo.test.ts — contrato da F1: cada grupo de centros pode declarar raio e, em furo cego, profundidade próprios, e receber um nome semântico pa…
- `geradores-avancados.js` — geradores-avancados.js — operações do grupo, isoladas por serviços explícitos do núcleo.
- `geradores-faixa-estendida.test.ts` — geradores-faixa-estendida.test.ts — o lathe e o loft passam do bloco de 1000 ids do passo e seguem na faixa estendida, como o cilindro, o cone e o arranja já…
- `lathe-aberto.test.ts` — lathe-aberto.test.ts — o `lathe` em modo polilinha cujo perfil não toca o eixo nas duas pontas nem volta ao primeiro ponto.
- `lathe-fechado.test.ts` — lathe-fechado.test.ts — perfil que dá a volta e fecha de verdade.
- `limpar-lascas.js` — limpar-lascas.js (operação) — `limparLascas`: tira de uma seleção as faces finas que uma booleana deixou, sem criar vértice nem face e sem mover a superfície…
- `linha-da-costura.js` — linha-da-costura.js — a costura de uma união como linha do `friso`, e o perfil `cordao` posto no canto a cada ponto dela (plano do cordão de solda na costura…
- `loft-fechado.test.ts` — loft-fechado.test.ts — caminho que volta em si e fecha de verdade.
- `nome-de-copia.test.ts` — nome-de-copia.test.ts — endereço de autor para as cópias do `arranja`.
- `parte-com-material.test.mjs` — parte-com-material.test.mjs — `parte` aceita `material` no mesmo passo, e a peça sai bit a bit igual à dos dois passos.
- `perfis.js` — perfis.js — `extrusao`: um perfil 2D com furos e deslocamento de contorno vira um sólido prismático.
- `ponto-repetido.test.ts` — ponto-repetido.test.ts — a recusa do contorno que não é polígono simples diz qual ponto se repete ou quais arestas se cruzam.
- `primitivas-basicas.js` — primitivas-basicas.js — geradores fundamentais registrados pelo núcleo, sem estado global.
- `primitivas-superficie.js` — primitivas-superficie.js — primitivas fechadas que recebem serviços explícitos do núcleo.
- `refino-da-costura.js` — refino-da-costura.js — o refino da faixa que o cordão de solda toca (plano do cordão de solda na costura de tubos, fatia 7).
- `subdivisao-curvas.test.mjs` — subdivisao-curvas.test.mjs — o campo `curvas` do passo `subdivisao` (fatia 5 do plano das ferramentas de correção de superfície): a marca, no neutro da chapa…
- `subdivisao-limite.test.ts` — subdivisao-limite.test.ts — a recusa do passo `subdivisao` que gera mais vértices ou faces que o limite do passo. Precisa de uma gaiola de 576 quadros no nív…
- `subdivisao-recusas.test.ts` — subdivisao-recusas.test.ts — cada recusa de entrada do passo `subdivisao` com a entrada ruim e o campo que a recusa cita. A revisão das verificações (2026-11…
- `subdivisao.js` — subdivisao.js (operação) — gera uma superfície Catmull-Clark com vincos a partir de uma gaiola declarada. A geometria sai de `procedural/nucleo/subdivisao.js…
- `tolerancias-da-booleana.js` — tolerancias-da-booleana.js: a tabela única das tolerâncias numéricas de `booleanas.js`.
- `transformacoes.js` — transformacoes.js — operações do grupo, isoladas por serviços explícitos do núcleo.
- `triangulacao-sem-leque.test.ts` — triangulacao-sem-leque.test.ts — face plana grande (tampa de superelipse, pedaço de união) não sai em leque: grau máximo por canto e ângulo mínimo dos triâng…
- `uniao-lateral-rente.test.ts` — uniao-lateral-rente.test.ts — `unir` com laterais coplanares (rentes). Caso do ombro do braço robótico: coluna e braço com a MESMA meia largura. A saída tem …

## procedural/nucleo/planejador/

- `armazem-em-pasta.mjs` — armazem-em-pasta.mjs — o armazém em disco do cache por prefixo e a memória que o host em Node dá ao núcleo (plano do cache por passo, fatia 4). Só roda em No…
- `armazem-em-pasta.test.mjs` — armazem-em-pasta.test.mjs — o armazém em disco do cache por prefixo e a memória do host (plano do cache por passo, fatia 4): a gravação ao lado e renomeada, …
- `cache-por-prefixo-acervo.test.mjs` — cache-por-prefixo-acervo.test.mjs — o cache por prefixo em receitas do acervo (plano do cache por passo, fatia 3). Cada receita roda uma vez inteira, guardan…
- `cache-por-prefixo.test.mjs` — cache-por-prefixo.test.mjs — o cache por prefixo entre execuções (plano do cache por passo, fatia 3): a memória em armazém guarda o estado depois de cada pas…
- `chave-do-prefixo.js` — chave-do-prefixo.js — a chave encadeada do prefixo de passos, para o cache por prefixo (plano do cache por passo, fatia 3).
- `geracao-em-pasta.mjs` — geracao-em-pasta.mjs — a memória da geração dos passos (`memoria-da-geracao.js`) num disco, entre processos (plano da reconstrução rápida, a superfície como …
- `impressao-do-neutro.js` — impressao-do-neutro.js — o neutro que o núcleo devolve, escrito campo a campo num texto que distingue tudo o que o distingue, para a comparação bit a bit do …
- `leitura-declarada-acervo.test.mjs` — leitura-declarada-acervo.test.mjs — a leitura declarada conferida contra peças do acervo (fatia 2 do plano do cache por passo). As peças cobrem as declaraçõe…
- `leitura-declarada.js` — leitura-declarada.js — o que cada operação do núcleo lê da malha, declarado, e a conferência contra o que o passo leu de fato (fatia 2 do plano do cache por …
- `leitura-declarada.test.mjs` — leitura-declarada.test.mjs — prova o registro de leitura do núcleo e a leitura declarada das operações (fatia 2 do plano do cache por passo): o registro não …
- `leitura-do-contexto.js` — leitura-do-contexto.js — o que os passos leram do dicionário (PARAMS e TOPO) e dos materiais, anotado no estado, para o cache por prefixo recomeçar de um pon…
- `leitura-do-contexto.test.mjs` — leitura-do-contexto.test.mjs — o cache por prefixo com a tabela e os materiais fora da chave (plano do laço de modelagem mais rápido, fatia 5): a mudança num…
- `leitura-do-passo.js` — leitura-do-passo.js — o que um passo lê de fato da malha, registrado durante a execução (fatia 2 do plano do cache por passo).
- `leitura-escrita.js` — leitura-escrita.js — o grafo de leitura e escrita de uma receita, extraído em modo só-leitura (fatia 1 do plano do planejador de execução). Nada aqui executa…
- `leitura-escrita.test.mjs` — leitura-escrita.test.mjs — prova o grafo de leitura e escrita, as sequências de subtrair e o perfil de tempo do planejador (fatia 1).
- `memoria-em-armazem.js` — memoria-em-armazem.js — a memória de execução guardada fora do processo, para um comando recomeçar do estado que o comando anterior deixou (plano do cache po…
- `memoria-em-armazem.test.mjs` — memoria-em-armazem.test.mjs — o teto do cache por prefixo (plano da reconstrução rápida, item recebido do laço): o tamanho somado dos pontos de uma receita f…
- `neutro-em-texto.js` — neutro-em-texto.js — o neutro do núcleo em texto e de volta (plano do cache por passo, fatia 4), para a ativação da bancada gravá-lo ao lado da sessão e a pá…
- `versao-do-codigo.mjs` — versao-do-codigo.mjs — a versão do código que gera o estado de uma receita, para a chave do cache por prefixo (plano do cache por passo, fatia 3, gate 4): o …

## procedural/nucleo/planejador/fixtures/

- `processo-do-cache.mjs` — processo-do-cache.mjs — um comando que executa uma receita pequena com a memória em armazém numa pasta (cubo, cubo, unir, parte), para a prova do cache por p…
- `sem-manifold.mjs` — sem-manifold.mjs — carregado com `node --import`, faz o processo rodar sem a biblioteca Manifold, como um ambiente em que o WebAssembly não carrega: a import…

## procedural/pecas/

- `CLAUDE.md` — Peças: o que só vale nesta pasta

## procedural/pecas/abajur-de-mesa/

- `receita.js` — Abajur de mesa: base, haste, soquete e cúpula são revoluções (perfil [raio, altura] em mm girado pelo `lathe`); a armação é arame de cilindros finos (aro de …

## procedural/pecas/abajur-de-mesa/referencias/

- `alvo.md` — Alvo do abajur de mesa

## procedural/pecas/alternador/

- `receita.js` — alternador: alternador automotivo de 12 V, peça inteira. Referencial do acervo: Y para cima, chão em y 0 (o fundo da bucha do pé de baixo), eixo do rotor em …

## procedural/pecas/alternador/referencias/

- `alvo.md` — Alvo do alternador

## procedural/pecas/ambulancia/

- `receita.js` — ambulancia — ambulância estilizada: cabine de picape na frente e baú alto, mais largo e mais alto, atrás. O baú é branco com faixa vermelha e faixa cinza, te…

## procedural/pecas/ambulancia/referencias/

- `alvo.md` — Alvo: ambulancia

## procedural/pecas/amortecedor-dianteiro/

- `DOSSIE.md` — Dossiê: amortecedor-dianteiro
- `receita.js` — amortecedor-dianteiro — conjunto McPherson de uma peça só, com oito partes: corpo, suporteInferior, pratoInferior, haste, coifa, mola, pratoSuperior e coxim.…

## procedural/pecas/amortecedor-dianteiro/referencias/

- `alvo.md` — Alvo do amortecedor dianteiro

## procedural/pecas/aviao/

- `ALINHAMENTO.md` — Avião de pequeno porte — o objeto no núcleo

## procedural/pecas/aviao/partes/asas/

- `receita.js` — aviao/asas — as duas metades da asa do avião de pequeno porte, com a ponta levantada e arredondada, os flaps, os ailerons, os eixos deles, os suportes e a ca…

## procedural/pecas/aviao/partes/asas/rodadas/

- `receita-03.js` — aviao/asas — as duas metades da asa do avião de pequeno porte, com a ponta levantada e arredondada, os flaps, os ailerons, os eixos deles, os suportes e a ca…

## procedural/pecas/aviao/partes/empenagem-horizontal/

- `receita.js` — aviao/empenagem-horizontal — as duas metades do estabilizador do avião de pequeno porte, com os profundores, os eixos deles e os suportes, na pose de pouso, …

## procedural/pecas/aviao/partes/empenagem-horizontal/rodadas/

- `receita-04.js` — aviao/empenagem-horizontal — as duas metades do estabilizador do avião de pequeno porte, com os profundores, os eixos deles e os suportes, na pose de pouso, …

## procedural/pecas/aviao/partes/empenagem-vertical/

- `receita.js` — aviao/empenagem-vertical — a deriva do avião de pequeno porte, com a dorsal, o leme, o eixo dele e as dobradiças, na pose de pouso, com o leme neutro.

## procedural/pecas/aviao/partes/empenagem-vertical/rodadas/

- `receita-04.js` — aviao/empenagem-vertical — a deriva do avião de pequeno porte, com a dorsal, o leme, o eixo dele e as dobradiças, na pose de pouso, com o leme neutro.

## procedural/pecas/aviao/partes/fuselagem/

- `receita.js` — aviao/fuselagem — o casco do avião de pequeno porte, com o para-brisa rente e o montante dele, as oito janelas, a porta traseira e a barbatana ventral.

## procedural/pecas/aviao/partes/fuselagem/rodadas/

- `receita-03.js` — aviao/fuselagem — o casco do avião de pequeno porte, com o para-brisa rente e o montante dele, as oito janelas, a porta traseira e a barbatana ventral.

## procedural/pecas/aviao/partes/helice/

- `receita.js` — aviao/helice — o cone e as cinco pás da hélice do avião de pequeno porte, parada na pose do esboço.

## procedural/pecas/aviao/partes/helice/rodadas/

- `receita-01.js` — aviao/helice — o cone e as cinco pás da hélice do avião de pequeno porte, parada na pose do esboço.

## procedural/pecas/aviao/partes/motor/

- `receita.js` — aviao/motor — o capô do motor do avião de pequeno porte, com a entrada de ar sob ele e os dois escapes laterais.

## procedural/pecas/aviao/partes/motor/rodadas/

- `receita-02.js` — aviao/motor — o capô do motor do avião de pequeno porte, com a entrada de ar sob ele e os dois escapes laterais.

## procedural/pecas/aviao/partes/trem-do-nariz/

- `receita.js` — aviao/trem-do-nariz — o trem do nariz do avião de pequeno porte baixado, na pose de pouso: a carenagem, o pivô e os mancais, a alavanca e o atuador, o compas…

## procedural/pecas/aviao/partes/trem-do-nariz/rodadas/

- `receita-03.js` — aviao/trem-do-nariz — o trem do nariz do avião de pequeno porte baixado, na pose de pouso: a carenagem, o pivô e os mancais, a alavanca e o atuador, o compas…

## procedural/pecas/aviao/partes/trens-principais/

- `receita.js` — aviao/trens-principais — os dois trens principais do avião de pequeno porte baixados, na pose de pouso: em cada um a perna, o pino do pivô, a coroa, o garfo …

## procedural/pecas/aviao/partes/trens-principais/rodadas/

- `receita-02.js` — aviao/trens-principais — os dois trens principais do avião de pequeno porte baixados, na pose de pouso: em cada um a perna, o pino do pivô, a coroa, o garfo …

## procedural/pecas/balcao-de-bar/

- `receita.js` — balcao-de-bar — balcão de bar de madeira: corpo fechado por duas portas de frente, cada uma com moldura, rodapé, tampo que avança sobre o corpo e dois puxado…

## procedural/pecas/balcao-de-bar-escuro/

- `receita.js` — balcao-de-bar-escuro — balcão de bar de madeira escura: corpo fechado por duas portas de frente, rodapé recuado, tampo que avança sobre o corpo e dois puxado…

## procedural/pecas/balcao-de-bar-escuro/referencias/

- `alvo.md` — Alvo do balcão de bar escuro

## procedural/pecas/balcao-de-bar/referencias/

- `alvo.md` — Alvo do balcão de bar

## procedural/pecas/balcao-em-l/

- `receita.js` — balcao-em-l — balcão de canto em L, como uma peça só por camada: o contorno em L de seis pontos é desenhado uma vez por camada e extrudado na vertical com `e…

## procedural/pecas/balcao-em-l/referencias/

- `alvo.md` — Alvo do balcão em L

## procedural/pecas/balcao-liso/

- `receita.js` — balcao-liso — balcão liso de três partes: um rodapé no chão, um corpo sobre ele e um tampo sobre o corpo, todos caixas retas sem chanfro.

## procedural/pecas/balcao-liso/referencias/

- `alvo.md` — Alvo do balcão liso

## procedural/pecas/bicicleta-urbana/

- `DOSSIE.md` — Dossiê: bicicleta-urbana
- `receita.js` — bicicleta-urbana — bicicleta urbana de marcha única, peça inteira, de quadro médio e rodas de 670 mm.

## procedural/pecas/bicicleta-urbana/referencias/

- `alvo.md` — Alvo da bicicleta urbana

## procedural/pecas/biela-de-motor/

- `receita.js` — biela-de-motor — biela de motor com bucha, capa e dois parafusos, peça inteira.

## procedural/pecas/biela-de-motor/referencias/

- `alvo.md` — Alvo da biela de motor

## procedural/pecas/braco-de-prova/comum/

- `blocos.mjs` — blocos.js — o tradutor comum das partes do braço de prova: cada forma da TABELA de uma parte, em milímetros, vira os passos do núcleo (caixa chanfrada ou cil…

## procedural/pecas/braco-de-prova/partes/base/

- `receita.js` — braco-de-prova/base — a base redonda e baixa do braço de prova, oca, com a eletrônica dentro e o botão de parada no topo.

## procedural/pecas/braco-de-prova/partes/base/rodadas/

- `receita-01.js` — braco-de-prova/base — a base redonda e baixa do braço de prova, oca, com a eletrônica dentro e o botão de parada no topo.

## procedural/pecas/braco-de-prova/partes/elo1/

- `receita.js` — braco-de-prova/elo1 — o primeiro elo, um perfil em U aberto em cima, cinza-escuro, de 150 mm entre o eixo do ombro e o do cotovelo, girando entre as paredes …

## procedural/pecas/braco-de-prova/partes/elo1/rodadas/

- `receita-01.js` — braco-de-prova/elo1 — o primeiro elo, um perfil em U aberto em cima, cinza-escuro, de 150 mm entre o eixo do ombro e o do cotovelo, girando entre as paredes …

## procedural/pecas/braco-de-prova/partes/elo2/

- `receita.js` — braco-de-prova/elo2 — o segundo elo, outro perfil em U cinza-escuro, de 150 mm do eixo do cotovelo até a ponta, com o eixo do cotovelo e as tampas laranja da…

## procedural/pecas/braco-de-prova/partes/elo2/rodadas/

- `receita-01.js` — braco-de-prova/elo2 — o segundo elo, outro perfil em U cinza-escuro, de 150 mm do eixo do cotovelo até a ponta, com o eixo do cotovelo e as tampas laranja da…

## procedural/pecas/braco-de-prova/partes/garfo/

- `receita.js` — braco-de-prova/garfo — o garfo do ombro: duas paredes laranja de 12 mm, a 90 mm uma da outra, presas no topo da base.

## procedural/pecas/braco-de-prova/partes/garfo/rodadas/

- `receita-01.js` — braco-de-prova/garfo — o garfo do ombro: duas paredes laranja de 12 mm, a 90 mm uma da outra, presas no topo da base.

## procedural/pecas/braco-de-prova/partes/garra/

- `receita.js` — braco-de-prova/garra — a garra como volume, um bloco de 40 × 45 × 40 mm na ponta do segundo elo.

## procedural/pecas/braco-de-prova/partes/garra/rodadas/

- `receita-01.js` — braco-de-prova/garra — a garra como volume, um bloco de 40 × 45 × 40 mm na ponta do segundo elo.

## procedural/pecas/braco-de-prova/partes/motor-cotovelo/

- `receita.js` — braco-de-prova/motor-cotovelo — o NEMA 17 do cotovelo, preso do lado de fora da parede de trás do primeiro elo, perto do ombro, com o eixo entrando no U.

## procedural/pecas/braco-de-prova/partes/motor-cotovelo/rodadas/

- `receita-01.js` — braco-de-prova/motor-cotovelo — o NEMA 17 do cotovelo, preso do lado de fora da parede de trás do primeiro elo, perto do ombro, com o eixo entrando no U.

## procedural/pecas/braco-de-prova/partes/motor-ombro/

- `receita.js` — braco-de-prova/motor-ombro — o NEMA 23 com a redução planetária de 5:1, deitados no eixo do ombro, do lado de fora da parede da frente do garfo.

## procedural/pecas/braco-de-prova/partes/motor-ombro/rodadas/

- `receita-01.js` — braco-de-prova/motor-ombro — o NEMA 23 com a redução planetária de 5:1, deitados no eixo do ombro, do lado de fora da parede da frente do garfo.

## procedural/pecas/braco-de-prova/partes/rolamento/

- `receita.js` — braco-de-prova/rolamento — o rolamento do lado de trás do ombro, na face de fora da parede de trás do garfo.

## procedural/pecas/braco-de-prova/partes/rolamento/rodadas/

- `receita-01.js` — braco-de-prova/rolamento — o rolamento do lado de trás do ombro, na face de fora da parede de trás do garfo.

## procedural/pecas/braco-de-prova/partes/transmissao/

- `receita.js` — braco-de-prova/transmissao — as polias GT2 de 20 e 80 dentes e a correia de 6 mm do cotovelo, à mostra dentro do U do primeiro elo.

## procedural/pecas/braco-de-prova/partes/transmissao/rodadas/

- `receita-02.js` — braco-de-prova/transmissao — as polias GT2 de 20 e 80 dentes e a correia de 6 mm do cotovelo, à mostra dentro do U do primeiro elo.

## procedural/pecas/braco-robotico/

- `ALINHAMENTO.md` — Braço robótico — rodada de alinhamento
- `DOSSIE.md` — Dossiê: braco-robotico

## procedural/pecas/braco-robotico/partes/anel-antebraco/

- `receita.js` — braco-robotico/anel-antebraco — o anel escuro da junta do cotovelo, entre o tubo deitado do cotovelo e o antebraço.

## procedural/pecas/braco-robotico/partes/anel-cintura/

- `receita.js` — braco-robotico/anel-cintura — o anel escuro da cintura, sobre a base.

## procedural/pecas/braco-robotico/partes/anel-cintura/rodadas/

- `receita-02.js` — braco-robotico/anel-cintura — o anel escuro da cintura, sobre a base.

## procedural/pecas/braco-robotico/partes/anel-punho-4/

- `receita.js` — braco-robotico/anel-punho-4 — o anel escuro da junta 4 do punho, na face da frente da carcaça da junta 4 do antebraço.

## procedural/pecas/braco-robotico/partes/anel-punho-5/

- `receita.js` — braco-robotico/anel-punho-5 — o anel escuro da junta 5 do punho, na ponta de baixo do elo da junta 4.

## procedural/pecas/braco-robotico/partes/anel-punho-6/

- `receita.js` — braco-robotico/anel-punho-6 — o anel escuro da junta 6 do punho, na ponta (face da frente) do elo da junta 5.

## procedural/pecas/braco-robotico/partes/antebraco/

- `receita.js` — braco-robotico/antebraco — um pé redondo deitado no eixo da junta do cotovelo, o tubo que sai dele na horizontal e, na ponta, a carcaça da junta 4, numa malh…

## procedural/pecas/braco-robotico/partes/base/

- `receita.js` — braco-robotico/base — a base do braço robótico, com a caixa lateral e a placa de controle dentro dela.

## procedural/pecas/braco-robotico/partes/base/rodadas/

- `receita-04.js` — braco-robotico/base — a base do braço robótico, com a caixa lateral.

## procedural/pecas/braco-robotico/partes/braco/

- `receita.js` — braco-robotico/braco — o braço superior, rígido da junta do ombro à junta do cotovelo, numa malha única de três tubos.

## procedural/pecas/braco-robotico/partes/braco/rodadas/

- `receita-05.js` — braco-robotico/braco — a coluna redonda e reta, à frente do ombro.

## procedural/pecas/braco-robotico/partes/elo-punho-4/

- `receita.js` — braco-robotico/elo-punho-4 — o elo rígido entre a junta 4 e a junta 5 do punho: um pé redondo no eixo da junta 4 e o tubo que desce dele na vertical, numa ma…

## procedural/pecas/braco-robotico/partes/elo-punho-5/

- `receita.js` — braco-robotico/elo-punho-5 — o elo rígido entre a junta 5 e a junta 6 do punho: um pé curto no eixo da junta 5 e o tubo deitado que o atravessa, numa malha ú…

## procedural/pecas/braco-robotico/partes/flange/

- `receita.js` — braco-robotico/flange — o disco onde a ferramenta se prende, na face da frente do anel da junta 6.

## procedural/pecas/braco-robotico/partes/ombro/

- `receita.js` — braco-robotico/ombro — o corpo é UMA malha contínua, por subdivisão de uma gaiola.

## procedural/pecas/braco-robotico/partes/ombro-tambor/

- `receita.js` — braco-robotico/ombro-tambor — variação guardada do ombro: o ombro do braço robótico, sobre o anel da cintura: um colar redondo, um corpo com planta em "D" e …

## procedural/pecas/braco-robotico/partes/ombro-tambor/rodadas/

- `receita-08.js` — braco-robotico/ombro — o ombro do braço robótico, sobre o anel da cintura: um colar redondo, um corpo com planta em "D" e o tambor da junta.

## procedural/pecas/braco-robotico/partes/ombro/rodadas/

- `receita-11.js` — braco-robotico/ombro — volta ao desenho aceito pela pessoa em 2026-09-29 (receita do commit ec06c461) no tamanho da opção B de 2026-11-03: 190 mm de largura,…

## procedural/pecas/braco-robotico/referencias/frontal.pacote/

- `roteiro.md` — Roteiro da análise

## procedural/pecas/braco-robotico/referencias/lateral-sem-cabo.pacote/

- `roteiro.md` — Roteiro da análise

## procedural/pecas/braco-robotico/referencias/lateral-sem-cabo.prancha.pacote/

- `roteiro.md` — Roteiro da crítica da prancha

## procedural/pecas/braco-robotico/referencias/lateral.pacote/

- `roteiro.md` — Roteiro da análise

## procedural/pecas/braco-robotico/referencias/lateral.prancha.pacote/

- `roteiro.md` — Roteiro da crítica da prancha

## procedural/pecas/caminhao-bombeiro/

- `receita.js` — caminhao-bombeiro — caminhão de bombeiros estilizado: cabine vermelha curta e baixa na frente, com para-brisa e vidro lateral azul claros, faróis amarelos, t…

## procedural/pecas/caminhao-bombeiro/referencias/

- `alvo.md` — Alvo: caminhao-bombeiro

## procedural/pecas/caminhao-entrega/

- `DOSSIE.md` — Dossiê: caminhao-entrega
- `receita.js` — caminhao-entrega — caminhão de entrega estilizado: cabine curta e alta, de lavanda clara, na frente, baú verde alto e mais largo atrás, com uma escotilha no …

## procedural/pecas/caminhao-entrega-aberto/

- `receita.js` — caminhao-entrega-aberto — caminhão de entrega de brinquedo de plataforma aberta: cabine curta e afunilada, capô e lados baixos laranja, cabine e teto laranja…

## procedural/pecas/caminhao-entrega-aberto/referencias/

- `alvo.md` — Alvo: caminhao-entrega-aberto

## procedural/pecas/caminhao-entrega/referencias/

- `alvo.md` — Alvo: caminhao-entrega

## procedural/pecas/caminhao-lixo/

- `DOSSIE.md` — Dossiê: caminhao-lixo
- `receita.js` — caminhao-lixo — caminhão de coleta de lixo de brinquedo: cabine curta de capô claro e teto verde na frente, caçamba compactadora verde de topo aberto, com a …

## procedural/pecas/caminhao-lixo/referencias/

- `alvo.md` — Alvo: caminhao-lixo

## procedural/pecas/carenagem-de-prova/

- `receita.js` — carenagem-de-prova — meia carenagem de chapa desenhada só por código, a peça de prova da superfície por subdivisão.
- `receita.test.mjs` — receita.test.mjs — a carenagem de prova da superfície por subdivisão: a receita só endereça a gaiola por nome, cada cota medida da TABELA é vértice da malha …

## procedural/pecas/carenagem-de-prova/referencias/

- `alvo.md` — Alvo da carenagem de prova

## procedural/pecas/carrinho-de-mao/

- `ALINHAMENTO.md` — Carrinho de mão: alinhamento

## procedural/pecas/carrinho-de-mao/partes/cacamba/

- `receita.js` — carrinho-de-mao/cacamba — a caçamba do carrinho de mão: a casca de chapa estampada de 1,5 mm, aberta em cima, mais larga atrás e afinando arredondada para a …

## procedural/pecas/carrinho-de-mao/partes/cacamba/rodadas/

- `receita-05.js` — carrinho-de-mao/cacamba — a caçamba do carrinho de mão: a casca de chapa estampada de 1,5 mm, aberta em cima, mais larga atrás e afinando arredondada para a …

## procedural/pecas/carrinho-de-mao/partes/chassi/

- `receita.js` — carrinho-de-mao/chassi — o chassi do carrinho de mão de obra: o tubo de aço redondo único, dobrado, com os punhos de borracha nas manoplas, os dois mancais s…

## procedural/pecas/carrinho-de-mao/partes/chassi/receita/

- `ferramentas.js` — carrinho-de-mao/chassi, receita/ferramentas.js — as ferramentas que escrevem os passos das peças do carrinho de mão em milímetro num estado { passos, topo, o…

## procedural/pecas/carrinho-de-mao/partes/chassi/rodadas/

- `receita-03.js` — carrinho-de-mao/chassi — o chassi do carrinho de mão de obra: o tubo de aço redondo único, dobrado, com os punhos de borracha nas manoplas, os dois mancais s…

## procedural/pecas/carrinho-de-mao/partes/pes/

- `receita.js` — carrinho-de-mao/pes — os pés do carrinho de mão: de cada lado um V de tubo de Ø 22 sob o braço, com o fundo arredondado no chão, e as duas travessas de chapa…

## procedural/pecas/carrinho-de-mao/partes/pes/rodadas/

- `receita-03.js` — carrinho-de-mao/pes — os pés do carrinho de mão: de cada lado um V de tubo de Ø 22 sob o braço, com o fundo arredondado no chão, e as duas travessas de chapa…

## procedural/pecas/carrinho-de-mao/partes/roda/

- `receita.js` — carrinho-de-mao/roda — a roda do carrinho de mão pela família `roda-pneu`, perfil `carrinho-de-mao`: o pneu 3.25-8 de Ø 340 e 85 mm de banda, com ombros redo…

## procedural/pecas/carrinho-de-mao/partes/roda/rodadas/

- `receita-01.js` — carrinho-de-mao/roda — a roda do carrinho de mão pela família `roda-pneu`, perfil `carrinho-de-mao`: o pneu 3.25-8 de Ø 340 e 85 mm de banda, com ombros redo…

## procedural/pecas/carrinho-de-mao/referencias/

- `carrinho-de-mao.esboco.mjs` — carrinho-de-mao.esboco.mjs: o rascunho do carrinho de mão de obra inteiro, de uma roda, pelas referências da pessoa (2026-11-11): o chassi num tubo só dobrad…

## procedural/pecas/carro-corrida/

- `DOSSIE.md` — Dossiê: carro-corrida
- `receita.js` — carro-corrida — carro de corrida de rodas descobertas, estilizado: monocoque laranja estreito e longo, nariz que sobe até o cockpit, asa dianteira cinza com …

## procedural/pecas/carro-corrida-futurista/

- `receita.js` — carro-corrida-futurista — carro de corrida de rodas descobertas, azul, baixo e comprido, com monocoque estreito de nariz em rampa, bico e asa dianteira cinza…

## procedural/pecas/carro-corrida-futurista/referencias/

- `alvo.md` — Alvo: carro-corrida-futurista

## procedural/pecas/carro-corrida/referencias/

- `alvo.md` — Alvo: carro-corrida

## procedural/pecas/carro-esportivo-hatch/

- `receita.js` — carro-esportivo-hatch — hatch esportivo estilizado, verde, baixo e comprido, com capô em rampa, teto reto até um aerofólio cinza na ponta do teto, traseira e…

## procedural/pecas/carro-esportivo-hatch/referencias/

- `alvo.md` — Alvo: carro-esportivo-hatch

## procedural/pecas/carro-esportivo-sedan/

- `DOSSIE.md` — Dossiê: carro-esportivo-sedan
- `receita.js` — carro-esportivo-sedan — sedã esportivo estilizado, laranja, baixo e longo, de cabine rebaixada e afunilada, nariz inclinado com faróis amarelos sobre o capô,…

## procedural/pecas/carro-esportivo-sedan/referencias/

- `alvo.md` — Alvo: carro-esportivo-sedan

## procedural/pecas/carro-fastback/

- `ALINHAMENTO.md` — Carro fastback: alinhamento
- `DOSSIE.md` — Dossiê: carro-fastback

## procedural/pecas/carro-fastback/partes/lataria/

- `DOSSIE.md` — Dossiê: carro-fastback/lataria
- `ajustes-de-curva.js` — ajustes-de-curva.js — os ajustes de curva lisa de procedural/pecas/carro-fastback/partes/lataria/receita.js, guardados. ARQUIVO GERADO: não edite à mão.
- `receita.js` — carro-fastback/lataria — o piloto do quarto traseiro: a chapa contínua de lataria do meio da porta (z 0) para trás, lado +x, com o para-lama traseiro salient…

## procedural/pecas/carro-fastback/partes/lataria/rodadas/

- `receita-08.js` — carro-fastback/lataria — o piloto do quarto traseiro: a chapa contínua de lataria do meio da porta (z 0) para trás, lado +x, com o para-lama traseiro salient…

## procedural/pecas/carro-fastback/referencias/

- `frontal.prancha.mjs` — frontal.prancha.mjs — a vista frontal cotada do carro-fastback, segunda das quatro vistas da prancha alvo (skill desenhar-prancha, contrato docs/modelar/usar…
- `lateral.prancha.mjs` — lateral.prancha.mjs — a vista lateral cotada do carro-fastback, primeira das quatro vistas da prancha alvo (skill desenhar-prancha, contrato docs/modelar/usa…
- `superior.prancha.mjs` — superior.prancha.mjs — a vista de cima cotada do carro-fastback, quarta das quatro vistas da prancha alvo (skill desenhar-prancha, contrato docs/modelar/usar…
- `traseira.prancha.mjs` — traseira.prancha.mjs — a vista traseira cotada do carro-fastback, terceira das quatro vistas da prancha alvo (skill desenhar-prancha, contrato docs/modelar/u…

## procedural/pecas/carro-lowpoly-base/

- `ALINHAMENTO.md` — Carro low poly de base: alinhamento
- `DOSSIE.md` — Dossiê: carro-lowpoly-base
- `receita.js` — carro-lowpoly-base — o sedã compacto de três volumes em low poly, genérico e sem marca, gerado pela família `carro-lowpoly`.
- `receita.test.mjs` — A receita do carro low poly de base: o PLANO passa pela normalização com a família, as VARIANTES são os cinco perfis do contrato da família, nem mais nem men…

## procedural/pecas/carro-lowpoly-base/referencias/

- `conferencia-do-solido.mjs` — conferencia-do-solido.mjs — a conferência do sólido do carro de base da família carro-lowpoly (camadas pelo ajudante `solidoPelasVistas`, unidas) contra as f…
- `contornos-da-familia.mjs` — contornos-da-familia.mjs — os contornos da família carro-lowpoly com os parâmetros do carro de base, para conferir contra as folhas da prancha aprovada:
- `detalhes.mjs` — detalhes.mjs — os faróis, a grade e as lanternas do carro low poly de base, a camada de detalhe das folhas, desenhada por último (skill desenhar-prancha, pas…
- `detalhes.test.mjs` — detalhes.test.mjs — a camada de detalhe das folhas (faróis, grade e lanternas, `detalhes.mjs`): cada versão sem alerta e sem colisão em cada folha, coerente …
- `ensaio-solido-pelas-vistas.mjs` — ensaio-solido-pelas-vistas.mjs — ensaio, não teste: o sólido pela interseção das três vistas (`solidoPelasVistas` do núcleo) com os contornos da família carr…
- `esqueleto.mjs` — esqueleto.mjs — a tabela de medidas e os pontos nomeados do carro low poly de base, lidos pelas cinco folhas da prancha (lateral, frontal, traseira, superior…
- `frontal.prancha.mjs` — frontal.prancha.mjs — a vista frontal cotada do carro low poly de base, em projeção (skill desenhar-prancha).
- `lateral.prancha.mjs` — lateral.prancha.mjs — a vista lateral cotada do carro low poly de base (skill desenhar-prancha, contrato docs/modelar/usar/CONTRATO-AUTORIA-PRANCHA.md).
- `secao-eixo-dianteiro.prancha.mjs` — secao-eixo-dianteiro.prancha.mjs — a seção frontal pelo eixo da roda dianteira (z = 1270) do carro low poly de base, pedida pela revisão do motor (skill dese…
- `superior.prancha.mjs` — superior.prancha.mjs — a vista de cima (planta) cotada do carro low poly de base (skill desenhar-prancha).
- `traseira.prancha.mjs` — traseira.prancha.mjs — a vista traseira cotada do carro low poly de base, em projeção (skill desenhar-prancha).

## procedural/pecas/carro-lowpoly-base/rodadas/

- `receita-08.js` — carro-lowpoly-base — o sedã compacto de três volumes em low poly, genérico e sem marca, gerado pela família `carro-lowpoly`.

## procedural/pecas/carro-perua/

- `receita.js` — carro-perua — perua (station wagon) de facetas retas: capô baixo e inclinado, para-brisa em rampa, teto longo e quase plano até uma traseira curta e vertical…

## procedural/pecas/carro-perua/referencias/

- `alvo.md` — Alvo da perua

## procedural/pecas/carro-policia/

- `DOSSIE.md` — Dossiê: carro-policia
- `receita.js` — carro-policia — viatura estilizada de brinquedo: carroceria azul acinzentada com as portas claras, anéis de para-lama e soleira lavanda, cabine que afunila c…

## procedural/pecas/carro-policia/referencias/

- `alvo.md` — Alvo: carro-policia

## procedural/pecas/carro-quadrado/

- `ALINHAMENTO.md` — Carro quadrado: alinhamento
- `DOSSIE.md` — Dossiê: carro-quadrado

## procedural/pecas/carro-quadrado/partes/estudo-arcos/

- `receita.js` — carro-quadrado/estudo-arcos — chapa curva isolada (perfil da lateral traseira com abaulamento vertical, afunilamento longitudinal e vinco de ombro) comparand…

## procedural/pecas/carro-quadrado/partes/lataria/

- `receita.js` — carro-quadrado/lataria — lataria completa da perua quadrada de duas portas (3.962 × 1.670 × 1.390 mm). As medidas vêm de `../../andaime.json` e das quatro fo…

## procedural/pecas/carro-quadrado/partes/lataria/receita/

- `acabamentos.js` — carro-quadrado/lataria/receita/acabamentos.js — acabamentos das portas (a moldura do quebra-vento). Os arcos de roda são estampados na própria malha em chapa…
- `capo.js` — carro-quadrado/lataria/receita/capo.js — capô como peça separada real (gaiola quad com vincos longitudinais, dobra frontal de lombada e rasgos de respiro cor…
- `chapa.js` — carro-quadrado/lataria/receita/chapa.js — gaiola 100% quad da chapa contínua com arcos de roda estampados na própria malha via faixaDeContornoNaRede.
- `coluna.js` — carro-quadrado/lataria/receita/coluna.js — a calha preta na coluna do para-brisa: corre dentro da coluna, paralela à borda de fora do vão do para-brisa, a um…
- `frente-traseira.js` — carro-quadrado/lataria/receita/frente-traseira.js — grade, faróis, setas, lanternas, placas, puxador, fechadura e escapamento.
- `parachoques.js` — carro-quadrado/lataria/receita/parachoques.js — para-choques envolventes com friso claro e frisos laterais conformados na chapa.
- `retrovisor.js` — carro-quadrado/lataria/receita/retrovisor.js — retrovisores externos realistas (base triangular, pedestal curto encorpado, concha aerodinâmica oca varrida e …
- `rodas.js` — carro-quadrado/lataria/receita/rodas.js — a roda com pneu, aro e calota nas quatro posições do andaime e o forro preto de cada arco.
- `teto.js` — carro-quadrado/lataria/receita/teto.js — calha preta e bagageiro do teto, conformados na chapa (peças a mais, sem mudar a forma da chapa).

## procedural/pecas/carro-quadrado/referencias/

- `frontal.prancha.mjs` — frontal.prancha.mjs — rodada 2 após achados do crítico visual sem contexto
- `lateral.prancha.mjs` — lateral.prancha.mjs — rodada 2 após achados do crítico visual sem contexto
- `superior.prancha.mjs` — superior.prancha.mjs — rodada 2 após achados do crítico visual sem contexto
- `traseira.prancha.mjs` — traseira.prancha.mjs — rodada 2 após achados do crítico visual sem contexto

## procedural/pecas/carro-sedan-angular/

- `receita.js` — carro-sedan-angular — sedã de faces retas e angulares, recriado em primitivas do núcleo a partir do modelo "Sedan" do pacote D.

## procedural/pecas/carro-sedan-angular/referencias/

- `alvo.md` — Alvo: carro-sedan-angular

## procedural/pecas/carro-sedan-classico/

- `receita.js` — carro-sedan-classico — sedã de caixa dos anos 80, vermelho, de cabine longa e estufa afunilada, com capô de tomada de ar, para-lamas em volta dos arcos das r…

## procedural/pecas/carro-sedan-classico/referencias/

- `alvo.md` — Alvo: pacote B

## procedural/pecas/carro-sedan-compacto/

- `receita.js` — carro-sedan-compacto — sedã compacto estilizado, de carroceria vermelha, cabine curta e alta, vidros azul claros, para-lamas salientes em volta das rodas, ro…

## procedural/pecas/carro-sedan-compacto/referencias/

- `alvo.md` — Alvo: carro-sedan-compacto

## procedural/pecas/carro-suv/

- `receita.js` — carro-suv — SUV de brinquedo, verde, de teto e traseira cinza em caixa alta, estufa que afunila, frente alta com grade rebaixada e faróis redondos, para-lama…

## procedural/pecas/carro-suv-luxo/

- `receita.js` — carro-suv-luxo — SUV de brinquedo, de carroceria laranja de uma cor, teto longo e quase plano com teto solar, para-brisa em rampa, estufa que afunila para de…

## procedural/pecas/carro-suv-luxo/referencias/

- `alvo.md` — carro-suv-luxo — alvo

## procedural/pecas/carro-suv/referencias/

- `alvo.md` — Alvo: carro-suv

## procedural/pecas/carro-taxi/

- `DOSSIE.md` — Dossiê: carro-taxi
- `receita.js` — carro-taxi — táxi estilizado, amarelo, de frente alta e vertical, chassi cinza mais largo que a carroceria, para-lamas em cápsula em volta das rodas, cabine …

## procedural/pecas/carro-taxi/referencias/

- `alvo.md` — Alvo: carro-taxi

## procedural/pecas/copo-de-vidro/

- `receita.js` — Copo baixo de vidro: uma parte de revolução. Perfil (raio, altura) em mm na `derivar`, girado por `lathe`.

## procedural/pecas/copo-de-vidro/referencias/

- `alvo.md` — Alvo do copo de vidro

## procedural/pecas/disco-de-embreagem/

- `receita.js` — disco-de-embreagem: disco de embreagem com amortecedor de torção, peça inteira de cinco partes (revestimento, chapaDeArraste, cubo, molas, placas). REFERENCI…

## procedural/pecas/disco-de-embreagem/referencias/

- `alvo.md` — Alvo do disco de embreagem

## procedural/pecas/disco-de-freio-ventilado/

- `receita.js` — disco-de-freio-ventilado: disco de freio de uma parte só (`disco`). Eixo da roda em Y, chão em y = 0, pista de y 0 a 24 e chapéu para cima até y 48. Tabela e…

## procedural/pecas/disco-de-freio-ventilado/referencias/

- `alvo.md` — Alvo do disco de freio ventilado

## procedural/pecas/empilhadeira/

- `ALINHAMENTO.md` — Empilhadeira — alinhamento
- `DOSSIE.md` — Dossiê: empilhadeira

## procedural/pecas/empilhadeira/partes/alca/

- `receita.js` — empilhadeira/alca — as duas alças de acesso da empilhadeira, uma atrás de cada coluna da frente do protetor, numa peça rígida presa ao protetor.

## procedural/pecas/empilhadeira/partes/alca/rodadas/

- `receita-02.js` — empilhadeira/alca — as duas alças de acesso da empilhadeira, uma atrás de cada coluna da frente do protetor, numa peça rígida presa ao protetor.

## procedural/pecas/empilhadeira/partes/banco/

- `receita.js` — empilhadeira/banco — o banco do operador da empilhadeira: o assento e o encosto, numa peça rígida sobre a tampa do motor.

## procedural/pecas/empilhadeira/partes/banco/rodadas/

- `receita-03.js` — empilhadeira/banco — o banco do operador da empilhadeira: o assento e o encosto, numa peça rígida sobre a tampa do motor.

## procedural/pecas/empilhadeira/partes/canal-interno/

- `receita.js` — empilhadeira/canal-interno — o canal interno da torre da empilhadeira: os dois canais em U, abertos para dentro, que correm dentro dos canais externos da tor…

## procedural/pecas/empilhadeira/partes/canal-interno/rodadas/

- `receita-01.js` — empilhadeira/canal-interno — o canal interno da torre da empilhadeira: os dois canais em U, abertos para dentro, que correm dentro dos canais externos da tor…

## procedural/pecas/empilhadeira/partes/carcaca/

- `receita.js` — empilhadeira/carcaca — a carcaça da empilhadeira de contrapeso de 2,5 t: chassi, laterais, paralamas, piso com o tapete e os degraus, painel, tampa do motor,…

## procedural/pecas/empilhadeira/partes/carcaca/receita/

- `contornos-da-lateral.js` — empilhadeira/carcaca, receita/contornos-da-lateral.js — o contorno em mm de cada parte da carcaça na vista lateral de caráter (`../../../referencias/carcaca-…
- `ferramentas.js` — empilhadeira/carcaca, receita/ferramentas.js — as ferramentas que escrevem os passos da carcaça em milímetro num estado { passos, topo, origem }, e o contorn…
- `frente.js` — empilhadeira/carcaca, receita/frente.js — a carcaça inteira em mm num estado { passos, topo, origem }: chassi, paralamas, laterais (com o furo da tampa de co…
- `traseira.js` — empilhadeira/carcaca, receita/traseira.js — a traseira da carcaça: capô, grade, fundo da grade, tampa, contrapeso, os rebaixos dele, o pino e o trinco, escri…

## procedural/pecas/empilhadeira/partes/carcaca/rodadas/

- `receita-03.js` — empilhadeira/carcaca — a carcaça da empilhadeira de contrapeso de 2,5 t: chassi, laterais, paralamas, piso com o tapete e os degraus, painel, tampa do motor,…

## procedural/pecas/empilhadeira/partes/carro/

- `receita.js` — empilhadeira/carro — o carro porta-garfos da torre da empilhadeira: a placa (as duas barras de 1.000 mm à frente da torre, as chapas das pontas, os dois mont…

## procedural/pecas/empilhadeira/partes/carro/rodadas/

- `receita-01.js` — empilhadeira/carro — o carro porta-garfos da torre da empilhadeira: a placa (as duas barras de 1.000 mm à frente da torre, as chapas das pontas, os dois mont…

## procedural/pecas/empilhadeira/partes/cilindro-elevacao/

- `receita.js` — empilhadeira/cilindro-elevacao — o cilindro de elevação livre da torre da empilhadeira, no centro, entre os canais: a camisa de Ø 60 sentada na travessa de b…

## procedural/pecas/empilhadeira/partes/cilindro-elevacao/rodadas/

- `receita-01.js` — empilhadeira/cilindro-elevacao — o cilindro de elevação livre da torre da empilhadeira, no centro, entre os canais: a camisa de Ø 60 sentada na travessa de b…

## procedural/pecas/empilhadeira/partes/cilindro-inclinacao/

- `receita.js` — empilhadeira/cilindro-inclinacao — um cilindro de inclinação da torre da empilhadeira, deitado ao longo do comprimento da máquina: a camisa de Ø 90, que entr…

## procedural/pecas/empilhadeira/partes/cilindro-inclinacao/rodadas/

- `receita-01.js` — empilhadeira/cilindro-inclinacao — um cilindro de inclinação da torre da empilhadeira, deitado ao longo do comprimento da máquina: a camisa de Ø 90, que entr…

## procedural/pecas/empilhadeira/partes/coluna-direcao/

- `receita.js` — empilhadeira/coluna-direcao — a coluna de direção da empilhadeira, que sai do painel inclinada para trás até o cubo do volante, com os pedais na rampa do pai…

## procedural/pecas/empilhadeira/partes/coluna-direcao/rodadas/

- `receita-01.js` — empilhadeira/coluna-direcao — a coluna de direção da empilhadeira, que sai do painel inclinada para trás até o cubo do volante, com os pedais na rampa do pai…

## procedural/pecas/empilhadeira/partes/correntes/

- `receita.js` — empilhadeira/correntes — as correntes de elevação da torre da empilhadeira, na pose de transporte: as duas do cilindro de elevação, da cabeça dele à travessa…

## procedural/pecas/empilhadeira/partes/correntes/rodadas/

- `receita-01.js` — empilhadeira/correntes — as correntes de elevação da torre da empilhadeira, na pose de transporte: as duas do cilindro de elevação, da cabeça dele à travessa…

## procedural/pecas/empilhadeira/partes/eixo-dianteiro/

- `receita.js` — empilhadeira/eixo-dianteiro — o eixo dianteiro motriz da empilhadeira: o tubo de Ø 150 de flange a flange com o bojo do diferencial no meio e os dois assento…

## procedural/pecas/empilhadeira/partes/eixo-dianteiro/rodadas/

- `receita-02.js` — empilhadeira/eixo-dianteiro — o eixo dianteiro motriz da empilhadeira: o tubo de Ø 150 de flange a flange com o bojo do diferencial no meio e os dois assento…

## procedural/pecas/empilhadeira/partes/eixo-traseiro/

- `receita.js` — empilhadeira/eixo-traseiro — o eixo traseiro direcional da empilhadeira: a viga de 120 x 100 mm com o olhal do pino de articulação no meio, o suporte desse p…

## procedural/pecas/empilhadeira/partes/eixo-traseiro/rodadas/

- `receita-01.js` — empilhadeira/eixo-traseiro — o eixo traseiro direcional da empilhadeira: a viga de 120 x 100 mm com o olhal do pino de articulação no meio, o suporte desse p…

## procedural/pecas/empilhadeira/partes/escape/

- `receita.js` — empilhadeira/escape — o tubo de escape da empilhadeira: o tubo de pé na tampa do capô, atrás da coluna de trás do lado direito do protetor, com a ponta curva…

## procedural/pecas/empilhadeira/partes/escape/rodadas/

- `receita-02.js` — empilhadeira/escape — o tubo de escape da empilhadeira: o tubo de pé na tampa do capô, atrás da coluna de trás do lado direito do protetor, com a ponta curva…

## procedural/pecas/empilhadeira/partes/garfo/

- `receita.js` — empilhadeira/garfo — um garfo da empilhadeira, em L: a haste de pé, que pendura na face da frente das barras do carro, o calcanhar e a lâmina de 1.070 x 100 …

## procedural/pecas/empilhadeira/partes/garfo/rodadas/

- `receita-01.js` — empilhadeira/garfo — um garfo da empilhadeira, em L: a haste de pé, que pendura na face da frente das barras do carro, o calcanhar e a lâmina de 1.070 x 100 …

## procedural/pecas/empilhadeira/partes/glp/

- `receita.js` — empilhadeira/glp — o cilindro de GLP da empilhadeira, deitado de través sobre a tampa do capô, com o berço e as duas cintas, numa peça rígida sobre o contrap…

## procedural/pecas/empilhadeira/partes/glp/rodadas/

- `receita-02.js` — empilhadeira/glp — o cilindro de GLP da empilhadeira, deitado de través sobre a tampa do capô, com o berço e as duas cintas, numa peça rígida sobre o contrap…

## procedural/pecas/empilhadeira/partes/protetor/

- `receita.js` — empilhadeira/protetor — o protetor do operador da empilhadeira: as quatro colunas, o quadro do teto com as travessas, a grade do teto, as luzes de trabalho, …

## procedural/pecas/empilhadeira/partes/protetor/rodadas/

- `receita-02.js` — empilhadeira/protetor — o protetor do operador da empilhadeira: as quatro colunas, o quadro do teto com as travessas, a grade do teto, as luzes de trabalho, …

## procedural/pecas/empilhadeira/partes/roda-dianteira/

- `receita.js` — empilhadeira/roda-dianteira — a roda dianteira da empilhadeira pela família `roda-pneu`: o pneu pneumático industrial de Ø 705 e banda de 250 mm (o 7.00-12 d…

## procedural/pecas/empilhadeira/partes/roda-dianteira/rodadas/

- `receita-02.js` — empilhadeira/roda-dianteira — a roda dianteira da empilhadeira pela família `roda-pneu`: o pneu pneumático industrial de Ø 705 e banda de 250 mm (o 7.00-12 d…

## procedural/pecas/empilhadeira/partes/roda-traseira/

- `receita.js` — empilhadeira/roda-traseira — a roda traseira direcional da empilhadeira pela família `roda-pneu`: o pneu pneumático industrial de Ø 568 e banda de 208 mm no …

## procedural/pecas/empilhadeira/partes/roda-traseira/rodadas/

- `receita-02.js` — empilhadeira/roda-traseira — a roda traseira direcional da empilhadeira pela família `roda-pneu`: o pneu pneumático industrial de Ø 568 e banda de 208 mm no …

## procedural/pecas/empilhadeira/partes/torre/

- `receita.js` — empilhadeira/torre — a parte fixa da torre da empilhadeira: os dois canais externos em U, abertos para dentro, com as três travessas de trás e a orelha do ci…

## procedural/pecas/empilhadeira/partes/torre/rodadas/

- `receita-01.js` — empilhadeira/torre — a parte fixa da torre da empilhadeira: os dois canais externos em U, abertos para dentro, com as três travessas de trás e a orelha do ci…

## procedural/pecas/empilhadeira/partes/volante/

- `receita.js` — empilhadeira/volante — o volante da empilhadeira: o aro, o cubo e os três raios, que giram em torno da coluna de direção.

## procedural/pecas/empilhadeira/partes/volante/rodadas/

- `receita-01.js` — empilhadeira/volante — o volante da empilhadeira: o aro, o cubo e os três raios, que giram em torno da coluna de direção.

## procedural/pecas/empilhadeira/referencias/

- `carcaca-traseira.esboco.mjs` — carcaca-traseira.esboco.mjs — o rascunho da traseira da carcaça (capô, tampa, grade e contrapeso) sozinha, sem o poço da roda.
- `carcaca.esboco.mjs` — carcaca.esboco.mjs — o rascunho da carcaça inteira da empilhadeira: chassi, laterais, paralamas, piso, painel, tampa do motor, colunas e a traseira, para o e…
- `eixos-rodas.esboco.mjs` — eixos-rodas.esboco.mjs — o rascunho dos eixos e das rodas da empilhadeira (fatia 3): o eixo dianteiro motriz com o diferencial e os dois cubos, o eixo trasei…
- `empilhadeira.esboco.mjs` — empilhadeira.esboco.mjs — o rascunho da máquina inteira: a carcaça (`carcaca.esboco.mjs`, com a traseira de `carcaca-traseira.esboco.mjs`), os eixos e as rod…
- `protetor-posto.esboco.mjs` — protetor-posto.esboco.mjs — o rascunho do protetor do operador, do posto do operador e dos acessórios da empilhadeira (fatias 5, 6 e 7 do plano), montado sob…
- `torre-garfos.esboco.mjs` — torre-garfos.esboco.mjs — o rascunho da torre e dos garfos da empilhadeira (fatia 4): o pé da torre no eixo dianteiro, os dois canais externos com as travess…

## procedural/pecas/empilhadeira/referencias/carcaca-lado.ia.pacote/

- `roteiro.md` — Roteiro da análise

## procedural/pecas/escrivaninha-com-gaveta/

- `receita.js` — escrivaninha-com-gaveta — escrivaninha de carvalho de 1200 por 600 mm de tampo e 750 mm de altura, com quatro pés retos, uma saia de quatro travessas, tampo …

## procedural/pecas/escrivaninha-com-gaveta/referencias/

- `alvo.md` — Alvo da escrivaninha com gaveta

## procedural/pecas/esqueleto-humanoide/

- `DOSSIE.md` — Dossiê: esqueleto-humanoide
- `receita.js` — receita.js — a peça de bolas e bastões do esqueleto humanoide, na pose zero. Lê o esqueleto resolvido que `npm run esqueleto -- --proporcoes=procedural/pecas…

## procedural/pecas/esqueleto-humanoide/referencias/

- `alvo.md` — Alvo do esqueleto humanoide

## procedural/pecas/filtro-de-oleo/

- `receita.js` — filtro-de-oleo: filtro de óleo de rosca de 76 x 80 mm, de pé sobre a junta. Referencial do acervo: Y para cima, chão em y 0 (a face de baixo da junta), eixo …

## procedural/pecas/filtro-de-oleo/referencias/

- `alvo.md` — Alvo do filtro de óleo

## procedural/pecas/freezer-horizontal/

- `receita.js` — freezer-horizontal — freezer horizontal de tampo: corpo branco sobre o chão, junta escura que cobre o topo do corpo, tampo arredondado assentado sobre a junt…

## procedural/pecas/freezer-horizontal/referencias/

- `alvo.md` — Alvo do freezer horizontal

## procedural/pecas/furgao/

- `DOSSIE.md` — Dossiê: furgao
- `receita.js` — furgao — furgão (van) estilizado, azul, de volume único alto e longo, capô curto inclinado, para-brisa grande, cabine que afunila para o teto, painel de teto…

## procedural/pecas/furgao-realista/

- `DOSSIE.md` — Dossiê: furgao-realista
- `estacoes-do-parachoque.test.mjs` — As estações dos para-choques (fatia 3 do plano gaiola-rala-na-origem): a reta tem a seção igual de ponta a ponta e só leva estação onde algo muda.
- `receita.js` — furgao-realista — furgão médio de teto alto com cabine de bico curto, na etapa 5 de 7 da modelagem (plano docs/modelar/planos/2026-10-30-furgao-realista.md, …
- `vidro-plano.test.mjs` — O cristal plano do furgão como um polígono só (receita/vidro-plano.js): passa a gaiola plana e o bojo dentro de PLANICIDADE_MAXIMA_MM; recusa o bojo de 0,5 m…

## procedural/pecas/furgao-realista/receita/

- `detalhes.js` — furgao-realista, receita/detalhes.js — os detalhes pequenos da etapa 8 (2026-11-09), aprovados pela pessoa nos esboços de docs/modelar/banco-de-provas/furgao…
- `farol.js` — furgao-realista, receita/farol.js — os contornos das luzes da frente e da grade e das lanternas de trás: o farol, a luz de canto e o pisca lateral (etapa 8, …
- `forma.js` — furgao-realista, receita/forma.js — a forma da chapa em milímetro: os perfis da frente, de trás, a seção frontal e a planta (`forma`), os anéis horizontais e…
- `gaiola.js` — furgao-realista, receita/gaiola.js — a gaiola da chapa (`derivar`): os anéis com as colunas, as faces, a cobertura do teto, o espelho, as voltas das portas e…
- `geometria.js` — furgao-realista, receita/geometria.js — as contas que os outros assuntos usam: a conversão para metro, as curvas 2D em milímetro (o contorno com raios, o com…
- `interior.js` — furgao-realista, receita/interior.js — o interior (etapa 5), todo dentro da chapa: o piso, a divisória, os dois bancos e o painel, cada um com o perfil que o…
- `janela.js` — furgao-realista, receita/janela.js — os contornos da janela da cabine (2026-11-12, pelo alvo aprovado pela pessoa): um vão de vidro só, com uma borracha cont…
- `luzes.js` — furgao-realista, receita/luzes.js — por dentro das luzes da frente (etapa 8, `referencias/luzes.md`): o interior do farol (duas conchas de revolução e o copi…
- `nomes.js` — furgao-realista, receita/nomes.js — os nomes das partes, que o PLANO, os PASSOS e os contatos citam: as listas por grupo (rodas, forros, abas, plástico, cris…
- `plastico.js` — furgao-realista, receita/plastico.js — o plástico de baixo (etapa 3), por fora da chapa: a saia, as molduras e o alargamento dos arcos, o forro dos arcos e o…
- `retrovisor.js` — furgao-realista, receita/retrovisor.js — os dois retrovisores externos (2026-11-12), traduzidos do esboço aprovado `docs/modelar/banco-de-provas/furgao-reali…
- `rodas.js` — furgao-realista, receita/rodas.js — a roda da família `roda-pneu`: o registro das famílias, a chamada pelo perfil da TABELA e a soma da base aos ids locais d…
- `vidro-plano.js` — furgao-realista, receita/vidro-plano.js — o cristal plano como um polígono só. O cristal de um vão plano (o para-brisa e as portas traseiras) nasce como o pe…

## procedural/pecas/furgao-realista/referencias/

- `alvo.md` — Alvo: furgao-realista
- `luzes.md` — As luzes do furgão realista por dentro
- `quatro-vistas.prancha.mjs` — quatro-vistas.prancha.mjs — a prancha ortográfica cotada do furgao-realista, alvo de medida das etapas de modelagem (skill desenhar-prancha, contrato docs/mo…

## procedural/pecas/furgao-realista/rodadas/

- `receita-23.js` — furgao-realista — furgão médio de teto alto com cabine de bico curto, na etapa 5 de 7 da modelagem (plano docs/modelar/planos/2026-10-30-furgao-realista.md, …
- `receita-26.js` — furgao-realista — furgão médio de teto alto com cabine de bico curto, na etapa 5 de 7 da modelagem (plano docs/modelar/planos/2026-10-30-furgao-realista.md, …

## procedural/pecas/furgao/referencias/

- `alvo.md` — Alvo: furgao

## procedural/pecas/garrafa-de-vidro/

- `receita.js` — garrafa-de-vidro — garrafa de boca larga, sem tampa, uma parte (`garrafa`). O alvo está em referencias/alvo.md. O perfil de revolução (raio, altura) é uma li…

## procedural/pecas/garrafa-de-vidro/referencias/

- `alvo.md` — Alvo da garrafa de vidro

## procedural/pecas/geladeira-compacta-branca/

- `receita.js` — geladeira-compacta-branca — frigobar alto de uma porta, todo branco: gabinete de cantos levemente arredondados, porta de placa com as bordas arredondadas, um…

## procedural/pecas/geladeira-compacta-branca/referencias/

- `alvo.md` — Alvo: geladeira compacta branca

## procedural/pecas/instalacao-solar/

- `conferencias.mjs` — instalacao-solar/conferencias — as conferências de medida da obra, sobre a montagem resolvida `montagem.json`.
- `conferencias.test.mjs` — instalacao-solar/conferencias.test — fixa, com os valores provisórios do telhado e do kit, o que a montagem da instalação solar mede.

## procedural/pecas/instalacao-solar/partes/casa/

- `receita.js` — instalacao-solar/casa — a casa onde vai a instalação solar, em volumes simples: a casa maior, a extensão da esquerda e a casa vizinha de telhado metálico, co…

## procedural/pecas/instalacao-solar/partes/emenda/

- `receita.js` — instalacao-solar/emenda — a barra estriada que entra em pé na câmara do rasgo lateral de dois perfis para uni-los, com dois parafusos allen.

## procedural/pecas/instalacao-solar/partes/grampo-intermediario/

- `receita.js` — instalacao-solar/grampo-intermediario — a tampa estriada que aperta as molduras de dois painéis vizinhos de 40 mm, com parafuso allen e porca de canal.

## procedural/pecas/instalacao-solar/partes/grampo-ponta-30/

- `receita.js` — instalacao-solar/grampo-ponta-30 — o grampo de ponta em "Z" para moldura de 30 a 35 mm, com parafuso allen e porca de canal.

## procedural/pecas/instalacao-solar/partes/grampo-ponta-40/

- `receita.js` — instalacao-solar/grampo-ponta-40 — o grampo de ponta em "Z" para moldura de 40 mm, com parafuso allen e porca de canal.

## procedural/pecas/instalacao-solar/partes/haste/

- `receita.js` — instalacao-solar/haste — a haste rosca dupla de inox de 250 mm, com a borracha de vedação, as arruelas e as porcas.

## procedural/pecas/instalacao-solar/partes/painel-30/

- `receita.js` — instalacao-solar/painel-30 — o painel solar de 1722 por 1134 mm com moldura de alumínio de 30 mm de altura.

## procedural/pecas/instalacao-solar/partes/painel-40/

- `receita.js` — instalacao-solar/painel-40 — o painel solar de 1812 por 1046 mm com moldura de alumínio de 40 mm de altura.

## procedural/pecas/instalacao-solar/partes/perfil/

- `receita.js` — instalacao-solar/perfil — o trilho de alumínio extrudado de 1,35 m que leva os grampos dos painéis.

## procedural/pecas/instalacao-solar/partes/suporte-l/

- `receita.js` — instalacao-solar/suporte-l — o suporte em L de alumínio que liga a haste ao perfil, com a borracha do pé e o parafuso do rasgo.

## procedural/pecas/instalacao-solar/partes/telhado/

- `receita.js` — instalacao-solar/telhado — um trecho de uma água de telhado de fibrocimento ondulado sobre as vigas de madeira, sem a casa, e a locação da obra nele (onde en…

## procedural/pecas/instalacao-solar/referencias/

- `kit.md` — Instalação solar: o alvo de forma das peças do kit

## procedural/pecas/jipe-aberto/

- `receita.js` — jipe-aberto — jipe aberto de poucos polígonos: banheira verde baixa sem teto nem portas, para-brisa inclinado com moldura e vidro, arco de segurança em barra…

## procedural/pecas/jipe-aberto/referencias/

- `alvo.md` — Alvo do jipe-aberto

## procedural/pecas/jogo-caixa-registradora/

- `DOSSIE.md` — Dossiê: jogo-caixa-registradora
- `receita.js` — jogo-caixa-registradora — balcão de caixa de supermercado com esteira, para o jogo (plano 2026-12-10-pecas-do-jogo, fatia 3).

## procedural/pecas/jogo-caixa-registradora/referencias/

- `alvo.md` — Alvo: balcão de caixa de supermercado com esteira

## procedural/pecas/jogo-caixa-registradora/rodadas/

- `receita-02.js` — jogo-caixa-registradora — balcão de caixa de supermercado com esteira, para o jogo (plano 2026-12-10-pecas-do-jogo, fatia 3).

## procedural/pecas/jogo-carrinho/

- `DOSSIE.md` — Dossiê: jogo-carrinho
- `receita.js` — jogo-carrinho — carrinho de supermercado cartoon low poly, o protagonista da corrida do jogo educativo (plano 2026-12-10-pecas-do-jogo, fatia 3, carrinho novo).

## procedural/pecas/jogo-carrinho/referencias/

- `alvo.md` — Alvo: carrinho de supermercado cartoon, protagonista da corrida

## procedural/pecas/jogo-carrinho/rodadas/

- `receita-03.js` — jogo-carrinho — carrinho de supermercado cartoon low poly, o protagonista da corrida do jogo educativo (plano 2026-12-10-pecas-do-jogo, fatia 3, carrinho novo).

## procedural/pecas/jogo-casa/

- `DOSSIE.md` — Dossiê: jogo-casa
- `receita.js` — jogo-casa — casa simples cartoon low poly para o jogo educativo (plano 2026-12-10-pecas-do-jogo, fatia 4).

## procedural/pecas/jogo-casa/referencias/

- `alvo.md` — Alvo: casa do jogo

## procedural/pecas/jogo-casa/rodadas/

- `receita-02.js` — jogo-casa — casa simples cartoon low poly para o jogo educativo (plano 2026-12-10-pecas-do-jogo, fatia 4).

## procedural/pecas/jogo-gondola/

- `DOSSIE.md` — Dossiê: jogo-gondola
- `receita.js` — jogo-gondola — gôndola de supermercado para o jogo (plano 2026-12-10-pecas-do-jogo, fatia 3).

## procedural/pecas/jogo-gondola/referencias/

- `alvo.md` — Alvo: gôndola de supermercado

## procedural/pecas/jogo-gondola/rodadas/

- `receita-03.js` — jogo-gondola — gôndola de supermercado para o jogo (plano 2026-12-10-pecas-do-jogo, fatia 3).

## procedural/pecas/jogo-produtos/caixa/

- `receita.js` — jogo-produtos/caixa — caixa de cereal genérica para o jogo (plano 2026-12-10-pecas-do-jogo, fatia 2).

## procedural/pecas/jogo-produtos/caixa/referencias/

- `alvo.md` — Alvo: caixa de cereal genérica

## procedural/pecas/jogo-produtos/fruta/

- `receita.js` — jogo-produtos/fruta — maçã verde com cabinho e folha para o jogo (plano 2026-12-10-pecas-do-jogo, fatia 2).

## procedural/pecas/jogo-produtos/fruta/referencias/

- `alvo.md` — Alvo: maçã verde

## procedural/pecas/jogo-produtos/garrafa/

- `receita.js` — jogo-produtos/garrafa — garrafa de leite ou suco genérica para o jogo (plano 2026-12-10-pecas-do-jogo, fatia 2).

## procedural/pecas/jogo-produtos/garrafa/referencias/

- `alvo.md` — Alvo: garrafa de leite ou suco genérica

## procedural/pecas/jogo-produtos/lata/

- `receita.js` — jogo-produtos/lata — lata de refrigerante genérica para o jogo (plano 2026-12-10-pecas-do-jogo, fatia 2).

## procedural/pecas/jogo-produtos/lata/referencias/

- `alvo.md` — Alvo: lata de refrigerante genérica

## procedural/pecas/jogo-produtos/pacote/

- `receita.js` — jogo-produtos/pacote — pacote de salgadinho ou biscoito genérico para o jogo (plano 2026-12-10-pecas-do-jogo, fatia 2).

## procedural/pecas/jogo-produtos/pacote/referencias/

- `alvo.md` — Alvo: pacote de salgadinho genérico

## procedural/pecas/junta-do-cabecote/

- `receita.js` — junta-do-cabecote — junta de cabeçote multicamada de aço para motor de quatro cilindros em linha, peça inteira.

## procedural/pecas/junta-do-cabecote/referencias/

- `alvo.md` — Alvo da junta do cabeçote

## procedural/pecas/kukri/

- `receita.js` — kukri — faca de lâmina curva de desenho moderno, deitada, em duas partes: `lamina` e `cabo`. A lâmina é uma `chapaDeContorno` (o contorno da foto, o chanfro …

## procedural/pecas/kukri/referencias/

- `alvo.md` — Alvo da kukri

## procedural/pecas/kukri/rodadas/

- `receita-01.js` — kukri — faca de lâmina curva de desenho moderno, deitada, em duas partes: `lamina` e `cabo`. Cada parte é uma gaiola de `gaiolaPorLacos`: a lâmina em laços p…

## procedural/pecas/lava-loucas-compacta-branca/

- `receita.js` — lava-loucas-compacta-branca — lava-louças compacta branca de embutir sob bancada, com caixa branca, painel de controle na faixa de cima da frente, porta, pux…

## procedural/pecas/lava-loucas-compacta-branca/referencias/

- `alvo.md` — Alvo: lava-louças compacta branca

## procedural/pecas/lavadora-secadora-branca/

- `receita.js` — lavadora-secadora-branca — lavadora e secadora de roupa branca de porta frontal: caixa branca com um rebaixo na frente-topo que guarda o painel escuro (com a…

## procedural/pecas/lavadora-secadora-branca/referencias/

- `alvo.md` — Alvo: lavadora e secadora branca de porta frontal

## procedural/pecas/mesa-de-centro-oval/

- `receita.js` — mesa-de-centro-oval — mesa de centro de luxo: tampo de mármore oval de pista (1200 por 600 mm), quatro pés de latão com capitel e sapata em degrau, aro infer…

## procedural/pecas/mesa-de-centro-oval/referencias/

- `alvo.md` — Alvo da mesa de centro oval

## procedural/pecas/mesa-de-jantar/

- `receita.js` — mesa-de-jantar — mesa de jantar retangular de carvalho maciço: tampo de 1800 por 900 mm com 30 mm de espessura, quatro pés de 70 mm que afinam até 45 mm no c…

## procedural/pecas/mesa-de-jantar/referencias/

- `alvo.md` — Alvo da mesa de jantar

## procedural/pecas/mesa-quadrada-escura/

- `receita.js` — mesa-quadrada-escura — mesa quadrada de madeira escura: tampo de 980 por 980 mm, quatro pés de 80 mm, quatro saias sob o tampo e oito cantoneiras de reforço …

## procedural/pecas/mesa-quadrada-escura/referencias/

- `alvo.md` — Alvo da mesa quadrada escura

## procedural/pecas/micro-ondas-branco/

- `receita.js` — micro-ondas-branco — micro-ondas de bancada: corpo de metal claro sobre uma base escura, porta com janela à esquerda, painel detalhado em coluna alta à direi…

## procedural/pecas/micro-ondas-branco/referencias/

- `alvo.md` — Alvo do micro-ondas branco

## procedural/pecas/onibus-rodoviario/

- `receita.js` — onibus-rodoviario — ônibus de viagem de 12 m, de carroceria branca, fileira de nove vidros escuros com colunas finas, para-brisa grande de frente quase verti…

## procedural/pecas/onibus-rodoviario/referencias/

- `alvo.md` — alvo: onibus-rodoviario

## procedural/pecas/onibus-urbano/

- `receita.js` — onibus-urbano — ônibus urbano de 11,5 m de comprimento e 3,68 m de altura, de carroceria verde com a fileira de seis janelas por lado, a frente de vidro que …

## procedural/pecas/onibus-urbano/referencias/

- `alvo.md` — Alvo: ônibus urbano

## procedural/pecas/picape-angular/

- `receita.js` — picape-angular — picape de cabine afunilada e caçamba aberta (fundo, paredes laterais e tampa traseira), com santantônio atrás da cabine, para-choques de bar…

## procedural/pecas/picape-angular/referencias/

- `alvo.md` — Alvo: picape-angular

## procedural/pecas/picape-compacta/

- `DOSSIE.md` — Dossiê: picape-compacta
- `receita.js` — picape-compacta — picape de brinquedo, de carroceria verde, cabine curta e afunilada na frente, caçamba aberta atrás de paredes grossas, chassi cinza mais la…

## procedural/pecas/picape-compacta/referencias/

- `alvo.md` — Alvo: picape-compacta

## procedural/pecas/picape-plataforma/

- `receita.js` — picape-plataforma — picape de brinquedo de cabine curta e afunilada, cinza claro, com vidros azul claros, caçamba rasa de borda larga e piso escuro, aletas e…

## procedural/pecas/picape-plataforma/referencias/

- `alvo.md` — Alvo: picape-plataforma

## procedural/pecas/pistao-de-motor/

- `receita.js` — pistao-de-motor — pistão de motor com pino e três anéis: cabeça com dois rebaixos de válvula, três canaletas de anel, saia lisa oca, cubos do pino nas latera…

## procedural/pecas/pistao-de-motor/referencias/

- `alvo.md` — Alvo do pistão de motor

## procedural/pecas/poltrona-moderna-branca/

- `receita.js` — poltrona-moderna-branca — poltrona de estofado com dois braços, assento e encosto sobre uma base, com quatro pés de madeira.

## procedural/pecas/poltrona-moderna-branca/referencias/

- `alvo.md` — Alvo da poltrona moderna branca

## procedural/pecas/poltrona-vime-azul/

- `receita.js` — poltrona-vime-azul — poltrona de vime sobre quatro pés, com base de vime, dois braços, encosto de vime, almofada de assento e almofada de encosto girada para…

## procedural/pecas/poltrona-vime-azul/referencias/

- `alvo.md` — Alvo da poltrona de vime

## procedural/pecas/poltrona-vime-roxa/

- `receita.js` — poltrona-vime-roxa — poltrona de vime com base baixa, braços, encosto alto de vime e duas almofadas de tecido: a do assento e a do encosto, esta girada 12 gr…

## procedural/pecas/poltrona-vime-roxa/referencias/

- `alvo.md` — Alvo da poltrona de vime

## procedural/pecas/prato-fundo/

- `DOSSIE.md` — Dossiê: prato-fundo
- `receita.js` — Prato fundo de cerâmica branca: uma parte só (`prato`), uma revolução em y de um perfil de seção fechada (casca de 5 mm).

## procedural/pecas/prato-fundo/referencias/

- `alvo.md` — Alvo do prato fundo

## procedural/pecas/radiador/

- `DOSSIE.md` — Dossiê: radiador
- `receita.js` — radiador: radiador de alumínio de fluxo cruzado, núcleo de 600 x 400 x 40 mm entre dois tanques de 50 mm, peça inteira. Referencial do acervo: Y para cima, c…

## procedural/pecas/radiador/referencias/

- `alvo.md` — Alvo do radiador

## procedural/pecas/robo-humanoide/

- `ALINHAMENTO.md` — Robô humanoide, braço direito: rodada de alinhamento
- `DOSSIE.md` — Dossiê: robo-humanoide

## procedural/pecas/robo-humanoide/partes/antebraco/

- `receita.js` — robo-humanoide/antebraco — antebraço direito: casca com duas hastes expostas por baixo, do cotovelo ao punho.

## procedural/pecas/robo-humanoide/partes/braco/

- `receita.js` — robo-humanoide/braco — braço direito: casca cinza com painel escuro, do centro do ombro ao centro do cotovelo.

## procedural/pecas/robo-humanoide/partes/cotovelo/

- `receita.js` — robo-humanoide/cotovelo — cotovelo direito: dobradiça com cilindro, de eixo paralelo ao de flexão do ombro.

## procedural/pecas/robo-humanoide/partes/falange-distal/

- `receita.js` — robo-humanoide/falange-distal — terceira falange, a da ponta do dedo, com a ponta arredondada; a mesma receita serve aos quatro dedos e ao polegar.

## procedural/pecas/robo-humanoide/partes/falange-media/

- `receita.js` — robo-humanoide/falange-media — segunda falange, entre a proximal e a distal; a mesma receita serve aos quatro dedos.

## procedural/pecas/robo-humanoide/partes/falange-proximal/

- `receita.js` — robo-humanoide/falange-proximal — primeira falange, a que gira no nó da palma; a mesma receita serve aos quatro dedos e ao polegar.

## procedural/pecas/robo-humanoide/partes/ombro/

- `receita.js` — robo-humanoide/ombro — disco de junta do ombro direito, preso ao tronco, com os dois eixos perpendiculares de flexão e de abdução.

## procedural/pecas/robo-humanoide/partes/palma/

- `receita.js` — robo-humanoide/palma — palma da mão direita: placa de 90 mm de largura com os nós dos quatro dedos e a saída inclinada do polegar.

## procedural/pecas/robo-humanoide/partes/polegar-base/

- `receita.js` — robo-humanoide/polegar-base — base do polegar direito: elo que gira no eixo inclinado da palma e leva as duas falanges do polegar para fora do plano dos dedos.

## procedural/pecas/robo-humanoide/partes/punho/

- `receita.js` — robo-humanoide/punho — punho direito: anel que gira em torno do antebraço e carrega o eixo de flexão da mão.

## procedural/pecas/robo-humanoide/referencias/

- `alvo.md` — Alvo do braço direito do robô humanoide
- `braco-proporcao.esboco.mjs` — braco-proporcao.esboco.mjs — as opções de proporção do braço direito do robô humanoide, em blocos sobre o esqueleto.

## procedural/pecas/roda-esportiva/

- `DOSSIE.md` — Dossiê: roda-esportiva
- `receita.js` — roda-esportiva — roda de liga leve de 19 polegadas com pneu 245/40 R19, etapa 1 (aro, raios, tampa central, parafusos, válvula e pneu), nas duas variantes do…

## procedural/pecas/roda-esportiva/referencias/

- `alvo.md` — Alvo da roda esportiva

## procedural/pecas/roda-esportiva/rodadas/

- `receita-06.js` — roda-esportiva — roda de liga leve de 19 polegadas com pneu 245/40 R19, etapa 1 (aro, raios, tampa central, parafusos, válvula e pneu), nas duas variantes do…

## procedural/pecas/sedan-chassi-e-lataria/

- `ALINHAMENTO.md` — Sedã em chassi e lataria: alinhamento

## procedural/pecas/sedan-chassi-e-lataria/alta-definicao/

- `aba-no-sedan.rascunho.mjs` — aba-no-sedan.rascunho.mjs — RASCUNHO da opção `aba` do `paineisPorVaos` sobre a lataria de baixo do sedã (atrito 3 do RECEITA.md), sem trocar o forro da rece…
- `alvo.mjs` — alvo.mjs: o alvo do segundo ciclo de alta definição do sedã (fatia 4c do plano do núcleo para qualquer mecanismo). O trecho é o do primeiro ciclo: o corpo de…
- `andar-de-cima.esboco.mjs` — andar-de-cima.esboco.mjs: o terceiro ciclo de alta definição do sedã. O andar de baixo do segundo ciclo (o corpo de baixo do lado direito e a metade direita …
- `caminho-a-gaiola-da-casca.esboco.mjs` — caminho-a-gaiola-da-casca.esboco.mjs: o segundo ciclo de alta definição do sedã, pelo caminho A (a grade de estações por colunas). O trecho é o corpo de baix…
- `carro-inteiro.esboco.mjs` — carro-inteiro.esboco.mjs: o quinto ciclo de alta definição do sedã, o carro inteiro. A lataria vem de `frente-e-traseira.esboco.mjs`, que encadeia o andar de…
- `carro-pela-receita.mjs` — carro-pela-receita.mjs: o carro inteiro montado pelas cinco receitas de `../partes/` (carroceria, vidros, frente-e-traseira, rodas e acessórios), como uma re…
- `chassi-aparado.esboco.mjs` — chassi-aparado.esboco.mjs: o carro inteiro do ciclo 5 com o chassi aparado pela operação `aparar`, e não pelas seções tiradas do alvo.
- `espelho.mjs` — espelho.mjs: o lado esquerdo das peças soltas do sedã em alta definição (ciclo 5). A chapa que cruza o eixo (o corpo de baixo, a cabine, os painéis da frente…
- `exportar-trecho.mjs` — exportar-trecho.mjs: grava em OBJ, em metro, as partes pedidas de um esboço ou de uma receita, para a vista de três quartos lado a lado deste ciclo. `npm run…
- `frente-e-traseira.esboco.mjs` — frente-e-traseira.esboco.mjs: o quarto ciclo de alta definição do sedã, levado ao carro inteiro no quinto. No ciclo 5 cada gaiola por estações é a metade x >…
- `relato-do-carro.mjs` — relato-do-carro.mjs: o relato de contatos no modo estrito sobre o carro montado pelas cinco receitas (`carro-pela-receita.mjs`), com os contatos que o esboço…
- `tempo-das-etapas.mjs` — tempo-das-etapas.mjs: o tempo de montar cada etapa do sedã pela receita (só `executarReceita`, sem as medidas) e o do carro inteiro pelas cinco juntas, em se…

## procedural/pecas/sedan-chassi-e-lataria/alta-definicao/ciclo-1/

- `alvo.mjs` — alvo.mjs: o alvo comum dos dois caminhos do primeiro ciclo de alta definição do sedã (fatia 4c do plano do núcleo para qualquer mecanismo). O trecho é o corp…
- `caminho-a-gaiola-da-casca.esboco.mjs` — caminho-a-gaiola-da-casca.esboco.mjs: o caminho A do primeiro ciclo de alta definição do sedã. A casca facetada vira gaiola de subdivisão: as estações são os…
- `caminho-b-rede-de-curvas.esboco.mjs` — caminho-b-rede-de-curvas.esboco.mjs: o caminho B do primeiro ciclo de alta definição do sedã. A gaiola sai de `gaiolaPorRede`, com as curvas de feição desenh…
- `medir.mjs` — medir.mjs: o que o primeiro ciclo de alta definição mede e nenhuma ferramenta do repositório dá: o tempo de montagem, o número de faces por parte e o raio da…

## procedural/pecas/sedan-chassi-e-lataria/partes/_comum/

- `forro.mjs` — sedan-chassi-e-lataria/partes/_comum/forro.mjs: o forro de um vão entre painéis, a faixa fina por trás dele que o fecha.
- `recorte.mjs` — sedan-chassi-e-lataria/partes/_comum/recorte.mjs: o recorte de uma etapa do sedã no conjunto que o esboço do carro inteiro monta.
- `sedan.mjs` — sedan-chassi-e-lataria/partes/_comum/sedan.mjs: o módulo comum das etapas do sedã em alta definição (fatia 4c do plano do núcleo para qualquer mecanismo). El…

## procedural/pecas/sedan-chassi-e-lataria/partes/acessorios/

- `receita.js` — sedan-chassi-e-lataria/acessorios — os dois retrovisores e as quatro maçanetas do sedã, os acessórios simples que o ciclo 5 pôs sobre as portas.

## procedural/pecas/sedan-chassi-e-lataria/partes/acessorios/rodadas/

- `receita-01.js` — sedan-chassi-e-lataria/acessorios — os dois retrovisores e as quatro maçanetas do sedã, os acessórios simples que o ciclo 5 pôs sobre as portas.

## procedural/pecas/sedan-chassi-e-lataria/partes/carroceria/

- `receita.js` — sedan-chassi-e-lataria/carroceria — a carroceria do sedã sem frente, traseira, vidros, rodas e acessórios: os painéis da lataria de baixo cortados da chapa (…

## procedural/pecas/sedan-chassi-e-lataria/partes/carroceria/rodadas/

- `receita-03.js` — sedan-chassi-e-lataria/carroceria — a carroceria do sedã sem frente, traseira, vidros, rodas e acessórios: os painéis da lataria de baixo cortados da chapa (…

## procedural/pecas/sedan-chassi-e-lataria/partes/frente-e-traseira/

- `receita.js` — sedan-chassi-e-lataria/frente-e-traseira — o painel da frente com a grade e os vãos de farol, o painel de trás com os vãos de lanterna e a aba de borda dele,…

## procedural/pecas/sedan-chassi-e-lataria/partes/frente-e-traseira/rodadas/

- `receita-04.js` — sedan-chassi-e-lataria/frente-e-traseira — o painel da frente com a grade e os vãos de farol, o painel de trás com os vãos de lanterna e a aba de borda dele,…

## procedural/pecas/sedan-chassi-e-lataria/partes/rodas/

- `receita.js` — sedan-chassi-e-lataria/rodas — as quatro rodas do sedã, cada uma de pneu, aro, disco e cubo, pela família roda-pneu: pneu de 728 mm de diâmetro e 205 de banda.

## procedural/pecas/sedan-chassi-e-lataria/partes/rodas/rodadas/

- `receita-02.js` — sedan-chassi-e-lataria/rodas — as quatro rodas do sedã, cada uma de pneu, aro, disco e cubo, pela família roda-pneu: pneu de 728 mm de diâmetro e 205 de banda.

## procedural/pecas/sedan-chassi-e-lataria/partes/vidros/

- `receita.js` — sedan-chassi-e-lataria/vidros — os oito vidros do sedã: o para-brisa e o vidro traseiro, que vão de um lado ao outro, e o vidro da porta dianteira, o da port…

## procedural/pecas/sedan-chassi-e-lataria/partes/vidros/rodadas/

- `receita-03.js` — sedan-chassi-e-lataria/vidros — os oito vidros do sedã: o para-brisa e o vidro traseiro, que vão de um lado ao outro, e o vidro da porta dianteira, o da port…

## procedural/pecas/sedan-chassi-e-lataria/referencias/

- `derivar-contornos.mjs` — derivar-contornos.mjs: escreve `sedan-chassi-e-lataria.contornos.json` (mecanifica.contornos@1) a partir das silhuetas em fatias de `procedural/pecas/carro-s…
- `sedan-chassi-e-lataria.esboco.mjs` — sedan-chassi-e-lataria.esboco.mjs: o rascunho do sedã vermelho do acervo refeito como um carro é construído, um chassi (plataforma com assoalho, longarinas, …

## procedural/pecas/suporte-tubo/

- `receita.js` — suporte-tubo — suporte em L de chapa grossa que prende um tubo de 30 mm a uma parede.

## procedural/pecas/suporte-tubo/referencias/

- `alvo.md` — Alvo do suporte-tubo

## procedural/pecas/trator/

- `receita.js` — trator — trator de brinquedo de capô laranja, estreito e longo, cabine alta de vidros azul claros e teto saliente sobre as rodas traseiras, que são muito mai…

## procedural/pecas/trator-pa/

- `DOSSIE.md` — Dossiê: trator-pa
- `receita.js` — trator-pa — trator de brinquedo verde com pá frontal: rodas traseiras grandes e dianteiras pequenas (pneu escuro, aro laranja, cubo cinza), capô verde estrei…

## procedural/pecas/trator-pa/referencias/

- `alvo.md` — Alvo: trator-pa

## procedural/pecas/trator-sirene/

- `receita.js` — trator-sirene — trator de brinquedo da viatura: capô estreito e branco, cabine alta de vidro com teto branco saliente e barra de sirene azul, preta e vermelh…

## procedural/pecas/trator-sirene/referencias/

- `alvo.md` — Alvo: trator-sirene

## procedural/pecas/trator/referencias/

- `alvo.md` — trator — alvo

## procedural/pecas/turbocompressor/

- `receita.js` — turbocompressor — turbocompressor de carro de passeio de uma peça só, com seis partes: carcacaCompressor, rotorCompressor, miolo, carcacaTurbina, linhas e ab…

## procedural/pecas/turbocompressor/referencias/

- `alvo.md` — Alvo do turbocompressor

## procedural/pecas/vaso-de-ceramica/

- `receita.js` — vaso-de-ceramica — vaso de cerâmica terracota de uma parte (`vaso`). O combinado está em `referencias/alvo.md`.

## procedural/pecas/vaso-de-ceramica/referencias/

- `alvo.md` — Alvo do vaso de cerâmica

## procedural/pecas/vela-de-ignicao/

- `receita.js` — vela-de-ignicao — vela de ignição de 85 mm, M14 x 1,25, em seis partes empilhadas no mesmo eixo: terminal, isolador, sextavado, arruela, rosca e eletrodos.

## procedural/pecas/vela-de-ignicao/referencias/

- `alvo.md` — Alvo da vela de ignição

## procedural/servicos/

- `descoberta.js` — descoberta.js — porta neutra de descoberta procedural; sem I/O, MCP ou visor.

## src/autoria/

- `absorcao-da-edicao.test.js` — absorcao-da-edicao.test.js — o laço inteiro: a pessoa edita a malha, a receita é reescrita, e a medida diz se chegou.
- `adaptar-montagem-three.js` — adaptar-montagem-three.js — projeta uma montagem resolvida em cena Three.js.
- `adaptar-three.js` — adaptar-three.js — adaptador neutro do núcleo da Oficina para Three.js; não altera o formato persistido.
- `adaptar-three.test.js` — adaptar-three.test.js — a malha da cena carrega de qual vértice neutro cada posição veio, que é o que permite a edição devolver o movimento à malha.
- `ajuste-de-junta.js` — ajuste-de-junta.js — arrastar o canto onde as partes se encontram.
- `ajuste-de-junta.test.js` — ajuste-de-junta.test.js — o gesto do canto: quais juntas a peça tem, o que anda quando a pessoa puxa uma, e se o que ela desenhou cabe numa receita.
- `alinhamento-por-familia.js` — alinhamento-por-familia.js — as perguntas do alinhamento de uma família de objeto.
- `alterar-montagem.js` — alterar-montagem.js — alteração semântica compacta de montagem persistida.
- `alvo-de-cada-operacao.test.js` — alvo-de-cada-operacao.test.js — toda operação de topologia produz alvo que a régua da absorção entende, reproduz e reprova enquanto a receita não mudar.
- `alvo-do-ajuste.js` — alvo-do-ajuste.js — o que a pessoa deixou na bancada, escrito como medida.
- `alvo-do-ajuste.test.js` — alvo-do-ajuste.test.js — a régua que decide se a receita reescrita chegou onde a pessoa deixou a peça na bancada.
- `apoio-no-chao.js` — apoio no chão — serviço neutro, sem Three.js.
- `apoio-no-chao.test.mjs` — O apoio no chão é medido sobre a malha resolvida: a instância declarada toca o plano do chão dentro da tolerância e nenhuma outra passa abaixo dele. Os cubos…
- `arvore-de-caixas.js` — arvore-de-caixas — a fase ampla do contato de sólidos: uma árvore binária de caixas alinhadas aos eixos sobre uma lista de caixas (uma por triângulo). Serviç…
- `assinatura-da-forma.js` — assinatura-da-forma.js — a impressão do que uma receita gera, para a etapa fixa saber se a peça que a pessoa aceitou continua a mesma.
- `assinatura-geometria.js` — Compatibilidade da autoria: a implementação portátil vive junto ao núcleo.
- `atravessamento-de-solidos.test.mjs` — atravessamento-de-solidos.test.mjs — tocar não é atravessar.
- `auditar-intersecoes-montagem.js` — auditoria de interseções de montagem — serviço neutro, sem Three.js.
- `auditar-intersecoes-montagem.test.mjs` — A expectativa da montagem passou a JULGAR: par que se toque fora da lista sai em `naoDeclarados`. Estes testes montam uma montagem sintética de dois cubos, p…
- `base-forma-global.js` — Base comum da forma global N2: o erro com código e caminho, e as duas verificações de estrutura que todo normalizador usa. Fica à parte para que o contrato (…
- `biblioteca-de-materiais.js` — biblioteca-de-materiais.js — os materiais nomeados por caráter, que a receita estende com `comBase(nome, ajustes)`.
- `biblioteca-de-materiais.test.js` — biblioteca-de-materiais.test.js — as bases nomeadas, a origem dos campos e a adoção na peça de prova sem mudar a cena.
- `calibracao-do-critico.js` — calibracao-do-critico.js — o formato `mecanifica.calibracao-do-critico@1`: o conjunto de imagens com defeito conhecido em que o crítico visual é medido.
- `calibracao-do-critico.test.js` — calibracao-do-critico.test.js — o formato do conjunto de calibração do crítico: o que ele aceita e o que recusa.
- `caminho-simetrico.js` — caminho-simetrico.js — utilitário declarativo para construção de caminhos bilaterais simétricos para a primitiva `loft` no motor procedural do Modelar.
- `caminho-simetrico.test.mjs` — caminho-simetrico.test.mjs — testes unitários para a função criarCaminhoSimetrico.
- `catalogo-pecas.js` — catalogo-pecas.js — contrato explícito da lista que uma aplicação pode publicar. O catálogo é dado de aplicação; o núcleo e os validadores recebem receitas d…
- `categoria-da-montagem.test.js` — categoria-da-montagem.test.js — a categoria que a janela Abrir lê da montagem em dados e do PLANO vem de uma lista fechada.
- `categorias-de-objeto.js` — categorias-de-objeto.js — a lista fechada de categorias com que a janela Abrir da bancada separa o acervo.
- `chamar-familia.js` — chamar-familia.js — a porta de entrada de uma família: `chamar(familia, id, parametros)`.
- `chamar-familia.test.js` — chamar-familia.test.js — `definirFamilia` e `chamar` sobre a família de prova: o que o `derivar` recebe e o que ele pode devolver. As recusas dos parâmetros …
- `conferir-articulacao.js` — conferir-articulacao — o curso de uma articulação declarada, conferido contra as malhas de uma montagem resolvida. Serviço neutro, sem Three.js.
- `conferir-articulacao.test.mjs` — conferir-articulacao.test.mjs — o curso de uma articulação declarada é amostrado e medido contra as peças que ficam. Montagem sintética de caixas e cilindros…
- `consultar-impacto-global.js` — consultar-impacto-global.js — consulta direcionada sobre o mapa v1.
- `contato-de-solidos-arvore.test.mjs` — contato-de-solidos-arvore.test.mjs — a árvore de caixas como fase ampla da contenção e do cruzamento NÃO muda nenhuma resposta.
- `contato-de-solidos-canto-colinear.test.mjs` — contato-de-solidos-canto-colinear.test.mjs — o sólido de uma face com canto colinear (o vértice que a booleana deixa no meio de uma aresta, fatia 10 do plano…
- `contato-de-solidos-em-milimetro.test.mjs` — contato-de-solidos-em-milimetro.test.mjs — o contato de sólidos numa peça de milímetros (a metro por unidade). Três tolerâncias absolutas do módulo deixavam …
- `contato-de-solidos-equivalencia.test.mjs` — contato-de-solidos-equivalencia.test.mjs — a contenção de ponto e o cruzamento de malhas, depois de os dados de cada triângulo passarem a ser calculados uma …
- `contato-de-solidos-memoria.test.mjs` — contato-de-solidos-memoria.test.mjs — a memória de auditoria de uma execução do `descrever` reaproveita sólidos e pares sem mudar nenhuma resposta e sem depe…
- `contato-de-solidos-raio-na-aresta.test.mjs` — contato-de-solidos-raio-na-aresta.test.mjs — o ponto fora do sólido não vira "dentro" porque o raio da contagem passa por uma aresta. A contagem de cruzament…
- `contato-de-solidos.js` — contato-de-solidos — o núcleo geométrico que decide se dois sólidos se separam, se encostam ou se invadem. Serviço neutro, sem Three.js.
- `contato-em-plano-inclinado.test.mjs` — contato-em-plano-inclinado.test.mjs — o vidro sobre face inclinada fecha por vértice novo de booleana ou de interseção de perfis, e esse vértice volta a pouc…
- `contatos-da-peca-recusas.test.mjs` — contatos-da-peca-recusas.test.mjs — cada `throw` de entrada de contatos-da-peca.js com a entrada ruim, e os campos da saída que nenhum outro teste lia. A rev…
- `contatos-da-peca.js` — contatos-da-peca — quais partes de uma peça se tocam, e quais delas a receita disse que DEVIAM se tocar.
- `contatos-da-peca.test.mjs` — contatos-da-peca.test.mjs — a medida só vale se ela REPROVAR alguma coisa.
- `contatos-separados.test.mjs` — contatos-separados.test.mjs — `separados` da receita: pares de partes que NÃO podem se tocar, com folga mínima cobrada pela malha. Cada recusa de lerSeparado…
- `contrato-autoria-3d.js` — Contratos neutros da N1. Este módulo valida intenção, fonte e provedores; não executa geometria, não lê disco e não conhece Three.js ou MCP.
- `coordenada-de-textura.js` — coordenada-de-textura.js — a coordenada de textura (uv) de um relevo, calculada da malha neutra. Função pura, sem Three.js, sem disco, relógio nem acaso: a m…
- `coordenada-de-textura.test.js` — Testes da coordenada de textura: faixa contínua num cilindro, grade regular numa placa, caixa num cubo inclinado e determinismo.
- `cor-de-auditoria.js` — cor-de-auditoria.js — a paleta da auditoria visual, e a conferência dela.
- `cor-de-auditoria.test.mjs` — A paleta da auditoria e a conferência dela.
- `corte-de-plano.js` — corte-de-plano.js — a vista de corte da bancada: um plano perpendicular a um eixo (x, y ou z), numa posição em milímetro do referencial da peça. O lado escol…
- `curvatura-da-lataria.js` — curvatura-da-lataria.js — a curvatura média da lataria por vértice, a escala e a cor dela, e a faixa junto dos vincos declarados, sobre uma malha de triângul…
- `curvatura-da-lataria.test.mjs` — curvatura-da-lataria.test.mjs — a curvatura média da lataria em JavaScript (curvatura-da-lataria.js) contra a do Blender.
- `derivar-catalogo-montagens.js` — derivar-catalogo-montagens.js — índice determinístico limitado às raízes dadas.
- `derivar-impacto-montagem.js` — derivar-impacto-montagem.js — deriva dependências locais sem executar revalidação.
- `derivar-mapa-dependencias.js` — derivar-mapa-dependencias.js — mapa global derivado de um snapshot estável.
- `derivar-roteiro-revalidacao.js` — derivar-roteiro-revalidacao.js — transforma impacto local em ações explícitas.
- `descrever-montagem-resolvida.js` — descrever-montagem-resolvida.js — projeta a árvore interna em contexto JSON para IA.
- `descrever-partes.js` — descrever-partes.js — mede uma peça da Oficina POR NOME de parte, sem Three.js: caixa alinhada aos eixos, centro, dimensões e faces de cada parte, e a folga …
- `descrever-partes.test.mjs` — descrever-partes.test.mjs — a relação entre partes confirmada corpo a corpo.
- `descricao-do-gesto.js` — descricao-do-gesto.js — o que a pessoa fez na bancada, dito em palavras geométricas com números.
- `descricao-do-gesto.test.js` — Uma caixa de 1 m de lado com um anel no meio da altura, numa parte só. O anel existe porque sem ele a caixa tem dois níveis em y, e com dois níveis um arquei…
- `destino-da-peca.js` — destino-da-peca.js — o arquivo que a pessoa quer da peça, declarado no `PLANO`.
- `diferenca-de-texto.js` — diferenca-de-texto.js — a diferença entre duas versões de um texto, linha a linha, para o registro de rodada guardar o que foi TENTADO.
- `diferenca-de-texto.test.js` — diferenca-de-texto.test.js — a diferença por linha que o registro de rodada guarda: vazia sem mudança, toda acréscimo na primeira versão, cortada no teto.
- `dobras-aceitas.js` — dobras-aceitas.js — a dobra, o vinco e o chanfro que a peça declara de propósito, com o motivo.
- `dobras-aceitas.test.js` — dobras-aceitas.test.js — `PLANO.dobrasAceitas`: o normalizador recusa o que o campo não admite, o plano sem o campo mantém a forma canônica de antes, e a ace…
- `encaixe-cilindrico-parcial.test.mjs` — Encaixe cilíndrico parcial: o eixo que atravessa uma parede e só depois entra num cubo curto. Sem `encaixeAxial`, o interno precisa cobrir o externo de ponta…
- `encosto-da-peca.test.mjs` — encosto-da-peca.test.mjs — uma tolerância de "encosta" só para a peça, e a distância do par declarado que não acontece (atrito 5 do RECEITA.md do sedã).
- `esqueleto-de-bolas.js` — esqueleto-de-bolas.js — a peça de bolas e bastões de um esqueleto de proporção, as poses e o aviso de membro que atravessa outro.
- `etapas-de-construcao.js` — etapas-de-construcao.js — o que há de comum ao registro de etapas de uma montagem v5: o formato, o erro, as juntas medidas em cada etapa e a próxima etapa a …
- `etapas-pela-impressao.js` — etapas-pela-impressao.js — o estado de cada etapa de uma montagem v5 como função pura do registro de eventos e do medido agora.
- `executar-receita-barras.test.mjs` — executar-receita-barras.test.mjs — a estruturaDeBarras na receita de peça: o tubo entre dois pontos, com as pontas fechadas pela operação.
- `executar-receita.js` — executar-receita.js — fronteira pura para executar uma receita já carregada.
- `executar-receita.test.mjs` — executar-receita.test.mjs — a execução lê cada envelope da receita uma vez por chamada, e o registro da receita traz as operações das famílias.
- `familia-esboco.js` — familia-esboco.js — a conferência entre a família e o componente do esboço de mesmo nome (núcleo, sem disco).
- `familia-esboco.test.js` — familia-esboco.test.js — a parte pura da conferência da família com o esboço: a dispensa, os três pontos, o esboço mínimo, o mapa de parâmetros e os achados …
- `familia.js` — familia.js — o contrato `mecanifica.familia@1` e o validador, puros. Os dois imports são do validador das perguntas do crítico (`perguntas-do-critico.js`) e …
- `familia.test.js` — familia.test.js — o contrato `mecanifica.familia@1`: a fixture válida passa, cada defeito é recusado com o campo, o valor e o que é aceito, e a leitura norma…
- `familias-de-pergunta-antiga.js` — familias-de-pergunta-antiga.js — as famílias anteriores à conferência das perguntas do crítico, que a leitura do `familia.json` dispensa do validador de `per…
- `familias-de-pergunta-antiga.test.js` — familias-de-pergunta-antiga.test.js — a leitura da família passa as perguntas pelo validador do crítico, e a lista das dispensadas só diminui. --- defeito: f…
- `forma-da-parte.js` — forma-da-parte — a peça saiu com a forma que a receita prometeu?
- `forma-da-parte.test.mjs` — forma-da-parte.test.mjs — a promessa de forma só vale se ela reprovar.
- `forma-do-esboco.js` — forma-do-esboco.js — a forma de cada parte da receita contra a forma do esboço que ela refina, pela sobreposição de volume.
- `forma-do-esboco.test.js` — forma-do-esboco.test.js — a forma de cada parte da receita contra a forma do esboço, pela razão interseção/união de volume. O esboço é sintético e escrito à …
- `forma-global-casco.test.mjs` — Orientação da malha do casco por seções na forma global N2. Para cada combinação de eixo de percurso, ordem dos eixos da seção e sentido do contorno (doze no…
- `forma-global-prisma.test.mjs` — Orientação da malha do prisma na forma global N2. Para cada combinação de eixo de extrusão, ordem dos eixos do perfil e sentido do contorno (doze no total), …
- `forma-global.js` — Contrato e executor neutros da N2. A fonte é um andaime de volumes semânticos; a malha e as projeções são produtos derivados sem identidade. Este módulo não …
- `fresta-e-porta-ocupada.test.js` — fresta-e-porta-ocupada.test.js — duas coisas que a montagem deixava passar em silêncio: fresta entre faces apoiadas e duas partes na mesma porta.
- `g01-do-andaime.js` — G01 sobre o andaime derivado do esboço e sobre a malha da peça. O gate (`avaliarFormaGlobal`) compara um alvo N2 com uma blocagem: envelope, landmarks, regiõ…
- `hierarquia-partes.js` — hierarquia-partes.js — consultas puras e determinísticas da árvore semântica. Não conhece Three.js, geometria ou domínio mecânico.
- `intencao-peca.js` — intencao-peca.js — contrato opcional, semântico e neutro de uma receita.
- `interfaces-montagem.js` — interfaces-montagem.js — resolve portas declaradas por peças, mede relações mecânicas e deriva poses sem Three.js, hierarquia ou solver. É o contrato mínimo …
- `laco-de-modelagem.js` — laco-de-modelagem.js — quem decide se a modelagem continua, e por quê.
- `laco-de-modelagem.test.js` — laco-de-modelagem.test.js — a decisão de parar sai dos números, não de quem modelou.
- `lataria.js` — lataria.js — se uma peça é de lataria, e quais partes dela são a chapa.
- `lataria.test.js` — lataria.test.js — quando uma peça é de lataria, e quais partes dela são a chapa.
- `ler-montagem-persistida.js` — ler-montagem-persistida.js — leitor/validador fail-closed da montagem v1 a v5.
- `ler-peca-resolvida.js` — ler-peca-resolvida.js — a metade LEITORA do formato `mecanifica.peca-resolvida`.
- `ler-peca-resolvida.test.js` — ler-peca-resolvida.test.js — o que o leitor devolve de cada face.
- `ler-universo-autoria.js` — ler-universo-autoria.js — contrato e prova estrutural do universo v1.
- `mapa-parte-passo.js` — mapa-parte-passo.js — qual passo da receita constrói qual parte.
- `mapa-parte-passo.test.js` — mapa-parte-passo.test.js — o mapa acha o passo que constrói cada parte.
- `material-da-peca.js` — material-da-peca.js — tudo que pertence a uma peça, e onde está hoje.
- `material-da-receita.acervo.test.js` — material-da-receita.acervo.test.js — a prova de que o normalizador não muda a cena de nenhuma receita do acervo.
- `material-da-receita.js` — material-da-receita.js — o normalizador único do material declarado em `MATERIAIS` da receita.
- `material-da-receita.test.js` — material-da-receita.test.js — o normalizador do material da receita: recusa o campo que não conhece, confere faixa, dá o padrão e mantém o sentido dos campos…
- `material-fisico.test.js` — material-fisico.test.js — a tradução do material normalizado para o material do Three.js (fatia 2 do plano de materiais realistas): o material físico só nasc…
- `medidas-na-blocagem.js` — Medidas do `plano.medidas` do esboço lidas na blocagem do nível zero. O esboço mede cada medida declarada sobre as próprias formas (a caixa que envolve as fo…
- `medidas-na-blocagem.test.js` — As medidas do plano lidas na blocagem do nível zero, sobre formas resolvidas escritas à mão (sem o módulo do esboço): a caixa de um eixo e a distância entre …
- `medir-blocagem-nivel-zero.js` — Medida sobre a blocagem N2 de um andaime: compila com um alvo largo (que só serve para o orçamento e o contexto não atrapalharem) e mede, por volume, o volum…
- `memoria-das-medidas.js` — memoria-das-medidas.js — a memória das medidas por parte e por par, chaveada pelo conteúdo de cada parte (plano da reconstrução rápida, decisão da pessoa de …
- `memoria-das-medidas.test.mjs` — memoria-das-medidas.test.mjs — a memória das medidas por parte e por par dá a mesma saída do caminho sem ela, e mede de novo o que mudou: a parte mudada, o p…
- `molduras-do-vao-casos-reais.test.mjs` — molduras-do-vao-casos-reais.test.mjs — a conferência da moldura em volta do vão em dois casos reais (fatia 20 do plano de ajustes no núcleo dos veículos).
- `molduras-do-vao-chapa-cortada.test.mjs` — molduras-do-vao-chapa-cortada.test.mjs — a abertura de uma chapa que um corte em painéis atravessou (atrito 2 do RECEITA.md do sedã).
- `molduras-do-vao.js` — molduras-do-vao.js — os vãos das chapas da peça: cada abertura declarada, e a moldura em volta de cada uma medida sobre a malha.
- `molduras-do-vao.test.mjs` — molduras-do-vao.test.mjs — a moldura em volta do vão, medida sobre a malha varrida de verdade (fatia 12 do plano de ajustes no núcleo).
- `neutro-por-partes.js` — neutro-por-partes.js — o neutro do núcleo em arquivos binários por parte, para a página da bancada receber só as partes que mudaram (plano da reconstrução rá…
- `normal-lisa-por-angulo.test.js` — normal-lisa-por-angulo.test.js — a normal lisa pesa cada face pelo ângulo do canto dela no vértice, nos quatro lugares que a calculam (o adaptador do núcleo,…
- `origem-de-parametro.js` — origem-de-parametro.js — de onde veio cada número da tabela.
- `origem-de-parametro.test.js` — origem-de-parametro.test.js — a regra que impede a rodada de absorção de inventar número para fechar a conta.
- `parametros-declarados.js` — parametros-declarados.js — a pergunta única: quais números desta receita alguém pode mexer, e qual é o valor de cada um agora.
- `parametros-declarados.test.js` — parametros-declarados.test.js — a pergunta única não adivinha.
- `parametros-vivos.js` — parametros-vivos.js — separa liberdade DECLARADA de liberdade REAL.
- `pedidos-da-pessoa.js` — pedidos-da-pessoa.js — os pedidos de alteração que a pessoa fez ao ver uma etapa, e a contagem por etapa.
- `perguntas-do-critico.js` — perguntas-do-critico.js — as perguntas de forma que o brief do crítico traz depois das cinco fixas.
- `perguntas-do-critico.test.js` — perguntas-do-critico.test.js — o validador das perguntas de forma, o arquivo de critérios por família de objeto com a condição por pergunta, o teto com recus…
- `plano-de-modelagem.js` — plano-de-modelagem.js — o que a peça PROMETE ser, escrito antes da geometria.
- `plano-de-modelagem.test.js` — plano-de-modelagem.test.js — o contrato do que a peça promete ser.
- `porta-confere-forma.js` — porta-confere-forma.js — a porta que a receita declara está na forma da peça.
- `porta-confere-forma.test.js` — porta-confere-forma.test.js — a porta no lugar passa, a porta deslocada do plano e a de raio errado reprovam, a porta de referência fica de fora e é listada,…
- `porta-na-chapa-dobrada.test.js` — porta-na-chapa-dobrada.test.js — a porta de uma peça de chapa dobrada sai da origem da chapa: o plano sobre uma aba e o anel e o cilindro sobre um rolo de 27…
- `portas-estendidas.test.js` — portas-estendidas.test.js — suíte de testes completa para portas estendidas do núcleo: plano de apoio, padrão de furos, trilho e classes de ajuste.
- `pose-de-montagem.js` — pose-de-montagem.js — a conta de pose única: a montagem resolvida levada a uma pose, juntas em cadeia incluídas.
- `pose-de-montagem.test.js` — pose-de-montagem.test.js — a conta de pose única: a rotação de Rodrigues, a junta de revolução e a prismática, as juntas em cadeia e as de centro coincidente…
- `posicao-por-porta.js` — posicao-por-porta.js — a pose de uma instância derivada do encaixe de uma porta dela numa porta de outra instância já construída.
- `primitivas-forma-global.js` — Primitivas do nível zero na forma global N2: cone (com tronco), esfera, anel, revolução de perfil, extrusão de perfil côncavo e tubo por pontos com raio de c…
- `protocolo-revalidacao.js` — protocolo-revalidacao.js — contrato puro da R00, sem persistência ou efeitos.
- `quadro-da-fonte.js` — quadro-da-fonte.js — as quatro câmeras da folha de vistas de uma fonte (`fonte-vistas.png`), num lugar só para a ferramenta que a desenha e a bancada que a m…
- `razoes-da-peca.js` — razoes-da-peca.js — as razões que a receita declara, medidas na malha da peça executada.
- `razoes-da-peca.test.js` — razoes-da-peca.test.js — as razões que a receita declara, medidas na malha da peça executada: a picape de altura 0,29 do comprimento fora da faixa [0,30, 0,4…
- `refinamento-global.js` — refinamento-global.js — a receita detalhada refina um andaime da forma global N2.
- `refinamento-global.test.js` — refinamento-global.test.js — a declaração REFINA, as portas do andaime e a conferência contra a peça executada.
- `regras-de-desenho.test.js` — regras-de-desenho.test.js — o campo `regras` do arquivo de critérios por família (formato, validação, filtro pela condição), o alinhamento por família e os p…
- `regua-de-portas.js` — regua-de-portas.js — a conta das portas, pura e sem nenhum import.
- `regua-de-portas.test.js` — regua-de-portas.test.js — a conta das portas que o núcleo e o gate de contato do esboço dividem.
- `resolver-montagem-persistida.js` — resolver-montagem-persistida.js — resolve instâncias de peças sem acesso a arquivo.
- `saliencias-declaradas.js` — saliencias-declaradas.js — a saliência ou o rebaixo de dupla curvatura que a peça desenha de propósito, com a região, a amplitude e o motivo.
- `saliencias-declaradas.test.js` — saliencias-declaradas.test.js — `PLANO.saliencias`: o normalizador recusa o que o campo não admite, dizendo o que recebeu, o que esperava e o comando que mos…
- `separacao-direcional.js` — separacao-direcional.js — mede intervalos projetados sem alegar colisão geral.
- `snapshot-universo-autoria.js` — snapshot-universo-autoria.js — leitura consistente do universo de autoria.
- `solido-do-esboco.js` — solido-do-esboco.js — o sólido exato de uma forma do esboço, em milímetro, como volume que a Manifold subtrai e interseta.
- `solido-do-esboco.test.js` — solido-do-esboco.test.js — o sólido exato de uma forma do esboço, a partir de formas escritas à mão no formato de `formasResolvidas`. Cada caso tem o volume …
- `tecnicas-de-parte.js` — tecnicas-de-parte.js — os nomes de técnica que o campo `tecnicas` de uma parte do PLANO aceita.
- `texto-do-manual.test.mjs` — O campo `manual` da montagem v5 é só texto opcional (nome de exibição e instrução por etapa).
- `topologia-da-malha.js` — topologia-da-malha.js — extrudar, duplicar, apagar e criar face.
- `topologia-da-malha.test.js` — topologia-da-malha.test.js — as operações que mudam a malha, medidas na peça de prova: quantas faces e vértices nascem, quem some, e o que fica no lugar. A p…
- `tradutor-nivel-zero.js` — Tradutor do nível zero: lê as formas resolvidas do esboço (`mecanifica.formas-resolvidas@1`, dado puro) e gera o andaime da forma global N2 (`mecanifica.anda…
- `tradutor-nivel-zero.test.js` — O tradutor do nível zero sobre formas resolvidas escritas à mão (sem o módulo do esboço): cada tipo exato com a geometria que o andaime tem de dar, a rotação…
- `transformacao-rigida.js` — transformacao-rigida.js — contrato neutro de transformações rígidas.
- `varrer-parametros.js` — varrer-parametros.js — mede o que cada parâmetro faz, em vez de adivinhar.
- `veredito-de-forma.js` — veredito-de-forma.js — a saída do revisor, em vocabulário fechado.
- `veredito-de-forma.test.js` — veredito-de-forma.test.js — o veredito que não deixa a correção para o chute.
- `vincos-da-malha.js` — vincos-da-malha.js — os vincos nomeados que os passos `subdivisao` declaram, onde eles ficaram na malha entregue.
- `vinculos-de-medida.js` — vinculos-de-medida.js — o grafo de "esta medida vem daquela porta" dentro de uma montagem, e a ordem de construção que ele impõe.
- `visoes-da-captura.js` — visoes-da-captura.js — os ids das visões de inspeção da bancada e os controles que a captura por comando regula em cada uma. Mora fora de src/bancada/ porque…
- `vistas-da-bancada.js` — vistas-da-bancada.js — as direções das vistas nomeadas da bancada, em dado puro, para quem roda sem navegador (o esboço 2.0) e para a própria bancada, que as…

## src/autoria/conferencias-de-cena/

- `caixa-do-gltf.js` — caixa-do-gltf.js — a caixa envolvente de um glTF já aberto (`{ json, bin }`, o que `lerGlb` do exportador devolve), lida dos vértices, com a transformação de…
- `conferencias-de-cena.test.mjs` — As cinco conferências de cena: a cena certa passa nas cinco, e cada defeito plantado é acusado só pela conferência dele, com a peça e a medida. --- defeito: …
- `conferir-cena.js` — conferir-cena.js — as cinco conferências de uma cena de peças postas: funções puras que recebem a cena lida por `lerCena` e devolvem os achados, cada um com …
- `geometria.js` — geometria.js — a caixa de uma peça posta na cena, com giro qualquer em y, e as medidas entre duas delas. Núcleo puro: sem disco, sem relógio, sem acaso, e se…
- `ler-cena.js` — ler-cena.js — lê e confere a cena declarada em JSON, e devolve as peças já postas no mundo e as regras com os nomes resolvidos.

## src/bancada/

- `acervo-receitas.js` — acervo-receitas.js — lista as receitas do acervo para a bancada abrir.
- `acervo-receitas.test.js` — acervo-receitas.test.js — a lista que a bancada abre vem do acervo inteiro.
- `cache-da-execucao.js` — cache-da-execucao.js — a malha que a receita produz, guardada no navegador para a próxima abertura da mesma peça.
- `cache-da-execucao.test.js` — hash FNV das posições da malha do Three, na ordem de saída
- `caixa-do-visivel.js` — caixa-do-visivel.js — a caixa do que a câmera de fato mostra.
- `caixa-do-visivel.test.js` — caixa-do-visivel.test.js — o enquadramento mede só o que aparece.
- `carregar-peca.js` — carregar-peca.js — resolve somente uma entrada explícita do catálogo.
- `controlar-partes.js` — controlar-partes.js — seleção múltipla, contexto fantasma, isolamento e explosão visual.
- `controlar-partes.test.js` — controlar-partes.test.js — apresentação temporária apenas da seleção.
- `criar-ambiente.js` — criar-ambiente.js — estúdio neutro, câmeras previsíveis e enquadramento da bancada.
- `criar-selecao.js` — criar-selecao.js — raycast da bancada com seleção múltipla e foco por duplo clique.
- `edicao-de-malha.js` — edicao-de-malha.js — seleção temporária por topologia na bancada.
- `edicao-de-malha.test.js` — edicao-de-malha.test.js — topologia, conversão de seleção entre vértice, aresta e face, e o movimento aplicado à malha neutra.
- `entrada.js` — entrada.js — única entrada publicada da bancada; a aplicação não escolhe peça padrão e usa o catálogo homologado explícito, que hoje está vazio. /
- `estado-bancada.js` — estado-bancada.js — estado headless e determinístico da bancada de inspeção.
- `formatar.js` — formatar.js — como a bancada escreve nomes de parte e teclas de atalho na tela; contas puras, sem DOM.
- `main.js` — main.js — bancada interativa de co-modelagem (Humano + IA): monta o estado central, a cena e os componentes da tela, e não toca a página.
- `pagina-da-bancada.test.js` — pagina-da-bancada.test.js — a página publicada (`bancada.html`) e a folha de estilo dela têm o que os ajustes de 2026-11-03 pedem.

## src/bancada/anotacoes/

- `pinos-anotacoes.js` — pinos-anotacoes.js — marcadores 3D interativos sobre a malha e lista de notas para feedback com a IA.

## src/bancada/cena/

- `ambiente-de-reflexo.js` — ambiente-de-reflexo.js — o ambiente gerado que a bancada usa como mapa de reflexo (PMREM) do verniz, do vidro e do metal.
- `ambiente-de-reflexo.test.js` — ambiente-de-reflexo.test.js — o ambiente gerado é determinístico e tem o caráter pedido (estúdio e céu aberto).
- `cenario-do-tema.js` — cenario-do-tema.js — o cenário que um tema pode pedir à cena 3D: a grade que some nas bordas e a sombra suave no chão.
- `cenario-do-tema.test.js` — cenario-do-tema.test.js — a grade do tema some nas bordas, a sombra só recebe sombra, os dois nascem invisíveis, e o contorno procura a máscara em volta do p…
- `contorno-da-selecao.js` — contorno-da-selecao.js — o contorno da seleção na borda da peça: uma linha da cor de destaque em volta da silhueta das partes escolhidas, desenhada por cima …
- `edicao-da-peca.js` — edicao-da-peca.js — o que a pessoa desenha na peça da bancada: o ajuste por junta, a edição de malha, o desfazer e o alvo que sai para a rodada de absorção.
- `edicao-da-peca.test.js` — edicao-da-peca.test.js — a base do ajuste é uma cópia da malha do arquivo, a malha só conta como mudada por vértice movido ou por vértice ou face a mais ou a…
- `gravador-da-camera.js` — gravador-da-camera.js — grava a câmera livre no endereço só quando o giro ou o zoom terminam, e não a cada quadro.
- `gravador-da-camera.test.js` — gravador-da-camera.test.js — um arrasto de muitos `change` seguido de um `end` escreve o endereço uma vez só.
- `liberar-modelo.js` — Libera na placa de vídeo a peça que sai de cena: as geometrias e os materiais da raiz velha que a raiz nova não usa. A triangulação guardada por grupo de par…
- `liberar-modelo.test.js` — liberar-modelo.test.js — a peça que sai de cena libera na placa as geometrias e os materiais que a peça que entra não usa, e a contagem do que está vivo não …
- `peca-em-cena.js` — peca-em-cena.js — a peça que está na cena da bancada: o modelo, o controlador das partes, a seleção por raycast, os enquadramentos e o estado escrito na URL.
- `vista-da-cena.js` — vista-da-cena.js — como a peça é olhada: a projeção, a grade e o chão, a visão escolhida e a câmera restaurada da URL na subida.
- `vista-da-cena.test.js` — vista-da-cena.test.js — a projeção alterna e vai para a URL, as preferências da cena vão para o ambiente e para o estado, a visão indisponível responde com a…

## src/bancada/componentes/

- `aba-anotacoes.js` — aba-anotacoes.js — a aba Anotações do painel da direita: a lista das anotações da sessão, com editar e excluir, e os dois jeitos de anotar, geral e no ponto …
- `aba-anotacoes.test.js` — aba-anotacoes.test.js — a lista das anotações se redesenha a cada entrega, edita e exclui pelo sincronizador, e os dois jeitos de anotar chegam à sessão e à …
- `arquivos-da-pagina.js` — arquivos-da-pagina.js — o que entra e sai da bancada como arquivo pelo navegador: o texto baixado para a pasta da pessoa, a imagem e o JSON lidos de um ender…
- `arquivos-da-pagina.test.js` — arquivos-da-pagina.test.js — baixar põe o texto num link com o nome do arquivo, e a imagem lida resolve ou rejeita.
- `avisos.js` — avisos.js — o aviso passageiro de baixo da cena e a faixa de erro da bancada.
- `avisos.test.js` — avisos.test.js — o aviso aparece, some sozinho e reinicia a contagem com aviso novo; o erro mostra a pilha quando há.
- `barra-das-vistas.js` — barra-das-vistas.js — a fileira das vistas da câmera, a projeção, o enquadrar e o seletor de visão.
- `barra-das-vistas.test.js` — barra-das-vistas.test.js — a vista ativa, a projeção e o seletor de visão seguem o estado, e a lista das visões abre, fecha e escolhe pela mesma porta do ata…
- `barra-de-edicao.js` — barra-de-edicao.js — a barra do modo de edição no tema Foco: escolher entre juntas e malha, desfazer e descartar, com o rodapé do ajuste (o resumo e o salvar…
- `barra-de-edicao.test.js` — barra-de-edicao.test.js — a barra do modo de edição aparece com o modo e com o ajuste por salvar, marca juntas ou malha, põe a moldura na página e chama as a…
- `barra-de-estado.js` — barra-de-estado.js — a barra de estado de baixo no tema Foco: a seleção, a peça em números e os interruptores da grade e do chão.
- `barra-de-estado.test.js` — barra-de-estado.test.js — a barra de estado conta a seleção, resume a peça e liga a grade e o chão.
- `barra-superior.js` — barra-superior.js — a barra de cima da bancada: os botões Abrir, Controles e Estado, cada um com a sua janela, o selo e o aviso que aparecem só quando algo e…
- `barra-superior.test.js` — barra-superior.test.js — as janelas Abrir, Controles e Estado abrem uma de cada vez e fecham por Esc, o acervo e os atalhos se desenham, a captura de tecla r…
- `busca-de-comandos.js` — busca-de-comandos.js — a busca de comandos da bancada: abre com Ctrl+K (ou ⌘K) e pelo campo da barra, filtra as ações, os comandos de teclado e as partes pel…
- `busca-de-comandos.test.js` — busca-de-comandos.test.js — a busca abre com Ctrl+K sem deixar a tecla chegar à cena, filtra sem acento, anda com as setas, executa com Enter e fecha com Esc…
- `caixa-da-visao.js` — caixa-da-visao.js — a caixa pequena sobre a cena com o que a visão ligada pede (a legenda da curvatura, a largura das listras da zebra, a direção da luz rasa…
- `caixa-da-visao.test.js` — caixa-da-visao.test.js — a caixa das visões de superfície: aparece com a visão, mostra o controle que ela pede e some ao voltar para a sólida; o deslizante m…
- `cartao-da-selecao.js` — cartao-da-selecao.js — o cartão da seleção no tema Foco: o nome e as medidas da parte escolhida, as ações de uma parte e o caminho para os detalhes, ancorado…
- `cartao-da-selecao.test.js` — cartao-da-selecao.test.js — o cartão aparece com a seleção e some na edição e com os detalhes abertos, mostra nome e medidas, marca os modos, chama as ações …
- `ciclo-da-pagina.js` — ciclo-da-pagina.js — o relógio de quadros da bancada e a saída da página: o que acompanha a câmera a cada quadro e o que se desmonta quando a página sai.
- `ciclo-da-pagina.test.js` — ciclo-da-pagina.test.js — o relógio roda a função já na montagem e de novo a cada quadro até parar, e a saída da página roda uma vez só.
- `controle-de-corte.js` — controle-de-corte.js — o controle da vista de corte na aba Inspeção: o eixo, a posição em milímetro e o lado que fica translúcido.
- `controle-de-corte.test.js` — controle-de-corte.test.js — o controle da vista de corte chama a ação com eixo, posição e lado, desliga com "Sem corte" e mostra a recusa.
- `cubo-de-orientacao.js` — cubo-de-orientacao.js — o cubo de orientação do tema Foco, no lugar das nove vistas em botão: gira com a câmera e cada face leva à vista dela.
- `cubo-de-orientacao.test.js` — cubo-de-orientacao.test.js — o giro do cubo é o da câmera com o y da página trocado, a face que a câmera olha fica de frente para quem vê, e o cubo gira a ca…
- `dom-de-teste.js` — dom-de-teste.js — uma página falsa, mínima, para os testes dos componentes da bancada rodarem no Node sem navegador.
- `elementos-da-pagina.js` — elementos-da-pagina.js — o único lugar que procura os elementos da bancada na página, entregues agrupados pelo componente que os usa.
- `endereco.js` — endereco.js — o endereço da página como estado reproduzível da bancada: os parâmetros lidos na subida, a escrita do estado na URL sem recarregar e a cópia do…
- `endereco.test.js` — endereco.test.js — o endereço lê os parâmetros da subida, reescreve a URL só quando a consulta muda e copia o endereço.
- `fronteira-da-pagina.test.js` — fronteira-da-pagina.test.js — só os componentes tocam a página: `main.js` e os módulos de estado, cena e sessão não procuram elemento, não ouvem a janela nem…
- `menu-abrir.js` — menu-abrir.js — a janela Abrir da barra superior: a lista das receitas do acervo em trabalho, com busca, filtro por categoria e por situação.
- `menu-abrir.test.js` — menu-abrir.test.js — a janela Abrir busca por nome, separa por categoria e por situação, e os três filtros se combinam.
- `menu-controles.js` — menu-controles.js — a janela Controles da barra superior: os comandos de teclado agrupados por assunto, a troca de tecla de cada um e a volta aos padrões.
- `menu-estado.js` — menu-estado.js — a janela Estado da barra superior: o resumo do que está carregado e da ligação com a sessão, e a sequência de eventos desde que a página abriu.
- `paineis-do-tema.js` — paineis-do-tema.js — os painéis que o tema deixa abrir sobre a cena (a árvore das partes e o painel da direita), quem os abre e fecha, e a regra que recolhe …
- `paineis-do-tema.test.js` — paineis-do-tema.test.js — a regra dos 70% da cena recolhe um painel quando o outro abre, e o componente abre, fecha e marca os painéis só no tema que os decl…
- `painel-componentes.js` — painel-componentes.js — o painel da esquerda: a árvore das partes da peça com a marca da seleção, o isolar e o ocultar de cada linha, o filtro, o nome da peç…
- `painel-componentes.test.js` — painel-componentes.test.js — a árvore das partes nasce do estado, sem contagem interna, marca a seleção, isola e oculta por linha, filtra, e o painel recolhe…
- `painel-inspecao.js` — painel-inspecao.js — o painel da direita: as abas, a aba Inspeção com os modos, a opacidade, a explosão, as ações, o botão das juntas e o recolher.
- `painel-inspecao.test.js` — painel-inspecao.test.js — as abas trocam de conteúdo, a seleção habilita os controles, o raio X desliga o Wireframe e as juntas seguem o estado.
- `ponte-da-captura.js` — ponte-da-captura.js — `window.__mecanificaBancada`, o contrato fixo pelo qual a captura automática, as guardas e a revisão headless leem e dirigem a bancada.
- `ponte-da-captura.test.js` — ponte-da-captura.test.js — a ponte da captura mantém a superfície que os consumidores chamam, lê o estado vivo e liga e desliga a auditoria.
- `popover-da-cena.js` — popover-da-cena.js — o botão da cena na barra flutuante do tema Foco e a caixa que ele abre, com a grade, o chão e a explosão da montagem.
- `popover-da-cena.test.js` — popover-da-cena.test.js — o botão da cena abre e fecha a caixa, que também fecha por clique fora e por Esc sem o Esc chegar à cena.
- `referencia-metrica.js` — referencia-metrica.js — a régua de baixo da cena: os eixos da vista e um traço de comprimento redondo com a escala em pixels por metro, atualizados a cada qu…
- `referencia-metrica.test.js` — referencia-metrica.test.js — a régua escolhe o comprimento redondo mais perto de 88 pixels e só começa a medir no fim da subida.
- `rodape-juntas.js` — rodape-juntas.js — o rodapé sobre a cena com o resumo do que a pessoa mexeu na peça e o botão que salva o ajuste como arquivo.
- `rodape-juntas.test.js` — rodape-juntas.test.js — o rodapé aparece quando há o que salvar ou o modo está ligado, conta as juntas, e salvar passa o baixar à edição.
- `sessao-ativa.js` — sessao-ativa.js — o que a tela mostra da sessão ativa: a oferta da entrega que chegou enquanto a pessoa olhava outra peça, a tela de espera sem peça e o botã…
- `sessao-ativa.test.js` — sessao-ativa.test.js — a oferta da entrega em espera aparece com o nome da peça e carrega no clique, e a tela de espera segue o estado.
- `teclado.js` — teclado.js — o teclado da bancada sobre a cena: o Ctrl+Z, as teclas da edição de malha à moda do Blender, o Esc e os comandos remapeáveis da tabela.
- `teclado.test.js` — teclado.test.js — Ctrl+Z desfaz o desenho, G move a parte, Tab entra na edição, as teclas da malha vão para a camada, Esc cancela antes de limpar e o resto p…
- `tema.js` — tema.js — o tema da bancada na página: os atributos da raiz que a folha de estilo usa, os componentes levados para os lugares do tema, os rótulos que mudam d…
- `tema.test.js` — tema.test.js — o tema escreve os atributos da raiz, leva os componentes para os lugares dele e os devolve para casa, troca os rótulos, guarda a escolha e ent…

## src/bancada/controles/

- `atalhos.js` — atalhos.js — catálogo de comandos de teclado da bancada, com persistência local e recusa de colisão.
- `atalhos.test.js` — atalhos.test.js — registro de atalhos de teclado da bancada.
- `comandos.js` — comandos.js — a tabela dos comandos de teclado da bancada: nome, assunto, tecla de fábrica e o que cada um faz.
- `comandos.test.js` — comandos.test.js — a tabela dos comandos tem uma tecla por comando, uma linha por visão, e os comandos de seleção não agem sem seleção nem contra o raio X.
- `gizmo-de-setas.js` — gizmo-de-setas.js — as três setas por eixo, desenhadas e clicáveis.
- `historico-parametros.js` — historico-parametros.js — o desfazer da sessão, limitado ao que a pessoa mexeu depois de abrir a peça.
- `historico-parametros.test.js` — historico-parametros.test.js — desfazer da sessão.
- `itens-da-busca.js` — itens-da-busca.js — o que a busca de comandos lista para um termo: as ações da tela, os comandos de teclado e as partes da peça, em grupos; contas puras, sem…
- `punhos-de-junta.js` — punhos-de-junta.js — o punho no canto onde as partes se encontram.
- `punhos-de-junta.test.js` — punhos-de-junta.test.js — o punho de junta tem diâmetro constante em pixels na tela, em qualquer altura de janela, distância e projeção, e o alvo do clique é…

## src/bancada/estado/

- `estado-central.js` — estado-central.js — o estado da bancada num lugar só, que os painéis leem e escrevem e cuja mudança eles assinam.
- `estado-central.test.js` — estado-central.test.js — o estado da bancada avisa quem assina a chave que mudou, só quando muda, e recusa chave que não existe.

## src/bancada/estilo/

- `regua-do-estilo.js` — regua-do-estilo.js — a régua do gate 5 do plano das visões e da interface: a folha de estilo da bancada usa só as definições do sistema visual.
- `sistema-visual.test.js` — sistema-visual.test.js — o gate 5 do plano das visões e da interface: a folha de estilo da bancada não escreve cor, tamanho de fonte nem espaçamento fora das…

## src/bancada/preferencias/

- `estado-local.js` — estado-local.js — preferências persistentes e locais da apresentação da bancada.
- `estado-local.test.js` — estado-local.test.js — preferências visuais locais da bancada.

## src/bancada/referencias/

- `armazenamento-imagem.js` — armazenamento-imagem.js — persistência local de uma imagem de referência por alvo.
- `armazenamento-imagem.test.js` — armazenamento-imagem.test.js — isolamento de referências locais por alvo.
- `imagem-na-cena.js` — imagem-na-cena.js — a imagem de referência da peça posta na cena: o plano, o alinhamento que o painel e o punho escrevem, a imagem que a pasta da peça declar…
- `imagem-na-cena.test.js` — imagem-na-cena.test.js — a imagem que a peça declara fica oferecida na aba e não entra na cena sozinha; ligada, o plano nasce fora da caixa da peça e atrás d…
- `imagem-referencia.js` — imagem-referencia.js — forma validada e alinhamento lateral de referência visual.
- `imagem-referencia.test.js` — imagem-referencia.test.js — contrato do descritor e alinhamento lateral.
- `imagens-da-peca.js` — imagens-da-peca.js — as imagens que moram na pasta da peça, servidas pelo Vite.
- `imagens-da-peca.test.js` — imagens-da-peca.test.js — a imagem da peça precisa ter endereço no navegador.
- `modal-referencia.js` — modal-referencia.js — lightbox modal interativo para imagens de referência com zoom e pan.
- `painel-referencias.js` — painel-referencias.js — interface lateral para visualização de critérios de engenharia, intenção da IA e toggles de pranchas 2D.
- `prancha-overlay.js` — prancha-overlay.js — projeta pranchas técnicas 2D, contornos e blueprints como planos no espaço 3D.
- `prancha-overlay.test.js` — prancha-overlay.test.js — plano de foto é apresentação, não modelo procedural.
- `punho-da-imagem.js` — punho-da-imagem.js — arrastar a imagem de referência na cena.

## src/bancada/sessao/

- `carregar-sessao.js` — carregar-sessao.js — processa o payload de uma sessão ativa (peça ou montagem) para a cena Three.js.
- `estado-sessao.js` — estado-sessao.js — modelo canônico do estado de trabalho compartilhado entre IA e operador.
- `malha-por-diferenca.test.js` — malha-por-diferenca.test.js — a página aberta recebe só as partes que mudaram e não guarda nada da peça anterior (plano da reconstrução rápida, a malha por d…
- `montagem-em-dados-acervo.test.js` — montagem-em-dados-acervo.test.js — LENTO (está em `TESTES_LENTOS`: resolve o avião e o braço reais, uns 20 s; o teste rápido, com uma montagem de fixture, é …
- `montagem-em-dados.js` — montagem-em-dados.js — abre a montagem persistida (`<objeto>/montagem.json`) como modelo da bancada, com as peças nas posições da montagem.
- `montagem-em-dados.test.js` — montagem-em-dados.test.js — uma montagem pequena, de fixture, abre pela montagem em dados com as peças nas posições dela.
- `neutro-em-texto.test.js` — neutro-em-texto.test.js — o neutro que a ativação grava ao lado da sessão e a página lê em vez de executar a receita (plano do cache por passo, fatia 4): ida…
- `registro-de-eventos.js` — registro-de-eventos.js — a memória curta da bancada.
- `registro-de-eventos.test.js` — registro-de-eventos.test.js — prova que a memória curta da bancada guarda a sequência certa, junta repetição consecutiva e descarta o antigo, não o recente, …
- `sessao-da-bancada.js` — sessao-da-bancada.js — de onde vem a peça da bancada: a sessão ativa que a IA envia, a peça aberta do acervo, a do catálogo e a entrega que espera quando a p…
- `sessao-da-bancada.test.js` — sessao-da-bancada.test.js — a peça escolhida à mão não é trocada pela sessão: a entrega espera como oferta e só carrega quando aceita; sem peça, a bancada es…
- `sessao.test.js` — sessao.test.js — testes do motor de sessão ativa e sincronização em tempo real.
- `sincronizador.js` — sincronizador.js — gerenciador de sincronização em tempo real para a Sessão Ativa.
- `trocar-materiais.js` — trocar-materiais.js — troca os materiais do modelo já desenhado na página, sem refazer o modelo nem a câmera.
- `trocar-materiais.test.js` — trocar-materiais.test.js — a troca de materiais do modelo desenhado: iguala o modelo refeito, não muda nada com o material da receita e recusa a divisão de m…

## src/bancada/temas/

- `temas.js` — temas.js — o arranjo da bancada, declarado como dados. Desde 2026-11-03 há um só, a Bancada: os temas Foco e Revisão saíram por decisão da pessoa, e o seleto…

## src/bancada/visoes/

- `azimute-da-luz.js` — azimute-da-luz.js — a direção da luz rasante no quadro da câmera e a escolha dela pelo que a câmera vê: as contas de `direcao_da_luz` e `escolher_azimutes` d…
- `azimute-da-luz.test.js` — azimute-da-luz.test.js — a direção e a escolha do azimute da luz rasante da bancada contra as de `tools/blender/superficie.py`.
- `calculo-da-curvatura.js` — calculo-da-curvatura.js — a conta da curvatura da lataria da peça na bancada, como a das vistas obrigatórias do pacote do crítico, fora do quadro da cena.
- `curvatura.worker.js` — curvatura.worker.js — o trabalhador que calcula a curvatura da peça fora do quadro da cena (`calculo-da-curvatura.js`).
- `fonte-da-curvatura.js` — fonte-da-curvatura.js — o que a curvatura da peça na bancada precisa da receita, tirado uma vez por receita, no quadro da cena: as partes de lataria e os vin…
- `materiais-da-visao.js` — materiais-da-visao.js — a troca dos materiais da peça pelos de uma visão de conferência, e a volta deles.
- `registro-de-visoes.js` — registro-de-visoes.js — as visões de conferência da bancada e o seletor que as alterna sobre a peça carregada.
- `registro-de-visoes.test.js` — registro-de-visoes.test.js — o seletor de visão sobre o controlador das partes.
- `visao-curvatura.js` — visao-curvatura.js — a visão Curvatura da bancada: a curvatura média pintada nos vértices da peça, com a escala, as cores e a faixa ocre dos vincos das vista…
- `visao-luz-rasante.js` — visao-luz-rasante.js — a visão Luz rasante da bancada: uma luz de sol baixa sobre o plano da imagem, com sombra, sobre a peça em material fosco, com o resto …
- `visao-pintura.js` — visao-pintura.js — a visão Pintura da bancada: a peça vista como lataria pintada de vermelho sob verniz, refletindo um estúdio de fotografia de carro: um gra…
- `visao-zebra.js` — visao-zebra.js — a visão Zebra da bancada: listras pelo vetor refletido, como a zebra das vistas do Blender (`_material` de `tools/blender/comum.py`, tipo 'z…
- `visoes-de-superficie.test.js` — visoes-de-superficie.test.js — a curvatura, a zebra e a luz rasante da bancada sobre a peça na cena, sem navegador.

## tools/

- `CLAUDE.md` — Ferramentas: o que só vale nesta pasta
- `README.md` — tools/ — as ferramentas do Modelar
- `ambiente.mjs` — ambiente.mjs — lê uma variável de ambiente pelo nome novo (`MODELAR_*`) e aceita o antigo (`MECANIFICA_*`) com aviso.
- `ambiente.test.mjs` — ambiente.test.mjs — o nome novo vale, o antigo vale com um aviso só por nome, e o vazio conta como ausente.
- `gates.mjs` — gates.mjs — roda TODOS os gates e relata TODOS, em vez de parar no primeiro.
- `processos-da-maquina.mjs` — processos-da-maquina.mjs — quantas execuções as ferramentas que percorrem o acervo (a guarda do acervo, a aprovação da família e as baterias de teste) rodam …
- `processos-da-maquina.test.mjs` — processos-da-maquina.test.mjs — a conta do número de processos pelos núcleos e pela memória, e o pedido em MODELAR_PROCESSOS.
- `testes-lentos.mjs` — testes-lentos.mjs — a lista dos arquivos de teste que saem da bateria padrão, e o comando que roda cada uma das duas.
- `testes-lentos.test.mjs` — testes-lentos.test.mjs — a lista dos lentos aponta para arquivos que existem, e a bateria dos lentos roda todos onde precisa.
- `vitest-duracoes.mjs` — vitest-duracoes.mjs — repórter do Vitest que grava a duração de cada arquivo de teste.

## tools/arquitetura/

- `avisos-de-terceiros.test.mjs` — avisos-de-terceiros.test.mjs — toda dependência de runtime que entra no pacote da bancada tem seção em THIRD-PARTY-NOTICES.md, e o build a copia para `dist/`…
- `fronteira-da-bancada.mjs` — fronteira-da-bancada.mjs — a bancada é um módulo, não o centro do projeto.
- `historico-limpo.mjs` — historico-limpo.mjs — confere o histórico INTEIRO antes de o repositório ficar público.
- `historico-limpo.test.mjs` — historico-limpo.test.mjs — o que saiu da pasta e ficou num commit antigo é achado, e o histórico limpo passa.
- `imagem-pesada-no-git.test.mjs` — imagem-pesada-no-git.test.mjs — nenhuma imagem rastreada passa de 3 MB: o git guarda para sempre o que entra, e agentes despachados já deixaram 26 MB de amos…
- `independencia-catalogo.mjs` — independencia-catalogo.mjs — firewall pequeno entre o núcleo, a autoria pura e as portas que resolvem arquivos. Importar uma peça pelo caminho é permitido no…
- `independencia-catalogo.test.mjs` — independencia-catalogo.test.mjs — a fronteira do núcleo: import de src/, tools/, modulos/ e das camadas de procedural/ acima dele reprova, .mjs e .ts entram …
- `malha-fora-do-git.test.mjs` — malha-fora-do-git.test.mjs — nenhuma malha importada (.obj ou .mtl) entra no versionamento: o `.gitignore` as cobre, e nenhuma está rastreada.
- `mapear-motor-procedural.mjs` — Mapa estático da fachada procedural. É uma evidência de arquitetura: não é importado pelo motor e não participa da execução de receitas.
- `mapear-motor-procedural.test.mjs` — Guarda que o mapa R00 continue descrevendo a fachada procedural real.
- `navegador-sem-node.test.mjs` — navegador-sem-node.test.mjs — o código que a bancada publicada empacota não importa módulo do Node. Em 2026-10-15 as famílias `movel-de-caixa`, `dobradica` e…
- `nome-antigo.mjs` — nome-antigo.mjs — o nome antigo do projeto não aparece em arquivo rastreado, fora das exceções declaradas.
- `nome-antigo.test.mjs` — nome-antigo.test.mjs — a régua que recusa o nome antigo do projeto, conferida em repositórios de ensaio (git init numa pasta temporária), e não no repositóri…
- `nucleo-sem-three.mjs` — nucleo-sem-three.mjs — o núcleo de autoria é independente de Three.js.
- `nucleo-sem-three.test.mjs` — nucleo-sem-three.test.mjs — o invariante "o núcleo de autoria é independente de Three.js", conferido por máquina: o núcleo real não importa Three.js, e um ar…
- `termos-proibidos.mjs` — termos-proibidos.mjs — normalização e varredura do gate de vazamento (termos proibidos e malha ou cena no índice).
- `termos-proibidos.test.mjs` — termos-proibidos.test.mjs — gate de vazamento: o repositório não recebe menção aos termos da lista embaralhada, nem em arquivo, caminho, mensagem de commit o…

## tools/bancadas/

- `ambiente-das-guardas.mjs` — ambiente-das-guardas.mjs — o servidor do Vite e o Chromium que as guardas da bancada podem dividir.
- `avisos-de-terceiros.mjs` — avisos-de-terceiros.mjs — o pacote da bancada leva o texto das licenças das bibliotecas que empacota.
- `harness-entry.js` — harness-entry.js — catálogo privado dos gates visuais. Este módulo só é carregado por harness.html; não participa da entrada publicada da bancada. /
- `harness.html` — harness.html — bancada privada dos gates; nunca é entrada de Pages.
- `impressao-das-fontes.mjs` — impressao-das-fontes.mjs — a impressão digital do que uma receita executa, para o cache da malha da bancada.
- `porteiro.mjs` — porteiro.mjs — GATE explícito de render do harness privado. Ele não descobre nem publica o acervo de `pecas/`: a lista abaixo é a seleção de capacidades que …
- `sem-sessao-no-pacote.mjs` — sem-sessao-no-pacote.mjs — a sessão ativa não vai para `dist/`.
- `sem-sessao-no-pacote.test.mjs` — sem-sessao-no-pacote.test.mjs — o pacote sai sem a sessão de quem construiu.
- `skill-criar-peca.test.ts` — skill-criar-peca.test.ts — a skill de autoria é MEDIDA contra o núcleo, não revisada no olho. Duas afirmações da `.claude/skills/criar-peca/SKILL.md` custam …
- `versao-publicada.mjs` — versao-publicada.mjs — de qual commit veio a página que está aberta.
- `versao-publicada.test.mjs` — versao-publicada.test.mjs — prova que a versão na tela diz a verdade sobre a construção, inclusive quando não há git, não há commit ou a árvore está suja.

## tools/bancadas/bench/

- `pngstats.mjs` — pngstats.mjs — decodifica um PNG (8-bit, colortype 2/6) via zlib. Sem dependência externa. `decodePng` devolve os pixels CRUS (usado pelo porteiro via `pngSt…

## tools/bancadas/fixtures/

- `catalogo-visual.js` — catalogo-visual.js — fixtures mínimas do harness privado.

## tools/blender/

- `ambiente-python.test.mjs` — ambiente-python.test.mjs — do_ambiente (tools/blender/ambiente.py), o par em Python de doAmbiente: o nome novo vale, o antigo vale com um aviso só por nome n…
- `blender.test.mjs` — blender.test.mjs — as ferramentas opcionais do Blender em tools/blender: o oráculo da subdivisão regera a fixture, a régua dá zero na identidade, acusa a ver…
- `cabo-vivo.test.mjs` — cabo-vivo.test.mjs — o script do Blender do cabo vivo (`modulos/exportador-gltf/blender/cabo-vivo.py`): exporta o glTF da junta com cabo (arranjo que passa),…
- `caixa-de-prova.mjs` — caixa-de-prova.mjs — a forma simétrica em x, desenhada por código, com que se prova que o pacote cego sai simétrico: uma caixa oca de chapa sem espessura, co…
- `chapa-com-abertura-de-prova.mjs` — chapa-com-abertura-de-prova.mjs — a forma desenhada por código com que se prova a conferência do refino: uma chapa plana de 1 m (x) por 0,6 m (y), com a face…
- `chapa-com-amassado-de-prova.mjs` — chapa-com-amassado-de-prova.mjs — a forma desenhada por código com que se prova a luz rasante e a curvatura da lataria: uma chapa de 1 m (x) por 0,6 m (y), d…
- `comparar-vincos.test.mjs` — comparar-vincos.test.mjs — comparar-vincos mede os vincos da candidata contra as linhas de feição lidas do pacote cego, por vista, no total e em 3D. A prova …
- `conferir-refino.test.mjs` — conferir-refino.test.mjs — a conferência entre rodadas de refino (tools/blender/conferir-refino.py), provada sobre a chapa com abertura de tools/blender/chap…
- `cordao-de-prova.mjs` — cordao-de-prova.mjs — a forma desenhada por código com que se prova o perfil lido do corte (ler-perfil.py): uma chapa reta ao longo de uma direção horizontal…
- `cortes-de-detalhe.test.mjs` — cortes-de-detalhe.test.mjs — os cortes de detalhe ampliados do pacote cego: uma região de detalhe declarada numa janela do plano gera, ao lado do corte do tr…
- `cotas-dos-cortes.test.mjs` — cotas-dos-cortes.test.mjs — o rótulo de cada cota de um corte não pode cobrir o traço do contorno: o desenho afasta a caixa do ponto e liga os dois por uma l…
- `distancias-de-prova.mjs` — distancias-de-prova.mjs — as medidas com que os testes das leituras do pacote conferem polilinhas lidas contra as exatas, em qualquer dimensão: os pontos a c…
- `feixe-de-prova.mjs` — feixe-de-prova.mjs — a forma desenhada por código com que se prova a conferência das linhas 3D contra os cortes (linhas-pelos-cortes.test.mjs): um prisma de …
- `gabarito-booleana.mjs` — gabarito-booleana.mjs — a booleana exata e o bevel do Blender como gabarito do núcleo, fatia 9 do plano de ajustes no núcleo.
- `gabarito-booleana.test.mjs` — gabarito-booleana.test.mjs — o gabarito do Blender para a booleana e o bevel (fatia 9 do plano de ajustes no núcleo). Sem o Blender, o bloco de entradas roda…
- `leitura-blender.test.mjs` — leitura-blender.test.mjs — ler-corte, ler-linhas e comparar-cortes sobre um pacote cego feito de verdade pelo pacote-cego.py, a partir do prisma de prova (pr…
- `leitura-do-pacote.test.mjs` — leitura-do-pacote.test.mjs — ler-corte, ler-linhas e comparar-cortes leem só o pacote cego (imagens, quadro.json, camera.json e grade.json) e devolvem o traç…
- `ler-perfil.test.mjs` — ler-perfil.test.mjs — ler-perfil.py tira do contorno de um corte do pacote cego o perfil de um detalhe de borda, em milímetro, no plano normal à linha de fei…
- `limiar-de-dobra.test.mjs` — limiar-de-dobra.test.mjs — comparar-vincos mede os vincos pelo mesmo limiar de dobra da régua (fatia 3 do plano da gaiola que segue as feições). Antes, a fer…
- `linhas-pelos-cortes.test.mjs` — linhas-pelos-cortes.test.mjs — `ler-linhas --3d` confere cada curva 3D contra os cortes do pacote: onde a curva atravessa o plano de um corte, o ponto dela t…
- `oraculo-subdivisao.mjs` — oraculo-subdivisao.mjs — gera a fixture do oráculo da subdivisão, `procedural/nucleo/fixtures/subdivisao-oraculo-blender.json`, com o modificador Subdivision…
- `pacote-de-prova.mjs` — pacote-de-prova.mjs — monta, sem Blender, um pacote cego desenhado pelo próprio imagens.py a partir do prisma de prova (prisma-de-prova.mjs), para os testes …
- `placa-de-prova.mjs` — placa-de-prova.mjs — a chapa desenhada por código com que se prova o mapa com sinal, a curvatura comparada e os cortes da régua: uma chapa quadrada de 300 mm…
- `prisma-de-prova.mjs` — prisma-de-prova.mjs — a forma desenhada por código com que se provam as leituras do pacote cego (ler-corte, ler-linhas e comparar-cortes): um prisma convexo …
- `regua-sinal-curvatura-cortes.test.mjs` — regua-sinal-curvatura-cortes.test.mjs — o que a fatia 25 do plano da carroceria por subdivisão deu à régua, provado sobre a chapa de tools/blender/placa-de-p…
- `superficie.test.mjs` — superficie.test.mjs — as duas vistas de análise de superfície, a luz rasante (luz-rasante.py) e a curvatura da lataria (curvatura-da-lataria.py), sobre a cha…

## tools/blender/receitas-de-prova/

- `chapa-com-abertura.mjs` — chapa-com-abertura.mjs — a receita desenhada por código com que se prova a conferência do refino entre receitas: uma chapa de 1 m (x) por 0,6 m (y) e 6 mm de…
- `chapa-rodada-1.js` — chapa-rodada-1.js — a primeira rodada da chapa com abertura: só a chapa, com a abertura de x 300 a 700 e y 250 a 450 mm.
- `chapa-rodada-2.js` — chapa-rodada-2.js — a segunda rodada: a chapa igual, o friso em volta da abertura e um canto da abertura arredondado.
- `chapa-rodada-3.js` — chapa-rodada-3.js — a rodada em que a abertura da chapa e o friso descem 45 mm (o canto arredondado da segunda fica).

## tools/catalogo/

- `catalogo-extensoes.test.mjs` — catalogo-extensoes.test.mjs — o catálogo gerado traz as cinco extensões de procedural/extensoes/, marcadas como extensão e com a ligação, e o schema do catál…
- `gerar-catalogo-capacidades.mjs` — Gera projeções publicáveis. O motor permanece puro; somente esta borda lê e escreve disco.

## tools/cerebro/

- `abrir.mjs` — abrir.mjs — a porta única do Cérebro: o material que a ficha do lugar cita pelo nome em "O que existe e não veio".
- `acervo-no-mapa.test.mjs` — Toda peça do acervo recebe um lugar do mapa do Cérebro, com número de regra. O teste não diz em que lugar cada uma está: a peça viva muda de lugar quando o t…
- `alinhamento.mjs` — alinhamento.mjs — grava o aceite da pessoa ao alinhamento, ou a delegação dela, na seção "Aceite" do ALINHAMENTO.md.
- `decidir-e-absorver.test.mjs` — As ferramentas das fichas de `decidir`, `criticar` e `absorver-ajuste`: a folha lado a lado sai do pacote da receita que a rodada julgou, o ajuste só se dá p…
- `entrada.test.mjs` — A entrada única do repositório: sem peça, a borda com o estado do projeto; `--trabalho`, a ficha do que não é peça; e a ferramenta do MCP com o mesmo texto d…
- `escolha-de-forma.mjs` — escolha-de-forma.mjs — grava a escolha da pessoa entre as opções de forma, no `.esboco.json` que a deixou em aberto.
- `estado-do-projeto.mjs` — estado-do-projeto.mjs — o que está em andamento no projeto hoje, lido dos arquivos: os planos ativos e as tarefas de `comunicacao.md`.
- `exportar-destino.mjs` — exportar-destino.mjs — gera o arquivo que o `destino` do PLANO declara, confere e grava o registro que fecha a etapa `exportar`.
- `folha-da-decisao.mjs` — folha-da-decisao.mjs — a imagem que a pessoa vê para decidir: a referência ao lado das vistas da peça, numa folha só.
- `fora-do-lugar.mjs` — fora-do-lugar.mjs — o que uma ferramenta que grava faz quando a peça não está no lugar do mapa a que a gravação pertence.
- `gerador.mjs` — gerador.mjs — a peça que sai de um gerador pronto, que é uma família de `procedural/familias/`.
- `gerador.test.mjs` — A peça que sai de um gerador: a ficha curta com o contrato da família, e o aceite da pessoa que muda de lugar só para ela. As peças de prova nascem numa past…
- `imagens.mjs` — imagens.mjs — as imagens de referência de um objeto, para a regra 2 do lugar e para a ficha do modelador. A regra 4 mora em `referencia.mjs`.
- `imagens.test.mjs` — As imagens de referência nas regras 2 e 4 do lugar e na ficha do modelador, em objetos simulados numa pasta temporária. --- defeito: aceite gravado com image…
- `lugar.mjs` — lugar.mjs — em que lugar do mapa do Cérebro a peça está, e a ficha desse lugar.
- `lugar.test.mjs` — A ferramenta do lugar: cada regra do mapa casa na peça montada para ela e na ordem, os casos de fronteira caem num lugar só, a mesma pasta dá a mesma ficha, …
- `montar-e-exportar.mjs` — montar-e-exportar.mjs — o que o lugar lê e escreve nas etapas `montar` e `exportar` e nas bordas.
- `montar-e-exportar.test.mjs` — As etapas `montar`, `exportar` e `fechada` e as duas bordas: cada ponto casa na pasta montada para ele, a rodada nova não herda o aceite de antes, o destino …
- `outra-copia.test.mjs` — O que só se prova noutra cópia do repositório: a ficha sai igual, byte a byte, em qualquer pasta e em qualquer processo; e cada comando que grava, chamado co…
- `referencia.mjs` — referencia.mjs — em que ponto a imagem de referência está, para a regra 4 do lugar e para as fichas da etapa `referencia`.
- `referencia.test.mjs` — As etapas `referencia` e `escolher-forma`, em objetos simulados numa pasta temporária: o ponto da imagem, a ficha de cada papel e a escolha. --- defeito: eta…
- `tecnicas.mjs` — tecnicas.mjs — a folha de cada técnica e o que a ficha de `modelar-parte` junta no fim.
- `tecnicas.test.mjs` — As folhas de técnica: o trecho de cada uma roda e fecha, e o que ela cita existe. A folha nova entra sozinha neste teste. --- defeito: trecho de folha que de…
- `vistas-fidelidade.mjs` — vistas-fidelidade.mjs — o desvio de cada traço das vistas de uma receita feita por `solidoPelasVistas`, contra a sombra do sólido.
- `vistas-fidelidade.test.mjs` — A ferramenta que mostra o desvio de cada vista: na folha `intersecao-pelas-vistas` certa ela não acusa desvio, e a vista errada que o `semFace` não vê aparec…

## tools/ci/

- `geradores-sem-pacote.test.mjs` — geradores-sem-pacote.test.mjs — cada gerador que o passo "Juntar à main" do CI roda (`GERADORES_DO_REPOSITORIO` em juntar-a-main.sh) carrega sem `node_module…
- `juntar-a-main.test.mjs` — juntar-a-main.test.mjs — o passo de juntar à main do CI em repositórios de verdade: avança a main quando ela não andou, junta a main andada ao ramo e dispara…

## tools/corpo/

- `base-2-compleicoes.mjs` — base-2-compleicoes.mjs — `npm run corpo:compleicoes -- <magro.json.gz> <forte.json.gz> <pesado.json.gz>`: grava o dado das compleições da base 2 a partir das…
- `base-2-forma.mjs` — base-2-forma.mjs — `npm run corpo:forma -- <forma.json.gz>`: grava as três versões da base 2 a partir de uma forma parada nova da alta (um corpo em ensaio). …
- `base-2.mjs` — base-2.mjs — a base 2 do corpo no disco: lê os dados de `procedural/familias/corpo/base-2/dados/` e entrega cada versão pelo nome que `npm run corpo` aceita,…
- `biblioteca.mjs` — biblioteca.mjs — o corpo exportado com os movimentos do zumbi, para a página, as imagens e a linha de comando.
- `comparacao.mjs` — comparacao.mjs — `npm run corpo -- medir <depois> --contra=<antes>`: de onde vem cada versão do corpo, quem a mede (no máximo duas linhas de execução) e o re…
- `comparacao.test.mjs` — comparacao.test.mjs — a comparação entre duas versões do corpo dá zero em versões iguais, mesmo renumeradas, acusa a medida parada que surgiu, acusa na forma…
- `conferencia.mjs` — conferencia.mjs — o que `medir`, `guardar` e `conferir` escrevem da conferência completa, e de onde `medir` tira as versões do corpo. A conta é de `procedura…
- `conferencia.test.mjs` — conferencia.test.mjs — a conferência completa do corpo acusa, no corpo reprovado em 2026-12-29, o degrau no braço, as quedas, os triângulos de longe e os trê…
- `corpo.mjs` — corpo.mjs — mede, exporta, desenha e mostra os corpos da família `corpo` com os movimentos do zumbi. O que ele gera sai em `tmp/movimento/`, que não é versio…
- `corpo.test.mjs` — corpo.test.mjs — a página do corpo sai autônoma, com os 13 movimentos e um botão por pose, e a linha de comando recusa nome errado. O que ela mede está em `d…
- `deformacao-do-estado.test.mjs` — deformacao-do-estado.test.mjs — o estado zumbi sobre cada pessoa salva, medido nas poses extremas e nos 13 clipes, de perto e de longe: nenhuma junta abaixo …
- `deformacao.test.mjs` — deformacao.test.mjs — o corpo medido nas poses extremas e nos 13 clipes, de perto e de longe: nenhuma junta abaixo do piso, e o que se atravessa é acusado. O…
- `exame.test.mjs` — exame.test.mjs — o exame do corpo: o degrau plantado no peito muda mais a metade da sombra na luz de estúdio que na luz de lado; as posturas do exame cabem n…
- `fichas.mjs` — fichas.mjs — as fichas salvas de `procedural/familias/corpo/personagens/`: mostra, grava com o sha256 da malha, das cores e da imagem pintada, e confere que …
- `golpe-erguido.mjs` — golpe-erguido.mjs — o golpe-a com o braço quase na vertical e fechado, como foi até 2026-12-27. Nenhum clipe de hoje sobe tanto o braço, e os testes da malha…
- `imagens.mjs` — imagens.mjs — `npm run corpo -- imagens <ficha ou ensaio>`: grava a folha de imagens padrão de qualquer ficha, perfil ou corpo em ensaio. As folhas são de `p…
- `imagens.test.mjs` — imagens.test.mjs — a folha de imagens padrão do corpo: no corpo reprovado em 2026-12-29 o degrau do braço entra nos piores instantes sem ninguém o indicar, e…
- `juri.mjs` — juri.mjs — `npm run corpo -- juri <corpo> <corpo> ...`: o julgamento cego. As mesmas figuras de cada corpo, uma linha por corpo com só uma letra, na luz de e…
- `pagina.mjs` — pagina.mjs — monta a página única que toca o corpo exportado: o programa de `pagina/`, com o three dentro, e os `.glb` em texto. Não pede nada à rede.
- `primeiro-zumbi.mjs` — primeiro-zumbi.mjs — a página do primeiro zumbi: o Zumbi B pintado com os treze movimentos aprovados e, ao lado, os candidatos de `procedural/movimentos/ajus…
- `proporcao.mjs` — proporcao.mjs — a parte de `npm run corpo -- medir` que compara o corpo parado com os alvos de proporção: quais malhas entram, com a compleição de cada uma, …
- `proporcao.test.mjs` — proporcao.test.mjs — o medidor de proporção repete, no corpo sem roupa de 2026-12-29, as medidas do estudo a até 1 mm; recusa a cabeça dobrada e o braço long…
- `veredito.mjs` — veredito.mjs — `npm run corpo -- veredito <pasta do júri> <notas.json> --anterior=<corpo>`: junta as notas de cada corpo pelas duas ordens da chave e diz que…
- `veredito.test.mjs` — veredito.test.mjs — o veredito do júri: as notas seguem a letra pelas duas ordens, o desvio da âncora é descontado, o corpo novo que ficou abaixo do anterior…

## tools/corpo-robo/

- `carcaca-imagens.mjs` — carcaca-imagens.mjs — as vistas das carcaças: a folha de trabalho com cor e, para o júri, em cor neutra na luz de estúdio, com a silhueta preta pequena.
- `carcaca.mjs` — carcaca.mjs — o comando das três carcaças do robô. node tools/corpo-robo/carcaca.mjs medir [ficha] triângulos, vértices e a pior entrada de peça em peça, no …
- `corpo-robo.mjs` — corpo-robo.mjs — o comando da família do robô, `npm run robo`. O que ele gera sai em `tmp/`, que não é versionado.
- `corpo-robo.test.mjs` — corpo-robo.test.mjs — o comando do robô: a página sai inteira num arquivo só, com os dois robôs e os oito movimentos, a tira sai com o mesmo conteúdo a cada …
- `exportar-realista-ossos.test.mjs` — O robô realista no arquivo de jogo: cada osso, com os dos dedos, no lugar durante o clipe de pegar. --- defeito: osso do realista exportado fora do lugar, so…
- `exportar-realista.test.mjs` — O robô realista no arquivo de jogo: os seis materiais do estúdio, com o mesmo metal, aspereza e luz. --- defeito: material do realista reduzido aos três dos …
- `exportar.mjs` — exportar.mjs — o robô até o programa de jogo: a malha de um nível com um osso por ponto, o .glb com os ossos e os clipes, o pacote com os dois níveis, a conf…
- `exportar.test.mjs` — exportar.test.mjs — o robô até o jogo, sem motor de jogo: uma malha com um osso por ponto, o .glb com cada osso no lugar em todos os clipes, o pacote aceito …
- `imagens.mjs` — imagens.mjs — as imagens do robô na luz de estúdio: a tira de quadros de um andar, de lado e de frente, e dois robôs parados lado a lado em três vistas.
- `niveis-contato-andando.test.mjs` — niveis-contato-andando.test.mjs — a peça contra peça do nível de perto ao andar. --- defeito: peça de um osso entrando noutra num movimento ou no fim do giro…
- `niveis-contato-celular.test.mjs` — niveis-contato-celular.test.mjs — a peça contra peça do nível de celular parado, andando e virando. --- defeito: peça de um osso entrando noutra num moviment…
- `niveis-contato-parado.test.mjs` — niveis-contato-parado.test.mjs — a peça contra peça do nível de perto parado, andando devagar, agachando e pegando. --- defeito: peça de um osso entrando nou…
- `niveis-contato-pernas.test.mjs` — niveis-contato-pernas.test.mjs — a peça contra peça do nível de perto ao virar, medir e desligar, a do celular abaixado e o defeito plantado. --- defeito: pe…
- `niveis.mjs` — niveis.mjs — os dois níveis de detalhe do robô realista e o que os compara: os tetos do plano, o contorno na distância da troca, a folga entre as faces plana…
- `niveis.test.mjs` — niveis.test.mjs — os dois níveis até o jogo: os tetos do plano contados no pacote, o contorno na distância da troca e a folga entre as faces planas dos motor…
- `pagina.mjs` — pagina.mjs — a página única do robô em movimento: o primeiro e o pesado lado a lado, parados e andando, em blocos ou em palitos, e o realista quando vai junt…
- `postura.mjs` — postura.mjs — os blocos do robô postos numa postura, em malha de triângulos em milímetro, e a ficha lida do arquivo.
- `principal-arquivo.test.mjs` — O nível principal no arquivo de jogo: dentro dos tetos do plano, numa malha, com os 56 ossos e os oito clipes, cada osso no lugar ao pegar, e os dedos na cai…
- `principal-medidas-andar.test.mjs` — As medidas dos movimentos sobre as peças do nível principal, ao andar e ao desligar: as que o realista atende, o nível também atende. --- defeito: peso fora …
- `principal-medidas-medir.test.mjs` — As medidas dos movimentos sobre as peças do nível principal, ao medir: as que o realista atende, o nível também atende. --- defeito: peso fora dos pés, palma…
- `principal-medidas-parado.test.mjs` — As medidas dos movimentos sobre as peças do nível principal, parado e ao agachar: as que o realista atende, o nível também atende. --- defeito: peso fora dos…
- `principal-medidas-pegar.test.mjs` — As medidas dos movimentos sobre as peças do nível principal, ao pegar e ao virar: as que o realista atende, o nível também atende. --- defeito: peso fora dos…
- `principal.mjs` — principal.mjs — o comando do nível principal do robô. npm run robo -- principal [contar] triângulos por região contra o teto, e o arquivo exportado npm run r…
- `realista-imagens.mjs` — realista-imagens.mjs — as folhas do robô realista: o corpo inteiro, cada parte de perto, um movimento e a caixa de ferramentas, desenhadas com three no naveg…
- `realista-juri.mjs` — realista-juri.mjs — as figuras do júri cego do nível realista (ele, a quarta e a segunda montagem dele, no mesmo estúdio, cada anterior com os materiais que …
- `realista-juri.test.mjs` — A rodada do júri cego só vale com todas as figuras: a que falta, a vazia e a que sobrou de outra rodada são recusadas. --- defeito: figura do júri ausente, v…
- `realista.mjs` — realista.mjs — o comando do nível realista do robô. node tools/corpo-robo/realista.mjs medir [quadros] triângulos por parte, peça fora do volume, medidas dos…

## tools/corpo-robo/estudio/

- `modelo.html` — modelo.html — a folha de estúdio do robô realista, sem os dados e o programa, que realista-imagens.mjs põe dentro.
- `palco.js` — palco.js — a luz de estúdio do robô realista no navegador sem tela: o metal reflete um estúdio escuro com painéis de luz, uma luz principal faz sombra nas pe…
- `sala.js` — sala.js — o estúdio que o metal do robô realista reflete, o mesmo nas folhas de imagem e na página de movimento.

## tools/corpo-robo/pagina/

- `modelo.html` — modelo.html — a página do robô em movimento, sem os dados e o programa, que pagina.mjs põe dentro.
- `palco.js` — palco.js — a cena da página do robô: cada peça presa ao seu osso, a postura lida do clipe, o que se pega ou mede e o chão que anda para trás na velocidade de…

## tools/corpo/pagina/

- `modelo.html` — modelo.html — a página do corpo em movimento e nas poses extremas, sem os dados e o programa, que pagina.mjs põe dentro.
- `palco.js` — palco.js — a página que toca o `.glb` do corpo, com os movimentos dele e as poses extremas. A malha, os pesos e os clipes vêm do arquivo exportado: a pessoa …

## tools/corpo/pagina-do-zumbi/

- `modelo.html` — modelo.html — a página do primeiro zumbi: ele pintado nos treze movimentos e, no que tem versão nova, a de antes e a nova lado a lado, com a resposta da pessoa.
- `palco.js` — palco.js — a página do primeiro zumbi. A malha, a pintura e os movimentos vêm do `.glb` exportado: a pessoa vê o que vai ao jogo. O movimento novo está no me…

## tools/fixtures/

- `requisitos-da-peca-de-prova.js` — requisitos-da-peca-de-prova.js — o que uma peça precisa TER para as guardas provarem o que dizem provar.
- `requisitos-da-peca-de-prova.test.mjs` — requisitos-da-peca-de-prova.test.mjs — a régua da peça de prova mede o que as guardas realmente exigem, e reprova quando falta.
- `tempo-da-linha.mjs` — tempo-da-linha.mjs — o cronômetro dos testes que cobram tempo de um cálculo: o processador que a própria linha gastou, em milissegundo. O relógio de parede n…
- `tempo-da-linha.test.mjs` — tempo-da-linha.test.mjs — nenhum teste novo cobra tempo de cálculo pelo relógio de parede, que reprova por carga da máquina. --- defeito: teste que compara o…

## tools/fixtures/abertura-de-prova/

- `chapa.js` — chapa.js — as medidas e a geometria da abertura de prova (`receita.js`): a gaiola de 9 por 9 pontos a cada 100 mm sobre a superfície de duas curvaturas de `p…
- `medir.mjs` — medir.mjs — as medidas do gate 2 do plano da abertura de contorno livre sobre a malha de uma peça com vão por contorno: a borda do vão achada na malha, o des…
- `receita.js` — abertura-de-prova — a peça de teste neutra do plano da abertura de contorno livre: uma chapa curva de subdivisão com 2 mm de espessura e um vão de contorno l…

## tools/fixtures/abertura-de-prova/referencias/

- `alvo.md` — Alvo da abertura de prova

## tools/fixtures/aberturas-em-teste/

- `caixa-de-quinas.js` — caixa-de-quinas.js — peça de teste do plano da abertura em qualquer direção: uma caixa oca de 800 por 800 mm em planta e 600 de altura, com as quatro quinas …
- `casco-por-lacos.js` — casco-por-lacos.js — peça de teste do plano da abertura em qualquer direção: a chapa feita por outra gaiola, a gaiola por laços.
- `chapa-grande.js` — chapa-grande.js — peça de teste do plano da abertura em qualquer direção: o tempo de um vão numa chapa do tamanho da do furgão.
- `chapa-grande.test.ts` — chapa-grande.test.ts — bateria do plano da abertura em qualquer direção (`docs/modelar/planos/encerrados/2026-11-06-abertura-em-qualquer-direcao.md`): o temp…
- `chapa-por-rede.js` — chapa-por-rede.js — peça de teste do plano da abertura em qualquer direção: a chapa feita por outra gaiola, a gaiola por rede.
- `chapas.js` — chapas.js — os blocos das peças de teste neutras da bateria do plano da abertura em qualquer direção: a chapa por grade (uma gaiola de pontos a cada `passo` …
- `contornos-de-forma.js` — contornos-de-forma.js — peça de teste do plano da abertura em qualquer direção: o contorno côncavo (em L e em estrela) e o de bico muito agudo.
- `controle-do-recorte.test.ts` — controle-do-recorte.test.ts — a trava de `CONTROLE_DO_RECORTE` (plano `docs/modelar/planos/encerrados/2026-11-09-abertura-na-vizinhanca-de-todo-vao.md`): o c…
- `dois-vaos.js` — dois-vaos.js — peça de teste do plano da abertura em qualquer direção: dois vãos na mesma chapa e o vão dentro da lente de outro.
- `dois-vaos.test.ts` — dois-vaos.test.ts — bateria do plano da abertura em qualquer direção (`docs/modelar/planos/encerrados/2026-11-06-abertura-em-qualquer-direcao.md`): dois vãos…
- `dupla-curvatura.js` — dupla-curvatura.js — peça de teste do plano da abertura em qualquer direção: a superfície de dupla curvatura forte.
- `formas.test.ts` — formas.test.ts — bateria do plano da abertura em qualquer direção (`docs/modelar/planos/encerrados/2026-11-06-abertura-em-qualquer-direcao.md`): o contorno c…
- `medidas.ts` — medidas.ts — as medidas da bateria do plano da abertura em qualquer direção, as mesmas do gate 1 e do gate 2 do plano da abertura de contorno livre, aplicada…
- `superficies.test.ts` — superficies.test.ts — bateria do plano da abertura em qualquer direção (`docs/modelar/planos/encerrados/2026-11-06-abertura-em-qualquer-direcao.md`): a super…
- `tres-camadas.js` — tres-camadas.js — peça de teste do plano da abertura em qualquer direção: o corpo de várias camadas na mesma reta, com `sentido`.
- `vao-da-quina.test.ts` — vao-da-quina.test.ts — fatia 1 do plano da abertura em qualquer direção (`docs/modelar/planos/encerrados/2026-11-06-abertura-em-qualquer-direcao.md`): o vão …
- `vinco-e-borda.js` — vinco-e-borda.js — peça de teste do plano da abertura em qualquer direção: o contorno que cruza um vinco vivo e o que passa perto da borda da chapa.
- `vizinhanca-de-todo-vao.js` — vizinhanca-de-todo-vao.js — as peças de prova do plano `docs/modelar/planos/encerrados/2026-11-09-abertura-na-vizinhanca-de-todo-vao.md`: cada uma reproduz, …
- `vizinhanca-de-todo-vao.test.ts` — vizinhanca-de-todo-vao.test.ts — bateria do plano `docs/modelar/planos/encerrados/2026-11-09-abertura-na-vizinhanca-de-todo-vao.md`: o vão cuja vizinhança al…
- `vizinhanca.test.ts` — vizinhanca.test.ts — bateria do plano `docs/modelar/planos/encerrados/2026-11-06-abertura-so-na-vizinhanca.md`: a booleana do vão recebe só o trecho da chapa…

## tools/fixtures/acervo/chapa-de-reflexo-de-prova/

- `receita.js` — chapa-de-reflexo-de-prova/receita.js — a chapa de `tools/blender/chapa-com-amassado-de-prova.mjs` como peça da bancada, para provar a captura das visões de r…

## tools/fixtures/acervo/chapa-lisa-de-reflexo-de-prova/

- `receita.js` — chapa-lisa-de-reflexo-de-prova/receita.js — a chapa de `chapa-de-reflexo-de-prova` sem o amassado, a de controle da zebra.

## tools/fixtures/acervo/materiais-de-prova/

- `receita.js` — materiais-de-prova/receita.js — a peça de prova dos materiais realistas (plano 2026-11-08-materiais-realistas).
- `receita.test.mjs` — receita.test.mjs — a peça de prova dos materiais declara os seis materiais do plano, passa pelo normalizador e abre na bancada.

## tools/fixtures/acervo/materiais-do-furgao-opcoes/

- `receita.js` — materiais-do-furgao-opcoes/receita.js — peça de prova das opções de material dos grupos do furgão ainda em cor chapada (plano de materiais realistas, etapa d…
- `receita.test.mjs` — receita.test.mjs — a peça de prova das opções de material do furgão passa pelo normalizador, entrega as partes de cada grupo e opção e abre na bancada como e…

## tools/fixtures/acervo/peca-c01/

- `receita.js` — aviao/fuselagem — o casco do avião de pequeno porte, com o para-brisa rente e o montante dele, as oito janelas, a porta traseira e a barbatana ventral.

## tools/fixtures/acervo/peca-c02/

- `receita.js` — aviao/fuselagem — o casco do avião de pequeno porte, com o para-brisa rente e o montante dele, as oito janelas, a porta traseira e a barbatana ventral.

## tools/fixtures/acervo/peca-c03/

- `receita.js` — empilhadeira/cilindro-elevacao — o cilindro de elevação livre da torre da empilhadeira, no centro, entre os canais: a camisa de Ø 60 sentada na travessa de b…

## tools/fixtures/acervo/peca-c04/

- `receita.js` — empilhadeira/cilindro-elevacao — o cilindro de elevação livre da torre da empilhadeira, no centro, entre os canais: a camisa de Ø 60 sentada na travessa de b…

## tools/fixtures/acervo/peca-c05/

- `receita.js` — empilhadeira/cilindro-elevacao — o cilindro de elevação livre da torre da empilhadeira, no centro, entre os canais: a camisa de Ø 60 sentada na travessa de b…

## tools/fixtures/acervo/peca-c06/

- `receita.js` — roda-esportiva — roda de liga leve de 19 polegadas com pneu 245/40 R19, etapa 1 (aro, raios, tampa central, parafusos, válvula e pneu), nas duas variantes do…

## tools/fixtures/acervo/peca-c07/

- `receita.js` — aviao/fuselagem — o casco do avião de pequeno porte, com o para-brisa rente e o montante dele, as oito janelas, a porta traseira e a barbatana ventral.

## tools/fixtures/acervo/peca-de-prova/

- `receita.js` — peca-de-prova/receita.js — a peça que as guardas de navegador usam.
- `receita.test.mjs` — receita.test.mjs — a peça de prova cumpre o que as guardas exigem dela.

## tools/fixtures/ajuste-esparso/

- `gaiola-grande.mjs` — gaiola-grande.mjs — a gaiola grande e escalável do plano do ajuste esparso, sem objeto: a casca simétrica neutra das chapas de prova (`definicaoDaChapaSimetr…

## tools/fixtures/armario-estante-e-cadeira/

- `aparador-moderno.receita.js` — aparador-moderno.receita.js — o jp-aparador-moderno do jogo, pela família `armario`.
- `armario-alto.receita.js` — armario-alto.receita.js — o jp-armario-alto do jogo, pela família `armario`.
- `armario-de-oito-portas.receita.js` — armario-de-oito-portas.receita.js — variante que o jogo não tem: armário de oito portas em duas fileiras, pela família `armario`.
- `armario-de-tres-faixas.receita.js` — armario-de-tres-faixas.receita.js — variante que o jogo não tem: gaveteiro, portas e cristaleira num móvel só, pela família `armario`.
- `armario-do-jogo.js` — armario-do-jogo.js — os móveis do jogo feitos pela família `armario`: cada receita ao lado chama `receitaDoArmario` com os parâmetros, as cores por começo de…
- `armario-remedios.receita.js` — armario-remedios.receita.js — o jp-armario-remedios do jogo, pela família `armario`.
- `armarios.receita.js` — armarios.receita.js — o jp-armarios do jogo, pela família `armario`.
- `arquivo-moderno.receita.js` — arquivo-moderno.receita.js — o jp-arquivo-moderno do jogo, pela família `armario`.
- `arquivo.receita.js` — arquivo.receita.js — o jp-arquivo do jogo, pela família `armario`.
- `banqueta.receita.js` — banqueta.receita.js — a jp-banqueta do jogo, pela família `cadeira-giratoria`.
- `cadeira-alta-almofadada.receita.js` — cadeira-alta-almofadada.receita.js — variante que o jogo não tem: estreita, de encosto alto e com almofada, pela família `cadeira`.
- `cadeira-alta-de-balcao.receita.js` — cadeira-alta-de-balcao.receita.js — variante que o jogo não tem, só com parâmetros.
- `cadeira-cafe.receita.js` — cadeira-cafe.receita.js — o jp-cadeira-cafe do jogo, pela família `cadeira`.
- `cadeira-do-jogo.js` — cadeira-do-jogo.js — as cadeiras de madeira do jogo, e as variantes, feitas pela família `cadeira`: cada receita ao lado chama `receitaDaCadeira` com o perfi…
- `cadeira-escritorio.receita.js` — cadeira-escritorio.receita.js — a jp-cadeira-escritorio do jogo, pela família `cadeira-giratoria`.
- `cadeira-executiva.receita.js` — cadeira-executiva.receita.js — a jp-cadeira-executiva do jogo, pela família `cadeira-giratoria`.
- `cadeira-giratoria-do-jogo.js` — cadeira-giratoria-do-jogo.js — as cadeiras de coluna do jogo feitas pela família `cadeira-giratoria`: cada receita ao lado chama `receitaDaCadeira` com o per…
- `cadeira-giratoria.receita.js` — cadeira-giratoria.receita.js — a jp-cadeira-giratoria do jogo, pela família `cadeira-giratoria`.
- `cadeira-pequena.receita.js` — cadeira-pequena.receita.js — variante que o jogo não tem: a cadeira de criança, pela família `cadeira`.
- `cadeira.receita.js` — cadeira.receita.js — o jp-cadeira do jogo, pela família `cadeira`.
- `comoda-de-pes.receita.js` — comoda-de-pes.receita.js — variante que o jogo não tem: cômoda de quatro gavetas sobre pés torneados, pela família `armario`.
- `criado-hospital.receita.js` — criado-hospital.receita.js — o jp-criado-hospital do jogo, pela família `armario`.
- `criado-moderno.receita.js` — criado-moderno.receita.js — o jp-criado-moderno do jogo, pela família `armario`.
- `criado.receita.js` — criado.receita.js — o jp-criado do jogo, pela família `armario`.
- `estante-alta-de-sete-niveis.receita.js` — estante-alta-de-sete-niveis.receita.js — variante estreita e alta, de sete níveis, pela família `estante`.
- `estante-baixa-de-dois-niveis.receita.js` — estante-baixa-de-dois-niveis.receita.js — variante baixa de dois níveis, pela família `estante`.
- `estante-do-jogo.js` — estante-do-jogo.js — as estantes e prateleiras do jogo feitas pela família `estante`: cada receita ao lado chama `receitaDaEstante` com o perfil, as cores, c…
- `estante-executiva.receita.js` — estante-executiva.receita.js — o jp-estante-executiva do jogo, pela família `armario`.
- `estante-garrafas.receita.js` — estante-garrafas.receita.js — a jp-estante-garrafas do jogo, pela família `estante`.
- `estante-lencois.receita.js` — estante-lencois.receita.js — a jp-estante-lencois do jogo, pela família `estante`.
- `estante-moderna.receita.js` — estante-moderna.receita.js — a jp-estante-moderna do jogo, pela família `estante`.
- `estante-paes.receita.js` — estante-paes.receita.js — a jp-estante-paes do jogo, pela família `estante`.
- `estante.receita.js` — estante.receita.js — a jp-estante do jogo, pela família `estante`.
- `expositor-em-degraus-de-montantes.receita.js` — expositor-em-degraus-de-montantes.receita.js — variante de montantes com degraus, base fechada e ripa, pela família `estante`.
- `gavetas-cofre.receita.js` — gavetas-cofre.receita.js — o jp-gavetas-cofre do jogo, pela família `armario`.
- `gavetas-frias.receita.js` — gavetas-frias.receita.js — o jp-gavetas-frias do jogo, pela família `armario`.
- `gaveteiro-parafusos.receita.js` — gaveteiro-parafusos.receita.js — o jp-gaveteiro-parafusos do jogo, pela família `armario`.
- `guarda-roupa-moderno.receita.js` — guarda-roupa-moderno.receita.js — o jp-guarda-roupa-moderno do jogo, pela família `armario`.
- `guarda-roupa-pequeno.receita.js` — guarda-roupa-pequeno.receita.js — o jp-guarda-roupa-pequeno do jogo, pela família `armario`.
- `guarda-roupa.receita.js` — guarda-roupa.receita.js — o jp-guarda-roupa do jogo, pela família `armario`.
- `mocho-com-rodizios.receita.js` — mocho-com-rodizios.receita.js — variante que o jogo não tem, só com parâmetros.
- `prateleira-baixa.receita.js` — prateleira-baixa.receita.js — a jp-prateleira-baixa do jogo, pela família `estante`.
- `prateleira-conservas.receita.js` — prateleira-conservas.receita.js — a jp-prateleira-conservas do jogo, pela família `estante`.
- `prateleira-larga-de-seis-niveis.receita.js` — prateleira-larga-de-seis-niveis.receita.js — variante larga de seis níveis com trilho e testeira, pela família `estante`.
- `prateleira-metal.receita.js` — prateleira-metal.receita.js — a jp-prateleira-metal do jogo, pela família `estante`.
- `prateleira.receita.js` — prateleira.receita.js — a jp-prateleira do jogo, pela família `estante`.
- `rack-moderno.receita.js` — rack-moderno.receita.js — o jp-rack-moderno do jogo, pela família `armario`.
- `sapateira.receita.js` — sapateira.receita.js — o jp-sapateira do jogo, pela família `armario`.

## tools/fixtures/atuador-de-junta/

- `duas-juntas.mjs` — duas-juntas.mjs — a montagem de prova de duas juntas do atuador de junta: o atuador B preso pela flange de fixação na flange de saída do atuador A, com os fu…
- `duas-juntas.test.mjs` — duas-juntas.test.mjs — a montagem de prova de duas juntas do atuador de junta: a furação de B casa com a da saída de A, as peças só encostam onde assentam, e…
- `exportacao.test.mjs` — exportacao.test.mjs — o gate 4 do plano do atuador de junta: a montagem de prova de duas juntas sai abaixo de dez segundos, e cada peça dela e o servo médio …

## tools/fixtures/cabo/

- `casos-vistas.mjs` — casos-vistas.mjs — as imagens do cabo para a aprovação da pessoa, em tools/bancadas/out/cabos-fatia8/ (fora do git), pelo raster em JavaScript de `vista-rapi…
- `casos.mjs` — casos.mjs — os casos de prova da família `cabo`: cada um é uma chamada com só o que difere dos padrões (as pontas em milímetro, a direção de saída de cada po…
- `junta-com-cabo-alinhamento.test.mjs` — junta-com-cabo-alinhamento.test.mjs — a régua de alinhamento da ponta do cabo com a saída real da peça: a porta tem de ficar no centro da face plana em que p…
- `junta-com-cabo-curso-fino.test.mjs` — junta-com-cabo-curso-fino.test.mjs — o curso amostrado mais fino perto das peças: o cabo de 200 mm atravessa a carcaça A só de 157° a 203° (curso de 100° a 2…
- `junta-com-cabo-falhas.test.mjs` — junta-com-cabo-falhas.test.mjs — gate 3 do plano dos cabos, os arranjos feitos para falhar entre as portas reais dos atuadores: a conferência do curso acusa …
- `junta-com-cabo-gltf.mjs` — junta-com-cabo-gltf.mjs — a montagem de prova do cabo na junta exportada como glTF: os dois atuadores com as duas juntas (a A de −90° a 90° e a B dentro das …
- `junta-com-cabo-vistas.mjs` — junta-com-cabo-vistas.mjs — as vistas do cabo na junta, em tools/bancadas/out/cabos-na-junta/ (fora do git), pela imagem de trabalho de `vista-rapida.mjs` (r…
- `junta-com-cabo.mjs` — junta-com-cabo.mjs — a montagem de prova do cabo na junta: os dois atuadores de junta de `duas-juntas.mjs` (o de 100 mm e o B preso na saída dele) com o curs…
- `junta-com-cabo.test.mjs` — junta-com-cabo.test.mjs — gate 3 do plano dos cabos, o arranjo que passa: dois atuadores de junta de 100 mm (a montagem de `duas-juntas.mjs`) com um cabo pre…

## tools/fixtures/casca-chapa-e-gabinete/

- `gabinete-de-chapa.mjs` — gabinete-de-chapa.mjs — o gabinete de chapa da fatia 3 do plano de casca, chapa e gabinete, com os cantos abertos do alívio, como sai da dobradeira (sem a so…
- `gabinete-de-chapa.test.mjs` — gabinete-de-chapa.test.mjs — o gabinete de chapa: a base e a tampa saem cada uma num pedaço só, e a tampa só encosta na base, com as abas por fora das da bas…

## tools/fixtures/coerencia-pela-receita/

- `folha.mjs` — folha.mjs — folha neutra para os testes de `prancha:coerencia` com a TABELA da receita: um bloco de 400 x 200 x 100 mm, com uma faixa que corre em z de -100 …

## tools/fixtures/coerencia-pela-receita/certa/

- `receita.js` — receita.js — receita da peça de prova da coerência com a TABELA: só a escolha que as folhas desenham

## tools/fixtures/coerencia-pela-receita/certa/referencias/

- `lateral.prancha.mjs` — lateral.prancha.mjs — a folha lateral da peça de prova certa: desenha a cauda que a TABELA escolhe
- `planta.prancha.mjs` — planta.prancha.mjs — a folha planta da peça de prova certa: desenha a cauda que a TABELA escolhe

## tools/fixtures/coerencia-pela-receita/errada/

- `receita.js` — receita.js — receita da peça de prova da coerência com a TABELA: só a escolha que as folhas desenham

## tools/fixtures/coerencia-pela-receita/errada/referencias/

- `lateral.prancha.mjs` — lateral.prancha.mjs — a folha lateral da peça de prova errada: desenha a cauda que a TABELA escolhe
- `planta.prancha.mjs` — planta.prancha.mjs — a folha planta da peça de prova errada: recebe as escolhas da TABELA e ignora a cauda, o defeito plantado

## tools/fixtures/comparar-com-prancha/

- `receita.js` — Peça de ensaio: o plano cita uma prancha desenhada em mm (referencias/lateral.prancha.svg, com o relatório ao lado) e um texto (referencias/alvo.md). A pranc…

## tools/fixtures/comparar-com-prancha/referencias/

- `alvo.md` — Texto de ensaio que o plano cita e o pacote do crítico não lê.

## tools/fixtures/composicao-parametrica/

- `composicoes.js` — Fixture de teste: uma composição procedural mínima (um bloco identificado) e o registro que a executa. Quem a usa é `tools/modelar/composicao-na-varredura.te…
- `configuracao.mjs` — Configuração explícita do registro de composições da fixture: é o que `--composicoes=tools/fixtures/composicao-parametrica/configuracao.mjs` aponta.
- `receita.js` — Fixture de teste: receita que compõe por `CHAMADAS_COMPOSICOES` e deriva as chamadas de `PARAMS`. Uma base e um pilar com `folga` entre eles; `largura` e `al…

## tools/fixtures/conjunto-com-submontagens/

- `executar-estudo.mjs` — Fixture de teste: um conjunto de seis peças em duas submontagens, com relações diretas e indiretas. Quem a usa é `tools/modelar/contexto-montagem-estudo.test…

## tools/fixtures/conjunto-com-submontagens/receitas/

- `_estudo-aro-dianteiro.js` — ESTUDO DE CAMPO — aro simplificado, separado do pneu e do cubo para testar composição e relações entre peças independentes.
- `_estudo-cubo-dianteiro.js` — ESTUDO DE CAMPO — cubo escalonado e vazado do conjunto dianteiro mínimo. A peça prova perfil de revolução e três interfaces semânticas.
- `_estudo-disco-dianteiro.js` — ESTUDO DE CAMPO — disco anular simplificado. O raio externo será alterado na segunda rodada para testar propagação de impacto até a pinça.
- `_estudo-eixo-dianteiro.js` — ESTUDO DE CAMPO — eixo simples do conjunto dianteiro mínimo. Esta peça é evidência descartável de autoria e montagem; não é ativo automotivo.
- `_estudo-pinca-dianteira.js` — ESTUDO DE CAMPO — pinça em três volumes, suficiente para tornar visível a folga radial com o disco sem fingir um tipo de relação ainda inexistente.
- `_estudo-pneu-dianteiro.js` — ESTUDO DE CAMPO — pneu simplificado, uma peça separada do aro para provar assentamento anular e inspeção visual individual.

## tools/fixtures/conjunto-do-eixo/

- `anel-tampa.js` — anel-tampa.js — anel que assenta no suporte, do conjunto de prova descrito em `eixo-guia.js`.
- `eixo-guia.js` — eixo-guia.js — a receita declarativa pequena que os testes de autoria usam. Ela tem o mínimo de que eles precisam: um cilindro, um comprimento dado por parâm…
- `materializar-catalogo.mjs` — Materializa o conjunto do eixo como catálogo MCP descartável, na pasta passada como argumento. O destino é obrigatório: gravar dentro do repositório por omis…
- `suporte-de-eixo.js` — suporte-de-eixo.js — suporte com alojamento, piloto e assento anular, do conjunto de prova descrito em `eixo-guia.js`.

## tools/fixtures/corpo-por-fatias/ponto-perdido/

- `receita.js` — ponto-perdido/receita.js — peça de prova da porta de avisos das operações de composição: um cilindro de 40 pontos por fatia feito por `corpoPorFatias` com a …

## tools/fixtures/correcao-de-superficie/

- `alisamento.test.mjs` — alisamento.test.mjs — o gate 1 do plano das ferramentas de correção de superfície (fatia 3): na `rede-com-ruido`, a opção `alisarCurvas` da rede leva o exces…
- `analiticas.mjs` — analiticas.mjs — a medida do gate de continuidade da fatia 5 sobre as superfícies analíticas de `chapas.mjs`: a rede de quatro retalhos de `definicaoAnalitic…
- `analiticas.test.mjs` — analiticas.test.mjs — o gate de continuidade que faltou na fatia 4 (fatia 5 do plano das ferramentas de correção de superfície): toda opção de continuidade d…
- `chapas.mjs` — chapas.mjs — as chapas de prova do plano das ferramentas de correção de superfície (`docs/modelar/planos/2026-11-16-ferramentas-de-correcao-de-superficie.md`…
- `chapas.test.mjs` — chapas.test.mjs — as chapas de prova do plano das ferramentas de correção de superfície: cada uma monta sem órfão, com a forma e o defeito declarados em `cha…
- `curvatura-normal.mjs` — curvatura-normal.mjs — PROTÓTIPO, fora do núcleo, da tentativa que a pessoa decidiu em 2026-11-19 depois da revisão da etapa B do degrau 3 da fatia 5 (`docs/…
- `curvatura-normal.test.mjs` — curvatura-normal.test.mjs — o protótipo da curvatura normal linearizada (`curvatura-normal.mjs`): a medida contra o oráculo, a energia nula no plano e no cil…
- `emendas.test.mjs` — emendas.test.mjs — o item 3 do gate de saída do plano das ferramentas de correção de superfície (fatia 4): nas chapas emendadas com a continuidade declarada …
- `energia-de-curvatura.mjs` — energia-de-curvatura.mjs — PROTÓTIPO, fora do núcleo, da etapa A do degrau 3 da fatia 5 do plano das ferramentas de correção de superfície (`docs/modelar/pla…
- `energia-de-curvatura.test.mjs` — energia-de-curvatura.test.mjs — as provas do protótipo da etapa A do degrau 3 (fatia 5 do plano das ferramentas de correção de superfície), `energia-de-curva…
- `linha-de-base.mjs` — linha-de-base.mjs — a linha de base do plano das ferramentas de correção de superfície: as quatro medidas de superfície (`suavidade`, `pente`, `emendas`, `on…
- `medida-na-curva.mjs` — medida-na-curva.mjs — a continuidade medida NA CURVA declarada, pela superfície limite exata (fatia 5 do plano das ferramentas de correção de superfície, `do…
- `medida-na-curva.test.mjs` — medida-na-curva.test.mjs — a medida da emenda na curva declarada (fatia 5 do plano das ferramentas de correção de superfície), pelo neutro marcado (`marcarCu…
- `onde-ondula.mjs` — onde-ondula.mjs — onde a curvatura da superfície limite oscila, por classe de lugar (fatia 5 do plano das ferramentas de correção de superfície): perto de um…
- `onde-ondula.test.mjs` — onde-ondula.test.mjs — a régua de onde a curvatura da superfície limite oscila (fatia 5): o ruído das curvas digitadas sobe as viradas do miolo sobre as da r…
- `preenchimento-do-miolo.mjs` — preenchimento-do-miolo.mjs — PROTÓTIPO, fora do núcleo, da frente que a pessoa abriu em 2026-11-19 na fatia 5 do plano das ferramentas de correção de superfí…
- `preenchimento-do-miolo.test.mjs` — preenchimento-do-miolo.test.mjs — o protótipo do preenchimento do miolo (`preenchimento-do-miolo.mjs`), fora do núcleo: a mistura, a conferência contra o Coo…

## tools/fixtures/correcao-de-superficie/chapa-simetrica/

- `receita.js` — correcao-de-superficie/chapa-simetrica/receita.js — a chapa de prova 'chapa-simetrica' de `../chapas.mjs`, onde estão a forma e o defeito declarado.

## tools/fixtures/correcao-de-superficie/chapa-simetrica-espelhada/

- `receita.js` — correcao-de-superficie/chapa-simetrica-espelhada/receita.js — a chapa de prova 'chapa-simetrica-espelhada' de `../chapas.mjs`, onde estão a forma e o defeito…

## tools/fixtures/correcao-de-superficie/emenda-dupla/

- `receita.js` — correcao-de-superficie/emenda-dupla/receita.js — a chapa de prova 'emenda-dupla' de `../chapas.mjs`, onde estão a forma e a continuidade declarada.

## tools/fixtures/correcao-de-superficie/emenda-dupla-declarada/

- `receita.js` — correcao-de-superficie/emenda-dupla-declarada/receita.js — a chapa de prova 'emenda-dupla-declarada' de `../chapas.mjs`, onde estão a forma e a continuidade …

## tools/fixtures/correcao-de-superficie/emenda-g0/

- `receita.js` — correcao-de-superficie/emenda-g0/receita.js — a chapa de prova 'emenda-g0' de `../chapas.mjs`, onde estão a forma e o defeito declarado.

## tools/fixtures/correcao-de-superficie/emenda-g1/

- `receita.js` — correcao-de-superficie/emenda-g1/receita.js — a chapa de prova 'emenda-g1' de `../chapas.mjs`, onde estão a forma e o defeito declarado.

## tools/fixtures/correcao-de-superficie/emenda-g1-declarada/

- `receita.js` — correcao-de-superficie/emenda-g1-declarada/receita.js — a chapa de prova 'emenda-g1-declarada' de `../chapas.mjs`, onde estão a forma e a continuidade declar…

## tools/fixtures/correcao-de-superficie/emenda-g1-em-g2/

- `receita.js` — correcao-de-superficie/emenda-g1-em-g2/receita.js — a chapa de prova 'emenda-g1-em-g2' de `../chapas.mjs`, onde estão a forma e a continuidade declarada.

## tools/fixtures/correcao-de-superficie/emenda-g2/

- `receita.js` — correcao-de-superficie/emenda-g2/receita.js — a chapa de prova 'emenda-g2' de `../chapas.mjs`, onde estão a forma e o defeito declarado.

## tools/fixtures/correcao-de-superficie/emenda-g2-declarada/

- `receita.js` — correcao-de-superficie/emenda-g2-declarada/receita.js — a chapa de prova 'emenda-g2-declarada' de `../chapas.mjs`, onde estão a forma e a continuidade declar…

## tools/fixtures/correcao-de-superficie/emenda-inflexao/

- `receita.js` — correcao-de-superficie/emenda-inflexao/receita.js — a chapa de prova 'emenda-inflexao' de `../chapas.mjs`, onde estão a forma e a continuidade declarada.

## tools/fixtures/correcao-de-superficie/emenda-inflexao-declarada/

- `receita.js` — correcao-de-superficie/emenda-inflexao-declarada/receita.js — a chapa de prova 'emenda-inflexao-declarada' de `../chapas.mjs`, onde estão a forma e a continu…

## tools/fixtures/correcao-de-superficie/emenda-inflexao-lisa/

- `receita.js` — correcao-de-superficie/emenda-inflexao-lisa/receita.js — a chapa de prova 'emenda-inflexao-lisa' de `../chapas.mjs`, onde estão a forma e a continuidade decl…

## tools/fixtures/correcao-de-superficie/emenda-inflexao-lisa-declarada/

- `receita.js` — correcao-de-superficie/emenda-inflexao-lisa-declarada/receita.js — a chapa de prova 'emenda-inflexao-lisa-declarada' de `../chapas.mjs`, onde estão a forma e…

## tools/fixtures/correcao-de-superficie/rede-alisada/

- `receita.js` — correcao-de-superficie/rede-alisada/receita.js — a chapa de prova 'rede-alisada' de `../chapas.mjs`: a rede com ruído com as curvas alisadas pela opção `alis…

## tools/fixtures/correcao-de-superficie/rede-com-ruido/

- `receita.js` — correcao-de-superficie/rede-com-ruido/receita.js — a chapa de prova 'rede-com-ruido' de `../chapas.mjs`, onde estão a forma e o defeito declarado.

## tools/fixtures/correcao-de-superficie/rede-em-fila/

- `receita.js` — correcao-de-superficie/rede-em-fila/receita.js — a chapa de prova 'rede-em-fila' de `../chapas.mjs`, onde estão a forma e a continuidade declarada.

## tools/fixtures/correcao-de-superficie/rede-ponta-com-ponta/

- `receita.js` — correcao-de-superficie/rede-ponta-com-ponta/receita.js — a chapa de prova 'rede-ponta-com-ponta' de `../chapas.mjs`, onde estão a forma e a continuidade decl…

## tools/fixtures/correcao-de-superficie/rede-sem-ruido/

- `receita.js` — correcao-de-superficie/rede-sem-ruido/receita.js — a chapa de prova 'rede-sem-ruido' de `../chapas.mjs`, onde estão a forma e o defeito declarado.

## tools/fixtures/correcao-de-superficie/rede-tres-no-no/

- `receita.js` — correcao-de-superficie/rede-tres-no-no/receita.js — a chapa de prova 'rede-tres-no-no' de `../chapas.mjs`, onde estão a forma e a continuidade declarada.

## tools/fixtures/corrente-e-esteira/

- `exportacao.test.mjs` — exportacao.test.mjs — o gate 4 do plano de corrente e esteira: a transmissão por corrente de prova e a esteira de prova saem abaixo de dez segundos e em STEP…
- `transmissao.mjs` — transmissao.mjs — a transmissão por corrente de prova: as duas rodas dentadas e a corrente da `transmissaoPorCorrente`, postas pelo `instanciaDeFamilia`, com…
- `transmissao.test.mjs` — transmissao.test.mjs — a fatia 2 do plano de corrente e esteira: a corrente 08B entre rodas de 18 e 36 dentes fecha com um número par de elos, cada trecho re…

## tools/fixtures/corte-das-aberturas/

- `prova-da-guarda.ts` — prova-da-guarda.ts — o que os testes da guarda da chapa do `aberturaPorContorno` repartem (plano `docs/modelar/planos/2026-11-26-operacoes-repartidas-entre-n…

## tools/fixtures/corte-por-plano/

- `receitas.mjs` — receitas.mjs — duas receitas gerais com o passo `cortarPorPlano`, para a prova que substitui a das peças do jogo: um cilindro de 12 lados cortado por um plan…
- `solidos.mjs` — solidos.mjs — malhas triangulares fechadas e gerais para a prova do corte por plano: um cubo de 1 m e uma cunha (prisma de seção triangular retângula) cuja f…

## tools/fixtures/costuras-e-furos/

- `medir.mjs` — medir.mjs — executa uma peça de prova de `tools/fixtures/costuras-e-furos/` e devolve os números das três réguas de malha mais a contagem de arestas soltas, …
- `tubos-em-t.js` — tubos-em-t.js — o gerador das peças de prova de união de dois tubos do plano "costuras e furos limpos" (`docs/modelar/planos/2026-11-09-costuras-e-furos-limp…

## tools/fixtures/costuras-e-furos/agulha-na-faceta-do-tubo/

- `agulha-na-faceta-do-tubo.test.mjs` — Peça de prova das faces sem área que a exportação do braço pulou (fatia 3 do plano "costuras e furos limpos"): mede 0 agulhas e 0 faces abaixo do piso da aud…
- `receita.js` — agulha-na-faceta-do-tubo/receita.js — peça de prova do defeito "faces sem área que a exportação pulou" (plano "costuras e furos limpos"): três cilindros de 1…

## tools/fixtures/costuras-e-furos/dentes-no-fim-do-arredondamento/

- `dentes-no-fim-do-arredondamento.test.mjs` — A fatia 1 do plano "costuras e furos limpos" fixou o defeito (24 pontas em 18 trechos); a causa era o registro da costura do `unir`, que perdia 9 trechos de …
- `receita.js` — dentes-no-fim-do-arredondamento/receita.js — peça de prova do defeito "dentes de serra onde o arredondamento da costura afina até sumir junto a uma face plan…

## tools/fixtures/costuras-e-furos/dois-bracos-numa-carcaca-curva/

- `dois-bracos-numa-carcaca-curva.test.mjs` — Fatia 1 do plano "costuras e furos limpos". O caso do retrovisor do furgão não reproduziu a recusa do arredondarCostura nesta forma reduzida (carcaça em conc…
- `receita.js` — dois-bracos-numa-carcaca-curva/receita.js — peça de prova do defeito "o `arredondarCostura` recusa a costura de dois braços chatos numa carcaça curva" (plano…

## tools/fixtures/costuras-e-furos/face-degenerada-em-dois-lathe/

- `face-degenerada-em-dois-lathe.test.mjs` — A fatia 1 do plano "costuras e furos limpos" fixou 1 face de três cantos colineares nesta peça (o deitado de 195 mm), e a fatia 3 ia buscar a origem dela. A …
- `receita.js` — face-degenerada-em-dois-lathe/receita.js — peça de prova do defeito "o `unir` com `arredondarCostura` de dois `lathe` deixa face de três cantos colineares" (…

## tools/fixtures/costuras-e-furos/frente-rente-a-tampa/

- `frente-rente-a-tampa.test.mjs` — A fatia 3 do plano "costuras e furos limpos" inverteu o defeito: o canto do aro de um tubo e o polo da tampa do outro coincidem, a face mantida passa ao cant…
- `receita.js` — frente-rente-a-tampa/receita.js — peça de prova do defeito "o `unir` deixa uma fresta quando a frente de um tubo fica rente à tampa de outro" (plano "costura…
- `troca-de-canto.test.mjs` — A troca de cantos coincidentes da booleana (fatia 3 do plano "costuras e furos limpos"): a face que o passo mantém inteira passa ao canto representante só on…

## tools/fixtures/costuras-e-furos/furo-em-face-plana/

- `furo-em-face-plana.test.mjs` — A fatia 4 do plano "costuras e furos limpos" inverteu o defeito: o `furo` refaz a face plana em anéis, e o tampo sai sem triângulo fino.
- `receita.js` — furo-em-face-plana/receita.js — peça de prova do defeito "o `furo` refaz a face plana em leques de triângulos longos" (plano "costuras e furos limpos"): um d…

## tools/fixtures/costuras-e-furos/furo-na-tampa-do-lathe/

- `furo-na-tampa-do-lathe.test.mjs` — A fatia 4 do plano "costuras e furos limpos" inverteu o defeito: o `furo` aceita a tampa em leque do `lathe` como região plana de entrada.
- `receita.js` — furo-na-tampa-do-lathe/receita.js — peça de prova do defeito "o `furo` recusa a tampa de um `lathe`, que sai em leque" (plano "costuras e furos limpos"): um …

## tools/fixtures/costuras-e-furos/muitos-lados-no-unir/

- `muitos-lados-no-unir.test.mjs` — A fatia 1 do plano "costuras e furos limpos" fixou a recusa ("não cabe no vértice 2048 da costura") e 1 órfão com 224 lados. A causa era o registro da costur…
- `receita.js` — muitos-lados-no-unir/receita.js — peça de prova do defeito "dois `lathe` de muitos lados no `unir` com `arredondarCostura` deixam vértice órfão" (plano "cost…

## tools/fixtures/costuras-e-furos/subtrair-que-nao-corta/

- `receita.js` — subtrair-que-nao-corta/receita.js — peça de prova do defeito "um `subtrair` que não corta nada passa calado" (plano "costuras e furos limpos"): um bloco de 1…
- `subtrair-que-nao-corta.test.mjs` — A fatia 3 do plano "costuras e furos limpos" inverteu o defeito: o subtrair (e o intersectar) que não muda o sólido avisa (`semEfeito`), e o que muda não avisa.

## tools/fixtures/de-perto/

- `receita.js` — Peça de ensaio da vista de perto: o plano pede duas vistas de perto da parte, uma com a distância do plano e outra com a padrão.

## tools/fixtures/de-perto/referencias/

- `alvo.md` — Alvo de ensaio

## tools/fixtures/descrever-sem-calar/

- `plano.js` — plano.js — o PLANO mínimo das peças de prova de `descrever-sem-calar.test.mjs`: uma chapa de uma parte só.

## tools/fixtures/descrever-sem-calar/casca-aberta/

- `receita.js` — receita.js — peça de prova do aviso de casca aberta do `descrever` e do `malha:conferir`: um loft de duas seções sem polo, que sai como tubo aberto (parte `t…

## tools/fixtures/descrever-sem-calar/chapa-inteira/

- `receita.js` — receita.js — peça de prova do aviso do `descrever` para a abertura que cai na booleana da chapa inteira: uma chapa de 5.616 faces com um vão que toma mais da…

## tools/fixtures/descrever-sem-calar/chapa-inteira/referencias/

- `alvo.md` — Alvo

## tools/fixtures/descrever-sem-calar/orfao/

- `receita.js` — receita.js — peça de prova do `descrever` e da `guarda:acervo` que dizem o órfão: a abertura tem um contorno que sai da chapa, o núcleo recusa o passo e a pa…

## tools/fixtures/descrever-sem-calar/orfao/referencias/

- `alvo.md` — Alvo

## tools/fixtures/dossie/documentos/modelar/banco-de-provas/estudo-de-prova/

- `ATRITOS.md` — Estudo de prova: atritos
- `README.md` — Estudo de prova

## tools/fixtures/dossie/documentos/modelar/decisoes/

- `PLANOS-ENCERRADOS.md` — Planos encerrados

## tools/fixtures/dossie/documentos/modelar/planos/

- `2026-11-20-plano-da-prova.md` — Plano da prova
- `2026-11-22-plano-de-ferramenta.md` — Plano de ferramenta

## tools/fixtures/dossie/procedural/pecas/objeto-com-partes/

- `DOSSIE.md` — Dossiê: objeto-com-partes

## tools/fixtures/dossie/procedural/pecas/objeto-com-partes/partes/base/

- `receita.js` — receita de fixture do dossiê: uma parte de um objeto de várias partes.

## tools/fixtures/dossie/procedural/pecas/objeto-com-partes/partes/tampa/

- `receita.js` — receita de fixture do dossiê: uma parte de um objeto de várias partes.

## tools/fixtures/dossie/procedural/pecas/objeto-de-prova/

- `ALINHAMENTO.md` — Objeto de prova: alinhamento
- `DOSSIE.md` — Dossiê: objeto-de-prova
- `receita.js` — receita de fixture do dossiê: duas partes, uma com sólido modificado e unido.

## tools/fixtures/elementos-de-maquina/

- `mesa-linear.mjs` — mesa-linear.mjs — a mesa linear de prova do plano de elementos de máquina, em milímetro na montagem e metro na receita.
- `mesa-linear.test.mjs` — mesa-linear.test.mjs — o gate de saída do plano de elementos de máquina: a mesa linear de prova sai com as quatro famílias (perfil, guia, rolamento no mancal…

## tools/fixtures/elo-entre-juntas/

- `elo-com-desvio-curso.test.mjs` — elo-com-desvio-curso.test.mjs — o curso das duas juntas, de −180° a 180°, de cada peça de prova do elo com desvio (a canela a 25°, a canela no teto de 90° e …
- `elo-com-desvio.mjs` — elo-com-desvio.mjs — as peças de prova do elo com desvio: o elo da canela do esqueleto humanoide aprovado (431 mm entre os planos das flanges, `comprimentoDa…
- `elo-com-desvio.test.mjs` — elo-com-desvio.test.mjs — as peças de prova do elo com desvio: a canela com o joelho a 25 graus, a canela no teto de 90 graus e o elo curto no desvio máximo …
- `elo-de-chapa-vistas.mjs` — elo-de-chapa-vistas.mjs — as vistas da coxa em chapa (a de `elo-de-chapa.mjs`), montada entre os dois atuadores e a chapa sozinha, em tools/bancadas/out/pern…
- `elo-de-chapa.mjs` — elo-de-chapa.mjs — a peça de prova do elo de chapa reta: a coxa do esqueleto humanoide aprovado (431 mm entre os eixos do quadril e do joelho, `comprimentoDa…
- `elo-de-chapa.test.mjs` — elo-de-chapa.test.mjs — a coxa em chapa (431 mm, a do esqueleto humanoide aprovado, 6 mm de espessura) entre o atuador do quadril e o do joelho (os dois de 1…
- `elo-de-curva-dupla.mjs` — elo-de-curva-dupla.mjs — as peças de prova do elo de curva dupla: a coxa do esqueleto humanoide aprovado (431 mm entre os planos das flanges, `comprimentoDaC…
- `elo-de-curva-dupla.test.mjs` — elo-de-curva-dupla.test.mjs — a coxa de curva dupla (431 mm, a do esqueleto humanoide aprovado) entre dois atuadores de junta de 100 mm de eixos paralelos, e…
- `elo-entre-atuadores.mjs` — elo-entre-atuadores.mjs — a montagem de prova do elo reto: um atuador de junta (a flange de saída), o elo de membro (o antebraço do esqueleto aprovado, de 23…
- `elo-entre-atuadores.test.mjs` — elo-entre-atuadores.test.mjs — a peça de prova do elo reto: o elo de antebraço (230 mm) entre dois atuadores de junta de 100 mm assenta na porta de saída do …
- `perna-de-prova-exportacao.test.mjs` — perna-de-prova-exportacao.test.mjs — o gate 4 do plano elo entre juntas: a perna de prova, no referencial do esqueleto, exportada em STEP e em OBJ com as oit…
- `perna-de-prova.mjs` — perna-de-prova.mjs — a perna de prova do plano elo entre juntas: o quadril, o joelho e o tornozelo (três atuadores de junta de 100 mm) e os dois elos em U, a…
- `perna-de-prova.test.mjs` — perna-de-prova.test.mjs — o gate 3 e a montagem do gate 4 do plano elo entre juntas: a perna de prova (quadril, joelho, tornozelo, a coxa e a canela em U, de…
- `perna-estreita-contra-esqueleto-vistas.mjs` — perna-estreita-contra-esqueleto-vistas.mjs — a perna estreita e as bolas e bastões do esqueleto humanoide, na pose zero e na pose "sentado", lado a lado, vis…
- `perna-estreita-exportacao.test.mjs` — perna-estreita-exportacao.test.mjs — o gate de saída 2 do plano perna estreita: a perna estreita, no referencial do esqueleto, exportada em STEP e em OBJ com…
- `perna-estreita-pose.test.mjs` — perna-estreita-pose.test.mjs — a conta de pose única (src/autoria/pose-de-montagem.js) contra a do esqueleto de bolas: a posição do eixo de cada junta da per…
- `perna-estreita-vistas.mjs` — perna-estreita-vistas.mjs — as vistas da perna estreita (a de `perna-estreita.mjs`) no referencial do esqueleto (y para cima, o membro em −y, o corpo para −x…
- `perna-estreita.mjs` — perna-estreita.mjs — a perna estreita do plano perna estreita: a mesma perna de `perna-de-prova.mjs` (o quadril, o joelho e o tornozelo, três atuadores de ju…
- `perna-estreita.test.mjs` — perna-estreita.test.mjs — o gate de saída 1 e 2 do plano perna estreita: a perna com a coxa e a canela em chapa (431 mm cada, do esqueleto humanoide aprovado…
- `perna-gerada.test.mjs` — perna-gerada.test.mjs — a fatia 2 do método dos encaixes: as duas pernas do esqueleto humanoide saem da seção `esqueleto.encaixes` de proporcoes.json, e a pe…
- `pernas-geradas-vistas.mjs` — pernas-geradas-vistas.mjs — a bacia e as duas pernas geradas dos encaixes do esqueleto (`montagem-gerada.json`), com o resto do esqueleto de bolas e bastões …

## tools/fixtures/esqueleto/

- `encaixes-em-arvore.test.mjs` — encaixes-em-arvore.test.mjs — as juntas que levam outras cadeias (a revisão da fatia 2 dos encaixes): o tronco com atuador leva a cadeia do braço, e girá-lo …
- `receita.js` — receita.js — a peça de bolas e bastões da fixture do esqueleto, na pose zero. Lê o esqueleto resolvido que `npm run esqueleto -- --proporcoes=tools/fixtures/…

## tools/fixtures/exportar-receita/

- `cada-classe.js` — cada-classe.js — receita geral de prova do exportador de receita (tools/modelar/exportar-receita.test.mjs): uma operação de cada classe da tabela. A estrutur…
- `com-operacao-desconhecida.js` — com-operacao-desconhecida.js — a receita de cada classe com um passo de `cubo`, operação do núcleo que a tabela do exportador ainda não classifica: o exporta…

## tools/fixtures/faces-finas/

- `receita-de-prova.js` — receita-de-prova.js — a receita de prova da contagem de faces finas da medição da rodada.

## tools/fixtures/faces-finas/fina/

- `receita.js` — receita.js — fixture da contagem de faces finas: chapa com uma face fina, sem declarar lataria.

## tools/fixtures/faces-finas/fina-de-lataria/

- `receita.js` — receita.js — fixture da contagem de faces finas: chapa de lataria com uma face fina, sem rodada registrada.

## tools/fixtures/faces-finas/sem-fina/

- `receita.js` — receita.js — fixture da contagem de faces finas: chapa sem nenhuma face fina.

## tools/fixtures/familia-chamavel/

- `composicoes.js` — Fixture de teste: as duas composições da família `tubo-de-prova`, uma barra maciça e um tubo de parede. Quem a usa é `procedural/familias/familias.test.js` e…
- `derivar.js` — Fixture de teste: o `derivar` da família `tubo-de-prova`. Puro: recebe os parâmetros em milímetro, já completados com os padrões, e devolve a composição e os…
- `familia.js` — Fixture de teste: a família `tubo-de-prova` carregada (contrato, composições e `derivar`) e a receita que a chama. A receita é um objeto com `get CHAMADAS_CO…

## tools/fixtures/familia-com-casca/

- `familia.js` — Fixture de teste: a família `caixa-oca-de-prova`, uma caixa feita pela casca nativa. Com `comEntalhe: false` (a família que a aprovação mecânica aprova) só h…

## tools/fixtures/familia-com-chapa-e-barras/

- `familia.js` — Fixture de teste: a família `suporte-de-prova`. O parâmetro `estrutura` escolhe a composição: 0 é uma chapa dobrada em L (a extensão `chapaDobrada`), 1 é um …

## tools/fixtures/familia-com-esboco/

- `composicoes.js` — Fixture de teste: a composição da família `roda-com-esboco`, uma roda de eixo em x com pneu, disco e dois cubos, cada um uma revolução, e duas portas (o asse…
- `derivar.js` — Fixture de teste: o `derivar` da família `roda-com-esboco`. Puro: recebe os parâmetros em milímetro, já completados com os padrões, e devolve a composição e …
- `familia.js` — Fixture de teste: a família `roda-com-esboco` carregada (contrato, composição e `derivar`). `criarRodaDeProva` a monta com o contrato escrito em `familia.jso…

## tools/fixtures/familia-com-porta/

- `familia.js` — Fixture de teste: a família `bucha-de-prova`, um anel de revolução que publica a porta `assento` (anel que ocupa) na parede externa. `criarBucha({ erroDoRaio…
- `familias.mjs` — Fixture de teste: a lista de famílias que `npm run familia -- aprovar bucha-de-prova --familias=<este módulo>` lê.

## tools/fixtures/familias-do-jogo/

- `almofada-de-chao.receita.js` — almofada-de-chao.receita.js — a jp-almofada do jogo, pela família `estofado`.
- `balcao-cafe.receita.js` — balcao-cafe.receita.js — o jp-balcao-cafe do jogo, pela família `balcao`.
- `balcao-claro.receita.js` — balcao-claro.receita.js — o jp-balcao-claro do jogo, pela família `balcao`.
- `balcao-do-jogo.js` — balcao-do-jogo.js — os balcões do jogo feitos pela família `balcao`: cada receita ao lado chama `receitaDoBalcao` com o perfil e as cores, com o nome dos mat…
- `balcao-liso-estreito.receita.js` — balcao-liso-estreito.receita.js — um módulo de meio metro que o jogo não tem, pela família `balcao`.
- `balcao-maid.receita.js` — balcao-maid.receita.js — o jp-balcao-maid do jogo, pela família `balcao`.
- `balcao-maquina.receita.js` — balcao-maquina.receita.js — o jp-balcao-maquina do jogo, de mesmo móvel que o jp-balcao-cafe, pela família `balcao`.
- `balcao-modulo.receita.js` — balcao-modulo.receita.js — o jp-balcao-modulo do jogo, pela família `balcao`.
- `balcao-recepcao.receita.js` — balcao-recepcao.receita.js — o jp-balcao-recepcao do jogo, pela família `balcao`.
- `balcao-vidro.receita.js` — balcao-vidro.receita.js — o jp-balcao-vidro do jogo, pela família `balcao`.
- `balcao-vitrine-alta.receita.js` — balcao-vitrine-alta.receita.js — uma vitrine de duas prateleiras que o jogo não tem, pela família `balcao`.
- `banco-de-espera-moderno.receita.js` — banco-de-espera-moderno.receita.js — o jp-espera-moderna do jogo, pela família `estofado`.
- `banco-de-espera.receita.js` — banco-de-espera.receita.js — o jp-banco-espera do jogo, pela família `estofado`.
- `banco-de-seis-lugares.receita.js` — banco-de-seis-lugares.receita.js — variante que o jogo não tem, pela família `estofado`.
- `cama-casal-moderna.receita.js` — cama-casal-moderna.receita.js — o jp-cama-casal-moderna do jogo, pela família `cama`.
- `cama-casal.receita.js` — cama-casal.receita.js — o jp-cama-casal do jogo, pela família `cama`.
- `cama-de-cela.receita.js` — cama-de-cela.receita.js — a jp-cama-de-cela do jogo, pela família `cama`.
- `cama-do-jogo.js` — cama-do-jogo.js — as camas do jogo feitas pela família `cama`: cada receita ao lado chama `receitaDaCama` com o perfil e as cores, com o nome dos materiais d…
- `cama-king-estofada.receita.js` — cama-king-estofada.receita.js — cama larga de cabeceira estofada, que o jogo não tem, pela família `cama`.
- `cama-moderna.receita.js` — cama-moderna.receita.js — o jp-cama-moderna do jogo, pela família `cama`.
- `cama-sem-cabeceira.receita.js` — cama-sem-cabeceira.receita.js — cama sem cabeceira, que o jogo não tem, pela família `cama`.
- `cama-solteiro.receita.js` — cama-solteiro.receita.js — o jp-cama-solteiro do jogo, pela família `cama`.
- `escrivaninha-de-dois-paineis.receita.js` — escrivaninha-de-dois-paineis.receita.js — escrivaninha de dois painéis, que o jogo não tem, pela família `mesa`.
- `escrivaninha-de-quatro-gavetas.receita.js` — escrivaninha-de-quatro-gavetas.receita.js — escrivaninha de quatro gavetas, que o jogo não tem, pela família `mesa`.
- `escrivaninha-moderna.receita.js` — escrivaninha-moderna.receita.js — a jp-escrivaninha-moderna do jogo, sem o computador e os papéis, pela família `mesa`.
- `escrivaninha.receita.js` — escrivaninha.receita.js — a jp-escrivaninha do jogo, pela família `mesa`.
- `estofado-do-jogo.js` — estofado-do-jogo.js — as peças de estofado do jogo feitas pela família `estofado`: cada receita ao lado chama `receitaDoEstofado` com o perfil e as cores, co…
- `marco-largo.receita.js` — marco-largo.receita.js — o jp-marco-largo do jogo, pela família `porta-e-vao`.
- `mesa-alta.receita.js` — mesa-alta.receita.js — a jp-mesa-alta do jogo, sem a fruteira, pela família `mesa`.
- `mesa-baixa.receita.js` — mesa-baixa.receita.js — a jp-mesa-baixa do jogo, pela família `mesa`.
- `mesa-com-prateleira.receita.js` — mesa-com-prateleira.receita.js — mesa de saia e prateleira, que o jogo não tem, pela família `mesa`.
- `mesa-de-centro-redonda.receita.js` — mesa-de-centro-redonda.receita.js — a jp-mesa-centro-moderna do jogo, sem os livros e a vela, pela família `mesa`.
- `mesa-de-jantar-moderna.receita.js` — mesa-de-jantar-moderna.receita.js — a jp-mesa-jantar-moderna do jogo, sem o caminho e a fruteira, pela família `mesa`.
- `mesa-de-jantar.receita.js` — mesa-de-jantar.receita.js — a jp-mesa-jantar do jogo, pela família `mesa`.
- `mesa-de-reuniao.receita.js` — mesa-de-reuniao.receita.js — a jp-mesa-reuniao do jogo, sem a tomada e os blocos, pela família `mesa`.
- `mesa-de-trabalho.receita.js` — mesa-de-trabalho.receita.js — a jp-mesa-trabalho do jogo, sem a massa, o rolo, a bacia e as latas, pela família `mesa`.
- `mesa-do-jogo.js` — mesa-do-jogo.js — as mesas e escrivaninhas do jogo feitas pela família `mesa`: cada receita ao lado chama `receitaDaMesa` com o perfil, as cores, com o nome …
- `mesa-quadrada-escura.receita.js` — mesa-quadrada-escura.receita.js — a mesa-quadrada-escura do jogo, pela família `mesa`.
- `mesa-quadrada.receita.js` — mesa-quadrada.receita.js — a jp-mesa-quadrada do jogo, sem o que vai em cima, pela família `mesa`.
- `mesa-redonda-de-jantar.receita.js` — mesa-redonda-de-jantar.receita.js — mesa redonda de jantar, que o jogo não tem, pela família `mesa`.
- `poltrona.receita.js` — poltrona.receita.js — a jp-poltrona-moderna do jogo, pela família `estofado`.
- `porta-de-abrir-folha.receita.js` — porta-de-abrir-folha.receita.js — variante: folha de abrir, com a origem na dobradiça, pela família `porta-e-vao`.
- `porta-e-vao-do-jogo.js` — porta-e-vao-do-jogo.js — as folhas e os marcos do jogo feitos pela família `porta-e-vao`: cada receita ao lado chama `receitaDaPorta` com o perfil e os mater…
- `porta-interna-folha.receita.js` — porta-interna-folha.receita.js — a jp-porta-interna-folha do jogo, pela família `porta-e-vao`.
- `porta-interna-marco.receita.js` — porta-interna-marco.receita.js — o jp-porta-interna-marco do jogo, pela família `porta-e-vao`.
- `porta-maca-folha.receita.js` — porta-maca-folha.receita.js — a jp-porta-maca-folha do jogo, pela família `porta-e-vao`.
- `porta-maca-marco.receita.js` — porta-maca-marco.receita.js — o jp-porta-maca-marco do jogo, pela família `porta-e-vao`.
- `porta-moderna-folha.receita.js` — porta-moderna-folha.receita.js — a jp-porta-moderna-folha do jogo, pela família `porta-e-vao`.
- `porta-parede-grossa-marco.receita.js` — porta-parede-grossa-marco.receita.js — variante: marco interno para parede de 200 mm, pela família `porta-e-vao`.
- `porta-ripada-larga-folha.receita.js` — porta-ripada-larga-folha.receita.js — variante: folha de correr larga de vidro com grade, pela família `porta-e-vao`.
- `porta-rua-folha.receita.js` — porta-rua-folha.receita.js — a jp-porta-rua-folha do jogo, pela família `porta-e-vao`.
- `porta-rua-marco.receita.js` — porta-rua-marco.receita.js — o jp-porta-rua-marco do jogo, pela família `porta-e-vao`.
- `porta-sacada-folha.receita.js` — porta-sacada-folha.receita.js — a jp-porta-sacada-folha do jogo, pela família `porta-e-vao`.
- `porta-sacada-marco.receita.js` — porta-sacada-marco.receita.js — o jp-porta-sacada-marco do jogo, pela família `porta-e-vao`.
- `porta-vidro-folha.receita.js` — porta-vidro-folha.receita.js — a jp-porta-vidro-folha do jogo, pela família `porta-e-vao`.
- `porta-vidro-marco.receita.js` — porta-vidro-marco.receita.js — o jp-porta-vidro-marco do jogo, pela família `porta-e-vao`.
- `recepcao-moderna.receita.js` — recepcao-moderna.receita.js — a jp-recepcao-moderna do jogo, pela família `balcao`.
- `recepcao-ripada-com-degrau.receita.js` — recepcao-ripada-com-degrau.receita.js — uma recepção comprida com degrau que o jogo não tem, pela família `balcao`.
- `sofa-de-couro.receita.js` — sofa-de-couro.receita.js — o jp-sofa-couro do jogo, pela família `estofado`.
- `sofa-de-tres-lugares.receita.js` — sofa-de-tres-lugares.receita.js — variante que o jogo não tem, pela família `estofado`.
- `sofa-pequeno.receita.js` — sofa-pequeno.receita.js — o jp-sofa-dois do jogo, pela família `estofado`.
- `sofa-reto.receita.js` — sofa-reto.receita.js — o jp-sofa-reto do jogo, pela família `estofado`.
- `sofa.receita.js` — sofa.receita.js — o jp-sofa do jogo, pela família `estofado`.

## tools/fixtures/forma-do-esboco/

- `suporte.js` — suporte.js — a receita de prova da conferência da forma contra o esboço.

## tools/fixtures/forma-do-esboco/deslocada/

- `receita.js` — O bloco furado deslocado 20 mm em x: ainda dentro da tolerância do envelope (50 mm), e fora da forma do esboço pela razão de volume.

## tools/fixtures/forma-do-esboco/deslocada-declarada/

- `receita.js` — O bloco furado deslocado 20 mm em x de propósito: a receita declara o deslocamento e o motivo, a razão é medida contra a forma transladada e o envelope do vo…

## tools/fixtures/forma-do-esboco/menor/

- `receita.js` — O bloco furado com 90% das medidas do esboço: dentro do envelope, e com a razão de volume abaixo do mínimo.

## tools/fixtures/forma-do-esboco/minimo-proprio/

- `receita.js` — O bloco sem o furo com mínimo próprio de 0,80: a razão dele (cerca de 0,88) passa mesmo com o mínimo geral de 0,99, que a viga cumpre.

## tools/fixtures/forma-do-esboco/ok/

- `receita.js` — O bloco furado e a viga inclinada do esboço, com a razão de volume acima do mínimo nas duas partes.

## tools/fixtures/forma-do-esboco/sem-recorte/

- `receita.js` — O bloco sem o furo: a caixa do envelope aprova, e a razão de volume cai pelo que o recorte tira da forma do esboço.

## tools/fixtures/forma-do-esboco/viga-reta/

- `receita.js` — A viga sem a inclinação de 30 graus do esboço.

## tools/fixtures/forma-exata/

- `chapa-por-lacos.js` — chapa-por-lacos.js — a peça de comparação do caso A do estudo do método (plano "forma exata antes da malha", fatia 3): uma chapa de contorno curvo de 290 por…

## tools/fixtures/helice/

- `helice.test.mjs` — helice.test.mjs — o caminho helicoidal: raio, passo, voltas, sentido e pontas medidos nos pontos, e o friso que ele dá sai sólido fechado, com o perfil giran…
- `receita.js` — helice — a peça de teste neutra do caminho helicoidal: o fio redondo de uma mola de espiras encostadas nas pontas e o filete triangular de uma rosca sobre um…

## tools/fixtures/indice-das-verificacoes/

- `completa.mjs` — completa.mjs — fixture do índice das verificações: verificação nova com os seis campos do cabeçalho. --- defeito: soma errada
- `sem-prova.mjs` — sem-prova.mjs — fixture do índice das verificações: verificação nova à qual falta o campo `prova`. --- defeito: soma errada

## tools/fixtures/jogo/caixa-de-prova/

- `receita.js` — caixa-de-prova — a peça de prova da exportação glTF com as regras do jogo (plano 2026-12-10-pecas-do-jogo, fatia 1).

## tools/fixtures/lataria-com-vinco/

- `receita.js` — lataria-com-vinco — a peça de ensaio da faixa dos vincos na curvatura da lataria: uma chapa de superfície livre por subdivisão, dobrada num vinco vivo declar…

## tools/fixtures/lataria-com-vinco/referencias/

- `alvo.md` — Alvo da lataria com vinco

## tools/fixtures/lataria-de-prova/

- `receita.js` — lataria-de-prova — a peça de ensaio da obrigação das vistas de superfície: uma chapa de superfície livre por subdivisão, com uma nervura como peça de borda à…

## tools/fixtures/lataria-de-prova/referencias/

- `alvo.md` — Alvo da lataria de prova

## tools/fixtures/leitura-por-partes/

- `caixa.prancha.mjs` — caixa.prancha.mjs — prancha neutra para a leitura por partes: um bloco de 1000 x 400 mm visto de lado, com uma janela e um recorte embaixo, e uma roda fora d…

## tools/fixtures/material-transparente/

- `receita.js` — material-transparente — a peça de prova do material transparente (plano 2026-12-14-material-com-transparencia).

## tools/fixtures/nivel-zero/

- `medir-blocagem.js` — Suporte de prova do tradutor do nível zero. A medida da blocagem mora em `src/autoria/medir-blocagem-nivel-zero.js`, porque o próprio tradutor a usa para o r…

## tools/fixtures/nucleo-sem-registro/tools/modelar/

- `casos.mjs` — casos.mjs — fixture do gate argumentos-essenciais (tools/gates/argumentos-essenciais.mjs): só a chamada real da linha 23 é acusada. Comentário de bloco em li…

## tools/fixtures/prancha-de-revisao/

- `caixas.mjs` — caixas.mjs — GLBs mínimos de caixas para a prancha de revisão: uma caixa opaca e uma com material translúcido (alphaMode BLEND), escritos em bytes sem export…

## tools/fixtures/proporcoes/estante/pecas/montante/

- `receita.js` — montante da estante de prova: fixture neutra da conferência de proporções.

## tools/fixtures/proporcoes/estante/pecas/prateleira/

- `receita.js` — prateleira da estante de prova: fixture neutra da conferência de proporções.

## tools/fixtures/rebaixo-por-contorno/

- `corpo-de-prova.js` — corpo-de-prova.js — corpo de prova neutro (sem domínio) para o plano de rebaixo por contorno.

## tools/fixtures/referencia-do-plano/ausente/

- `receita.js` — Peça de ensaio: o plano cita referencias/alvo.md e a pasta não tem o arquivo.

## tools/fixtures/referencia-do-plano/presente/

- `receita.js` — Peça de ensaio: o plano cita referencias/alvo.md e a pasta tem o arquivo.

## tools/fixtures/referencia-do-plano/presente/referencias/

- `alvo.md` — Alvo de ensaio

## tools/fixtures/refina-forma-global/

- `suporte.js` — suporte.js — a receita de prova do refinamento da forma global.

## tools/fixtures/refina-forma-global/contorno-ok/

- `receita.js` — O suporte inteiro com o contorno frontal ao lado (referencias/frontal.contornos.json): a sapata e a coluna casam com as regiões de mesmo nome.

## tools/fixtures/refina-forma-global/contorno-parte-fora/

- `receita.js` — A sapata deslocada 30 mm em +x, com a tolerância de envelope no teto (50 mm) para o refinamento deixá-la passar: quem reprova é o contorno por parte, e nomei…

## tools/fixtures/refina-forma-global/g01-ok/

- `receita.js` — O suporte inteiro, com REFINA.alvo: a malha confere com o alvo N2 nas três silhuetas.

## tools/fixtures/refina-forma-global/g01-parte-fora/

- `receita.js` — A sapata deslocada 30 mm em +x, com a tolerância de envelope no teto (50 mm) para o refinamento deixá-la passar: quem reprova é o G01 da malha.

## tools/fixtures/refina-forma-global/ok/

- `receita.js` — A receita inteira do suporte: a sapata e a coluna dentro dos volumes do andaime e o assento onde ele o declarou.

## tools/fixtures/refina-forma-global/parte-fora/

- `receita.js` — A sapata deslocada 30 mm em +x: sai do envelope do volume `sapata` por 30 mm.

## tools/fixtures/refina-forma-global/parte-sem-volume/

- `receita.js` — A coluna entregue sem dizer que volume do andaime ela refina.

## tools/fixtures/refina-forma-global/porta-movida/

- `receita.js` — A porta `assento` publicada 5 mm acima do topo da coluna: a geometria é a do andaime e a porta não.

## tools/fixtures/refina-forma-global/razao-fora/

- `receita.js` — O suporte declarando que a altura é de 0,30 a 0,40 da largura, quando é igual a ela.

## tools/fixtures/refina-forma-global/razao-ok/

- `receita.js` — O suporte com duas razões na faixa: a coluna é de 0,90 da largura da sapata e a altura total é igual à largura total.

## tools/fixtures/refina-forma-global/sapata-deslocada/

- `receita.js` — O suporte com a sapata 1 mm para +x: outra malha, ainda dentro do envelope de 2 mm do volume da sapata.

## tools/fixtures/reflexo-calibracao/

- `chapas.mjs` — chapas.mjs — as chapas de calibração do reflexo: chapas de defeito conhecido, geradas por conta, para provar a continuidade nas emendas, o índice de suavidad…

## tools/fixtures/reflexo-calibracao/degrau/

- `receita.js` — reflexo-calibracao/degrau/receita.js — a chapa de calibração 'degrau' de `../chapas.mjs`, onde estão a forma e o defeito declarado.

## tools/fixtures/reflexo-calibracao/lisa/

- `receita.js` — reflexo-calibracao/lisa/receita.js — a chapa de calibração 'lisa' de `../chapas.mjs`, onde estão a forma e o defeito declarado.

## tools/fixtures/reflexo-calibracao/ondulada-025/

- `receita.js` — reflexo-calibracao/ondulada-025/receita.js — a chapa de calibração 'ondulada-025' de `../chapas.mjs`, onde estão a forma e o defeito declarado.

## tools/fixtures/reflexo-calibracao/ondulada-050/

- `receita.js` — reflexo-calibracao/ondulada-050/receita.js — a chapa de calibração 'ondulada-050' de `../chapas.mjs`, onde estão a forma e o defeito declarado.

## tools/fixtures/reflexo-calibracao/ondulada-100/

- `receita.js` — reflexo-calibracao/ondulada-100/receita.js — a chapa de calibração 'ondulada-100' de `../chapas.mjs`, onde estão a forma e o defeito declarado.

## tools/fixtures/reflexo-calibracao/quebra-de-curvatura/

- `receita.js` — reflexo-calibracao/quebra-de-curvatura/receita.js — a chapa de calibração 'quebra-de-curvatura' de `../chapas.mjs`, onde estão a forma e o defeito declarado.

## tools/fixtures/reflexo-calibracao/vinco/

- `receita.js` — reflexo-calibracao/vinco/receita.js — a chapa de calibração 'vinco' de `../chapas.mjs`, onde estão a forma e o defeito declarado.

## tools/fixtures/saliencia-declarada/

- `receita.js` — saliencia-declarada — chapa neutra com uma saliência (ou um rebaixo) de dupla curvatura desenhada de propósito, para provar a declaração `PLANO.saliencias` d…

## tools/fixtures/solido-por-lacos/

- `aresta-arredondada.js` — aresta-arredondada.js — a peça de comparação do terceiro limite da peça de teste: uma caixa da mesma seção da parte deitada (190 mm de largura, de y = 20 a 2…
- `coluna-forma.js` — coluna-forma — os laços da peça de teste "coluna sobre disco" do plano dos limites do sólido por laços: um disco de eixo z e um cilindro de eixo y que sobe d…
- `coluna-medir.mjs` — coluna-medir — as medidas da peça de teste "coluna sobre disco" sobre a malha que o núcleo entrega, cada uma contra o número declarado em `coluna-forma.js`: …
- `coluna.js` — coluna-sobre-disco — a peça de teste do plano dos limites do sólido por laços: um disco de eixo z (raio 78 mm, espessura 156 mm) e um cilindro de 156 mm de d…
- `coluna.test.ts` — coluna.test.ts — a peça de teste "coluna sobre disco" do plano dos limites do sólido por laços (`coluna.js`): um disco e um cilindro que sobe dele, tangente …
- `desenhar-canto.mjs` — desenhar-canto.mjs — desenha o terceiro limite da peça de teste do sólido por laços: o canto de cima em +x da seção da parte deitada, no corte z = 0, em quat…
- `desenhar-vistas.mjs` — desenhar-vistas.mjs — desenha as quatro vistas da peça de teste "coluna sobre disco" (isométrica, frontal, direita e superior) em PNG, sem navegador: projeçã…
- `dobra-em-u.js` — dobra-em-u — o segundo caso do plano do sólido por laços: uma barra dobrada em U, de 120 mm de largura em x, fechada numa malha só pela subdivisão da gaiola …
- `forma.js` — forma.js — a forma da peça de teste do plano do sólido por laços: um L de ponta-cabeça fechado, feito de uma malha só por subdivisão da gaiola que `gaiolaPor…
- `medir-limites.mjs` — medir-limites.mjs — imprime, em JSON, as medidas do plano do sólido por laços nas peças de teste: a ondulação de `tools/modelar/ondulacao-da-superficie.mjs` …
- `medir.mjs` — medir.mjs — as medidas do plano do sólido por laços sobre a malha que o núcleo entrega: o desvio entre duas malhas (a peça de teste contra o corpo feito à mã…
- `receita.js` — solido-por-lacos — a peça de teste neutra do plano do sólido por laços: um L de ponta-cabeça de 190 por 220 mm fechado numa malha só pela subdivisão da gaiol…
- `solido-por-lacos.test.ts` — solido-por-lacos.test.ts — os gates do plano do sólido por laços sobre as duas peças de teste de `tools/fixtures/solido-por-lacos/`, o L de ponta-cabeça (`re…
- `tampa-concava.test.ts` — tampa-concava.test.ts — a tampa de um laço côncavo, com trechos coincidentes, na peça geral dos dois tubos (`tubos-forma.js`, técnica de hoje): a tampa da fr…
- `tubos-fatiados-forma.js` — tubos-fatiados-forma.js — a peça de prova "dois tubos que se cruzam" (a de `tubos-forma.js`) fatiada na horizontal: laços em planos y = constante, eixo Y do …
- `tubos-fatiados.js` — tubos-fatiados — a peça de prova dos tubos (`tubos.js`) fatiada na horizontal, com laços ao longo de y: da base ao fundo do tubo deitado o laço é o círculo i…
- `tubos-fatiados.test.ts` — tubos-fatiados.test.ts — a peça dos tubos (`tubos.js`) fatiada na horizontal (`tubos-fatiados.js`, laços ao longo de y). Confere o que a construção cumpre: a…
- `tubos-forma.js` — tubos-forma.js — a forma da peça de prova "dois tubos que se cruzam": um tubo em pé, de 156 mm de diâmetro, cruzado no alto por um tubo deitado de mesmo diâm…
- `tubos-hoje-aceita.js` — tubos-hoje-aceita — `tubos-hoje.js` (a técnica de hoje, com a aba torta e a aresta fina na frente do tubo em pé) com o PLANO declarando a aba como aceita, em…
- `tubos-hoje.js` — tubos-hoje — a peça de prova de `tubos.js` pela técnica anterior aos campos `encolhe` e `esvai`: dois laços a 0,2 mm um do outro em volta da tangente, com vi…
- `tubos.js` — tubos — a peça de prova do plano "trecho que some entre laços" (`docs/modelar/planos/encerrados/2026-11-08-trecho-que-some-entre-lacos.md`): um tubo em pé e …
- `tubos.test.ts` — tubos.test.ts — a peça de prova do plano "trecho que some entre laços" (`tubos.js`): dois tubos que se cruzam, o filete do encontro sumindo na tangente. A té…

## tools/fixtures/solido-por-lacos/referencias/

- `alvo-da-coluna.md` — Alvo da coluna sobre disco
- `alvo-dos-tubos.md` — Alvo dos tubos
- `alvo.md` — Alvo do sólido por laços

## tools/fixtures/solido-por-lacos/variantes/

- `compensada.js` — compensada — a peça de teste do sólido por laços com os cantos da seção compensados (tabela em `variantes.js`).
- `poucos-planos-na-quina.js` — poucos-planos-na-quina — a peça de teste do sólido por laços no limite 4, metade dos planos por quarto de quina em planta (tabela em `variantes.js`).
- `variantes.js` — variantes.js — as tabelas que, sobre a tabela de referência de `../forma.js`, levam a peça de teste do sólido por laços aos limites que a gaiola de laços esc…

## tools/fixtures/tecido/

- `cobertor-do-leito.receita.js` — cobertor-do-leito.receita.js — a prova da família `tecido` numa receita: o cobertor aprovado e a dobra do lençol sobre o leito de encosto erguido, sem o leit…
- `cortina-de-leito.receita.js` — cortina-de-leito.receita.js — a cortina presa nas argolas, com a faixa clara no alto, pela família `tecido` (perfil `cortina-de-leito`), para exportar em `.g…
- `panos-do-jogo.js` — panos-do-jogo.js — os panos que saem de conta, um por receita, como o jogo os importa: a cortina do biombo, a toalha dobrada e a enrolada. Cada receita ao la…
- `toalha-dobrada.receita.js` — toalha-dobrada.receita.js — a toalha dobrada em quatro camadas, pela família `tecido` (perfil `toalha-dobrada`), para exportar em `.glb`.
- `toalha-enrolada.receita.js` — toalha-enrolada.receita.js — a toalha enrolada em duas voltas, pela família `tecido` (perfil `toalha-enrolada`), para exportar em `.glb`.

## tools/fixtures/transmissao/

- `duas-instancias.test.mjs` — duas-instancias.test.mjs — duas instâncias da mesma família numa receita, a prova da fatia 1 do plano de engrenagem, polia e correia.
- `exportacao.test.mjs` — exportacao.test.mjs — cada perfil das famílias polia-e-correia, engrenagem e cremalheira sai em STEP facetado e em OBJ pelos exportadores do projeto, com a t…
- `par-de-engrenagens.mjs` — par-de-engrenagens.mjs — o par de retas de módulo 1 com 20 e 40 dentes e o pinhão de 20 dentes sobre a cremalheira, a prova da fatia 5 do plano de engrenagem…
- `par-de-engrenagens.test.mjs` — par-de-engrenagens.test.mjs — o par de retas de módulo 1 com 20 e 40 dentes e o pinhão sobre a cremalheira: a distância entre centros medida na malha é a cal…
- `par-gt2.mjs` — par-gt2.mjs — o par GT2 de 20 e 80 dentes com a correia fechada, a prova da fatia 3 do plano de engrenagem, polia e correia. As duas polias entram pelo `inst…
- `par-gt2.test.mjs` — par-gt2.test.mjs — o par GT2 de 20 e 80 dentes com a correia fechada: a correia tem número inteiro de dentes e a distância entre centros sai da conta do comp…
- `par-por-atrito.mjs` — par-por-atrito.mjs — duas polias em V ou duas lisas com a correia fechada, a prova da fatia 3 para as correias sem dentes. `receitaDoParPorAtrito(perfis, dis…
- `par-por-atrito.test.mjs` — par-por-atrito.test.mjs — as correias sem dentes: a em V assenta no canal pela largura de referência da ISO 4183 com a seção da DIN 2215, uma volta por canal…
- `pedacos.mjs` — pedacos.mjs — quantos pedaços separados a malha tem: as faces que dividem vértice (na mesma posição, a 0,1 µm) ficam no mesmo pedaço. Uma peça de família sai…

## tools/fixtures/tres-blocos-vinculados/

- `README.md` — Três blocos vinculados

## tools/fixtures/tres-blocos-vinculados/receitas/

- `bloco.js` — bloco.js — o bloco da fixture neutra "três blocos vinculados", nas três variações que ela usa: só pino, furo e pino, e só furo. Um arquivo só gera as três, p…

## tools/fixtures/tubulacao/

- `exportacao.test.mjs` — exportacao.test.mjs — o gate 4 do plano da tubulação: a rede de prova sai abaixo de dez segundos e em STEP facetado e em OBJ pelos exportadores do projeto, c…
- `rede.mjs` — rede.mjs — a receita de uma rede de tubos: as peças de `pecasDaRede` postas pelo `instanciaDeFamilia`, uma chamada por peça, com a base encadeada e o nome de…
- `rede.test.mjs` — rede.test.mjs — a fatia 2 do plano da tubulação: o zigue-zague de aço de 2" com três curvas de raio longo e o tampão sai com cada peça no lugar, os tubos no …
- `tracado.test.mjs` — tracado.test.mjs — a fatia 1 do plano da tubulação: a tabela de bitolas e a leitura do traçado, com a conexão de cada nó, o comprimento de corte de cada trec…
- `tracados.mjs` — tracados.mjs — os traçados neutros da prova da tubulação: a rede de aço de 2" com duas curvas, um tê e uma redução para 1 1/2", e a de PVC de 50 mm em L. Em …

## tools/fixtures/uniao-de-tubos/

- `medir.mjs` — medir.mjs — as medidas da peça de prova "união de dois tubos" (`receita.js`).
- `receita.js` — receita.js — a peça de prova do plano "união de dois tubos com arredondamento" (`docs/modelar/planos/encerrados/2026-11-08-uniao-de-tubos-com-arredondamento.…
- `uniao-de-tubos.test.ts` — uniao-de-tubos.test.ts — a peça de prova do plano "união de dois tubos com arredondamento" (`receita.js`): dois tubos de 156 mm que se cruzam, unidos por `un…

## tools/fixtures/uniao-de-tubos/referencias/

- `alvo.md` — Alvo da união de dois tubos

## tools/gates/

- `argumentos-essenciais.mjs` — argumentos-essenciais.mjs — confere que toda operação do núcleo diz quais argumentos são essenciais, e que a recusa existe.
- `argumentos-essenciais.test.mjs` — argumentos-essenciais.test.mjs — o gate dos essenciais e a recusa na hora: cada receita mínima errada do inventário de erros (docs/modelar/banco-de-provas/re…
- `guarda-local.mjs` — guarda-local.mjs — a guarda do acervo, só das peças que o envio mudou, dentro da bateria local.
- `guarda-local.test.mjs` — guarda-local.test.mjs — a bateria local roda a guarda do acervo só das peças que o envio mudou.
- `leituras-do-teste.mjs` — leituras-do-teste.mjs — setupFile do vitest: abre o registro do arquivo de teste deste processo e liga a anotação de tools/gates/leituras.mjs. Só entra na co…
- `leituras.mjs` — leituras.mjs — anota o que cada arquivo de teste lê do repositório enquanto roda, para o seletor saber que testes uma mudança fora do grafo de imports afeta.
- `leituras.test.mjs` — leituras.test.mjs — o registro do que cada arquivo de teste lê, observado pelo fs e pelos processos filhos.
- `lentos-ligados.mjs` — lentos-ligados.mjs — quais testes lentos o envio liga ao que mudou, e quantos deles cabem na bateria local.
- `lentos-ligados.test.mjs` — lentos-ligados.test.mjs — que lentos o envio liga ao que mudou, e o teto da bateria local.
- `recusas-exercitadas.mjs` — recusas-exercitadas.mjs — confere que cada recusa de entrada das fontes vigiadas tem um teste que a exercita.
- `recusas-exercitadas.test.mjs` — recusas-exercitadas.test.mjs — o gate que recusa recusa de entrada sem teste: acha a mensagem de cada `grita`, `throw`, `erro:` e `erroAcionavel`, reprova a …
- `risco.mjs` — risco.mjs — a separação por risco da bateria local (fatia 6 do plano de processo e CI, 2026-11-26).
- `risco.test.mjs` — risco.test.mjs — a separação por risco da bateria local, nos dois sentidos: o envio que toca o núcleo ou o formato salvo roda a bateria inteira, e o que não …
- `seletor.mjs` — seletor.mjs — decide o que cada gate precisa rodar, comparando o repositório de agora com o da última vez que o gate passou.
- `seletor.test.mjs` — seletor.test.mjs — o gate roda só se algo do que ele lê mudou desde a última rodada verde, e os testes vão pelo grafo de imports mais os que o registro de le…
- `vigia.mjs` — vigia.mjs — o vigia contínuo: um processo em segundo plano que roda os gates que a edição afeta enquanto o trabalho acontece.
- `vigia.test.mjs` — vigia.test.mjs — o vigia junta uma rajada de gravações numa rodada, cancela e recomeça quando um arquivo muda no meio, e o verde que ele grava faz o seletor …

## tools/humanoide/

- `corpo-de-hoje.mjs` — corpo-de-hoje.mjs — o adaptador: o único arquivo deste território que lê `procedural/familias/corpo/`. Publica o corpo de hoje como `modelar.superficie-do-co…
- `corpos.mjs` — corpos.mjs — os três corpos de prova: grava em `tools/fixtures/humanoide/` e confere que o gerador ainda faz os mesmos. Eles são regravados quando o corpo se…
- `corpos.test.mjs` — Os três corpos de prova gravados: são os que o gerador faz, passam no contrato, a pele perguntada por lugar fica a até 1 mm da malha do gerador, o lado direi…
- `ficha-de-hoje.mjs` — ficha-de-hoje.mjs — o adaptador da ficha: leva a `modelar.humanoide@1` das fichas salvas à `@2` e traz a `@2` de volta para o gerador de hoje, que só faz a `…
- `ficha.mjs` — ficha.mjs — as fichas `modelar.humanoide@2`, em `tools/fixtures/humanoide/fichas/`. As salvas em `@1` continuam onde estão.
- `ficha.test.mjs` — A ficha `@2`: as quatro salvas migradas voltam iguais ao gerador, nas quatro versões da malha, nas cores e na imagem; o que não é coerente, o menor desproteg…
- `lote-medidas.test.mjs` — As 12 pessoas do lote passam nas poses extremas e nos 13 movimentos, como a página diz à pessoa que julga. --- defeito: pessoa do lote que o gerador ou o mov…
- `lote.mjs` — lote.mjs — a página em que a pessoa julga um lote de 12 de uma vez, e a leitura da resposta. O que ele gera sai em `tmp/contrato/`, que não é versionado.
- `lote.test.mjs` — A página do lote e a resposta: a página sai num arquivo só, leva antes e depois de quem mudou, e a resposta torta é recusada. --- defeito: página que pede ar…
- `lugares.mjs` — lugares.mjs — a folha com os três corpos de prova gravados e os lugares marcados com nome. Sai em `tmp/contrato/lugares.html`.
- `pagina.mjs` — pagina.mjs — monta uma página única de `pagina/`, com o three dentro e os dados em texto, que abre do disco sem servidor.
- `resposta.mjs` — resposta.mjs — `modelar.resposta-do-lote@1`: o gostei e não gostei por assunto que a pessoa dá na página do lote, lido do arquivo baixado ou do texto copiado.

## tools/humanoide/pagina/

- `cena.js` — cena.js — o que as duas páginas têm em comum: a luz, o chão e a régua de altura.
- `lote.html` — lote.html — a moldura da página do lote, sem os dados e o programa, que pagina.mjs põe dentro.
- `lote.js` — lote.js — a página do lote: todas as pessoas lado a lado, uma de perto, e a resposta por assunto.
- `lugares.html` — lugares.html — a moldura da folha dos lugares, sem os dados e o programa, que pagina.mjs põe dentro.
- `lugares.js` — lugares.js — os três corpos de prova com os lugares marcados. Desenha a superfície publicada, sem esqueleto e sem o gerador.

## tools/mapa/

- `citacoes.mjs` — citacoes.mjs — documento de leitura obrigatória não pode mandar abrir arquivo que não existe.
- `citacoes.test.mjs` — citacoes.test.mjs — o nome do que saiu só aparece em documento vivo numa frase que diz que saiu, e o repositório passa.
- `decisoes.mjs` — decisoes.mjs — os registros de decisão e a lista gerada das que estão em vigor.
- `decisoes.test.mjs` — decisoes.test.mjs — o gate dos registros de decisão: a pasta do repositório passa, a lista gerada está em dia, e cada defeito que o gate deve pegar (formato …
- `descricoes.test.mjs` — descricoes.test.mjs — a descrição do cabeçalho entra em toda sessão.
- `estrutura-docs.mjs` — estrutura-docs.mjs — sustenta a separação da documentação por quem a lê.
- `estrutura-docs.test.mjs` — estrutura-docs.test.mjs — cada gate é visto REPROVANDO antes de ser aceito.
- `familias-no-comece-aqui.test.mjs` — familias-no-comece-aqui.test.mjs — a página de entrada conta e nomeia as famílias registradas: ela disse "7 famílias" com oito no registro, e só a leitura de…
- `gates-bateria-curta.test.mjs` — gates-bateria-curta.test.mjs — a bateria curta só roda quando tudo o que mudou é peça ou documento; qualquer outro arquivo, ou não saber o que mudou, roda to…
- `gates-espelham-ci.test.mjs` — gates-espelham-ci.test.mjs — o comando local `npm run gates` cobre tudo o que o CI executa.
- `gates-lentos.test.mjs` — gates-lentos.test.mjs — depois do gate `test`, o resumo lista os cinco arquivos de teste mais lentos e avisa o que passa do teto, lendo a duração que o repór…
- `gates-ordem.test.mjs` — gates-ordem.test.mjs — os gates baratos rodam antes e os caros do mais longo para o mais curto (tools/gates.mjs).
- `gates-saida-guardada.test.mjs` — gates-saida-guardada.test.mjs — a saída inteira de um gate que falha vai para `tmp/gates/`, ignorado pelo git, e a linha de falha diz o caminho. Gate que pas…
- `indice-das-verificacoes.mjs` — indice-das-verificacoes.mjs — gera o índice das verificações (`docs/modelar/gerado/verificacoes.json`) e confere o cabeçalho de cada verificação nova (plano …
- `indice-das-verificacoes.test.mjs` — indice-das-verificacoes.test.mjs — o gate do índice das verificações reprova pelo defeito plantado (plano Cérebro 6, fatia 1). --- defeito: gate que aceita v…
- `indice-do-banco.mjs` — indice-do-banco.mjs — gera o índice de `docs/modelar/banco-de-provas/README.md` das pastas, e confere que ele está em dia.
- `indice-do-banco.test.mjs` — indice-do-banco.test.mjs — o índice do banco de provas sai das pastas, e o repositório está em dia com ele.
- `indice-do-cerebro.mjs` — indice-do-cerebro.mjs — gera o índice único das Instruções (`docs/modelar/gerado/indice-do-cerebro.md`) do cabeçalho YAML das skills e dos agentes, e confere…
- `indice-do-cerebro.test.mjs` — indice-do-cerebro.test.mjs — o índice único das Instruções: a árvore de hoje medida e cada defeito plantado reprovado.
- `instrucoes-curtas.mjs` — instrucoes-curtas.mjs — o gate das instruções curtas (`npm run instrucoes:check`), do plano docs/modelar/planos/2026-12-04-instrucoes-curtas.md.
- `instrucoes-curtas.test.mjs` — instrucoes-curtas.test.mjs — o gate das instruções curtas acusa cada um dos seis defeitos plantados e passa na árvore de hoje.
- `leitura-obrigatoria.mjs` — leitura-obrigatoria.mjs — o tamanho do que a IA lê antes de trabalhar: cada ficha e cada folha do mapa do Cérebro, contra um teto de bytes.
- `leitura-obrigatoria.test.mjs` — O teto de bytes das fichas e das folhas: a que passa, a que não tem teto e o teto sem arquivo são recusados, com o conserto. --- defeito: gate de tamanho das…
- `links.mjs` — links.mjs — o gate de referência: varre todo arquivo rastreado por menções a `<pasta>/<...>.md` sob docs/, procedural/, modulos/, tools/ ou src/ (caminho com…
- `mapa.mjs` — mapa.mjs — gera docs/MAPA.md: o inventário do repositório com o resumo de cada arquivo. O resumo NÃO mora aqui: mora no PRÓPRIO arquivo (primeiro comentário …
- `mapa.test.mjs` — mapa.test.mjs — o `--ajuda` do mapa imprime o uso e não regrava docs/MAPA.md (antes ele regravava o arquivo, análise do projeto de 2026-11-26).
- `marcadores-de-conflito.test.mjs` — marcadores-de-conflito.test.mjs — nenhum arquivo rastreado guarda marcador de conflito de junção. Em 2026-10-28 uma junção deixou o plano ativo com os marcad…
- `mecanismos.mjs` — mecanismos.mjs — a página `docs/modelar/MECANISMOS.md` cita todo mecanismo do projeto.
- `mecanismos.test.mjs` — mecanismos.test.mjs — a página dos mecanismos cita toda pasta de primeiro nível, ou ela consta nas dispensas com motivo.
- `pedido-ao-agente.mjs` — pedido-ao-agente.mjs — monta o pedido a um agente despachado a partir do plano: `npm run pedido -- <plano> --fatia=<n>`.
- `pedido-ao-agente.test.mjs` — pedido-ao-agente.test.mjs — o pedido ao agente sai do plano: caminho, fatia, território, regra de não sair dele, gate de saída, citação das regras comuns e a…
- `planos.mjs` — planos.mjs — confere que os planos ativos são no máximo seis comuns e nove com os de núcleo, cada um com território declarado e sem sobreposição, que o campo…
- `planos.test.mjs` — planos.test.mjs — prova que o gate recusa plano grande, estados inválidos, índice divergente, plano parado que o índice não liga, mais de seis comuns ou nove…
- `registro-de-ferramentas.mjs` — registro-de-ferramentas.mjs — o registro único das ferramentas de linha de comando de `tools/`, conferido.
- `registro-de-ferramentas.test.mjs` — registro-de-ferramentas.test.mjs — a conferência do registro de ferramentas recusa nos dois sentidos, e a árvore de hoje passa.
- `reguas-nos-gates.mjs` — reguas-nos-gates.mjs — régua que existe precisa ser rodada por alguém.
- `reguas-nos-gates.test.mjs` — reguas-nos-gates.test.mjs — a régua órfã precisa reprovar.
- `retirados.mjs` — retirados.mjs — caminho sob uma pasta que saiu da árvore e que a crônica guarda no git. As pastas docs/modelar/planos/encerrados/ e docs/modelar/historico/ s…
- `retirados.test.mjs` — retirados.test.mjs — caminho sob pasta retirada passa quando a crônica registra o nome, ou quando o plano está em congelados/, e reprova quando não.
- `tentativas-dos-planos.mjs` — tentativas-dos-planos.mjs — a tabela de tentativas do banco de provas de cada plano de modelagem, e a conferência que a cobra.
- `tentativas-dos-planos.test.mjs` — tentativas-dos-planos.test.mjs — a conferência que recusa o plano de modelagem concluído sem a tabela de tentativas, nos dois sentidos.
- `territorio-do-envio.mjs` — territorio-do-envio.mjs — confere que cada arquivo que o envio muda pertence ao território de um plano ativo, a um caminho compartilhado ou a um arquivo gera…
- `territorio-do-envio.test.mjs` — territorio-do-envio.test.mjs — o arquivo mudado sem plano dono nem declaração reprova; o do território, o compartilhado, o gerado e o declarado como defeito …
- `toc.mjs` — toc.mjs — gera o índice (sumário) de um doc ENTRE os marcadores <!-- TOC --> e <!-- /TOC -->, a partir dos títulos `##` dele. Mesma filosofia do mapa: o índi…

## tools/mcp/

- `catalogo-montagens.mjs` — catalogo-montagens.mjs — acesso MCP somente a raízes configuradas pelo host.
- `catalogo-montagens.test.mjs` — catalogo-montagens.test.mjs — confinamento e descoberta explícita do catálogo MCP.
- `contratos.mjs` — contratos.mjs — schemas e respostas públicas do perfil MCP somente leitura.
- `ensaio-ponta-a-ponta.test.mjs` — ensaio-ponta-a-ponta.test.mjs — três peças privadas exercitando o MCP real.
- `mcp.test.mjs` — mcp.test.mjs — contrato real de stdio, catálogo, recursos e ferramentas MCP.
- `procedural.test.mjs` — procedural.test.mjs — R09: serviço puro e consumo MCP externo usam a mesma lógica.
- `servidor.mjs` — servidor.mjs — servidor MCP local stdio com revisão e autoria opt-in.
- `universo-dependencias.mjs` — universo-dependencias.mjs — universo canônico confiável para leitura MCP.
- `universo-dependencias.test.mjs` — universo-dependencias.test.mjs — provas do adaptador MCP do mapa global.

## tools/mcp/fixtures/ensaio-ponta-a-ponta/receitas/

- `pino-guia.mjs` — Receita procedural privada do pino usado no ensaio MCP.
- `placa-base.mjs` — Receita procedural privada da placa base usada no ensaio MCP.
- `suporte-portas.mjs` — Receita procedural privada do suporte usado no ensaio MCP.

## tools/mcp/guias/forma/

- `silhueta-e-transicoes.md` — Silhueta e transições

## tools/mcp/guias/material/

- `leitura-de-material.md` — Leitura de material

## tools/mcp/guias/processo/

- `evidencia-e-iteracao.md` — Evidência e iteração

## tools/mcp/perfis/

- `autoria-execucao.mjs` — autoria-execucao.mjs — ferramentas MCP para ativacao em tempo real na bancada e exportacao CAD/STEP.
- `autoria-execucao.test.mjs` — autoria-execucao.test.mjs — testes unitarios para ferramentas MCP ativar_bancada e exportar_step.
- `autoria-montagens.mjs` — autoria-montagens.mjs — porta MCP opt-in, fina sobre a autoria interna.
- `autoria-montagens.test.mjs` — Provas R04: MCP de autoria só atua com escopo do host e sem paths públicos.
- `autoria-receitas.mjs` — autoria-receitas.mjs — porta MCP fina para receitas declarativas.
- `autoria-receitas.test.mjs` — Contrato fino da porta MCP de autoria declarativa.
- `impacto-global.mjs` — impacto-global.mjs — adaptador MCP reduzido sobre o mapa canônico.
- `lugar.mjs` — lugar.mjs — a entrada do repositório no MCP: em que lugar do mapa o trabalho está, com a ficha do que se faz ali.
- `montagens.mjs` — montagens.mjs — adaptador MCP fino para leitura e auditoria de montagens.
- `parametros-contrato.test.mjs` — parametros-contrato.test.mjs — o schema de entrada, os códigos de saída, os padrões e a estrutura que as duas ferramentas MCP da varredura paramétrica devolv…
- `parametros.mjs` — parametros.mjs — ferramentas MCP da varredura paramétrica.
- `parametros.test.mjs` — As duas ferramentas da varredura vistas pela porta MCP.
- `procedural-paginacao.test.mjs` — procedural-paginacao.test.mjs — os códigos de saída, a projeção em resumo ou completo, o controle de paginação e o limite padrão das ferramentas MCP procedur…
- `procedural.mjs` — procedural.mjs — adaptador MCP fino sobre o serviço puro de descoberta.
- `revalidacao.mjs` — revalidacao.mjs — porta MCP Agent-First sobre campanhas persistidas.
- `revalidacao.test.mjs` — Prova R04: consumidor caixa-preta, nova sessão e escrita segura por IDs.
- `revisao.mjs` — revisao.mjs — adaptador MCP fino para os serviços existentes de modelagem.

## tools/modelagem/

- `aceite-visual-regional.mjs` — aceite-visual-regional.mjs — v2 do aceite: evidência por região e papel. A v1 continua em aceite-visual.mjs, com suas quatro vistas globais intactas.
- `aceite-visual-regional.test.mjs` — aceite-visual-regional.test.mjs — prova cobertura regional, hashes e crítica obrigatória no aceite v2.
- `aceite-visual.mjs` — aceite-visual.mjs — porteiro de vínculo entre revisão, briefing e evidências visuais.
- `aceite-visual.test.mjs` — aceite-visual.test.mjs — corpus de vínculo, bytes e reprovações visuais.
- `caminho-repositorio.mjs` — caminho-repositorio.mjs — resolução portátil e confinada de repo://.
- `caminho-repositorio.test.mjs` — caminho-repositorio.test.mjs — confinamento de evidências repo:// portátil.
- `comparar-revisao.mjs` — CLI fino: lê dois JSONs, usa somente o núcleo puro e escreve JSON canônico.
- `critica-modelagem.mjs` — CLI fino: valida crítica sem abrir navegador, peça ou Oficina.
- `critica-visual.test.mjs` — crítica-visual.test.mjs — contrato neutro e reexecutável de achados visuais.
- `fechar-aceite-visual.mjs` — fechar-aceite-visual.mjs — fecha tecnicamente uma revisão privada só após conferir briefing, modelo, arquivos e crítica pelo porteiro visual.
- `fechar-aceite-visual.test.mjs` — fechar-aceite-visual.test.mjs — o fechamento não concede aceite retroativo.
- `formato-pacote.mjs` — formato-pacote.mjs — contrato pequeno, estrito e canônico do pacote de modelagem assistida. Não conhece Three.js, domínio automotivo ou runtime de navegador:…
- `preparar-pacote.mjs` — preparar-pacote.mjs — cria só o esqueleto canônico; uma pasta já existente é sempre erro. Assim, uma segunda tentativa nunca apaga briefing ou crítica.
- `revisao-modelagem.mjs` — Revisão de modelagem — núcleo puro do ciclo assistido por IA.
- `revisao-relevo-composto.test.mjs` — revisao-relevo-composto.test.mjs — a revisão gravada aceita o relevo composto (lista com região) e recusa a região com chave desconhecida; o relevo simples s…
- `revisar-pacote.mjs` — revisar-pacote.mjs — marco 2 do fluxo assistido: a única ponte entre o pacote, a régua headless e as quatro câmeras da bancada.
- `validar-pacote.mjs` — validar-pacote.mjs — porta fail-closed do marco 1. Lê, exige bytes canônicos e confere o alvo com a régua headless assim que a fonte canônica existir.

## tools/modelar/

- `absorver-ajuste.mjs` — absorver-ajuste.mjs — a régua da rodada de absorção.
- `aceites-e-envio.mjs` — aceites-e-envio.mjs — o aceite da pessoa no ALINHAMENTO.md e os arquivos que o envio mudou, sem dependência de pacote.
- `acervo-real.test.mjs` — A varredura do acervo REAL, inteiro, uma vez.
- `acervo-reduzido.mjs` — acervo-reduzido.mjs — monta um acervo de três peças pequenas sob `tmp/`.
- `adaptar-montagem-three.test.ts` — Prova que a visualização de montagem deriva somente da árvore resolvida.
- `adaptar-three.test.ts` — adaptar-three.test.ts — prova headless da fronteira entre o núcleo procedural herdado e Three.js.
- `ajuda-dos-comandos.test.mjs` — A ajuda de `ondulacao`, `contorno` e `contorno:prancha`: diz as opções, sai com zero e não lê `--ajuda` como nome de peça. --- defeito: `--ajuda` lido como p…
- `alinhar-modelagem.test.mjs` — alinhar-modelagem.test.mjs — a rodada de alinhamento continua colada ao formato que ela produz.
- `alisar-a-superficie.mjs` — alisar-a-superficie.mjs — calcula de uma vez quanto mover cada valor editável de uma receita para tirar as falhas de ondulação da superfície de subdivisão se…
- `alisar-a-superficie.test.mjs` — alisar-a-superficie.test.mjs — a ferramenta de alisamento sobre chapas desenhadas por código.
- `alisar-numerico.mjs` — alisar-numerico.mjs — a álgebra e a geometria pequenas da ferramenta de alisamento.
- `alisar-rede.test.mjs` — alisar-rede.test.mjs — a ferramenta de alisamento sobre a gaiola por rede de curvas.
- `alterar-montagem.test.ts` — alterar-montagem.test.ts — alteração semântica compacta de montagem.
- `analise-da-peca.mjs` — analise-da-peca.mjs — o passo "Pare e analise": a matriz de vistas que a IA precisa olhar antes de declarar uma forma pronta, o manifesto que prova que ela f…
- `analise-da-peca.test.mjs` — analise-da-peca.test.mjs — a matriz do "Pare e analise", o manifesto e o zoom.
- `antes-e-depois.mjs` — antes-e-depois.mjs — a peça, ou os perfis de uma família, em dois commits, lado a lado numa imagem, com a mesma câmera.
- `antes-e-depois.test.mjs` — A imagem de antes e depois entre dois commits, num repositório de prova: a receita e o contrato são iguais nos dois commits, e só o código que os expande mud…
- `aprovacao-da-familia-fio.mjs` — aprovacao-da-familia-fio.mjs — o processo de medição de `aprovarFamiliaEmParalelo`: carrega a família do módulo e do nome que recebe na linha de comando e de…
- `aprovacao-da-familia.mjs` — aprovacao-da-familia.mjs — a camada mecânica da aprovação de uma família, sem gastar token.
- `aprovacao-da-familia.test.mjs` — aprovacao-da-familia.test.mjs — a camada mecânica da aprovação de uma família e o hash preso ao `aprovacao.json`. A prova: a família de fixture aprovada; a b…
- `argumentos.mjs` — argumentos.mjs — leitura de linha de comando dos CLIs do Modelar, com a MESMA lei que o núcleo de autoria aplica a uma referência: bandeira desconhecida, amb…
- `argumentos.test.ts` — Contratos mínimos do parser compartilhado e recusas pré-navegador.
- `armazem-das-medidas.mjs` — armazem-das-medidas.mjs — o armazém em disco da memória das medidas por parte e por par (`src/autoria/memoria-das-medidas.js`).
- `armazem-das-medidas.test.mjs` — armazem-das-medidas.test.mjs — o armazém em disco da memória das medidas: o processo seguinte lê o que o anterior mediu, a versão do código no nome e na chav…
- `articulacao-na-montagem.test.mjs` — articulacao-na-montagem.test.mjs — a articulação sobre uma montagem v5 real: a folha da porta não declara pose, a posição sai do encaixe da porta `eixo-da-do…
- `assinatura-da-malha.mjs` — assinatura-da-malha.mjs — a assinatura de cada parte e da peça inteira, e a comparação de duas rodadas.
- `assinatura-da-malha.test.mjs` — assinatura-da-malha.test.mjs — a assinatura da malha por parte e da peça, e a comparação de duas rodadas.
- `ativar-bancada.mjs` — ativar-bancada.mjs — ativa qualquer peca ou montagem procedural na sessao ativa da bancada 3D.
- `ativar-bancada.test.mjs` — ativar-bancada.test.mjs — grito do motor é RECUSA, e não decoração no rodapé.
- `auditar-intersecoes-montagem.test.ts` — @ts-expect-error — serviço neutro JavaScript exercitado pelo contrato público.
- `autoria-ativa.mjs` — autoria-ativa.mjs — provedores neutros para revisões imutáveis ativas.
- `autoria-ativa.test.mjs` — autoria-ativa.test.mjs — continuidade autorizada e falha fechada.
- `autoria-montagem.mjs` — autoria-montagem.mjs — planejamento e aplicação interna de montagens v1/v2/v3.
- `autoria-montagem.test.ts` — Provas R02: planejar, confirmar, validar e materializar montagem persistida.
- `autoria-receita.mjs` — autoria-receita.mjs — autoria declarativa de receitas, sem avaliar JavaScript.
- `autoria-receita.test.ts` — Provas da autoria declarativa de receita sem JavaScript do agente.
- `avisos-de-composicao.mjs` — avisos-de-composicao.mjs — a porta pela qual os avisos das operações de composição do núcleo chegam a quem escreve a receita.
- `banco-de-provas.mjs` — Catálogo e registro de custo do banco de provas de modelagem. Compara autonomia, rodadas, notas e tokens consumidos entre o início e o fim do plano de ferram…
- `banco-de-provas.test.mjs` — Testes do catálogo do banco de provas e registro de custo de modelagem. Valida esquema de medições, agregação de custo por objeto e cobertura de ferramentas …
- `booleana-colinear.test.mjs` — booleana-colinear.test.mjs — caso 1 do plano de ajustes no núcleo, fatia 10: o perfil da perua menos dois cilindros de 8 lados. A faceta de cada cilindro den…
- `calibracao-do-critico.mjs` — calibracao-do-critico.mjs — o conjunto de calibração do crítico visual e o gate `calibracao:check`.
- `calibracao-do-critico.test.mjs` — calibracao-do-critico.test.mjs — o gate `calibracao:check` no formato @2: o conjunto versionado passa, cada coisa que ele confere reprova quando muda, o mode…
- `calibracao-impressao.test.mjs` — calibracao-impressao.test.mjs — a impressão do brief do crítico não muda quando a pasta do conjunto ou o repositório mudam de lugar (tools/modelar/calibracao…
- `caminho-confinado.mjs` — caminho-confinado.mjs — guarda de escrita para artefatos que um CLI aceita por caminho. A checagem lexical sozinha não basta: um diretório relativo pode cont…
- `caminho-confinado.test.ts` — caminho-confinado.test.ts — prova do confinamento sem precisar criar links.
- `caminho-do-loft.mjs` — caminho-do-loft.mjs — o `loft` cujo caminho dobra mais fechado que a seção e se cruza, e a `orientacao` que não é transversal ao caminho.
- `caminho-do-loft.test.mjs` — A régua do caminho do `loft`: a alça que se cruza na curva fechada, a `orientacao` que não é transversal, e o que passa sem aviso. --- defeito: loft cruzado …
- `caminho-procedural.test.ts` — caminho-procedural.test.ts — a raiz procedural é neutra: não volta a `fps`, que era o nome do jogo removido, nem a `prototipos`, que dizia experimento sobre …
- `campos-de-material.mjs` — campos-de-material.mjs — a conferência dos campos de material: o efeito declarado de cada campo e a receita que lê valor de material.
- `campos-de-material.test.mjs` — campos-de-material.test.mjs — o gate do efeito de cada campo de material e da receita que lê valor de material, com os defeitos plantados.
- `capacidade-symlink.mjs` — capacidade-symlink.mjs — este ambiente consegue criar vínculo simbólico?
- `capacidade.mjs` — capacidade.mjs — a primeira parada de quem vai usar um ajudante de gaiola: `npm run capacidade` lista, `npm run capacidade -- <nome>` dá a ficha.
- `capacidade.test.mjs` — capacidade.test.mjs — a ficha de cada capacidade de gaiola: recortada do cabeçalho, em até 60 linhas, com os campos no código e o exemplo executável
- `capturar-montagem.mjs` — capturar-montagem.mjs — serviço importável de vistas de montagem em memória.
- `capturar-montagem.test.ts` — @ts-expect-error — resolvedor JavaScript público, exercitado pelo contrato.
- `casamento-da-vista.mjs` — casamento-da-vista.mjs — duas medidas do modelo contra a imagem de referência numa vista, as duas tiradas da malha e não de uma captura com luz: quanto de ca…
- `casamento-da-vista.test.mjs` — casamento-da-vista.test.mjs — o casamento do modelo com a referência numa vista, sobre uma cena sintética: duas partes lado a lado, uma laranja e uma cinza, …
- `casca-aberta-por-parte.mjs` — casca-aberta-por-parte.mjs — qual parte da peça tem casca aberta, e com quantas arestas soltas. A topologia diz "aresta X pertence a uma face só" sobre a mal…
- `catalogo-pecas.test.ts` — catalogo-pecas.test.ts — catálogo vazio é estado válido; IDs e carregadores continuam sendo contratos explícitos quando uma peça voltar a ser publicada. /
- `cilindro-hidraulico-aprovacao.test.mjs` — cilindro-hidraulico-aprovacao.test.mjs — a aprovação mecânica de uma família que gera montagem: o curso da articulação é conferido contra as malhas da camisa…
- `comparar-contornos.mjs` — comparar-contornos.mjs — o comparador de contornos: a silhueta e cada parte da peça contra o contorno de uma imagem de referência.
- `comparar-lado.mjs` — comparar-lado.mjs — a imagem de referência em cima e a vista do modelo embaixo, na mesma escala e alinhadas por uma régua de dois pontos, com pontos numerado…
- `comparar-lado.test.mjs` — Testes de comparar-lado: escala, espelho, alinhamento e posição dos pontos, conferidos em pixel com imagens sintéticas.
- `comparar-silhueta.mjs` — comparar-silhueta.mjs — compara a silhueta de uma receita do acervo com a de um modelo de referência medido por `modelo-de-referencia.mjs`.
- `comparar-silhueta.test.mjs` — Cabine mais estreita que a da fonte (600 contra 900 de meia largura): o perfil lateral e a planta do corpo não mudam, só a seção da estufa.
- `composicao-na-varredura.test.mjs` — A varredura de parâmetros e o `descrever` enxergam o registro de composições. (O Envelope do Condutor do esboço antigo também o recebia, e o teste dele saiu …
- `conferir-cena.mjs` — conferir-cena.mjs — lê uma cena declarada em JSON (peças postas, câmera, faixas livres, apoios) e acusa a sobreposição na tela, os pisos no mesmo plano, a pe…
- `conferir-cena.test.mjs` — O comando que confere a cena declarada: lê a caixa de cada GLB a partir da pasta da cena, diz a peça, a regra e a medida, e sai com o código certo. --- defei…
- `conferir-contra-referencia.mjs` — conferir-contra-referencia.mjs — desvio em MILÍMETRO entre a silhueta lateral de partes de uma peça e a borda correspondente de uma foto de referência.
- `conferir-contra-referencia.test.mjs` — A REFERÊNCIA É A SILHUETA DA PRÓPRIA PEÇA DE PROVA, desenhada a partir da malha dela e guardada ao lado da receita. Uma foto de conteúdo faria este teste dep…
- `conferir-juntas.mjs` — conferir-juntas.mjs — ferramenta de medição e diagnóstico de interfaces de contato entre componentes de uma peça procedural.
- `conferir-juntas.test.ts` — conferir-juntas.test.ts — testes para a ferramenta de medição e diagnóstico de juntas.
- `conferir-malha.mjs` — conferir-malha.mjs — a topologia da malha de uma receita, com os gritos do motor: casca aberta, não-manifold, orientação, face de área nula, face fina, face …
- `conferir-pedido.mjs` — conferir-pedido.mjs — CLI que lê um pedido da mecatrônica, exporta a ficha do objeto a que ele responde e escreve a resposta de cada item medindo a forma de …
- `conferir-pedido.test.mjs` — conferir-pedido.test.mjs — LENTO (está em `TESTES_LENTOS`: exporta a ficha do braço inteiro duas vezes, uns 70 s). Plano da ponte com a mecatrônica, gate 4: …
- `conferir-placa.mjs` — conferir-placa.mjs — confere o cobre traçado de uma placa declarada e desenha o mapa das redes.
- `conferir-placa.test.mjs` — conferir-placa.test.mjs — o comando que confere o cobre de uma placa declarada e desenha o mapa das redes.
- `conferir-plano-da-receita.mjs` — Confere as `medidas` declaradas no PLANO contra a TABELA da receita: cada medida diz os milímetros, o caminho na TABELA e o fator que leva o número da TABELA…
- `conferir-plano-da-receita.test.mjs` — conferir-plano-da-receita.test.mjs — a medida do PLANO contra a TABELA, com a meia largura plantada da peca-c03.
- `conferir-pontos.mjs` — conferir-pontos.mjs — mede os PONTOS DECLARADOS de uma peça contra a malha que a receita produz, e devolve o desvio de cada um em milímetro.
- `conferir-retrato-do-acervo.mjs` — conferir-retrato-do-acervo.mjs — prova que o rastreio declarado do retrato (`ESCRITA_DAS_OPERACOES`) não muda nada na malha.
- `conferir-retrato-do-acervo.test.mjs` — conferir-retrato-do-acervo.test.mjs — prova que a conferência do retrato acha igual a receita mínima e a peça pequena, e que o hash distingue malhas.
- `conferir-vistas.mjs` — conferir-vistas.mjs — a rodada inteira de conferência de um rascunho contra as imagens de referência num comando só: o esboço é montado uma vez, e para cada …
- `conferir-vistas.test.mjs` — conferir-vistas.test.mjs — a rodada de conferência sobre uma cena sintética, sem navegador: dois cubos de cores diferentes lado a lado, uma referência em PNG…
- `configuracao-composicoes.mjs` — configuracao-composicoes.mjs — o registro de composições que um comando recebe.
- `contar-registro-de-estudo.mjs` — contar-registro-de-estudo.mjs — conta, no registro JSONL de um agente de estudo, os arquivos avulsos e as leituras de código: `node tools/modelar/contar-regi…
- `contar-registro-de-estudo.test.mjs` — contar-registro-de-estudo.test.mjs — confere a contagem de arquivos avulsos e leituras de código num registro sintético, com o registro limpo (zero e zero) e…
- `contexto-montagem-estudo.test.ts` — Repete R001/R002 no descritor de contexto e mede a economia Agent-First.
- `continuidade-nas-emendas.mjs` — continuidade-nas-emendas.mjs — percorre as linhas onde dois trechos da chapa se encontram e mede, ponto a ponto, a fresta (mm), o ângulo entre as normais dos…
- `continuidade-nas-emendas.test.mjs` — continuidade-nas-emendas.test.mjs — a continuidade nas emendas nas chapas de calibração do reflexo (`tools/fixtures/reflexo-calibracao/`): acha o degrau (G0)…
- `contorno-da-imagem.mjs` — contorno-da-imagem.mjs — a porta de linha de comando do módulo `modulos/contorno-da-imagem`, que separa as partes de uma imagem de referência por watershed c…
- `contorno-da-imagem.test.mjs` — contorno-da-imagem.test.mjs — o contorno sai da imagem, igual nas duas execuções, separa partes do mesmo cinza e recusa semente fora da parte.
- `contorno-da-peca.mjs` — contorno-da-peca.mjs — o contorno por parte no veredito da peça.
- `cor-auditoria.test.ts` — cor-auditoria.test.ts — a cor de auditoria é ENDEREÇO, não enfeite.
- `custo-de-importar-receita.test.mjs` — custo-de-importar-receita.test.mjs — nenhuma receita do acervo leva mais que o teto para ser importada e ter os passos gerados.
- `custo-por-peca.mjs` — custo-por-peca.mjs — a tabela de custo de cada peça de um objeto, lida dos registros de rodada e do registro das etapas.
- `custo-por-peca.test.mjs` — custo-por-peca.test.mjs — os números da tabela de custo numa fixture de duas peças, a rodada incompleta e a saída estável.
- `derivar-campanha-revalidacao.mjs` — derivar-campanha-revalidacao.mjs — ponte R02 entre impacto global e R01.
- `derivar-campanha-revalidacao.test.ts` — Provas R02: compartilhamento, múltiplas raízes, isolamento e persistência.
- `derivar-catalogo-montagens.test.ts` — Prova catálogo global confinado às raízes explicitamente resolvidas.
- `derivar-impacto-montagem.test.ts` — Prova mapa de impacto local, direto, indireto e determinístico.
- `derivar-roteiro-revalidacao.test.ts` — Prova roteiro de revalidação assistida, sem correção ou veredito global.
- `descrever-chapa-inteira-cache.test.mjs` — descrever-chapa-inteira-cache.test.mjs — a abertura que cai na booleana da chapa inteira, num passo restaurado do cache por prefixo, segue avisada (stdout e …
- `descrever-composicoes.test.mjs` — descrever-composicoes.test.mjs — a porta de avisos das operações de composição no `descrever`: o que o resultado da operação traz e o que a conferência dela …
- `descrever-densidade.test.mjs` — descrever-densidade.test.mjs — o aviso de densidade do `descrever` (plano "reduzir polígonos", fatia 2): a parte densa é avisada, a normal não, e o aviso não…
- `descrever-gesto.mjs` — descrever-gesto.mjs — ler a edição da bancada em palavras, antes de reescrever.
- `descrever-materiais.test.mjs` — descrever-materiais.test.mjs — `descrever --materiais` mostra o material efetivo de cada material usado, com a origem de cada campo, e sem a bandeira a saída…
- `descrever-montagem-persistida.mjs` — descrever-montagem-persistida.mjs — CLI confinada do contexto JSON para IA.
- `descrever-montagem-persistida.test.ts` — Prova a CLI confinada que descreve montagem persistida arbitrária em JSON.
- `descrever-montagem.mjs` — descrever-montagem.mjs — lê uma montagem piloto e imprime o diagnóstico declarativo do encaixe. Não abre renderizador, não aplica pose e não conhece automóve…
- `descrever-onde-do-contato.test.mjs` — descrever-onde-do-contato.test.mjs — o relato de contato não declarado e o de parte que atravessa a outra dizem ONDE: o ponto de amostragem mais fundo, em mm…
- `descrever-partes-materiais.test.mjs` — descrever-partes-materiais.test.mjs — a revisão persiste os campos novos do material (verniz, transmissão, relevo e os demais) e as revisões já gravadas segu…
- `descrever-partes.test.ts` — Contrato de medição headless exercitado por fixtures de capacidade. O catálogo publicado pode estar vazio; a régua recebe um módulo explícito.
- `descrever-peca.mjs` — descrever-peca.mjs — serviço headless de medição e sua CLI fina.
- `descrever-recomeco.test.mjs` — descrever-recomeco.test.mjs — o `descrever` que recomeça de um ponto guardado pelo cache por prefixo (plano do cache por passo, fatia 4) informa o passo da r…
- `descrever-recusas.test.mjs` — descrever-recusas.test.mjs — `descrever --recusas` dá a mesma lista que `nucleo(gerarPassos(TABELA)).orfaos`, o script de uma linha que a sessão de 2026-11-1…
- `descrever-reguas-de-malha.test.mjs` — descrever-reguas-de-malha.test.mjs — as três réguas de malha no `descrever` como aviso (plano "costuras e furos limpos", fatia 3): cada defeito das peças de …
- `descrever-sem-calar.test.mjs` — descrever-sem-calar.test.mjs — o `descrever` e a `guarda:acervo` dizendo o que calavam (fatia 5 do plano de ferramentas de conferência e de vista): o órfão d…
- `descrever-separados.test.mjs` — descrever-separados.test.mjs — `separados` da receita no `descrever`: a peça com a folga pedida passa, e a que fica abaixo dela, ou se toca, reprova citando …
- `diario.mjs` — diario.mjs — registra o que as ferramentas do laço fizeram, sem pedir nada a quem as usa.
- `diario.test.mjs` — diario.test.mjs — o instrumento não pode mudar o que ele mede.
- `distancia-a-pele.mjs` — distancia-a-pele.mjs — a distância da superfície limite da chapa à pele analítica que a receita declara, por região, e o veredito que junta essa distância à …
- `distancia-a-pele.test.mjs` — pontos perto da superfície, dentro do domínio, por uma sequência fixa (sem sorteio)
- `dobra-aceita-pela-cadeia.test.mjs` — dobra-aceita-pela-cadeia.test.mjs — a região de `PLANO.dobrasAceitas` vale pela cadeia inteira, e a ruga na ponta dela não some junto (plano de conferência, …
- `dobra-da-superficie.mjs` — dobra-da-superficie.mjs — acha onde a superfície de subdivisão de uma receita dobra com diedro agudo fora de vinco declarado, e diz a parte, o lugar e o ângulo.
- `dobra-da-superficie.test.mjs` — dobra-da-superficie.test.mjs — a régua de dobra sobre superfícies pequenas feitas aqui: duas faces que se dobram num ângulo conhecido. O diedro é 180 graus m…
- `dobra-do-solido-facetado.test.mjs` — O aviso de dobra não declarada não sai na `subdivisao` de `niveis: 0` com `liso: false`, em que toda aresta é desenho, e continua saindo na mesma malha alisa…
- `dobras-aceitas-reguas.test.mjs` — dobras-aceitas-reguas.test.mjs — `PLANO.dobrasAceitas` nas duas réguas de superfície e no `descrever`: a aba da técnica de hoje (`tubos-hoje.js`) sai como 4 …
- `dossie-do-objeto.mjs` — dossie-do-objeto.mjs — gera `procedural/pecas/<objeto>/DOSSIE.md` do que já está gravado, sem medir a malha.
- `dossie-do-objeto.test.mjs` — dossie-do-objeto.test.mjs — o dossiê gerado é o esperado, e a conferência recusa o desatualizado e o que perdeu a seção à mão.
- `encaixe-de-referencia.test.mjs` — encaixe-de-referencia.test.mjs — o encaixe pela porta de referência (o plano de pose fora da forma) sai com a pose identidade contra a porta oposta, e a guar…
- `enquadramento-bancada.test.ts` — enquadramento-bancada.test.ts — prova pura do gate visual da bancada.
- `entrada-de-medida.mjs` — entrada-de-medida.mjs — o resolvedor de entrada das ferramentas de medida: o que o `vao:partes` já lia (esboço 2.0, receita ou montagem persistida) numa funç…
- `entrada-de-medida.test.mjs` — entrada-de-medida.test.mjs — o resolvedor comum das ferramentas de medida e as quatro que passaram a ler esboço 2.0 (ondulação, lascas, vistas de superfície …
- `esboco-nucleo.mjs` — esboco-nucleo.mjs — o esboço 2.0: as opções de forma de um esboço saem das operações do núcleo, cada uma montada como receita em memória e capturada na banca…
- `esqueleto.mjs` — esqueleto.mjs — o esqueleto de proporção de um robô como árvore de juntas, e o andaime e as articulações gerados dela.
- `esqueleto.test.mjs` — esqueleto.test.mjs — a árvore de juntas: recusas com campo e conserto, determinismo, propagação de medida, o andaime no normalizador de forma-global e a conf…
- `estado-bancada.test.ts` — estado-bancada.test.ts — contrato headless das vistas, seleção, contexto e URL da bancada.
- `estudo-campo-revalidacao.test.ts` — R05: estudo de campo sobre uma peça compartilhada em duas raízes.
- `etapas-consumidores-v3.test.mjs` — etapas-consumidores-v3.test.mjs — cada consumidor do estado das etapas, de ponta a ponta, sobre um registro v3 em disco. A pasta de prova é uma cópia do `car…
- `etapas-da-montagem.mjs` — etapas-da-montagem.mjs — o registro de etapas de uma montagem v5, em disco, e a única porta para fixar uma etapa.
- `etapas-da-montagem.test.mjs` — etapas-da-montagem.test.mjs — a porta que fixa etapa. Fixar exige a etapa ser a próxima, o crítico ter fechado a peça dela, a nota de passagem, as juntas pas…
- `etapas-de-construcao.test.mjs` — etapas-de-construcao.test.mjs — fatia 3 do plano "a peça nasce encaixada": as juntas medidas em cada etapa e a próxima etapa a trabalhar. Provado na fixture …
- `etapas-encaixe.test.mjs` — O aceite novo de `etapas --fixar` confere o encaixe: a peça diz onde fica, e nenhuma fica enterrada em outra sem declaração. --- defeito: objeto que fecha co…
- `etapas-reabrir-braco.test.mjs` — etapas-reabrir-braco.test.mjs — reabrir a base do braço robótico sobre o registro v3 do acervo (migrado das impressões dos commits dos aceites): reabrir só a…
- `executar-receita.test.ts` — executar-receita.test.ts — prova a fronteira pura sem carregar catálogo.
- `exemplo-canonico.test.mjs` — exemplo-canonico.test.mjs — o exemplo de receita que a documentação ensina precisa passar pelo mesmo caminho que o acervo.
- `exportar-ficha.mjs` — exportar-ficha.mjs — CLI que exporta a ficha de um objeto montado para a ponte com o nos-mecatronica: a malha em .glb, com um nó por instância no identificad…
- `exportar-ficha.test.mjs` — exportar-ficha.test.mjs — LENTO (está em `TESTES_LENTOS`: resolve o braço inteiro duas vezes, uns 60 s). Plano da ponte com a mecatrônica, gate 2: a ficha do…
- `exportar-gltf-braco.test.mjs` — exportar-gltf-braco.test.mjs — LENTO (está em `TESTES_LENTOS`: resolve o braço inteiro, uns 15 s). Plano as partes do braço, fatia 2, gate 4: o braço montado…
- `exportar-gltf.mjs` — exportar-gltf.mjs — CLI que grava uma receita procedural como glTF 2.0 binário (.glb), com os materiais dela. Uso: npm run exportar:gltf -- <peça ou montagem…
- `exportar-gltf.test.mjs` — exportar-gltf.test.mjs — as opções do `exportar:gltf` para um destino com regras próprias (paleta, orçamento, frente, origem, âncoras, manifesto), nos dois s…
- `exportar-obj.mjs` — exportar-obj.mjs — CLI para exportação atômica e segura de receitas procedurais em Wavefront OBJ (.obj).
- `exportar-obj.test.mjs` — exportar-obj.test.mjs — suíte de testes da CLI de exportação OBJ.
- `exportar-peca.mjs` — exportar-peca.mjs — A-60: o núcleo roda AQUI e grava o resultado; o produto só lê.
- `exportar-peca.test.ts` — Exportação: contrato do artefato e estado sem catálogo publicado.
- `exportar-receita.mjs` — exportar-receita.mjs — classifica as operações de uma receita contra o vocabulário do contrato do nos e lista as pendências para a IA.
- `exportar-receita.test.mjs` — O exportador de receita em modo de leitura: cada operação da receita executada ganha a classe da tabela (cabe direto, tradução automática ou pendência), com …
- `exportar-step.mjs` — exportar-step.mjs — CLI para exportação atômica e segura de receitas procedurais em formato STEP.
- `exportar-step.test.mjs` — exportar-step.test.js — suíte de testes da CLI de exportação STEP e escrita segura.
- `familia-com-esboco.mjs` — familia-com-esboco.mjs — o adaptador da conferência entre a família e o componente do esboço de mesmo nome.
- `familia-com-esboco.test.mjs` — familia-com-esboco.test.mjs — a conferência da família com o componente do esboço de mesmo nome, ponta a ponta: o andaime do componente `roda` nos parâmetros…
- `familia.mjs` — familia.mjs — a aprovação mecânica das famílias e o gate que a confere.
- `familia.test.mjs` — familia.test.mjs — o comando `npm run familia -- aprovar <id>` e o gate `familias:check`.
- `ferramentas-por-objeto.mjs` — Gera docs/modelar/pesquisas/FERRAMENTAS-POR-OBJETO.md a partir de docs/modelar/ferramentas-por-objeto.json e confere que o JSON cobre a fase atual de FAMILIA…
- `ferramentas-por-objeto.test.mjs` — ferramentas-por-objeto.test.mjs — a conferência do mapa de ferramentas recusa o estado fora de não, parcial e tem.
- `ferramentas-sobre-uniao.test.ts` — ferramentas-sobre-uniao.test.ts — fatia 5 do plano "União de sólidos": as ferramentas que leem a peça funcionam sobre uma malha unida. A fixture é neutra (`f…
- `fluxo-do-objeto.mjs` — fluxo-do-objeto.mjs — em que passo um objeto está, da referência à etapa fixa, e o comando exato que vem agora.
- `fluxo-do-objeto.test.mjs` — fluxo-do-objeto.test.mjs — o passo do objeto e o próximo comando de cada peça, em fixtures montadas num diretório temporário, sem executar receita nenhuma.
- `folha-comparativa.mjs` — folha-comparativa.mjs — a fonte e a receita lado a lado, nas MESMAS câmeras e na MESMA escala, e a vista de diferença que marca onde a receita sobra ou falta.
- `folha-comparativa.test.mjs` — Testes de folha-comparativa.mjs: as câmeras são as de modelo-de-referencia, a receita igual à fonte não deixa sobra nem falta, e a cabine mais estreita ou o …
- `fonte-sintetica.mjs` — fonte-sintetica.mjs — monta, no Node e sem navegador, um `partes.json` no formato de `modelo-de-referencia.mjs` a partir dos triângulos de uma receita.
- `fontes-do-aceite.mjs` — fontes-do-aceite.mjs — de que arquivos saiu o que a pessoa aceitou numa montagem, e a conferência gravada do conjunto.
- `fontes-do-aceite.test.mjs` — As fontes do aceite e a conferência gravada da montagem: o aceite sem fontes segue valendo, a receita ou a vizinha que muda se vê sem medir, a conferência pe…
- `forma-da-peca-no-veredito.test.mjs` — forma-da-peca-no-veredito.test.mjs — o veredito da peça confere a forma contra a referência, depois do que já roda. Sobre o suporte de `tools/fixtures/refina…
- `forma-do-esboco.mjs` — forma-do-esboco.mjs — a forma de uma receita contra a forma do esboço que ela refina, sem mudar a receita.
- `forma-do-esboco.test.mjs` — forma-do-esboco.test.mjs — a forma da receita contra a forma do esboço, de ponta a ponta: as formas resolvidas guardadas (o `.formas.json` que o módulo antig…
- `forma-global-n2-primitivas.test.mjs` — Primitivas do nível zero na forma global N2: cone (com tronco), esfera, anel, revolução, extrusão côncava e tubo. Cada uma é provada por envelope medido, mal…
- `frente-da-fonte.mjs` — frente-da-fonte.mjs — de que lado fica a frente de uma malha de referência, e a conferência de que o `partes.json` a registrou.
- `frente-da-fonte.test.mjs` — Testes de frente-da-fonte.mjs: a frente lida pelas rodas, faróis e para-brisa nomeados, a declaração obrigatória quando a malha é uma peça só, a recusa da fr…
- `hierarquia-partes.test.ts` — hierarquia-partes.test.ts — árvore semântica sem Three.js ou geometria.
- `imagem-de-medida.mjs` — imagem-de-medida.mjs — o desenho das imagens das ferramentas de medida da superfície: o quadro de pixels RGBA com a fonte de 5 por 7, a base da câmera ortogr…
- `impacto-global.test.ts` — impacto-global.test.ts — provas da R03 sobre o mapa canônico v1.
- `importar-receita-passos-em-disco.test.mjs` — importar-receita-passos-em-disco.test.mjs — os passos gerados guardados em disco entre processos (plano do laço mais rápido, fatia 5): a receita importada po…
- `importar-receita.mjs` — importar-receita.mjs — import dinâmico de receita SEM cache obsoleto.
- `instancia-de-familia.mjs` — instancia-de-familia.mjs — uma instância de família procedural por uma chamada, em passos prontos para um esboço 2.0 ou uma receita.
- `instancia-de-familia.test.mjs` — instancia-de-familia.test.mjs — a instância de família por uma chamada reproduz a roda do carrinho de mão: os passos em mm do estado do rascunho (`montarRoda…
- `intencao-peca.test.ts` — @ts-expect-error — contrato JavaScript puro da autoria.
- `julgado-da-referencia.mjs` — julgado-da-referencia.mjs — o que o crítico julga no contorno e na prancha de uma referência, e se isso ainda vale.
- `lados-das-vistas.mjs` — lados-das-vistas.mjs — de que lado cada vista olha, em texto, para o brief do crítico cego.
- `lasca.mjs` — lasca.mjs — lista cada face fina de uma receita: a parte, a razão, os cantos em milímetro e o passo que criou a face.
- `lasca.test.mjs` — lasca.test.mjs — a lista de faces finas acha a lateral de uma aresta de 2,8 mm no perfil de uma perua, e diz a parte, a razão, os cantos em milímetro e o pas…
- `lascas-da-malha.mjs` — lascas-da-malha.mjs — os pedaços finos demais para serem de propósito: a lasca que uma subtração deixa solta.
- `lascas-da-malha.test.mjs` — lascas-da-malha.test.mjs — a lasca de 0,01 mm solta ao lado de um cubo é acusada, o cubo não, e a placa de 0,05 mm passa.
- `leitura-das-rodadas.mjs` — leitura-das-rodadas.mjs — ler as rodadas e as decisões da pessoa de uma peça, sem dependência de pacote.
- `leitura-por-regioes.mjs` — leitura-por-regioes.mjs — a vista de referência e a captura do rascunho cortadas na mesma grade, região por região, ampliadas lado a lado, com a resposta de …
- `leitura-por-regioes.test.mjs` — leitura-por-regioes.test.mjs — a leitura por regiões: a captura alinhada à caixa da referência, a grade que cobre a vista inteira, as folhas iguais a cada ex…
- `ler-diario.mjs` — ler-diario.mjs — lê o diário da oficina e responde onde o tempo foi e onde o trabalho emperrou.
- `ler-montagem-persistida-v3.test.ts` — Prova o contrato estrutural v3 sem alterar a leitura fechada de v1/v2.
- `limpar-cache-de-medida.test.mjs` — limpar-cache-de-medida.test.mjs — a pasta `tmp/cache-de-medida/` tem idade máxima e teto somado: o arquivo velho sai, o `.parcial` de uma gravação morta sai,…
- `linhas-do-modelo.mjs` — linhas-do-modelo.mjs — as linhas que o modelo tem numa vista, tiradas da malha e não de uma imagem com luz.
- `linhas-do-modelo.test.mjs` — linhas-do-modelo.test.mjs — as linhas tiradas da malha: o contorno, a divisa entre partes, a quina do degrau e a dobra fechada saem; a curva larga não sai.
- `luz-rasante.mjs` — luz-rasante.mjs — compara duas malhas (a original e a nova) em luz rasante: as imagens de cada lado a dois ângulos de luz, a diferença ampliada e a folha com…
- `luz-rasante.test.mjs` — Testes do comparador de luz rasante: opções, recusas, desenho com defeito plantado e folha de imagens de fixture, sem Blender.
- `malha-entre-motores.mjs` — malha-entre-motores.mjs — a impressão sha256 da malha neutra canônica de cada peça do acervo, gerada num motor e comparada com a de outro.
- `malha-entre-motores.test.mjs` — Teste da malha-entre-motores: o sha256 confere com o do Node, a mesma entrada dá a mesma saída, e uma malha com um vértice mudado no último bit é acusada.
- `mapa-da-receita.mjs` — mapa-da-receita.mjs — o mapa de uma receita do acervo, para ler só o trecho que se precisa.
- `mapa-da-receita.test.mjs` — mapa-da-receita.test.mjs — o mapa de toda receita do acervo sai sem erro, cada linha citada tem o nome dito e a saída cabe numa tela
- `mapa-de-desvio.mjs` — mapa-de-desvio.mjs — pinta uma peça pela distância, com sinal e em milímetro, a uma superfície lisa ajustada a ela.
- `mapa-de-desvio.test.mjs` — mapa-de-desvio.test.mjs — o mapa de desvio na chapa abaulada de prova: com o amassado declarado (1,2 mm de fundo e 80 mm de raio em x 400 e y 300) ele mede a…
- `mapa-dependencias.test.ts` — mapa-dependencias.test.ts — provas da R02 sobre o snapshot da R01.
- `material-amostra.mjs` — material-amostra.mjs — a amostra rápida de um material numa forma de prova, sem montar a peça.
- `material-amostra.test.mjs` — material-amostra.test.mjs — a amostra rápida: a forma de prova escolhida, as recusas e o PNG determinístico nos dois sentidos.
- `material-aplicar.mjs` — material-aplicar.mjs — grava na receita a opção de material que a pessoa escolheu numa folha de `material:opcoes`.
- `material-aplicar.test.mjs` — uma cópia da receita de prova (com o import da biblioteca reescrito) e uma folha falsa ao lado, em tmp/ do repositório
- `material-da-peca.mjs` — material-da-peca.mjs — imprime tudo que pertence a uma peça e onde está.
- `material-da-peca.test.mjs` — material-da-peca.test.mjs — o retrato do espalhamento, antes de arrumar.
- `material-opcoes.mjs` — material-opcoes.mjs — a folha de opções de material de uma peça, numa abertura só da bancada.
- `material-opcoes.test.mjs` — material-opcoes.test.mjs — a folha de opções de material: as capturas sobre a malha em cache, a varredura de campo e as recusas.
- `mcp-degrau-1-preparacao.test.mjs` — Provas da fatia preparatória: importação silenciosa, serviço estruturado e limpeza.
- `medidas-da-fonte.mjs` — medidas-da-fonte.mjs — tira de `fonte-partes.json`, em milímetro, o ponto de partida das três vistas da carroceria: o perfil lateral, a planta, a seção front…
- `medidas-da-fonte.test.mjs` — Testes de medidas-da-fonte.mjs sobre a fonte sintética da fixture de caixas: perfil, seção, planta, rodas, o trecho de receita que o núcleo executa e a recus…
- `medidas-nomeadas.mjs` — medidas-nomeadas.mjs — a conta de medidas nomeadas entre uma referência e o modelo, sem imagem e sem bancada.
- `medidas-nomeadas.test.mjs` — Testes de medidas-nomeadas: a conta das medidas, a calibração por âncoras com resíduo, a escala por eixo, a faixa de perspectiva e o aviso do espelho, tudo c…
- `medir-importar-receita.mjs` — medir-importar-receita.mjs — o tempo de importar cada receita e gerar os passos dela, num processo novo.
- `medir-transcricao.mjs` — medir-transcricao.mjs — onde vão os tokens de um agente: `npm run medir:transcricao -- <transcrição.jsonl> [...]`.
- `medir-transcricao.test.mjs` — medir-transcricao.test.mjs — a medição de uma transcrição: turnos e entrada somada pelo `usage` (uma vez por mensagem), cada resultado de ferramenta na etapa…
- `modelo-aberto.mjs` — modelo-aberto.mjs — a entrada comum das ferramentas de vista: abre um esboço OU uma receita de peça e devolve a mesma estrutura.
- `modelo-aberto.test.mjs` — modelo-aberto.test.mjs — as ferramentas de vista da empilhadeira abrindo receita de peça, e não só esboço (plano de conferência, fatia 6).
- `modelo-de-referencia.mjs` — modelo-de-referencia.mjs — estuda uma malha de terceiros (OBJ, FBX ou glTF) como REFERÊNCIA de forma, sem a levar ao repositório.
- `modelo-de-referencia.test.mjs` — modelo-de-referencia.test.mjs — a entrada do estudo de modelo de terceiros: o passo escolhe a ferramenta do grupo, a opção com `=` chega a ela na forma que e…
- `modelo-sobrepor.mjs` — modelo-sobrepor.mjs — projeta a silhueta ortográfica 3D da malha neutra sobre a prancha e/ou sobre a imagem de referência calibrada, montando vista individua…
- `modelo-sobrepor.test.mjs` — Testes de modelo-sobrepor.mjs: projeção ortográfica 3D nas quatro vistas, medida de desvio contra prancha com erro < 2 mm, SVG individual, sobreposição sobre…
- `montagem-da-familia.mjs` — montagem-da-familia.mjs — a montagem v5 que uma família de objeto gera, conferida pela aprovação mecânica.
- `montagem-persistida.test.ts` — @ts-expect-error — módulo neutro JavaScript, exercitado pelo contrato público.
- `mudanca-so-de-porta.mjs` — mudanca-so-de-porta.mjs — a mudança de um objeto que só mexe nas portas, provada pela execução das receitas antes e depois do envio.
- `mudanca-so-de-porta.test.mjs` — mudanca-so-de-porta.test.mjs — a mudança só de porta, provada pela execução das receitas na base e agora, e a isenção que ela dá em `rodadas:check` e `dossie…
- `navegador.mjs` — navegador.mjs — os argumentos e o lançamento do Chromium sem tela que as capturas da bancada, do esboço e do contorno usam.
- `normais-lisas.test.ts` — normais-lisas.test.ts — a borda do furo serrilhava na bancada, e a peça não tinha culpa: o `freio-disco` já usa 12 lados no furo do prisioneiro e já marca a …
- `objeto.mjs` — objeto.mjs — o estado das referências de um objeto que passa por mapa de partes e prancha de contornos, e o que vem a seguir.
- `objeto.test.mjs` — objeto.test.mjs — a ferramenta lê cada etapa do fluxo no disco e aponta a primeira que falta.
- `obter-peca.mjs` — obter-peca.mjs — a função única que devolve os produtos de uma peça (plano da reconstrução rápida, fatia 4).
- `olhar-bancada-capturas.test.mjs` — olhar-bancada-capturas.test.mjs — `--capturas`, várias capturas numa abertura da bancada (plano do laço mais rápido, fatia 5): a lista lida e conferida, os a…
- `olhar-bancada-materiais.test.mjs` — olhar-bancada-materiais.test.mjs — o `--materiais` da captura (plano da ferramenta de material, fatia 2): a troca de material na sessão da ativação mantém o …
- `olhar-bancada-visoes.test.mjs` — olhar-bancada-visoes.test.mjs — a captura por comando das visões de reflexo (`--visao`, `--largura-da-zebra`, `--angulo-da-zebra`, `--azimute`, `--enquadrar`).
- `olhar-bancada.mjs` — olhar-bancada.mjs — serviço headless de vistas e sua CLI fina.
- `olhar-bancada.test.mjs` — olhar-bancada.test.mjs — validação antecipada de peças e mitigação de timeout em capturas headless.
- `olhar-montagem.mjs` — olhar-montagem.mjs — CLI fina sobre captura importável de montagem.
- `olhar.mjs` — olhar.mjs — rasteriza SVGs para PNG, para que a IA OLHE o desenho.
- `ombro-uniao.test.ts` — ombro-uniao.test.ts — a rodada do ombro do plano "União de sólidos": a união e o arredondamento sobre superfícies CURVAS facetadas. A fixture (`fixtures/fixt…
- `ondulacao-aneis.test.mjs` — ondulacao-aneis.test.mjs — a leitura de ondulação da chapa com anéis de gaiola em volta de um vão e de um arco
- `ondulacao-corte-e-quina.test.mjs` — ondulacao-corte-e-quina.test.mjs — a ondulação sobre a chapa depois do corte em painéis (a superfície é lida no último passo que ainda tem a gaiola, dito na …
- `ondulacao-da-superficie.mjs` — ondulacao-da-superficie.mjs — acha onde a superfície de subdivisão de uma receita ondula, salta ou dobra fora dos vincos declarados, e diz quanto (em milímet…
- `ondulacao-da-superficie.test.mjs` — ondulacao-da-superficie.test.mjs — a ferramenta de ondulação endereçada sobre a chapa desenhada por código.
- `ondulacao-gota.test.mjs` — ondulacao-gota.test.mjs — a leitura de ondulação das chapas com anel no vão real: a gota estreita e o vão aberto pelas colunas que terminam e começam
- `ondulacao-leitura.test.mjs` — ondulacao-leitura.test.mjs — o dado lido com peso, o aviso de estações próximas e a face virada na ferramenta de ondulação
- `ondulacao-rede.test.mjs` — ondulacao-rede.test.mjs — a leitura de ondulação da chapa lateral montada por rede de curvas
- `ondulacao-saliencia-declarada.test.mjs` — ondulacao-saliencia-declarada.test.mjs — `PLANO.saliencias` na régua de ondulação, sobre a chapa neutra de `tools/fixtures/saliencia-declarada/`: a lombada d…
- `origem-das-fontes.test.mjs` — A tabela fonte -> pacote das 27 referências de veículos (docs/modelar/veiculos-referencias.json) é conferida contra duas coisas que a pessoa ou o agente escr…
- `origens-check.mjs` — origens-check.mjs — quem declara de onde vieram os números, declara todos.
- `papeis-do-laco.test.mjs` — papeis-do-laco.test.mjs — os papéis do laço continuam separados e genéricos.
- `parametros-peca.mjs` — parametros-peca.mjs — responde o que dá para mexer numa receita.
- `parametros-peca.test.mjs` — Prova de R00: liberdade declarada não é liberdade real, e a diferença é conferível. O total do acervo é conferido contra a soma dos alvos que o acervo lista,…
- `partes-de-objeto.test.mjs` — partes-de-objeto.test.mjs — um objeto de várias partes é uma pasta com as partes dentro de `partes/`, e cada ferramenta acha a parte pelo nome curto `objeto/…
- `partes-fundidas.test.mjs` — As partes que são fatias de uma malha só não têm borda livre, e o `descrever` não manda fechá-las. --- defeito: ordem de fechar a parte que a família fundiu …
- `pasta-da-peca.test.mjs` — pasta-da-peca.test.mjs — a peça passa a poder ser uma pasta.
- `peca-com-parametros.mjs` — peca-com-parametros.mjs — executa uma receita com parâmetros trocados e devolve a peça resolvida que o resolvedor de montagem lê.
- `pedidos-da-pessoa.mjs` — pedidos-da-pessoa.mjs — registra os pedidos de alteração da pessoa e conta quantos foram por etapa.
- `pente-de-curvatura.mjs` — pente-de-curvatura.mjs — o pente de curvatura de uma seção da peça: a curva do corte e, em cada ponto, uma haste de comprimento proporcional à curvatura, em …
- `pente-de-curvatura.test.mjs` — pente-de-curvatura.test.mjs — o pente de curvatura na chapa abaulada de prova. A seção x:400 passa pelo centro do amassado (y 300, raio de 80 mm): a curvatur…
- `perfil-da-execucao.mjs` — perfil-da-execucao.mjs — mede a execução de uma receita sem mudar nada nela (fatia 1 do plano do planejador de execução).
- `perfil-da-execucao.test.mjs` — perfil-da-execucao.test.mjs — prova a ferramenta de perfil: mede sem mudar a malha, analisa o acervo e recusa argumento desconhecido.
- `perfil-por-cor.mjs` — perfil-por-cor.mjs — os pixels de uma vista classificados pela cor do material e, linha a linha, os trechos de cada cor e a meia largura de cada uma em cada …
- `perfil-por-cor.test.mjs` — perfil-por-cor.test.mjs — o perfil por cor: os trechos de cada classe numa linha, a meia largura de uma classe em cada altura, a classificação que aguenta a …
- `perguntas-da-peca.mjs` — perguntas-da-peca.mjs — as perguntas de forma que o brief do crítico de uma peça traz depois do pacote de imagens.
- `perguntas-da-peca.test.mjs` — perguntas-da-peca.test.mjs — o bloco de perguntas de forma que o brief do crítico da peça traz, lido do PLANO da receita.
- `perguntas-do-alinhamento.mjs` — perguntas-do-alinhamento.mjs — as perguntas do alinhamento da família declarada, filtradas pelas partes.
- `perguntas-do-alinhamento.test.mjs` — perguntas-do-alinhamento.test.mjs — o comando do alinhamento por família e o registro dos pedidos da pessoa, sobre o furgão realista: a prova retroativa de q…
- `planejado-contra-executado.mjs` — planejado-contra-executado.mjs — a régua que cruza o andaime N2 com a montagem v5 executada.
- `planejado-contra-executado.test.mjs` — planejado-contra-executado.test.mjs — a régua do planejado contra o executado, sobre a fixture neutra de três blocos empilhados (`tools/fixtures/planejado-co…
- `pngjs.d.ts` — pngjs.d.ts — a declaração mínima do `pngjs` para o typecheck dos testes em TypeScript: o pacote não traz tipos, e `capturar-montagem.test.ts` o usa para mont…
- `portas-espelho-arranja.test.ts` — portas-espelho-arranja.test.ts — prova adversarial de AUT-2026-15: uma interface não pode permanecer no espaço da fonte quando a sua geometria foi copiada. C…
- `prancha-de-referencia.mjs` — prancha-de-referencia.mjs — a prancha modelo e foto: a vista da peça (ou de uma parte isolada) ao lado da foto de referência, as duas na mesma escala em mm, …
- `prancha-de-referencia.test.mjs` — Testes da prancha modelo e foto (régua, região, plano, pedido, montagem no navegador) e da cópia de parte repetida da bancada.
- `prancha-de-revisao.mjs` — prancha-de-revisao.mjs — a prancha de revisão de peças exportadas em GLB, com câmera e escala declaradas e a configuração gravada ao lado da imagem.
- `prancha-de-revisao.test.mjs` — prancha-de-revisao.test.mjs — a prancha de revisão: a recusa sem câmera, a mesma imagem byte a byte em duas execuções, a transparência que muda a imagem, a c…
- `preenchimento-da-rede.mjs` — preenchimento-da-rede.mjs — diz, de cada rede de curvas de uma receita, como o preenchimento do miolo pelas curvas vizinhas usou os vizinhos: quantos lados d…
- `preenchimento-da-rede.test.mjs` — preenchimento-da-rede.test.mjs — o diagnóstico do preenchimento pelas curvas vizinhas, medido nas chapas de prova e pela linha de comando.
- `procedencia-check.mjs` — Gate N3: contrato reduzido e explícito de procedência da fonte de restrições.
- `procedencia-check.test.mjs` — Provas do gate N3 para procedência de valores estruturais.
- `produto-guardado.mjs` — produto-guardado.mjs — o produto de uma peça (a descrição do `descrever`, o veredito da guarda) guardado pelo conteúdo do que o define (plano da reconstrução…
- `produto-guardado.test.mjs` — produto-guardado.test.mjs — a chave do produto guardado muda com tudo o que o produto lê: a receita, a pasta do objeto e as referências do plano fora dela.
- `promessa-medida.mjs` — promessa-medida.mjs — duas promessas do PLANO que a malha responde por número, conferidas na medição da rodada.
- `promessa-medida.test.mjs` — promessa-medida.test.mjs — os lados da revolução e a parte rente, medidos nos dois sentidos: em malhas de prova e nas cópias de ensaio da calibração do críti…
- `proporcoes.mjs` — proporcoes.mjs — a fonte única das medidas de uma montagem, e a conferência de que os outros lugares a seguem.
- `proporcoes.test.mjs` — proporcoes.test.mjs — a fonte única de proporção: fórmula, medidas, o andaime gerado, as TABELAs marcadas, a conferência que acusa a edição feita só num luga…
- `quem-decidiu.mjs` — quem-decidiu.mjs — quem decidiu, nas declarações da pessoa que os gates conferem (a receita sem rodada, `fluxo-do-objeto.mjs`, e a superfície em código provi…
- `quem-decidiu.test.mjs` — quem-decidiu.test.mjs — o `por` das declarações da pessoa nomeia uma pessoa: papel de agente, modelo, produto de modelo, quem os faz, robô e a pessoa sem nom…
- `raio-da-aresta.mjs` — raio-da-aresta.mjs — mede o raio de cada aresta de caráter de uma peça, sobre a malha final.
- `raio-da-aresta.test.mjs` — raio-da-aresta.test.mjs — a medida do raio de uma aresta sobre a malha final, com a verdade conhecida: o cilindro de raio dado entre dois planos (a 90 e a 12…
- `ramos-parados.mjs` — ramos-parados.mjs — lista os ramos `claude/**` e `envio/**` do remoto que têm commits fora da main, com a data do último commit e se o passo `juntar` do CI o…
- `ramos-parados.test.mjs` — ramos-parados.test.mjs — num repositório de brinquedo com remoto, a lista traz só os ramos claude/** e envio/** com commit fora da main, e marca a recusa do …
- `receita-esqueleto.mjs` — receita-esqueleto.mjs — o esqueleto da receita de uma peça que ainda vai ser alinhada.
- `receita-esqueleto.test.mjs` — receita-esqueleto.test.mjs — `npm run receita:esqueleto` cria a receita que o alinhamento vai preencher, e o `PLANO` vazio é recusado pelo normalizador até e…
- `reconstruir.mjs` — reconstruir.mjs — a ferramenta de reconstrução do plano da reconstrução rápida (docs/modelar/planos/2026-12-03-reconstrucao-rapida.md).
- `reconstruir.test.mjs` — reconstruir.test.mjs — a primeira entrega da ferramenta de reconstrução: a execução do zero com a impressão do neutro, o portão de regressão do acervo (grava…
- `reduzir-em-paralelo.mjs` — reduzir-em-paralelo.mjs — `reduzirPorMedia` numa thread à parte, para a captura seguinte não esperar a redução da anterior.
- `reduzir-malha.mjs` — reduzir-malha.mjs — o redutor de malha: menos triângulos na saída, com o desvio sob um teto declarado.
- `reduzir-malha.test.mjs` — reduzir-malha.test.mjs — o redutor de malha, nos dois sentidos: o que ele reduz e o que ele recusa, medido pela conferência independente.
- `referencia-de-silhueta.mjs` — referencia-de-silhueta.mjs — do contorno de uma imagem ao arquivo de trechos que `silhueta:desvio` lê, em milímetro e nos eixos do modelo.
- `referencia-de-silhueta.test.mjs` — Um corte cai no vértice do contorno mais perto do pedido, e a ponta de uma quina sai arredondada pelo alisamento do módulo, daí os 3 px nos cortes. A forma c…
- `referencia-do-plano.test.mjs` — referencia-do-plano.test.mjs — `descrever-peca` confere logo no começo que cada caminho de `PLANO.referencias` existe.
- `referencia-local.test.mjs` — referencia-local.test.mjs — a imagem de estudo mora em `referencias/locais/`, que o git ignora. Quando ela falta (outra máquina, CI) as ferramentas avisam um…
- `referencias-do-plano.mjs` — referencias-do-plano.mjs — o que `PLANO.referencias` cita, resolvido em disco.
- `referencias-nao-construidas.test.mjs` — referencias-nao-construidas.test.mjs — `PLANO.referenciasNaoConstruidas`: a variante que a receita não constrói sai da comparação do crítico e o pedido diz q…
- `refinamento-global.mjs` — refinamento-global.mjs — o adaptador de disco do refinamento da forma global.
- `refinamento-global.test.mjs` — refinamento-global.test.mjs — de ponta a ponta: a receita que declara REFINA passa pelo veredito da peça e pela guarda do acervo. A mesma receita passa intei…
- `regravar-ajustes-de-curva.mjs` — regravar-ajustes-de-curva.mjs — refaz os ajustes de curva lisa de que uma receita precisa e grava o resultado ao lado dela.
- `regravar-ajustes-de-curva.test.mjs` — regravar-ajustes-de-curva.test.mjs — o ajuste de curva lisa guardado refaz a mesma curva, a impressão que não confere faz o ajuste na hora e diz o que mudou,…
- `reguas-na-memoria.test.mjs` — reguas-na-memoria.test.mjs — as réguas de dobra, de vinco e de face degenerada na memória das medidas (plano da reconstrução rápida). Com o armazém, a saída …
- `regularidade-da-crista.mjs` — regularidade-da-crista.mjs — percorre cada crista da superfície de subdivisão e acusa onde o que ela mede varia de repente, com a posição em mm.
- `regularidade-da-crista.test.mjs` — regularidade-da-crista.test.mjs — a régua da regularidade de uma crista ao longo dela (plano de conferência, fatia 6).
- `relatorio-da-medida.mjs` — relatorio-da-medida.mjs — o relatório da medida reprovada, sem os avisos que não reprovam, para quem o grava e para quem o mostra.
- `relatorio-da-medida.test.mjs` — O relatório da medida reprovada guarda a causa: os avisos saem antes do corte, falha por falha. --- defeito: relatório cortado que só traz avisos e perde a p…
- `repositorio-autoria.mjs` — repositorio-autoria.mjs — revisões imutáveis com commit como fronteira de visibilidade.
- `repositorio-autoria.test.ts` — Prova publicação imutável, falha recuperável e conflito explícito.
- `repositorio-revalidacao.mjs` — repositorio-revalidacao.mjs — persistência R01 sobre o repositório transacional existente.
- `repositorio-revalidacao.test.ts` — Provas R01: persistência canônica, retomada, idempotência e conflito.
- `residente.mjs` — residente.mjs — o processo que fica vivo entre os comandos de uma cópia do repositório (plano da reconstrução rápida, fatia 7).
- `residente.test.mjs` — residente.test.mjs — o residente atende só o comando do mesmo código, recusa e encerra quando o código muda, encerra sozinho sem pedido e com o pedido de par…
- `resolucao-da-raiz.mjs` — resolucao-da-raiz.mjs — o pacote que a cópia isolada não tem vem da raiz do repositório principal.
- `resolucao-da-raiz.test.mjs` — O pacote que a cópia isolada não tem vem da raiz do repositório principal (`resolucao-da-raiz.mjs`). O caso é o do atrito: um worktree sem `node_modules` rod…
- `resolver-caminho-receita.mjs` — resolver-caminho-receita.mjs — localizador flexível de receitas com confinamento seguro
- `resolver-caminho-receita.test.mjs` — resolver-caminho-receita.test.mjs — testes unitários para resolução flexível e segura de receitas procedurais.
- `retrato-do-acervo.mjs` — retrato-do-acervo.mjs — mede cada peça do acervo e compara dois retratos, para saber o que uma mudança no núcleo fez com as peças que já estavam aprovadas.
- `retrato-do-acervo.test.mjs` — retrato-do-acervo.test.mjs — o retrato é determinístico, a comparação reprova a peça de ensaio de caixa alterada dizendo qual peça e o que mudou, e a linha d…
- `revalidacao-cascata-r00.test.ts` — Provas executáveis da R00: identidade, estados, obsolescência e concorrência.
- `revalidacao-resultados.test.ts` — Provas R03: resultado vinculado, histórico, obsolescência e CAS persistidos.
- `rodada-de-modelagem.mjs` — rodada-de-modelagem.mjs — registra uma rodada do laço e diz o que vem agora.
- `rodada-de-modelagem.test.mjs` — rodada-de-modelagem.test.mjs — o registro do laço, de ponta a ponta.
- `rodadas-com-critico.mjs` — rodadas-com-critico.mjs — as rodadas entre quem produz e o crítico gravadas em disco, com a regra do módulo `contorno-da-imagem`: nota 9 fecha, abaixo volta,…
- `rodadas-com-critico.test.mjs` — rodadas-com-critico.test.mjs — o aceite humano grava quem, quando, a última nota, os defeitos abertos e as pendências, fecha a série, recusa aceite sem autor…
- `separacao-direcional.test.ts` — Prova separação direcional genérica em peça, parte e montagem recursiva.
- `silhueta-contra-referencia.mjs` — silhueta-contra-referencia.mjs — o desvio da silhueta de uma peça contra um contorno de referência, em milímetro, por trecho.
- `silhueta-contra-referencia.test.mjs` — triângulos em mm no plano xz (y = 0) de um polígono convexo ou em leque a partir do primeiro ponto
- `silhueta-da-superficie.mjs` — silhueta-da-superficie.mjs — extensão de uma malha de triângulos em fatias ao longo de um eixo, medida na SUPERFÍCIE e não nos vértices.
- `silhueta-da-superficie.test.mjs` — Teto grande: uma placa y = 1 de z = 0 a z = 10 em dois triângulos, só com vértices nas pontas.
- `silhueta-pedida.mjs` — silhueta-pedida.mjs — quanto a malha de uma parte se afasta do corpo pedido a `lacosPelasVistas`, faixa por faixa de altura.
- `silhueta-pedida.test.mjs` — silhueta-pedida.test.mjs — a malha de um corpo de `lacosPelasVistas` contra o que foi pedido, faixa por faixa de altura: a gaiola sem subdivisão dá desvio ze…
- `snapshot-universo-autoria.test.ts` — snapshot-universo-autoria.test.ts — provas da R01.
- `sobra-entre-partes.mjs` — sobra-entre-partes.mjs — quanto de uma parte aparece fora do contorno da parte que a contém, vista por vista.
- `sobra-entre-partes.test.mjs` — sobra-entre-partes.test.mjs — a placa reta que passa do corpo em arco nos cantos sobra na vista de cima, com a distância conhecida; a placa encurtada para de…
- `sobreposicao-de-cortes.mjs` — sobreposicao-de-cortes.mjs — os cortes planos do modelo sobre os do sólido do esboço que a receita refina, numa imagem por eixo.
- `sobreposicao-de-cortes.test.mjs` — sobreposicao-de-cortes.test.mjs — os cortes do modelo sobre os do sólido do esboço: o corte de uma malha, o desvio entre as duas linhas, o desenho e, de pont…
- `suavidade-por-regiao.mjs` — suavidade-por-regiao.mjs — o índice de suavidade de cada região da chapa: quanto a curvatura varia por área, um número por região, para comparar uma rodada c…
- `suavidade-por-regiao.test.mjs` — suavidade-por-regiao.test.mjs — o índice de suavidade nas chapas de calibração do reflexo (`tools/fixtures/reflexo-calibracao/`): a lisa (um arco de raio con…
- `tracar-placa.mjs` — tracar-placa.mjs — traça o cobre de uma placa declarada pela lista de redes do pedido e grava o traçado salvo.
- `tracar-placa.test.mjs` — tracar-placa.test.mjs — o traçador automático na placa de prova: fecha as oito redes do exemplo sem violação, grava o mesmo arquivo em duas rodadas, mantém o…
- `transformacao-rigida.test.ts` — @ts-expect-error — módulo neutro JavaScript, exercitado pelo contrato público.
- `triangulos-da-receita.mjs` — triangulos-da-receita.mjs — os triângulos de uma receita em milímetro, com a parte de cada um, pela mesma triangulação que a cena usa (`adaptarThree`).
- `universo-autoria.mjs` — universo-autoria.mjs — adaptador confinado do snapshot do universo.
- `universo-autoria.test.ts` — universo-autoria.test.ts — contrato estrutural e fixture adversarial da R00.
- `vao-entre-partes.mjs` — vao-entre-partes.mjs — o vão e o degrau entre partes vizinhas, medidos sobre a malha, e a lista das partes soltas.
- `vao-entre-partes.test.mjs` — vao-entre-partes.test.mjs — o vão e o degrau entre chapas planas com a medida conhecida (coplanares, com degrau, inclinadas a 38 graus, com vão de 4 a 5 mm),…
- `variantes.mjs` — variantes.mjs — as variantes de uma receita lado a lado: a receita rodada com cada troca de valores da TABELA que ela declara em `VARIANTES`, capturada na ba…
- `varrer-peca.mjs` — varrer-peca.mjs — CLI da varredura paramétrica.
- `varrer-peca.test.mjs` — Prova de R01: a varredura reproduz, sem dica nenhuma, o achado que motivou o plano — e nunca aplica o vencedor que encontra.
- `vestir.mjs` — vestir.mjs — solta um pano sobre um móvel e mostra o resultado: as medidas na tela e a imagem de duas vistas, em segundos.
- `vestir.test.mjs` — O comando `vestir`: grava uma imagem PNG que mostra o pano, imprime as medidas e recusa com saída 1. --- defeito: imagem vazia ou ilegível, pedido recusado q…
- `vinco-na-imagem.test.mjs` — vinco-na-imagem.test.mjs — a dobra viva chega à imagem como aresta, nos dois caminhos de imagem: a cena da bancada (`adaptarThree`, que põe a normal de cada …
- `vinco-oculto-pecas.test.mjs` — vinco-oculto-pecas.test.mjs — a régua de vinco e chanfro não declarados (`vinco-oculto.mjs`) contra as peças que a calibram: pega a faixa da peça dos tubos f…
- `vinco-oculto.mjs` — vinco-oculto.mjs — acha na superfície de subdivisão o vinco e o chanfro que a receita não declarou, e desenha onde estão.
- `vinco-oculto.test.mjs` — vinco-oculto.test.mjs — a régua de vinco e chanfro não declarados sobre malhas pequenas feitas aqui: uma folha com uma dobra reta (o vinco que ninguém pediu)…
- `vincos-da-rede.mjs` — vincos-da-rede.mjs — as peças de `vincos-das-linhas.mjs` para a gaiola que sai de `gaiolaPorRede`: as cadeias são as curvas da rede, a declaração de vinco va…
- `vincos-da-rede.test.mjs` — vincos-da-rede.test.mjs — `vincos-das-linhas` sobre a gaiola por rede de curvas.
- `vincos-das-linhas-chaves.test.mjs` — vincos-das-linhas-chaves.test.mjs — `vincos-das-linhas` cita só nomes que a receita declara e separa a borda de vão.
- `vincos-das-linhas.mjs` — vincos-das-linhas.mjs — casa as linhas 3D lidas do pacote cego com as colunas e as estações nomeadas da gaiola de uma receita de subdivisão (ou com as curvas…
- `vincos-das-linhas.test.mjs` — vincos-das-linhas.test.mjs — os vincos a partir das linhas 3D do pacote, sobre a forma desenhada por código.
- `vinculos-de-medida.test.mjs` — vinculos-de-medida.test.mjs — fatias 1, 2 e 2b do plano "a peça nasce encaixada": formato v5 da montagem, ordem de construção, arestas de medida no mapa, e a…
- `visor-montagem.html` — visor-montagem.html — superfície privada para evidência visual de montagem.
- `visor-montagem.js` — visor-montagem.js — renderizador privado, derivado de montagem já resolvida.
- `vista-rapida.mjs` — vista-rapida.mjs — a imagem sombreada de uma opção de esboço numa vista, tirada da malha em JavaScript, sem navegador.
- `vista-rapida.test.mjs` — um paralelepípedo de quadriláteros com a normal para fora, em mm
- `vistas-da-receita.mjs` — vistas-da-receita.mjs — a folha de seis vistas de uma receita `.js` do acervo, cada parte com uma cor, para olhar a forma e a divisão em partes.
- `vistas-da-receita.test.mjs` — Testes de vistas-da-receita.mjs: os polígonos da receita em milímetro com as partes na ordem de aparição e a folha de seis vistas pela linha de comando.
- `vistas-de-passos.mjs` — vistas-de-passos.mjs — o rasterizador das vistas de uma malha, com profundidade por pixel e contorno entre as partes.
- `vistas-de-superficie.mjs` — vistas-de-superficie.mjs — a luz rasante e a curvatura da lataria de uma peça, e a conferência de que o pacote do crítico as trouxe.
- `vistas-de-superficie.test.mjs` — vistas-de-superficie.test.mjs — a peça de lataria não fecha a rodada de forma sem a luz rasante e a curvatura da lataria no pacote do crítico (decisão da pes…
- `vistas-para-critica.mjs` — vistas-para-critica.mjs — monta, numa chamada, o pacote que a crítica visual precisa receber: as imagens e o pedido pronto.
- `vistas-para-critica.test.mjs` — vistas-para-critica.test.mjs — o pacote que a crítica visual recebe: o prefixo que apaga as imagens velhas pega só as da peça pedida, a unidade do alvo sai d…
- `vistas-texturizadas.mjs` — vistas-texturizadas.mjs — três vistas de uma peça do acervo COM a textura que a exportação OBJ gera, para quem precisa julgar o acabamento (eletrodoméstico, …
- `volume-das-booleanas.mjs` — volume-das-booleanas.mjs — o volume do que cada booleana entrega, contra o da Manifold direta sobre os mesmos operandos.
- `volume-das-booleanas.test.mjs` — volume-das-booleanas.test.mjs — a ferramenta que mede o volume de cada booleana, nos dois sentidos: mede certo onde o volume é conhecido, acusa o caso do bac…
- `zebra-numerica.mjs` — zebra-numerica.mjs — a zebra da bancada contada em número: quantas ilhas de reflexo, e quantos laços fechados de listra, a superfície limite da chapa tem em …
- `zebra-numerica.test.mjs` — zebra-numerica.test.mjs — a zebra numérica nas chapas de prova da correção de superfície: o controle sem ruído não tem laço fechado e o com ruído tem, o núme…

## tools/modelar/fixtures/

- `alisar-prova.js` — alisar-prova.js — a chapa desenhada por código para o teste da ferramenta de alisamento.
- `alisar-rede-prova-casos.mjs` — alisar-rede-prova-casos.mjs — os casos independentes do teste do alisamento sobre a rede, rodados em processo à parte.
- `alisar-rede-prova.js` — alisar-rede-prova.js — a chapa lateral por rede de curvas, com os pontos-chave na TABELA, para o teste do alisamento sobre a rede.
- `dobra-por-apoio.esboco.mjs` — dobra-por-apoio.esboco.mjs — a chapa em V com colunas de apoio como esboço 2.0 em arquivo, para os testes das ferramentas de medida que leem o rascunho de um…
- `dobra-por-apoio.mjs` — dobra-por-apoio.mjs — as fixtures sem domínio das ferramentas de raio, de ondulação e de entrada: uma chapa dobrada por colunas de apoio e a malha de um cili…
- `fixture-cubo-material.js` — fixture-cubo-material.js — caixa com todas as faces em um material declarado, para a exportação OBJ com texturas.
- `fixture-cubo.js` — fixture-cubo.js — receita procedural de teste para exportação CAD/STEP.
- `fixture-erro.js` — fixture-erro.js — receita procedural propositalmente sem partes para teste de falha.
- `fixture-ombro-uniao.js` — fixture-ombro-uniao.js — fixture neutra copiada em 2026-09-29 do ombro do braço robótico (procedural/pecas/braco-robotico/partes/ombro/receita.js), para os t…
- `fixture-uniao.js` — fixture-uniao.js — fixture neutra da fatia 5 do plano "União de sólidos": uma coluna e um braço unidos por `unir`, pousados numa base. Prova que as ferrament…
- `leitura-prova.js` — leitura-prova.js — a chapa curva lida com erro, desenhada por código
- `ondulacao-prova-lisa.js` — ondulacao-prova-lisa.js — a mesma chapa de ondulacao-prova.js sem vinco e sem ondulação plantada, como receita de arquivo (a linha de comando da ferramenta d…
- `ondulacao-prova.js` — ondulacao-prova.js — a chapa desenhada por código para o teste da ferramenta de ondulação endereçada.
- `painel-da-perua-prova.js` — painel-da-perua-prova.js — o painel lateral direito da perua do acervo como chapa, com os três vãos de vidro e uma moldura em volta de cada um, para provar a…
- `vincos-das-linhas-chaves-prova.js` — vincos-das-linhas-chaves-prova.js — a forma desenhada por código e as linhas 3D sintéticas do teste de `vincos-das-linhas.mjs` sobre uma gaiola com estações …
- `vincos-das-linhas-prova.js` — vincos-das-linhas-prova.js — a forma desenhada por código e o pacote sintético de linhas 3D do teste de `vincos-das-linhas.mjs`.

## tools/modelar/fixtures/booleana-colinear/

- `receita.js` — Caso 1 do plano de ajustes no núcleo: o perfil lateral de uma perua, extrudado em x, menos dois cilindros de 8 lados com o eixo em x. Com o eixo a 390 mm de …

## tools/modelar/fixtures/contatos/

- `fixture-contato-atravessa-declarado.js` — O tubo fino entra pela tampa do cilindro e sai pela base: o contato está declarado e a parte atravessa a outra. Com o limite declarado, reprova pela profundi…
- `fixture-contato-atravessa.js` — O tubo fino entra pela tampa do cilindro e sai pela base: o contato está declarado e a parte atravessa a outra. Reprova pela profundidade.
- `fixture-contato-declarado.js` — Duas partes que se encostam, e a receita DIZ que se encostam. Passa. É a metade do gate que impede a medida de condenar peça correta.
- `fixture-contato-nao-declarado.js` — A MESMA geometria da fixture declarada, sem a declaração. Reprova. O par é idêntico: o que muda é só a receita ter dito ou não.
- `fixture-contato-parte-aberta.js` — O `parte` pega só a lateral dos dois cilindros (sem `tampa: 'fundo'` e `tampa: 'topo'`): as partes saem de malha aberta e o contato declarado nunca se confir…
- `fixture-contato-so-encosta.js` — O mesmo tubo apenas assentado na face de cima do cilindro. Passa: só encosta.
- `fixture-forma-anel-cumprida.js` — A receita promete um ANEL e entrega um anel. Passa. `lathe` revolve um perfil fechado: o resultado tem furo passante.
- `fixture-forma-anel-quebrada.js` — A MESMA promessa de anel da fixture cumprida, entregue como sólido SEM furo passante. Reprova por forma, e só por forma.
- `fixture-parte-engolida.js` — O caso da roda, em miniatura: uma parte inteiramente dentro da outra. Nenhuma superfície aparece de fora, e por isso nenhuma vista mostra.

## tools/modelar/fixtures/contorno-da-imagem/

- `braco-sintetico.mjs` — braco-sintetico.mjs — as duas imagens sintéticas, desenhadas por código, com que o teste do contorno da imagem prova a ferramenta: uma vista lateral de um br…

## tools/modelar/fixtures/lasca/

- `receita.js` — Peça de ensaio da ferramenta `lasca`: o perfil lateral de uma perua, extrudado em x, com uma aresta de 2,8 mm no canto do teto (o ponto [2342, 980] seguido d…

## tools/modelar/fixtures/receita-externa-cadeiras/

- `LEIA-ME.md` — Cadeiras escolhidas como alvo de forma (2026-10-19)

## tools/modelar/fixtures/veiculo-caixa/

- `receita.js` — veiculo-caixa — um veículo de caixas, só para os testes das ferramentas que comparam uma receita com uma fonte de referência (comparar-silhueta, folha-compar…

## tools/modelar/guardas/

- `abre-na-bancada-pecas-1.test.mjs` — abre-na-bancada-pecas-1.test.mjs — a fatia 1 de 3 das peças do acervo vira cena pelo caminho da bancada. As peças saíram do abre-na-bancada.test.mjs em três …
- `abre-na-bancada-pecas-2.test.mjs` — abre-na-bancada-pecas-2.test.mjs — a fatia 2 de 3 das peças do acervo vira cena pelo caminho da bancada. As peças saíram do abre-na-bancada.test.mjs em três …
- `abre-na-bancada-pecas-3.test.mjs` — abre-na-bancada-pecas-3.test.mjs — a fatia 3 de 3 das peças do acervo vira cena pelo caminho da bancada. As peças saíram do abre-na-bancada.test.mjs em três …
- `abre-na-bancada.test.mjs` — abre-na-bancada.test.mjs — toda peça e toda montagem do acervo vira cena Three.js pelo caminho da bancada, sem navegador.
- `avisos-calados.test.mjs` — Os dois erros que passavam em toda medição saem como AVISO na guarda e no `--acao`, sem reprovar: o vão fechado por dentro e a medida que o passo omite. --- …
- `contar-leituras-dos-passos.mjs` — contar-leituras-dos-passos.mjs — pré-carga (`node --import`) que conta quantas vezes um processo inteiro gera os passos de uma receita.
- `etapas-do-acervo.mjs` — etapas-do-acervo.mjs — a conferência de um registro de etapas do acervo, pela impressão do aceite, que o teste da guarda e o teste de regressão dela usam. Só…
- `etapas-do-acervo.test.mjs` — etapas-do-acervo.test.mjs — a releitura de todo `montagem.etapas.json` do acervo, pela impressão do aceite.
- `guarda-acervo.mjs` — guarda-acervo.mjs — roda o veredito completo sobre TODO o acervo.
- `guarda-acervo.test.mjs` — guarda-acervo.test.mjs — a polaridade do veredito de contato.
- `guarda-bancada-vazia.mjs` — guarda-bancada-vazia.mjs — prova o estado publicado sem catálogo.
- `guarda-camera-livre.mjs` — guarda-camera-livre.mjs — prova real: uma órbita da bancada vira URL e a URL volta igual.
- `guarda-edicao-de-malha.mjs` — guarda-edicao-de-malha.mjs — o modo de edição existe na tela e responde.
- `guarda-escolha-da-peca.mjs` — guarda-escolha-da-peca.mjs — a escolha de quem está na bancada não é desfeita pelo relógio.
- `guarda-gesto.mjs` — guarda-gesto.mjs — o que a pessoa desenhou sai da bancada e chega legível.
- `guarda-inspecao-par.mjs` — guarda-inspecao-par.mjs — prova real de que duas partes recebem vista legível e URL reproduzível.
- `guarda-junta-da-bancada.mjs` — guarda-junta-da-bancada.mjs — arrastar o canto deforma só quem passa por ele.
- `guarda-portas-bancada.mjs` — guarda-portas-bancada.mjs — a prova de que a bancada leva à ponte da captura as PORTAS que a peça publica: abrir uma peça que publica portas as entrega, abri…
- `guarda-referencia-da-peca.mjs` — guarda-referencia-da-peca.mjs — a PROVA PELO OLHO de que a imagem da peça chega ao navegador a partir da PASTA DA PEÇA.
- `guarda-referencial.mjs` — guarda-referencial.mjs — confere que toda peça do acervo usa o MESMO referencial e está apoiada acima do chão.
- `guarda-temas-e-visoes.mjs` — guarda-temas-e-visoes.mjs — a prova num navegador de verdade dos gates 1 e 6 do plano das visões de conferência e da interface, no arranjo único da bancada.
- `guarda-tempo-do-descrever.mjs` — guarda-tempo-do-descrever.mjs — o `descrever` da peça mais pesada do acervo e a carga, a execução e uma imagem da lataria do carro cabem no orçamento de tempo.
- `guarda-tempo-do-descrever.test.mjs` — guarda-tempo-do-descrever.test.mjs — o veredito da guarda de tempo reprova com o número medido e o orçamento, do descrever e da lataria, e a medida só vale p…
- `medida-omitida.mjs` — medida-omitida.mjs — acha, na lista de passos, a medida que o gerador completa sozinho, sem executar nada.
- `origem-dos-contornos.mjs` — origem-dos-contornos.mjs — confere que cada `*.contornos.json` do acervo diz de onde veio a imagem que mediu.
- `origem-dos-contornos.test.mjs` — origem-dos-contornos.test.mjs — o contorno diz de onde veio a imagem, e a guarda do acervo reprova o que não diz. Os casos estão em tools/fixtures/origem-dos…
- `rodar-guardas.mjs` — rodar-guardas.mjs — o gate `bancada:guardas`: as guardas que abrem a bancada num navegador só e, quando precisam, num servidor só.
- `rodar-guardas.test.mjs` — rodar-guardas.test.mjs — o gate `bancada:guardas` roda cada guarda no processo dela, diz o nome e o veredito de cada uma, e a falha de uma não esconde as out…
- `superficie-em-funcao.mjs` — superficie-em-funcao.mjs — o gate da superfície em código nas receitas do acervo (plano da reconstrução rápida, decisão da pessoa de 2026-12-06 sobre a super…
- `superficie-em-funcao.test.mjs` — superficie-em-funcao.test.mjs — o gate da superfície de retalho em código: a receita nova com superfície em função reprova sem a declaração da pessoa, a decl…

## tools/modelar/prancha/

- `cota-por-extensao.test.mjs` — A cota de parte curva ou inclinada na prancha dos contornos: a largura é horizontal, a altura é vertical, e a parte se mede de ponta a ponta. --- defeito: la…
- `prancha-autoria.mjs` — Contrato curto entre a intenção declarada e o vetor que o motor desenha. Ele não tenta adivinhar confiança: exige que a IA exponha fonte, limite e bloqueio p…
- `prancha-coerencia-receita.test.mjs` — A coerência das folhas com a TABELA da receita: além das folhas no padrão (`ESPEC`), `prancha:coerencia` confere as folhas com as escolhas da TABELA (`especD…
- `prancha-coerencia.mjs` — prancha-coerencia.mjs — confere coerência geométrica entre pranchas parciais do mesmo objeto (lateral, frontal, traseira, planta/topo): envelope compartilhad…
- `prancha-coerencia.test.mjs` — Testes de prancha-coerencia.mjs: conjunto coerente de quatro pranchas parciais e detecção de divergências injetadas em envelope, landmark, camada, medida M e…
- `prancha-conferencias.mjs` — prancha-conferencias.mjs — as conferências gerais que uma regra de desenho de família nomeia (campo `conferencia` de `procedural/criterios/<família>.json`), …
- `prancha-contra-contornos.mjs` — prancha-contra-contornos.mjs — confere contornos 2D nomeados contra a prancha aprovada, antes de existir malha.
- `prancha-contra-contornos.test.mjs` — Testes do conferidor de contornos contra a prancha, numa fixture geral: uma caixa de 1.000 por 600 mm vista de frente, com tampa, laterais e fundo, sem objet…
- `prancha-distancias.mjs` — prancha-distancias.mjs — duas conferências de distância entre camadas que a especificação da prancha declara, em mm de mundo, sobre as mesmas polilinhas que …
- `prancha-dos-contornos.mjs` — prancha-dos-contornos.mjs — a prancha de uma vista desenhada com os contornos que `npm run contorno` tirou da imagem de referência, em milímetro.
- `prancha-dos-contornos.test.mjs` — prancha-dos-contornos.test.mjs — a prancha da lateral do braço sai dos contornos gravados, sem parte fora da silhueta e sem a parte fora do modelo.
- `prancha-geometria.mjs` — prancha-geometria.mjs — traçado 2D em milímetros para as pranchas ortográficas. Tudo aqui devolve POLILINHA AMOSTRADA, nunca comando de SVG: é essa decisão q…
- `prancha-referencia.mjs` — prancha-referencia.mjs — lê uma prancha rasterizada de referência, calibra pixel→milímetro por duas medidas conhecidas e extrai a silhueta como polilinha em …
- `prancha-referencia.test.mjs` — Testes do leitor de referência: decodificação PNG sem dependência, calibração por rodas, simplificação e comparação de silhueta. A prancha real não vive no r…
- `prancha-regras.test.mjs` — As regras de desenho da família ligadas às conferências da prancha (fatia 2 do plano docs/modelar/planos/encerrados/2026-11-03-regras-de-desenho-por-familia.…
- `prancha-sobrepor.mjs` — prancha-sobrepor.mjs — projeta apenas a geometria limpa de uma ou mais pranchas (sem título, cotas ou legenda) em alto contraste sobre as imagens de referênc…
- `prancha-sobrepor.test.mjs` — Testes de prancha-sobrepor.mjs: extração limpa só da geometria (sem título/legenda), modos escala-rigida e proporcao-foto, quadro 2×2 e medida de desvio cont…
- `prancha-tela.test.mjs` — O texto fora da tela: o exame do desenho recusa o texto cuja caixa estimada passa da borda do `viewBox`, da moldura, do desenho ou da legenda, e a mensagem d…
- `prancha.mjs` — prancha.mjs — motor de prancha ortográfica alvo. Recebe especificação declarativa em milímetros e devolve SVG determinístico MAIS um relatório medido da próp…
- `prancha.test.mjs` — Testes do motor de prancha: filete, âncora proporcional e métrica. O que se prova aqui é o que o plano 2026-08-19-motor-de-prancha-medida pediu — que o desen…
- `referencia-grade.mjs` — referencia-grade.mjs — estampa uma grade numerada em milímetros e pixels sobre uma imagem de referência calibrada, com recortes ampliados opcionais, para lei…
- `referencia-grade.test.mjs` — Testes de referencia-grade.mjs: leitura de dimensões PNG/JPEG, conversão pixel↔milímetro (normal e espelhada) e geração de SVG com grade calibrada e recorte.

## tools/modelar/reguas-de-malha/

- `corpo-ao-avesso.mjs` — corpo-ao-avesso.mjs — acha o corpo fechado de volume negativo: as faces olham para dentro, e a peça passa nas outras medidas.
- `corpo-ao-avesso.test.mjs` — O `guarda:acervo` reprova o corpo fechado de volume negativo, e deixa passar o oco fechado, que também tem volume negativo e está certo. --- defeito: sólido …
- `costura-em-oito.test.mjs` — costura-em-oito.test.mjs — a costura de dois tubos tangentes é um oito, com um nó de grau 4 em cada ponto de tangência (o elo do punho 5). O construtor de li…
- `costura-registrada.mjs` — costura-registrada.mjs — régua: a costura que o `unir` registra (`arestas` do registro de origem) contra a costura geométrica da malha que ele entregou (plan…
- `costura-registrada.test.mjs` — costura-registrada.test.mjs — a costura que o `unir` registra tem de ser a costura geométrica da malha que ele entrega (plano "costuras e furos limpos"). Ant…
- `espessura-de-parede.mjs` — espessura-de-parede.mjs — régua de malha: a menor espessura de parede de cada parte (plano "núcleo para quem escreve receita", fatia 6).
- `espessura-de-parede.test.mjs` — espessura-de-parede.test.mjs — a casca de revolução (`lathe` com `espessura`) e a régua de espessura de parede: o copo de prova sai fechado, com a espessura …
- `face-degenerada.mjs` — face-degenerada.mjs — régua de malha: a face de três ou mais cantos que não define plano (plano "costuras e furos limpos", fatia 1).
- `face-degenerada.test.mjs` — face-degenerada.test.mjs — a régua acha tudo o que o `adaptarThree` recusa como "é degenerada" e o que a auditoria de interseções acha sem área (piso relativ…
- `face-torcida.mjs` — face-torcida.mjs — régua de malha: a face que se cruza e o triângulo virado (plano "costuras e furos limpos", refeitura do `furo` em anéis).
- `face-torcida.test.mjs` — face-torcida.test.mjs — a régua acha a face em gravata e o triângulo virado, e deixa passar a face convexa e a face côncava boa; e a peça do caso do furo ceg…
- `guarda-casca-aberta.test.mjs` — A recusa de casca aberta no `guarda:acervo` (plano "costuras e furos limpos", fatia 3): o critério é o de `analisarTopologia` (`casca-aberta`, `aresta-nao-ma…
- `guarda-face-degenerada.test.mjs` — O `guarda:acervo` recusa a peça com face degenerada (plano "costuras e furos limpos", fatia 3), pelo mesmo critério da régua e do `adaptarThree`.
- `guarda-triangulo-invertido.test.mjs` — O `guarda:acervo` cobra zero face com triângulo invertido na triangulação do núcleo (fatia 4 do plano "gaiola rala na origem"); a face de volta cruzada vira …
- `reguas-de-malha.mjs` — reguas-de-malha.mjs — as réguas de malha juntas (plano "costuras e furos limpos", fatia 1; a de face torcida é exportada à parte, fora do conjunto medido): a…
- `resumo-do-acervo.mjs` — resumo-do-acervo.mjs — roda as três réguas de malha sobre o acervo inteiro (`procedural/pecas/` e `tools/fixtures/acervo/`) e imprime uma tabela e, com `--js…
- `resumo-do-acervo.test.mjs` — resumo-do-acervo.test.mjs — a linha de comando do resumo das réguas de malha: a ajuda sai sem medir o acervo, a bandeira desconhecida recusa em vez de dispar…
- `serrilhado-da-costura.mjs` — serrilhado-da-costura.mjs — régua de malha: degraus e pontas de serra na linha onde as faces de um `arredondarCostura` encontram o resto do sólido (plano "co…
- `serrilhado-da-costura.test.mjs` — serrilhado-da-costura.test.mjs — a régua mede a direção que vira e volta na linha onde as faces do arredondamento encontram o resto.
- `triangulo-fino.mjs` — triangulo-fino.mjs — régua de malha: o triângulo fino e longo numa região plana (plano "costuras e furos limpos", fatia 1).
- `triangulo-fino.test.mjs` — triangulo-fino.test.mjs — a régua conta o leque que cruza uma região plana e deixa passar o que a triangulação não pode evitar.
- `triangulo-invertido.mjs` — triangulo-invertido.mjs — régua de malha: a face que sai da triangulação com um triângulo de giro contrário ao dela (fatia 4 do plano "gaiola rala na origem").
- `triangulo-invertido.test.mjs` — triangulo-invertido.test.mjs — a régua acusa o leque do canto 0 de uma face côncava e deixa passar a face que a triangulação do núcleo parte certo.

## tools/movimento/

- `ajuste.test.mjs` — ajuste.test.mjs — o ajuste de um clipe afasta o braço para o lado certo e encurta o fim sem mexer no começo e sem tranco. --- defeito: braço que vai para den…
- `anatomia.test.mjs` — anatomia.test.mjs — a tabela do humano acusa o defeito plantado em cada junta, cala nas poses comuns e não mexe no que foi aprovado. --- defeito: junta além …
- `aprovacao.mjs` — aprovacao.mjs — confere, regrava e compara os clipes que a pessoa aprovou (`procedural/movimentos/aprovacao.json`).
- `aprovacao.test.mjs` — aprovacao.test.mjs — os clipes de hoje são os que a pessoa aprovou, e a conferência acusa o que mudou, sobrou ou sumiu. --- defeito: clipe ou esqueleto mudad…
- `biblioteca.mjs` — biblioteca.mjs — resolve e mede os movimentos de `procedural/movimentos/`, para a linha de comando, a tira e a página.
- `candidatos.test.mjs` — candidatos.test.mjs — os candidatos ficam ao lado dos aprovados, passam nas medidas, deixam os golpes em até 1,2 s e tiram a mão de dentro do corpo; `trocar`…
- `movimento.mjs` — movimento.mjs — mede, desenha e mostra os movimentos de `procedural/movimentos/` (`npm run movimento`).
- `movimento.test.mjs` — movimento.test.mjs — a biblioteca inteira dentro dos limites, a tira, a página e a linha de comando. --- defeito: movimento da biblioteca fora dos limites do…
- `navegador.mjs` — navegador.mjs — grava os SVG das tiras como PNG no Chromium do Playwright, que o repositório já usa.
- `pagina.mjs` — pagina.mjs — monta a página única que toca os clipes: o programa de `pagina/`, com o three dentro, e os clipes em texto.
- `tira.mjs` — tira.mjs — a tira de quadros de um clipe em SVG: de lado, de frente e o rastro, com o chão que anda e os contatos.
- `trocar.mjs` — trocar.mjs — a versão candidata de um clipe passa a ser a que vale: sai de `candidatos` para `adotados` em `procedural/movimentos/ajustes.json`, e a aprovaçã…
- `vivos.test.mjs` — vivos.test.mjs — os movimentos de pessoa viva passam nas medidas e na anatomia, andam como gente e seguem sem aprovação. --- defeito: pessoa viva fora dos li…

## tools/movimento/pagina/

- `modelo.html` — modelo.html — a página dos movimentos em palitos, sem os dados e o programa, que pagina.mjs põe dentro.
- `palco.js` — palco.js — a página que toca os clipes em palitos. O lugar de cada osso vem do mesmo leitor de clipe das medidas (`modulos/movimento/`), e o three só desenha…

## tools/oficina/

- `argumento-desconhecido.test.mjs` — Argumento fora do contrato da operação GRITA, e o passo não roda.
- `busca-vazia-diz-por-que.test.mjs` — Busca que volta vazia diz por quê.
- `chao-do-ciclo6.test.ts` — chao-do-ciclo6.test.ts — caso vermelho da quinta propriedade: um triângulo emitido pode ter área zero mesmo com núcleo, adaptador e casca saudáveis.
- `conferir-malha.ts` — conferir-malha.ts — a conferência única que todo teste de op nova chama.
- `furo-ordens-de-ponte.test.ts` — furo-ordens-de-ponte.test.ts — as promessas do A-30 que a geometria sozinha não mostra.
- `oficina.test.ts` — Vitest do NÚCLEO da OFICINA (passo 1): prova os invariantes de identidade — numeração determinística e POSICIONAL (re-rodar dá ids idênticos), identidade est…

## tools/pacote/

- `guia.test.mjs` — guia.test.mjs — os eventos e os clipes que o guia do pacote manda o jogo usar, contra os que a biblioteca entrega. --- defeito: o guia escuta um evento que n…
- `pacote.mjs` — pacote.mjs — monta, confere e compara o pacote para o jogo a partir de .glb já exportados. A conta é de `modulos/pacote-gltf/`; aqui só se lê e se escreve o …
- `pacote.test.mjs` — pacote.test.mjs — a linha de comando no disco: montar, conferir e comparar, a troca arquivo por arquivo e o que ela se recusa a gravar por cima. ---

## tools/reguas-de-texto/

- `reguas-de-texto.mjs` — reguas-de-texto.mjs — duas regras do contrato que viviam só em texto, agora contadas como catraca (análise do projeto de 2026-11-26, documentacao.md, recomen…
- `reguas-de-texto.test.mjs` — reguas-de-texto.test.mjs — o negrito no meio da frase conta e o rótulo do começo da linha não; o nome de objeto conta no núcleo e não no teste dele; a contag…

## tools/testes/

- `nenhum-teste-desligado.test.mjs` — nenhum-teste-desligado.test.mjs — recusa teste desligado para sempre.
