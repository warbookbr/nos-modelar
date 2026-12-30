/* montagem.js — o que a receita de um carro declara e a família já sabe: as partes que saem do pedido, os pares que se tocam por desenho, a
   ilha das rodas e a forma de cada parte, para a receita não os escrever à mão nem deixar um de fora. Vale para os 19 perfis, os estilos e
   o carro detalhado; os do realista estão em `realista-montagem.js`. Quem confere se é verdade é a medida da peça (`descrever` e a guarda do acervo), que olha a malha, e o teste
   `montagem.test.mjs`. */
import { PARTES_DO_DETALHADO, ehDetalhado } from './detalhado.js';
import { DETALHES_A_PARTE, carroceriaDoEsqueleto } from './composicoes.js';
import { montagemDoRealista } from './realista-montagem.js';
import { ehRealista } from './realista-pedido.js';
import { esqueletoDaFamilia } from './contornos.js';

/* `entra`, em mm, é quanto uma parte se engasta na outra de propósito (`ENGASTE`, em interior.js); a medida reprova o que passar disso */
const par = (a, b, motivo, entra) => ({ par: [a, b], motivo, ...(entra ? { penetracaoMaxima: entra / 1000 } : {}) });
const CONTATOS = [
  par('paraChoques', 'carroceria', 'cada para-choque enche o recorte dele na lataria, com a face de fora na da lataria, encostado no fundo e nas paredes do recorte, sem volume comum com ela'),
  par('farois', 'carroceria', 'cada farol, de 10 mm, enche o recorte dele na face da frente e na lateral, com a face de fora na da lataria, sem volume comum com ela'),
  par('grade', 'carroceria', 'a grade, de 10 mm, enche o recorte dela na face da frente, com a face de fora na da lataria, sem volume comum com ela'),
  par('lanternas', 'carroceria', 'cada lanterna, de 10 mm, enche o recorte dela na face de trás e na lateral, com a face de fora na da lataria, sem volume comum com ela'),
  par('vidros', 'carroceria', 'cada vidro, de 10 mm, enche o recorte dele na estufa, com a face de fora no plano da face da estufa (o vidro lateral da seção, o para-brisa ou o vidro traseiro), encostado no fundo e nas paredes do recorte, sem volume comum com ela'),
  par('frestas', 'carroceria', 'a tira de cada fresta enche o sulco dela na lataria, rente, sem volume comum com ela'),
  /* a cabine aberta do conversível */
  par('bancos', 'carroceria', 'os bancos assentam no piso do vão do conversível'),
  par('painel', 'carroceria', 'o painel encosta na parede da frente do vão do conversível'),
  par('forro', 'carroceria', 'o forro de cada porta encosta na parede do lado do vão do conversível'),
  par('barra', 'carroceria', 'os pés da barra de proteção se engastam na lataria atrás dos bancos do conversível, até 12 mm', 12.1),
  par('capota', 'carroceria', 'a capota recolhida assenta na lataria atrás dos bancos do conversível'),
  par('comandos', 'painel', 'o volante e os outros comandos saem do painel, com a ponta engastada nele: 8 mm no eixo da coluna do volante, que é inclinada, dão até 19 na vertical', 19),
  par('mostradores', 'painel', 'os mostradores se engastam 8 mm na face do painel', 8.1),
  /* as peças do carro detalhado */
  par('molduras', 'carroceria', 'a moldura de cada luz e a da entrada de ar enchem a borda do recorte delas na lataria, sem volume comum com ela'),
  par('molduras', 'farois', 'o farol é a lente dentro da moldura dele, encostado nela em volta'),
  par('molduras', 'lanternas', 'a lanterna é a lente dentro da moldura dela, encostada nela em volta'),
  par('fundos', 'carroceria', 'o fundo escuro da grade e o da entrada de ar encostam no fundo do recorte da lataria'),
  par('fundos', 'grade', 'o fundo escuro fecha a grade por trás, encostado nela'),
  par('fundos', 'molduras', 'o fundo escuro da entrada de ar fecha a moldura dela por trás'),
  par('barras', 'grade', 'cada barra atravessa a abertura da grade, com as pontas encostadas nela'),
  par('barras', 'fundos', 'cada barra encosta por trás no fundo escuro da grade'),
  par('macanetas', 'carroceria', 'cada maçaneta encosta pelas pontas na cava dela, na porta'),
  par('pesDosRetrovisores', 'carroceria', 'o pé de cada retrovisor encosta no canto da frente da janela, na lataria'),
  par('pesDosRetrovisores', 'retrovisores', 'a caixa de cada retrovisor assenta no pé dela'),
  par('espelhos', 'retrovisores', 'cada espelho enche o rebaixo da caixa do retrovisor'),
  par('limpadores', 'carroceria', 'o pé do braço de cada limpador apoia na moldura do para-brisa'),
  par('limpadores', 'vidros', 'a palheta e o braço de cada limpador assentam no para-brisa'),
  par('placas', 'carroceria', 'a placa de trás encosta no fundo da cava dela, na tampa'),
  par('placas', 'paraChoques', 'a placa da frente encosta no fundo da cava dela, no para-choque'),
  par('escapamento', 'carroceria', 'a ponta da frente de cada tubo do escapamento sobe até o fundo da lataria e acaba rente nele'),
];
const ILHAS = [{ contem: 'rodas', motivo: 'as quatro rodas da família, apoiadas no chão sob o arco, com a folga do arco até a lataria e até a parede da caixa de roda; o eixo e a suspensão não são modelados' }];
/* a parte que não é um sólido sem furo: o vão que a barra do volante e as aberturas fazem. As frestas em peça ficam fora, porque os furos delas
   mudam com as portas do perfil */
