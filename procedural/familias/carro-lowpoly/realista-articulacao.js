/* realista-articulacao.js — as portas do carro realista como articulações do projeto (`procedural/extensoes/articulacao/`, tipo `revolucao`): a
   montagem resolvida, na pose do mundo e em metro, com uma peça por corpo, e a declaração do curso de cada porta. A peça fixa é o garfo da dobradiça
   de baixo, com o pino, e a que se move, o olhal dela; as duas publicam o cilindro do eixo, e o resto da porta acompanha o olhal.

   Serve a `conferirArticulacao` e a `conferirAberturasSimultaneas` (`src/autoria/conferir-articulacao.js`), a régua de contato da montagem. A conferência
   de passo fino e de todas as combinações é a de `conferencia-das-portas.js`, na Manifold. Função pura e determinística. */
import { CURSO_DA_PORTA, eixoDaPorta, portasDoCarro } from './realista-portas.js';

const MM = 1000;
/* cada peça perde triângulos por si, e duas que se encostam podem entrar até isto uma na outra, em mm */
const FOLGA = 0.4;
const PORTA_DO_EIXO = 'eixo-da-porta';
const maiuscula = (t) => t[0].toUpperCase() + t.slice(1);
const nomeDaDobradica = (qual, porta) => `dobradica${qual}${maiuscula(porta.slice(0, -3))}DeBaixo${porta.slice(-3)}`;

const neutroDe = ({ vertices, triangulos }, interfaceDoEixo) => ({
  V: new Map(vertices.map((p, k) => [k, p.map((v) => v / MM)])),
  F: new Map(triangulos.map((vs, id) => [id, { id, vs }])),
  portas: new Map(interfaceDoEixo ? [[PORTA_DO_EIXO, { interface: interfaceDoEixo }]] : []),
});

/** `{ montagem, articulacoes }` do carro de portas em peças que `carroRealistaDe` devolve. `passos` reparte o curso, e `ate` o encurta, para o passo
    fino perto do fechado; `eixos` troca as dobradiças. */
export function articulacoesDasPortas(carro, { passos = 17, ate = CURSO_DA_PORTA, eixos = carro.eixos } = {}) {
  const corpos = carro.fechados ?? carro.corpos;
  const portas = portasDoCarro(eixos);
  const eixoDe = Object.fromEntries(portas.flatMap((porta) => {
    const { centro, eixo } = eixoDaPorta(eixos, porta);
    return ['Fixa', 'Movel'].map((qual) => [nomeDaDobradica(qual, porta), { forma: 'cilindro', papel: qual === 'Fixa' ? 'externa' : 'interna', eixo, centro: centro.map((v) => v / MM), raio: 0.0035, inicio: -0.011, fim: 0.011 }]);
  }));
  /* os nomes dos corpos se repetem entre partes: há o vidro e o farol de cada lado */
  const id = (c) => `${c.parte}-${c.nome}`;
  return {
    montagem: { instancias: corpos.map((c) => ({ id: id(c), caminho: [id(c)], alvo: { tipo: 'peca', ref: id(c) }, definicao: { neutro: neutroDe(c, eixoDe[c.nome]) } })), auditoriaIntersecoes: { toleranciaNumerica: 1e-6 } },
    articulacoes: portas.map((porta) => {
      const movel = nomeDaDobradica('Movel', porta);
      return {
        id: `abrir-${porta}`, tipo: 'revolucao', unidade: 'graus', curso: { minimo: 0, maximo: ate }, passos, folga: { valor: FOLGA, unidade: 'mm' },
        fixo: { caminho: [`dobradicas-${nomeDaDobradica('Fixa', porta)}`], porta: PORTA_DO_EIXO },
        movel: { caminho: [`dobradicas-${movel}`], porta: PORTA_DO_EIXO },
        acompanham: corpos.filter((c) => c.porta === porta && c.nome !== movel).map((c) => [id(c)]),
      };
    }),
  };
}
