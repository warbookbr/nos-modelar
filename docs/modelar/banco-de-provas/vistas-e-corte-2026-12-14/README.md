# Vistas de revisão e corte por plano — as medidas

Provas do plano [vistas de revisão e corte de peça por plano](../../planos/2026-12-14-vistas-de-revisao-e-corte.md).

## Fatia 1: a prancha de revisão

A ferramenta é `tools/modelar/prancha-de-revisao.mjs` (`npm run prancha:revisao`), que lê os GLBs exportados e grava ao lado da imagem `<saida>.prancha.json`, a configuração resolvida com elevação, azimute, campo de visão, distância e escala. A prova geral usa a fixture `tools/fixtures/prancha-de-revisao/`, duas caixas escritas em bytes, uma delas com tampa translúcida, numa prancha de 480 por 240 px. Em `npx vitest run tools/modelar/prancha-de-revisao.test.mjs` (5 testes, 17,7 s em 2026-12-17) a configuração sem `camera`, sem cada um dos quatro campos dela ou sem `escala` é recusada com o nome do campo; duas execuções da fixture dão o mesmo PNG byte a byte; a configuração gravada, lida de novo, refaz o mesmo PNG byte a byte; e a mesma prancha com a tampa opaca fica com menos de 99,5% dos pixels dentro de 2 níveis da prancha com a tampa translúcida, de modo que a transparência chega à imagem.

O item 2 do gate foi medido numa cópia dos arquivos do ramo de rascunho, sem trazê-los à main: a prancha aprovada de três níveis, de 2400 por 900 px, foi refeita só pela configuração nova, com elevação 45, azimute 45, campo de visão 30, distância 100 e escala comum, e comparada por `--comparar` com a aprovada. Deu 2.160.000 pixels, 100% dentro de 2 níveis e maior diferença 0, em 4,5 s. A configuração e a imagem ficam no ramo, que é onde moram os GLBs.

O modo cena fica fora: as vistas de montagem de `tools/modelar/capturar-montagem.mjs`, com a fixture `tools/fixtures/montagem-de-prova/`, já desenham peças posicionadas numa câmera declarada.
