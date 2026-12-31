/* lugares-da-imagem.js — onde cada ilha do molde fica na imagem de 512 por 512: `[x, y, quartos de volta, pixels por milímetro]`, com x e y em pixels do ponto zero da
   ilha. As celas da ferida, do osso e do dente já são em pixels. Os números saíram de uma busca que encaixa as ilhas da maior para a menor com 4 pixels de folga;
   quem mexer aqui, no molde ou no corpo de base confere por `medidas-da-imagem.js`, e as pinturas feitas antes deixam de servir. */
export const LUGARES = Object.freeze({
  'anelar.D': [260, 459, 0, 0.38], 'anelar.E': [496, 464, 0, 0.38],
  'boca': [489.69, 56.07, 0, 0.7574], 'braco.D': [376.63, 441.6, 3, 0.2275], 'braco.E': [425.6, 84.63, 0, 0.2275], 'cabelo': [409.35, 296.62, 0, 0.68],
  'dente-1': [325, 84], 'dente-2': [501, 116], 'dente-3': [18, 122], 'dente-4': [2, 124], 'dente-5': [385, 134], 'dente-6': [501, 138],
  'dente-7': [2, 142], 'dente-8': [490, 154], 'dente-9': [501, 170], 'dente-10': [391, 186], 'dente-11': [311, 215], 'dente-12': [324, 218],
  'dente-13': [172, 221], 'dente-14': [184, 221], 'dente-15': [326, 236], 'dente-16': [500, 244], 'dente-17': [487, 246], 'dente-18': [322, 254],
  'dente-19': [65, 255], 'dente-20': [138, 255], 'dente-21': [2, 257], 'dente-22': [498, 262], 'dente-23': [317, 272], 'dente-24': [2, 275],
  'dente-25': [491, 280], 'dente-26': [312, 290], 'dente-27': [2, 293], 'dente-28': [501, 297], 'ferida-1': [480, 135], 'ferida-2': [469, 173],
  'ferida-3': [379, 118], 'ferida-4': [15, 209], 'ferida-5': [494, 228], 'ferida-6': [15, 240], 'ferida-7': [315, 379], 'ferida-8': [496, 387],
  'indicador.D': [446, 469, 0, 0.38], 'indicador.E': [233, 474, 0, 0.38], 'medio.D': [241, 427, 0, 0.38], 'medio.E': [289, 440, 0, 0.38],
  'minimo.D': [204, 403, 2, 0.38], 'minimo.E': [417, 476, 0, 0.38],
  'olho.D': [160.63, 386.61, 0, 1.5428], 'olho.E': [480.28, 203.61, 0, 1.5428], 'orelha.D': [370.91, 49.09, 0, 0.7013],
  'orelha.E': [78.56, 22.09, 0, 0.7013], 'osso-da-ferida-1': [128, 2, 1], 'osso-da-ferida-2': [280, 2, 1], 'osso-da-ferida-3': [365, 2, 1],
  'osso-da-ferida-4': [490, 2, 1], 'osso-da-ferida-5': [495, 2], 'osso-da-ferida-6': [321, 47, 1], 'osso-da-ferida-7': [90, 49, 1],
  'osso-da-ferida-8': [35, 47], 'peito-do-pe.D': [491.28, 100.07, 3, 0.2275], 'peito-do-pe.E': [17.85, 61.6, 2, 0.2275],
  'perna.D': [92.88, 444.72, 3, 0.2275], 'perna.E': [256.72, 304.88, 0, 0.2275], 'polegar.D': [374, 86, 1, 0.28],
  'polegar.E': [21, 104, 3, 0.28],
  'ponta-do-pe.D': [373.29, 14.23, 0, 0.2275], 'ponta-do-pe.E': [67.62, 85.23, 0, 0.2275], 'ponta-do-polegar.D': [60, 4, 0, 0.3071],
  'ponta-do-polegar.E': [68, 4, 0, 0.3071], 'rosto': [198.67, 1620.87, 0, 0.91], 'sola.D': [327.16, 22.01, 3, 0.2275],
  'sola.E': [17.23, 22.01, 1, 0.2275], 'tronco': [107.17, 323.35, 0, 0.2275],
});
