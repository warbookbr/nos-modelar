# Atritos da prancha do carro low poly de base

Rodada 1 da fatia 4 do [plano 1](../../planos/2026-12-18-carro-lowpoly-base-prancha.md), 2026-12-18. Cada atrito foi relatado por quem desenhou (um agente seguindo a skill `desenhar-prancha`) e tem o comando que o mostra. O destino de cada um (ferramenta, skill ou backlog) se decide no fechamento do plano, e o que a pessoa não precisa decidir vai direto.

1. O passo 4 da skill diz `node tools/modelar/<especificacao>.mjs` sem dizer se é um arquivo por vista ou uma especificação de quatro vistas. `npm run prancha:coerencia` só compara arquivos `*.prancha.mjs` separados, e o desenhista seguiu o precedente de um arquivo por vista.
2. A skill não diz como desenhar a seção ao lado da frontal em projeção. A seção virou outro arquivo, com vista `frontal` e `leitura: 'secao'`, e `npm run prancha:coerencia -- procedural/pecas/carro-lowpoly-base/referencias/` a rotula como "frontal", sem distingui-la da projeção.
3. `prancha:coerencia` confere `M.pneuDiametro`, e o vocabulário do motor chama a medida de `diametroPneu`: a conferência pula em silêncio. Como as vistas leem o mesmo `esqueleto.mjs`, as conferências dão 0 mm por construção e só pegam erro de digitação dentro de uma vista.
4. `node procedural/pecas/carro-lowpoly-base/referencias/lateral.prancha.mjs` acusou "contorno se auto-intersecta em 1 par" sem dizer os trechos nem o ponto; a causa era 0,01 mm de arredondamento entre a ponta do arco e o trecho vizinho, achada com um script à parte.
5. `examinarDesenho` não confere a legenda: na primeira versão da superior a legenda ficou sobre as cotas com 0 colisão no relatório, e só o olho pegou.
6. `esperado.inversoesMax` foi pensado para linha suave; numa silhueta low poly com para-choque em degrau o número esperado só conta as voltas desenhadas.
7. `compararSilhuetas` não dá o desvio por região que `references/referencia.md` pede e mede só na vertical, então uma face vertical deslocada 1 a 3 mm vira pico falso de 154 mm.
8. `prancha:sobrepor --caixa` pede a caixa em pixel, calculada à mão, e não aceita o resultado de `calibrarPorRodas`; `lerPng` só lê PNG, e a lateral em JPEG precisou de conversão.
9. `node tools/modelar/guardas/guarda-acervo.mjs` passa de 120 s porque percorre o acervo inteiro.
10. A skill `desenhar-prancha` diz que a imagem de referência não entra no repositório, e o contrato da raiz restringe isso à imagem com marca, logotipo ou nome de fabricante, admitindo a gerada por IA como caráter. As duas regras divergem (achado de quem conduz).

11. `npm run prancha:coerencia` deu 43 verificações limpas na rodada 1 com dois defeitos entre vistas que o crítico cego achou: a base do para-brisa 30 mm mais alta na frontal que na lateral, e pontos nomeados 23 a 48 mm fora da linha desenhada. A coerência só compara entre vistas as camadas de mesmo nome que não são contorno (o para-brisa da lateral é trecho do contorno e ficou sem par), e a conferência de que o ponto está sobre a linha só existe dentro de cada vista e só para o ponto que declara `sobre`. Falta a coerência comparar os trechos de contorno de mesmo nome, ou o motor exigir `sobre` em todo ponto nomeado; a rodada 2 corrigiu só a peça.
12. `prancha:sobrepor` não tinha como deixar de fora uma camada de marcação sem correspondente na foto (a região do ombro). A rodada 2 acrescentou à ferramenta a opção declarada `foraDaSobreposicao`, com motivo obrigatório e a lista do que ficou de fora na saída, provada em `tools/modelar/prancha/prancha-sobrepor.test.mjs`.

13. A pessoa viu na prancha da rodada 2 que a região do ombro invadia as portas (15 mm na frente, 80 mm atrás), e nenhuma ferramenta tinha acusado: `node procedural/pecas/carro-lowpoly-base/referencias/lateral.prancha.mjs` dava "sem alertas" com o ombro dianteiro 15 mm dentro da porta, e `prancha:coerencia` não comparava o ombro da lateral com o da planta porque os nomes das camadas diferiam (`ombroDianteiro` contra `ombroDianteiroEsq`). O desenhista tinha avisado no relatório da rodada 1, e quem conduz deixou para o plano 2 em vez de mostrar à pessoa. A rodada 3 pôs a regra no esqueleto da peça (`RESTRICOES.ombroForaDaPorta`, folga de 20 mm, com recusa ao carregar) e igualou os nomes; falta ao motor da prancha aceitar uma folga declarada entre duas camadas e recusar quando ela for furada.

14. A rodada 4 deixou a porta traseira com uma só borda inclinada e o teto esticado, e a pessoa reprovou as portas. A causa foi o brief de quem conduz, que pediu a borda de trás da porta "reta" sem saber como é a porta de um sedã: a borda de cima acompanha a coluna de trás e a de baixo desce ou contorna o arco. Nenhuma ferramenta nem critério de família traz essa regra, e o processo não a teria pego sozinho; ela cabe nos critérios da família `veiculo` ou no motor do plano 2.
15. A moldura da janela da porta da frente saiu com larguras diferentes, e só a pessoa viu, marcando em amarelo. Nenhuma conferência mede a largura de uma faixa entre duas linhas. A rodada 5 fez a janela nascer da abertura da porta por deslocamento de 40 mm (`janelaDaPorta` em `procedural/pecas/carro-lowpoly-base/referencias/esqueleto.mjs`, com `moldurasDaJanela` medindo cada lado); falta ao motor da prancha aceitar uma largura declarada entre duas camadas e recusar quando ela variar.

