/* rodar.mjs — a prova do script da Unity, que o CI não roda por não ter Unity. Obrigatória ao mexer em ../unity/:
     node modulos/pacote-gltf/prova-unity/rodar.mjs
   Monta pacotes dos casos dos testes, cria um projeto descartável na pasta temporária, roda Prova.cs nele e sai com 0 só se tudo passar.
   O editor sai de MODELAR_UNITY ou da instalação mais nova do Unity Hub. O glTFast vem do registro da Unity ou do cache dele. */
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { montarPacote, sha256 } from '../src/index.js';
import { escreverGlb, lerGlb } from '../../exportador-gltf/src/glb.js';
import { pngInteiro } from '../../textura/src/png.js';
import { articulado, comImagem, comMovimentos, mexer } from '../tests/casos.js';
import { AQUI, UPM, projeto, rodar } from './unity.mjs';

const PROJETO = join(tmpdir(), 'modelar-prova-unity');
const PACOTES = join(PROJETO, 'Pacotes');

/* o corpo sintético, com um osso a mais quando `chapeu` */
function corpo(nivel, chapeu) {
  const x = articulado({ nivel });
  if (!chapeu) return x;
  return { ...x, bytes: mexer(x.bytes, (j) => {
    const k = j.nodes.push({ name: 'chapeu', translation: [0, 0.2, 0] }) - 1;
    const cabeca = j.nodes.find((n) => n.name === 'cabeca');
    cabeca.children = [...(cabeca.children ?? []), k];
    const a = j.animations[0];
    a.channels.push({ sampler: a.channels.find((c) => c.target.path === 'rotation').sampler, target: { node: k, path: 'rotation' } });
  }) };
}

const zero = { posicao: [0, 0, 0], giro: [0, 0, 0, 1] };
const COLISORES = [{ id: 'cranio', osso: 'cabeca', forma: 'esfera', ...zero, medidas: [0.12] }, { id: 'peito', osso: 'peito', forma: 'capsula', ...zero, medidas: [0.15, 0.3] }];
const QUADRIL = { id: 'quadril', osso: 'quadril', forma: 'esfera', ...zero, medidas: [0.14] };

/* o clipe 'andando' com outro nome e outra velocidade */
function correndo({ bytes, movimentos }) {
  const m = { ...movimentos, clipes: movimentos.clipes.map((c) => (c.id === 'andando' ? { ...c, id: 'correndo', velocidade: [0, 0, 2.5] } : c)) };
  return { bytes: comMovimentos(bytes, m), movimentos: m };
}

function gravar(nome, id, versao, { chapeu = true, colisores = COLISORES, tabela = null, anterior = null, estragar = null, longe = 'longe', muda = (x) => x } = {}) {
  const niveis = ['perto', longe].map((n) => ({ nome: n, ...muda(corpo(1500, chapeu)) }));
  const { arquivos } = montarPacote({
    id, versao, classe: 'medio', niveis: niveis.map(({ nome: n, bytes }) => ({ nome: n, bytes, ...(n === 'perto' ? {} : { fracaoDaTela: 0.01 }) })), movimentos: niveis[0].movimentos,
    declaracoes: { encaixes: [{ id: 'na-mao', osso: 'mao.D', ...zero }], colisores }, tabela, versaoAnterior: anterior,
  });
  if (estragar) {
    const chave = `${id}/pacote.json`, m = JSON.parse(new TextDecoder().decode(arquivos.get(chave)));
    estragar(m, arquivos);
    arquivos.set(chave, new TextEncoder().encode(`${JSON.stringify(m, null, 1)}\n`));
  }
  for (const [c, bytes] of arquivos) {
    const para = join(PACOTES, nome, c);
    mkdirSync(dirname(para), { recursive: true });
    writeFileSync(para, bytes);
  }
}

/* troca um arquivo do pacote e registra o sha256 novo, para a recusa não vir do hash */
const trocar = (arquivos, m, id, caminho, bytes, novo = caminho) => {
  arquivos.delete(`${id}/${caminho}`);
  arquivos.set(`${id}/${novo}`, bytes);
  Object.assign(m.arquivos.find((a) => a.caminho === caminho), { caminho: novo, bytes: bytes.length, sha256: sha256(bytes) });
};

projeto(PROJETO);
rmSync(PACOTES, { recursive: true, force: true });
copyFileSync(join(AQUI, 'Prova.cs'), join(PROJETO, 'Assets/Editor/Prova.cs'));
writeFileSync(join(PROJETO, 'Assets/CoisaDoJogo.cs'), 'using UnityEngine;\npublic class CoisaDoJogo : MonoBehaviour { public Transform alvo; }\n');

