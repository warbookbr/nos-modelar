/* acervo-receitas.js — lista as receitas do acervo para a bancada abrir.
 *
 * Isto NÃO é o catálogo homologado. `catalogo-pecas.js` guarda o que foi
 * validado e publicado, e continua sendo decisão escrita à mão. O acervo é o
 * que está em trabalho: toda receita que existe em
 * `procedural/pecas/`, que é justamente o que alguém quer abrir
 * enquanto modela. Peça nova aparece aqui sozinha, sem ninguém registrar.
 *
 * A varredura é do Vite e acontece na construção, então cada receita vira um
 * importador preguiçoso: nenhuma delas entra no pacote inicial da página, e só
 * é baixada quando alguém escolhe abri-la.
 */

import { CATEGORIAS_DE_OBJETO, ehCategoriaDeObjeto } from '../autoria/categorias-de-objeto.js';

const MODULOS = import.meta.glob('../../procedural/pecas/**/*.js');

/* AS RECEITAS DE ENSAIO TAMBÉM ENTRAM, e é por elas que as guardas de navegador
   abrem a bancada. O resolvedor da CLI já busca em `tools/fixtures/acervo/` pelo
   mesmo motivo escrito lá: essas receitas existem para dar assunto estável aos
   testes, e ficam fora do acervo justamente para que trabalho de peça não mexa
   no que a suíte mede. A varredura da bancada não as via, então guarda de
   navegador só tinha conteúdo do acervo para abrir, e passou a depender dele.
   Elas vêm marcadas, para quem listar poder separar ensaio de acervo. */
const ENSAIOS = import.meta.glob('../../tools/fixtures/acervo/**/*.js');

/* O OBJETO DE VÁRIAS PARTES TAMBÉM TEM A MONTAGEM EM DADOS: `<objeto>/montagem.json`
   (formato `mecanifica.montagem`), que a ferramenta de auditoria já lê. A bancada
   a lista como uma entrada só, e quem a abre lê o JSON pelo leitor da autoria
   (`sessao/montagem-em-dados.js`), sem um segundo leitor. */
const MONTAGENS_EM_DADOS = import.meta.glob('../../procedural/pecas/*/montagem.json', { import: 'default' });

/* A CATEGORIA É DECLARADA PELO OBJETO. `PLANO.categoria` na receita da peça e `categoria` na montagem em dados, de uma lista
   fechada (`src/autoria/categorias-de-objeto.js`). Quando o objeto não declara, vale a família de critérios que ele já tinha
   (`PLANO.familia`, ou `familiaProcedural`) pela tabela abaixo, e o que nada declara cai em `outros`, cuja contagem na janela
   mostra quanto falta declarar. Categoria declarada fora da lista é recusada pelo normalizador do PLANO e pelo leitor da montagem. */
export const CATEGORIAS = CATEGORIAS_DE_OBJETO;
export const CATEGORIA_DA_FAMILIA = Object.freeze({
  veiculo: 'veiculos',
  'carro-lowpoly': 'veiculos',
  'movel-de-caixa': 'moveis',
  assento: 'moveis',
});

export function categoriaDoPlano(plano) {
  if (ehCategoriaDeObjeto(plano?.categoria)) return plano.categoria;
  return CATEGORIA_DA_FAMILIA[plano?.familia] ?? CATEGORIA_DA_FAMILIA[plano?.familiaProcedural] ?? 'outros';
}

/* A CATEGORIA VEM DE `PLANO`, QUE MORA DENTRO DA RECEITA, e a receita só se baixa quando alguém a abre: ler `PLANO` na
   construção da lista traria as sessenta receitas para o pacote inicial. Por isso `listarParaBancada` devolve cada entrada com
   `categoria: null` e um `classificar()`, que carrega a receita (o módulo fica em cache, e abrir a peça depois não baixa de novo),
   lê o `PLANO` e grava a categoria na entrada. A janela de abrir chama isso em segundo plano, depois que a peça inicial está na cena. */
export function classificarEntradas(entradas) {
  return Promise.all(entradas.map((entrada) => entrada.classificar()));
}

function comClassificacao(entrada) {
  const nova = { ...entrada, categoria: null, situacao: entrada.ensaio ? 'ensaio' : 'trabalho' };
  let pronta = null;
  nova.classificar = () => {
    pronta ??= entrada.carregar()
      .then((receita) => (entrada.emDados ? (ehCategoriaDeObjeto(receita?.categoria) ? receita.categoria : 'outros') : categoriaDoPlano(receita?.PLANO)))
      .catch(() => 'outros')
      .then((categoria) => {
        nova.categoria = categoria;
        return categoria;
      });
    return pronta;
  };
  return nova;
}

/* Três formas convivem no acervo: peça de arquivo único, `quadro.js`, peça em
   pasta, `peca-de-prova/receita.js`, e montagem em pasta,
   `prensa/montagem.js`. Nos três casos o nome que a pessoa reconhece é o mesmo
   que o resolvedor de receita aceita, e nos dois últimos ele é o nome da PASTA
   — a identidade da peça deixa de ser o nome do arquivo. */
const ENTRADAS_DE_PASTA = new Set(['receita', 'montagem', 'index']);

