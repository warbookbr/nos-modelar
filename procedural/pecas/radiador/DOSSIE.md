# Dossiê: radiador

Gerado por `npm run dossie -- radiador` do que já está gravado; não edite fora dos marcadores `a-mao`, porque `npm run dossie -- radiador --check` recusa o arquivo diferente do gerado. A seção entre os marcadores é escrita à mão e o gerador a preserva.

## Aceite da pessoa ao alinhamento

Sem `ALINHAMENTO.md` na pasta: o aceite da pessoa ao alinhamento não está gravado.

## Planos que cobrem a pasta

Nenhum plano na árvore cobre a pasta deste objeto.

## O alvo

- Objeto: radiador de alumínio de fluxo cruzado, peça inteira: núcleo de 600 x 400 x 40 mm, tanques laterais de 50 mm e largura total perto de 720 mm
- Escala: largura do núcleo, 600 mm
- Referências: `referencias/alvo.md`
- Partes do plano:
  - `nucleo`: colmeia de 40 tubos achatados horizontais de 2 mm de altura no passo de 10 mm, com fileiras de lâminas finas verticais entre os tubos. Técnica declarada: extrusão de uma camada vazada por janelas, repetida por arranja linear
  - `placas`: duas placas coletoras verticais onde os tubos entram e duas chapas em U, uma acima e outra abaixo do núcleo. Técnica declarada: extrusões para as placas e cubos unidos para as chapas em U
  - `tanqueEsquerdo`: caixa de alumínio de quinas arredondadas com gargalo de enchimento de tampa redonda e tubo fino de respiro curvo. Técnica declarada: extrusão de contorno com cantos, unida a um lathe do gargalo com tampa e a um loft do respiro
  - `tanqueDireito`: caixa de alumínio de quinas arredondadas. Técnica declarada: extrusão de contorno com cantos
  - `bocais`: bocal de entrada no alto e de saída embaixo do tanque direito, tubos de 32 mm com rebordo na ponta, saindo para trás, e bujão de dreno sextavado embaixo do tanque esquerdo. Técnica declarada: lathe em z com rebordo no perfil e lathe de seis lados para o bujão
  - `suportes`: um pino com bucha de borracha embaixo de cada tanque e duas abas com furo na lateral de cada tanque. Técnica declarada: lathe para pinos e buchas, extrusão em z com furo para as abas
- Critérios de reprovação:
  - núcleo como placa lisa sem tubos e aletas em relevo
  - gargalo sem tampa
  - bocais sem rebordo
  - tanques encostando no núcleo sem placa coletora

### Operações

Passos da receita: 45. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `nucleo` | parte ×1 |
| `placas` | parte ×1 |
| `tanqueEsquerdo` | lathe ×1, loft ×1, unir ×1, parte ×1, material ×1 |
| `tanqueDireito` | parte ×1 |
| `bocais` | parte ×1 |
| `suportes` | parte ×1 |

### Rodadas

Nenhuma rodada registrada.

### Escolhas de técnica, à mão

<!-- dossie:a-mao:peca:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- núcleo por `arranja` de uma camada de 10 mm vazada por janelas: o que sobra é o tubo de 2 mm e as aletas em relevo, que o alvo exige no lugar de placa lisa (cabeçalho da receita e `referencias/alvo.md`)
- faces para fora: o perfil dos dois `bocais` de mangueira tinha o eixo negado para sair para trás, sem inverter a ordem dos pontos, e os corpos saíam com as faces para dentro; o conserto de 2026-12-22 inverte a ordem junto com o sinal, com a mesma superfície, só o sentido das faces trocado (comparação da malha antes e depois e `guarda:acervo`, 2026-12-22)
<!-- dossie:a-mao:peca:fim -->

### Dívida conhecida, à mão

<!-- dossie:a-mao:peca.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- nenhuma registrada: a pessoa aprovou a peça em 2026-11-14 e a confirmou por imagem em 2026-11-26 (`referencias/alvo.md`), e nenhum arquivo do repositório cita defeito aceito
<!-- dossie:a-mao:peca.divida:fim -->
