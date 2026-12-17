# Modelar — contrato mínimo

Só o que nenhuma ferramenta confere; a regra que um gate cobra chega como recusa
dele. `npm run comecar -- <roteiro>` (ou a ferramenta MCP
`comecar`) diz o que ler, a skill e o passo seguinte.

<!-- roteiros:inicio -->
- `mudar`: A mudança segue o plano ativo ou corrige um defeito pontual?
- `documentar`: Escrever, mover ou cortar documento, fora de um plano.
- `pesquisar`: Saber o que já se tentou, mediu ou pesquisou antes de propor algo.
- `modelar`: Peça, opções, rodada, montagem, auditoria ou exportação?
<!-- roteiros:fim -->

<!-- invariantes:inicio -->
## Regras

- O núcleo não conhece veículo nem outro domínio de objeto.
- Conteúdo salvo é determinístico, versionado, reexecutável e validável.
- Modele e revise peças na bancada neutra antes de levá-las ao produto. Nenhuma
  métrica aprova forma sozinha, e quem aprova forma é a pessoa.
- A correção que um objeto revela vai para a ferramenta, o gate ou a instrução
  geral, e não para o arquivo daquele objeto. O que só serve a uma família ou
  objeto entra como opção declarada sobre a ferramenta geral.
- Imagem de referência com marca, logotipo ou nome de fabricante não entra no
  repositório, nem prancha de terceiro, da qual entram só as coordenadas
  derivadas. Imagem gerada por IA vale como caráter da forma, nunca como medida.
- Material entra só como escolha por peça na receita e módulo de textura; PBR e
  paleta nova, só com plano.
- Sem plano ativo, o backlog não autoriza implementação.

## Coordenação e qualidade

- Use pt-BR.
- Escreva em parágrafos corridos e literais, aqui e nas respostas ao usuário.
  Sem frases picotadas, listas de fragmentos, oposições "não X, e sim Y" nem
  negrito no meio do texto. Descreva o fato, não a analogia.
- Responda curto: cada fato uma vez, sem recapitular o que o usuário já sabe nem
  justificar além do que a decisão pede. Um erro se reconhece em uma frase.
- Ao reportar à pessoa, traga um sumário breve do que foi feito, sem termos
  internos, e diga se algo depende da decisão dela, sempre com a recomendação.
- `npm run gates` antes do envio, por quem conduz: sem núcleo nem formato salvo
  roda o rápido, com eles tudo, em segundo plano. Siga o CI até a main. Agente
  despachado testa só o que mudou.
- Todo achado responde se o processo o teria pego sozinho. Quando não, o que
  falta vira gate, campo ou instrução antes de a correção ser dada por pronta.
- Histórico e evidências encerradas não governam trabalho novo, nem por citação
  nem por analogia.
<!-- invariantes:fim -->
