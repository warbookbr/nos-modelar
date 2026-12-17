# Processo e CI: o envio entra na main sem vermelho falso, e as regras de texto viram régua

**Estado:** concluído

**Núcleo:** não

**Território:** `.github/workflows/`, `.github/actions/`, `tools/ci/`, `docs/modelar/MECANISMOS.md`, `tools/testes-lentos.mjs`, `tools/testes-lentos.test.mjs`, `tools/modelar/acervo-real.test.mjs`, `tools/modelar/custo-de-importar-receita.test.mjs`, `tools/testes-lentos-pesos.json`, `tools/modelar/guardas/abre-na-bancada.test.mjs`, `tools/modelar/guardas/abre-na-bancada-pecas-1.test.mjs`, `tools/modelar/guardas/abre-na-bancada-pecas-2.test.mjs`, `tools/modelar/guardas/abre-na-bancada-pecas-3.test.mjs`, `tools/gates.mjs`, `tools/mapa/planos.mjs`, `tools/mapa/planos.test.mjs`, `tools/mapa/mapa.mjs`, `tools/mapa/mapa.test.mjs`, `tools/mapa/territorio-do-envio.mjs`, `tools/mapa/territorio-do-envio.test.mjs`, `docs/MAPA.md`, `tools/reguas-de-texto/`, `docs/modelar/banco-de-provas/processo-e-ci-2026-11-26/`, `tools/gates/seletor.mjs`, `tools/gates/seletor.test.mjs`, `tools/gates/risco.mjs`, `tools/gates/risco.test.mjs`.

O seletor dos gates locais e o teste dele entraram no território em 2026-12-03 porque escolhem o que a bateria local roda antes do envio, e nenhum plano ativo cobria `tools/gates/`.

Ativado pela pessoa em 2026-11-26, com as recomendações 1 a 4 e 9 da análise do projeto ("1 a 10 aprovadas") e a regra nova do limite de planos de núcleo ("Sim, pode seguir com suas recomendações").

**Responsável:** a IA da sessão implementa e mede; mudança de gate passa por revisão adversarial.

**Repositório e base:** `warbookbr/nos-modelar`, main de 2026-11-26.

## Problema observado

Entre 16 e 26 de novembro o CI rodou 188 vezes e 52 falharam; 34 dessas 52 (65%) não apontavam defeito no que a sessão escreveu: 13 perderam a corrida do passo de juntar porque outra sessão andou a main, 12 foram teto de tempo estourado em máquina mais lenta, 7 foram o mapa gerado desatualizado e 1 foi a instalação do navegador (banco de provas da análise do projeto, `processo.md`). A regra de território, a de negrito no meio do texto e a de domínio fora do núcleo vivem só em texto. O limite de planos ativos é o mesmo para todo plano, e a pessoa decidiu que o de núcleo pode passar dele.

## Resultado

O passo de juntar à main junta a main nova e tenta de novo sozinho; o teto de tempo avisa no CI e reprova só na máquina local; o navegador do CI vem do cache pela versão; o mapa gerado sai do caminho dos conflitos; o envio é conferido contra o território do plano ativo; o negrito e o termo de domínio no núcleo têm régua com catraca; e o limite de planos segue a regra da pessoa.

## Incluído

- o passo `juntar` do CI: com a main andada, junta a main nova, roda de novo os gates baratos e tenta outra vez, até um limite, e só reprova com conflito;
- o teto de tempo como aviso no CI, com a reprovação local de hoje ;
- o navegador do Playwright em cache pela versão no CI;
- o `docs/MAPA.md` fora do versionamento e gerado onde é lido, ou gerado só no CI, conforme quem o lê; e o `--ajuda` do mapa, que hoje regrava o arquivo;
- a conferência do envio contra o território: cada arquivo mudado pertence a um plano ativo ou a um caminho compartilhado, ou o envio diz que é defeito pontual;
- as réguas de negrito no meio do texto e de termo de domínio no código do núcleo, como catraca que só desce;
- a regra do limite: todo plano declara `**Núcleo:** sim` ou `**Núcleo:** não` abaixo do Estado; o campo é conferido contra o território (sim pede um caminho em `procedural/nucleo/`, e um caminho lá pede sim); até 6 planos ativos de qualquer tipo, mais até 3 só de núcleo.

## Excluído

- mudar testes ou o que um gate cobra além do descrito; trocar o CI de provedor.

## Invariantes

Nenhum gate deixa de cobrar o que cobra hoje; o que muda é quando ele reprova e quem refaz a junção.

## Gate de saída

