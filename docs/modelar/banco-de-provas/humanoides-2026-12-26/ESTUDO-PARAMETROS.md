# Como geradores de personagem separam os parâmetros

Estudo de 2026-12-26 para a fatia 2, só do método: nenhum código, dado ou arquivo de terceiro entrou. Lido por busca, sem abrir o código de nenhum deles, e por isso vale como indicação.

| Fonte | Como separa | O que se aproveitou |
| --- | --- | --- |
| [MakeHuman, macros](https://makehuman-2.github.io/custom-toc/nerds/conf_macro) e [alvos](https://static.makehumancommunity.org/mpfb/docs/assets/targets.html) | poucos controles gerais (idade, músculo, peso, proporção) e, por cima, alvos de detalhe que se somam à malha-base | compleição por região separada da cabeça; o estado soma e multiplica sobre a base em vez de trocar a malha |
| [UMA, no Unity](https://gamedevacademy.org/unity-multipurpose-avatar-tutorial/) | a receita guarda a raça (esqueleto), os valores nomeados de forma, as peças de roupa por lugar e as cores compartilhadas | porte escolhido de lista, roupa como peças que dizem o trecho do corpo, cor por zona à parte da forma |
| [MetaHuman, predefinições e mistura](https://dev.epicgames.com/documentation/metahuman/metahuman-creator-blend-tool-in-unreal-engine) | rosto e corpo separados, a predefinição é ponto de partida e o personagem salvo leva os próprios dados | a ficha curta parte de um nome pronto e a salva escreve todos os valores, sem referência ao nome |
| [Left 4 Dead 2, feridas](https://developer.valvesoftware.com/wiki/Infected_(shader)) e [apresentação da GDC 2010](https://gdcvault.com/play/1012264/Shading-a-Bigger-Better-Sequel) | as feridas são uma camada aplicada a qualquer infectado, para não modelar cada combinação | o zumbi como estado aplicável a qualquer pessoa, com a ferida no estado |

Nenhuma das quatro nomeia os lugares do corpo do jeito que este plano pede. Os pontos nomeados (`barra-da-camisa`, `orbita.E`) são escolha nossa, para uma mudança no corpo de base não deslocar o que as camadas fazem.
