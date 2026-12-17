# Modelar peças low poly de paleta fixa

Guia das peças cartoon low poly que saem do Modelar para um destino com orçamento por arquivo, como as do plano [peças do jogo](../decisoes/PLANOS-ENCERRADOS.md).

A forma é feita de poucos sólidos fechados, um por parte, com chanfro simples e sem subdivisão, e o exagero cartoon vai na espessura e nos arredondamentos, e não na altura. O chanfro só vai nas arestas que ficam à vista: duas peças com chanfro encostadas formam um V que lê como fresta, então a face que encosta em outra sai sem chanfro (cubo, ou extrusão de planta chanfrada só nos cantos verticais). Uma peça de canto contínuo, como um cesto, sai de uma casca só, e não de painéis que se encontram no canto.

Cada cor é um material `liso` com uma cor da paleta do destino, a frente se declara em `TOPO.frenteDaPeca` e cada âncora é um ponto do `TOPO` chamado `ancora-<uso>` ou `ancora-<uso>-<n>`, em metro. A exportação confere a paleta, o orçamento, a frente e a origem, e para destino que calcula a normal na hora (flatShading) sai com `--sem-normais`, que reduz o arquivo a cerca de um terço:

```bash
node tools/modelar/exportar-gltf.mjs <receita> --paleta=<paleta.json> --orcamento=<triangulos>,<kb> --frente=+z --origem=chao --sem-normais --saida=<arquivo.glb> --manifesto=<manifesto.json>
```

`--origem=chao` centra a peça pela caixa envolvente, então uma peça assimétrica tem o pivô fora do centro dela; as âncoras acompanham o deslocamento.

O material transparente só entra pela paleta, com a mistura e a opacidade da entrada repetidas no material, e a peça que o usa sai com `--camadas=2`, que conta as peças transparentes atravessadas por retas verticais e pela vista oblíqua padrão (elevação 45°, azimute 45°, trocada por `--vista-obliqua=<elevacao>,<azimute>`) numa grade de 50 mm sobre a pegada e recusa a peça em que uma reta atravessa mais de duas.
