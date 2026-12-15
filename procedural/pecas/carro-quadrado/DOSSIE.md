# Dossiê: carro-quadrado

Gerado por `npm run dossie -- carro-quadrado` do que já está gravado; não edite fora dos marcadores `a-mao`, porque `npm run dossie -- carro-quadrado --check` recusa o arquivo diferente do gerado. A seção entre os marcadores é escrita à mão e o gerador a preserva.

## Aceite da pessoa ao alinhamento

- alinhamento: registro anterior ao formato: # Carro quadrado: alinhamento Alinhamento aprovado pela pessoa em 2026-11-20. ([ALINHAMENTO.md](ALINHAMENTO.md))
- rascunho: sem aceite registrado

## Planos que cobrem a pasta

Nenhum plano na árvore cobre a pasta deste objeto.


Planos encerrados que citam o objeto (o texto está no git, no commit que a crônica indica):

- `2026-11-26-ferramentas-e-documentacao.md`: registro de ferramentas com gate, roteador cobrindo rodada, montagem e exportação, vigia, pedido ao agente, dossiê do objeto e tabela de tentativas, estreados no carro quadrado (commit `01ed7439f`)
- `2026-11-24-topologia-ortogonal-de-vao-em-contorno.md`: Topologia ortogonal de vão em contorno (2026-12-06): o modo vao de faixaDeContornoNaRede com as âncoras calibradas, o anel morfado e o alinhamento entre os vértices, provado no estudo dos arcos, e a lataria do carro quadrado corrigida contra as referências, fatia por fatia, com a forma aprovada pel… (commit `f078cbd9`)
- `2026-11-10-rebaixo-por-contorno.md`: ajudante rebaixoPorContorno (rebaixo fechado, faixa em volta e sulco com raio opcional), provado em corpo curvo e no rebaixo da placa traseira do carro-quadrado (commit `ca686749`)
- `2026-11-20-conformacao-na-chapa-e-sobreposicao-3d.md`: entregou modelo:sobrepor e conformarNaChapa no núcleo com 14 testes, revisão adversarial sem bloqueios e prova no carro quadrado (commit `681870c9`)

## Parte `estudo-arcos`

Pasta: `procedural/pecas/carro-quadrado/partes/estudo-arcos/`

- Objeto: Três chapas curvas isoladas com relevo lateral e vinco de ombro para estudo e teste comparativo de três perfis de arco na própria malha
- Escala: comprimento longitudinal de cada chapa de estudo, de -700 a +700 mm locais, 1400 mm
- Referências: `../../referencias/lateral.prancha.svg`
- Partes do plano:
  - `painelOmbroVincado`: Chapa curva lateral com arco de ombro saliente e vinco externo. Técnica declarada: Subdivisão de gaiolaPorRede com faixaDeContornoNaRede (modo vao) e alinharSuperficie
  - `painelBojoSuave`: Chapa curva lateral com arco de bojo suave G1 sem vinco externo. Técnica declarada: Subdivisão de gaiolaPorRede com faixaDeContornoNaRede (modo vao) e alinharSuperficie
  - `painelChanfroAba`: Chapa curva lateral com arco chanfrado para dentro e aba interna dobrada. Técnica declarada: Subdivisão de gaiolaPorRede com faixaDeContornoNaRede (modo vao + abaInterna) e alinharSuperficie
- Critérios de reprovação:
  - Faces órfãs ou auto-interseção de espessura nas três chapas de estudo
  - Deformação ou degrau na zona neutra fora da faixa do arco

### Operações de `estudo-arcos`

Passos da receita: 6. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `painelOmbroVincado` | subdivisao ×1, parte ×1 |
| `painelBojoSuave` | subdivisao ×1, parte ×1 |
| `painelChanfroAba` | subdivisao ×1, parte ×1 |

### Rodadas de `estudo-arcos`

Nenhuma rodada registrada.

### Escolhas de técnica, à mão (`estudo-arcos`)

<!-- dossie:a-mao:estudo-arcos:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- três chapas lado a lado na mesma pele (ombro vincado, bojo suave e chanfro com aba): a costura do vão se prova antes na chapa isolada e só depois na lataria (plano da topologia de vão, decisão da pessoa de 2026-11-27)
- `alinharSuperficie: { refinos: 1 }` com um nível de subdivisão: fecha o vale ao longo das colunas do vão, que a luz rasante mostrava (plano da topologia de vão, 2026-11-27)
<!-- dossie:a-mao:estudo-arcos:fim -->

