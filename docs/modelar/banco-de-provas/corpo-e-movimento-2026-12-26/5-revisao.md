# Revisão adversarial da proposta

Marcas: [cód] lido no código; [ens] rodado agora; [jogo] documento ou pacote do projeto do jogo, só leitura; [op] opinião minha.

## Veredito

Seguir com mudanças. As camadas e a saída por glTF aguentaram. Precisam mudar antes do plano: a descrição do movimento, a lista de clipes, a etapa B e o nível 0.

## Achados que bloqueiam o plano

**1. "Descrição sem ângulos" não descreve golpe, queda nem coluna.** Contato e trajetória do pé bastam para andar. No golpe, a posição da mão não diz para onde
o cotovelo aponta: há infinitas soluções. Na queda não há apoio fixo, e tronco, pescoço e cabeça não têm ponta que toque o chão. A perna de quadrúpede com três
trechos também tem solução aberta. O relatório 3 diz as duas coisas: que não se guardam ângulos e que golpe e queda são poses-chave.
Menor mudança: a pose-chave guarda, por cadeia, alvo com posição, orientação e direção do joelho ou cotovelo; para tronco e cabeça, aceita giro nos eixos
nomeados da junta. Os contatos podem mudar ao longo do clipe e aceitam mão, joelho ou costas, em superfície declarada.

**2. A lista de clipes não é a do jogo.** A ficha do inimigo, aprovada em 2026-12-26 [jogo: `documentos/design/mecanicas/zumbi.md`, cópia `kind-kalam-fe0155`],
pede vagar a 1,0 m/s, investigar a 2,5 e perseguir a 5,5; golpe com 0,4 s de preparo; bater em porta e parede; escalar 1,0 m em 1,5 s. Ela também diz que ainda
não há arma, vida do inimigo nem combate. A proposta traz reação e morte, que nada dispara hoje, e não traz parado, as três velocidades nem a escalada. O
relatório 3 recomenda corrida a 2,5, e a de 5,5 é extrapolada: passada de 3,7 m a 190 passos por minuto dá 5,9 m/s, 7% acima, e a ficha tolera 5%.
Menor mudança: etapa D com parado, 1,0, 2,5, 5,5 e golpe. Escalada em seguida; reação e morte quando houver combate. A passada sai da velocidade e da cadência.

**3. A etapa B testa o movimento mais fácil, e a generalidade chega depois de tudo pronto.** O próprio relatório 3 aponta o golpe como o ponto fraco: pose feita
por IA sem referência. Pela ordem atual, a pessoa só vê um golpe na etapa D, depois de pago o corpo contínuo. Se reprovar, o método de poses cai tarde. O
quadrúpede na etapa E acharia erro no formato com vários clipes já gravados nele.
Menor mudança: a B, com figura de palitos, inclui andar, perseguir, um golpe, uma queda e quatro apoios com os mesmos parâmetros. A E vira só confirmação com corpo.

**4. Falta a transição entre clipes.** O jogo muda de 1,0 para 2,5 e 5,5 m/s e mistura os clipes. Medi a mistura meio a meio de dois andares por ângulo [ens, só uma
perna no plano lateral, script descartado]: com as fases alinhadas, o pé no apoio desvia até 0,18 m/s da esteira; com 10% de defasagem, 1,50 m/s; com 25%, 2,65.
Cada clipe pode passar sozinho em todas as medidas e o inimigo patinar no jogo.
Menor mudança: todo clipe de locomoção começa no mesmo contato, declara fase e velocidade, e a medida roda também na mistura entre vizinhos. Golpe declara de que
pose sai e a que pose volta.

**5. O nível 0 não atende "poucos ossos".** A pessoa pediu do jogo mais simples, com poucos ossos, ao mais complexo. A regra "tronco igual em todos os níveis"
obriga 19 a 22 ossos já no nível 0 (relatório 2), enquanto o relatório 3 descreve o simples com quadril e um ou dois por membro. Os dois não valem juntos.
A regra só é necessária quando o mesmo clipe gravado toca em dois corpos. Como a descrição é resolvida de novo para cada corpo, níveis diferentes podem ter
árvores diferentes.
Menor mudança: tronco idêntico só entre as malhas de distância do mesmo personagem. Entre níveis, um mapa declarado diz quais ossos se fundem, e o clipe é recalculado.

