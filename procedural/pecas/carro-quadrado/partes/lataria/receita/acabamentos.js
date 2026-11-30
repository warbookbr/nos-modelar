/* carro-quadrado/lataria/receita/acabamentos.js — acabamentos das portas (a moldura do quebra-vento). Os arcos de roda são estampados na própria malha em chapa.js. */
import { m } from './chapa.js';
import { quebraVento, prismaDeLacos } from './coluna.js';

export function passosAcabamentos(T, porta, proxId) {
  const passos = [];

  /* a moldura do quebra-vento: um anel de borracha em volta do vidro triangular da frente da janela, por dentro da borracha do vidro (`dentroDoVaoMm`), com `molduraMm` de largura ao longo da frente e de baixo (a das borrachas vizinhas) e o poste de `largura` atrás, com o centro `atrasDoCantoMm` atrás do canto de baixo da frente; na foto de lado o vidro triangular ocupa o triângulo inteiro entre a coluna, a borda de baixo da janela e o poste, que fica uns 420 mm atrás do canto (uns 40% da borda de baixo). A borda da frente segue a do vidro, na reta e no arco do canto de cima, em `amostras` pontos. A moldura é da porta (a mesma borracha do vidro), de 4 mm por fora a 9 mm por dentro do plano do vidro */
  const qv = T.quebraVento;
  const tv = quebraVento(T, porta);
  const w = qv.molduraMm;
  const N = qv.amostras;
  const frente = (z0, z1, mais) => Array.from({ length: N }, (_, k) => { const z = z0 + ((z1 - z0) * (k + 1)) / (N + 1); return [z, tv.yCima(z, mais)]; });
  const yI = tv.yBase + w;
  const zIcanto = tv.zFrenteEm(yI, w);
  const fora = [[tv.zCanto, tv.yBase], [tv.zPoste0, tv.yBase], [tv.zPoste0, tv.yCima(tv.zPoste0)], ...frente(tv.zPoste0, tv.zCanto, 0)];
  const dentro = [[zIcanto, yI], [tv.zPoste1, yI], [tv.zPoste1, tv.yCima(tv.zPoste1, w)], ...frente(tv.zPoste1, zIcanto, w)];
  for (const [sinal, partePorta] of [[1, 'portaDireita'], [-1, 'portaEsquerda']]) {
    const idQV = proxId();
    const { vertices, faces } = prismaDeLacos(fora, dentro, (y) => tv.xVidro(y) + 4, (y) => tv.xVidro(y) - 9, sinal, m);
    passos.push(['subdivisao', { origemId: idQV, niveis: 0, vertices, faces }]);
    passos.push(['parte', { nome: partePorta, material: 'borrachaVidro', sel: { origem: { op: 'subdivisao', id: idQV } } }]);
  }

  return passos;
}
