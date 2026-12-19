---
name: desenhar-prancha
description: Desenha a prancha ortográfica alvo (silhueta, aberturas, painéis e cotas nas vistas lateral, frontal, traseira e superior). Use para produzir ou corrigir o desenho de referência de carroceria, carenagem ou invólucro antes da geometria 3D.
tipo: skill
assuntos: [prancha, referencia]
vigencia: vigente
substitui: []
apoia-se: []
abertura: descricao
---

# Desenhar prancha ortográfica

Produz o **alvo** da geometria. Não produz malha, não toca o núcleo nem substitui a bancada.

## Regras

- Nunca julgue o desenho só olhando: leia o relatório antes de olhar. O olho entra depois, só para caráter e intenção.
- Nunca comece a desenhar para "descobrir" a proporção.
- Ancore em proporção com `criarAncoras`; milímetro absoluto só onde a medida é rígida.
- Trace com `filete`; `suave` só onde a forma é spline; na dúvida, filete.
- Toda vista declara `leitura` (`'projecao'` ou `'secao'`), e a especificação o `envelope`. Não declare `secao` para calar um desacordo.
- Toda linha de caráter leva `nome` e `esperado`.
- Com família em `procedural/criterios/`, declare `familia` (dados em `conferencias.<nome>`, números em `medidasNomeadas`).
- Não aplique `foraDoContorno` por hábito: vale por camada e por vista, com comentário do porquê.
- Imagem com marca, logotipo ou nome de fabricante e prancha de terceiro não entram no repositório, só as coordenadas derivadas; a imagem gerada por IA sem marca entra como caráter da forma.
- Em carroceria de sedã, a porta corre paralela à coluna vizinha com vão constante, a janela sai da abertura da porta por deslocamento (moldura igual em todos os lados) e o teto em faces planas tem o meio plano, sem vinco atravessado.
- Quando medida e olho divergem, a medida ganha.

Abra `references/tracado.md` só quando houver dúvida numa regra.

## Passos

1. **Porta zero.** Inclua `autoria` conforme `docs/modelar/usar/CONTRATO-AUTORIA-PRANCHA.md`. Sem medida independente ou quatro vistas coerentes, `estado: 'bloqueada'`: o diagnóstico não pode orientar modelagem precisa. `modo: 'quatro-vistas'` só com as quatro desenhadas.
2. **Calibre antes de traçar:** dimensões rígidas, `balanços + entre-eixos = comprimento`, `meia bitola + meia largura de pneu < meia largura máxima` e 10 a 20 landmarks.
3. **Uma camada de cada vez, medindo entre elas:** silhueta fechada nas pontas; aberturas como loops; cortes de painel; cotas, landmarks e legenda. Não desenhe tudo de uma vez. Com imagem de referência, só o esqueleto, sem farol nem lanterna; sem imagem, o detalhe entra por último.
4. **Rode** `node tools/modelar/<especificacao>.mjs`, que imprime `imprimirRelatorio(relatorio)`. Com alerta, corrija e rode de novo; não renderize ainda.
5. **Com zero alerta, renderize e olhe** (`LACO-VISUAL.md`, seção 1) e anote diferenças, não impressões.
6. **Com imagem de referência, compare por número.** Leia `references/referencia.md` antes de comparar: grade, `prancha-referencia.mjs` (resíduo primeiro, depois desvio por região), leitura combinada com `--fora`. Diferença acusada em duas rodadas seguidas sai por `contorno-da-imagem`.
7. **Despache o `critico-visual`** só com o relatório limpo e só com a imagem; corrija e reconfira antes de levar à pessoa.
8. **Antes de entregar**, leia `references/defeitos-recorrentes.md` e confira cada defeito.

## Encerrar

- `npm run prancha:coerencia -- <pasta-referencias/>` limpo;
- só com foto de referência: `npm run prancha:sobrepor` limpo nos modos `proporcao-foto` e `escala-rigida`;
- diferenças contra a referência escritas, com causa;
- gates de documentação verdes se a saída entrou em `docs/`;
- prancha vinculante: diga que é **derivada** da tabela de medidas; divergiu, a tabela manda.

## Apoios

- `references/tracado.md`: quando houver dúvida numa regra.
- `references/referencia.md`: antes de comparar com imagem de referência ou despachar o crítico.
- `references/defeitos-recorrentes.md`: antes de entregar.
