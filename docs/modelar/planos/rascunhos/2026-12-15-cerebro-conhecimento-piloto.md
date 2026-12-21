# Cérebro, plano 4: piloto do Conhecimento em nós

**Estado:** cancelado

**Núcleo:** não

**Território:** a declarar ao ativar. Previsto: os documentos de prancha e contorno (`docs/modelar/guias/` e `docs/modelar/usar/` que tratam deles, nomeados na ativação), a consulta por assunto no `comecar`, os gates de duplicata, órfão e revisão em `tools/mapa/`, `.gitignore` e `docs/modelar/banco-de-provas/cerebro-conhecimento-2026-12-15/`.

**Responsável:** a definir

**Repositório e base:** este repositório, depois do plano 1 do Cérebro, cujo formato de cabeçalho e índice ele reutiliza. Pode correr em paralelo ao plano 3.

## Problema observado

O conhecimento de experiência está espalhado em 97 pastas do banco de provas, 698 atritos em 154 registros de rodada, o backlog e a crônica dos encerrados. Os 342 documentos de `docs/` têm links e gates de link, mas nenhum declara tipo, assunto nem vigência, e o Roteador não consegue servir só o vigente de um assunto.

## Resultado

Os documentos do assunto piloto (prancha e contorno, recém reorganizados) ganham o cabeçalho do plano 1 e entram no índice único. O Roteador consulta por assunto, estendendo a busca por título do `buscarTopico` aos campos do cabeçalho, e serve o vigente nos roteiros de trabalho e o encerrado só em `pesquisar`. A pasta do repositório fica pronta para ser aberta no Obsidian: links Markdown relativos e `.obsidian/` no `.gitignore`, sem cofre paralelo. O cabeçalho YAML convive com a linha `**Estado:**` dos planos, que `planos.mjs` continua lendo.

## Filtro Agent-First

- Formato e índice: USAR DIRETO o do plano 1.
- Busca: ENVOLVER `buscarTopico`. Sem embeddings nem grafo à parte: o cabeçalho com `substitui` e `apoia-se em`, mais os links, já é o grafo, e o resultado continua reexecutável.

## Incluído

- O cabeçalho nos documentos do assunto, a consulta e três gates: duplicata (dois nós vigentes do mesmo tipo e assunto sem relação), órfão (nó vigente fora de roteiro e de assunto) e revisão (nó cuja ferramenta citada mudou a ajuda ou o contrato depois da última conferência dele).

## Excluído

- Migrar todos os documentos, que vem depois do piloto.
- Cofre do Obsidian separado do repositório.

## Gate de saída

1. Três perguntas de pesquisa do assunto, com gabarito escrito antes, respondidas certo em cinco execuções por lado, lendo ao menos 30% menos bytes na mediana que hoje.
2. Os três gates reprovam o defeito plantado e passam a árvore em dia.
3. A pessoa abre a pasta no Obsidian e edita um nó com os gates verdes.
4. CI verde até a main.

## Fatias

1. Cabeçalho nos documentos do assunto.
2. Consulta e gates.
3. Medida e fechamento.

## Riscos e parada

Parar se o cabeçalho exigir manutenção à mão além do texto e dos campos declarados, ou se o gate de revisão acusar nós sem defeito real.

## Fechamento

Cancelado em 21 de dezembro de 2026 por decisão da pessoa, que aprovou outro rumo para o Cérebro: "Sim, aprovo" (por: brigsd, 2026-12-21), sobre o documento "Cérebro por revelação progressiva". O rumo novo é o plano [Cérebro por etapa e técnica](2026-12-21-cerebro-por-etapa-e-tecnica.md), sem medição contínua nem bateria agendada.