function identificar(caminho) {
  const partes = caminho.split('/');
  const arquivo = partes[partes.length - 1].replace(/\.js$/, '');
  if (ENTRADAS_DE_PASTA.has(arquivo) && partes.length >= 2) {
    /* Parte de objeto de várias partes, `<objeto>/partes/<parte>/receita.js`:
       o nome é o mesmo que o resolvedor aceita, `<objeto>/<parte>`. Só o nome
       da pasta repetiria `base` em cada objeto que tivesse uma. */
    if (partes.length >= 4 && partes[partes.length - 3] === 'partes') {
      return { id: `${partes[partes.length - 4]}/${partes[partes.length - 2]}`, montagem: arquivo === 'montagem' };
    }
    return { id: partes[partes.length - 2], montagem: arquivo === 'montagem' };
  }
  return { id: arquivo, montagem: false };
}

/* PASTA DE PEÇA NÃO SE VARRE POR DENTRO. As prensas guardam `estrutura.js`,
   `cinematico.js` e `ferramentas.js` ao lado do `montagem.js` que as reúne, e
   cada um desses módulos era listado como peça própria. Como o nome exibido é
   só o do arquivo, três pastas diferentes produziam três entradas chamadas
   `cinematico`, nenhuma delas abrindo coisa que faça sentido sozinha. Quando a
   pasta tem entrada declarada, só a entrada é peça, e o resto é peça de dentro
   dela. */
function pastaDe(caminho) {
  const partes = caminho.split('/');
  return partes.slice(0, -1).join('/');
}

function pastasComEntrada(caminhos) {
  const pastas = new Set();
  for (const caminho of caminhos) {
    const arquivo = caminho.split('/').pop().replace(/\.js$/, '');
    if (ENTRADAS_DE_PASTA.has(arquivo)) pastas.add(pastaDe(caminho));
  }
  return pastas;
}

/* DUAS LISTAS, E NÃO UMA. `listarAcervo` continua sendo o ACERVO, porque é o
   que as ferramentas que medem o acervo esperam dela — juntar ensaio aqui fez a
   varredura de parâmetros saltar de 96 declarados para 102, contando requisito
   de fixture como parâmetro de peça. Quem precisa dos dois é só a bancada, que
   tem de poder abrir a peça de prova, e por isso quem junta é
   `listarParaBancada`. */
export function listarParaBancada(modulos = MODULOS, ensaios = ENSAIOS, montagens = MONTAGENS_EM_DADOS) {
  const emDados = listarMontagensEmDados(montagens);
  const objetos = new Set(emDados.map((entrada) => entrada.id));
  /* A parte de um objeto que tem montagem em dados continua abrindo pelo nome
     (`?peca=aviao/asas`, de que as ferramentas dependem), mas a janela Abrir não
     a lista: a entrada é o objeto, e a árvore dele já serve para ver uma parte
     sozinha. `parteDe` é o que a janela lê para deixá-la de fora. */
  const receitas = listarAcervo(modulos).map((entrada) => {
    const objeto = entrada.id.split('/')[0];
    return entrada.id.includes('/') && objetos.has(objeto) ? { ...entrada, parteDe: objeto } : entrada;
  });
  return ordenar([...receitas, ...listarAcervo(ensaios, { ensaio: true }), ...emDados]).map(comClassificacao);
}

/* Uma entrada por `<objeto>/montagem.json`, com o nome da pasta. `carregar` devolve o dado cru, e `emDados` diz à sessão
   que não é receita. */
export function listarMontagensEmDados(montagens = MONTAGENS_EM_DADOS) {
  return Object.entries(montagens ?? {}).map(([caminho, importar]) => {
    const partes = caminho.split('/');
    return {
      id: partes[partes.length - 2],
      montagem: true,
      emDados: true,
      ensaio: false,
      caminho,
      carregar: () => Promise.resolve(importar()),
    };
  });
}

function ordenar(entradas) {
  return entradas.sort((a, b) => a.id.localeCompare(b.id, 'pt-BR'));
}

export function listarAcervo(modulos = MODULOS, { ensaio = false } = {}) {
  const entradas = [];
  const caminhos = Object.keys(modulos ?? {}).filter((c) => !/\.(test|spec)\.js$/.test(c));
  const comEntrada = pastasComEntrada(caminhos);
  for (const [caminho, importar] of Object.entries(modulos ?? {})) {
    if (/\.(test|spec)\.js$/.test(caminho)) continue;
    const { id, montagem } = identificar(caminho);
    const arquivo = caminho.split('/').pop().replace(/\.js$/, '');
    if (!ENTRADAS_DE_PASTA.has(arquivo) && comEntrada.has(pastaDe(caminho))) continue;
    /* Nem o que mora em subpasta de uma pasta de peça: a rodada guarda em
       `rodadas/receita-NN.js` a cópia da receita que o crítico julgou, e ela
       aparecia na lista como peça chamada `receita-01`. */
    if ([...comEntrada].some((pasta) => caminho.startsWith(`${pasta}/`) && pastaDe(caminho) !== pasta)) continue;
    entradas.push({
      id,
      montagem,
      ensaio,
      caminho,
      carregar: () => importar().then((modulo) => modulo.default ?? modulo),
    });
  }
  return ordenar(entradas);
}
