# Dossiê: carro-quadrado

Gerado por `npm run dossie -- carro-quadrado` do que já está gravado; não edite fora dos marcadores `a-mao`, porque `npm run dossie -- carro-quadrado --check` recusa o arquivo diferente do gerado. A seção entre os marcadores é escrita à mão e o gerador a preserva.

## Aceite da pessoa ao alinhamento

- alinhamento: registro anterior ao formato: # Carro quadrado: alinhamento Alinhamento aprovado pela pessoa em 2026-11-20. ([ALINHAMENTO.md](ALINHAMENTO.md))
- rascunho: sem aceite registrado

## Planos que cobrem a pasta

- [Reconstrução rápida: uma ferramenta refaz só o que mudou, na ordem certa, e a execução do zero cai 90%](../../../docs/modelar/planos/2026-12-03-reconstrucao-rapida.md) (ativo)
  - banco de provas: [reconstrucao-rapida-2026-12-03](../../../docs/modelar/banco-de-provas/reconstrucao-rapida-2026-12-03); tabela de tentativas: [README.md](../../../docs/modelar/banco-de-provas/reconstrucao-rapida-2026-12-03/README.md); sem ATRITOS.md
    - o raio testa cada triângulo da pele contra cada consulta, e é a maior parte da geração da lataria | ensaio: perfil de CPU da geração, `npm run reconstruir -- carro-quadrado/lataria --do-zero --perfil=<pasta>` numa cópia do ramo… | resultado: `primeiro` com 56% do tempo próprio da geração (18,0 de 32,1 s) | destino: ficou
    - a grade nos eixos em que a direção é nula descarta exatamente o que a caixa do triângulo já descartava, e o resultado f… | ensaio: grade com margem do dobro da folga da caixa e os candidatos em ordem de índice; comparação com a varredura inteira em 9… | resultado: impressão igual nas 147 receitas e na lataria do carro; geração da lataria de 36,5 s para 16,5 s e de 42,6 s para 20,8 s em pares alternados | destino: ficou
    - a margem da grade importa e o teste enxerga a perda | ensaio: defeito plantado: margem de -1e-3 na grade, numa malha de tamanho 1 | resultado: o teste acusa, mas com margem 0, -1e-7 ou -1e-5 acha 0 diferenças (achado da revisão) | destino: descartada
    - o fuzz da revisão chega à borda da célula | ensaio: o fuzz no teste, contra a varredura inteira, com margem 0, -1e-7 e -1e-5 plantadas | resultado: 79, 166 e 64 raios diferentes; zero com a margem certa | destino: ficou
    - o portão do acervo prova a grade | ensaio: contagem das consultas que passam pela grade, e o portão com a margem sabotada (revisão) | resultado: 197 consultas pela grade, 194 delas na lataria do carro; margem -1e-7 não muda impressão nenhuma | destino: descartada: a prova da grade é o teste
    - o cache em disco do jeito da main cabe na máquina dos agentes | ensaio: primeira execução fria da lataria pesada com o código da main, `npm run descrever -- carro-quadrado/lataria`, numa cópia | resultado: os 16 pontos passaram de 760 MB e o disco foi a 974 MB livres antes de a execução parar à mão | destino: descartada: entrou o teto de 512 MB por receita e a reserva…
    - a troca de material ou de forma tardia recomeça cedo porque um passo lê a tabela inteira | ensaio: a execução instrumentada (busca, execução, ponto de recomeço) e a primeira diferença entre os passos da receita origina… | resultado: a cor recomeça do fim; a forma diverge no passo 185 e recomeçava do 87 pela falta de ponto, e não por leitura | destino: descartada: nenhum passo lê a tabela inteira
    - a serialização dos pontos que o índice descarta logo depois é a maior parte da execução que sobra | ensaio: o tempo de `guardar` na execução instrumentada, e o ponto que sairia ao entrar não serializado | resultado: 57,9 s de 181 na execução fria e 31 a 39 s na troca do pisca; depois, 10,9 s e 5,5 s | destino: ficou
    - o `descrever` sozinho gera os passos a cada comando | ensaio: os passos contados pela pré-carga `contar-leituras-dos-passos.mjs` num segundo processo do `descrever` | resultado: 3 gerações por comando, 34 a 37 s na lataria; com a cópia lida, 0 | destino: ficou
    - a sequência de passos baratos do fim da receita perde todos os pontos | ensaio: o índice depois da troca do pisca, com o critério pelo tempo desde o último ponto e o custo de quem sai passado ao segu… | resultado: o recomeço foi do 87 ao 134; o 184, que a troca deixou, sai pelo custo pequeno | destino: ficou (parcial)
    - `espelha` só acrescenta entradas | ensaio: a declaração `acrescenta` conferida pelo retrato `conferido` em receitas com `espelha` e num caso sintético, e o defeit… | resultado: a conferência passa; o defeito plantado é recusado | destino: ficou
    - a execução só com os passos da guarda (`#so-passos`) dá a mesma forma que a execução da receita, e só custa tempo | ensaio: a forma de `nucleo(PASSOS, PARAMS, {}, {}, null, [])` comparada com a de `executarReceita` na lataria da main (`carro-q… | resultado: geometria e partes diferentes, 68 órfãos contra 0: a porta, a face degenerada e a casca aberta da guarda são conferidas numa forma que não… | destino: descartada: a troca pela execução da receita muda o que a g…
    - as 9 portas novas são erro da receita | ensaio: cada porta medida na peça executada: o raio das faces da origem no plano, a vertical pelo ponto do plano, a altura da o… | resultado: 5 portas em 3 receitas eram erro da medida (furo medido como anel, centro fora da faixa, plano na face curva); 6 receitas têm a porta errada | destino: descartada: a medida foi corrigida
    - o cilindro interno é sempre a boca de um furo | ensaio: a regra só da boca no acervo | resultado: reprovou os dois poços das rodas da carcaça, cuja face no plano fica dentro do círculo | destino: descartada: vale a boca ou o fundo do poço
    - a porta `apoio` do ombro vale pelo ponto limite da borda viva | ensaio: o raio da gaiola, o do ponto limite (`limitesDaGaiola`) e o da malha de dois níveis no plano y = 0 e até 10 mm acima | resultado: 103,284, 102,791, 102,845 e 102,983 mm; a guarda passa com o limite e com a malha | destino: descartada: vale a malha subdividida, que é a que a peça tem
    - a mudança só de porta se prova executando as receitas tocadas na base e agora, sem custo alto nos gates | ensaio: as 26 receitas dos 4 objetos do envio, sem cache, com o cache por prefixo e com a impressão guardada pela assinatura da… | resultado: 415 s, 290 s frio, 105 s quente e 11 s no segundo gate; as 26 impressões sem as portas iguais | destino: ficou
    - a impressão do neutro sem as portas basta para provar que a mudança é só de porta | ensaio: os dados fora de `PASSOS` (critérios, contatos, descrição, TOPO, alias) mudados junto com a porta, com a malha igual, n… | resultado: os cinco passavam por só de porta | destino: descartada: entrou a comparação dos dados fora de `PASSOS`…
    - o custo fixo de uns 35 s por comando está na subida (import, servidor, navegador) | ensaio: marcas de fase nas três ferramentas, sem mudança e com a troca do pisca, numa cópia da lataria pesada | resultado: a subida soma menos de 6 s; no `descrever` e na guarda o custo são as medidas por parte e por par (48 s), e na captura a ativação (`TOPO` e… | destino: descartada: o que é fixo de verdade é o comando sem mudança…
    - o residente encurta a geração dos passos da troca do pisca | ensaio: a cópia da receita com `ponta.cimaMm` 15 gerada num processo que já gerou a original | resultado: 23,4 s contra 23,3 s da primeira geração; a original de novo, 11,5 s | destino: descartada: a geração com outra tabela não se aproveita no…
    - a geração dos passos da lataria cai pela metade com `conformarNaChapa` e `gaiolaPorRede` em paralelo | ensaio: cada chamada das duas medida na geração, com o resumo dos argumentos, na receita original e na troca do pisca | resultado: 8 chamadas: a rede da chapa, uma só, 7,2 a 8,1 s, e seis `conformarNaChapa` de 1,2 a 2,0 s com a chapa inteira (31 MB) como argumento; os a… | destino: descartada como está: rende no máximo uns 6 s de 23 s e ped…
    - o residente encurta a troca de forma no `descrever` | ensaio: o fluxo de um agente na troca do pisca para um valor nunca medido, com e sem o residente, na mesma cópia | resultado: 62,1 s com ele contra 53,1 s sem ele: a geração e a execução não se aproveitam e saem mais lentas no processo que segura a memória | destino: descartada para o `descrever`; o residente rende na captura…
    - a página aberta que recebe a sessão nova da mesma peça desenha como uma página nova | ensaio: o portão no ensaio de três cubos, a captura pelo residente contra a sem residente, na troca de forma | resultado: 15 pixels de borda diferentes: a página reaproveitava o encaixe no estúdio e preservava a câmera da peça de mesmo nome | destino: descartada: a sessão nova entra como peça nova, e o portão…
    - a cópia rasa da malha não custa nada na captura | ensaio: os campos grandes lidos na captura da lataria pelo residente, instrumentados na cópia, com e sem o espalhamento | resultado: 1 campo lido (a procedência, uns 55 MB) com ele, 0 sem | destino: descartada: a camada copia a descrição dos campos
    - a dependência fina reduz bem os passos da troca do pisca | ensaio: a leitura e a escrita de cada passo nas duas execuções da lataria, o fecho pelas entradas lidas e a comparação da escri… | resultado: 229 passos rodam hoje; o fecho por `V`, `F` e `origens` dá 16 (14 escrevem outra coisa), e com os outros campos do estado lidos por todos,… | destino: espera a decisão: implementar pede rastrear a leitura de un…
    - a geração dos passos da troca do pisca depende de `cimaMm` | ensaio: a impressão dos argumentos das 39 chamadas das ajudantes do núcleo nas duas formas da receita | resultado: nenhuma muda; o que muda leva milissegundos | destino: ficou a estrutura da chapa por conteúdo (19,6 para 15,3 s);…
    - guardar o ponto vale sempre a partir de 250 ms de passos | ensaio: o custo de guardar cada ponto na troca do pisca, contra o tempo dos passos que ele poupa | resultado: seis pontos, 6,4 s, para trechos de menos de 1 s | destino: o limiar passou ao custo medido do ponto: 13,3 para 9,2 s
    - a superfície da lataria cabe num tipo de dado com os passos iguais | ensaio: as duas funções de superfície da receita lidas e reescritas como `secoesPorGuias`, com os passos, o TOPO e a impressão… | resultado: iguais bit a bit; a geração da troca do pisca foi de uns 12,5 s para uns 8 s | destino: ficou

Planos encerrados que citam o objeto (o texto está no git, no commit que a crônica indica):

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
