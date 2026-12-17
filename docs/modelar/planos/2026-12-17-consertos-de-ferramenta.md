# Consertos de ferramenta: os erros mensuráveis que valem para qualquer objeto

**Estado:** ativo

**Núcleo:** não

**Território:** `modulos/esboco-nucleo/src/ler-esboco.js`, `modulos/esboco-nucleo/tests/`, `tools/modelar/contorno-da-imagem.mjs`, `tools/modelar/contorno-da-imagem.test.mjs`, `modulos/contorno-da-imagem/`, `.claude/skills/contorno-da-imagem/references/borda.md`, `tools/modelar/prancha/`, `.claude/skills/prancha-dos-contornos/`, `.claude/skills/esbocar-opcoes/`, `tools/modelar/conferir-plano-da-receita.mjs`, `tools/modelar/conferir-plano-da-receita.test.mjs`, `tools/modelar/descrever-montagem-persistida.mjs`, `tools/modelar/descrever-montagem-persistida.test.ts`, `tools/modelar/olhar-montagem.mjs`, `tools/modelar/etapas-da-montagem.mjs`, `tools/modelar/etapas-da-montagem.test.mjs`, `tools/modelar/conferir-juntas.mjs`, `tools/modelar/conferir-juntas.test.ts`, `tools/modelar/mudanca-so-de-porta.mjs`, `tools/modelar/mudanca-so-de-porta.test.mjs`, `src/autoria/porta-confere-forma.js`, `src/autoria/porta-confere-forma.test.js`, `tools/modelar/medir-transcricao.mjs`, `tools/modelar/medir-transcricao.test.mjs`, `docs/modelar/banco-de-provas/consertos-de-ferramenta-2026-12-17/`, `docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/ENSAIO-OPCOES-AJUSTE-E-REVISOR.md`, `docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/mapas/esbocar-opcoes.json`.

Ativado pela pessoa em 2026-12-17, com a resposta "Sim, pode escrever o plano e ativar ele se tiver espaço, e em seguida começar ele" à pergunta "Posso escrever o plano dos consertos só com os erros mensuráveis que valem para qualquer objeto e deixar os casos da imagem da empilhadeira de fora?". Na ativação o `npm run planos:check` contava 2 planos ativos de 6.

**Responsável:** a IA da sessão implementa e mede; cada fatia passa por revisão adversarial antes de ser dada por pronta.

**Repositório e base:** `warbookbr/nos-modelar`, main em 18398a653.

## Problema observado

Os ensaios das instruções curtas de 2026-12-04 e o revisor adversarial acharam defeitos em ferramentas gerais que nada têm a ver com a dificuldade de uma imagem: um esboço válido é recusado, uma recusa não diz onde está o problema, a prancha descreve a mesma opção em duas unidades, uma montagem gravada não se descreve, uma medida diz que uma junta está selada com penetração e uma isenção deixa passar o que não conferiu. Cada um atinge objeto simples tanto quanto complexo. A reprodução feita ao escrever este plano está na seção Andamento.

## Resultado

Cada defeito abaixo tem um teste que reprova na ferramenta de hoje, com o defeito plantado numa fixture de `tools/fixtures/` ou no próprio teste, e passa depois do conserto. Nenhuma correção entra no arquivo de um objeto.

## Incluído

As fatias, na ordem das mais simples às maiores. Cada uma começa reproduzindo o defeito num teste que falha; o defeito que não reproduzir sai da fatia com uma nota no Andamento, sem conserto.

## Excluído

A faixa da tampa do assento e o pneu dianteiro da empilhadeira no contorno, cuja dificuldade é da imagem e não da ferramenta. Qualquer mudança de forma de peça, de receita ou de montagem gravada. Material, núcleo procedural e formato salvo.

## Invariantes

Nenhum gate deixa de cobrar o que cobra hoje. O esboço antigo continua lido como antigo. A prancha aceita continua passando parte por parte nas cotas que declara. A mudança só de porta continua isenta quando a contraparte da porta confere.

## Gate de saída