1. Cada mudança com teste nos dois sentidos (o que passa e o que reprova).
2. Dez envios seguidos sem vermelho de infraestrutura, de teto de tempo ou de junção perdida, contados no banco de provas.
3. Revisão adversarial sem bloqueio; `npm run gates` verde e o CI verde.

## Fatias

1. A regra do limite com o campo Núcleo, e o `--ajuda` do mapa.
2. O navegador em cache e o teto de tempo como aviso no CI.
3. O passo de juntar que tenta de novo, e o mapa fora do caminho dos conflitos.
4. A conferência do território e as duas réguas de texto, e o fechamento.
5. O link trocado pelo encerramento de um plano como arquivo gerado no `territorio:check`.
6. A separação por risco: `npm run gates` diz se o envio toca o núcleo ou o formato salvo e, quando não toca, roda só as conferências rápidas e deixa o resto ao CI; mede-se o tempo gasto pelas verificações no CI e na bateria local antes e depois.

## Coordenação

Em 2026-12-04, pela decisão da pessoa sobre as 6 portas do plano da reconstrução rápida ("a guarda local passa a rodar quando o código dela ou o da medida muda"), aquele plano mudou `tools/gates/seletor.mjs`, `tools/gates/seletor.test.mjs` e `tools/gates.mjs`, que são do território do plano de processo e CI. A bateria local rodava a guarda do acervo só nas peças de `procedural/pecas/` que o envio mudava, e o envio que trocou a forma conferida pela guarda e corrigiu a medida de porta, sem mudar peça nenhuma, saiu com "nenhuma peça mudou" enquanto o acervo reprovava 6 receitas. Agora `guardaDoAcervoLocal` roda o acervo inteiro na bateria local quando algum arquivo mudado está no fecho dos imports estáticos de `tools/modelar/guardas/guarda-acervo.mjs` (menos as receitas, que a regra das peças mudadas cobre), com teste no repositório de ensaio. Os arquivos continuam do plano de processo e CI.

No mesmo dia, depois da revisão adversarial, o seletor foi restringido: o acervo inteiro roda na bateria local só quando muda `tools/modelar/guardas/guarda-acervo.mjs`, um módulo de `tools/modelar/guardas/` que ela importa, ou `src/autoria/porta-confere-forma.js`; a mudança no núcleo fica com o portão do acervo e o CI, como decidido em 2026-10-28.

Em 2026-12-06, o plano da topologia de vão mudou `tools/mapa/territorio-do-envio.mjs` e o teste dele, registrado na Coordenação dele: o plano que nasce e se encerra no mesmo envio não está na base nem no fim, e tudo o que ele mudou ficava sem dono; agora vale o último texto dele no envio em que estava ativo, com o teste do plano ativo e do rascunho encerrados no mesmo envio.

## Riscos e parada

O passo de juntar que tenta de novo não pode juntar por cima de um conflito real: com conflito ele para e reprova como hoje. Se tirar o mapa do versionamento quebrar quem o lê (o roteador, as skills), ele fica versionado e só sai da conferência de cada envio.

## Decisão da pessoa

Decidido pela pessoa em 2026-11-26 ("Pode sim, até porque a outra sessão estourou o limite de 5 horas"): o arquivo dos testes lentos passa do plano do resgate dos ramos antigos a este, porque o teto de tempo reprovou os envios das duas sessões no mesmo dia (`pedacos-convexos.test.mjs` a 31,9 s na bateria e 17,6 s sozinho, `familia.test.mjs` a 145 s contra 142 s, e a importação dos acessórios do sedã a 14,2 s contra 12 s, nenhum mudado pelo envio).

Decidido pela pessoa em 2026-11-29 ("pode registrar sim"): entra a fatia 5. O `npm run planos:encerrar` troca os links para o plano que sai em documentos de fora do território dele, e o `territorio:check` cobra essa troca como mudança à mão; no encerramento das operações repartidas ela reprovou `docs/modelar/banco-de-provas/execucao-paralela-2026-11-26/README.md`, declarado por linha `Fora-do-territorio:`. A conferência passa a aceitar como gerada a linha mudada que só troca o link do plano encerrado pelo da crônica, com teste nos dois sentidos (a troca do encerramento passa, outra mudança no mesmo arquivo reprova).

Decidido pela pessoa em 2026-12-04 ("Pode alterar sim, como você recomendou"): entra a fatia 6. A bateria local antes de enviar fica só para a mudança que toca o núcleo ou o formato salvo; documento, ferramenta auxiliar e peça isolada vão direto, com o CI como conferência, já que ele só junta à main com tudo verde; o agente despachado roda só os testes do que mudou. A regra do `CLAUDE.md` mudou no mesmo dia. A bateria de um envio só de documento (o plano das instruções curtas) passou de 15 minutos sem terminar.

