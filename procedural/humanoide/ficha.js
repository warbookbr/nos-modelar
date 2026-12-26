/* ficha.js — `modelar.humanoide@2`: a pessoa como dados, em medidas e sem saber que gerador a faz.
 *
 *   { formato, id, titulo, semente, forma, estilo, nivel, camadas, malha?, cores?, imagem? }
 *   forma    o que a pessoa já julgou: 'sem-aprovacao', 'escolhida' ou 'aprovada'; vale para a forma dos sha256 gravados
 *   estilo   muda medidas e cores; nivel muda malha, ossos e imagem. São escolhas separadas
 *   camadas  as sete abaixo, cada uma com a `versao` dela, para uma mudar de formato sem mexer nas outras
 *     porte       altura do esqueleto e as proporções, em milímetro
 *     compleicao  meia largura de cada região do corpo, em milímetro
 *     roupa       peças: `pintada` é a roupa que é volume e zona do próprio corpo; a de fora entra por `{ ref, sha256 }`, e o que ela é não é deste formato
 *     cabeca, cabelo, estado, pintura    o conteúdo é do gerador, que o confere campo a campo; aqui só se exige que seja dado puro
 *   malha, cores, imagem   os sha256 do que foi gerado; os três juntos ou nenhum
 *
 * Aqui só se confere a forma do dado. Se um gerador sabe fazer o que a ficha pede é pergunta dele, e a recusa dele também diz camada, campo, valor e motivo. */
import { ErroDoContrato, ehObjeto } from './contrato.js';

export const FORMATO_DA_FICHA = 'modelar.humanoide@2';
export const CAMADAS_DA_FICHA = Object.freeze(['porte', 'compleicao', 'cabeca', 'cabelo', 'roupa', 'estado', 'pintura']);
export const FORMAS_JULGADAS = Object.freeze(['sem-aprovacao', 'escolhida', 'aprovada']);
export const ESTILOS = Object.freeze(['cartoon', 'realista']);
export const NIVEIS = Object.freeze(['minimo', 'simples', 'medio', 'realista']);
export const MEDIDAS_DO_PORTE = Object.freeze(['alturaDaBacia', 'tronco', 'larguraDosOmbros', 'braco', 'antebraco', 'coxa', 'canela', 'pescoco']);
const SHAS = ['malha', 'cores', 'imagem'];
const TOPO = ['formato', 'id', 'titulo', 'semente', 'forma', 'estilo', 'nivel', 'camadas'];
const SHA = /^sha256:[0-9a-f]{64}$/;
const ROTULO = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const nao = (camada, campo, valor, motivo) => { throw new ErroDoContrato(camada, campo, valor, motivo); };
const campos = (camada, dado, obrigatorios, opcionais = [], prefixo = '') => {
  if (!ehObjeto(dado)) nao(camada, prefixo || 'a camada', dado, 'não é um objeto');
  const todos = [...obrigatorios, ...opcionais];
  for (const k of Object.keys(dado)) if (!todos.includes(k)) nao(camada, `${prefixo}${k}`, dado[k], `o campo não existe; existem: ${todos.join(', ')}`);
  for (const k of obrigatorios) if (!Object.hasOwn(dado, k)) nao(camada, `${prefixo}${k}`, undefined, 'o campo falta');
};
const umDe = (camada, campo, v, lista) => { if (!lista.includes(v)) nao(camada, campo, v, `use um de ${lista.join(', ')}`); };
const faixa = (camada, campo, v, de, ate) => { if (!Number.isFinite(v) || v < de || v > ate) nao(camada, campo, v, `é um número de ${de} a ${ate} mm`); };
const texto = (camada, campo, v) => { if (typeof v !== 'string' || !v) nao(camada, campo, v, 'é um texto'); };
/* dado puro: o que volta igual do JSON */
function puro(camada, campo, v) {
  if (v === null || typeof v === 'string' || typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v) && !Object.is(v, -0))) return;
  if (Array.isArray(v)) { for (let k = 0; k < v.length; k += 1) puro(camada, `${campo}[${k}]`, v[k]); return; }
  if (!ehObjeto(v)) nao(camada, campo, v, 'não é um valor que se grava');
  for (const [k, x] of Object.entries(v)) puro(camada, campo ? `${campo}.${k}` : k, x);
}