### Dívida conhecida, à mão (`estudo-arcos`)

<!-- dossie:a-mao:estudo-arcos.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- nenhuma: a pessoa aprovou o estudo na folha da luz rasante em 2026-11-27, sem rodada do crítico (rodadas/sem-rodada.json)
<!-- dossie:a-mao:estudo-arcos.divida:fim -->

## Parte `lataria`

Pasta: `procedural/pecas/carro-quadrado/partes/lataria/`

- Objeto: Lataria, capô separado, frente, traseira, para-choques e friso lateral da perua quadrada (3962 x 1670 x 1390 mm)
- Escala: comprimento total da lataria, do para-choque de trás ao da frente, de z -1980,5 a +1981,5 mm, 3962 mm
- Referências: `../../referencias/frontal.prancha.svg`, `../../referencias/lateral.prancha.svg`, `../../referencias/superior.prancha.svg`, `../../referencias/traseira.prancha.svg`
- Partes do plano:
  - `chapa`: Casco contínuo com arcos de roda, vãos das portas, vãos dos vidros, vão do capô, vão frontal e vãos das lanternas. Técnica declarada: Subdivisão de gaiolaPorRede com furoPassante, aberturaPorContorno e subtrair
  - `portaDireita`: Porta direita de quadro completo recortada da chapa com fenda física de 4 mm, friso lateral e maçaneta. Técnica declarada: lente de aberturaPorContorno (+x, recuoDaLente 4 mm) com vão do vidro recortado, friso conformado e maçaneta
  - `portaEsquerda`: Porta esquerda de quadro completo recortada da chapa com fenda física de 4 mm, friso lateral e maçaneta. Técnica declarada: lente de aberturaPorContorno (-x, recuoDaLente 4 mm) com vão do vidro recortado, friso conformado e maçaneta
  - `tampaTraseira`: Tampa traseira (porta-malas) separada com fenda física de 4 mm, vão do vidro traseiro e rebaixo trapezoidal da placa. Técnica declarada: lente de aberturaPorContorno (-z, recuoDaLente 4 mm) com vão do vidro traseiro e rebaixoPorContorno da placa
  - `tampaTanque`: Portinhola real do tanque de combustível recortada na lateral traseira direita com cantos arredondados e fenda de 2,5 mm. Técnica declarada: lente de aberturaPorContorno (+x, recuoDaLente 2,5 mm)
  - `borrachaVidros`: Guarnições de borracha preta fosca contornando o para-brisa e os vidros laterais traseiros. Técnica declarada: friso nativo sobre aberturaPorContorno com perfil retangular arredondado
  - `vidros`: Para-brisa e vidros laterais traseiros translúcidos levemente esverdeados. Técnica declarada: lente de aberturaPorContorno em material vidroAutomotivo
  - `retrovisorDireito`: Retrovisor direito: base de placa preta no canto de baixo da frente do quebra-vento, por dentro da moldura, com o canto no arco do vão e a borda de trás reta; pedestal reto do centróide da base até a concha oca, 20 mm a…. Técnica declarada: Malha paramétrica superelíptica em subdivisao + espelho recuado na cavidade
  - `retrovisorEsquerdo`: Retrovisor externo esquerdo espelhado: a mesma base no canto de baixo da frente do quebra-vento, por dentro da moldura, com o canto no arco do vão, o pé do pedestal centrado nela e a concha 20 mm acima dele. Técnica declarada: Espelho em x do retrovisorDireito
  - `capo`: Capô como peça separada com dois vincos longitudinais, dobra frontal de lombada e 24 rasgos reais de respiro. Técnica declarada: Subdivisão própria de gaiolaPorRede com espessura e subtrair dos rasgos de ventilação
  - `parachoqueDianteiro`: Corpo envolvente preto na frente com friso claro horizontal. Técnica declarada: Subdivisão de gaiolaVarrida fechada contornando a frente até o arco dianteiro
  - `parachoqueTraseiro`: Faixa preta fina na traseira, alta sob as lanternas e com um degrau mais baixo entre elas, parte de baixo recolhida, cantos redondos até o arco, com filete claro perto do topo a volta toda. Técnica declarada: Subdivisão de gaiolaVarrida fechada contornando a traseira até o arco traseiro, degrau subtraído por uma caixa e filete em três trechos
  - `forroDosArcos`: Forro preto de cada um dos quatro arcos: uma casca de revolução em volta do eixo da roda, só na metade de cima, entre o pneu e a aba da chapa, fechada por dentro por uma parede plana do forro até atrás do aro. Técnica declarada: gaiolaVarrida fechada com trilho em arco em volta do eixo x, uma para a casca e outra para a parede
  - `rodas`: As quatro rodas do andaime (raio 290, largura 205 mm): pneu com ombro redondo, aro de prato rebaixado e calota. Técnica declarada: lathe em x com três perfis por roda, em materiais da receita
  - `saiaLateral`: Faixa plástica preta na parte de baixo da lateral, entre os arcos, y 258 a 330, com as pontas cortadas pelos arcos. Técnica declarada: conformarNaChapa em trilho sobre a soleira da chapa, com simetria em x, e subtrair pelo cilindro de cada arco
  - `frisoLateral`: Barras pretas laterais em y 515 entre os arcos. Técnica declarada: conformarNaChapa em trilho sobre a chapa com simetria em x
  - `calhaTeto`: Calha preta de 26 mm que começa na coluna do para-brisa, na altura do retrovisor, faz o canto paralela ao vão da porta e corre pela beira do teto até o começo da dobra para a traseira. Técnica declarada: conformarNaChapa em trilho sobre a chapa, com simetria em x, vista de fora e de cima a 45 graus
  - `bagageiroTeto`: Bagageiro preto em moldura: em cada lado um trilho 103 mm acima do teto, com as pontas em diagonal até os pés e um poste no meio, e entre os lados travessas e ripas longitudinais mais baixas, do meio da porta à traseira. Técnica declarada: tubos de seção retangular chanfrada varridos por gaiolaVarrida (trilho com raio nos cantos), postos sobre a altura do teto tirada da pele
  - `gradeFrontal`: Caixa escura recuada com 7 lâminas horizontais no centro do vão frontal. Técnica declarada: Subdivisão trapezoidal acompanhando a inclinação dos faróis
  - `farol`: Par de faróis trapezoidais com máscara prata, parábola refletora 3D e lente estriada vertical. Técnica declarada: Subdivisão espelhada em x com lente transparente estriada
  - `setaDianteira`: Par de setas âmbar curvas nos cantos externos da frente com estrias horizontais. Técnica declarada: Subdivisão curva envolvente espelhada em x
  - `placaDianteira`: Placa retangular clara com cantos arredondados apoiada no para-choque dianteiro. Técnica declarada: Subdivisão com cantos arredondados e moldura preta fina
  - `farolNeblina`: Par de faróis de neblina trapezoidais com bacia refletora 3D e lente estriada. Técnica declarada: Subdivisão trapezoidal espelhada em x
  - `lanternaTraseira`: Par de lanternas envolventes de faixas empilhadas nos cantos traseiros. Técnica declarada: Subdivisão curva envolvente 3D com lentes prismáticas translúcidas
  - `placaTraseira`: Placa retangular clara de 420 por 120 mm no rebaixo da tampa traseira, na altura da metade de cima das lanternas. Técnica declarada: chamferBox centrada em y 735
  - `puxadorTampa`: Faixa preta de lanterna a lanterna no topo das lanternas, com o puxador largo de pontas redondas pendurado nela, borda de cima do rebaixo da placa. Técnica declarada: prisma de contorno arredondado com bisel, em subdivisao
  - `fechaduraTampa`: Peça preta retangular com o miolo da chave, logo abaixo do rebaixo da placa. Técnica declarada: chamferBox com miolo de 12 lados
  - `escapamento`: Tubo metálico que sai por baixo do para-choque traseiro, inclinado 14 graus para baixo, no lado esquerdo. Técnica declarada: Cilindro em z em x +540, girado em x a partir de dentro do para-choque
