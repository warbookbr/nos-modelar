# Censo da gaiola da chapa do furgão

```json
{
 "pontos": 13195,
 "faces": 12514,
 "vincos": 34,
 "cantos": 8,
 "aneis": 75,
 "colunas": 218,
 "facesComMenorArestaAbaixoDe30mm": 8366,
 "pctFacesCurtas": 66.9,
 "espacosEntreAneisAbaixoDe40mm": 52,
 "espacosEntreAneis": 74,
 "pontosCitados": 2979,
 "aneisPorClasse": {
  "chave": 21,
  "ombro": 5,
  "enchimento": 49
 },
 "colunasPorGrupo": {
  "frente": {
   "colunas": 16,
   "estruturais": 14
  },
  "enchimento": {
   "colunas": 39,
   "estruturais": 0
  },
  "arco": {
   "colunas": 137,
   "estruturais": 0
  },
  "porta": {
   "colunas": 8,
   "estruturais": 8
  },
  "tras": {
   "colunas": 18,
   "estruturais": 13
  }
 },
 "passos": {
  "passo_anel": 150,
  "passo_perfil": 140,
  "passo_lado": 130,
  "passo_p": 30,
  "passo_arco_graus": 3,
  "folga_entre_aneis": 8,
  "fresta": 6,
  "fresta_borda_largura": 5,
  "margem_coluna": 35
 }
}
```

## Anéis

