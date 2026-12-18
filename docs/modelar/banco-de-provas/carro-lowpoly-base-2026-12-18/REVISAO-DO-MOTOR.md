# Revisão dos planos do carro low poly (revisor em Fable, 2026-12-18)


## O que encontrou no repositório que muda o desenho do motor

1. A prancha já tem a tabela que o motor precisa. A lateral do carro-quadrado declara `M` (comprimento, entreEixos, balancoDianteiro, pneuDiametro, arcoRaio, soleira) e `P` (pontos com nome: nariz, basePB, topoPB, pico, baseTampa). Hoje a prancha e a receita digitam esses números cada uma do seu lado.
2. O contrato de família só aceita `numero` e `inteiro` como parâmetro de valor. Escolha entre formas prontas hoje é um inteiro (`tipo: 0..2` na roda-pneu), e as restrições viram contas ilegíveis. `perfis` serve para predefinições, não para escolhas independentes.
3. O recorte do arco no perfil já está no núcleo (`recortarArcoNoPerfil` em `procedural/nucleo/curva2d.js`). O sedã ainda usa um auxiliar próprio. O motor deve usar o do núcleo.
4. A interseção de prismas (`procedural/nucleo/lacos-pelas-vistas.js`) só mantém o perfil da ponta no centro; para os lados a planta corta antes, com parede vertical. Aceitável em low poly, mas precisa estar escrito como limite aceito, e o ajudante deve dizer quanto de cada vista sobreviveu.
5. A família `roda-pneu` tem `ladosDoPneu` com mínimo 96. Quatro rodas dela estouram qualquer orçamento low poly.
6. O conferidor da lateral que o plano 2 cita (`conferir-lateral.mjs`, `contornos-da-prancha.mjs`) não está neste repositório; existem `comparar-silhueta.mjs`, `silhueta-contra-referencia.mjs`, `conferir-contra-referencia.mjs`, `conferir-pontos.mjs` e `prancha-sobrepor.mjs`.
7. Há 14 peças `carro-*` no acervo, várias com `fonte-partes.json`; servem de corpo de prova da cobertura da família, medido de novo.

## O mecanismo proposto: camadas com dono e um vocabulário só

Primeira regra: o carro é construído em camadas ordenadas, e cada variação do armário é dona de uma camada. Uma camada só lê o esqueleto e as camadas abaixo, e só escreve no próprio volume. Isso impede o arco de quebrar a lataria por construção.

Segunda regra: os pontos com nome da prancha, os da família e as faces do sólido usam os mesmos nomes. O trecho entre `basePB` e `topoPB` na prancha é o trecho `paraBrisa` do perfil e a face `paraBrisa` do sólido. A conferência compara nome com nome, e o vidro vai "sobre a face paraBrisa" sem posição digitada.

### Camadas (y para cima, chão em y = 0, frente em +z, simétrico em x, mm)

- Camada 0, esqueleto (sem geometria): chão, centros das rodas, raio do pneu, plano da lataria, soleira, cintura, teto e abertura do arco (forma e folga).
- Camada 1, corpo de baixo (soleira até a cintura): perfil lateral com os arcos recortados, interseção com a planta e com a caixa na meia largura; sugere usar também a seção frontal (chanfro no ombro da cintura).
- Camada 2, estufa (cintura até o teto): perfil lateral com a seção frontal que afunila.
- Camada 3, ombro do arco: só o que passa do plano x = meia largura, pela mesma interseção; aparado pelo perfil do corpo, nunca sai pelo nariz ou pela traseira.
- Camada 4, vidros: testar `placa` e `rebaixado` (o vidro é a própria estufa intersectada com o contorno da janela e recuada), como hipótese medida.
- Camada 5, detalhes: para-choques, faróis, lanternas, grade, retrovisores, linha de porta, posicionados em fração da face nomeada; não mudam silhueta.
- Camada 6, rodas: por porta, não por geometria da família.

### Parâmetros (proposta a fechar com a pessoa)

