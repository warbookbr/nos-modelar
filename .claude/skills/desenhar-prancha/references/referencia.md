# Apoio da comparação com a referência e do crítico

Aberto pela skill `desenhar-prancha` antes de comparar a prancha com uma imagem de referência ou de despachar o crítico. A conferência por `prancha:sobrepor` só se aplica quando há foto de referência.

## 7. Rodar, ler o relatório, só então olhar

```bash
node tools/modelar/<especificacao>.mjs
```

O script deve imprimir `imprimirRelatorio(relatorio)`. Ordem:

1. **zero alerta?** Se não, corrija a especificação e rode de novo. Não
   renderize ainda.
2. renderize e olhe:
   `node -e "…chromium…"` com `deviceScaleFactor: 2`.
3. compare com a referência e anote **diferenças, não impressões**: "a linha do
   teto está abaulada", não "está estranho".
4. com imagem de referência, não compare de olho: rode a leitura combinada
   (grade e partes, três críticos cada, e `--consolidar`) de
   [`CONFERIR-CONTRA-REFERENCIA.md`](../../../../docs/modelar/usar/CONFERIR-CONTRA-REFERENCIA.md)
   e leve o `consolidado.md` à pessoa junto com a prancha. Passe em `--fora` o
   detalhe que a prancha deixa de fora de propósito (no esqueleto, faróis,
   lanternas, grade, retrovisores), senão os críticos o citam como ausente e
   enchem a consolidação de ruído; a parte pode vir como `{ "camadas": [...] }`
   da prancha, sem caixa em mm escrita à mão.

## 8. Comparar com a referência por número

Se existe prancha de referência rasterizada, pare de comparar de olho. Use
`tools/modelar/prancha/prancha-referencia.mjs`:

```js
const img = lerPng(caminho);
const env = envelope(img, { x0, x1, y0, y1 });
const cal = calibrarPorRodas(env, ret, { entreEixos, comprimento, altura });
const ref = paraMilimetros(env, cal, { qual: 'topo' });
const c = compararSilhuetas(ref, minhaSilhueta);
```

Leia primeiro o **resíduo** da calibração. Ele compara duas medidas
independentes contra o que a escala prevê; `calibrarPorRodas` recusa acima de 3%
(`maxErroRelativo`), porque a prancha está fora de esquadro e o resto da
comparação carregaria esse erro. A calibração por âncoras de
`conferir:referencia`, contra foto, é outra e recusa acima de 2%.

Depois leia o desvio **por região** — traseira, teto, para-brisa, capô, nariz —
e não só o total. O agregado esconde: um desenho com 45 mm de desvio médio pode
ter capô perfeito e traseira 112 mm alta.

**Dois limites que valem mais que o resultado:**

- a imagem de referência não entra no repositório, só as coordenadas derivadas.
  Ver `docs/modelar/usar/CONTRATO-AUTORIA-PRANCHA.md`;
- **desvio é confiável, curvatura de raster não é.** Numa prancha de 736 px, o
  desvio médio é estável sob suavização e a contagem de inversões varia de 31 a
  51 sem convergir. Julgue proporção e posição pela referência; julgue caráter
  de superfície pelas métricas do seu próprio traçado.

Um efeito colateral honesto disto: a medida pode **contrariar** sua leitura
visual. No estudo do fastback eu havia afirmado que o erro grave era a linha do
teto abaulada; medindo, o teto desviava 17 mm e os erros reais eram a traseira
alta em 112 mm e a ponta do nariz em 314 mm. Quando medida e olho divergem, a
medida ganha.

### Antes de tudo: olhe a imagem

Rasterize as vistas e leia o PNG como imagem antes de julgar, de despachar o
crítico e de levar a prancha ao usuário. O comando, a captura em modo de
auditoria e o caso que motivou a regra estão em
[`LACO-VISUAL.md`](../../../../docs/modelar/usar/LACO-VISUAL.md), seção 1.

## 9. Despachar o crítico, sem contexto

Despache o `critico-visual` quando o relatório determinístico estiver limpo e
antes de levar a prancha ao usuário. O que se passa a ele (só a imagem), a forma
padrão de legibilidade cega e os limites do papel estão em
[`LACO-VISUAL.md`](../../../../docs/modelar/usar/LACO-VISUAL.md), seção 3, e o
protocolo completo em
[`REFERENCIA-E-CRITICA-VISUAL.md`](../../../../docs/modelar/usar/REFERENCIA-E-CRITICA-VISUAL.md).
Com o relatório ainda acusando, corrija primeiro: o crítico é caro e não
determinístico, e a medida é grátis e determinística.


## Apoio de leitura e conferência de pranchas (`referencia:grade`, `prancha:coerencia`, `prancha:sobrepor`)

Quando a prancha nasce de imagens de referência, evite ler coordenadas a olho numa foto lisa:

1. Estampe a grade calibrada em milímetros sobre cada foto (e recortes ampliados por região) com `npm run referencia:grade -- --imagem=<foto> --caixa=x0,y0,x1,y1 --eixo-h=min,max --eixo-v=min,max --saida=<grade.svg> --png=<grade.png>` (use `--espelhar-x` quando a lateral ou a planta na foto apontar para a esquerda). Antes de ler qualquer coordenada, inspecione a moldura amarela tracejada no PNG gerado para garantir que ela encosta na chapa e nos pneus sem engolir sombra do chão, rack de teto nem retrovisores.
2. Ao fechar as vistas parciais (`lateral`, `frontal`, `traseira`, `superior`), rode `npm run prancha:coerencia -- <pasta/>` para pegar divergências de envelope, alturas compartilhadas, posições longitudinais e larguras entre as quatro vistas.
3. Antes de levar a prancha à pessoa, rode `npm run prancha:sobrepor -- --config=<quadro.json> --modo=proporcao-foto --saida=<quadro.svg> --png=<quadro.png>` (e repita com `--modo=escala-rigida`) para projetar só a geometria limpa sobre as fotos calibradas sem deslocamento por título, cotas ou legenda.
4. Despache o crítico visual sem contexto (`.claude/agents/critico-visual.md`) entregando apenas a imagem gerada por `prancha:sobrepor` (sem código, sem medidas nem histórico) e pedindo a lista de desvios entre as linhas coloridas e a foto em cada vista. Corrija os achados, rode novamente `prancha:coerencia` e `prancha:sobrepor` e só então leve o resultado à pessoa.