1. Cada fatia com o teste do defeito plantado, que reprova antes e passa depois, e com o controle numa forma certa.
2. `npx vitest run` dos arquivos tocados verde, `npm run mapa` sem diferença e os gates de documentação verdes.
3. Revisão adversarial sem bloqueio e o CI verde na main.

## Fatias

1. Esboço: `formatoDoEsboco`, em `modulos/esboco-nucleo/src/ler-esboco.js`, classifica como antigo o esboço do 2.0 que só tem formas `haste`, e `lerEsboco` o recusa com "a forma precisa de id". O conserto reconhece `haste` como forma do 2.0. A skill `esbocar-opcoes` passa a mandar conferir se a escolha já está registrada no ALINHAMENTO antes de mostrar as opções.
2. Contorno: o `npm run contorno` diz quantos pixels ficaram sem dono e não diz onde. A medida e a recusa SEM DONO passam a listar a caixa, em pixel, de cada pedaço sem dono.
3. Prancha: a unidade de `numero` é milímetro em `.claude/skills/prancha-dos-contornos/references/desenhista.md` e pixel de tela em `tools/modelar/prancha/prancha.mjs`, e a fatia escolhe uma, diz qual no texto e no código e confere a outra com recusa; as chamadas de cota ficam coladas quando a parte é estreita entre vizinhas, e passam a ser afastadas até não se sobreporem, medido pela caixa de texto; a tarefa da prancha aponta `lateral-sem-cabo.png`, que o contorno declara fora do repositório, e passa a apontar o que existe ou a dizer que a imagem falta; `svgParaPng`, em `tools/modelar/prancha/prancha-dos-contornos.mjs`, chama `chromium.launch` direto e passa a usar `lancarChromium` de `tools/modelar/navegador.mjs`.
4. Receita: os PONTOS conferem contra a TABELA, e nada confere a TABELA contra a medida escrita no PLANO ou no comentário da receita, de modo que uma largura plantada passou pelos 10 modeladores sem aviso. A conferência nova, `tools/modelar/conferir-plano-da-receita.mjs`, lê a medida com unidade escrita no PLANO, acha o número correspondente da TABELA pelo nome e avisa a divergência. A reprodução vem antes do desenho da leitura.
5. Montagem: `descrever:montagem:persistida` e `olhar:montagem` recusam a montagem versão 5 feita de peças por receita e acusam o índice errado; `etapas --auditar` passa a reprovar o contato `encostam` não declarado, que hoje só avisa, como a pessoa já decidiu; `conferir:juntas` não aceita o id da peça de uma montagem e dá SELADA para a junta com penetração, porque mede o vão em valor absoluto; a bancada acusa 0 pares onde o `descrever` mede 18; `etapas --olhar` descarta a vista traseira sem dizer.
6. Mudança só de porta: `montagem.etapas.json` fica isento sem que receita alguma seja executada, em `tools/modelar/mudanca-so-de-porta.mjs`, e a porta com `deReferencia` sai da conferência sem que a contraparte seja conferida, em `src/autoria/porta-confere-forma.js`. As duas isenções passam a exigir a conferência que dispensam.
7. Medidor de transcrição: o `medir:transcricao` não vê como situação de apoio a escrita feita por Bash nem a leitura por `cat`. O código já trata parte disso, e a fatia começa reproduzindo numa transcrição de fixture.
8. Tempo e memória, só medição e sem compromisso de conserto: o `parametros` que estoura a memória, a `bancada --par` que trava e as quatro vistas que estouram. Grava-se a medida com o commit e a máquina no banco de provas do plano.

## Coordenação

O território não toca o dos planos ativos de processo e CI e do robô humanoide. O resolvedor das montagens gravadas, `src/autoria/resolver-montagem-persistida.js`, é do plano do robô humanoide, que tem prioridade: se o índice errado da fatia 5 nascer nele, o conserto vai como pedido àquele plano. Teste novo de mais de 12 s pede a entrada em `TESTES_LENTOS`, que é do plano de processo e CI, e vai como pedido a ele. A fatia 5 pode pedir arquivo da bancada que o território não lista, e então a fatia para e o pedido volta à pessoa.