## Andamento

Em 2026-11-26 foram feitas as quatro fatias, cada mudança de gate com revisão adversarial e as correções dela: a regra do limite com o campo Núcleo e o `--ajuda` do mapa; o navegador do CI no cache (semeado pela publicação, no contexto da main) e o apt com três tentativas; o teto de tempo como aviso no CI, com o arquivo dos testes lentos passado a este plano pela pessoa; o passo de juntar que junta a main andada e roda o CI de novo (`tools/ci/juntar-a-main.sh`); o acervo em duas máquinas, o teste da bancada em quatro arquivos e os pesos dos lentos pelo tempo do CI; a conferência do território do envio (`territorio:check`) e as réguas de texto (`reguas:texto:check`). O mapa gerado fica versionado, porque o roteador, os roteiros e as instruções o leem: a junção automática o refaz depois de juntar a main, e o `merge=union` do `.gitattributes` evita o conflito, que eram as duas causas das reprovações dele. Falta o gate de saída 2, os dez envios seguidos sem vermelho de infraestrutura, de teto ou de junção perdida, contados no [banco de provas](../banco-de-provas/processo-e-ci-2026-11-26/README.md); a série recomeçou depois do vermelho de infraestrutura de e7716db5.

Em 2026-11-29 a soma das peças comuns de `tools/modelar/acervo-real.test.mjs`, que reprovava contra 2 s por peça (152 s), reprovou cinco vezes no CI com 157 a 174 s em envios que não mudavam receita nem núcleo; pela regra de `tools/CLAUDE.md` passou a aviso com o número, como a razão da peça pesada desde 2026-11-13, O teto relativo à mediana só reprova na máquina local (no CI avisa) e a peça pesada dilui nele as comuns, de modo que no CI a lentidão de uma peça comum fica só no aviso: a guarda que a reprove no CI é pendência deste plano, apontada pela revisão adversarial. A pessoa aceitou em 2026-11-29 ("pode seguir com suas recomendações") ficar com o aviso por enquanto; a guarda certa mede as peças comuns separadas da peça pesada e pede desenho próprio neste plano. O arquivo entrou no território deste plano por decisão da pessoa ("pode fazer a mudança").

Em 2026-11-29, no fechamento do plano da booleana conferida por volume, o `territorio:check` recusou dois arquivos novos (`procedural/nucleo/operacoes/tolerancias-da-booleana.js` e o teste `booleanas-por-escala.test.mjs`) que o plano tinha posto no próprio território e fechado no mesmo envio: a conferência lê só os planos ativos na base e no fim do envio, e o plano não estava em nenhum dos dois com esses caminhos. A declaração `Fora-do-territorio:` resolveu o envio. Fica como pendência deste plano, registrada pela pessoa ("pode registrar a lacuna"): o `territorio:check` ler também a última versão, no envio, do plano encerrado nele, como `conferirPlanos` já faz para a tabela de tentativas.

Em 2026-12-03 o seletor dos gates locais passou a rodar, junto com o grafo de imports, os testes que o registro de leituras diz lerem pelo `fs` um arquivo de código mudado: `tools/ci/geradores-sem-pacote.test.mjs` lê o gerador do dossiê e segue os imports pelo texto, o `vitest related` não o achava, e a importação de vite e playwright na cadeia dele só reprovou no CI (corrigida em e03a2d66). Sem registro completo, o código mudado roda o modo inteiro.

Em 2026-12-04, atrito para a fatia 6: um teste quebrado pelo envio do custo fixo da reconstrução rápida (`tools/modelar/entrada-de-medida.test.mjs`, que está em `TESTES_LENTOS`) passou pela bateria local verde, porque ela deixa os testes lentos ao CI, e só o agente o achou depois. Com a bateria local reduzida pela separação por risco, a fatia 6 passa a rodar localmente os testes lentos que importam um arquivo mudado no envio, pelo mesmo registro de leituras do seletor.

Em 2026-12-17 a pessoa decidiu ("Sim, pode seguir com as três recomendações", por: brigsd, 2026-12-17) três pontos deste plano. A falha da publicação do Pages por infraestrutura do GitHub não conta na série dos dez envios do gate de saída 2 e só se registra no banco de provas. O formato salvo, para a separação por risco da fatia 6, são as receitas, as montagens, os schemas de pacote e o contrato gerado. A guarda que reprova no CI a peça comum lenta de `tools/modelar/acervo-real.test.mjs` sai deste plano e vai ao `BACKLOG.md`.

