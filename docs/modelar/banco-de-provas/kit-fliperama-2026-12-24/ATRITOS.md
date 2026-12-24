# Atritos: kit do fliperama japonês (2026-12-24)

Treze peças de um salão de jogos (`jp-fliper`, `jp-garra`, `jp-corrida`, `jp-danca`, `jp-tambor`, `jp-hoquei`, `jp-cabine-fotos`, `jp-capsulas`, `jp-troca-fichas` e variações), feitas por gerador externo e conferidas com `npm run descrever`.

1. A `extrusao` com `eixo: 'x'` serve para gabinete de perfil lateral, mas o guia `.claude/skills/criar-peca/references/operacoes-procedurais.md` não diz para onde vai cada coordenada do perfil. A convenção (ponto do perfil `[-y, z]`, corpo crescendo em `+x` a partir de `em`) só apareceu lendo `paraExtrusao` em `procedural/nucleo/rebaixo-por-contorno.js`.
   Custo: uma rodada de leitura do núcleo.
   O processo pegou: não.
   Destino: instrução, a tabela dos três eixos cabe na seção "Pose de criação: `em` e `eixo`" do guia; ainda não escrita.
2. Peça apoiada na borda de uma caixa com chanfro fica a 2 a 8 mm da face, e a conferência acusa "contato declarado que não acontece" só com a distância. Reproduz pondo uma linha até a borda chanfrada de uma mesa.
   Custo: duas rodadas.
   O processo pegou: sim, `npm run descrever`.
   Destino: backlog, a recusa pode dizer que uma das partes tem chanfro e que a distância bate com ele.
3. Encostar uma parte na face de um `lathe` de poucos lados exige calcular à mão o recuo (`raio * cos(180° / lados)`) e saber se em `+z` cai vértice ou face, o que muda com o número de lados.
   Custo: duas rodadas (o focinho do urso ficou solto com 8 e com 6 lados).
   O processo pegou: sim, `npm run descrever`.
   Destino: backlog, um giro inicial declarado no `lathe` ou uma âncora na faceta resolveria.
4. Não há como pôr uma chapinha ou um desenho num plano inclinado sem calcular os quatro cantos: a tela, o cartaz e o painel de um gabinete pedem isso dezenas de vezes por peça.
   Custo: um auxiliar próprio (`face` e `pix`) no gerador.
   O processo pegou: não.
   Destino: backlog, uma operação "placa sobre a face tal, entre estas distâncias" pouparia a conta.
5. A exportação leva as faces coladas entre partes, que ninguém vê. Numa máquina de tela desenhada por quadradinhos isso foi quase metade dos triângulos (1.140 contra 604).
   Custo: um corte próprio no jogo que importa a peça.
   O processo pegou: não.
   Destino: backlog, opção de exportação que tire face coberta por outra parte.
