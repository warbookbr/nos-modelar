# Banco de provas da ferramenta de material (2026-12-17)

Provas do plano [ferramenta de material](../../planos/2026-11-08-ferramenta-de-material.md).

## Fatia 2: troca de material sobre a malha em cache

Medido em 2026-12-17, nesta máquina, uma captura por vez, com `npm run bancada -- furgao-realista --vistas=isometrica --ambiente=estudio`, o tempo de parede do comando inteiro (servidor, ativação, contatos, página e imagem). A linha de base remedida é a captura depois de mudar a receita, reproduzida com `--sem-cache`, porque editar o material na receita muda o hash dela e a execução inteira se repete: 236 s. Uma segunda captura sem a opção, com o cache por prefixo, levou 187 s e ainda executou a receita (87,9 s de ativação). Com `--materiais=<arquivo.json>` a receita não executa: a ativação lê a execução do cache em 8 s, a troca reescreve a receita da sessão e a impressão do neutro gravado, e a página usa o neutro sem executar. A captura com a lataria trocada para `#b02a20` levou 89 s, e a captura com o material da própria receita (`lataria` como declarado) levou 99 s. O resto do tempo é a página carregar a malha e desenhar.

A captura com o material da receita dá o mesmo PNG que sem a opção, byte a byte: as capturas da linha de base, sem a opção e com `--materiais` igual à receita têm o mesmo sha256, `36b87f468f7d7ff835f0c908f0f88cd29b80cf3adb88310127f3711bdf01afd8`. A captura com a lataria vermelha difere (`e04ec3df3468b67981c36ddd8fe6d6de83f86a1df8189ce597e016286789ce05`). As imagens ficaram em `tmp/prova-mat/` e não entram no repositório.

## Fatia 3: folha de opções numa abertura

Medido em 2026-12-17, na mesma máquina, uma execução por vez, com `npm run material:opcoes -- furgao-realista <opcoes.json>`, as três opções de branco de 2026-12-03 sobre o material `lataria`, vista isométrica, ambiente estudio, tempo de parede do comando inteiro. A primeira execução levou 234 s e a segunda 185 s, as duas com uma carga de página só. Na segunda, a primeira opção levou 90,2 s (servidor, navegador, ativação lida do cache em 9,6 s, carga da página e desenho), e as duas seguintes 51,9 s e 41,7 s: a troca vai à página aberta pela ponte, sem carga nem execução da receita, mas a página refaz o modelo inteiro ao receber a sessão nova. O teto do item 1 do gate é um quinto de três capturas da linha de base, 3 × 236 / 5 = 141,6 s, ou 47,2 s se a linha de base for lida como as três capturas somando 236 s; 185 s não cumpre nenhuma das duas leituras. Só a primeira opção já passa de 47 s, porque a carga e o desenho da página do furgão custam perto de 80 s.

As imagens são determinísticas e batem com a captura avulsa: as duas execuções deram o mesmo PNG por opção, byte a byte, e a opção `branco-b`, igual à declaração atual da lataria, deu `36b87f468f7d7ff835f0c908f0f88cd29b80cf3adb88310127f3711bdf01afd8`, o mesmo sha256 da captura da linha de base da fatia 2, embora tirada na página reaproveitada depois de outra opção. As imagens ficaram em `tmp/prova-mat3/` e não entram no repositório.

## Fatia 3: troca de material na página aberta

Depois da decisão de incluir a página da bancada no plano, a troca de material passou a ir aos objetos já desenhados, sem refazer o modelo. Medido em 2026-12-17, na mesma máquina e com o mesmo comando e as mesmas três opções, a folha levou 126,5 s com uma carga de página: a primeira opção, pela captura de sempre, 93,6 s; a segunda 16,4 s e a terceira 15,6 s, das quais a troca na página levou 1,4 e 1,5 s, o quadro 1,7 s e a foto o resto. O teto do item 1 é 3 × 236 / 5 = 141,6 s, a leitura que o plano faz da medida de 2026-12-03 (de 160 a 280 s por captura, teto de 96 s); a folha cumpre. A leitura de 47,2 s da seção anterior estava errada. Numa medida intermediária com dois quadros antes da foto, a folha levou 160,4 s.

As imagens da troca na página são iguais, byte a byte, às da captura de sempre: `branco-a` `d9ed8241c77c1609…`, `branco-b` `36b87f468f7d7ff8…`, que é também a da linha de base com o material da receita, e `branco-c` `58bb660315280262…`. O tempo varia nesta máquina: a mesma folha pelo caminho anterior levou de 185 a 287 s em execuções seguidas.

## Fatia 4: amostra rápida na forma de prova

Medido em 2026-12-17, na mesma máquina, uma execução por vez, com `npm run material:amostra -- materiais-de-prova:borrachaComRelevo`, tempo de parede do comando inteiro (servidor, navegador, núcleo, adaptador, os dois ambientes e a folha): 7,3 s, 6,7 s e 6,9 s, com o mesmo PNG nas três, sha256 `d147c2bb17017224ab41d1cfd0cf1b04ec077b9aae6047636cdbb06f3bbfbc95`. O teto do item 1 do gate é 30 s. Com `materiais-de-prova:tintaComVerniz` (esfera) duas execuções levaram 5,9 e 6,0 s e deram o mesmo PNG, `2e552deff54db46f…`. As imagens ficaram em `tmp/` e não entram no repositório.

## Fatia 6: biblioteca de materiais e a adoção na peça de prova

Medido em 2026-12-17 com `npx vitest run src/autoria/biblioteca-de-materiais.test.js`. A peça de prova `materiais-de-prova` adotou seis bases (tinta sólida com verniz, vidro claro, metal espelhado, aço pintado, borracha nos dois materiais do pneu e plástico acetinado); o anteparo do vidro e a lente com prismas seguem em literal, sem base que lhes caiba. O estado canônico da cena, com os materiais normalizados, a aparência da descrição e, de cada uma das malhas desenhadas, as faces, as propriedades do material do Three.js, o tamanho dos mapas e as primeiras coordenadas de textura, saiu igual byte a byte ao de antes da adoção, e a declaração serializada em ordem canônica também. O controle, com a aspereza do aço pintado mudada de 0,32 para 0,33, muda o estado. A amostra `npm run material:amostra -- materiais-de-prova:borrachaComRelevo` depois da adoção levou 5,7 s e deu o mesmo PNG da fatia 4, sha256 `d147c2bb17017224…`.