- Critérios de reprovação:
  - Dimensões da chapa fora de 3962 x 1670 x 1390 mm além da tolerância
  - Peças de frente, traseira, para-choques ou friso flutuando ou atravessando errado

### Operações de `lataria`

Passos da receita: 385. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `chapa` | subdivisao ×5, aberturaPorContorno ×7, subtrair ×2, parte ×1, material ×1 |
| `portaDireita` | subdivisao ×3, aberturaPorContorno ×2, friso ×2, parte ×9, material ×1, chamferBox ×3 |
| `portaEsquerda` | subdivisao ×3, aberturaPorContorno ×3, friso ×2, parte ×9, material ×1, chamferBox ×3 |
| `tampaTraseira` | subdivisao ×1, aberturaPorContorno ×6, friso ×2, arranja ×1, extrusao ×1, subtrair ×2, limparLascas ×1, parte ×5, cubo ×1 |
| `tampaTanque` | subdivisao ×1, aberturaPorContorno ×7, parte ×1 |
| `vidros` | subdivisao ×1, aberturaPorContorno ×4, parte ×2 |
| `borrachaVidros` | subdivisao ×1, aberturaPorContorno ×4, friso ×2, parte ×2 |
| `capo` | subdivisao ×3, subtrair ×1, parte ×3, espelha ×1 |
| `parachoqueDianteiro` | subdivisao ×4, subtrair ×2, parte ×5, cubo ×2, arranja ×1 |
| `parachoqueTraseiro` | subdivisao ×8, subtrair ×4, parte ×4 |
| `frisoLateral` | subdivisao ×4, subtrair ×2, parte ×2 |
| `saiaLateral` | subdivisao ×3, subtrair ×2, parte ×1 |
| `gradeFrontal` | subdivisao ×10, parte ×10 |
| `farol` | cubo ×4, espelha ×9, parte ×18, subdivisao ×5 |
| `setaDianteira` | subdivisao ×12, espelha ×13, parte ×26, cubo ×1 |
| `placaDianteira` | subdivisao ×2, parte ×2 |
| `farolNeblina` | subdivisao ×3, espelha ×4, parte ×8, cubo ×1 |
| `lanternaTraseira` | subdivisao ×10, espelha ×10, parte ×20 |
| `placaTraseira` | chamferBox ×1, parte ×1 |
| `puxadorTampa` | subdivisao ×1, parte ×1 |
| `fechaduraTampa` | chamferBox ×1, parte ×2, subdivisao ×1 |
| `escapamento` | parte ×1 |
| `rodas` | lathe ×12, parte ×12 |
| `forroDosArcos` | subdivisao ×8, parte ×8 |
| `calhaTeto` | subdivisao ×1, parte ×1, material ×1 |
| `bagageiroTeto` | subdivisao ×11, parte ×11 |
| `retrovisorDireito` | subdivisao ×4, parte ×4 |
| `retrovisorEsquerdo` | subdivisao ×4, espelha ×4, parte ×4 |