## Riscos e parada

Se um conserto mudar o resultado de uma peça ou montagem gravada, a fatia para e leva a mudança à pessoa. Se a causa de um defeito não aparecer em duas tentativas, a pergunta volta a quem conduz com o que cada tentativa mediu.

## Decisão da pessoa

Decidido pela pessoa em 2026-12-17 ("Sim, pode escrever o plano e ativar ele se tiver espaço, e em seguida começar ele", por brigsd): o plano entra ativo, só com os erros mensuráveis que valem para qualquer objeto, e os casos da imagem da empilhadeira ficam de fora.

Decidido pela pessoa em 2026-12-17 ("Pode deixar como aprovado.", por brigsd): o achado BLOQUEIA do revisor adversarial sobre o aceite da etapa banco da empilhadeira (501781dbb), registrado em `docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/ENSAIO-OPCOES-AJUSTE-E-REVISOR.md` como levado à pessoa, fica encerrado com o aceite mantido.

## Andamento

Em 2026-12-17, ao escrever o plano sobre 18398a653, reproduziram-se estes defeitos. Na fatia 1, `lerEsboco` com uma opção só de `haste` devolveu formato `antigo` e a recusa "a forma precisa de id". Na fatia 2, o código de `tools/modelar/contorno-da-imagem.mjs` imprime só a contagem e a fração dos pixels sem dono. Na fatia 3, o texto do desenhista diz `numero` em mm e o comentário de `prancha.mjs` diz pixel de tela; `lateral-sem-cabo.png` não existe e o contorno a declara fora do repositório; `svgParaPng` chama `chromium.launch` direto. Na fatia 5, `descrever:montagem:persistida` e `olhar:montagem` sobre `procedural/pecas/empilhadeira/montagem.json` recusam com `instancias[3].alvo.ref` enquanto o arquivo que falta é o da carcaça, na instância 0; `etapas` marca o par `encostam` não declarado como `avisa`; `conferir:juntas` procura `procedural/pecas/<id>.js` e não acha parte de montagem, e o estado SELADA sai de `Math.abs` do vão, que não distingue penetração de folga. Na fatia 6, `porta-confere-forma.js` pula a porta com `deReferencia` sem olhar a contraparte, e a isenção de `montagem.etapas.json` está descrita em `mudanca-so-de-porta.mjs` como envio que não executa receita. Ficaram para a reprodução no começo da fatia, por pedirem receita ou transcrição de fixture: a conferência do PLANO (fatia 4), os 0 pares da bancada e a vista traseira descartada (fatia 5) e o medidor de transcrição (fatia 7), cujo código já tem leitura de `cat` e escrita por Bash em parte.

Fatia 1 feita em 2026-12-17: `formatoDoEsboco` reconhece a forma `haste` como do 2.0, e o teste em `modulos/esboco-nucleo/tests/leitor.test.js` com uma opção só de haste reprovou antes do conserto (formato `antigo`) e passa depois, com o controle de um esboço antigo de `caixa` que continua lido como antigo; os 75 testes do módulo passam. A skill `esbocar-opcoes` manda, no primeiro passo, procurar a escolha no ALINHAMENTO e no PLANO antes de mostrar as opções. O processo não pegava o defeito porque nenhum esboço versionado é só de hastes; o teste novo passa a pegá-lo.

Fatia 2 feita em 2026-12-17: `pedacosSemDono`, em `modulos/contorno-da-imagem/src/medida.js`, separa os pixels sem dono da silhueta em pedaços ligados nas oito direções, cada um com a caixa em pixel e a contagem, o maior primeiro; o `npm run contorno` grava a lista em `medidas.semDonoPedacos` e a recusa SEM DONO ACIMA DO LIMITE passa a dizer a caixa de cada pedaço (até dez, e quantos ficaram de fora). O teste em `modulos/contorno-da-imagem/tests/contorno.test.js` planta dois blocos sem semente, de 900 e 100 px, reprovou antes do conserto e passa depois com as duas caixas exatas, e o controle sem os blocos fecha a soma dos pedaços com a contagem; os 72 testes do módulo e da ferramenta passam. O apoio `borda.md` da skill do contorno diz a lista nova, e o caminho dele entrou no Território. O processo não pegava o defeito porque nenhum teste pedia a posição do sem dono, só a contagem; o teste novo passa a pedi-la.

