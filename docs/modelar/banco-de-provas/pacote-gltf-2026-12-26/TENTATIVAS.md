# Tentativas

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| o nome da cena, que vinha do nome do corpo, solta os ids na troca de arquivo | prova na Unity com os arquivos exportados (controle) e com os do pacote, de cena `objeto` | 0 de 23 nós sem o pacote, 23 de 23 com ele | ficou |
| fundir os materiais lisos com a cor no vértice em 16 bits não muda a imagem | foto na Unity em 4 rumos, com o zumbi contra a pessoa como controle | maior diferença 1 de 255; o controle muda 252.619 pontos | ficou |
| conferir depois de gravar basta | `montar` com o pacote conferido só no disco | o defeito ficaria gravado antes da recusa | descartada: a conferência passou para antes da gravação |
| o validador do glTF devolve relatório para qualquer arquivo ruim | `conferir` sobre um nível de 12 bytes zerados | rejeita com texto, e a ferramenta imprimia `undefined` | ficou: vira `gltf-invalido`, com caso no teste |
| testar defeitos escolhidos basta para a conferência | revisão adversária, com o manifesto e o `.glb` alterados à mão | a conferência aceitava dezenas deles | descartada: o que se deriva dos arquivos é refeito, e um teste altera campo por campo |
| a classe pode ser o resumo do esqueleto | pacote com um osso a mais sobre a mesma saída | os clipes mudavam de pasta e o jogo perdia a ligação | descartada: nome declarado, com o sha256 no manifesto |
| trocar a pasta inteira no fim da gravação | leitura da pasta de prova | a troca apagaria os `.meta` da Unity | descartada: troca arquivo por arquivo, com volta |
| 9 instantes por clipe bastam para medir os limites do corpo fora da tela | 38 outros instantes de cada clipe no prefab | 129 mm de malha fora da caixa, no golpe | descartada: 30 instantes por segundo e 2 cm de folga, com 0 mm fora |
| o modelo importado tem sempre um objeto por nó do manifesto | instalar a caixa de um nó só | o glTFast junta o nó na raiz, e o prefab saía vazio | ficou: a raiz com malha conta como o nó |
| conferir cada pacote por si basta antes de copiar | instalar um pacote cuja pasta comum difere da instalada | os outros da classe ficavam para trás só com um aviso | descartada: recusado se algum instalado da classe não vier junto |
| conferir antes de copiar basta para não estragar o que há | revisão adversária, com pacote que falha no meio e arquivo só de leitura | foto de 16.958 pontos para 0 | descartada: os bytes de antes são guardados e devolvidos por classe |
| o colisor pode ser o mesmo pelo osso, forma e posição na lista | colisor novo na frente da lista | gatilho e camada do jogo passavam a outro colisor | descartada: `id` declarado no formato |
| o `LODGroup` pode ser refeito a cada instalação | jogo ajusta distâncias ou põe o próprio grupo | ajuste desfeito e grupo apagado | descartada: o `PacoteModelar` guarda o que o instalador gravou e só esse valor é trocado |
| o `.glb` e o arquivo de movimentos vêm sempre do mesmo exportador, sem conferir | movimentos com velocidade trocada | o pacote montava e conferia | descartada: o `.glb` leva o movimento em `extras`, e os dois são comparados |
| o PNG do corpo pintado cabe no teto se for mais bem comprimido ou levar paleta | deflate no nível máximo e paleta por cobertura com erro de até 4/255 | 4% a menos sem paleta; 6.615 cores, e a paleta pediria 608 | descartada: a imagem fica sem perda |
| o teto de 250 KB se alcança só com os tipos | peso, normal e coordenada de imagem em 16 bits | 301,6 para 247,2 KB | ficou: vira a terceira passagem |
| o teto de materiais 2 do computador serve a qualquer objeto | montar a caixa com opaco, emissivo e transparente | recusada, porque os três não se fundem | descartada: 3 no computador |
| a tabela renomeia um nível só com o nome dele | instalar a versão com `longe` renomeado para `distante` | recusada: cada nó do nível contava como sumido | descartada: o nó acompanha o nível na comparação e no instalador |
| o que o importador não lê aparece como falha de importação | projeto sem o módulo de imagem, com o corpo pintado | MONTADO sem a pintura, com o erro só no `.meta` | descartada: o instalador lê o `.meta` e conta as texturas |