## Achados que deveriam entrar

**6. A etapa A não mede o que promete.** Quarenta cópias de um braço de dois ossos não dizem o custo de 40 corpos. O limite já existe: 1,5 ms por quadro para todos os
inimigos, e o texto não diz se inclui animação e pele [jogo]. Menor mudança: o ensaio usa um corpo sintético de 22 ossos, com 1.500 e 5.000 triângulos e Animator
ligado, e a pessoa ou o jogo define a parte do 1,5 ms que cabe à animação.

**7. O importador marca todo clipe como ciclo, golpe e morte inclusive.** `GltfImporter.cs:230` põe `loopTime = true` em todos. Além disso, a malha com pele chega com
`updateWhenOffscreen` ligado, que a documentação do pacote diz ter custo. Menor mudança: o arquivo ao lado do `.glb` declara, por clipe, ciclo, velocidade, fase e
eventos; o script do jogo aplica isso e trata os limites da malha. A etapa A passa com um clipe em ciclo e um que não repete.

**8. "Até 4 ossos por vértice" depende da qualidade do jogo.** O projeto usa 1 na Very Low, 2 em Low, Medium e High, 4 na Very High e sem teto na Ultra, a padrão do
computador [jogo: `QualitySettings.asset`]. Um ombro aprovado com 4 muda em High. Menor mudança: nível 1 com no máximo 2, e poses de teste medidas com 2 e com 4.

**9. Os números da caminhada não fecham com as tolerâncias.** Refiz o ensaio da perna: com 8 chaves nos contatos, o erro vertical é 7,7 mm, e a tolerância
citada no relatório 4 é 5 mm; só com 12 chaves cai a 4,0. Em degrau com 8 chaves, o escorregão é 147,5 mm. Menor mudança: a tolerância é do perfil, e o degrau dispensa a
medida de escorregão por declaração. Com raiz parada, a falta de altura do quadril pede osso de pé já na B.

**10. Raiz parada não cobre golpe com avanço, escalada nem queda.** O corpo sai da cápsula do jogo e volta de repente ao fim do clipe. Menor mudança: o arquivo ao
lado leva a curva de deslocamento como dado; o clipe segue parado e o jogo decide se a aplica.

**11. Tronco e braços separados, e contato das mãos.** Golpear andando pede que o clipe do golpe mexa só do tronco para cima. Bater em porta pede altura do alvo.
Menor mudança: cada clipe declara as cadeias que comanda e o alvo da mão. Se no jogo ele para antes de bater, a mistura por partes fica para depois: é pergunta à pessoa.

**12. Formato salvo e aprovação não aparecem na proposta.** O CLAUDE.md exige conteúdo versionado. Já há dois esqueletos sem ligação e um `ANIMACOES` que a receita
não lê; a proposta criaria o terceiro. E uma correção na cinemática muda todos os clipes: sem regra, ou tudo volta à pessoa, ou passa sem ela ver.
Menor mudança: um formato só, com versão, e o destino dos dois antigos decidido no plano. A aprovação guarda o hash do clipe gravado; quando muda, a ferramenta diz
o maior deslocamento, e só acima de um limite escolhido pela pessoa o clipe volta a ela.

**13. O lugar no repositório não está dito, e falta o plano.** "O núcleo conhece cadeia, apoio, curva e evento" pode ser lido como pôr marcha em `procedural/nucleo`.
Menor mudança: no núcleo ficam só árvore, pesos e deformação; movimento, cinemática e medidas vão para módulo próprio, e os corpos para dados. Nada começa sem
rascunho de plano aprovado, com território separado do plano ativo.

**14. O núcleo atual perde pesos em silêncio.** Repeti os ensaios: 36 de 72 vértices sem peso após `espelha`, 24 de 68 após `unir`. Um corpo feito de um lado e espelhado
teria metade presa no lugar. Menor mudança: recusar vértice sem peso em peça com esqueleto, antes da etapa C, e corrigir os dois erros da skill `criar-peca`.

