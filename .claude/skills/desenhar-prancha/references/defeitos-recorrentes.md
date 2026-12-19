# Defeitos recorrentes da prancha

Aberto pela skill `desenhar-prancha` antes de entregar a prancha.

## 10. Checklist de defeitos recorrentes

Todos já aconteceram. Confira antes de entregar:

- contorno não fecha nas pontas — nariz e traseira em planta são os campeões;
- linha de detalhe passando do contorno em vista frontal ou traseira;
- polígono fechado traçado com `suave`, estourando acima da silhueta — vidro e
  corte de painel são retos, use `filete` ou `poli`;
- linha inferior da lateral atravessando a roda em vez de ser interrompida pelo
  arco, que é abertura real;
- cota colidindo com legenda, rótulo ou outra cota;
- rótulo de landmark cortado na margem;
- pneu mais largo que a carroceria — sempre verifique o item 1;
- vista lateral desenhada com a frente para o lado errado;
- `foraDoContorno` aplicado por hábito. Este é o pior da lista, porque
  desliga um teste que funcionava. Ele vale por camada e por vista: uma roda
  escapa legitimamente na lateral, onde desce abaixo da soleira, e nunca na
  planta, onde estar fora da carroceria é o defeito. Foi assim que um pneu passou
  12 mm para fora sem ninguém ver. Todo uso que sobreviver leva comentário
  dizendo por que aquela camada tem direito de sair, naquela vista;
- linha inferior traçada com `suave`: a spline afunda abaixo do ponto declarado.
  Na prancha do P0 ela mergulhava para 94 mm onde a altura livre é 105.

- em carroceria de sedã, porta e janela que não seguem o carro real: a borda
  dianteira da porta corre paralela à coluna do para-brisa com vão constante, a
  janela sai da abertura da porta por deslocamento, com moldura igual em todos os
  lados, a porta vizinha do arco dá a volta por fora do ombro e o teto em faces
  planas tem o meio plano, sem vinco atravessado. No carro low poly de base essas
  quatro coisas custaram seis intervenções da pessoa.
