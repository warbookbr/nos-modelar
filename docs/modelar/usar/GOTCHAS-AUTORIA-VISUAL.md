# Gotchas de autoria visual

**Estado:** regra operacional obrigatória para qualquer família cuja qualidade
seja julgada visualmente (veículos, robôs humanoides e peças mecânicas). Este
documento existe porque uma geometria estruturalmente válida pode ser, ainda
assim, uma forma visualmente absurda.

## Regra zero: o absurdo visual veta o avanço

Se uma imagem individual não é reconhecível como o objeto pretendido, a rodada
está **reprovada**. Não importa que a receita execute, a malha seja fechada, os
hashes coincidam ou uma métrica local esteja verde. Um carro que parece cápsula
com rodas, uma cabeça que parece objeto solto, ou um robô com membros sem
ligação interrompem a execução naquele ponto.

O usuário não é gatilho de revisão. O sistema deve fazer essa checagem antes de
anunciar êxito, solicitar aprovação ou abrir a etapa seguinte.
## O que falhou e não pode se repetir

| Gotcha | Por que engana | Bloqueio obrigatório |
| --- | --- | --- |
| Malha fechada tratada como objeto bom | Topologia não mede caráter, proporção nem reconhecimento. | Nunca promover por fechamento/manifold. |
| IoU/silhueta global verde | Pode esconder cabine, arcos, frente, traseira e conexões erradas. | Veredito visual por vista; a regra de que métrica não aprova forma está em `LACO-VISUAL.md`. |
| Painel/mosaico | Miniaturas escondem desconexões, faces invertidas e proporções ruins. | Abrir referência, render e comparação separadamente em tamanho nativo. |
| Volume genérico parametrizado | Estações ou primitivas suaves tendem a gerar cápsulas, caixas ou bonecos articulados. | Usar gramática da família antes de gerar a primeira forma. |
| Peças feitas isoladamente | Uma peça aceitável pode falhar ao ser montada. | Validar encaixe, oclusão e silhueta do conjunto em cada alteração. |
| Perspectiva bonita compensando ortográfica ruim | Uma câmera pode esconder erros fundamentais. | As vistas ortográficas críticas têm veto independente; perspectiva é auxiliar. |
| Mudança por métrica sem reabertura visual | Um número melhora enquanto a forma piora. | Toda alteração que muda geometria regenera e reinspeciona todas as vistas afetadas. |
| Métrica que muda com a densidade da malha | Diedro, segunda diferença e curvatura por vértice medem o PASSO da amostragem, não a forma. A mesma superfície troca de veredito só refinando. | Toda métrica angular normaliza pelo comprimento da aresta, ou o corpus é reamostrado para densidade comum antes de comparar. |
| Detector que devolve `passa` fora do seu escopo | Aprovação por vacuidade: o gate fica verde porque não tinha o que medir. | Fora de escopo devolve `indeterminado` ou "não conferido", com o motivo. Nunca `passa`. |
| Crítico recebendo só o render | Sem o alvo ao lado, a única pergunta possível é "isso parece um carro?", e a resposta não aponta contra o quê. | Crítico recebe o alvo ao lado do modelo, no pedido de `npm run vistas:critica` ([O laço do crítico](REFERENCIA-E-CRITICA-VISUAL.md#o-laço-do-crítico)). |
| Alvo inventado pela IA usado como referência | Um número que a IA escolheu vira "medida" na rodada seguinte e ninguém confere. | Alvo sem procedência medida é `não vinculante` no próprio documento. |
| Método diagnóstico aplicado a problema generativo | Sempre acha um defeito, então dá sensação de progresso enquanto a forma não anda. | Sintoma de parada: os achados encolhem e a nota não sobe. Ver `METODO-DIAGNOSTICO-E-SEU-LIMITE.md`. |
| Relação semântica confundida com apoio físico | `pai:` organiza a árvore sem prender nada: nome certo, peça flutuando. Vale para painel no chassi, braço no ombro, cabeçote na coluna. | Apoio, encaixe, folga e eixo são declarados por geometria e validados depois da resolução, nunca pela hierarquia. |
| Blockout tratado como modelo final | Caixas e cilindros provam composição e identidade, e por isso parecem prontos. Produz carroceria-caixa, robô-boneco, máquina sem volumes funcionais. | Blockout só avança identificado como blockout, com etapa de refinamento explícita. |
| Coordenadas soltas sem cadeia de apoio | Cada parte recebe posição independente; nada denuncia que o conjunto não se sustenta. | Declarar cadeia verificável do plano de apoio até a peça, e medir contra ela. |
| Resolução escolhida sem olhar a silhueta | Receita válida e curva facetada: 16 lados passam no teste e aparecem na vista. | Lados escolhidos por raio, curvatura e peso na silhueta; toda curva protagonista inspecionada em ortográfica e em aproximação. |
| Booleana entre superfícies quase rentes | A malha sai fechada e o `descrever` verde, mas a costura pula entre as facetas das duas superfícies e deixa degraus, leques e sombra manchada. No ombro de 2026-09-29 o defeito foi atribuído ao núcleo antes de ser medido. | Unir só superfícies que se cruzam com ângulo franco, ou deixar uma inteira dentro da outra; conferir em arame e em zoom a 1600 px. Caso completo em `GOTCHAS-POR-OPERACAO.md`. |
| Dobra aceita que esconde a ruga na ponta da cadeia | A régua de dobra testa a região só no centro da cadeia, e a ruga no alto da coluna do para-brisa do furgão (2026-11-09) passou porque a crista estava em `PLANO.dobrasAceitas`. A média de 53 arestas não muda por causa de uma. | A região aceita vale só quando a caixa inteira da cadeia cabe nela, e o `descrever` imprime as duas pontas; `npm run crista:regularidade -- <peça>` mede o diedro e a direção aresta a aresta e diz onde, com a posição em mm, e `--imagem` mostra a chapa em volta do achado. |
| Saliência desenhada que a régua de ondulação acusa como calombo | A lombada de dupla curvatura (para-lama largo, rebaixo côncavo em cunha) se lê como calombo no ajuste local: 60 mm de saliência saíram como 3,57 mm contra o limiar de 0,3 mm numa prova de 2026-11-14, e o caminho mais curto para silenciar a régua era achatar a forma pedida. | Declarar a feição em `PLANO.saliencias` (`regiao`, `sentido` fora ou dentro, `amplitudeMm`, `motivo`), como as dobras em `PLANO.dobrasAceitas`: a régua tolera na região só o resíduo esperado da amplitude declarada (7,5%, 4% do sinal contrário e 1,5% no entorno) e acusa o que passa disso, a ondulação somada a ela e a que está fora da caixa. A saída traz o desvio medido contra a feição. |
| Ver um ponto recortando captura de 3.200 px | Cada recorte leva de 4 a 15 min e a captura recarrega a peça. | `--mirar=x,y,z` na bancada, `--zoom=<vista>:mm:...` na análise, e `vista:rapida --ate-passo=N` quando só a chapa importa ([`PARE-E-ANALISE.md`](PARE-E-ANALISE.md#olhar-de-perto-sem-recortar-captura)). |
| Detalhe antes do envelope funcional | Detalhe dá sensação de avanço enquanto a proporção ainda está errada, e depois trava a correção. | Ordem obrigatória: envelope e escala, volumes estruturais, interfaces, só então detalhe. |
## Pipeline mínimo que vem antes de modelar

1. **Contrato da família.** Declarar os componentes que tornam o objeto
   reconhecível, suas relações e as vistas que revelam cada relação.
2. **Alvo por vista.** Vincular cada referência individual a hash, enquadramento
   e pergunta visual. Não usar uma prancha como evidência.
3. **Crítico visual bloqueante.** Para cada vista, extrair e comparar marcos
   semânticos da referência e do render. O crítico devolve o veredito com nota
   e defeitos de [O laço do crítico](REFERENCIA-E-CRITICA-VISUAL.md#o-laço-do-crítico),
   e a rodada só fecha com nota 8 sem defeito; imagem cortada ou ilegível é dita
   antes da nota e bloqueia.
4. **Bloco semântico inteiro.** Criar o corpo conectado do objeto, não uma
   coleção de primitivos. Para veículo: carroceria, cabine, quatro rodas dentro
   dos arcos, frente e traseira diferentes. Para humanoide: tronco, pescoço,
   membros e juntas com continuidade espacial. Para peça: volume funcional,
   interfaces e vazios requeridos.
5. **Evidência pareada.** Gerar para cada vista: referência, render, diferença
   e registro textual dos achados. Cada arquivo é aberto individualmente.
6. **Veto e correção localizada.** Cada defeito identifica a parte e a vista
   que falharam; corrige-se esse contrato, não se aplica “suavização” global.
7. **Aprovação humana somente depois.** O usuário valida direção e intenção
   depois que a rodada do crítico fecha. A aprovação não substitui o
   histórico de evidências.
## Crítico visual: responsabilidades e limites

O crítico não tenta decidir se a arte está bonita. Ele bloqueia defeitos
observáveis e incontestáveis antes que contaminem as etapas seguintes.

| Família | Marcos mínimos bloqueantes |
| --- | --- |
| Veículo/carro | quatro rodas associadas aos arcos; cabine integrada; silhueta baixa e larga; frente e traseira distinguíveis; planta não retangular; sem partes flutuantes. |
| Robô humanoide | cabeça ligada ao pescoço/tronco; tórax com volume; ombro–braço–antebraço–mão e quadril–perna–pé em cadeia contínua; simetria declarada quando esperada; sem membros isolados. |
| Peça mecânica | volume principal; interfaces de montagem; vazios/furos funcionais; espessura mínima; eixos e simetrias declarados; sem interseção ou folga não intencional. |

Um avaliador não pode aprovar por “parece razoável” se faltar um marco. Ele
precisa anexar a evidência da vista, os marcos encontrados/ausentes e a razão
do veredito. Métricas de distância, IoU, diedro ou continuidade complementam o
diagnóstico, nos termos da regra de `LACO-VISUAL.md` de que métrica não aprova forma.
## Política de parada e rastreabilidade

- Não existe sucesso implícito por gerar arquivos: a rodada só fecha com o
  veredito do crítico, e a medição reprovada nem chega a ele.
- Qualquer defeito apontado mantém a rodada aberta e bloqueia as etapas
  dependentes.
- A tentativa reprovada permanece rastreável, mas não é reutilizada como base
  geométrica sem uma decisão explícita que identifique o defeito corrigido.
- Um novo gerador ou uma nova família começa com um caso canário pequeno, mas
  completo, e precisa passar os marcos mínimos em vistas individuais antes de
  receber mais detalhe.
- “Sem evidência” e “não foi possível avaliar” deixam a rodada aberta, não são
  aprovação condicional.
## Registro consolidado de problemas já encontrados

As trinta e oito falhas medidas (V-01 a V-38) moram em
[`../historico/REGISTRO-FALHAS-AUTORIA-V.md`](../decisoes/HISTORICO-RETIRADO.md).
Elas saíram daqui por pesarem 15,6 dos 35,8 KB deste documento de leitura
obrigatória; a maior parte é o programa de carroceria N6, congelado.

**Consulte-a por `npm run lugar -- --trabalho=pesquisar` antes de abrir experimento de forma**; ela é evidência do que já se mediu, não regra. Redescobrir por conta própria algo
que aquela tabela já mediu é a falha V-31, e ela custou uma rodada inteira: o
canário N6 chegou a "silhueta não carrega topologia automotiva" construindo um
casco por interseção, quando `prova-secoes-por-medida` já tinha medido isso.

## Checklist antes de aceitar uma receita

Vale para qualquer objeto: o que reprovou uma prensa reprova uma carroceria pelo
mesmo motivo.

- A origem, os eixos, a escala e o plano de apoio estão explícitos?
- Toda parte estrutural tem apoio, interface ou relação de montagem verificável?
- A hierarquia semântica está separada das transformações físicas?
- O envelope funcional existe antes dos detalhes decorativos?
- A resolução das curvas foi escolhida pela silhueta e pela distância de inspeção?
- A receita usa a operação adequada para a forma, em vez de acumular cubos?
- As vistas críticas mostram continuidade, folga, alinhamento e reconhecimento?
- Os testes verdes cobrem exatamente o que afirmam cobrir?
- O material neutro continua convincente sem depender das cores?
- Cada reprovação aponta uma correção localizada e uma nova evidência?
## O que entregar junto com a forma

Uma autoria concluída entrega, além da receita executável:

1. envelope, escala, eixos e plano de apoio;
2. mapa de partes e relações físicas, separado da hierarquia semântica;
3. intenção ou prior de família para cada volume importante;
4. orçamento de resolução para curvas visíveis;
5. vistas críticas e perguntas de inspeção;
6. resultados estruturais e geométricos, incluindo o que **não** foi avaliado;
7. lista de pendências visuais, sem promover um blockout como final.
## Armadilhas por operação: elas moram na operação

As armadilhas de `loft`, `inflate`, `cilindro`, `arranja` e `furo` deixaram de
viver aqui e passaram a ser os `limites` de cada operação, em
`procedural/nucleo/uso-operacoes.js`. Quem consulta
`descrever_capacidade('loft')` recebe as dela junto com o schema, no momento em
que escolhe a operação — antes vinham num documento lido no começo da sessão, ou
não lido.

O caso completo de cada uma, com a peça que a originou e os números medidos,
está em
[`GOTCHAS-POR-OPERACAO.md`](GOTCHAS-POR-OPERACAO.md). O limite
diz o que evitar; o caso diz por que, e é o que faz a lição grudar.

A das tampas do `cilindro`, que ficam sem parte quando citadas sem
`tampa:'fundo'` ou `tampa:'topo'`, vivia arquivada sob "armadilhas de `loft`", onde
quem usava `cilindro` não a achava.

## Proporção: a medida que só a imagem corrige

Contagem, fechamento e orientação o conferente resolve por linha de comando. O
que ele **não** responde é se a coisa lê como o objeto certo — e essa foi a
correção mais repetida desta rodada.

A cabeça da maça saiu duas vezes como bola facetada antes de ler como maça de
abas. A causa era sempre a mesma: a aba tinha quase a mesma extensão na altura e
no raio, e seis delas a 60° preenchiam o espaço entre si. Só quando a altura
ficou bem abaixo do diâmetro da cabeça o vão entre as abas apareceu.

A regra que sobrou: **quando um detalhe repetido tem que ser LIDO como separado,
a folga entre as instâncias precisa ser visível na silhueta**, e silhueta se
confere olhando, com `--cores --modo=isolar --focar` na parte suspeita.