16. O crítico da rodada 6 achou o ombro dianteiro entrando 30 a 40 mm no para-choque, e nenhuma ferramenta acusou. A rodada 7 pôs no esqueleto a restrição `ombroForaDoParaChoque`, mas o motor da prancha ainda não tem folga declarada entre duas camadas quaisquer; é o mesmo vazio dos atritos 13 e 15.
17. O mesmo crítico viu a coluna C adiantada contra a foto, o que não se reproduz: a sobreposição centralizava a prancha de 4.120 mm na foto de 4.000 mm. A rodada 7 deu a `tools/modelar/prancha/prancha-sobrepor.mjs` a opção `--envelope-foto`, que ancora a foto numa faixa da prancha. O desvio por região contra a foto ainda se mede com script de rascunho.
18. As linhas de chamada cruzavam o desenho em três rodadas seguidas, e só o crítico as via. A rodada 8 deu a `tools/modelar/prancha/prancha.mjs` o aviso "chamada cruza linha" e o rótulo curto do ponto; ficou aviso, e não colisão, porque quatro pranchas de outras peças ainda o disparam (22 no furgão realista, 7 no fastback, 2 no carro quadrado e 1 na fixture caixa).

## Números da rodada 1

Um agente, 70 chamadas de ferramenta, 317 mil tokens e 20 minutos de relógio. Seis rodadas internas de corrigir e rodar de novo (lateral 2, traseira 1, superior 1, seção 1, correção visual da lateral 1, frontal 0). `npm run prancha:coerencia`: 43 verificações e 0 divergências na primeira execução. `prancha:sobrepor` na lateral: razão 2,817 contra 2,817 nos dois modos.

## Números da rodada 2

O crítico cego da rodada 1 deu nota 8, com cinco defeitos: cantos do teto 30 a 45 mm altos, rampas dos vidros 20 a 30 mm para fora no alto, a região do ombro na sobreposição, a base dos vidros 30 mm mais alta na frontal e na traseira, e pontos fora da linha. O mesmo agente corrigiu os cinco em 21 chamadas, 91 mil tokens e 6,5 minutos, com quatro rodadas internas. `prancha:coerencia`: 52 verificações e 0 divergências. Desvio do topo da silhueta contra a foto, em mm, média e pior: para-brisa +16,8 e +41, teto +1,4 e 18,6, vidro traseiro -2,1 e -17,9, tampa -1,7 e -3, capô +1,7 e 7,4. O desvio do para-brisa vem da tabela (40° fixados contra 37,8° na imagem), e o resto dos cantos do teto também (bordas em 1.390 com pico de 30 mm, a imagem tem 1.372 e cerca de 50 mm).

## Números da rodada 3

O crítico cego da rodada 2 deu nota 8, sem contradição entre vistas e com desvios abaixo de 1% do comprimento. A pessoa aprovou a prancha com o para-brisa a 38° e perguntou pelas portas e os ombros; o ombro passou a terminar a 20 mm das portas, por decisão técnica de quem conduz. O mesmo agente fez as duas mudanças em 19 chamadas, 166 mil tokens e 4,4 minutos, com duas rodadas internas. `prancha:coerencia`: 53 verificações e 0 divergências. Desvio do topo da silhueta contra a foto: para-brisa +1,2 de média e +2,3 no pior ponto (era +16,8 e +41), total +0,8 de média, 3,1 de média absoluta e 9,0 de rms.

## Números da rodada 4 e das variantes

A rodada 4 levou 16 chamadas, 224 mil tokens e 5,3 minutos, com `prancha:coerencia` em 53 verificações e 0 divergências e razão de sobreposição 2,9% menor, que vem da traseira alongada por decisão. A rodada das variantes A (4.000 e 2.420) e A' (4.120 e 2.540), com a porta traseira contornando o arco, levou 10 chamadas, 260 mil tokens e 3,5 minutos. O ombro traseiro de raio cheio coube até 373 mm na A e 380 mm na A', porque a porta que contorna o arco acompanha o próprio arco.

## Números das rodadas 6 a 8

Rodada 6, com os pedidos da pessoa sobre o teto, o fundo traseiro e o recorte da porta em volta do ombro: 18 chamadas, 330 mil tokens e 3,6 minutos, crítico com nota 8. Rodada 7, com os cinco defeitos do crítico, a coluna dianteira e o capô: 48 chamadas, 165 mil tokens e 9,3 minutos, crítico com nota 8. Rodada 8, com o canto da planta e as chamadas: 40 chamadas, 242 mil tokens e 6,9 minutos. `prancha:coerencia` deu 47 verificações e 0 divergências nas três.

## Números das rodadas 9 e 10

Rodada 9, o retorno curto do para-choque dianteiro: 10 chamadas, 260 mil tokens e 1,1 minuto, e a pessoa aprovou a lateral. Rodada 10, as duas opções de teto e o teto em três faces aplicado: 20 chamadas, 577 mil tokens e 3,1 minutos. `prancha:coerencia` deu 47 verificações e 0 divergências, e a sobreposição ancorada na roda dianteira, 0,0% de diferença de proporção, com o teto 7,1 mm acima da foto em média, porque a foto tem o teto em cumeeira.
