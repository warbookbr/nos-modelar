# Planos do Modelar

## Estado

**Planos ativos:**

1. [Corpo e rosto por nível](2026-12-26-corpo-por-nivel.md), com o humano de referência como fatia em curso. Território: a família de corpos, as ferramentas dela, a lista de testes lentos, a skill e o guia de corpo e o banco de provas.
2. [Contrato da pessoa e lote de prova](2026-12-26-contrato-da-pessoa.md). Território: a pasta dos formatos da pessoa, as ferramentas e os corpos de prova dela e o banco de provas do motor de pessoas.
3. [Pacote pronto para o jogo](2026-12-26-pacote-para-o-jogo.md). Território: o módulo e a ferramenta do pacote e o banco de provas dele.
4. [Movimento de pessoa viva](2026-12-29-movimento-de-pessoa-viva.md). Território: os movimentos, o módulo e a ferramenta deles e o banco de provas.
5. [Robô humanoide](2026-12-29-robo-humanoide.md). Território: a família do robô, a ferramenta dela e o banco de provas.
6. [O gerador de carro faz lataria de chapa curva](2026-12-27-lataria-curva-no-gerador-de-carro.md). Território: a família do carro low poly, a skill dela e o banco de provas.

A lista está em ordem de prioridade. A ordem desempata quando dois planos precisam do mesmo arquivo: o de menor prioridade espera ou pede à pessoa que mude o território.


Em rascunho: [exportar a receita para o nos](rascunhos/2026-12-21-exportar-receita-para-o-nos.md), pausado com a fatia 1 feita, à espera da Fase 3 do `nos`. [motor de pessoas](rascunhos/2026-12-26-motor-de-pessoas.md), o plano-raiz do corpo, do esqueleto, da roupa e do pacote, aprovado pela pessoa. [outros corpos com ossos](rascunhos/2026-12-29-outros-corpos-com-ossos.md), a raiz da ossada, do robô, dos bípedes e dos quadrúpedes; o robô já está ativo, e o resto começa depois do humano de referência. [gerador de roupa](rascunhos/2026-12-26-gerador-de-roupa.md), que espera o corpo sem roupa do plano C do motor. [entrega por guia](rascunhos/2026-12-14-entrega-por-guia.md), o contrato de variantes intercambiáveis e os limites e termos lidos do guia do destino. [acabamento de hard surface](rascunhos/2026-11-25-acabamento-hard-surface.md), o chanfro e o arredondamento em qualquer aresta, as linhas de painel e os recortes na casca; espera a decisão da pessoa sobre G1 ou G2 (o atuador e o elo já fecharam). [curva paralela na rede](rascunhos/2026-11-22-curva-paralela-na-rede.md), os anéis de curvas em volta de um vão gerados pela rede; ativa-se depois do G2, que usa o mesmo arquivo. [Prancha menos manual](rascunhos/2026-11-14-prancha-menos-manual.md), o desvio da prancha contra o contorno da imagem, a leitura combinada num comando e o que ficou fora do esqueleto; espera o fechamento da leitura por partes. [O lado Modelar da mecatrônica](rascunhos/2026-11-16-eletronica-no-modelar.md), plano-raiz que não se ativa: gera os dois planos da parte do Modelar na simulação que mora no nos-mecatronica. Dele saíram a família de componentes eletrônicos e a ponte com a mecatrônica. [objetos de cenário](rascunhos/2027-01-02-objetos-de-cenario.md), o plano-raiz que traz à main, por famílias e em nove levas, os 271 objetos do ramo `claude/kit-casa-japonesa`. [conteúdo e luz](rascunhos/2027-01-02-conteudo-e-luz.md), a primeira leva dele, que espera a aprovação da pessoa e uma vaga. 

Plano concluído ou cancelado não fica nesta pasta. Ao fechar, o plano tem o Fechamento preenchido, ganha uma linha em [`PLANOS-ENCERRADOS.md`](../decisoes/PLANOS-ENCERRADOS.md) com o que entregou e o commit em que o texto inteiro está, e sai da árvore, tudo por `npm run planos:encerrar -- <arquivo> --linha="<o que entregou>"`; quem entrega uma capacidade, num plano ou fora dele, tira do [backlog](BACKLOG.md) o item que ela resolve e atualiza o estado dela em [`ferramentas-por-objeto.json`](../ferramentas-por-objeto.json) no mesmo envio; a decisão que continua valendo vira registro em [`decisoes/registros/`](../decisoes/README.md). Os congelados que ainda contam têm pasta própria em [`congelados/`](congelados/README.md).

## Programas

| Programa | Painel | Execução atual |
|---|---|---|
| MCP para agentes | [`mcp/INDEX.md`](mcp/INDEX.md) | leitura, autoria de montagem e receita declarativa opt-in aprovadas |

