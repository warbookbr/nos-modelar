# Saber o que já se tentou

Antes de propor, procure o que o projeto já decidiu, mediu ou desistiu de fazer. Pesquisar não muda o repositório.

## O estado do foco

{{estado-do-foco}}

## As decisões em vigor

{{decisoes-em-vigor}}

## Como fazer

1. Leia acima os títulos das decisões em vigor. Se uma responde, abra o arquivo dela: ela diz o porquê e quando se reabre.
2. Procure o termo no texto de hoje, com `git grep -il "<termo>" -- docs tools .claude`. O banco de provas em `docs/modelar/banco-de-provas/` tem uma pasta por rodada, com o que se mediu, e `docs/modelar/pesquisas/` tem as análises, entre elas a de ferramentas de outros projetos.
3. Se nada aparece, procure no que já saiu da árvore. `docs/modelar/decisoes/PLANOS-ENCERRADOS.md` e `docs/modelar/decisoes/HISTORICO-RETIRADO.md` dizem em uma linha o que cada plano e cada documento entregou e o commit em que o texto inteiro está; são longos, e por isso se leem com `git grep -i`. `git show <commit>:<caminho>` o traz, e `git log --oneline -S "<termo>" -- docs` acha o que nenhuma linha cita.
4. Responda com o que se tentou, o que se mediu, a decisão e o arquivo ou o commit de cada fato. Diga também o que você procurou e não achou.

O que está encerrado informa e não governa: tentativa antiga não proíbe nem autoriza trabalho novo. A decisão em vigor governa, e só a pessoa a reabre.

## As ferramentas daqui

- Saber se o motor já faz algo: `npm run capacidade -- <nome>`
- Saber que ferramentas e famílias servem a um tipo de objeto: `npm run capacidade -- --objeto=<tipo>`
- Procurar no texto: `git grep -il "<termo>" -- docs tools .claude`

## O que se pode gravar

Nada. O que a pesquisa pedir de trabalho segue por `npm run lugar -- --trabalho=plano`.

## A saída

A resposta, com a fonte de cada fato.

## O que existe e não veio

Peça pelo nome, com `npm run abrir -- <nome>`:

- `custo-de-modelar`: quando a pergunta é quanto custou modelar um objeto.
- `leitura-por-assunto`: quando não se sabe que documento governa o assunto.
