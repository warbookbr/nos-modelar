# Objeto com mais de uma imagem

Apoio da skill `contorno-da-imagem`. Abra quando o objeto tem mais de uma imagem de referência.

Quando o objeto tem mais de uma imagem, declare o papel de cada uma em `papeis.json` da pasta `referencias/` (`{ "imagens": { "<imagem>": { "papel": ..., "motivo": ..., "por": ... } } }`):
`principal` passa por mapa e prancha, `apoio` passa só pelo mapa e dá medidas à prancha principal por `origem`, e `substituida` sai das etapas com `por` (a imagem que a substitui) e `motivo`. Apoio e substituída exigem motivo. O apoio diz em `mede` as medidas que só ele mostra, ou `[]`. Sem o arquivo, toda imagem com regiões é principal.