for (const id of ['a', 'b']) {
  gravar('v1', id, '1.0.0');
  /* o pacote de antes das medidas: os clipes sem o campo */
  gravar('v11', id, '1.1.0', { colisores: [QUADRIL, ...COLISORES], anterior: '1.0.0', estragar: (m) => m.clipes.forEach((c) => delete c.medidas) });
  gravar('v2', id, '2.0.0', { chapeu: false, colisores: [QUADRIL, ...COLISORES], anterior: '1.1.0', tabela: { ossos: { chapeu: null }, nos: { chapeu: null } } });
  gravar('v3', id, '3.0.0', { chapeu: false, longe: 'distante', colisores: [QUADRIL, ...COLISORES], anterior: '2.0.0', tabela: { niveis: { longe: 'distante' } } });
  gravar('v4', id, '4.0.0', { chapeu: false, longe: 'distante', colisores: [QUADRIL, ...COLISORES], anterior: '3.0.0', tabela: { clipes: { andando: 'correndo' }, eventos: { 'andando/passo': 'correndo/passo' } }, muda: correndo });
}
/* passam na conferência e falham depois da cópia */
gravar('quebrado', 'a', '1.2.0', { anterior: '1.0.0', estragar: (m, arq) => trocar(arq, m, 'a', 'modelo.perto.glb', new Uint8Array(64)) });
const humanoide = (m) => { m.esqueleto.avatar = 'humanoid'; m.esqueleto.mapaDeOssos = { Hips: 'quadril' }; };
/* sem clipes, para o mapa que a Unity não aceita chegar até ela */
gravar('humano-ruim', 'e', '1.0.0', { estragar: (m) => { humanoide(m); m.clipes = []; } });
/* recusados antes da cópia: com Humanoid os clipes de osso deixam o objeto parado */
gravar('humano-com-clipes', 'a', '1.2.0', { anterior: '1.0.0', estragar: humanoide });
gravar('script', 'a', '1.2.0', { estragar: (m, arq) => trocar(arq, m, 'a', 'modelo.perto.glb', new TextEncoder().encode('class X {}'), 'x.cs') });
gravar('osso', 'a', '1.2.0', { estragar: (m) => { m.colisores[0].osso = 'inexistente'; } });

/* o corpo pintado: uma imagem sem simetria, que os dois lados conhecem ponto a ponto sem passar por importador nenhum */
const [LARGURA, ALTURA] = [64, 32];
const rgba = new Uint8Array(LARGURA * ALTURA * 4);
for (let i = 0; i < LARGURA * ALTURA; i += 1) rgba.set([(i % LARGURA) * 4, Math.floor(i / LARGURA) * 8, (i * 7) % 256, 255], 4 * i);
const png = pngInteiro({ largura: LARGURA, altura: ALTURA, rgba });
const pintado = corpo(1500, true);
const nivel = { nome: 'perto', bytes: comImagem(pintado.bytes, 0, png) };
for (const [nome, versao, estragar] of [['pintado', '1.0.0'], ['imagem-estragada', '1.0.1', (m, arq) => {
  /* o cabeçalho fica, com o tamanho certo, e os dados não se descomprimem */
  const { json, bin } = lerGlb(Uint8Array.from(arq.get('c/modelo.perto.glb')));
  const v = json.bufferViews[json.images[0].bufferView], ruim = Uint8Array.from(bin);
  ruim.fill(0xa5, (v.byteOffset ?? 0) + 33, (v.byteOffset ?? 0) + v.byteLength);
  trocar(arq, m, 'c', 'modelo.perto.glb', escreverGlb(json, ruim));
}]]) {
  const { arquivos } = montarPacote({ id: 'c', versao, classe: 'pintada', niveis: [nivel], movimentos: pintado.movimentos });
  if (estragar) {
    const m = JSON.parse(new TextDecoder().decode(arquivos.get('c/pacote.json')));
    estragar(m, arquivos);
    arquivos.set('c/pacote.json', new TextEncoder().encode(`${JSON.stringify(m, null, 1)}\n`));
  }
  for (const [c, bytes] of arquivos) {
    const para = join(PACOTES, nome, c);
    mkdirSync(dirname(para), { recursive: true });
    writeFileSync(para, bytes);
  }
}
writeFileSync(join(PACOTES, 'pintado.rgba'), rgba);

const relatorio = join(PROJETO, 'prova.txt');
rmSync(relatorio, { force: true });
const status = rodar(PROJETO, 'Prova.Rodar');
console.log(existsSync(relatorio) ? readFileSync(relatorio, 'utf8') : `a prova não rodou; veja ${join(PROJETO, 'unity.log')}`);
console.log(`Unity saiu com ${status}; projeto em ${PROJETO}`);

/* o defeito plantado: o mesmo pacote UPM sem os módulos de imagem, num projeto à parte */
const SEM = join(tmpdir(), 'modelar-prova-sem-imagem'), copia = join(SEM, 'pacote-upm');
rmSync(copia, { recursive: true, force: true });
cpSync(UPM, copia, { recursive: true });
const descricao = JSON.parse(readFileSync(join(copia, 'package.json'), 'utf8'));
for (const modulo of ['com.unity.modules.imageconversion', 'com.unity.modules.unitywebrequesttexture']) delete descricao.dependencies[modulo];
writeFileSync(join(copia, 'package.json'), JSON.stringify(descricao));
projeto(SEM, copia);
copyFileSync(join(AQUI, 'Prova.cs'), join(SEM, 'Assets/Editor/Prova.cs'));
writeFileSync(join(SEM, 'Assets/CoisaDoJogo.cs'), 'using UnityEngine;\npublic class CoisaDoJogo : MonoBehaviour { public Transform alvo; }\n');
rmSync(join(SEM, 'Pacotes'), { recursive: true, force: true });
for (const nome of ['pintado', 'v1']) cpSync(join(PACOTES, nome), join(SEM, 'Pacotes', nome), { recursive: true });
const outro = join(SEM, 'prova.txt');
rmSync(outro, { force: true });
const statusSem = rodar(SEM, 'Prova.SemImagem');
console.log(existsSync(outro) ? readFileSync(outro, 'utf8') : `a prova sem os módulos não rodou; veja ${join(SEM, 'unity.log')}`);
console.log(`Unity saiu com ${statusSem}; projeto em ${SEM}`);
process.exit(status === 0 && statusSem === 0 ? 0 : 1);
