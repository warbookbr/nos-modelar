# Os modos da bancada e a conferência das juntas

Apoio da skill `auditar-peca`. Abra antes do primeiro `--modo=`, `--par=` ou `conferir:juntas`.

## Auditoria e cores

`--cores` liga a auditoria e pinta uma cor por parte; `--auditoria` sozinho dá o mesmo enquadramento limpo mantendo o material do autor. Em auditoria a imagem perde o cromo da interface, o piso, a grade e a sombra, e a peça passa a ocupar o quadro inteiro.

Peça sempre `--cores` numa peça de mais de uma parte. Sem isso, partes do mesmo material são um borrão só e a junção entre elas é invisível — três peças de aço lado a lado leem como uma. O comando imprime a LEGENDA (`aba=#ebb78e colar=#978eeb …`); use-a para citar a peça pelo nome, nunca pela posição.

Sem `--cores` a captura sai como a pessoa vê a bancada: painel de componentes à esquerda, inspeção à direita, cabeçalho, barra de vistas e rodapé. Nessa imagem a peça fica numa tira estreita no meio, e a sombra no chão já foi lida como geometria. Para leitura humana está certo; para auditar, não.

## Isolar por pergunta

Auditar tudo junto esconde erro estrutural debaixo de detalhe.

Para APROXIMAR numa parte, use `--modo=isolar --focar`. Em `contexto` o enquadramento inclui a montagem inteira de propósito — é o que dá o contexto — então `--focar` ali não aproxima nada, e a imagem volta igual à geral. Quem quer ver de perto pede `isolar`.

Para um ponto da peça, `--mirar=x,y,z --vistas=<vista>` e, para a análise inteira com a caixa em mm, `--analise --zoom=<vista>:mm:x0,y0,z0,x1,y1,z1` (uma carga de página só); `--sem-contatos` quando só se quer a imagem. Provar que uma correção deixou a malha idêntica é `npm run malha:assinatura -- <peça>`, e onde uma crista varia ao longo dela, `npm run crista:regularidade -- <peça>` ([`PARE-E-ANALISE.md`](../../../../docs/modelar/usar/PARE-E-ANALISE.md#olhar-de-perto-sem-recortar-captura)).

| modo | pergunta | o que avaliar |
|---|---|---|
| `isolar` | a superfície está boa? | continuidade, vinco, transição, ondulação |
| `contexto` | cabe e encaixa? | folga, interferência, proporção, alinhamento |
| `par` | este encaixe específico fecha? | contato, coaxialidade, penetração |
| `todas` | lê como o objeto certo? | leitura geral, que não se decide sozinho |

Peça com vizinho nunca é aprovada só em `isolar`: forma impossível passa isolada. Um arco que não comporta a própria roda só aparece em `contexto`.

## Juntas e contato

O comando mede a distância euclidiana normal entre faces opostas e o ângulo de desvio, acusando imediatamente frestas em cunha (`⚠ CUNHA / DESALINHADA`) ou folgas indesejadas (`⚠ FRESTA VISÍVEL`).

## Carregar a peça sem publicar

O catálogo homologado da bancada publicada pode estar vazio — isso é proposital, não defeito. Para carregar a peça sem publicá-la, use a sessão ativa: o procedimento está em [`ATIVACAO-BANCADA-SESSAO-ATIVA.md`](../../../../docs/modelar/usar/ATIVACAO-BANCADA-SESSAO-ATIVA.md).
