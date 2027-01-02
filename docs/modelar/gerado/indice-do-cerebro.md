# Índice do Cérebro

> Gerado por `node tools/mapa/indice-do-cerebro.mjs --gerar` do cabeçalho YAML das skills e dos agentes; não edite à mão.

Este índice aponta para as Instruções e não repete o texto delas. Um nó está citado quando uma ficha de `docs/modelar/cerebro/` ou a tabela de `npm run abrir` traz o nome dele, e declarado quando o cabeçalho diz que ele se abre só pela descrição.

Fora: 0 de 19.

## Skills e agentes

| Nó | Tipo | Assuntos | Vigência | Apoia-se em | Substitui | Abertura | Citado |
|---|---|---|---|---|---|---|---|
| `.claude/skills/absorver-ajuste-da-bancada/SKILL.md` | skill | modelagem | vigente | criar-peca | — | descricao | sim |
| `.claude/skills/alinhar-modelagem/SKILL.md` | skill | modelagem, processo | vigente | — | — | ficha | sim |
| `.claude/skills/auditar-montagem/SKILL.md` | skill | montagem, auditoria | vigente | — | — | ficha | sim |
| `.claude/skills/auditar-peca/SKILL.md` | skill | auditoria | vigente | — | — | ficha | sim |
| `.claude/skills/contorno-da-imagem/SKILL.md` | skill | referencia | vigente | desenhador-de-contorno, critico-visual | — | descricao | sim |
| `.claude/skills/criar-peca/SKILL.md` | skill | modelagem | vigente | — | — | ficha | sim |
| `.claude/skills/desenhar-prancha/SKILL.md` | skill | prancha, referencia | vigente | — | — | descricao | sim |
| `.claude/skills/esbocar-opcoes/SKILL.md` | skill | modelagem, critica | vigente | critico-visual | — | ficha | sim |
| `.claude/skills/laco-de-modelagem/SKILL.md` | skill | modelagem, processo, critica | vigente | modelador, critico-visual | — | ficha | sim |
| `.claude/skills/modelar-carro-low-poly/SKILL.md` | skill | modelagem | vigente | alinhar-modelagem, laco-de-modelagem | — | descricao | não |
| `.claude/skills/modelar-robo-humanoide/SKILL.md` | skill | modelagem | vigente | alinhar-modelagem | — | descricao | não |
| `.claude/skills/objeto-de-estudo/SKILL.md` | skill | modelagem, processo | vigente | alinhar-modelagem, laco-de-modelagem | — | descricao | não |
| `.claude/skills/prancha-dos-contornos/SKILL.md` | skill | prancha, referencia | vigente | contorno-da-imagem, desenhista-de-prancha | — | descricao | sim |
| `.claude/agents/critico-visual.md` | agente | critica | vigente | laco-de-modelagem, esbocar-opcoes | — | descricao | sim |
| `.claude/agents/desenhador-de-contorno.md` | agente | referencia | vigente | contorno-da-imagem | — | descricao | sim |
| `.claude/agents/desenhista-de-prancha.md` | agente | prancha | vigente | prancha-dos-contornos | — | descricao | sim |
| `.claude/agents/implementador.md` | agente | implementacao | vigente | — | — | descricao | não |
| `.claude/agents/modelador.md` | agente | modelagem | vigente | criar-peca | — | ficha | sim |
| `.claude/agents/revisor-adversarial.md` | agente | revisao | vigente | — | — | descricao | não |

## Instruções avulsas

| Arquivo | Tipo | Abertura |
|---|---|---|
| `.claude/REGRAS-DOS-AGENTES.md` | regras | todo agente despachado a lê antes de começar |
| `tools/mcp/servidor.mjs` | instrucao-mcp | o servidor MCP a entrega ao conectar (INSTRUCOES_AGENTE) |

## Arquivos de apoio (46)

Cada apoio se abre na situação que a frase do corpo apontado diz.

