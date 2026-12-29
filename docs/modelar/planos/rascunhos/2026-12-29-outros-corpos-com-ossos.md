# Outros corpos com ossos: da ossada ao dragão

**Estado:** rascunho

**Núcleo:** não

**Tipo:** raiz

**Território:** nenhum. Este plano não muda código; ele gera planos filhos, um ativo por vez, e cada um declara o próprio território.

**Responsável:** a IA da sessão escreve e conduz os filhos. A pessoa pediu a linha em 2026-12-29 e autorizou criar e gerir os planos; ela analisa as formas quando quiser.

**Repositório e base:** este repositório, sobre `a2725e7cb`. Irmão do [motor de pessoas](2026-12-26-motor-de-pessoas.md), que vem antes.

## Este plano não se ativa

O primeiro filho só começa com o humano de referência no gerador. A ossada pode andar ao lado do humano mais detalhado, porque não depende da pele.

## Problema observado

Pedido da pessoa em 2026-12-29: refinar o humano no nível atual, subir de nível, e depois robô humanoide, esqueleto, bípedes e quadrúpedes, reais e de fantasia, em níveis de detalhe diferentes, de maneira organizada e escalável. Um estudo do mesmo dia leu o código com nove agentes, dois propondo sem se ver e dois tentando derrubar. O gerador de tubos já recebe cadeias e seções como dados e não cita osso; o que prende ao humano é a conferência com o esqueleto fixo de 1,80 m, a cabeça, a mão, o molde da imagem e a emenda de tubos, que mede pelos eixos do mundo.

## Resultado

Um corpo novo entra trazendo uma dificuldade só, em pelo menos dois níveis gráficos, pelo mesmo caminho e com as mesmas conferências do humano.

## Invariantes para todos os filhos

- Duas construções: pele por tubos, para o que deforma, e peças presas a ossos, para ossada e robô.
- Nível gráfico, estilo, distância de uso e construção são quatro escolhas separadas.
- Cada corpo com lista de ossos própria é uma família própria, e só ela cita osso ou espécie pelo nome. O goblin tem os ossos da pessoa e entra como ficha dela.
- Uma capacidade só vira ferramenta comum quando dois corpos reais a usam. O código comum só sai da pasta do humano na etapa da ave.
- Palitos parados e andando vêm antes da malha.
- Ficha, esqueleto e clipe aprovados mantêm o sha256. Nada pronto de terceiros entra; fonte publicada entra lida inteira e com a licença conferida.

## A ordem

| Etapa | Corpo | A novidade | Gate próprio |
|---|---|---|---|
| 1 | goblin ou ogro | proporção e cabeça, com os mesmos ossos | nenhuma condição com nome de espécie no código; se a cabeça não couber nas faixas da ficha, passa para depois da 5 |
| 2 | ossada, low poly e médio | peças presas a ossos | três ossos, duas vértebras e um clipe saem em `.glb` sem mudar núcleo nem esqueleto; vão e entrada entre peças medidos no clipe inteiro |
| 3 | robô humanoide, dois níveis | placas, folgas e acabamento por lista | a ossada mantém o sha256; folga igual nos dois níveis |
| 4 | ave corredora, low poly e médio | perna de animal | antes, um ensaio descartável de quadrúpede lista o que ainda supõe humano; a separação do código comum vai num envio só dela, com sha256 igual |
| 5 | réptil em pé | cauda | número de dedos e de ossos da cauda é só dado; a cauda não entra na perna nem no chão |
| 6 | lobo, depois cavalo | quatro apoios, escápula e marchas | o cavalo sai mudando dados e casco; um terceiro quadrúpede sai só por ficha |
| 7 | combinações de fantasia | muitas pernas e, por último, asa com membrana | cada criatura declara a novidade e a conta de ossos; a membrana passa antes por ensaio próprio |

O humano no nível médio, de 7.000 a 14.000 triângulos, é do [motor de pessoas](2026-12-26-motor-de-pessoas.md) e vem antes da etapa 2. O nível alto entra por tipo de corpo, depois de a pessoa preferir o médio às cegas.

## Como entra uma criatura

1. Escrever em uma linha a novidade em relação a um corpo pronto; se forem duas, fazer antes a que traz só uma.
2. Escolher a construção e conferir se a lista de ossos já existe. Osso novo traz a conta contra os tetos: 32 no núcleo, 60 no computador, 30 na web e 24 no celular.
3. Parado e andar em palitos.
4. Família com perfis, faixas, exceções com motivo e perguntas ao crítico, que `npm run lugar` imprime.
5. Conferências gerais em todas as posturas e clipes, com um defeito plantado por medida nova.
6. Crítico que não construiu; cada achado vira medida, opção ou instrução.
7. Low poly, depois o segundo nível, e as tentativas no banco de provas.

## Documentação que cada etapa entrega

A etapa fecha com as tentativas registradas, o dado ou guia atualizado e uma frase dizendo que ferramenta, medida ou instrução mudou. O que um tipo faz mora no `familia.json` dele. A partir da ossada, uma página gerada lista tipos, níveis e o que foi aprovado. O guia de corpo se divide em geral e humano na etapa 4, e uma skill só serve a todas as criaturas a partir da 6. Não se escreve guia, skill nem crítico por espécie.

## Filtro Agent-First

USAR DIRETO o gerador de tubos, o peso por osso do núcleo, o exportador e as medidas de deformação. ENVOLVER a medida de contato entre sólidos para ossada e robô. ADIAR um formato de partes combináveis, até corpos reais o pedirem.

## Incluído

- escrever os filhos, um por vez, e manter esta ordem;
- pedir em `FAMILIAS-DE-OBJETOS.md` a exceção de cada tipo quando o gerador dele existir.

## Excluído

- código de criatura antes do humano de referência;
- pelo em fios, tentáculo, voo, nado, escada e rosto animado;
- subir o teto de 32 ossos antes de um corpo aprovado passar dele;
- descongelar o robô de montagem mecânica: o robô daqui é personagem de jogo.

## Gate de saída

1. As etapas 1 a 6 fecharam com o próprio gate, ou a pessoa cancelou o que sobrou.
2. Um corpo novo de tipo existente sai só por dados em até 3 rodadas, por uma sessão nova com a skill.

## Fatias

1. Este plano escrito, com a ordem.
2. Filho da ossada escrito quando o humano de referência entrar no gerador; os demais, um a um.

## Riscos e parada

- O humano não fecha e tudo espera: com a mesma junta reprovada em três rodadas, as duas melhores versões vão à pessoa, e a ossada anda ao lado.
- São suposições por ensaiar: a ossada sair só com peso por osso, a vértebra dividida entre dois ossos vizinhos e a emenda falhar em membro vertical. Cada uma tem prova na etapa em que decide algo.
- Generalidade antes da hora: se uma opção geral só tiver um uso ao fim da etapa, ela volta para a família.

## Fechamento

Preencher ao concluir ou cancelar.