const COM_FURO = {
  aberta: { carroceria: { furos: 1, corpos: 1 }, comandos: { furos: 3, corpos: 6 } },
  detalhado: { grade: { furos: 1, corpos: 1 }, molduras: { furos: 5, corpos: 7 } },
};

/* os encontros que o conjunto mostra pequenos demais, numa vista de perto cada um no pacote do crítico (`dePerto` do PLANO), do lado esquerdo e
   de três quartos pela frente: o ponto que a câmera mira e a distância dela, em mm. A traseira não entra, porque essa vista não a alcança */
function vistasDePerto(E) {
  const { A } = E;
  const X = A.meiaLargura;
  const yPe = E.corpo.at(-1)[1];
  const zCanto = E.janelas.dianteira ? E.janelas.dianteira[1][0] : Math.max(...E.portas.dianteira.map(([z]) => z)) - 40;
  const daLinha = Math.min(...E.portas.dianteira.map(([z]) => z));
  return {
    rodas: [[X, A.R, A.zD], 1100, 'a roda da frente no arco dela, com o aro, os cinco raios e o miolo'],
    molduras: [[0, (E.linhaFrente[0][1] + E.luzes.frente.pecas[0].y[1]) / 2, A.zFrente], 2000, 'a grade, os faróis, a placa e a entrada de ar de baixo, cada um com a moldura e o fundo dele'],
    limpadores: [[E.estufa[0][0] / 2, E.basePB[1] + 30, E.basePB[0]], 1100, 'um limpador: o braço que nasce no pé do para-brisa e a palheta no vidro'],
    retrovisores: [[X + 60, yPe + 60, zCanto - 60], 800, 'o retrovisor no pé dele, sob o canto da frente da janela'],
    macanetas: [[X, E.luzes.traseira.pecas[0].y[1] - 19, daLinha + 85], 700, 'a maçaneta da porta da frente na cava dela, ao lado da linha da porta'],
  };
}
const CRITERIOS_DO_DETALHADO = ['peça pequena solta, torta ou diferente da do outro lado', 'luz, grade ou entrada de ar sem moldura', 'linha do capô ou da tampa fora da borda que acompanha', 'maçaneta sobre a linha da porta', 'escapamento sem ligação com o fundo'];

/** O que a receita declara do carro dos parâmetros completos: `{ partes, contatos, ilhas, formas }`, na forma que a receita usa, e, para o
    PLANO, `partesDoPlano`, as mesmas partes com o texto e as vistas de perto, e `criterios`, os de reprovação do carro detalhado. */
export function montagemDosParametros(p) {
  if (ehRealista(p)) { const { portas, cacamba } = esqueletoDaFamilia(p); return montagemDoRealista(p, ILHAS.map((i) => ({ ...i })), 2 * Object.keys(portas).length, Boolean(cacamba && !portas.traseira)); }
  const E = esqueletoDaFamilia(p);
  const detalhado = ehDetalhado(p);
  const tem = { paraChoques: p.paraChoque === 'peca', frestas: p.fresta === 'linha', farois: p.farois !== 'nenhum', lanternas: p.lanternas !== 'nenhuma' };
  const partes = ['carroceria', 'rodas', 'vidros', ...DETALHES_A_PARTE.filter(({ chave }) => tem[chave]).flatMap((d) => d.partes), ...(E.cabineAberta ? Object.keys(carroceriaDoEsqueleto(E).cabine) : []), ...(detalhado ? PARTES_DO_DETALHADO : [])];
  const furos = { ...(E.cabineAberta ? COM_FURO.aberta : {}), ...(detalhado ? COM_FURO.detalhado : {}) };
  const dePerto = detalhado ? vistasDePerto(E) : {};
  return {
    partes,
    partesDoPlano: partes.map((nome) => ({ nome, forma: `${nome}, como a família faz`, tecnica: 'família carro-lowpoly, operação carroLowpoly', tecnicas: ['familia'], ...(dePerto[nome] ? { dePerto: [dePerto[nome]].map(([ponto, distancia, oQue]) => ({ ponto: ponto.map(Math.round), distancia, oQue })) } : {}) })),
    criterios: detalhado ? [...CRITERIOS_DO_DETALHADO] : [],
    contatos: CONTATOS.filter(({ par: nomes }) => nomes.every((n) => partes.includes(n))).map((c) => ({ ...c, par: [...c.par] })),
    ilhas: ILHAS.map((i) => ({ ...i })),
    formas: Object.fromEntries(partes.filter((n) => n !== 'frestas').map((n) => [n, furos[n] ?? 'solido'])),
  };
}
