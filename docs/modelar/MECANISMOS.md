# Mecanismos do Modelar: a visão em uma tela

O que existe no projeto além do código que constrói formas, o que cada coisa faz e onde mora. Esta página é a lista; o detalhe de cada mecanismo está no lugar indicado. Escrita em 2026-11-13, pelo [plano das melhorias de processo](decisoes/PLANOS-ENCERRADOS.md). `npm run mecanismos:check` reprova pasta nova de `.claude/`, `modulos/`, `procedural/`, `tools/` ou `docs/modelar/` que não esteja citada aqui pelo caminho, e a página não passa de 45 linhas.

| Mecanismo | O que faz | Quando é usado | Onde mora |
|---|---|---|---|
| Contrato | As regras que nenhuma ferramenta confere | No começo de toda sessão | `CLAUDE.md` |
| Instrução por pasta | O que só vale no núcleo, nas peças e nas ferramentas | Ao mexer num arquivo da pasta | `procedural/nucleo/CLAUDE.md`, `procedural/pecas/CLAUDE.md`, `tools/CLAUDE.md` |
| Mapa do Cérebro | Lê em que etapa a peça está, ou qual é o trabalho que não é peça, e entrega à IA a ficha do que se faz ali, com a técnica da parte | Antes de qualquer tarefa | `npm run lugar`, `npm run abrir`, [`docs/modelar/cerebro/`](cerebro/README.md), `tools/cerebro/` |
| Planos | Autorizam um trabalho e dizem em que arquivos ele mexe | Antes de implementar | `docs/modelar/planos/` |
| Backlog | O que foi adiado, sem autorização de fazer | Ao propor trabalho novo | [`BACKLOG.md`](planos/BACKLOG.md) |
| Skills | O passo a passo de uma tarefa: alinhar, criar peça, auditar | Durante a tarefa | `.claude/skills/` |
| Agentes | Ajudantes de papel fixo: modelador, implementador, crítico visual, revisor | Despachados por quem conduz | `.claude/agents/`, com as regras comuns e o formato do atrito em `.claude/REGRAS-DOS-AGENTES.md` e os apoios delas em `.claude/regras-dos-agentes/` |
| Ficha de capacidade | Para que serve um ajudante do núcleo, os campos e um exemplo que roda | Antes de usar o ajudante | `npm run capacidade` |
| Catálogo | A lista gerada das operações do núcleo, com schema | Ao escrever receita | `docs/modelar/gerado/`, gerador em `tools/catalogo/` |
| Bancada | A tela neutra onde a peça é vista e medida | Antes de a peça ir adiante | `src/bancada/`, `npm run bancada`, provas dela em `tools/bancadas/` |
| Aceite visual | Prende a revisão da forma às evidências de imagem | Ao fechar uma peça | `tools/modelagem/` |
| Crítico visual | Compara as vistas do modelo com a referência, sem saber como a peça foi feita | A cada rodada de forma | `.claude/agents/critico-visual.md` |
| Gates | As verificações que rodam antes de cada envio | `npm run gates` e no CI | `tools/gates.mjs`, `tools/gates/`, o passo de juntar à main do CI em `tools/ci/` e as réguas de texto em `tools/reguas-de-texto/` |
| Fronteiras | Conferem que núcleo, bancada e produto não se misturam | Nos gates | `tools/arquitetura/` |
| Testes | Programas que conferem cada parte do sistema | Dentro dos gates | arquivos `*.test.*` ao lado do código, `tools/oficina/` para as operações do núcleo |
| Guardas e réguas | Conferem cada peça do acervo: fechada, sem lasca, sem interseção | Nos gates e à mão por peça | `tools/modelar/guardas/`, `tools/modelar/reguas-de-malha/`, critérios em `procedural/criterios/` |
| Famílias | Peças que nascem de medidas, como roda e dobradiça | Ao modelar peça padrão | `procedural/familias/` |
| Extensões | Operações a mais do núcleo, fora do registro base | Ao escrever receita | `procedural/extensoes/` |
| Módulos | Exportadores, esboço, textura, contorno da imagem, o manual de uma montagem (lista de peças e passo a passo, `npm run manual`) , a ficha do objeto para a ponte com a mecatrônica (`npm run exportar:ficha`) e a receita no formato do `nos` com a lista de pendências (`npm run exportar:receita`) | Conforme a saída pedida | `modulos/manual/`, `modulos/exportador-obj/`, `modulos/exportador-gltf/`, `modulos/exportador-cad/`, `modulos/esboco-nucleo/`, `modulos/textura/`, `modulos/contorno-da-imagem/`, `modulos/ficha-do-objeto/`, `modulos/exportador-receita/` |
| Movimento | Calcula o clipe de um corpo com ossos a partir da descrição de marcha ou de poses, mede os defeitos dele e gera a tira de quadros e a página que o toca | Ao animar um corpo com ossos | `modulos/movimento/`, `procedural/movimentos/`, `tools/movimento/` (`npm run movimento`), `tools/corpo/` (`npm run corpo`) |
| Robô humanoide | Cria a ficha de um robô novo pela altura e pela robustez, monta o robô por ela, confere se alguma peça entra na outra nos movimentos, desenha as figuras do júri e leva o robô ao programa de jogo | Ao fazer um robô novo ou mexer no gerador | `procedural/familias/corpo-robo/`, `tools/corpo-robo/` (`npm run robo`) |
| Pessoa e lote | Publica a superfície e os lugares nomeados de um corpo, sem expor o gerador, guarda os três corpos de prova e monta a página em que a pessoa julga um lote | Ao vestir um corpo, prender algo nele ou pedir a opinião da pessoa sobre um lote | `procedural/humanoide/`, `tools/humanoide/` (`npm run humanoide:corpos`, `humanoide:lugares`, `humanoide:lote`) |
| Pacote para o jogo | Faz de `.glb` já exportados a pasta conferida, com clipes comuns, material fundido, manifesto e comparação entre versões | Ao levar um objeto a um motor de jogo | `modulos/pacote-gltf/`, `tools/pacote/` (`npm run pacote`) |
| Pesquisa de bibliotecas | Avalia biblioteca de terceiros antes de adotá-la | Ao propor dependência | `modulos/pesquisa/` |
| Ponte com o Blender | Converte a peça e confere a malha fora do núcleo, opcional | Quando a conferência pede o Blender | `tools/blender/`, `docs/modelar/blender/` |
| Servidor de ferramentas | A porta por onde a IA chama as ferramentas sem digitar comando | Em sessão com MCP | `tools/mcp/` |
| Banco de provas | As medidas, imagens e atritos de cada objeto modelado | Ao pesquisar o que já se tentou | `docs/modelar/banco-de-provas/` |
| Mapa e índices | As listas geradas de tudo que existe, e as conferências dos documentos | Para achar um arquivo | [`MAPA.md`](../MAPA.md), [`INDEX.md`](INDEX.md), `tools/mapa/` |
| Documentos por finalidade | Fazer, consultar, entender | Ao procurar um documento | `docs/modelar/usar/`, `docs/modelar/guias/`, `docs/modelar/contratos/`, `docs/modelar/decisoes/`, `docs/modelar/pesquisas/` |
