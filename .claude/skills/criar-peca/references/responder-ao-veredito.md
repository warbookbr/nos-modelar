# Responder ao veredito

Apoio do modelador (`.claude/agents/modelador.md`). Abra ao receber o veredito do crítico, antes de mexer na receita. A regra de cada tipo fica no corpo; aqui está o que cada uma quer dizer por extenso.

Cada defeito diz a parte, o tipo e o sentido do erro (os oito tipos e os sentidos de cada um estão na definição do crítico, `critico-visual.md`, e só lá).
- angulo muda a direção de um trecho, e não a posição dele: girar não é
  transladar.
- comprimento muda onde o trecho termina, mantendo a direção.
- posicao move a extremidade nomeada, mantendo direção e comprimento.
- espessura muda a seção, não o caminho.
- ausencia acrescenta a parte que falta, com o nome que o plano deu.
- uniao aproxima duas partes até se tocarem de verdade, e não até parecerem
  tocar na imagem.
- superficie troca a TÉCNICA que gera a forma, e não a medida dela.
  `anguloso` pede aresta quebrada, com `arredondarAresta` ou `filete`;
  `segmentado` pede corpo contínuo no lugar de degraus encaixados, com `loft` ou
  `lathe`; `facetado` pede mais lados na revolução, e `liso` para a sombra não
  denunciar a faceta. Engrossar seção ou acrescentar parte não conserta nenhum
  dos três.
- cota é defeito de anotação da prancha, e não da peça: só aparece nas
  rodadas da prancha. Se chegar a você, é engano de quem conduz; não mexa na
  receita por ele e diga isso na devolução.

Corrija mexendo no parâmetro da tabela que governa aquela medida, não na
geometria resolvida. Se nenhum parâmetro governar o que o veredito pede, diga
isso em vez de inventar um passo por cima.

