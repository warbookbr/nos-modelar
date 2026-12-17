# [ID] — resultado curto

**Estado:** rascunho

**Núcleo:** não

**Território:** a declarar ao ativar o plano: os caminhos que ele muda, entre crases e separados por vírgula (pasta terminada em `/` ou arquivo), ou `nenhum (aguarda aprovação)`. Dois planos ativos não podem ter territórios sobrepostos (regra no README de planos).

**Responsável:** a definir

**Repositório e base:** a definir

## Problema observado

Descreva a evidência reproduzível e a consequência. Aponte para o registro
permanente; não copie um relatório inteiro.

## Resultado

Uma frase verificável dizendo o que passa a ser possível.

## Filtro Agent-First

Aplique `docs/modelar/decisoes/AGENT-FIRST.md` ao recorte. Para cada interface ou
capacidade relevante, registre a decisão **USAR DIRETO**, **ENVOLVER**,
**REFATORAR** ou **ADIAR**, com justificativa curta baseada em intenção, custo de
contexto, determinismo/verificabilidade, diagnóstico, composição e identidade.

Não amplie o plano apenas para corrigir todo atrito encontrado; devolva ao
backlog o que não bloquear o resultado.

## Incluído

- mudança estritamente necessária;
- prova em fixture geral;
- prova em produto somente quando o resultado exigir;
- plano de modelagem (território em `procedural/pecas/`, `procedural/familias/` ou `procedural/nucleo/`): o banco de provas dele entra no território e guarda a tabela de tentativas, preenchida durante o trabalho, no [modelo de tentativas](../banco-de-provas/MODELO-DE-TENTATIVAS.md).

## Excluído

- melhorias próximas que não bloqueiam o resultado;
- migrações ou refatorações sem relação com o gate.

## Gate de saída

1. comportamento mensurável, com o número (o item que fala em medida ou ensaio sem número é recusado no plano ativado depois de 2026-12-17);
2. compatibilidade e determinismo;
3. prova visual quando a mudança afeta leitura visual;
4. testes e documentação proporcionais ao risco;
5. decisão Agent-First registrada para interfaces relevantes.

## Fatias

1. caso que falha ou baseline;
2. menor implementação completa;
3. prova e documentação;
4. fechamento.

## Riscos e parada

Declare o risco que obriga parar, cancelar ou redesenhar antes de ampliar o
escopo.

## Fechamento

Preencher somente ao concluir ou cancelar: estado final, commit/PR, gates,
resultado observado e candidatos devolvidos ao backlog. No plano de modelagem,
leve a lição da tabela de tentativas ao guia da técnica; `npm run planos:check`
recusa o plano de modelagem `concluído` cujo banco de provas não tem a tabela.
O Fechamento traz a linha `Devolução ao Cérebro:` com os caminhos entre crases do que
voltou às instruções, ou `nada` e o motivo; `npm run planos:encerrar` a exige.
