---
name: auditar-montagem
description: Auditar uma montagem persistida do Modelar por contexto semântico, relações, impacto de revalidação e vistas visuais. Use quando a tarefa envolver composição de peças, submontagens, encaixes, dependências ou revisão de um conjunto.
tipo: skill
assuntos: [montagem, auditoria]
vigencia: vigente
substitui: []
apoia-se: []
abertura: ficha
---

# Auditar montagem

Esta skill audita o estado existente e não constrói: construir parte por parte é o laço de [`laco-de-modelagem`](../laco-de-modelagem/SKILL.md). Leia `docs/modelar/usar/MONTAGENS-SEMANTICAS.md` antes de julgar se uma montagem está certa.

## Regras

- Não trate `caixaMundo` como prova de colisão, contato ou folga.
- Imagem não substitui relação mensurável nem prova global. Saída existente não deve ser sobrescrita. Não use a frontal como substituta silenciosa do verso.
- Não marque como resolvido somente porque uma imagem nova existe; compare o defeito declarado.
- Uma relação local satisfeita não torna a montagem globalmente válida; registre sempre os limites atuais.
- A expectativa é declarada antes de medir, e declarar depois de ver a reprovação é calar o defeito. Não chame isso de solver, folga universal, movimento ou aprovação completa.
- Consulta interna nunca vira passe global: reporte `paresOmitidosPorFoco`.
- Duas poses estáticas não provam folga em toda a trajetória; sem varredura, registre essa ausência em vez de inferir movimento livre.
- Não use índice de array, UUID ou caminho local como identidade pública.

## Passos

1. Abra `references/descrever.md` e rode `npm run descrever:montagem:persistida -- --arquivo=<montagem.json> --raiz-montagens=<pasta> --raiz-pecas=<pasta>`; confirme IDs, caminhos, instâncias, poses, caixas, partes, portas e relações.
2. `npm run olhar:montagem` com as mesmas raízes, `--saida=<pasta nova>` e `--vistas=isometrica,direita`, até quatro vistas por chamada. Leia os PNGs e registre montagem, vista, instâncias visíveis e enquadramento.
3. Montagem v5 por etapas: abra `references/revalidar.md` e rode `npm run etapas -- <montagem.json> --auditar`, o único comando que mede o apoio no chão.
4. Para um alvo alterado, derive o roteiro de revalidação e separe relações diretas, indiretas, executáveis e pendências fora de cobertura. Alteração na definição reutilizada lista todos os `consumidoresDefinicao` da raiz, e a limitação de usos fora da raiz continua obrigatória.
5. Registre para cada par `interpenetram`, `encostam`, `separadas` ou `inconclusivo`, o método, as expectativas e a cobertura. O par que se toca fora das expectativas declaradas reprova; `inconclusivo`, foco parcial ou vista indisponível deixam a revisão incompleta.
6. Achado que precisa sobreviver a outra execução vai em `mecanifica.achados-critica-visual` v1 e se reexecuta após a correção.
7. Rode `npm run gates`.

## MCP

Com `MODELAR_CATALOGO_MONTAGENS`, descubra montagens por `mecanifica://montagens`, só por IDs semânticos, com `descrever_montagem`, `planejar_revalidacao_montagem`, `catalogar_montagens`, `renderizar_montagem` e `revisar_montagem`. O cliente não fornece caminhos locais ao MCP. O perfil padrão é somente leitura; o `autoria` só habilitado pelo host, na sequência observação → plano → inspeção → aplicação, e isso não é veto permanente ao MCP.

## Relato

Separe fatos estruturais, medidas, observações visuais e inferências. Informe o caminho semântico afetado, a relação que falhou, o alcance do impacto e o que ficou fora da verificação.

## Apoios

- `references/revalidar.md`: também para peças soltas numa cena, por `npm run conferir:cena`.
- `references/achados-e-mcp.md`: ao escrever um achado `achados-critica-visual` ou usar o perfil `autoria`.
