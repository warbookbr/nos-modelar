/* carro-quadrado/lataria/receita/acabamentos.js — acabamentos das portas (a moldura do quebra-vento). Os arcos de roda são estampados na própria malha em chapa.js. */
import { m } from './chapa.js';
import { quebraVento, prismaDeLacos } from './coluna.js';

export function passosAcabamentos(T, porta, proxId) {
  const passos = [];

  /* a moldura do quebra-vento: um anel de borracha em volta do vidro triangular da frente da janela, por dentro da borracha do vidro (`dentroDoVaoMm`), com `molduraMm` de largura ao longo da frente e de baixo e o poste de `largura` atrás, `atrasDoCantoMm` atrás do canto de baixo da frente (uns 19% da borda de baixo da janela, como na foto, onde o poste fica logo atrás do retrovisor); antes era só uma haste de 16 mm em z 338 a 354, que deixava um triângulo de um terço da janela sem moldura. A moldura é da porta (a mesma borracha do vidro), de 4 mm por fora a 9 mm por dentro do plano do vidro */
  const qv = T.quebraVento;
  const tv = quebraVento(T, porta);
  const w = qv.molduraMm;
  const fora = [[tv.zCanto, tv.yBase], [tv.zPoste0, tv.yBase], [tv.zPoste0, tv.yCima(tv.zPoste0)]];
  const yI = tv.yBase + w;
  const dentro = [[tv.zFrenteEm(yI, w), yI], [tv.zPoste1, yI], [tv.zPoste1, tv.yNaFrente(tv.zPoste1, w)]];
  for (const [sinal, partePorta] of [[1, 'portaDireita'], [-1, 'portaEsquerda']]) {
    const idQV = proxId();
    const { vertices, faces } = prismaDeLacos(fora, dentro, (y) => tv.xVidro(y) + 4, (y) => tv.xVidro(y) - 9, sinal, m);
    passos.push(['subdivisao', { origemId: idQV, niveis: 0, vertices, faces }]);
    passos.push(['parte', { nome: partePorta, material: 'borrachaVidro', sel: { origem: { op: 'subdivisao', id: idQV } } }]);
  }

  return passos;
}