| Camada | Parâmetro | Unidade | Faixa | Padrão |
|---|---|---|---|---|
| esqueleto | comprimento | mm | 2400 a 5600 | 4000 |
| esqueleto | largura (lataria nas portas, sem ombro) | mm | 1300 a 2100 | 1650 |
| esqueleto | altura | mm | 1100 a 2100 | 1400 |
| esqueleto | entreEixos | razão do comprimento | 0,50 a 0,72 | 0,60 |
| esqueleto | balancoDianteiro | razão do comprimento | 0,12 a 0,26 | 0,19 |
| esqueleto | diametroPneu | razão da altura | 0,34 a 0,60 | 0,44 |
| esqueleto | larguraPneu | razão do diâmetro | 0,25 a 0,50 | 0,34 |
| esqueleto | recuoDaRoda (negativo é para fora) | mm | -40 a 80 | 20 |
| esqueleto | alturaDaSoleira | razão do raio do pneu | 0,5 a 1,2 | 0,8 |
| esqueleto | alturaDaCintura | razão da altura | 0,50 a 0,72 | 0,62 |
| esqueleto | folgaDoArco | razão do raio do pneu | 0,06 a 0,25 | 0,11 |
| esqueleto | ladosDoArco | contagem | 6 a 16 | 10 |
| corpo | alturaDoNariz | razão da cintura | 0,75 a 1,00 | 0,94 |
| corpo | alturaDaCauda | razão da cintura | 0,80 a 1,05 | 0,97 |
| corpo | afunilamentoDaFrente (planta) | razão da largura | 0 a 0,20 | 0,10 |
| corpo | afunilamentoDaTraseira (planta) | razão da largura | 0 a 0,15 | 0,05 |
| estufa | baseDoParaBrisa (atrás do eixo dianteiro) | razão do entre-eixos | -0,15 a 0,35 | 0,18 |
| estufa | inclinacaoDoParaBrisa (da vertical) | graus | 15 a 65 | 50 |
| estufa | comprimentoDoTeto | razão do comprimento | 0,15 a 0,50 | 0,30 |
| estufa | fimDaEstufa (em relação ao eixo traseiro) | razão do entre-eixos | -0,30 a 0,30 | 0 |
| estufa | afunilamentoDaEstufa (por lado) | mm | 0 a 200 | 100 |
| estufa | moldura | mm | 40 a 120 | 70 |
| ombro | salienciaDoOmbro | mm | 0 a 140 | 60 |
| ombro | alturaDoOmbro (do topo do arco à cintura) | razão | 0 a 1 | 0,5 |
| ombro | extensaoDoOmbro (meia extensão) | razão do raio do arco | 1,0 a 1,8 | 1,3 |
| ombro | chanfroDoOmbro | razão | 0 a 1 | 0,5 |

Derivados, nunca digitados: balanço traseiro, bitola, raio do arco, inclinação do vidro traseiro.

Escolhas entre formas prontas: `formaDoArco` (redondo, achatado, quadrado); `ombroDoArco` (nenhum, labio, bolha, caixa); `perfilDaTraseira` (tres-volumes, dois-volumes, fastback, perua); `perfilDaFrente` (capo-longo, cunha, frente-curta); `vidro` (placa, rebaixado); `perfilDaPorta` por último, porque em low poly a linha só existe como sulco e custa triângulo. Em cada perfil, a opção `livre`, com os pontos vindos direto da prancha. Cada forma pronta é um trecho normalizado entre duas âncoras do esqueleto.

### Composição sem quebra

O ombro lê do esqueleto o centro da roda, o raio do arco e o plano da lataria, e escreve só em x maior que a meia largura. Prova mecânica: teste de invariância por camada, em que mudar um parâmetro do ombro deixa idêntico o hash da malha do corpo e da estufa, rodado na matriz inteira de escolhas nos pontos mínimo, médio e máximo. Começar pelo ombro é estruturalmente certo: é a única variação cuja camada nenhuma outra lê.

### Restrições e mensagens

A validação recusa o que não se constrói ou rompe um contato; proporção estranha é aviso, nunca recusa. Exemplos de recusa com parâmetro e valor que serve: arco de trás a menos de 80 mm da traseira; topo do arco a menos de 60 mm da cintura; arcos que se tocam; soleira acima do centro da roda mais 0,7 do raio do arco; pneu para fora da lataria sem ombro; face do pneu além da face do ombro; base do para-brisa, teto e fim da estufa fora de ordem ou teto menor que 150 mm; ombro aparado em mais de 30% da área; linha de porta fora do vão entre os arcos. Recomenda acrescentar ao contrato de família o tipo `escolha` com opções nomeadas (mudança em `src/autoria/familia.js`, serve a qualquer família).

