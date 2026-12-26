/* rostos.js — os rostos prontos, como dados de `cabeca.js`: cada um só com as medidas em que difere de `PADRAO`, em milímetro e grau, e com as cores dele.
   O zumbi B e a pessoa 1 são os dos perfis `zumbi` e `neutro`. O zumbi A e a pessoa 2 não têm perfil, e a forma deles não foi aprovada. */
export const ROSTOS = {
  'zumbi-a': {
    titulo: 'Zumbi A',
    rosto: {
      avanco: 13,
      cranio: { largura: 146, frente: 93, topo: 102 }, testa: { altura: 80, recua: 20 }, supercilio: { salta: 7, altura: 19, carrega: 4, sobrancelha: 0 },
      orbita: { fundo: 11, largura: 52, altura: 44, cai: 2 }, olho: { fundo: 5, cima: 7, baixo: 6, iris: 5 }, nariz: { largura: 30, ponte: 11, salta: 20, corcova: 3, altura: 43 },
      maca: { salta: 9, largura: 132, altura: 27 }, bochecha: { funda: 24 }, boca: { abre: 9, largura: 54, altura: 66, canto: -4 }, labio: { cima: 5, baixo: 6, salta: 1 },
      mandibula: { largura: 122, angulo: 76, gira: 9, cai: 4, avanca: 6, desvia: 4, torce: 3 }, queixo: { largura: 30, salta: 6, baixo: 116 }, orelha: { altura: 60, abre: 18 }, pescoco: { largura: 90 },
      cabelo: { frente: 7, topo: 7, lado: 7, nuca: 7, avanca: 2, recorte: { h0: 2, p1: -9, h1: 12, p2: 6, h2: 14, h3: 8, h4: -4, h6: 3, h7: -7, h8: 4 }, tufos: 5 }, dentes: { cima: 6, baixo: 5, comprimento: 7, falhas: ['cima-5'] },
      lados: { E: { olho: { cima: 5 }, supercilio: { carrega: 7 } }, D: { cabelo: { recorte: { h0: 2, p1: 8, h1: -6, p2: 6, h2: 10, p3: -6, h3: 6, h4: -4, h6: 4, h7: 5, h8: 4 } }, olho: { cima: 8.5 } } },
    },
  },
  'zumbi-b': {
    titulo: 'Zumbi B', cores: { pele: '#8F9795', orbita: '#535A5E', palpebra: '#6D7577', orelha: '#6D7577', iris: '#C9A227' },
    rosto: {
      avanco: 13,
      cranio: { largura: 152, frente: 94, topo: 106 }, testa: { altura: 70, recua: 12 }, supercilio: { salta: 5, altura: 21, carrega: -2, sobrancelha: 0 },
      orbita: { fundo: 9, largura: 50, altura: 42, cai: 4 }, olho: { fundo: 3, cima: 9, baixo: 7.5, iris: 4.5, largura: 33 }, nariz: { largura: 36, ponte: 14, salta: 17, corcova: -2, altura: 40, arrebita: 3 },
      maca: { salta: 5, largura: 130, altura: 26 }, bochecha: { funda: 14 }, boca: { abre: 15, largura: 60, altura: 63, canto: -3 }, labio: { cima: 6, baixo: 8, salta: 2 },
      mandibula: { largura: 122, angulo: 72, gira: 15, cai: 6, avanca: 20, desvia: 15, torce: 11 }, queixo: { largura: 40, salta: 2, baixo: 110 }, orelha: { altura: 60, abre: 22 }, pescoco: { largura: 90 },
      cabelo: { frente: 11, topo: 13, lado: 9, nuca: 6, avanca: 2, recorte: { h0: 4, p1: -2, h1: 4, p2: -2, h2: 4, p3: -8, h3: 4, h4: -4, h6: -8, p7: 10, h7: -14, p8: 6, h8: -10 }, tufos: 7 }, dentes: { cima: 7, baixo: 6, comprimento: 9, falhas: ['cima-2', 'baixo-4'] },
      mechas: [
        { volta: 0, de: 'p1', ate: 'h2', lado: 'E', desce: 18, sai: 16, vira: -6 }, { volta: 0, de: 'h3', ate: 'h5', lado: 'E', desce: 14, sai: 6, suja: 1 }, { volta: 0, de: 'h6', ate: 'h7', lado: 'E', desce: 34, sai: 9 }, { volta: 0, de: 'p8', ate: 'h8', lado: 'D', desce: 30, sai: 8, suja: 1 },
        { volta: 0, de: 'h6', ate: 'p7', lado: 'D', desce: 26, sai: 10 }, { volta: 1, de: 'p6', ate: 'p7', lado: 'E', desce: 16, sai: 14, suja: 1 }, { volta: 1, de: 'h7', ate: 'h8', lado: 'D', desce: 18, sai: 15 }, { volta: 2, de: 'p1', ate: 'h2', lado: 'D', desce: 8, sai: 17, vira: 8 }, { volta: 2, de: 'h3', ate: 'h5', lado: 'E', desce: 12, sai: 16 },
        { volta: 0, de: 'p7', ate: 'p8', lado: 'D', desce: 20, sai: 14 }, { volta: 2, de: 'p6', ate: 'p7', lado: 'D', desce: 20, sai: 14, suja: 1 },
      ],
      feridas: [{ lugar: 'couro', lado: 'D', comprido: 30, largo: 17, eixo: 30, borda: 0, fundo: 5, talude: 4, beira: 'cabelo', parede: 'orelha', miolo: 'pele' }, { lugar: 'testa', lado: 'D', comprido: 25, largo: 14, eixo: 58, borda: 3, fundo: 2.5, talude: 5, miolo: 'osso' }],
      lados: { E: { olho: { cima: 1.8, baixo: 4 }, supercilio: { altura: 15, carrega: 4 }, orbita: { cai: 8 } }, D: { cabelo: { recorte: { h0: 4, p1: 9, h1: 8, p2: 13, h2: 6, p3: 4, h3: 2, h4: -5, h6: -4, h7: -16, h8: -8 } } } },
    },
  },
  'pessoa-1': {
    titulo: 'Pessoa 1',
    rosto: {
      cranio: { largura: 146, frente: 94, topo: 104 }, supercilio: { altura: 22, salta: 1, carrega: -2 }, olho: { cima: 6.6, baixo: 4.6, iris: 6.2 }, nariz: { largura: 30, ponte: 11, salta: 23, arrebita: -5 }, maca: { salta: 2, largura: 120 }, bochecha: { funda: 6 },
      boca: { largura: 48 }, mandibula: { largura: 110, angulo: 76 }, queixo: { largura: 33, baixo: 118, salta: -1 }, orelha: { abre: 13, altura: 58 }, pescoco: { largura: 100 }, vinco: 60,
      cabelo: { frente: 15, topo: 13, lado: 8, nuca: 6, avanca: 3, recorte: { h0: 5, h1: -5, p2: -10, h2: -13, p3: -9, h3: -5, h4: -8, h6: 4, p7: -4, h7: -8, p8: 2, h8: -6 }, tufos: 4 },
      mechas: [
        { volta: 0, de: 'p1', ate: 'h2', lado: 'D', desce: 16, sai: 8, vira: 8 }, { volta: 0, de: 'h2', ate: 'h3', lado: 'D', desce: 12, sai: 6 }, { volta: 0, de: 'h6', ate: 'h7', lado: 'E', desce: 12, sai: 5 }, { volta: 0, de: 'p7', ate: 'p8', lado: 'D', desce: 14, sai: 11, suja: 1 },
        { volta: 1, de: 'p6', ate: 'p7', lado: 'D', desce: 14, sai: 9 }, { volta: 1, de: 'h7', ate: 'h8', lado: 'E', desce: 16, sai: 10 }, { volta: 0, de: 'p8', ate: 'h8', lado: 'E', desce: 14, sai: 6, suja: 1 }, { volta: 2, de: 'h3', ate: 'h5', lado: 'E', desce: 12, sai: 10 },
      ],
      lados: { E: { cabelo: { recorte: { h0: 5, p1: 9, h1: 6, p2: 1, h2: 3, p3: -5, h3: -2, h4: -6, h7: -8, h8: -4 } } } },
    },
  },
  'pessoa-2': {
    titulo: 'Pessoa 2', cores: { pele: '#8A5A3E', orbita: '#6B432E', palpebra: '#7A4D35', orelha: '#6B432E', labio: '#7A4038', cabelo: '#231C1A', iris: '#2E1D14' },
    rosto: {
      cranio: { largura: 156, frente: 95, topo: 100 }, testa: { altura: 68, recua: 10 }, supercilio: { altura: 22, salta: 3, carrega: -3 }, olho: { cima: 6, baixo: 4.6, iris: 6.2 }, nariz: { largura: 42, ponte: 17, salta: 21, altura: 42 }, maca: { salta: 3, largura: 134 }, bochecha: { funda: -1 },
      boca: { largura: 57, altura: 64 }, labio: { cima: 8, baixo: 10, salta: 3 }, mandibula: { largura: 138, angulo: 80 }, queixo: { largura: 46, baixo: 120, salta: -2 }, orelha: { abre: 14, altura: 58 }, pescoco: { largura: 122 }, vinco: 60,
      cabelo: { frente: 6, topo: 6, lado: 6, nuca: 6, avanca: 1, recorte: { h1: 1, p2: -2, h2: 2, p3: 4, h3: 6, h4: -4 } },
    },
  },
};