const POR_CAMADA = {
  porte(d) {
    campos('porte', d, ['versao', 'altura', 'medidas']); faixa('porte', 'altura', d.altura, 500, 2500);
    campos('porte', d.medidas, MEDIDAS_DO_PORTE, [], 'medidas.'); for (const m of MEDIDAS_DO_PORTE) faixa('porte', `medidas.${m}`, d.medidas[m], 20, 1500);
  },
  compleicao(d) {
    campos('compleicao', d, ['versao', 'regioes']); if (!ehObjeto(d.regioes)) nao('compleicao', 'regioes', d.regioes, 'não é um objeto');
    for (const [r, mm] of Object.entries(d.regioes)) faixa('compleicao', `regioes.${r}`, mm, 2, 600);
  },
  roupa(d) {
    campos('roupa', d, ['versao', 'pecas']); if (!Array.isArray(d.pecas)) nao('roupa', 'pecas', d.pecas, 'não é uma lista');
    const nomes = new Set();
    for (let k = 0; k < d.pecas.length; k += 1) {
      const p = d.pecas[k]; const em = `pecas[${k}]`; if (!ehObjeto(p)) nao('roupa', em, p, 'não é um objeto');
      let nome;
      if (Object.hasOwn(p, 'ref')) {
        campos('roupa', p, ['ref', 'sha256'], [], `${em}.`); nome = p.ref;
        if (typeof p.ref !== 'string' || !ROTULO.test(p.ref)) nao('roupa', `${em}.ref`, p.ref, 'é o nome da peça, em minúsculas, números e hífen');
        if (typeof p.sha256 !== 'string' || !SHA.test(p.sha256)) nao('roupa', `${em}.sha256`, p.sha256, 'é o sha256 da peça');
      } else {
        campos('roupa', p, ['modo', 'peca', 'zona', 'trechos'], [], `${em}.`); nome = p.peca; umDe('roupa', `${em}.modo`, p.modo, ['pintada']);
        texto('roupa', `${em}.peca`, p.peca); texto('roupa', `${em}.zona`, p.zona); if (!Array.isArray(p.trechos) || !p.trechos.length) nao('roupa', `${em}.trechos`, p.trechos, 'é a lista dos trechos que a peça cobre');
        p.trechos.forEach((t, j) => { campos('roupa', t, ['tubo', 'de'], ['ate'], `${em}.trechos[${j}].`); for (const [c, x] of Object.entries(t)) texto('roupa', `${em}.trechos[${j}].${c}`, x); });
      }
      if (nomes.has(nome)) nao('roupa', em, nome, 'duas peças com o mesmo nome'); nomes.add(nome);
    }
  },
};

/** Confere a forma da ficha e a devolve; a primeira falha é recusada com a camada, o campo, o valor e o motivo. */
export function validarFicha(f) {
  campos('ficha', f, TOPO, SHAS);
  umDe('ficha', 'formato', f.formato, [FORMATO_DA_FICHA]);
  if (typeof f.id !== 'string' || !ROTULO.test(f.id) || f.id.length > 64) nao('ficha', 'id', f.id, 'use até 64 minúsculas, números e hífen');
  texto('ficha', 'titulo', f.titulo);
  if (!Number.isInteger(f.semente) || f.semente < 0 || f.semente > 4294967295) nao('ficha', 'semente', f.semente, 'é um inteiro de 0 a 4294967295');
  umDe('ficha', 'forma', f.forma, FORMAS_JULGADAS); umDe('ficha', 'estilo', f.estilo, ESTILOS); umDe('ficha', 'nivel', f.nivel, NIVEIS);
  campos('ficha', f.camadas, CAMADAS_DA_FICHA, [], 'camadas.');
  for (const c of CAMADAS_DA_FICHA) {
    const d = f.camadas[c]; if (!ehObjeto(d)) nao(c, 'a camada', d, 'não é um objeto');
    if (d.versao !== 1) nao(c, 'versao', d.versao, Number.isInteger(d.versao) && d.versao > 1 ? 'a versão é futura; esta ferramenta lê a 1' : 'use 1');
    puro(c, '', d); POR_CAMADA[c]?.(d);
  }
  const tem = SHAS.filter((s) => Object.hasOwn(f, s));
  if (tem.length && tem.length < SHAS.length) nao('ficha', SHAS.find((s) => !tem.includes(s)), undefined, `os sha256 vêm juntos: ${SHAS.join(', ')}`);
  if (tem.length) {
    if (!ehObjeto(f.malha) || !Object.keys(f.malha).length) nao('ficha', 'malha', f.malha, 'é o sha256 de cada versão da malha');
    for (const [v, x] of Object.entries(f.malha)) if (typeof x !== 'string' || !SHA.test(x)) nao('ficha', `malha.${v}`, x, 'não é um sha256');
    for (const s of ['cores', 'imagem']) if (typeof f[s] !== 'string' || !SHA.test(f[s])) nao('ficha', s, f[s], 'não é um sha256');
  } else if (f.forma !== 'sem-aprovacao') nao('ficha', 'forma', f.forma, 'sem os sha256 não há forma julgada');
  return f;
}
