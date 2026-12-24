/* cacamba.js — a caçamba da picape (`perfilDaTraseira: 'picape'`): as vistas, na entrada de `solidoPelasVistas`
   (procedural/nucleo/lacos-pelas-vistas.js), dos dois recortes que a abrem na carroceria, pelo esqueleto (`E.cacamba`, `contornos.js`).

   A carroceria atrás da cabine é o corpo de baixo cheio, até a altura do pé da estufa, com as caixas de roda dentro dele. A caçamba é o
   que se tira de cima: `cacamba`, o vão entre os dois volumes das rodas, da parede da frente à tampa, do piso para cima; e
   `cacambaNosLados`, o vão na largura inteira com o lado que contorna os dois volumes. O volume de cada roda e as paredes são a lataria que
   sobra. Os dois passam `ACIMA_DA_BORDA` mm da borda, para ela sair aberta sem face no plano dela.

   Referencial do ajudante: [x lateral, y altura, z comprimento]; lado em [z, y], frente em [x, y] e planta em [x, z]. Função pura e
   determinística. */
export const ACIMA_DA_BORDA = 30;

const retangulo = (prefixo, [u0, u1], [v0, v1]) => ({
  [`${prefixo}U0`]: [[u0, v0], [u1, v0]], [`${prefixo}V1`]: [[u1, v0], [u1, v1]], [`${prefixo}U1`]: [[u1, v1], [u0, v1]], [`${prefixo}V0`]: [[u0, v1], [u0, v0]],
});

/** Os recortes da caçamba na carroceria, pelo nome; vazio no carro sem caçamba. */
export function vistasDaCacamba(E) {
  if (!E.cacamba) return {};
  const { x, zTras, zFrente, piso, borda, volume } = E.cacamba;
  const alto = borda + ACIMA_DA_BORDA;
  const recorte = (nome, meia, lado) => ({
    lado: { trechos: lado },
    frente: { trechos: retangulo(`${nome}Frente`, [-meia, meia], [piso - 1, alto + 1]) },
    planta: { trechos: retangulo(`${nome}Planta`, [-meia, meia], [zTras - 1, zFrente + 1]) },
  });
  /* o volume que não passa do piso não aparece, e o vão é um só */
  if (volume.y <= piso) return { cacamba: recorte('cacamba', x, retangulo('cacamba', [zTras, zFrente], [piso, alto])) };
  /* na cabine dupla a roda fica embaixo da parede da frente, e o volume vai até ela. O vão do meio para então logo acima dos volumes, dentro
     do que tira a largura inteira: os dois até o alto dividiam aquela parede numa emenda, com uma face fina junto da borda */
  const ateAParede = volume.zFrente >= zFrente;
  const daFrente = ateAParede ? [[zFrente, volume.y]] : [[volume.zFrente, volume.y], [volume.zFrente, piso], [zFrente, piso]];
  const contorno = [[zTras, piso], [volume.zTras, piso], [volume.zTras, volume.y], ...daFrente, [zFrente, alto], [zTras, alto]];
  return {
    cacamba: recorte('cacamba', volume.x, retangulo('cacamba', [zTras, zFrente], [piso, ateAParede ? volume.y + ACIMA_DA_BORDA : alto])),
    cacambaNosLados: recorte('cacambaNosLados', x, { cacambaNosLados: [...contorno, contorno[0]] }),
  };
}
