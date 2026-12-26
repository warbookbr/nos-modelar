/* index.js — porta pública do exportador glTF 2.0 binário (.glb) da malha neutra.
 *
 * FICHA exportarGltf
 * serve: grava a malha neutra de uma peça como .glb (glTF 2.0 binário) com os materiais da receita: cor, aspereza, metalicidade, verniz,
 *   vidro com transmissão, relevo, flocos e imagem de cor, para abrir no Blender, num visualizador de glTF ou numa engine, sem navegador nem Three.js.
 * quando: para levar a peça com o material dela para fora do Modelar; o OBJ (exportarObj) leva só forma e cor, e o STEP só forma.
 * unidades: a malha neutra já está em metro e sai em metro, com y para cima; nada é reescalado.
 * campos:
 *   nome: nome da cena (padrão 'peca').
 *   neutro: a malha neutra { V, F } que a receita gera; toda face precisa de parte, e a parte vira uma malha com o nome dela.
 *   materiais: o MATERIAIS da receita; passa pelo normalizador, que recusa campo desconhecido com o nome do campo.
 *   ambiente: 'estudio' (padrão) ou 'ceu'; sai em scenes[0].extras.ambiente, porque o glTF não leva luz de ambiente.
 *   esqueleto: opcional; o ESQUELETO resolvido (neutro.esqueleto) ou um modelar.esqueleto@1 com pivôs numéricos. Todo vértice precisa
 *     de peso. Saem os ossos em árvore de nós, a pele, JOINTS_0 e WEIGHTS_0 (até 4, somando 1); não vale com montagem.
 *     O osso com `auxiliar` ganha a trilha dele, calculada do osso de que é parte.
 *   clipes: opcional, só com esqueleto; lista de modelar.clipe@1 (modulos/movimento/FORMATO.md), uma animação por clipe, LINEAR ou STEP.
 *   ossosPorVertice: opcional, só com esqueleto; o teto de 1 a 4 ossos com peso num vértice, e o que passa dele é recusado. Sem a opção,
 *     o vértice com mais de 4 sai com os 4 maiores, e diagnostico.avisos diz quantos foram.
 * devolve: { bytes, json, bin, extensao: '.glb', mime: 'model/gltf-binary', diagnostico }; a mesma entrada dá os mesmos bytes. Com
 *   clipes vem também `movimentos`, o conteúdo do <nome>.movimentos.json que acompanha o .glb. Peça com pesos sem `esqueleto`
 *   sai parada, e diagnostico.avisos diz isso.
 * extensões: KHR_materials_clearcoat (verniz), KHR_materials_transmission e KHR_materials_volume (vidro e o tom dele),
 *   KHR_materials_ior (índice diferente de 1,5 ou vidro), KHR_materials_emissive_strength (emissivo acima de 1), KHR_texture_transform
 *   (relevo e flocos juntos); a transparência simples é alphaMode BLEND.
 * exemplo:
 *   const { neutro } = executarReceita(receita);
 *   const { bytes } = exportarGltf({ nome: 'prova', neutro, materiais: receita.MATERIAIS, ambiente: 'ceu' });
 * peça: tools/fixtures/acervo/materiais-de-prova/receita.js (todos os materiais) e, pela linha de comando,
 *   `npm run exportar:gltf -- materiais-de-prova`.
 * FIM DA FICHA
 *
 * Escrito pelo projeto, como o exportador OBJ: cada parte é uma malha, e cada material usado na parte é uma primitiva dela. A normal
 * é a da bancada (suave onde a face é `liso`, chapada no resto). O material com `relevo` ou `flocos` leva TEXCOORD_0, calculado pela
 * mesma função da bancada (`coordenadasDeTextura`), o `normalTexture` e o `metallicRoughnessTexture` gerados por
 * `modulos/textura/src/mapas.js`, embutidos em PNG. As convenções do glTF valem na uv (v cresce para baixo), na normal (espaço
 * tangente, verde para cima) e nos canais (G é a aspereza, B a metalicidade); o mapa de aspereza é um fator que multiplica o
 * `roughnessFactor`. O material com `imagem` leva em TEXCOORD_0 a coordenada que cada face traz (`face.uv`), a cor de base branca e a imagem em
 * `baseColorTexture`, sem repetir na beira; a face com canto sem coordenada é recusada. Sem data e sem ordem de mapa instável, o arquivo é o mesmo byte a byte. */
import { ErroExportacaoGltf, AMBIENTES, gerarGltf } from './gerar-gltf.js';
import { gerarGltfDeMontagem } from './montagem.js';

export { ErroExportacaoGltf, AMBIENTES };
export { lerGlb } from './glb.js';
export { NOME_DO_ZIP_DO_ADDON, arquivosDoAddonDoCabo, zipDoAddonDoCabo, zipar } from './addon-do-blender.js';
export { CAMINHO_DO_SCRIPT_DO_CABO, NOME_DO_SCRIPT_DO_CABO, lerScriptDoCaboVivo } from './script-do-blender.js';

export function exportarGltf(opcoes) {
  const { bytes, json, bin, diagnostico, movimentos } = gerarGltf(opcoes);
  return {
    ...(movimentos ? { movimentos } : {}),
    formato: 'glTF 2.0 binário',
    bytes,
    json,
    bin,
    extensao: '.glb',
    mime: 'model/gltf-binary',
    diagnostico,
  };
}

/* A montagem: `instancias` é a lista do resolvedor, { nome, neutro, materiais, pose: { rotacao, deslocamento } } por instância.
   Cada instância é um nó com o nome dela, a malha no referencial da peça e a pose na matriz do nó (uma pose só, a de repouso).
   `npm run exportar:gltf -- braco-robotico` exporta o braço.
   Com `juntas` (cada uma { id, tipo, eixo, centro, fixo, moveis, curso? }, eixo e centro no mundo, em metro) a peça que uma junta move sai filha do nó `junta-<id>`,
   no pivô e com o eixo dela como o +Y local; com `cabos` (cada um { nome, neutro, materiais?, pontas: { de, para }, extras? }) o cabo sai na pose de repouso, com um nó
   vazio em cada ponta, filho da peça em que ela prende, e os dados em `extras` do nó do cabo. Ver o cabeçalho de `src/montagem.js`. */
export function exportarMontagemGltf(opcoes) {
  const { bytes, json, bin, diagnostico } = gerarGltfDeMontagem(opcoes);
  return { formato: 'glTF 2.0 binário', bytes, json, bin, extensao: '.glb', mime: 'model/gltf-binary', diagnostico };
}

/* As conferências e transformações opcionais da exportação para um destino com regras próprias (paleta, orçamento, frente, origem, âncoras, manifesto). */
export {
  COMO_DECLARAR_ANCORA, COMO_DECLARAR_FRENTE, FRENTES, ancorasDoTopo, atualizarManifesto, caixaDaMalha, conferirOrcamento, conferirPaleta, coresUsadas,
  deslocamentoParaOChao, frenteDeclarada, girarEmY, lerFrente, lerOrcamento, lerPaleta, nosDasAncoras, quartosDeVolta, transladar,
} from './conferencia.js';
