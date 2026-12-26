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