| anel | y (mm) | classe | origem | pontos | citados | motivos | aresta no anel (min / mediana, mm) | até o próximo (mediana, mm) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| soleira | 300 | chave | a soleira, a borda de baixo da chapa (y do perfil) | 188 | 188 | borda-de-baixo 188, receita 188, canto 4, aba-do-arco 130, passo 130 | 10.9 / 20.5 | 39.8 |
| soleira1 | 321.2 | enchimento | enchimento nº 1 depois de soleira (passo_anel, passo_perfil ou graduação) | 196 | 0 |  | 10.9 / 22.5 | 55.1 |
| soleira2 | 350.6 | enchimento | enchimento nº 2 depois de soleira (passo_anel, passo_perfil ou graduação) | 194 | 0 |  | 10.9 / 25.2 | 29.4 |
| portaBase | 380 | chave | a linha de baixo das portas (porta_base_y), com fresta | 54 | 6 | porta 6, receita 6 | 13.9 / 97.7 | 40 |
| portaBase1 | 420 | enchimento | enchimento nº 1 depois de portaBase (passo_anel, passo_perfil ou graduação) | 54 | 1 | porta 1, receita 1 | 14.5 / 97.7 | 40 |
| faixaTopo | 460 | chave | o topo da faixa de plástico de baixo (faixa_topo_y) | 55 | 1 | porta 1, receita 1 | 14.5 / 97.7 | 50 |
| faixaTopo1 | 510 | enchimento | enchimento nº 1 depois de faixaTopo (passo_anel, passo_perfil ou graduação) | 55 | 1 | porta 1, receita 1 | 14.5 / 97.7 | 25 |
| faixaTopo2 | 535 | enchimento | enchimento nº 2 depois de faixaTopo (passo_anel, passo_perfil ou graduação) | 55 | 1 | porta 1, receita 1 | 14.5 / 97.7 | 25 |
| degrauTras | 560 | chave | o degrau de trás, começo da rampa (vinco) | 55 | 18 | porta 1, receita 1, vinco 17 | 14.5 / 97.7 | 20 |
| degrauTrasTopo | 580 | chave | o degrau de trás, fim da rampa (vinco) | 56 | 18 | porta 1, receita 1, vinco 17 | 14.5 / 97.7 | 20 |
| portaTraseiraBase | 600 | chave | a linha de baixo das portas traseiras, com fresta | 56 | 14 | porta 14, receita 14 | 14.5 / 97.7 | 22.4 |
| portaTraseiraBase1 | 622.4 | enchimento | enchimento nº 1 depois de portaTraseiraBase (passo_anel, passo_perfil ou graduação) | 55 | 2 | porta 2, receita 2 | 14.5 / 97.7 | 24.4 |
| portaTraseiraBase2 | 646.8 | enchimento | enchimento nº 2 depois de portaTraseiraBase (passo_anel, passo_perfil ou graduação) | 55 | 2 | porta 2, receita 2 | 14.5 / 97.7 | 24.4 |
| portaTraseiraBase3 | 671.2 | enchimento | enchimento nº 3 depois de portaTraseiraBase (passo_anel, passo_perfil ou graduação) | 55 | 2 | porta 2, receita 2 | 14.5 / 97.7 | 48.8 |
| parachoque | 720 | chave | o topo do para-choque (vinco da dobra) | 62 | 16 | vinco 14, porta 2, receita 2 | 14.5 / 97.7 | 40 |
| degrauFrente | 760 | chave | o degrau da frente (vinco vivo) | 65 | 16 | vinco 14, porta 2, receita 2 | 12.2 / 97.7 | 70.2 |
| degrauFrente1 | 830.2 | enchimento | enchimento nº 1 depois de degrauFrente (passo_anel, passo_perfil ou graduação) | 72 | 2 | porta 2, receita 2 | 14.5 / 83.1 | 70.2 |
| degrauFrente2 | 900.4 | enchimento | enchimento nº 2 depois de degrauFrente (passo_anel, passo_perfil ou graduação) | 89 | 2 | porta 2, receita 2 | 14.5 / 74 | 77 |
| degrauFrente3 | 977.4 | enchimento | enchimento nº 3 depois de degrauFrente (passo_anel, passo_perfil ou graduação) | 107 | 3 | porta 3, receita 3 | 14.5 / 60 | 77 |
| degrauFrente4 | 1054.4 | enchimento | enchimento nº 4 depois de degrauFrente (passo_anel, passo_perfil ou graduação) | 91 | 3 | porta 3, receita 3 | 14.5 / 76.7 | 45.6 |
| boca | 1100 | chave | a boca do capô (vinco) | 75 | 17 | vinco 14, porta 3, receita 3 | 14.5 / 109.3 | 25 |
| boca1 | 1125 | enchimento | enchimento nº 1 depois de boca (passo_anel, passo_perfil ou graduação) | 74 | 3 | porta 3, receita 3 | 14.5 / 106.2 | 12.5 |
| boca2 | 1137.5 | enchimento | enchimento nº 2 depois de boca (passo_anel, passo_perfil ou graduação) | 74 | 3 | porta 3, receita 3 | 14.5 / 104.6 | 12.5 |
| cinturaBaixo | 1150 | chave | a borda de baixo do friso da cintura | 74 | 3 | porta 3, receita 3 | 14.5 / 103.1 | 10.8 |
| cinturaBaixo1 | 1160.8 | enchimento | enchimento nº 1 depois de cinturaBaixo (passo_anel, passo_perfil ou graduação) | 74 | 3 | porta 3, receita 3 | 14.5 / 101.8 | 14.6 |
| cinturaBaixo2 | 1175.4 | enchimento | enchimento nº 2 depois de cinturaBaixo (passo_anel, passo_perfil ou graduação) | 73 | 3 | porta 3, receita 3 | 14.5 / 100 | 14.8 |
| cintura | 1190 | chave | o friso da cintura (vinco vivo) | 73 | 44 | vinco 41, porta 3, receita 3 | 14.5 / 98.2 | 20 |
| cintura1 | 1210 | enchimento | enchimento nº 1 depois de cintura (passo_anel, passo_perfil ou graduação) | 73 | 3 | porta 3, receita 3 | 14.5 / 97.7 | 20 |
| cinturaCima | 1230 | chave | a borda de cima do friso da cintura | 73 | 3 | porta 3, receita 3 | 14.5 / 97.7 | 28.7 |
| cinturaCima1 | 1258.6 | enchimento | enchimento nº 1 depois de cinturaCima (passo_anel, passo_perfil ou graduação) | 72 | 3 | porta 3, receita 3 | 14.5 / 97.7 | 28.7 |
| cinturaCima2 | 1287.2 | enchimento | enchimento nº 2 depois de cinturaCima (passo_anel, passo_perfil ou graduação) | 72 | 3 | porta 3, receita 3 | 14.5 / 97.7 | 31.7 |
| cinturaCima3 | 1318.8 | enchimento | enchimento nº 3 depois de cinturaCima (passo_anel, passo_perfil ou graduação) | 72 | 3 | porta 3, receita 3 | 14.5 / 97.7 | 31.7 |
| cinturaCima4 | 1350.5 | enchimento | enchimento nº 4 depois de cinturaCima (passo_anel, passo_perfil ou graduação) | 72 | 3 | porta 3, receita 3 | 14.5 / 97.7 | 31.7 |
| cinturaCima5 | 1382.1 | enchimento | enchimento nº 5 depois de cinturaCima (passo_anel, passo_perfil ou graduação) | 72 | 3 | porta 3, receita 3 | 14.5 / 97.7 | 31.7 |
| cinturaCima6 | 1413.7 | enchimento | enchimento nº 6 depois de cinturaCima (passo_anel, passo_perfil ou graduação) | 72 | 3 | porta 3, receita 3 | 14.5 / 97.7 | 28.5 |
| cinturaCima7 | 1442.1 | enchimento | enchimento nº 7 depois de cinturaCima (passo_anel, passo_perfil ou graduação) | 72 | 3 | porta 3, receita 3 | 14.5 / 97.7 | 28.5 |
| cinturaCima8 | 1470.5 | enchimento | enchimento nº 8 depois de cinturaCima (passo_anel, passo_perfil ou graduação) | 72 | 3 | porta 3, receita 3 | 14.5 / 97.7 | 19.6 |
| paraBrisaBase | 1490 | chave | a base do vão do para-brisa | 72 | 15 | vao 12, passo 12, receita 15, porta 3 | 14.5 / 97.7 | 24 |
| paraBrisaBase1 | 1513.9 | enchimento | enchimento nº 1 depois de paraBrisaBase (passo_anel, passo_perfil ou graduação) | 59 | 4 | vao 1, passo 1, receita 4, porta 3 | 14.5 / 115.9 | 24 |
| paraBrisaBase2 | 1537.8 | enchimento | enchimento nº 2 depois de paraBrisaBase (passo_anel, passo_perfil ou graduação) | 58 | 4 | vao 1, passo 1, receita 4, porta 3 | 14.5 / 115.9 | 47.9 |
| paraBrisaBase3 | 1585.6 | enchimento | enchimento nº 3 depois de paraBrisaBase (passo_anel, passo_perfil ou graduação) | 58 | 4 | vao 1, passo 1, receita 4, porta 3 | 14.5 / 115.9 | 57.3 |
| paraBrisaBase4 | 1642.8 | enchimento | enchimento nº 4 depois de paraBrisaBase (passo_anel, passo_perfil ou graduação) | 58 | 4 | vao 1, passo 1, receita 4, porta 3 | 14.5 / 115.9 | 28.7 |
| paraBrisaBase5 | 1671.4 | enchimento | enchimento nº 5 depois de paraBrisaBase (passo_anel, passo_perfil ou graduação) | 58 | 4 | vao 1, passo 1, receita 4, porta 3 | 14.5 / 115.9 | 14.3 |
| paraBrisaBase6 | 1685.7 | enchimento | enchimento nº 6 depois de paraBrisaBase (passo_anel, passo_perfil ou graduação) | 57 | 4 | vao 1, passo 1, receita 4, porta 3 | 14.5 / 115.9 | 14.3 |
| vidroTraseiroBase | 1700 | chave | a base do vão do vidro traseiro | 57 | 11 | vao 8, passo 8, receita 11, porta 3 | 14.5 / 115.9 | 13.2 |
| vidroTraseiroBase1 | 1713.2 | enchimento | enchimento nº 1 depois de vidroTraseiroBase (passo_anel, passo_perfil ou graduação) | 50 | 6 | vao 3, passo 3, receita 6, porta 3 | 14.5 / 121.4 | 16 |
| vidroTraseiroBase2 | 1729.1 | enchimento | enchimento nº 2 depois de vidroTraseiroBase (passo_anel, passo_perfil ou graduação) | 48 | 6 | vao 3, passo 3, receita 6, porta 3 | 14.5 / 121.4 | 16 |
| vidroTraseiroBase3 | 1745 | enchimento | enchimento nº 3 depois de vidroTraseiroBase (passo_anel, passo_perfil ou graduação) | 48 | 6 | vao 3, passo 3, receita 6, porta 3 | 14.5 / 121.4 | 32 |
| vidroTraseiroBase4 | 1776.9 | enchimento | enchimento nº 4 depois de vidroTraseiroBase (passo_anel, passo_perfil ou graduação) | 48 | 6 | vao 3, passo 3, receita 6, porta 3 | 14.5 / 121.4 | 63.9 |
| vidroTraseiroBase5 | 1840.7 | enchimento | enchimento nº 5 depois de vidroTraseiroBase (passo_anel, passo_perfil ou graduação) | 48 | 6 | vao 3, passo 3, receita 6, porta 3 | 14.5 / 121.4 | 59.8 |
| vidroTraseiroBase6 | 1900.4 | enchimento | enchimento nº 6 depois de vidroTraseiroBase (passo_anel, passo_perfil ou graduação) | 47 | 6 | vao 3, passo 3, receita 6, porta 3 | 14.5 / 121.4 | 29.9 |
| vidroTraseiroBase7 | 1930.2 | enchimento | enchimento nº 7 depois de vidroTraseiroBase (passo_anel, passo_perfil ou graduação) | 47 | 6 | vao 3, passo 3, receita 6, porta 3 | 14.5 / 121.4 | 14.9 |
| vidroTraseiroBase8 | 1945.1 | enchimento | enchimento nº 8 depois de vidroTraseiroBase (passo_anel, passo_perfil ou graduação) | 47 | 6 | vao 3, passo 3, receita 6, porta 3 | 14.5 / 121.4 | 14.9 |
| vidroCabineTopo | 1960 | chave | o topo do vidro da cabine | 47 | 6 | vao 3, passo 3, receita 6, porta 3 | 14.5 / 121.4 | 8.3 |
| vidroCabineTopo1 | 1968.3 | enchimento | enchimento nº 1 depois de vidroCabineTopo (passo_anel, passo_perfil ou graduação) | 47 | 6 | vao 3, passo 3, receita 6, porta 3 | 14.5 / 121.4 | 8.4 |
| vidroCabineTopo2 | 1976.6 | enchimento | enchimento nº 2 depois de vidroCabineTopo (passo_anel, passo_perfil ou graduação) | 47 | 6 | vao 3, passo 3, receita 6, porta 3 | 14.5 / 121.4 | 8.4 |
| vidroCabineTopo3 | 1985 | enchimento | enchimento nº 3 depois de vidroCabineTopo (passo_anel, passo_perfil ou graduação) | 47 | 6 | vao 3, passo 3, receita 6, porta 3 | 14.5 / 121.4 | 16.7 |
| vidroCabineTopo4 | 2001.6 | enchimento | enchimento nº 4 depois de vidroCabineTopo (passo_anel, passo_perfil ou graduação) | 47 | 6 | vao 3, passo 3, receita 6, porta 3 | 14.5 / 121.4 | 33.4 |
| portaCabineTopo | 2035 | chave | o topo da porta da cabine, com fresta | 47 | 13 | vao 3, passo 3, receita 13, porta 10 | 13.6 / 121.4 | 40.1 |
| paraBrisaTopo | 2075 | chave | o topo do vão do para-brisa | 59 | 15 | vao 14, passo 14, receita 15, porta 1 | 10.9 / 115.8 | 20.9 |
| paraBrisaTopo1 | 2095.8 | enchimento | enchimento nº 1 depois de paraBrisaTopo (passo_anel, passo_perfil ou graduação) | 59 | 3 | porta 1, receita 3, vao 2, passo 2 | 10.9 / 113.6 | 14.2 |
| topoVidro | 2110 | chave | o topo do vidro (f.topoVidro) | 59 | 3 | porta 1, receita 3, vao 2, passo 2 | 10.9 / 113.6 | 22.6 |
| topoVidro1 | 2132.5 | enchimento | enchimento nº 1 depois de topoVidro (passo_anel, passo_perfil ou graduação) | 59 | 3 | porta 1, receita 3, vao 2, passo 2 | 10.9 / 106.4 | 22.6 |
| topoVidro2 | 2155 | enchimento | enchimento nº 2 depois de topoVidro (passo_anel, passo_perfil ou graduação) | 59 | 3 | porta 1, receita 3, vao 2, passo 2 | 10.9 / 92.9 | 22.6 |
| topoVidro3 | 2177.5 | enchimento | enchimento nº 3 depois de topoVidro (passo_anel, passo_perfil ou graduação) | 61 | 3 | porta 1, receita 3, vao 2, passo 2 | 9.8 / 93 | 22.6 |
| portaCorrerTopo | 2200 | chave | o topo da porta de correr, com fresta | 68 | 8 | porta 1, receita 8, vao 7, passo 7 | 1.8 / 97.4 | 16 |
| portaCorrerTopo1 | 2216 | enchimento | enchimento nº 1 depois de portaCorrerTopo (passo_anel, passo_perfil ou graduação) | 67 | 1 | porta 1, receita 1 | 10.9 / 97.7 | 32.2 |
| portaCorrerTopo2 | 2248 | enchimento | enchimento nº 2 depois de portaCorrerTopo (passo_anel, passo_perfil ou graduação) | 66 | 1 | porta 1, receita 1 | 10.9 / 97.7 | 33.1 |
| ombro | 2280 | chave | o começo do ombro curvo (ombro_y) | 63 | 11 | porta 11, receita 11 | 10.9 / 97.7 | 64.9 |
| ombro1 | 2340.3 | ombro | o 1º anel da curva do ombro (aneis_do_ombro) | 63 | 0 |  | 10.9 / 91 | 64.9 |
| ombro2 | 2394.1 | ombro | o 2º anel da curva do ombro (aneis_do_ombro) | 63 | 0 |  | 10.9 / 91 | 64.9 |
| ombro3 | 2438.7 | ombro | o 3º anel da curva do ombro (aneis_do_ombro) | 63 | 4 | vao 4, passo 4, receita 4 | 10.9 / 90.3 | 64.9 |
| ombro4 | 2472.2 | ombro | o 4º anel da curva do ombro (aneis_do_ombro) | 63 | 4 | vao 4, passo 4, receita 4 | 10.9 / 84.1 | 64.9 |
| ombro5 | 2493 | ombro | o 5º anel da curva do ombro (aneis_do_ombro) | 63 | 0 |  | 10.7 / 77.2 | 64.9 |
| teto | 2500 | chave | o anel do teto, no fim do ombro | 63 | 0 |  | 9.8 / 70 |  |