**15. Roupa e distância não têm decisão.** Menor mudança: no primeiro inimigo, roupa é cor e volume do próprio corpo; camada separada só com pesos copiados do corpo e
medida de cruzamento. Malhas de distância saem do gerador, com menos lados, se o ensaio de custo pedir.

**16. Página de revisão e Unity podem divergir.** Menor mudança: a etapa A compara a posição dos ossos na Unity com a calculada aqui, em instantes fixos, e a pessoa
vê o clipe uma vez no jogo antes de fechar a etapa D.

## Ordem, corte e equipe

- O maior risco não está na A [op]. O código do pacote já responde boa parte dela, e a falha tem saída barata: um script do jogo monta o clipe a partir de um arquivo
  nosso, sem trocar o glTF da malha. A qualidade do movimento feito por IA não tem saída pronta. A continua primeiro por ser curta, e a B não precisa esperar por ela.
- Cortar do primeiro plano: camada 5 inteira, arquivo de massas, níveis 2 e 3, reação, morte e quadrúpede com corpo. O plano 1 vai de A a D; o resto fica como lista.
- Na etapa C, limitar as rodadas da costura e só então ir ao campo implícito. Fazer os dois sempre custa o dobro.
- Agentes: quantidade certa. Falta o ensaio do `critico-de-movimento` ter lugar (a B, com os palitos). O `modelador` só recebe a ficha de movimento depois que ela
  existir, porque a definição dele é de forma parada. Falta dizer quem faz e mantém o script do jogo, que está em outro repositório.

## O que conferi

| Afirmação | Resultado |
|---|---|
| Ossos, `pesar`, 4 influências, teto de 32, repouso sem giro (rel. 1 e 2) | confere [cód `nucleo.js:431`, `atributos.js`, `adaptador.js`, `animacao.js`] |
| Exportador sem pele nem animação; validador glTF já instalado | confere [cód] |
| Skill `criar-peca` com `ESQUELETO` como objeto e trilha com `osso` | confere: um quebra, o outro não move nada [ens] |
| Perda no cotovelo a 90 graus: 35,4 contra 50 mm | confere [ens] |
| Tabela de erro por número de chaves | confere [ens]; só uma perna, sem pé |
| "Não sei se há importador na Unity do jogo" (rel. 1) | respondido: Unity 6000.6.11f1 e glTFast 6.22.0 instalados [jogo] |
| "Não sei se degrau e cúbica são preservados" (rel. 3) | o pacote trata degrau, linear e cúbica em casos próprios [cód]; não toquei na Unity |
| Clipes não vêm ligados (rel. 2 e 3) | confere: cria um Animator vazio e não monta controlador nem avatar [cód] |
| Criar avatar Generic por script | confere na página oficial; raiz vazia significa sem movimento de raiz |
| `levelSet` determinístico (sem resposta no rel. 2) | mesmo hash em 3 processos, nesta máquina [ens]; Linux, onde roda o CI, sem prova |
| Hof: passo = 1,1 · raiz da velocidade | confere; é passo, e o relatório dobrou certo |
| Donelan e Kram, Malisoux, limiares de escorregão, estudos de visão | não confirmei; o PDF do primeiro não abriu como texto |

## O que tentei derrubar e resistiu

- Sinal trocado de rotação na Unity: o pacote escolhe o caminho curto na interpolação linear.
- Mistura linear como único alvo: as alternativas exigem código próprio no jogo.
- Pesos pelo próprio gerador: evitam o defeito de pegar o membro vizinho; o risco fica no ombro e no quadril, que a C já isola.
- Parar por medida e pessoa, nunca por nota: o histórico do repositório sustenta.
- Física no jogo para boneco solto e terreno: o terreno é escavável, então não há como gravar isso aqui.

## O que muda este veredito

Refazer, se a pessoa reprovar golpe e perseguição em palitos depois de poucas rodadas: aí o método de criar movimento é que está errado. Seguir sem o corpo contínuo, se o
custo de 40 corpos estourar o limite ou se ela aceitar partes separadas.

Não verifiquei nada dentro da Unity em execução.
