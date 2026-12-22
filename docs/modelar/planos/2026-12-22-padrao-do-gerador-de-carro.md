# Padrão do gerador de carro: as escolhas do carro de base

**Estado:** concluído

**Núcleo:** não

**Território:** `procedural/familias/carro-lowpoly/`, `docs/modelar/banco-de-provas/padrao-do-gerador-de-carro-2026-12-22/`

**Responsável:** a IA da sessão conduz; a pessoa aprovou o plano: "sim, aprovo e pode abrir o plano curto" (por: brigsd, 2026-12-22), em resposta a tornar as escolhas do carro de base o padrão do gerador de carros.

**Repositório e base:** este repositório, depois de `2302af9eb`.

## Problema observado

Os padrões da família `carro-lowpoly` são as opções de antes das escolhas da pessoa: ombro duplo, teto de três faces, porta-malas com quebra, vidros até o teto, sem para-choque, fresta, luzes nem calota. O carro de base escolhe outra coisa em onze opções, na `TABELA` da receita dele. Quem chama a família sem dizer as opções recebe um carro que a pessoa não escolheu, e o aceite dela dos quatro tamanhos, dado sobre o visual do carro de base, não pode assinar o `aprovacao.json`, cujos perfis usam os padrões antigos (medido em 2026-12-22, em `2302af9eb`).

## Resultado

Chamada só com o perfil, a família `carro-lowpoly` devolve o carro que a pessoa aprovou naquele tamanho, e as opções antigas continuam disponíveis por nome.

## Filtro Agent-First

O contrato da família: **USAR DIRETO**. Muda o `padrao` de opções que já existem, sem campo nem operação nova. Quem chama passa a precisar de menos texto para chegar à forma aprovada.

## Incluído

- os padrões das opções no contrato da família iguais aos da `TABELA` do carro de base, e a versão da família subida;
- a camada mecânica do `aprovacao.json` refeita, e a camada da pessoa assinada só se cada perfil der a mesma geometria que ela viu;
- os testes da família que partiam do padrão antigo passam a dizer a opção que provam, sem perder caso;
- os textos que afirmam o padrão antigo corrigidos;
- a tabela de tentativas no banco de provas.

## Excluído

- opção, perfil ou medida nova;
- mudança na forma do carro de base ou de qualquer peça do acervo;
- mudança no núcleo e nas outras famílias.

## Gate de saída

1. as 5 chamadas só com o perfil dão, vértice a vértice e face a face, a mesma geometria das 5 `VARIANTES` da receita do carro de base em `2302af9eb`, provado por teste;
2. o carro de base e as outras peças do acervo com 0 mudança de geometria;
3. cada uma das opções antigas ainda construída por nome, com 0 caso de teste retirado;
4. `familias:check` verde, com 0 extremo de faixa que nenhum perfil constrói;
5. a camada da pessoa assinada nos 5 perfis, com as palavras dela, sobre os hashes da geometria que ela viu.

## Fatias

1. O padrão novo, os testes e a aprovação mecânica.
2. A camada da pessoa, os textos e o fechamento.

## Riscos e parada

O padrão novo pode fazer a varredura recusar extremos que o antigo construía: a faixa não se estreita sem que a pessoa saiba, e o plano para e relata. Para também se algum perfil não der a geometria que ela viu.

## Andamento

Fatia 1, em 2026-12-22: o padrão novo está no contrato (versão 0.2.0), e as 5 chamadas só com o perfil dão a geometria das 5 variantes da receita, por `padrao.test.mjs`. Os testes que partiam do padrão antigo dizem as opções de antes por nome (`opcoes-de-antes.js`), sem caso retirado. O plano parou quando a aprovação reprovou 9 sondas, porque o retorno do para-choque da frente não cabia no carro de frente curta ([tentativas](../banco-de-provas/padrao-do-gerador-de-carro-2026-12-22/TENTATIVAS.md)). Quem conduz decidiu corrigir o retorno: ele começa a 60 mm do nariz quando a ponta do ombro passa dali, sem entrar nos 20 mm do arco, e a restrição `farol-cabe-na-frente` recusa o carro sem lugar para o farol. Nenhuma faixa mudou, e a aprovação passa com 88 sondas (7 recusas) e 270 de escala (43).

Fatia 2, em 2026-12-22: a camada da pessoa está assinada nos 5 perfis e os textos que diziam o padrão antigo foram corrigidos, menos os comentários da receita do carro de base, que não muda aqui e tem a proposta no backlog.

## Fechamento

Concluído em 2026-12-22. Os cinco itens do gate estão cumpridos: as 5 chamadas só com o perfil dão a geometria das 5 variantes que a pessoa viu, a receita do carro de base não mudou, as opções antigas se constroem por nome, `familias:check` passa e a camada da pessoa está assinada. A mudança do padrão mostrou que o para-choque e os faróis falhavam em 9 sondas de extremo, defeito que a varredura não via porque só usa o padrão de cada escolha; o retorno foi corrigido e `extremos-do-padrao.test.mjs` o guarda. Foram ao backlog a varredura com cada opção, o sulco da porta traseira que solta um pedaço em uma combinação rara e os comentários da receita do carro de base.

Devolução ao Cérebro: `procedural/familias/carro-lowpoly/extremos-do-padrao.test.mjs`, `procedural/familias/carro-lowpoly/padrao.test.mjs`, `docs/modelar/contratos/CONTRATO-DA-FAMILIA.md`.
