# Revisão dos planos do Cérebro e do Roteador (2026-12-18)

Revisão independente pedida pela pessoa, guardada como insumo dos rascunhos do [Roteador](../../planos/rascunhos/2026-12-15-cerebro-roteador-serve-a-situacao.md) e da [bateria de tarefas](../../planos/rascunhos/2026-12-15-cerebro-bateria-de-tarefas.md). Recomendação, não decisão: cada ponto se mede quando o plano dele for ativado.
## A ordem

A bateria antes do Roteador está certa, com três ajustes. O registro do que foi servido e lido, hoje na fatia 3 do plano do Roteador, deve subir para o começo da bateria, porque a bateria e o primeiro passo do Garçom dependem dele. O plano dos eixos deve esperar o estudo de caminhos do carro, porque o eixo "rigor" é o que esse estudo mede. E o formato da tarefa da bateria precisa existir antes do estudo de caminhos, ou o carro grava desde já os números no formato de linha da bateria.

## Riscos e lacunas

A bateria pode não enxergar regressão: nos ensaios das instruções curtas, os controles com proibição retirada ficaram inconclusivos em quase todos os arquivos, e com o mesmo texto os passos variaram de 2 a 4 em 4.

A faixa das últimas cinco rodadas tem dois defeitos: uma execução sem mudança cai fora do mínimo e máximo em cerca de um terço das vezes por métrica, o que dispara execuções extras quase sempre e estoura o custo; e a faixa recalculada sozinha absorve a piora lenta.

O gabarito vaza: o trabalho aceito está no repositório e os agentes já leram pranchas de outros objetos achados por busca. O plano não diz o que sai da cópia de ensaio. E a cópia presa a um commit traz o Cérebro antigo; o que se fixa são os insumos, e a execução roda na árvore atual.

Nenhuma das três demandas iniciais é modelagem com modelador e crítico. O carro preenche isso, mas bate em regras do plano (sem modelagem nova nem aprovação nova) e um laço inteiro custa várias vezes o contorno.

O modelo não é registrado: os agentes declaram `model: sonnet`, um apelido, e quando o modelo muda as faixas mudam sem envio nenhum.

O gate do plano do Roteador premia a cegueira: pede 30% menos bytes lidos com os mesmos passos cumpridos, e passo cumprido não é resultado certo. O plano do Conhecimento repete o critério.

O diagnóstico do Roteador pode não ter insumo: as sete transcrições de 2026-12-15 não estão mais na máquina; elas vivem fora do Git e somem com o contêiner.

O gancho de início de sessão não sabe o objeto, então a Situação só pode ser servida onde o objeto já é conhecido.

O bandido contextual não cabe na escala: há 179 registros de rodada no total, 12 em dezembro, e centenas de tarefas por combinação de eixos levariam anos. A recompensa se confunde com a dificuldade do objeto e com a troca de modelo, e uma escolha que depende do histórico quebra o conteúdo determinístico e a comparação da camada 1.

Sobreposições: os planos do Roteador e dos eixos refatoram os mesmos `comecar.mjs` e `pedido-ao-agente.mjs`; haveria cinco registros sem chave comum e três filas do que falta.

## Mecanismos que faltam

Medir que a IA ficou cega, com quatro números tirados da transcrição: situação sem leitura (um campo `sinal` em cada item `sobDemanda` de `roteiros.json`); itens necessários por demanda, servidos e abertos; buscas e código de `tools/` lido antes da primeira escrita; e a atribuição estruturada do defeito no laço, com três valores: a informação não existia, existia e não foi servida, ou foi servida e não foi usada. O segundo valor mede direto a preocupação da pessoa.

Registrar o que foi servido sem custo: colher da transcrição, uma vez no fim do agente e da sessão, um arquivo pequeno por tarefa, com caminhos, bytes e contagens, sem tokens e sem as palavras da pessoa. Definir a unidade "tarefa": id, objeto, roteiro resolvido, hash do Cérebro, modelo, servido, lido, resultado e custo. O mesmo esquema serve à bateria, ao carro e ao Garçom.

Baratear a bateria com uma sonda de preparo: o agente só diz o plano e cada medida que usará, com a origem, e para; custa cerca de um décimo. A execução completa fica para quando a sonda acusa e para o gate de saída. Teto em tokens ponderados.

Disparar as perguntas de prova onde a ferramenta obriga, não no texto do agente. Para o crítico, no `pedido.md` gerado por `vistas:critica`, sem mudar o `critico-visual.md`, com perguntas de comparação ou contagem e uma pergunta-sonda cuja resposta o `descrever` conhece. Para o modelador, a ferramenta responde primeiro: o `--acao` imprime por parte a medida do PLANO, a da prancha e a feita, o modelador declara só a origem do que a ferramenta não rastreou, e o `--registrar` recusa parte sem origem. Pergunta cuja resposta ninguém confere vira ritual.

Impedir que o Roteador esconda a instrução que importa: o aprendizado só move material entre `ler` e `sobDemanda`; invariantes, proibições, corpo de skill, conferências, crítico e aprovação ficam fora do alcance dele; o que não foi servido continua listado; promover é barato e rebaixar exige bateria com resultado não inferior; sem eixo de rigor declarado vale o completo, e o leve só entra pelas palavras da pessoa.

Um Garçom que cabe na escala: aprende com o sinal denso (leituras e buscas, milhares por mês) e valida com o raro (resultado). Um relatório `npm run garcom` lista o servido nunca aberto, o aberto nunca servido, as situações sem leitura e as buscas repetidas, e cada item vira proposta aprovada pela pessoa e conferida pela bateria.

## Mudanças propostas por plano

Bateria: fatia 0 com a linha da tarefa e a colheita por transcrição; a sonda como camada intermediária; âncora congelada por demanda ao lado da faixa móvel; modelo em cada linha; regra de decisão escrita antes de rodar; o que sai da cópia declarado; insumos fixados no lugar do commit; três defeitos plantados de tipos diferentes; a demanda de modelagem em tamanho fixo (uma parte com PLANO pronto e uma rodada, pontuada pela distância ao carro aprovado).

Roteador: a Situação servida pelo `--acao` e pelo `npm run pedido --objeto`; resultado contra o gabarito e taxa de situação sem leitura como guarda no gate; confirmar as transcrições antes de ativar; o Garçom num rascunho próprio e as perguntas de prova nas ferramentas do laço.

Eixos: começar com dois eixos, os que o carro provar; triagem como eco dos eixos declarados; a bateria no lugar da execução única; a licença de rigor leve por família, conquistada por aprovações seguidas no rigor completo, como a forma medida de "menos burocracia depois".

Conhecimento: as três perguntas viram demandas de pesquisa da bateria; resposta certa e itens necessários no lugar do critério de bytes; registrar que o piloto não toca os 698 atritos.

## As 5 recomendações de maior impacto

1. Definir agora a linha da tarefa e a colheita por transcrição, e fazer o carro gravar nesse formato desde o plano ativo.
2. Medir a cegueira com os quatro números e pô-los como guarda em todo gate que hoje premia ler menos.
3. Redimensionar a bateria: sonda de preparo, âncora congelada, modelo gravado, cópia sem o gabarito e defeitos plantados de três tipos.
4. Fazer as perguntas de prova como tabela de medidas com origem, gerada e conferida pela ferramenta, e como bloco do pedido do crítico, testadas no estudo do carro.
5. Trocar o bandido contextual por um Garçom de propostas permanentes sobre o sinal de leitura, com limites escritos.
