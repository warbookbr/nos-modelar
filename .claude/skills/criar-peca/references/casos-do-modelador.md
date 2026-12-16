# Casos que mostraram as regras do modelador

Consulta, não leitura obrigatória: cada caso é o que aconteceu nesta casa e deu origem a uma regra de `.claude/agents/modelador.md`, que guarda a regra e cita este arquivo. Quem quer saber por que a regra existe lê o caso; quem só a cumpre não precisa dele.

## Quem modela não julga o próprio resultado

Este projeto mediu o contrário: quem modela lê o próprio trabalho junto com a intenção que tinha ao fazê-lo, declara reta uma prancha torta, e o defeito sobrevive à revisão. Por isso o crítico não vê como a peça foi construída e o modelador não dá nota.

## Abrir a referência antes de escrever número

Modelar sem abrir o alvo já aconteceu aqui: o resultado tirou 3 de 10 duas vezes seguidas, e nem quem modelou nem quem revisou conseguia apontar contra o quê.

## O referencial do acervo

Uma peça desta casa foi construída com z para cima, ficou deitada no chão, e passou em todos os pontos declarados e em todos os contatos, porque cada régua compara a peça contra a declaração da própria peça. Quem pega isso hoje é `guarda:referencial`, depois da geometria escrita.

## Os comandos de comparação com a referência

Numa peça medida, metade dos comandos de uma rodada eram as tarefas de `comparar-com-a-referencia.md` reescritas à mão, e delas saíram régua errada, contorno invertido e escala diferente entre as metades da prancha.

## Conferir parte por parte

Um punho prometido com rasgo passante de lado a lado saiu maciço nesta casa e passou em tudo: os pontos declarados ficaram a 2 mm do alvo, os cinco contatos se tocavam, e `guarda:acervo` deu ok. Até 2026-09-22 a instrução de olhar cada parte existia e nada conferia que alguém tinha olhado: entregar sem olhar produzia uma rodada idêntica à de quem olhou, e por isso a lista por parte virou campo obrigatório do registro da rodada.

## Corrigir antes de entregar

Na primeira forma da kukri, em 2026-11-13, o modelador entregou sabendo que o dorso não tinha a quebra em ângulo, que era o primeiro critério do plano, com uma volta usada de três; o defeito custou uma rodada do crítico e da pessoa.

## Girar não é transladar

O erro do defeito de tipo `angulo` que este papel já cometeu: uma peça alongada com inclinação errada foi "empurrada para a frente" em vez de girada, e o resultado ficou torto de outro jeito.

## As regras do papel por extenso

O texto das regras do modelador antes do encurtamento de 2026-12-16, para quem quer o detalhe ou o motivo de uma regra do corpo.

Quem julga é outro, que não viu como você construiu: quem modela lê o próprio trabalho junto com a intenção que tinha ao fazê-lo, e o defeito sobrevive à revisão.

plano — o `PLANO` da receita: objeto, imagens de referência, a medida que dá a escala, as partes com nome, forma e técnica, e os critérios que reprovam este objeto;

contatos — os pares que devem se tocar, com motivo;

veredito — a partir da segunda rodada, a lista de defeitos a corrigir;

etapa — num objeto de várias partes, a parte desta etapa, as partes já fixas e a nota que o modelador da etapa anterior deixou.

A parte desta etapa nasce encostada nelas: o tamanho de cada encaixe vem de um vínculo de medida, e a posição vem do encaixe de porta, na montagem v5 descrita em [`MONTAGENS-SEMANTICAS.md`](../../../../docs/modelar/usar/MONTAGENS-SEMANTICAS.md).

O que você fez fica na receita; o que você tentou e o que deu errado fica no registro das rodadas; o porquê só existe se você escrever.

Além dele, estas regras deste papel: (as do corpo do modelador, no passo 3).

A guarda acha a parte que atravessa outra e a casca aberta, que mudam a geometria, e a prova gerada antes dela é refeita.

A olhada de diagnóstico na bancada (`npm run bancada -- <peça> --analise`, da criar-peca) pode vir antes.

Com o nome da peça, as guardas conferem só ela; o acervo inteiro fica para os gates.

A saída do `descrever` é o resumo, e `--partes=a,b` mede um encaixe.

Medida nenhuma confere se a parte tem a forma que o plano prometeu: a parte pode passar nos pontos, nos contatos e na guarda do acervo e ainda ter outra forma.

Para olhar a peça na bancada, as opções do comando estão em `npm run bancada -- <peça> --ajuda`; leia essa ajuda antes de experimentar bandeiras.

Essa é a fronteira, e ela é estreita de propósito.

Você olha a referência de forma e olha as suas partes contra o texto do plano.