Fatia 3 feita em 2026-12-17. A unidade de `numero` não divergia de fato: o `.prancha.json` o escreve em milímetro e `specDosContornos` o converte para pixel de tela antes do motor, que trabalha em pixel, e um teste já fixava a conversão; o defeito real era o texto não dizer a conversão e o valor malformado sair em NaN. O comentário de `prancha.mjs` e o `desenhista.md` passam a dizer as duas camadas, e o `numero` que não for [dz, dy] é recusado, com teste que reprovou antes. As chamadas de nomes coladas reproduziram na lateral do braço sem cabo com o nível dos nomes do cotovelo e do antebraço apagado (três pares colados): o comando agora sobe o nome mais alto ou desce o mais baixo do par na coluna, de 4 em 4 px até 60, e fica com o primeiro afastamento que tira o par e diminui as colisões; nesse caso sobra um par (antebraco e carcacaPunho). Sem nome declarado nenhum, o par juntaCotovelo e anelAntebraco continua colado, porque a chamada de um passa sobre a marca do outro e todo afastamento que o desfaz cria outra colisão; esse caso fica acusado como antes e não foi resolvido. A saída das pranchas aceitas (lateral do braço sem cabo e as duas do avião) é a mesma, medida pelo hash do SVG antes e depois; a lateral antiga do braço, sem aceite, muda: o par anelCintura e base deixa de sair colado (13 colisões para 12), e o teste que esperava a colisão nela deixou de esperar. O roteiro do crítico deixa de apontar `lateral-sem-cabo.png`: sem imagem no repositório ele diz que ela falta e manda conferir pelos contornos. O `svgParaPng` lança o navegador por `lancarChromium`. Os quatro testes novos em `tools/modelar/prancha/prancha-dos-contornos.test.mjs` reprovaram com o arquivo anterior e passam; os 150 testes da pasta passam. O processo não pegava nenhum dos quatro: nada conferia o roteiro sem imagem, o lançamento do navegador ou o valor de `numero`, e as chamadas coladas só eram acusadas para o desenhista corrigir à mão.

Fatia 4 reproduzida e parada em 2026-12-17, sem conserto. Uma cópia de `tools/fixtures/acervo/peca-c03` fora do repositório, com `cabeca.meiaLargura` plantada em 50 enquanto a `forma` da parte `cabecaElevacao` no PLANO diz "caixa de 160 mm de largura", passa no `conferirPontos` com desvio 0 mm nos dois pontos, porque os PONTOS são calculados da própria TABELA, e o único número estruturado do PLANO, `escala.milimetros` (1230, a altura), não muda com a largura. Nada acusa a divergência. A leitura não foi escrita porque a medida do PLANO só existe em prosa: "160 mm de largura, 40 de altura e 90 de fundo" mistura número com e sem unidade, a palavra "largura" não diz o eixo e a TABELA guarda a metade com outro nome (`meiaLargura`), de modo que ligar uma à outra pede adivinhar; 7 das 12 receitas do acervo escrevem medida assim, só na `forma`. A proposta, que pede decisão por ser campo novo de formato salvo, é um campo declarado no PLANO, `medidas: [{ nome, milimetros, tabela: 'cabeca.meiaLargura', fator: 2 }]`, que a conferência lê sem adivinhar e compara com o caminho da TABELA multiplicado pelo fator, com tolerância de 0,5 mm; a receita sem o campo não é conferida. O processo não pegava o defeito porque nenhuma ferramenta lê a medida do PLANO contra a TABELA; o campo proposto passa a permitir a conferência.

## Fechamento
