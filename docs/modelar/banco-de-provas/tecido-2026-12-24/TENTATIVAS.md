# Tecido: as tentativas

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| a régua acusa o pano que entra no apoio mesmo quando nenhum vértice entra | `node medir.mjs --controle`: caixa a 5 mm, caixa 20 mm para dentro e triângulo cortado por uma quina | folga de 5 mm; fundo de 20 mm; fundo de 50 mm com 0 mm nos vértices | ficou |
| uma simulação por restrições de posição com passos fixos cabe na geração da peça | sonda descartável, pano de 1,8 m sobre caixa de 1 m, 512 a 4.608 triângulos, 3 s simulados | 0,1 a 1,4 s, esticamento médio de 0,27% a 0,64%, os mesmos bytes ao repetir na mesma máquina | ficou (parcial): falta o repouso e outra máquina |
| basta afastar os pontos do pano para ele não entrar no apoio | a mesma sonda, contando as arestas que entram mais de 1 mm | 36 de 544 arestas entram com 512 triângulos | descartada: a colisão precisa valer na aresta e na face |
| a grade com linhas nas quinas do apoio evita a face furada | `cair` sobre o leito e a mesa, amostras no vértice, na aresta e no meio da face | entrou de 0 a 5,5 mm conforme o caso; o pano escorrega e a linha sai da quina | ficou (parcial) |
| um acerto final, que empurra cada face repartida em 64 para fora, tira o resto | o mesmo, com o fio refeito entre os empurrões | de 5,5 mm para no máximo 0,1 mm, com 1,0% de esticamento; sem refazer o fio o esticamento ia a 9,7% | ficou |
| viés e dobra duros seguram a forma | maciez de 2e-8 e 4e-6 | o cobertor arqueia e sai da cama, porque o pano não cisalha | descartada: 4e-5 e 2e-4 |
| mais sobra na barra dá dobras maiores | sobra de 20% no cobertor | as pontas da cabeceira levantam do colchão | descartada: a dobra se mede sem a sobra, e o fio encolhe com pouca força |
| afinar o pano só onde a dobra aperta tira o cruzamento da espessura | toalha de mesa, 6 mm | de 4 a 16 pares cruzados para 0 | ficou |
| a origem declarada pela operação acha a parte do pano na receita | `parte` por `origem` | recusada: o núcleo só conhece as origens das operações dele | descartada: a parte sai por um raio a meio milímetro da maior face |
| afastar o pano até 5 mm quando a quina do móvel passa por ele | os extremos da família | as recusas por quina foram de sete medidas para nenhuma | ficou |
| o lençol cai por cima do cobertor com folga maior | folga de 1 a 24 mm | de 57 a 356 pares cruzados, ou o pano não para | descartada: o lençol termina onde o cobertor começa, com 0 cruzamento |
| a prega de quatro pontos com a mesma fundura serve para a cortina | desenho com luz lisa | parece telha ondulada | descartada: prega de seis pontos, diferente da vizinha, mais larga embaixo |
| a mesma largura de tecido em toda altura dá a cortina junta em cima | fundura achada por busca em cada fileira | prega funda no alto e rasa na barra, sem esticar | ficou |
| a toalha dobrada como uma fita só, com o lombo na frente | 140 triângulos | quatro camadas à vista e nenhum cruzamento | ficou |
| a espiral do rolo com o raio de fora igual a meio diâmetro dá o diâmetro pedido | rolo de 118 mm, 2 voltas | saiu com 107 mm, visto pelo teste | corrigida: o corte cresce até a maior medida ser a pedida |
| a cena sem atravessamento está certa | a pilha de rolos do armário | a pessoa viu o rolo de cima sem apoio de um lado; o rolo também se equilibrava numa quina | descartada: `apoio.js` confere os contatos e o centro de massa, e o rolo sai deitado num lado plano |
| a imagem do vestir mostra o que o jogo mostra | as quatro peças na Unity | saíram facetadas: a imagem supunha um sombreado que o arquivo não levava | corrigida: um ângulo só para os dois, e o teste lê as normais do `.glb` |
| o cobertor 40 mm mais longo cobre o canto do colchão nos pés | queda com `frente` de 0 a 90 mm | a borda cai torta | descartada: fica a forma aprovada |
