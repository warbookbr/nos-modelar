/* trocar-materiais.js — troca os materiais do modelo já desenhado na página, sem refazer o modelo nem a câmera.
 *
 * Plano da ferramenta de material, fatia 3. A folha de opções fotografa a mesma peça com materiais diferentes; refazer o modelo pela
 * sessão nova custava as ordens de enquadramento e seleção de uma página nova (cada uma esperando um quadro do navegador por software).
 * Aqui o adaptador monta de novo a peça com os materiais pedidos (a triangulação vem da memória da página) e cada malha desenhada
 * recebe o material, e as coordenadas de textura quando o material novo as pede, da malha correspondente: mesma parte, mesma ordem
 * e mesmo número de vértices. Se a divisão das malhas mudou (dois materiais que passam a ser iguais numa parte, por exemplo), nada é
 * trocado e o resultado diz por quê, para quem chamou refazer o modelo pelo caminho de sempre. */
import { adaptarThree } from '../../autoria/adaptar-three.js';

const malhasDe = (grupo) => grupo.children.filter((filho) => filho.isMesh && filho.userData?.tipo === 'superficie');

function descartarMaterial(material) {
  for (const valor of Object.values(material)) if (valor?.isTexture) valor.dispose();
  material.dispose();
}

/**
 * `modelo` é o da sessão (com `neutro`, `partes`, `receita`, `rotulo`); `materiais` é o MATERIAIS inteiro da receita a desenhar.
 * Devolve `{ trocado: true, malhas }` ou `{ trocado: false, motivo }`, sem mexer em nada neste caso.
 */
export function trocarMateriaisDoModelo(modelo, materiais, { adaptar = adaptarThree, memoria = null } = {}) {
  if (!modelo?.neutro || !(modelo.partes instanceof Map)) return { trocado: false, motivo: 'o modelo da página não é uma peça com neutro' };
  const novo = adaptar(modelo.neutro, { nome: modelo.rotulo, materiais, memoria });
  const pares = [];
  let motivo = null;
  for (const [nome, grupo] of modelo.partes) {
    const antigas = malhasDe(grupo);
    const novas = novo.partes.get(nome) ? malhasDe(novo.partes.get(nome)) : [];
    if (antigas.length !== novas.length) { motivo = `a parte '${nome}' tinha ${antigas.length} malha(s) e teria ${novas.length}`; break; }
    for (let i = 0; i < antigas.length; i += 1) {
      if (antigas[i].geometry.attributes.position.count !== novas[i].geometry.attributes.position.count) { motivo = `a malha ${i} da parte '${nome}' muda de vértices`; break; }
      pares.push([antigas[i], novas[i]]);
    }
    if (motivo) break;
  }
  if (!motivo && novo.partes.size !== modelo.partes.size) motivo = 'as partes do modelo mudariam';
  if (motivo) {
    novo.raiz.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); descartarMaterial(o.material); } });
    return { trocado: false, motivo };
  }
  for (const [antiga, nova] of pares) {
    const anterior = antiga.material;
    antiga.material = nova.material;
    const uv = nova.geometry.getAttribute('uv');
    if (uv) antiga.geometry.setAttribute('uv', uv);
    else if (antiga.geometry.getAttribute('uv')) antiga.geometry.deleteAttribute('uv');
    descartarMaterial(anterior);
    nova.geometry.deleteAttribute('uv');
    nova.geometry.dispose();
  }
  modelo.receita = { ...modelo.receita, MATERIAIS: materiais };
  modelo.materiais = materiais;
  return { trocado: true, malhas: pares.length };
}