O painel de programa acompanha dependências e resultados, mas não conta como
plano executivo ativo. A história das fatias do MCP, inclusive a autoria
controlada interrompida no PR #25, está no próprio painel.

## Contrato de plano

Todo plano curto deve declarar (e um número de tempo ou de tamanho citado no problema traz a data e o commit da medida, ou é remedido ao ativar: o plano do laço de modelagem citou 105 s de uma medida de oito dias antes, e a ação já levava 30 s):

1. objetivo verificável e fora de ambiguidade;
2. hipótese ou pergunta que justifica o trabalho;
3. arquivos e identidades em escopo;
4. invariantes que não podem mudar;
5. gates e evidências esperadas;
6. limites e itens explicitamente fora;
7. resultado, decisão e caminho de encerramento.

Um plano-raiz declara `**Tipo:** raiz` abaixo do Estado: ele só gera outros planos, não tem implementação e não passa a `pronto` nem a `ativo`, o que `npm run planos:check` recusa.

Estados aceitos nos planos executivos datados: `rascunho`, `pronto`, `ativo`,
`concluído` e `cancelado`. Até 6 planos podem estar `ativo` ao mesmo tempo, cada um com território declarado (seção abaixo); eram 5 até 2026-11-10, quando duas sessões em paralelo abriram cada uma um plano sobre a mesma base e a pessoa deixou a decisão com quem conduzia. Desde 2026-11-26, por decisão da pessoa, até 3 planos a mais podem estar ativos se forem de ajuste ou melhoria do núcleo: todo plano em `rascunho`, `pronto` ou `ativo` declara `**Núcleo:** sim` ou `**Núcleo:** não` abaixo do Estado, e no plano ativo o campo é conferido contra o território (sim pede um caminho em `procedural/nucleo/`, e um caminho lá pede sim).

Um backlog, programa ou linha candidata não autoriza implementação automática.
Um plano só fica ativo quando tem objetivo, escopo, gates, território, critério de
saída e encerramento registrado. Cada plano ativo tem o seu gate de saída e fecha sozinho.

## Território dos planos ativos

Todo plano `ativo` declara, logo abaixo do Estado, uma linha `**Território:**` com os caminhos que ele muda, cada um entre crases e separados por vírgula: pasta terminada em `/` ou arquivo. Um plano ativo que só espera a aprovação da pessoa declara `**Território:** nenhum (aguarda aprovação)`.

Dois planos ativos não podem ter território sobreposto: há sobreposição quando um caminho é igual ao outro ou é a pasta que o contém. Ficam fora dessa regra os caminhos compartilhados por todos, que estão na lista `CAMINHOS_COMPARTILHADOS` de [`tools/mapa/planos.mjs`](../../../tools/mapa/planos.mjs), a única cópia dessa lista. Quando dois planos precisarem do mesmo arquivo, vale a ordem de prioridade da lista de planos ativos acima: o de menor prioridade espera ou pede à pessoa que mude o território.

O envio também é conferido contra o território, por `npm run territorio:check` (nos gates e no CI): cada arquivo mudado desde a base comum com a main pertence a um plano ativo (no fim do envio ou na base), a um caminho compartilhado ou a um arquivo gerado. O defeito pontual que fica fora se declara num commit do envio, que não seja de junção, com a linha `Fora-do-territorio: <arquivo>, <motivo>`; uma pasta só se declara quando o envio cria todos os arquivos dela.

## O que o gate exige

`npm run planos:check` lê todos os planos desta pasta e das subpastas. Cada plano precisa declarar `**Estado:**` com um dos estados da lista acima ou `congelado`, e ter no máximo 300 linhas. Um plano `ativo` mora na raiz desta pasta, e o de `rascunho` ou `pronto` mora em `rascunhos/` e precisa de link neste índice; por decisão da pessoa em 2026-12-18, a raiz mostra só o que está em andamento. Ativar um rascunho é trazê-lo para a raiz com `git mv`, e o rascunho cancelado se encerra de dentro de `rascunhos/`. O gate reprova mais de 6 planos `ativo` fora do núcleo e mais de 9 no total, plano ativo sem a linha `**Território:**` e territórios sobrepostos, dizendo os dois planos e o caminho em comum. Este índice precisa da declaração `**Planos ativos:**` com a lista dos planos ativos, cada um com o nome do arquivo num link, ou `nenhum.` quando não houver plano ativo, e a lista precisa conter exatamente os planos `ativo`. O mesmo comando confere que o README.md da raiz (parágrafo "Planos ativos:"), o `docs/modelar/INDEX.md` (linha "- Planos ativos:") e este índice apontam os mesmos planos ativos, ou todos nenhum.