No mesmo dia a fatia 2 ficou completa: o teto de `tools/modelar/custo-de-importar-receita.test.mjs`, que no CI era só guarda contra travamento a 36 s, passou a 12 s nas duas máquinas, reprovando só na máquina local e avisando no CI com a receita e o número, pela mesma `tetoReprova` dos testes lentos, com teste nos dois sentidos.

Em 2026-12-17 a fatia 6 foi feita. `npm run gates` diz no início se o envio toca o núcleo ou o formato salvo e com quais arquivos (`tools/gates/risco.mjs`, com teste nos dois sentidos); quando não toca, roda só as conferências rápidas e diz que o resto fica para o CI, e quando toca roda a bateria como antes, com os lentos ligados ao que mudou, que já existiam desde `tools/gates/lentos-ligados.mjs`. `--bateria-inteira` roda tudo aqui, e `GATES_BASE` fixa a base para simular um envio. Medido no commit 07df38778, com `--sem-seletor`: o envio só de documento passou de mais de 600 s sem terminar a 3 s, e o que toca o núcleo levou 1947 s antes e depois, pelo mesmo caminho; a tabela está no [banco de provas](../banco-de-provas/processo-e-ci-2026-11-26/README.md). Falta medir o tempo das verificações no CI depois da separação, que só aparece nos envios seguintes.

No mesmo dia a pessoa aceitou que, no envio que não toca o núcleo nem o formato salvo, os testes rápidos, a montagem do site e a conferência dos dossiês fiquem só no CI: "Sim, pode fazer assim" (por: brigsd, 2026-12-17).

O tempo do CI antes e depois da separação por risco, lido pela API (`actions/runs?head_sha=`, da criação à última atualização da execução do CI), ficou no mesmo patamar, como se esperava, porque o CI roda a bateria inteira em todo envio: antes, 15,6 min em 7fa722a55 e 13,1 min em f5f7ae03b; depois, 14,4 min em 1baa4d2b0, 18,2 min em ff8b95700, 14,4 min em d8e91ec60 e 15,5 min em 45b9d4781. O ganho da fatia 6 é só local, de mais de 600 s para 3 a 4 s no envio sem risco.

A revisão adversarial final apontou que o código compartilhado das famílias (259 arquivos com os das extensões, como a geometria da mola) contava como envio sem risco, e a pessoa decidiu: "Sim, pode incluir o código das famílias" (por: brigsd, 2026-12-17). `procedural/familias/` inteiro passou a contar como formato salvo em `tools/gates/risco.mjs`, com teste; e logo depois as extensões, `procedural/extensoes/`: "Sim, pode incluir as extensões também" (por: brigsd, 2026-12-17).

## Fechamento

Concluído em 2026-12-17. As seis fatias entraram: o limite de planos com o campo Núcleo e o `--ajuda` do mapa; o navegador em cache e o teto de tempo como aviso no CI, inclusive o do custo de importar a receita; a junção que tenta de novo e o mapa fora do caminho dos conflitos; a conferência do território e as réguas de texto; o link trocado pelo encerramento aceito como gerado; e a separação por risco, em que `npm run gates` roda só as conferências rápidas (3 a 4 s, contra mais de 600 s) quando o envio não toca o núcleo nem o formato salvo, que pelas decisões da pessoa são as receitas, as montagens, os schemas de pacote, o contrato gerado e o código das famílias e das extensões. O gate de saída 1 está nos testes de cada mudança, nos dois sentidos. O gate de saída 2 fechou com dez envios seguidos sem vermelho falso, de cc33e4b33 a 30bc2a934, contados no [banco de provas](../banco-de-provas/processo-e-ci-2026-11-26/README.md). No gate 3, a revisão adversarial final não deixou bloqueio (o achado do código de família virou decisão da pessoa, o da pendência no backlog estava lá, e o tempo do CI foi medido); o CI ficou verde, e a bateria inteira local deu 32 de 38 verdes e 5 ao CI, com um só vermelho, o custo de importar a lataria do carro quadrado (23,2 s contra 12 s nesta máquina), que a pessoa mandou anotar como pendência do carro no `BACKLOG.md` e que no CI só avisa. A guarda da peça comum lenta do `acervo-real` também ficou no backlog. A pessoa criou em 2026-12-17 a regra de proteção da main no GitHub, e a junção automática passa por ela.
