/* leitura-do-contexto.js — o que os passos leram do dicionário (PARAMS e TOPO) e dos materiais, anotado no estado, para o cache por
 * prefixo recomeçar de um ponto guardado mesmo quando a tabela da receita mudou numa entrada que nenhum passo até ali leu (plano do laço
 * de modelagem mais rápido, fatia 5).
 *
 * A chave do prefixo levava o dicionário inteiro e os materiais inteiros no contexto: a receita que gera os passos da tabela
 * (`get PASSOS() { return gerarPassos(this.PARAMS); }`) tem a tabela inteira em PARAMS, e mudar uma medida usada só no último passo mudava a chave
 * de todos os passos, que executavam de novo do primeiro. Agora a chave leva só os NOMES dos materiais e nada do dicionário, e cada
 * leitura que um passo faz dos dois entra no estado (`st.leiturasDoContexto`), com a serialização exata do valor lido. O ponto guardado
 * depois do passo k leva as leituras dos passos 0 a k, e só serve à execução em que cada uma delas dá o mesmo valor; o que não confere
 * faz a busca descer para um ponto anterior, que leu menos. O resultado não depende de saber o que cada operação lê: toda leitura passa
 * pelo objeto anotado.
 *
 * O que se anota, por objeto (`d` o dicionário, `m` os materiais):
 *   - `v:<nome>`: o valor lido (`get`), ou a marca de ausente;
 *   - `e:<nome>`: só se a chave existe (`in`, `Object.hasOwn`, o descritor);
 *   - `k`: a lista das chaves (`Object.keys`, que as mensagens de recusa usam para sugerir nomes).
 * O valor que não se serializa exatamente (função, classe) é anotado com a marca de não conferível, que nunca confere: o ponto depois
 * dessa leitura não serve a execução nenhuma. */
import { chaveExata } from '../memoria-de-pura.js';

const AUSENTE = '\u0000ausente';
const NAO_CONFERE = '\u0000nao-conferivel';

const textoDoValor = (alvo, nome) => {
  if (!Object.hasOwn(alvo, nome)) return AUSENTE;
  const texto = chaveExata(alvo[nome]);
  return texto === null || texto === undefined ? NAO_CONFERE : texto;
};
const textoDasChaves = (alvo) => chaveExata(Reflect.ownKeys(alvo).filter((c) => typeof c === 'string')) ?? NAO_CONFERE;

/** O texto anotado para a leitura `chave` (`v:<nome>`, `e:<nome>` ou `k`) sobre o objeto `alvo`, como ele está agora. */
export function textoDaLeitura(alvo, chave) {
  if (chave === 'k') return textoDasChaves(alvo);
  const nome = chave.slice(2);
  if (chave.startsWith('e:')) return Object.hasOwn(alvo, nome) ? 'existe' : AUSENTE;
  return textoDoValor(alvo, nome);
}

/**
 * O objeto `alvo` visto por um Proxy que anota em `leituras` (um Map) cada leitura, com o prefixo `prefixo` (`d` ou `m`). A primeira
 * leitura de cada chave é a que vale; as seguintes dão o mesmo texto, porque o alvo não muda durante a execução. `leituras` é lido a cada
 * anotação por `obterLeituras()`, para a restauração de um ponto trocar o Map do estado sem refazer o Proxy.
 */
export function objetoQueAnota(alvo, prefixo, obterLeituras) {
  const anotar = (chave) => {
    const leituras = obterLeituras();
    const completa = `${prefixo}${chave}`;
    if (!leituras.has(completa)) leituras.set(completa, textoDaLeitura(alvo, chave));
  };
  return new Proxy(alvo, {
    get(objeto, nome, receptor) { if (typeof nome === 'string') anotar(`v:${nome}`); return Reflect.get(objeto, nome, receptor); },
    has(objeto, nome) { if (typeof nome === 'string') anotar(`e:${nome}`); return Reflect.has(objeto, nome); },
    getOwnPropertyDescriptor(objeto, nome) { if (typeof nome === 'string') anotar(`e:${nome}`); return Reflect.getOwnPropertyDescriptor(objeto, nome); },
    ownKeys(objeto) { anotar('k'); return Reflect.ownKeys(objeto); },
  });
}

/** As leituras anotadas (`Map` de `<d|m><chave>` para o texto) conferem com o dicionário e os materiais de agora? */
export function leiturasConferem(leituras, { dicionario, materiais }) {
  if (!(leituras instanceof Map)) return false;
  for (const [completa, texto] of leituras) {
    if (texto === NAO_CONFERE) return false;
    const alvo = completa[0] === 'd' ? dicionario : completa[0] === 'm' ? materiais : null;
    if (!alvo || typeof alvo !== 'object') return false;
    if (textoDaLeitura(alvo, completa.slice(1)) !== texto) return false;
  }
  return true;
}

/** O que a chave do prefixo leva dos materiais: só os nomes, na ordem (o valor de cada um entra pelas leituras anotadas). */
export function nomesDosMateriais(materiais) {
  return materiais && typeof materiais === 'object' ? Object.keys(materiais) : materiais;
}