| Apoio | Apontado por |
|---|---|
| `.claude/regras-dos-agentes/atritos.md` | `.claude/REGRAS-DOS-AGENTES.md` |
| `.claude/regras-dos-agentes/medida-como-prova.md` | `.claude/REGRAS-DOS-AGENTES.md` |
| `.claude/regras-dos-agentes/porque.md` | `.claude/REGRAS-DOS-AGENTES.md` |
| `.claude/skills/absorver-ajuste-da-bancada/references/gesto-e-receita.md` | `.claude/skills/absorver-ajuste-da-bancada/SKILL.md` |
| `.claude/skills/alinhar-modelagem/references/familia-e-lataria.md` | `.claude/skills/alinhar-modelagem/SKILL.md` |
| `.claude/skills/alinhar-modelagem/references/imagem-e-escala.md` | `.claude/skills/alinhar-modelagem/SKILL.md` |
| `.claude/skills/alinhar-modelagem/references/pasta-e-plano.md` | `.claude/skills/alinhar-modelagem/SKILL.md` |
| `.claude/skills/alinhar-modelagem/references/sem-pessoa.md` | `.claude/skills/alinhar-modelagem/SKILL.md` |
| `.claude/skills/auditar-montagem/references/achados-e-mcp.md` | `.claude/skills/auditar-montagem/SKILL.md` |
| `.claude/skills/auditar-montagem/references/descrever.md` | `.claude/skills/auditar-montagem/SKILL.md` |
| `.claude/skills/auditar-montagem/references/revalidar.md` | `.claude/skills/auditar-montagem/SKILL.md` |
| `.claude/skills/auditar-peca/references/gates.md` | `.claude/skills/auditar-peca/SKILL.md` |
| `.claude/skills/auditar-peca/references/modos.md` | `.claude/skills/auditar-peca/SKILL.md` |
| `.claude/skills/auditar-peca/references/parametros.md` | `.claude/skills/auditar-peca/SKILL.md` |
| `.claude/skills/contorno-da-imagem/references/borda.md` | `.claude/skills/contorno-da-imagem/SKILL.md` |
| `.claude/skills/contorno-da-imagem/references/fechamento.md` | `.claude/skills/contorno-da-imagem/SKILL.md`, `.claude/skills/prancha-dos-contornos/SKILL.md` |
| `.claude/skills/contorno-da-imagem/references/forma-declarada.md` | `.claude/agents/desenhador-de-contorno.md`, `.claude/skills/contorno-da-imagem/SKILL.md` |
| `.claude/skills/contorno-da-imagem/references/roteiro.md` | `.claude/agents/critico-visual.md`, `.claude/skills/contorno-da-imagem/SKILL.md`, `.claude/skills/prancha-dos-contornos/SKILL.md` |
| `.claude/skills/contorno-da-imagem/references/varias-imagens.md` | `.claude/skills/contorno-da-imagem/SKILL.md` |
| `.claude/skills/criar-peca/references/casos-do-modelador.md` | `.claude/agents/modelador.md` |
| `.claude/skills/criar-peca/references/comparar-com-a-referencia.md` | `.claude/agents/modelador.md`, `.claude/skills/criar-peca/SKILL.md` |
| `.claude/skills/criar-peca/references/eletronica.md` | `.claude/skills/criar-peca/SKILL.md` |
| `.claude/skills/criar-peca/references/entrega-do-modelador.md` | `.claude/agents/modelador.md` |
| `.claude/skills/criar-peca/references/operacoes-procedurais.md` | `.claude/skills/criar-peca/SKILL.md` |
| `.claude/skills/criar-peca/references/por-que.md` | `.claude/skills/criar-peca/SKILL.md` |
| `.claude/skills/criar-peca/references/referencia-e-rodadas.md` | `.claude/skills/alinhar-modelagem/SKILL.md`, `.claude/skills/criar-peca/SKILL.md` |
| `.claude/skills/criar-peca/references/responder-ao-veredito.md` | `.claude/agents/modelador.md` |
| `.claude/skills/criar-peca/references/selecao-e-orientacao.md` | `.claude/skills/criar-peca/SKILL.md` |
| `.claude/skills/criar-peca/references/ver-e-medir.md` | `.claude/skills/criar-peca/SKILL.md` |
| `.claude/skills/desenhar-prancha/references/defeitos-recorrentes.md` | `.claude/skills/desenhar-prancha/SKILL.md` |
| `.claude/skills/desenhar-prancha/references/referencia.md` | `.claude/agents/modelador.md`, `.claude/skills/criar-peca/SKILL.md`, `.claude/skills/desenhar-prancha/SKILL.md`, `.claude/skills/laco-de-modelagem/SKILL.md` |
| `.claude/skills/desenhar-prancha/references/tracado.md` | `.claude/skills/desenhar-prancha/SKILL.md` |
| `.claude/skills/esbocar-opcoes/references/esboco-2.md` | `.claude/skills/esbocar-opcoes/SKILL.md` |
| `.claude/skills/esbocar-opcoes/references/variantes.md` | `.claude/skills/esbocar-opcoes/SKILL.md` |
| `.claude/skills/laco-de-modelagem/pacote-e-referencia.md` | `.claude/skills/laco-de-modelagem/SKILL.md` |
| `.claude/skills/laco-de-modelagem/parte-por-parte.md` | `.claude/skills/laco-de-modelagem/SKILL.md` |
| `.claude/skills/laco-de-modelagem/processo-leve.md` | `.claude/skills/laco-de-modelagem/SKILL.md` |
| `.claude/skills/laco-de-modelagem/references/despacho.md` | `.claude/skills/laco-de-modelagem/SKILL.md` |
| `.claude/skills/laco-de-modelagem/references/limite.md` | `.claude/skills/laco-de-modelagem/SKILL.md` |
| `.claude/skills/laco-de-modelagem/references/registro.md` | `.claude/skills/laco-de-modelagem/SKILL.md` |
| `.claude/skills/laco-de-modelagem/refino.md` | `.claude/skills/laco-de-modelagem/SKILL.md` |
| `.claude/skills/laco-de-modelagem/registro-a-mao.md` | `.claude/skills/laco-de-modelagem/SKILL.md` |
| `.claude/skills/prancha-dos-contornos/references/cotas.md` | `.claude/agents/desenhista-de-prancha.md`, `.claude/skills/prancha-dos-contornos/SKILL.md` |
| `.claude/skills/prancha-dos-contornos/references/desenhista.md` | `.claude/agents/desenhista-de-prancha.md` |
| `.claude/skills/prancha-dos-contornos/references/fechamento.md` | `.claude/skills/contorno-da-imagem/SKILL.md`, `.claude/skills/prancha-dos-contornos/SKILL.md` |
| `.claude/skills/prancha-dos-contornos/references/vistas.md` | `.claude/skills/prancha-dos-contornos/SKILL.md` |