### Rodadas de `lataria`

Nenhuma rodada registrada.

### Escolhas de técnica, à mão (`lataria`)

<!-- dossie:a-mao:lataria:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- a costura dos arcos por `faixaDeContornoNaRede` no modo `vao`, com `divisoesRadiais` como teto: os quadriláteros do pé do arco deixaram de ser estreitos (plano da topologia de vão, 2026-11-27)
- `divisoesMinimasDaFaixaInterna` não se aplica à lataria: move a forma até 2,05 mm no pé do para-brisa (decisão da pessoa de 2026-11-27)
- portas, tampa traseira e portinhola do tanque recortadas da chapa por `aberturaPorContorno` com lente e fenda real (4 mm e 2,5 mm): herdam a curvatura da chapa, o que a gaiola separada perdia (blocos 4C a 5A do ramo, em `docs/modelar/guias/modelar-carroceria.md`)
- capô como peça separada com o vão recortado da chapa: os vincos dele na curva da coluna do para-brisa torciam a coluna em S (bloco 4A do ramo)
<!-- dossie:a-mao:lataria:fim -->

### Dívida conhecida, à mão (`lataria`)

<!-- dossie:a-mao:lataria.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- o ombro do arco de trás, a mancha da zebra e as duas aberturas lentas do passo 10 (a booleana refaz a chapa inteira, 19 s cada): ficam para um plano futuro do carro (decisão da pessoa de 2026-12-06, que aprovou a forma)
- seis contatos entram além do limite padrão de propósito, declarados com `penetracaoMaxima` pouco acima da medida (farol de neblina, placa da frente, a borda de baixo da chapa nos dois para-choques, fechadura e placa de trás), e o fundo aberto fica sem moldura: decisão da pessoa de 2026-12-06, pelas imagens de perto de cada par
- o vidro do farol leitoso e o âmbar do pisca chapado: vão para o plano do material de pintura com verniz (decisão da pessoa de 2026-12-05)
<!-- dossie:a-mao:lataria.divida:fim -->
