# Como uma IA entende, audita e corrige movimento, e que agentes e ferramentas isso pede

Estudo de 2026-12-26. "Verificado" é o que li no repositório ou na fonte citada; "opinião" é proposta minha, ainda sem ensaio. As fontes da web foram lidas por busca ou por resumo automático da página, e não por leitura integral dos artigos.

Termos: clipe é uma animação (andar, atacar); quadro é um instante dele; contato é o intervalo em que o pé deve estar apoiado; pele é a malha que dobra seguindo os ossos; peso é quanto cada osso puxa cada vértice; VLM é o modelo de IA que lê imagem e responde em texto.

## Resumo

O movimento deve ser auditado primeiro por número, depois por um crítico de imagem calibrado e por último pela pessoa vendo o clipe tocar. Basta um agente novo, o crítico de movimento. O resto é ferramenta automática, os agentes que já existem e a pessoa.

## 1. O que um modelo de visão julga em movimento

Verificado na literatura (modelos de 2024 e 2025; os atuais não foram medidos por essas fontes):

- No TOMATO, de raciocínio temporal, o melhor modelo acertou 37,9%, contra 95,2% de pessoas vendo o vídeo e 79,7% vendo 16 quadros. O ganho parou em cerca de 8 quadros, e os modelos descreviam cada quadro sem concluir o movimento ([TOMATO](https://arxiv.org/html/2410.23266v2)).
- No MotionBench os melhores ficaram abaixo de 60% (acaso 25%), com ordem de ações em 41 a 47% e contagem de repetições em 31 a 39%. Mais quadros ajudaram pouco ([MotionBench](https://arxiv.org/html/2501.02955v1)).
- Mesmo em imagem parada, quatro modelos acertaram em média 58,57% em tarefas geométricas simples, como dizer se dois círculos se sobrepõem ([Vision language models are blind](https://arxiv.org/html/2407.06581v2)).
- Modelos usados como juiz de movimento humano em vídeo gerado se apoiam na aparência e perdem a dinâmica e a anatomia implausível ([Generative Action Tell-Tales](https://arxiv.org/abs/2512.01803)).
- Num teste de casos com defeito conhecido em animação de personagem, o melhor juiz fez 84,4 e os outros de 62,0 a 74,8 ([AnimationBench](https://arxiv.org/html/2604.15299)). A escolha do modelo muda o resultado.

Verificado neste repositório: o crítico de forma, na calibração de 2026-11-27, acertou 2 de 6 casos; depois que saliência pequena e facetamento passaram para medida automática, 3 de 4, ainda reprovando um controle por um defeito de 60 mm que a malha não tem (`docs/modelar/banco-de-provas/laco-mais-rapido-2026-11-26/README.md`, linhas 409 a 466).

Não achei estudo que meça um VLM apontando pé escorregando, tremor ou dobra ruim de pele em animação. Os formatos abaixo são hipótese. Há indício de que quadros dispostos em grade numa imagem funcionam bem para perguntas sobre vídeo ([IG-VLM](https://arxiv.org/abs/2403.18406)) e de que desenhar o deslocamento sobre o quadro ajuda ([Motion-as-Prompt](https://arxiv.org/pdf/2608.11655), pré-publicação).

| Formato de imagem | Para que deve servir (opinião) |
| --- | --- |
| Tira de 8 quadros em grade, numerados, câmera parada, linha do chão | ler as poses, a silhueta e a ordem do ciclo |
| Osso desenhado sobre o corpo, lado esquerdo e direito em cores diferentes | evitar troca de lado; ver joelho dobrado ao contrário |
| Rastro de pés, mãos e bacia numa só imagem | ver arco quebrado, salto, trajetória assimétrica |
| Poses extremas sobrepostas em transparência | ver amplitude e ciclo que não fecha |
| Marca de contato e posição esperada do pé no chão móvel | tornar visível o escorregão, com o número escrito ao lado |
| Aproximação da junta dobrada ao máximo, sem osso desenhado | julgar a pele (forma parada, onde o crítico é menos fraco) |

Só número resolve: deslocamento de milímetros, penetração, tremor entre quadros vizinhos, emenda do ciclo, soma de pesos, perda de volume e simetria. O crítico fica com o que não tem número: se a pose lê como a ação pedida, se o caráter aparece (cansado, agressivo), se a dobra parece errada.

## 2. Medidas

Notação: `p(t)` posição de uma junta ou vértice no quadro `t`; `dt` duração do quadro; `y` é a altura, chão em 0.

Ponto que muda tudo neste caso: a raiz fica parada (o jogo move o personagem). O pé apoiado deve então andar para trás na velocidade `u` declarada do clipe. O escorregão é o desvio dessa esteira, e não o movimento do pé. As medidas da literatura supõem o corpo avançando e precisam dessa correção. Sem `u` e sem os contatos declarados na receita do clipe, não há medida confiável.

| Defeito | Fórmula | Limiar e fonte | O que não pega |
| --- | --- | --- | --- |
| Escorregão | `‖p_xz(t+1) − p_xz(t) + u·dt‖` nos quadros de contato | proporção de quadros com mais de 25 mm e pé abaixo de 50 mm ([GMD via ReinDiffuse](https://arxiv.org/pdf/2410.07296)); 0,2 m/s com dedo abaixo de 50 mm ([Kimodo](https://research.nvidia.com/labs/sil/projects/kimodo/docs/benchmark/metrics.html)); pessoas perceberam abaixo de 21 mm na maioria das condições ([Pražák e outros](https://diglib.eg.org/handle/10.2312/SCA.SCA11.287-294)) | `u` diferente da velocidade real no jogo; passo sem peso |
| Penetração no chão | `max(0, −min y)` dos vértices | tolerância de 5 mm ([PhysDiff](https://ar5iv.labs.arxiv.org/html/2212.02500)) | chão inclinado; pé torto acima do chão |
| Pé flutuando | menor `y` do pé nos contatos | os mesmos 5 mm (PhysDiff) | contato declarado no quadro errado |
| Salto de velocidade | `‖v(t+1) − v(t)‖` com `v = Δp/dt`; o tremor usa a diferença seguinte (jerk) | sem limiar conhecido; suavidade tem índice próprio, sem corte universal ([SPARC](https://link.springer.com/10.1186/s12984-015-0090-9)) | golpe brusco intencional; movimento liso e sem vida |
| Ciclo que não fecha | por osso, `2·acos│q0·qN│` (ângulo entre rotações) e diferença de velocidade na emenda | sem limiar numérico; o Unity só mostra verde, amarelo ou vermelho ([manual](https://docs.unity.com/en-us/engine/current/manual/animation-section/animation-mecanim/animation-clips/looping-animation-clips)). Opinião: como a saída é determinística, exigir igualdade | pausa visível por dois quadros iguais (conferir à parte) |
| Limite de junta | excesso do ângulo (separado em inclinação e torção) sobre a faixa declarada no corpo | por corpo; para pessoa há faixas do [CDC](https://archive.cdc.gov/www_cdc_gov/ncbddd/jointrom/index.html) (joelho perto de 138 a 142 graus) | combinação absurda de ângulos dentro da faixa |
| Equilíbrio | distância do centro de massa projetado ao polígono dos apoios; em movimento, `c + ċ/√(g/l)` ([Hof](https://braceworks.ca/wp-content/uploads/2016/05/hof-condition-for-dynamic-stability.pdf)) | sem limiar conhecido; andar sai do polígono normalmente | peso mal transferido com o centro dentro; serve só de aviso |
| Simetria | `max ‖p_esq(t) − espelho(p_dir(t + T/2))‖` | sem limiar universal ([revisão de índices](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8527670/)); só quando o clipe se declara simétrico | mancar de propósito; dois lados igualmente ruins |
| Perda de volume | `V(t)/V(repouso)` da região da junta, ou área do corte na junta | sem limiar conhecido; a causa (mistura linear de pesos) é descrita por [Kavan](https://users.cs.utah.edu/~ladislav/kavan08geometric/kavan08geometric.pdf) | volume igual com forma errada ou inchaço que compensa |
| Malha que se atravessa | pares de triângulos não vizinhos que se cruzam, por quadro, descontados os do repouso | sem limiar conhecido; a checagem do Blender tem falsos positivos longe da origem ([relato](https://developer.blender.org/T38241)) | dobra feia sem cruzamento; roupa sobreposta de propósito |
| Vértice sem peso ou mal pesado | `Σ peso = 1`, peso ≥ 0, no máximo 4 ossos | exato; o Unity descarta os menores acima do máximo do importador ([manual](https://docs.unity.com/en-us/engine/current/script-reference/unityeditor/modelimporter/maxbonespervertex)) | peso somando 1 no osso errado |
| Peso no osso errado | maior razão entre comprimento de aresta na pose e no repouso, em poses de teste | sem limiar conhecido (opinião) | erro onde as poses de teste não dobram |

O conjunto de poses de teste (cada junta nos extremos) deve rodar antes de qualquer clipe, porque separa defeito de corpo de defeito de movimento.

Nenhuma medida aprova. Onde há "sem limiar conhecido", a ferramenta deve informar o número e o pior quadro, e só recusar depois de um limiar calibrado com a pessoa.

## 3. Validadores prontos

O [validador oficial do glTF](https://raw.githubusercontent.com/KhronosGroup/glTF-Validator/main/ISSUES.md) (Khronos, livre) confere o arquivo: pesos negativos ou que não somam 1, índice de osso fora da faixa ou repetido, número de conjuntos de osso e peso diferente, matrizes de repouso ausentes ou em formato errado, esqueleto sem raiz comum, tempos de animação fora de ordem, rotação não unitária e canais duplicados. Ele não diz se o esqueleto move a malha certa nem se o movimento presta.

Ele já é dependência de desenvolvimento (`package.json:217`) e roda no teste do braço (`tools/modelar/exportar-gltf-braco.test.mjs:44`). Não achei pele nem animação em `modulos/exportador-gltf/src` (busca por `skin`, `JOINTS_0` e `animations` sem resultado), e essa exportação é trabalho novo.

Os indicadores de ciclo do Unity e a checagem de interseção do Blender servem de segunda opinião. Não achei validador livre de qualidade de movimento que rode no formato daqui; as medidas da seção 2 teriam de ser escritas.

## 4. O que o repositório já tem

Há seis agentes em `.claude/agents/`: `modelador` e `implementador` (fazem), `critico-visual` (só lê imagem, sem história, nunca aprova), `revisor-adversarial` (tenta quebrar mudança de risco) e dois de desenho de referência, que não entram neste módulo.

A skill `laco-de-modelagem` separa quem conduz, quem faz e quem julga. A `criar-peca` diz como escrever a receita, e a `auditar-peca` junta medida, vistas e gates. O Cérebro (`docs/modelar/cerebro/README.md`) já dá a cada etapa a ficha com instrução e ferramentas, e a ficha substitui os passos do agente.

`tools/modelar/esqueleto.mjs` gera árvore de juntas, poses paradas e avisos de membro atravessando ou abaixo do chão. É para robô de peças rígidas, mas o formato de juntas, limites e poses pode servir de ponto de partida.

Por que a nota do crítico não subia (verificado):

- A nota ficou igual ou caiu em 54 de 86 pares de rodadas, e metade dos defeitos da rodada seguinte eram em parte e tipo que a anterior não apontou. A revisão declara não saber separar crítico instável de peça que mudou (`revisao-do-projeto-2026-11-13/mecanismos-que-ficaram-de-fora.md`, linhas 58 e 70).
- O mesmo pacote julgado duas vezes deu 6 e 5 (`banco-de-provas/comparar-com-a-referencia-2026-11-16/README.md`, linha 145).
- O crítico não recebia decisões já aprovadas nem defeitos adiados, e faltavam vistas de certas regiões (mesmo documento de mecanismos, linhas 56 a 66).
- Método de achar defeito aplicado a problema de criar forma: os achados diminuem e a nota não sobe (`docs/modelar/usar/METODO-DIAGNOSTICO-E-SEU-LIMITE.md`, a partir da linha 50).

Consequência para movimento (opinião): o laço deve parar por defeitos medidos e por decisão da pessoa, e nunca pela nota. O crítico recebe o que já foi decidido como caráter (o zumbi manca) sem receber a história. O veredito da pessoa é gravado ao lado do veredito do crítico, para medir a concordância (recomendação que a revisão de ferramentas já fez).

## 5. Estruturas propostas

### Para construir o módulo

| Papel | O que é | Justificativa |
| --- | --- | --- |
| Quem conduz | sessão principal | já existe |
| Pesquisa | agente genérico, despachado por pergunta | pergunta pontual não pede definição fixa |
| Implementação | `implementador`, sem mudança | já exige prova por medição e respeita o núcleo |
| Revisão adversarial | `revisor-adversarial`, com uma seção de ataques novos | pele e clipe são formato salvo; atacar quaternion com sinal trocado, ciclo de um quadro, osso órfão, peso zero, determinismo do hash |
| Prova | ferramenta automática, sem agente | cada medida nasce com um clipe certo e um com defeito plantado (regra 12 de `.claude/REGRAS-DOS-AGENTES.md`) |
| Pessoa | aprova o plano e o primeiro movimento | decide forma e movimento |

Ordem de entrega (opinião): formato de esqueleto, peso e clipe com exportação e validador; medidas com defeitos plantados; página de revisão; e só depois o crítico, já calibrado.

### Para usar o módulo

| Função | O que é | Muda o quê |
| --- | --- | --- |
| Fazer o corpo, o esqueleto e os pesos | `modelador` com ficha nova | peso sai de regra declarada na receita, e não de pintura à mão |
| Fazer o movimento | `modelador` com outra ficha, em despacho separado | a ficha traz contatos, velocidade, poses-chave e limites |
| Medir | ferramenta automática | roda a cada mudança e devolve pior quadro, osso e número |
| Gerar as imagens | ferramenta automática | tira, rastro e aproximações, no padrão do `pedido.md` |
| Criticar por imagem | agente novo `critico-de-movimento` | só `Read`, sem história; defeito com clipe, quadro, lado e parte |
| Criticar a forma do corpo | `critico-visual`, sem mudança | |
| Aprovar | a pessoa | pela página da seção 6 |

O crítico de movimento é um agente à parte por dois motivos. Os oito tipos de defeito do `critico-visual` são de forma parada. E a calibração atual guarda o hash de `critico-visual.md`, de modo que editar o arquivo obriga a calibrar a forma de novo. Antes de entrar no laço, ele passa por um conjunto de clipes com defeito plantado e clipes sem defeito, três julgamentos cada, como em `calibracao-do-critico/casos.json`.

Não proponho animador separado porque a ficha do Cérebro já muda o trabalho do `modelador`. Se as duas fichas passarem a contradizer a definição dele, cria-se o `animador`. Não proponho agente para medir, porque medir é determinístico.

Para os níveis de detalhe (opinião), o jogo simples usa as mesmas medidas e os mesmos agentes com menos ossos e quadros. Passar o crítico pode ser opcional no perfil simples. Nada do laço conhece humanoide: contatos, limites e simetria são declarados por corpo.

Argumento contrário: um agente que só lê imagem pode custar rodadas e tokens sem achar o que a pessoa acharia em dez segundos vendo o clipe. O que derruba o agente novo é ele não passar na calibração, ou não achar nada além do que as medidas já acham. Nesse caso o laço fica com medidas e pessoa.

## 6. Como mostrar o movimento à pessoa

Uma página que toca o `.glb` exportado, o mesmo arquivo que vai ao jogo, usando o `three` que o projeto já tem. Não achei reprodução de clipe na bancada hoje.

Ela precisa de: tocar em ciclo com velocidade normal, metade e um quarto; avançar quadro a quadro; vista de frente, de lado e da câmera do jogo; chão que anda na velocidade `u`, sem o qual não se vê escorregão com a raiz parada; contatos e ossos ligáveis; antes e depois lado a lado, sincronizados; e uma vista com 40 cópias defasadas, que é como o inimigo aparecerá.

A pessoa marca o problema com um botão "é aqui", que grava clipe, quadro, câmera e o ponto clicado no corpo, mais uma frase livre. Assim não precisa de vocabulário de animação.

Perguntas, uma por vez, com "não sei" sempre disponível: "O que ele está fazendo?"; "Os pés parecem presos no chão?"; "Alguma parte do corpo amassa ou atravessa?"; "Dá para perceber onde o ciclo recomeça?"; "Ele parece pesado como deveria?"; "Qual das duas versões você prefere, ou tanto faz?". A escolha entre opções é o modo usado para coletar julgamento humano em [MotionCritic](https://arxiv.org/pdf/2407.02272), cujo resultado indica que métricas comuns concordam pouco com pessoas. A aprovação é gravada com o hash do clipe, e clipe mudado volta a ser mostrado.

## Recomendação

Construir primeiro as medidas e a página de revisão, reutilizar `implementador`, `revisor-adversarial` e `modelador`, e só criar o `critico-de-movimento` se o ensaio 1 mostrar que ele enxerga defeito. O contrário defensável é não ter crítico de imagem e confiar em medida e pessoa; é mais barato, mas a pessoa passa a ser a única a ver caráter e dobra ruim, em todas as rodadas.

## Decisões que cabem a você

1. Antes de ver um movimento, você quer que um crítico de IA já tenha olhado? Recomendo que sim, se ele passar no ensaio.
2. A que velocidade o inimigo anda e ataca no jogo? Recomendo declarar por clipe, porque o pé depende disso.
3. Medida sem limiar conhecido deve recusar ou só avisar? Recomendo avisar até você ter julgado alguns casos.
4. O primeiro inimigo manca ou é assimétrico de propósito? Recomendo declarar por clipe o que é intencional.
5. A página de revisão fica na bancada ou é um arquivo à parte? Recomendo uma página à parte e simples no começo.

## Ensaios baratos

1. Figura de palitos gerada por script: tiras com escorregão, salto, joelho invertido e emenda aberta em vários tamanhos, mais tiras certas. Comparar formatos (só corpo, com osso, com rastro) e contar acertos e alarmes falsos.
2. O mesmo passo com 0, 5, 10, 20 e 40 mm de escorregão numa página, para achar o que você percebe na distância do jogo.
3. Um cilindro dobrado como cotovelo com mistura linear de pesos, medindo volume em vários ângulos, para você dizer onde fica ruim.
4. Um `.glb` mínimo com pele e um clipe, no validador e no Unity, com 40 cópias, para conferir importação, avatar Generic, ciclo e custo.
5. A mesma tira julgada cinco vezes, para medir quanto o crítico varia.

## O que ficou sem resposta

Não sei quanto os modelos atuais acertam nessas tarefas; os estudos citados são de modelos anteriores. Não achei limiar público de estúdio para nenhum defeito. Não confirmei como o pacote de importação de glTF no Unity cria o avatar Generic e os clipes, nem o custo de 40 personagens com pele. Não li o artigo de Pražák além do resumo, e o limiar dele vale para as condições do experimento. Não verifiquei se o validador acusa vértice com todos os pesos zero em qualquer caso. Não sei se a calibração do crítico de forma mudou depois de 2026-11-27.