## Colunas

| coluna | grupo | origem | anéis | y (mm) | pontos citados | motivos | classe |
| --- | --- | --- | --- | --- | --- | --- | --- |
| f0 | frente | a coluna da frente: partes iguais do meio à quina, e nas nervuras do teto | 54 | 300 a 2500 | 6 | borda-de-baixo 1, receita 3, vinco 3, vao 2, passo 2 | estrutural |
| f1 | frente | a coluna da frente: partes iguais do meio à quina, e nas nervuras do teto | 54 | 300 a 2500 | 6 | borda-de-baixo 1, receita 3, vinco 3, vao 2, passo 2 | estrutural |
| f2 | frente | a coluna da frente: partes iguais do meio à quina, e nas nervuras do teto | 54 | 300 a 2500 | 6 | borda-de-baixo 1, receita 3, vinco 3, vao 2, passo 2 | estrutural |
| f3 | frente | a coluna da frente: partes iguais do meio à quina, e nas nervuras do teto | 54 | 300 a 2500 | 6 | borda-de-baixo 1, receita 3, vinco 3, vao 2, passo 2 | estrutural |
| f4 | frente | a coluna da frente: partes iguais do meio à quina, e nas nervuras do teto | 54 | 300 a 2500 | 6 | borda-de-baixo 1, receita 3, vinco 3, vao 2, passo 2 | estrutural |
| f5 | frente | a coluna da frente: partes iguais do meio à quina, e nas nervuras do teto | 54 | 300 a 2500 | 6 | borda-de-baixo 1, receita 3, vinco 3, vao 2, passo 2 | estrutural |
| f6 | frente | a coluna da frente: partes iguais do meio à quina, e nas nervuras do teto | 54 | 300 a 2500 | 6 | borda-de-baixo 1, receita 3, vinco 3, vao 2, passo 2 | estrutural |
| f7 | frente | a coluna da frente: partes iguais do meio à quina, e nas nervuras do teto | 54 | 300 a 2500 | 6 | borda-de-baixo 1, receita 3, vinco 3, vao 2, passo 2 | estrutural |
| f8 | frente | a coluna da frente: partes iguais do meio à quina, e nas nervuras do teto | 54 | 300 a 2500 | 6 | borda-de-baixo 1, receita 3, vinco 3, vao 2, passo 2 | estrutural |
| f9 | frente | a coluna da frente: partes iguais do meio à quina, e nas nervuras do teto | 54 | 300 a 2500 | 6 | borda-de-baixo 1, receita 3, vinco 3, vao 2, passo 2 | estrutural |
| f10 | frente | a coluna da frente: partes iguais do meio à quina, e nas nervuras do teto | 54 | 300 a 2500 | 6 | borda-de-baixo 1, receita 3, vinco 3, vao 2, passo 2 | estrutural |
| q1 | frente | a quina da frente, em quartos até E | 54 | 300 a 2500 | 6 | borda-de-baixo 1, receita 3, vinco 3, vao 2, passo 2 | estrutural |
| q2 | frente | a quina da frente, em quartos até E | 56 | 300 a 2500 | 6 | borda-de-baixo 1, receita 3, vinco 3, vao 2, passo 2 | estrutural |
| q3 | frente | a quina da frente, em quartos até E | 75 | 300 a 2500 | 23 | borda-de-baixo 1, receita 20, vinco 3, vao 19, passo 19 | estrutural |
| E | frente | o fim da quina da frente (E) | 75 | 300 a 2500 | 2 | borda-de-baixo 1, receita 1, vinco 1 | enchimento |
| l2243 | enchimento | a coluna de enchimento da lateral, a passo_lado | 2 | 300 a 321 | 1 | borda-de-baixo 1, receita 1 | enchimento |
| arcoD_f | arco | a junção do arco de roda com a soleira (canto da chapa) | 3 | 300 a 351 | 1 | canto 1, aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c3 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_j5f | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c5 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_j6f | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_j7f | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_j8f | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_j9f | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_j10f | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_j11f | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_j12f | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_j13f | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c14 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 760 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c15 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 4 | 300 a 760 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_j14f | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c17 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 4 | 300 a 830 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_j15f | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c19 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 900 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c20 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 900 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c21 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 4 | 300 a 900 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_j16f | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c23 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 977 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c24 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 977 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c25 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 977 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c26 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 977 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c27 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 4 | 300 a 977 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_j17f | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c29 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 1054 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c30 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 1054 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c31 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 1054 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c32 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 1054 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c33 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 1054 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c34 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 1054 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c35 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 1054 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| D | porta | a frente da porta da cabine (D) | 60 | 300 a 2500 | 41 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 41, porta 40 | estrutural |
| arcoD_c37 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 1054 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c38 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 1054 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c39 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 1054 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_j17t | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c41 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 4 | 300 a 977 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c42 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 977 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c43 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 977 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c44 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 977 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c45 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 977 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_j16t | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c47 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 4 | 300 a 900 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c48 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 900 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c49 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 900 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_j15t | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c51 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 4 | 300 a 830 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_j14t | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c53 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 4 | 300 a 760 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c54 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 760 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_j13t | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_j12t | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_j11t | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_j10t | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_j9t | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_j8t | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_j7t | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_j6t | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c63 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_j5t | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_c65 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoD_t | arco | a junção do arco de roda com a soleira (canto da chapa) | 3 | 300 a 351 | 1 | canto 1, aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| l1156 | enchimento | a coluna de enchimento da lateral, a passo_lado | 52 | 300 a 2002 | 2 | borda-de-baixo 1, receita 1, vinco 1 | enchimento |
| l1040 | enchimento | a coluna de enchimento da lateral, a passo_lado | 67 | 300 a 2216 | 4 | borda-de-baixo 1, receita 3, porta 2, vinco 1 | enchimento |
| l924 | enchimento | a coluna de enchimento da lateral, a passo_lado | 68 | 300 a 2248 | 4 | borda-de-baixo 1, receita 3, porta 2, vinco 1 | enchimento |
| l808 | enchimento | a coluna de enchimento da lateral, a passo_lado | 68 | 300 a 2248 | 4 | borda-de-baixo 1, receita 3, porta 2, vinco 1 | enchimento |
| vidroCabineTras | porta | a linha vertical de porta ou de vidro da lateral (âncora) | 68 | 300 a 2248 | 4 | borda-de-baixo 1, receita 3, porta 2, vinco 1 | estrutural |
| l633 | enchimento | a coluna de enchimento da lateral, a passo_lado | 75 | 300 a 2500 | 4 | borda-de-baixo 1, receita 3, porta 2, vinco 1 | enchimento |
| portaCabineTras | porta | a linha vertical de porta ou de vidro da lateral (âncora) | 75 | 300 a 2500 | 57 | borda-de-baixo 1, receita 57, porta 56 | estrutural |
| l531 | enchimento | a coluna de enchimento da lateral, a passo_lado | 75 | 300 a 2500 | 2 | borda-de-baixo 1, receita 1, vinco 1 | enchimento |
| portaCorrerFrente | porta | a linha vertical de porta ou de vidro da lateral (âncora) | 75 | 300 a 2500 | 2 | borda-de-baixo 1, receita 1, vinco 1 | estrutural |
| l310 | enchimento | a coluna de enchimento da lateral, a passo_lado | 75 | 300 a 2500 | 2 | borda-de-baixo 1, receita 1, vinco 1 | enchimento |
| l180 | enchimento | a coluna de enchimento da lateral, a passo_lado | 75 | 300 a 2500 | 2 | borda-de-baixo 1, receita 1, vinco 1 | enchimento |
| l50 | enchimento | a coluna de enchimento da lateral, a passo_lado | 75 | 300 a 2500 | 2 | borda-de-baixo 1, receita 1, vinco 1 | enchimento |
| l-80 | enchimento | a coluna de enchimento da lateral, a passo_lado | 75 | 300 a 2500 | 2 | borda-de-baixo 1, receita 1, vinco 1 | enchimento |
| l-210 | enchimento | a coluna de enchimento da lateral, a passo_lado | 75 | 300 a 2500 | 2 | borda-de-baixo 1, receita 1, vinco 1 | enchimento |
| l-340 | enchimento | a coluna de enchimento da lateral, a passo_lado | 75 | 300 a 2500 | 2 | borda-de-baixo 1, receita 1, vinco 1 | enchimento |
| l-470 | enchimento | a coluna de enchimento da lateral, a passo_lado | 75 | 300 a 2500 | 2 | borda-de-baixo 1, receita 1, vinco 1 | enchimento |
| l-600 | enchimento | a coluna de enchimento da lateral, a passo_lado | 75 | 300 a 2500 | 2 | borda-de-baixo 1, receita 1, vinco 1 | enchimento |
| l-730 | enchimento | a coluna de enchimento da lateral, a passo_lado | 75 | 300 a 2500 | 2 | borda-de-baixo 1, receita 1, vinco 1 | enchimento |
| portaCorrerTras | porta | a linha vertical de porta ou de vidro da lateral (âncora) | 75 | 300 a 2500 | 2 | borda-de-baixo 1, receita 1, vinco 1 | estrutural |
| l-981 | enchimento | a coluna de enchimento da lateral, a passo_lado | 73 | 300 a 2500 | 2 | borda-de-baixo 1, receita 1, vinco 1 | enchimento |
| arcoT_f | arco | a junção do arco de roda com a soleira (canto da chapa) | 3 | 300 a 351 | 1 | canto 1, aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c3 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_j5f | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c5 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_j6f | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_j7f | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_j8f | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_j9f | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_j10f | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_j11f | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_j12f | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_j13f | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c14 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 760 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c15 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 4 | 300 a 760 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_j14f | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c17 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 4 | 300 a 830 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_j15f | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c19 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 900 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c20 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 900 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c21 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 4 | 300 a 900 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_j16f | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c23 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 977 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c24 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 977 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c25 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 977 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c26 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 977 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c27 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 4 | 300 a 977 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_j17f | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c29 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 1054 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c30 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 1054 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c31 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 1054 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c32 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 1054 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c33 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 1054 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c34 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 1054 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c35 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 1054 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c36 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 1054 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c37 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 1054 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c38 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 1054 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c39 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 1054 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_j17t | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c41 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 4 | 300 a 977 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c42 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 977 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c43 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 977 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c44 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 977 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c45 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 977 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_j16t | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c47 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 4 | 300 a 900 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c48 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 900 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c49 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 900 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_j15t | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c51 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 4 | 300 a 830 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_j14t | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c53 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 4 | 300 a 760 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c54 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 5 | 300 a 760 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_j13t | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_j12t | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_j11t | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_j10t | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_j9t | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_j8t | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_j7t | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_j6t | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c63 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_j5t | arco | a junção do arco de roda com um anel horizontal | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_c65 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 3 | 300 a 351 | 1 | aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| arcoT_t | arco | a junção do arco de roda com a soleira (canto da chapa) | 3 | 300 a 351 | 1 | canto 1, aba-do-arco 1, borda-de-baixo 1, passo 1, receita 1 | enchimento |
| l-2074 | enchimento | a coluna de enchimento da lateral, a passo_lado | 61 | 300 a 2500 | 2 | borda-de-baixo 1, receita 1, vinco 1 | enchimento |
| l-2196 | enchimento | a coluna de enchimento da lateral, a passo_lado | 75 | 300 a 2500 | 2 | borda-de-baixo 1, receita 1, vinco 1 | enchimento |
| l-2317 | enchimento | a coluna de enchimento da lateral, a passo_lado | 75 | 300 a 2500 | 2 | borda-de-baixo 1, receita 1, vinco 1 | enchimento |
| l-2439 | enchimento | a coluna de enchimento da lateral, a passo_lado | 68 | 300 a 2248 | 2 | borda-de-baixo 1, receita 1, vinco 1 | enchimento |
| RS | tras | a quina de trás | 75 | 300 a 2500 | 2 | borda-de-baixo 1, receita 1, vinco 1 | enchimento |
| rq1 | tras | a quina de trás | 75 | 300 a 2500 | 3 | borda-de-baixo 1, receita 1, vinco 2 | enchimento |
| RM | tras | a quina de trás | 75 | 300 a 2500 | 3 | borda-de-baixo 1, receita 1, vinco 2 | enchimento |
| rq3 | tras | a quina de trás | 75 | 300 a 2500 | 3 | borda-de-baixo 1, receita 1, vinco 2 | enchimento |
| r13 | tras | a coluna da traseira (bordas dos vidros e das portas traseiras, miolo) | 75 | 300 a 2500 | 3 | borda-de-baixo 1, receita 1, vinco 2 | enchimento |
| r12 | tras | a coluna da traseira (bordas dos vidros e das portas traseiras, miolo) | 75 | 300 a 2500 | 60 | borda-de-baixo 1, receita 58, vinco 2, porta 57 | estrutural |
| r11 | tras | a coluna da traseira (bordas dos vidros e das portas traseiras, miolo) | 75 | 300 a 2500 | 23 | borda-de-baixo 1, receita 21, vinco 2, porta 2, vao 18, passo 18 | estrutural |
| r10 | tras | a coluna da traseira (bordas dos vidros e das portas traseiras, miolo) | 57 | 300 a 2500 | 7 | borda-de-baixo 1, receita 5, vinco 2, porta 2, vao 2, passo 2 | estrutural |
| r9 | tras | a coluna da traseira (bordas dos vidros e das portas traseiras, miolo) | 55 | 300 a 2500 | 7 | borda-de-baixo 1, receita 5, vinco 2, porta 2, vao 2, passo 2 | estrutural |
| r8 | tras | a coluna da traseira (bordas dos vidros e das portas traseiras, miolo) | 55 | 300 a 2500 | 7 | borda-de-baixo 1, receita 5, vinco 2, porta 2, vao 2, passo 2 | estrutural |
| r7 | tras | a coluna da traseira (bordas dos vidros e das portas traseiras, miolo) | 55 | 300 a 2500 | 7 | borda-de-baixo 1, receita 5, vinco 2, porta 2, vao 2, passo 2 | estrutural |
| r6 | tras | a coluna da traseira (bordas dos vidros e das portas traseiras, miolo) | 55 | 300 a 2500 | 7 | borda-de-baixo 1, receita 5, vinco 2, porta 2, vao 2, passo 2 | estrutural |
| r5 | tras | a coluna da traseira (bordas dos vidros e das portas traseiras, miolo) | 55 | 300 a 2500 | 7 | borda-de-baixo 1, receita 5, vinco 2, porta 2, vao 2, passo 2 | estrutural |
| r4 | tras | a coluna da traseira (bordas dos vidros e das portas traseiras, miolo) | 55 | 300 a 2500 | 7 | borda-de-baixo 1, receita 5, vinco 2, porta 2, vao 2, passo 2 | estrutural |
| r3 | tras | a coluna da traseira (bordas dos vidros e das portas traseiras, miolo) | 55 | 300 a 2500 | 9 | borda-de-baixo 1, receita 7, vinco 2, porta 2, vao 4, passo 4 | estrutural |
| r2 | tras | a coluna da traseira (bordas dos vidros e das portas traseiras, miolo) | 57 | 300 a 2500 | 9 | borda-de-baixo 1, receita 7, vinco 2, porta 2, vao 4, passo 4 | estrutural |
| r1 | tras | a coluna da traseira (bordas dos vidros e das portas traseiras, miolo) | 75 | 300 a 2500 | 25 | borda-de-baixo 1, receita 23, vinco 2, porta 2, vao 20, passo 20 | estrutural |
| r0 | tras | a coluna da traseira (bordas dos vidros e das portas traseiras, miolo) | 18 | 300 a 2500 | 7 | borda-de-baixo 1, receita 5, vinco 2, porta 2, vao 2, passo 2 | estrutural |
| arcoD_c1 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 2 | 321 a 351 | 0 |  | enchimento |
| arcoD_j4f | arco | a junção do arco de roda com um anel horizontal | 2 | 321 a 351 | 0 |  | enchimento |
| arcoD_j4t | arco | a junção do arco de roda com um anel horizontal | 2 | 321 a 351 | 0 |  | enchimento |
| arcoD_c67 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 2 | 321 a 351 | 0 |  | enchimento |
| arcoT_c1 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 2 | 321 a 351 | 0 |  | enchimento |
| arcoT_j4f | arco | a junção do arco de roda com um anel horizontal | 2 | 321 a 351 | 0 |  | enchimento |
| arcoT_j4t | arco | a junção do arco de roda com um anel horizontal | 2 | 321 a 351 | 0 |  | enchimento |
| arcoT_c67 | arco | o ponto de enchimento do arco de roda, a passo_arco_graus | 2 | 321 a 351 | 0 |  | enchimento |
| F1 | enchimento | a coluna do capô que sobe com o fim da quina (colunas_do_capo) | 19 | 720 a 1350 | 1 | vinco 1 | enchimento |
| F2 | enchimento | a coluna do capô que sobe com o fim da quina (colunas_do_capo) | 18 | 720 a 1319 | 1 | vinco 1 | enchimento |
| F3 | enchimento | a coluna do capô que sobe com o fim da quina (colunas_do_capo) | 17 | 720 a 1319 | 1 | vinco 1 | enchimento |
| l-1103 | enchimento | a coluna de enchimento da lateral, a passo_lado | 59 | 830 a 2500 | 1 | vinco 1 | enchimento |
| l1272 | enchimento | a coluna de enchimento da lateral, a passo_lado | 33 | 900 a 1841 | 1 | vinco 1 | enchimento |
| l2116 | enchimento | a coluna de enchimento da lateral, a passo_lado | 3 | 977 a 1100 | 0 |  | enchimento |
| l1388 | enchimento | a coluna de enchimento da lateral, a passo_lado | 25 | 977 a 1671 | 1 | vinco 1 | enchimento |
| l-1224 | enchimento | a coluna de enchimento da lateral, a passo_lado | 57 | 977 a 2500 | 1 | vinco 1 | enchimento |
| l-1953 | enchimento | a coluna de enchimento da lateral, a passo_lado | 57 | 977 a 2500 | 1 | vinco 1 | enchimento |
| l1989 | enchimento | a coluna de enchimento da lateral, a passo_lado | 6 | 1054 a 1161 | 0 |  | enchimento |
| l1504 | enchimento | a coluna de enchimento da lateral, a passo_lado | 19 | 1054 a 1490 | 1 | vinco 1 | enchimento |
| l-1346 | enchimento | a coluna de enchimento da lateral, a passo_lado | 56 | 1054 a 2500 | 1 | vinco 1 | enchimento |
| l-1831 | enchimento | a coluna de enchimento da lateral, a passo_lado | 56 | 1054 a 2500 | 1 | vinco 1 | enchimento |
| l1862 | enchimento | a coluna de enchimento da lateral, a passo_lado | 9 | 1100 a 1230 | 1 | vinco 1 | enchimento |
| l1619 | enchimento | a coluna de enchimento da lateral, a passo_lado | 12 | 1100 a 1319 | 1 | vinco 1 | enchimento |
| l-1467 | enchimento | a coluna de enchimento da lateral, a passo_lado | 55 | 1100 a 2500 | 1 | vinco 1 | enchimento |
| l-1589 | enchimento | a coluna de enchimento da lateral, a passo_lado | 55 | 1100 a 2500 | 1 | vinco 1 | enchimento |
| l-1710 | enchimento | a coluna de enchimento da lateral, a passo_lado | 55 | 1100 a 2500 | 1 | vinco 1 | enchimento |
| b1 | porta | a coluna depois da D (b1, b2, S0), alcance_coluna_porta | 43 | 1350 a 2500 | 1 | porta 1, receita 1 | estrutural |
| b2 | porta | a coluna depois da D (b1, b2, S0), alcance_coluna_porta | 43 | 1350 a 2500 | 1 | porta 1, receita 1 | estrutural |
| S0 | porta | a coluna depois da D (b1, b2, S0), alcance_coluna_porta | 43 | 1350 a 2500 | 1 | porta 1, receita 1 | estrutural |
| p1 | frente | a coluna entre a quina e a D, a passo_p | 33 | 1382 a 2200 | 0 |  | enchimento |
