/* carro-quadrado/lataria/receita/acabamentos.js — acabamentos das portas (a moldura do quebra-vento). Os arcos de roda são estampados na própria malha em chapa.js. */
import { m } from './chapa.js';
import { quebraVento, prismaDeLacos } from './coluna.js';

export function passosAcabamentos(T, porta, proxId, pele) {
  const passos = [];

  /* a moldura do quebra-vento: um anel de borracha em volta do vidro triangular da frente da janela, por dentro da borracha do vidro (`dentroDoVaoMm`), com `molduraMm` de largura ao longo da frente e de baixo (a das borrachas vizinhas) e o poste de `largura` atrás, com o centro `atrasDoCantoMm` atrás do canto de baixo da frente; na foto de lado o vidro triangular ocupa o triângulo inteiro entre a coluna, a borda de baixo da janela e o poste, que fica uns 420 mm atrás do canto (uns 40% da borda de baixo). As bordas da moldura seguem as do vidro (`laco` de `quebraVento`): a de baixo, o canto de baixo da frente no arco do vão (era um canto vivo, que saía 33 mm para fora do arco de r 18 do vidro e ficava sobre a pele da porta), a reta da frente e o arco de cima até o poste, com `amostras` pontos na volta por cima e uns 15 mm entre pontos na borda de baixo e no poste. A moldura é da porta (a mesma borracha do vidro), de `espessura.foraMm` por fora a `espessura.dentroMm` por dentro da face de fora do vidro, que é a pele da porta em cada ponto */
  const qv = T.quebraVento;
  const tv = quebraVento(T, porta, pele);
  const w = qv.molduraMm;
  const n = { baixo: Math.ceil((tv.zCanto - tv.zPoste0) / 15), canto: 8, volta: qv.amostras, tras: Math.ceil((tv.yCima(tv.zPoste0) - tv.yBase) / 15) };
  const fora = tv.laco(0, tv.zPoste0, n);
  const dentro = tv.laco(w, tv.zPoste1, n);
  const e = qv.espessura;
  for (const [sinal, partePorta] of [[1, 'portaDireita'], [-1, 'portaEsquerda']]) {
    const idQV = proxId();
    const { vertices, faces } = prismaDeLacos(fora, dentro, (y, z) => tv.xVidro(y, z) + e.foraMm, (y, z) => tv.xVidro(y, z) - e.dentroMm, sinal, m);
    passos.push(['subdivisao', { origemId: idQV, niveis: 0, vertices, faces }]);
    passos.push(['parte', { nome: partePorta, material: 'borrachaVidro', sel: { origem: { op: 'subdivisao', id: idQV } } }]);
  }

  return passos;
}
