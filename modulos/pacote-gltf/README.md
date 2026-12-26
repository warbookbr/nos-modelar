# Pacote para o jogo

`npm run pacote -- montar --id=<id> --versao=<a.b.c> --saida=<pasta> --nivel=perto=<a.glb> --movimentos=<a.movimentos.json>` faz de arquivos `.glb` já exportados a pasta `<saida>/<id>/`, com um `modelo.<nivel>.glb` sem clipes, o `pacote.json` (`modelar.pacote@1`) e o `relatorio.json`, e a pasta `<saida>/comum/<classe>/`, com o esqueleto, os clipes e os movimentos que todos os pacotes da mesma classe usam. `conferir` e `comparar` leem essas pastas; `npm run pacote -- --ajuda` lista as opções.

A classe é o sha256 dos nomes, pais e repouso do esqueleto. Materiais lisos de mesma superfície viram um, com a cor no vértice, e o nome dele depende só da superfície (`opaco-r90-m0`). Material com imagem e material transparente ficam como vieram. A fusão acontece dentro de cada malha, e um objeto de várias partes continua com uma malha por parte.

Nome de nó, malha, material, osso, clipe, nível e evento é identidade permanente. `comparar` chama de correção a mudança só de valores, de menor a que acrescenta e de maior a que some um nome, muda pai ou repouso de osso, classe de material ou a repetição de um clipe. A maior pede `--tabela`, um JSON `{ "clipes": { "antigo": "novo" }, "nos": { "antigo": null } }`, em que `null` diz que o nome saiu de propósito.

O módulo não conhece objeto nenhum: não importa família, e um teste recusa palavra de domínio no código dele. O que o pacote ainda não leva é câmera, alvo de morfo, compressão e arquivo de fora, e cada um é recusado.
