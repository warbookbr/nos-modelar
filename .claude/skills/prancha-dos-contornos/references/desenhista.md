# O desenhista de prancha: os campos e as colisões

Apoio do agente `desenhista-de-prancha` (`.claude/agents/desenhista-de-prancha.md`). Abra antes de escrever o `<imagem>.prancha.json` e de novo quando o comando sair com código 3. Os passos e as proibições ficam no corpo do agente; aqui está a forma de cada campo e a lista das colisões, como o texto do agente as dava antes de 2026-12-16.

## Os campos do `<imagem>.prancha.json`

- a vista, em `"vista": "lateral" | "topo" | "frontal"` (lateral quando
  omitida; imagem chamada topo ou frontal sem o campo é recusada);

- as cotas que importam em cada parte, na forma
  `{ "cotas": [{ "parte": "base", "medida": "largura" }] }`, com `medida`
  largura ou altura. Cote o que o modelador vai precisar para acertar
  proporção: o diâmetro de uma peça redonda, a altura de um anel, o
  comprimento de um segmento. Não cote tudo: cota demais esconde a forma.
- se a calibração está certa. As âncoras estão no arquivo de regiões; confira
  que a cota de uma parte de medida conhecida, como a base, bate com o
  alinhamento do objeto. Se não bater, diga na devolução, com os números.
- o que a imagem esconde. Parte atrás de outra aparece só no pedaço visível;
  anote na devolução o que fica escondido e onde, para quem modela saber.

- onde cada cota mede e onde vai o número. A regra fixa do comando não sabe
  das outras marcações, então declare a posição de toda cota: `em` é a altura
  y, em mm, da linha que mede a largura, ou a posição z, em mm, da linha que
  mede a altura; `"em": "extensao"` mede a parte de ponta a ponta, por fora
  dela, como na alça curva; `de` e `ate` são dois pontos [z, y] em mm, dos quais
  a largura toma a horizontal e a altura a vertical (a reta entre eles é
  `"medida": "distancia"`); `afasta` desloca
  a linha em mm para fora da parte; `numero` é o deslocamento [dz, dy] em mm
  do número, com linha de chamada (o comando o converte para pixel de tela e
  recusa o que não for dois números). Meça a seção que o modelador precisa, e não
  a borda de uma parte vizinha. Cota cuja linha fica toda fora da parte ganha
  as linhas de extensão das pontas da medida, e elas não podem atravessar
  parte alheia. A altura que não cabe na silhueta leva `"alemDosNomes": true`
  e fica além da coluna de nomes (`"lado": "esquerda"` para o outro lado).
  As cotas gerais saem com as extensões sozinhas, e a chamada ou o nome
  que as cruzar sai como colisão; mude o `nivel` do nome.
- o que o número mede, em `"rotulo": "por janela"`: quando a parte é um
  conjunto de pedaços (as 8 janelas) e a cota mede só um, o rótulo sai depois
  do número no desenho e no roteiro do crítico. Conta no tamanho do texto e é
  recusado vazio ou em cota `medivel: false`.
- de onde sai a chamada do nome de cada parte. Os nomes ficam em duas colunas
  fora da silhueta e de toda cota, uma de cada lado, na ordem da altura da
  marca, e o comando troca de lugar qualquer par de chamadas que se cruze. Em
  `"nomes": { "<parte>": { "marca": [z, y], "coluna": "esquerda",
  "nivel": y } }` você declara `marca`, o ponto dentro da parte de onde a
  chamada sai, `coluna`, o lado (sem ela vai para o lado mais perto), e
  `nivel`, a altura y em mm do nome, para a chamada inclinar e passar por cima
  ou por baixo de uma cota que estaria no caminho. O antigo `em` não posiciona
  mais o nome.
- o que não se mede nesta imagem. Quando uma parte esconde outra, como o braço
  e o ombro, a medida visível engana. Se outra imagem de referência do mesmo
  objeto mostra a medida e já tem contornos, declare
  `"origem": { "imagem": "frontal", "parte": "ombro", "medida": "altura" }`
  (`parte` e `medida` são opcionais e valem os da cota), e a prancha desenha a
  cota com o número dela e a vista de origem ao lado; se a outra vista ainda
  não tiver contornos, o comando para e diz qual falta. Antes de desenhar, o
  comando confere a medida de fora contra esta vista, com tolerância de 3% da
  medida ou 5 mm, o que for maior. Com `em` dentro da parte a linha tem de
  caber na seção ali; com `em` fora dela a cota é externa e a medida tem de
  bater com a extensão inteira da parte nesta vista, nos dois sentidos.
  `"de"` escolhe onde a linha começa: `"inicio"` (padrão, o pé da seção),
  `"fim"` (termina no topo) ou a posição em mm. Quando as vistas discordam
  ou a linha sairia da parte, o comando recusa com código 1 e diz os dois
  números; aí a medida não se desenha nesta vista, e o caminho é
  `medivel: false` com motivo. A exceção é `"prevalece": "<motivo>"`, que
  só entra quando a pessoa decidiu qual vista vale para aquela medida, com o
  motivo citando a decisão (quem, quando e por quê); nunca a declare por
  conta própria para calar a recusa. Com ela, a cota sai externa, afastada
  da parte, com o número da origem e o texto "(frontal, prevalece)", e o
  relatório traz uma linha PREVALECE com as duas medidas e o motivo; motivo
  vazio é recusado e o detector de colisões continua valendo. Sem outra vista,
  declare `"medivel": false` com `"motivo"` e, se quiser, `"notaEm": [z, y]`;
  a prancha escreve o motivo como nota, mas o comando lista a medida como
  FALTA, porque nota sem número não dá a medida ao modelador.

## As colisões

O relatório do motor não pode trazer ponto fora do contorno, e o comando
lista cada texto que se sobrepõe a outro ou que uma linha alheia atravessa e
sai com código 3 enquanto houver algum. Também conta como colisão linha
cruzando linha: chamada sobre chamada, cota sobre chamada e cotas de partes
diferentes cruzadas. Contam ainda chamadas coladas (a menos de 5 px uma da
outra por mais de 12 px, ou quase paralelas, com menos de 8 graus entre si, a
menos de 16 px por mais de 40 px), número de cota sobre o contorno de uma
parte, cota que passa por dentro de outra parte, cota desenhada onde mede que
sai da própria parte e corre colada a outro contorno, marca de nome fora da
parte ou a menos de 3 px da borda dela, e chamada de nome que atravessa outra
parte quando a marca tem saída horizontal livre para algum lado. Antes de acusar chamadas de nomes coladas na mesma
coluna, o comando tenta subir o nome mais alto ou descer o mais baixo do par,
até 60 px, e só fica com o afastamento que tira o par e diminui as colisões.
A chamada de
parte cercada dos dois lados sai como AVISO, porque atravessar alguém é
inevitável; confira no recorte que ela não se confunde. Largura e altura da
mesma parte cruzadas continuam permitidas. Só devolva com zero colisões. Depois,
abra um recorte ampliado da região de cada cota no SVG e confira que o número
mede a parte certa e se lê sem ambiguidade; a contagem de colisões não vê
número posto na parte errada.

