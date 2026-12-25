# Tentativas

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| as 46 peças separadas pelo nome cabem nas cinco famílias | abrir cada `.glb`, listar as partes com `medir.mjs` e desenhar todas, por família | 44 cabem; `jp-mesa-de-aco` e `jp-mesa-vitrine` não têm tampo sobre pés, coluna ou gaveteiro | ficou (parcial): a lista passa a 44 |
| a almofada em pé pode ser posta por medida fixa, como na receita do jogo | pousá-la com `assentar` duas vezes, para trás contra o encosto e para baixo contra o assento, e afundar 3 mm | a folga até os dois, antes de afundar, fica abaixo de 0,5 mm em 4 perfis, e o controle 20 mm acima é acusado (`estofado.test.mjs`) | ficou |
| `vestir --pousado` confere a almofada do sofá | rodar nos 6 `.glb` com almofada solta | acusa as 7 como sem apoio, porque só conta o que está embaixo, e não o encosto | descartada para a almofada em pé; o teste da família mede os dois apoios |
| a almofada do jogo assenta no chão | medir o ponto mais baixo de `jp-almofada` | fica 9 mm acima do chão, e o lado de baixo é um leque até um ponto só | ficou: a da família tem um assento plano de oito pontos em y = 0 |
