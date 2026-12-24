# Revalidar o impacto, auditar as interseções e comparar poses

Apoio da skill `auditar-montagem`. Abra ao rodar `etapas` com `--auditar` ou `planejado`.

## O planejador

Quando a alteração é na definição reutilizada e não em uma ocorrência, use `{tipo:'peca'|'montagem', ref}` no planejador. A resposta precisa listar todos os `consumidoresDefinicao` da raiz; planejar apenas a primeira ocorrência deixa as demais instâncias sem revalidação. Uma relação local satisfeita não torna a montagem globalmente válida; registre sempre os limites atuais, inclusive quando colisão global e dependências indiretas não foram verificadas.

## Os pares

`descrever_montagem` só fornece contexto estrutural. `revisar_montagem`, quando disponível, também audita pares de peças-folha por contenção e malha. O par que se toca fora das expectativas declaradas reprova a revisão, e o par declarado deixa de reprovar mas continua listado no relatório; `inconclusivo`, foco parcial ou vista indisponível deixam-na incompleta.

No serviço local, foco `incidente` testa o alvo contra toda a raiz; foco `interno` testa apenas pares cujos dois lados estão dentro da subárvore. Use o segundo para inspecionar um subconjunto grande sem receber todos os vizinhos, mas reporte `paresOmitidosPorFoco`: consulta interna nunca vira passe global.

## A montagem por etapas

Para uma montagem v5 construída por etapas, que ainda não está publicada, `npm run etapas -- <montagem.json> --auditar` resolve as etapas que já têm geometria e roda a mesma auditoria de interseções, com a profundidade de cada invasão, mais o apoio no chão quando a montagem declara `apoioNoChao`; o formato, as saídas e os limites estão em [`AUDITORIA-DA-MONTAGEM.md`](../../../../docs/modelar/usar/AUDITORIA-DA-MONTAGEM.md).

## Peças soltas postas numa cena

Para peças exportadas e postas lado a lado, sem montagem persistida, `npm run conferir:cena -- <cena.json>` acusa o que só a imagem do conjunto mostra: peça que tapa outra na câmera, pisos no mesmo plano, faixa livre ocupada, apoio que não acontece e peça dentro de outra. Ele mede por caixa girada; o contato exato continua na auditoria acima. O formato e um exemplo estão em [conferências de cena](../../../../docs/modelar/banco-de-provas/conferencias-de-cena-2026-12-24/README.md).

## Poses

Para comparar poses, prefira alterações compactas endereçadas pelo id da instância e pelo campo inteiro `pose.rotacao`/`pose.deslocamento`. Audite cada estado separadamente.

## Os gates e o diário

`npm run gates` roda todos e relata todos numa execução, com saída não-zero se algum falhar. Se a auditoria custou mais rodadas do que devia, `npm run diario` mostra onde — as ferramentas registram sozinhas, sem você relatar nada.
