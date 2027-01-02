/* pegar.js — agachar, abrir os braços por fora da caixa, fechar as duas palmas nela e levantar com ela. Depois de pegar, o ombro compensa o tronco e o cotovelo a cada instante, e a
   caixa sobe sem tombar. A caixa começa num suporte e passa a ser levada pela mão esquerda. */
import { AGACHADO } from './agachar.js';
import { abrirAte, altoDoJoelho, bracoAte, centroDaPalma } from './ik.js';
import { bracos, contatosDe, escalaDaPerna, linha, movimentoDeLinhas, pesPlantados, postoParado } from './linha-do-tempo.js';

/* o punho no agachado, em parte da altura (400 e 330 mm no primeiro robô); a caixa (suposição): fundo, altura, quanto cada palma fica para dentro do eixo do ombro e quanto o meio dela passa do punho, para o fundo não bater no motor do joelho */
const PUNHO = { alto: 400 / 1300, frente: 330 / 1300 };
export const CAIXA = { fundo: 200, alta: 120, sobra: 7, massa: 1.2, acima: 10 };
/* o cotovelo ao tirar a caixa do suporte (o braço se estica e a leva à frente dos joelhos) e ao carregá-la */
const TIRA = -20, CARREGA = -30;
const PEGOU = 1.55;
/* a parte da extensão do braço que o pegar usa no máximo: com o ombro mais alto, o suporte sobe até o braço alcançar */
export const ALCANCE_DO_PEGAR = 0.92;

/* A sobra inclina o braço, e o cotovelo que se estica com a caixa na mão muda essa inclinação: no braço curto ou grosso para a altura o antebraço encostaria na quina de cima. Nele a sobra, de 7 mm, cai em até 3,2.
   O braço de 36% da altura com motor de 6% dela, que é o do robô de 1,30 m, leva a sobra inteira. */
const sobraDaPalma = (f) => CAIXA.sobra - 2 * Math.min(1.6, Math.max(0, (0.36 - f.ombroAoPunho / f.altura) / 0.018) + Math.max(0, (f.motorMedio.diametro / f.altura - 0.06) / 0.012));
export const larguraDaCaixa = (f) => 2 * (f.meiaLarguraEntreOmbros - f.palmaAoEixo + (sobraDaPalma(f) * f.altura) / 1300);

export function pegar(ficha) {
  /* a caixa cresce com o robô; a largura sai dos ombros */
  const k = ficha.altura / 1300, alta = CAIXA.alta * k, fundo = CAIXA.fundo * k;
  const b = postoParado(ficha), e = escalaDaPerna(ficha), y = -AGACHADO.abaixo * e, z = -AGACHADO.atras * e, f = AGACHADO.frente;
  /* o fundo da caixa passa por cima do disco do joelho: onde o punho do plano não dá isso, ele sobe */
  const piso = altoDoJoelho(ficha, [0, y * 1000, z * 1000]) + alta / 2 - CAIXA.acima * k;
  const punho = { y: Math.max(PUNHO.alto * ficha.altura, piso), z: PUNHO.frente * ficha.altura }, meia = larguraDaCaixa(ficha) / 2;
  const ate = () => bracoAte(ficha, { bacia: [0, y * 1000, z * 1000], frente: f }, punho, meia);
  let no = ate();
  while (no.extensao > ALCANCE_DO_PEGAR) { punho.y += 1; no = ate(); }
  /* a soma do tronco, do ombro e do cotovelo no instante de pegar: a mão e a caixa ficam com essa inclinação */
  const soma = f + no.inclinar + no.dobrar;
  const movimento = movimentoDeLinhas('pegar', {
    duracao: 3.6,
    linhas: {
      corpo: linha([[0, [b.y, 0, 0]], [0.16, [b.y + 0.0035 * e, 0, 0]], [0.2, [b.y + 0.0035 * e, 0, 0]], [1.15, [y, z, f]], [2.1, [y, z, f]], [2.2, [y - 0.005 * e, z, f]], [3.25, [b.y, 0, 0]]]),
      abrir: linha([[0, b.abrir], [0.1, b.abrir], [0.45, 13], [1.3, 13], [PEGOU, no.abrir]]),
      inclinar: linha([[0, b.inclinar], [0.16, b.inclinar + 4], [0.3, b.inclinar + 4], [1.22, no.inclinar]]),
      dobrar: linha([[0, b.dobrar], [0.2, b.dobrar], [1.1, no.dobrar], [1.85, no.dobrar], [2.25, TIRA], [2.65, TIRA], [3.2, CARREGA]]),
    },
    fixos: [PEGOU],
    pose: ({ corpo: [cy, cz, giro], abrir, inclinar, dobrar }, t) => {
      /* com a caixa na mão, o cotovelo manda: o ombro desfaz o tronco e o cotovelo, e abre o que mantém as palmas na distância */
      const braco = t < PEGOU ? [inclinar, abrir, dobrar] : [soma - giro - dobrar, abrirAte(ficha, dobrar, meia), dobrar];
      return { contatos: contatosDe(['E', 'D']), corpo: { posicao: [0, cy, cz], giro: { flexao: giro } }, cadeias: pesPlantados(b), giros: bracos(braco, braco) };
    },
    eventos: [{ nome: 'pegou', tempo: PEGOU }],
  });
  const centro = [0, punho.y + CAIXA.acima * k, punho.z];
  const tamanho = [larguraDaCaixa(ficha), alta, fundo], base = centro[1] - alta / 2;
  return {
    movimento,
    objetos: [
      { nome: 'caixa', tamanho, massa: CAIXA.massa, cor: 'motor', centro, preso: { mao: 'E', em: PEGOU } },
      { nome: 'suporte', tamanho: [tamanho[0] * 0.6, base, fundo * 0.6], massa: 0, cor: 'sola', centro: [0, base / 2, punho.z], doMundo: true },
    ],
    palmas: { de: PEGOU, ate: 3.6, objeto: 'caixa', centroDaPalma: centroDaPalma(ficha) },
  };
}