### Prancha e parâmetros

Uma tabela de medidas só, com os nomes do esqueleto. A família expõe os contornos 2D que vai extrudar, e a comparação com a prancha é 2D contra 2D, por trecho, antes de existir malha. Da prancha para a família, os parâmetros saem por conta direta dos pontos com nome; para as escolhas, a ferramenta lista as formas prontas pela distância ao trecho da prancha. O carro de base pode ser exatamente a prancha (tudo `livre`), e as formas prontas nascem de pranchas aprovadas: o armário cresce por colheita, não por invenção.

### Variações lado a lado

Sobre `npm run variantes`: uma folha por eixo, até quatro células, o resto igual ao carro de base, com lateral e a silhueta do base em linha fina, três quartos, nome, valores trocados e triângulos. Para o ombro, as vistas que importam são a frontal e a de cima. Dois eixos em grade. A escolha da pessoa fica gravada por opção.

### Conferências antes do crítico

Contornos da família contra a prancha por trecho; pontos nomeados contra a prancha; silhueta nas três vistas; estrutura (sólidos fechados, contatos, folga do pneu, pneu dentro do ombro, vidro contido na estufa, simetria); triângulos por parte; determinismo. Folha limpa só autoriza o crítico.

### Orçamento

Alvo de até 1.500 triângulos no carro de base e teto de 2.000 no pior canto da matriz. As rodas são mais de um terço; `ladosDoPneu` e `ladosDoArco` são os botões do orçamento.

### Núcleo e família

No núcleo, sem domínio: o ajudante de sólido pelas vistas com faces nomeadas e relato de fidelidade; a composição de contorno por trechos entre âncoras; placa sobre face nomeada com margem. No contrato de autoria: o tipo `escolha`. Como ferramenta geral: contornos da família contra a prancha, a folha do armário, o teste de invariância. Na família: esqueleto, camadas, perfis, restrições, predefinições e orçamento.

## Mudanças propostas nos planos

Plano 1: fixar já o vocabulário (10 a 20 pontos nomeados no gate); desenhar a seção frontal pelo eixo da roda e a vista de cima com o ombro; marcar os trechos de escolha como camadas nomeadas; declarar que a procedência das medidas é a pessoa, para a prancha não nascer bloqueada; dizer qual vista manda em quê e medir à parte a incoerência entre as imagens geradas; separar a causa de cada intervenção (descrição, imagem, ferramenta ou skill).

Plano 2: depois do planejamento, a prova 2D antes do ajudante no núcleo; a fatia 1 entrega a ficha do motor aprovada pela pessoa; declarar o tipo `escolha` como núcleo do plano; corrigir o filtro do conferidor; decidir a roda low poly; pôr um segundo eixo cedo (ombro, forma do arco, traseira, frente, porta); gate com números (contornos até 5 mm por trecho, silhueta de pelo menos 0,98 e pior desvio até 15 mm, pontos até 5 mm, matriz 100% válida ou recusada com mensagem, invariância, até 1.500 e 2.000 triângulos, determinismo, aprovação de cada opção); escrever o limite aceito da técnica; fazer a ficha antes de abrir o gerador antigo.

Plano 3: sessões novas por caminho com o mesmo pacote; dois carros, um coberto pelo armário e um que pede perfil inexistente; a pessoa julga sem saber o caminho; definir o caminho curto com precisão e medir a taxa de falso limpo; a skill nasce como rascunho no plano 2 e é testada no 3.

## Riscos

O armário crescer mais rápido que a aprovação (limitar a quatro opções por eixo); parâmetros demais (26 é o teto, com predefinições como entrada); o vidro rebaixado ler pior; a opção `livre` esvaziar o armário (medir o uso).

## As 5 recomendações de maior impacto

1. Um vocabulário só entre prancha, família e sólido, fixado já no plano 1.
2. Camadas com dono e o teste de invariância por hash na matriz de escolhas.
3. Contornos 2D da família contra a prancha antes de qualquer malha, com a opção `livre` e a colheita de formas prontas.
4. No plano 1, a seção frontal pelo eixo da roda e a vista de cima com o ombro, e os trechos de escolha como camadas.
5. Resolver antes do plano 2 o tipo `escolha` no contrato de família, a roda low poly e o conferidor contra a prancha.
