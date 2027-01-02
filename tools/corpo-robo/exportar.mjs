/* exportar.mjs — o robô até o programa de jogo: a malha de um nível com um osso por ponto, o .glb com os ossos e os clipes, o pacote com os dois níveis, a conferência do arquivo e as provas.
 *   node tools/corpo-robo/exportar.mjs gravar [pasta] [ficha]    os dois níveis: um .glb por nível, movimentos.json e o pacote; padrão: tmp/movimento/robo-jogo e a ficha "realista"
 *   node tools/corpo-robo/exportar.mjs realista [pasta]          o realista à parte, só .glb e movimentos.json: ele passa dos tetos de todo perfil de pacote
 *   node tools/corpo-robo/exportar.mjs principal [pasta]         o nível principal à parte, só .glb e movimentos.json: o pacote ainda o recusa; padrão da pasta: o dos níveis
 *   node tools/corpo-robo/exportar.mjs blender principal [pasta] a prova do Blender sobre o nível principal
 *   node tools/corpo-robo/exportar.mjs unity [pasta]             projeto Unity vazio na pasta: instala o pacote, mede altura e ossos, gera o executável e nele vira e anda
 *   node tools/corpo-robo/exportar.mjs blender [pasta]           abre o .glb de cada nível no Blender (MODELAR_BLENDER) e mede a altura e os ossos em cada clipe
 * Com --desenho=A (ou B ou C), gravar, unity e blender levam o robô em blocos daquele desenho, num nível só.
 * A Unity e o Blender saem de MODELAR_UNITY e MODELAR_BLENDER; a prova não roda no CI. */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { exportarGltf } from '../../modulos/exportador-gltf/src/index.js';
import { escreverGlb, lerGlb } from '../../modulos/exportador-gltf/src/glb.js';
import { cinematicaDireta, lerClipe, prepararEsqueleto } from '../../modulos/movimento/src/cinematica.js';
import { girar, soma } from '../../modulos/movimento/src/vetor.js';
import { montarPacote } from '../../modulos/pacote-gltf/src/index.js';
import { projeto, rodar as rodarNaUnity } from '../../modulos/pacote-gltf/prova-unity/unity.mjs';
import { montarNivel } from '../../procedural/familias/corpo-robo/realista-niveis.js';
import { blocosDaCarcaca, contar } from '../../procedural/familias/corpo-robo/carcaca.js';
import { DESENHOS } from '../../procedural/familias/corpo-robo/carcaca-desenhos.js';
import { MATERIAIS } from '../../procedural/familias/corpo-robo/realista-arranjo.js';
import { clipeComDedos, montarRealista } from '../../procedural/familias/corpo-robo/realista.js';
import { montarRobo } from '../../procedural/familias/corpo-robo/robo.js';
import { conferir } from '../pacote/pacote.mjs';
import { acimaDoPlano, contornoEntreNiveis, folgasNoCurso, niveisDoRobo, PONTOS_DE_TELA, variacoesNoCurso, varrerContorno } from './niveis.mjs';
import { carregarFicha, fichaPedida } from './postura.mjs';

export const DESENHO = 'A', CLASSE = 'robo-24', ID = 'robo-a', ID_DOS_NIVEIS = 'robo', VERSAO = '0.1.0';
/* os tetos do plano: altura em mm, lugar do osso em mm e giro do osso em graus */
export const TOLERANCIA = Object.freeze({ altura: 1, lugar: 0.5, giro: 0.5 });

export function roboDoJogo(ficha = 'primeiro', desenho = DESENHO) {
  const robo = montarRobo(carregarFicha(ficha));
  return { ...robo, blocos: blocosDaCarcaca(robo.ficha, robo.motores, DESENHOS[desenho]) };
}

/** A malha neutra do nível, numa parte só (uma malha no arquivo), em metro. O ponto se divide onde a normal da peça quebra, e cada ponto pesa só no osso da peça. */
export function neutroDoRobo(robo) {
  const V = new Map(), F = new Map(), pesos = new Map();
  for (const peca of robo.blocos) {
    const feitos = new Map();
    peca.faces.forEach((face, i) => {
      const vs = face.map((v, c) => {
        const chave = `${v}:${peca.normais[i][c].map((n) => Math.round(n * 1000)).join(',')}`;
        let id = feitos.get(chave);
        if (id === undefined) { id = V.size; feitos.set(chave, id); V.set(id, peca.vertices[v].map((x) => x / 1000)); pesos.set(id, new Map([[peca.osso, 1]])); }
        return id;
      });
      F.set(F.size, { id: F.size, vs, parte: 'robo', material: robo.materiais ? peca.material : peca.cor, liso: true, peca: peca.nome });
    });
  }
  return { V, F, pesos };
}

export const materiaisDoRobo = (ficha) => Object.fromEntries(Object.entries(ficha.cores).map(([nome, cor]) => [nome, { cor, aspereza: 0.6, metalicidade: 0 }]));

/* o realista e os níveis levam os materiais dele, com o metal, a aspereza e a luz que o estúdio usa. Com `superficie`, o metal e a aspereza daquele material valem para os que não
   têm luz própria: o pacote junta num só os materiais de mesma superfície, com a cor no vértice. */
const materiaisDoRealista = (superficie) => Object.fromEntries(Object.entries(MATERIAIS).map(([nome, m]) => {
  const de = superficie && !m.luz ? MATERIAIS[superficie] : m;
  return [nome, { cor: m.cor, aspereza: de.aspereza, metalicidade: de.metal, ...(m.luz ? { emissivo: m.luz } : {}) }];
}));
/** Os clipes que vão no arquivo; os do realista levam os dedos. */
export const clipesDoRobo = (robo) => robo.movimentos.map((m) => (robo.materiais ? clipeComDedos(m, robo.motores) : m.clipe));

export function exportarRobo(robo) {
  return exportarGltf({
    nome: `robo-${robo.ficha.nome}`, neutro: neutroDoRobo(robo), materiais: robo.materiais ? materiaisDoRealista(robo.superficie) : materiaisDoRobo(robo.ficha),
    esqueleto: robo.motores, ossosPorVertice: 1, clipes: clipesDoRobo(robo),
  });
}

export function empacotarRobo({ bytes, movimentos }, { id = ID, classe = CLASSE, perfil = 'computador' } = {}) {
  return montarPacote({ id, versao: VERSAO, classe, perfil, niveis: [{ nome: 'perto', bytes }], movimentos });
}

/** Os dois níveis exportados: `[{ nome, robo, saida }]`, com o nome que o pacote dá a cada um. */
export const exportarNiveis = (ficha = 'realista') => niveisDoRobo(carregarFicha(ficha)).map((n) => ({ ...n, saida: exportarRobo(n.robo) }));

/** O pacote com os níveis na mesma classe; os clipes são os mesmos em todos e saem uma vez, na pasta comum. */
export function empacotarNiveis(niveis, { id = ID_DOS_NIVEIS, classe = CLASSE, perfil = 'computador' } = {}) {
  return montarPacote({ id, versao: VERSAO, classe, perfil, niveis: niveis.map((n) => ({ nome: n.nome, bytes: n.saida.bytes })), movimentos: niveis[0].saida.movimentos });
}

/** O arquivo de cada nível dentro do pacote, contado, com o que passa do teto do plano. */
export function medirPacote(pacote, id = ID_DOS_NIVEIS) {
  return pacote.manifesto.niveis.map(({ nome }) => {
    const medida = contagens(pacote.arquivos.get(`${id}/modelo.${nome}.glb`));
    return { nome, medida, acima: acimaDoPlano(nome, medida) };
  });
}

/* ---- o esperado, pela conta do módulo de movimento ---- */
export const instantesDoClipe = (clipe, porSegundo = 60) => {
  const n = Math.ceil(clipe.duracao * porSegundo);
  return Array.from({ length: n + 1 }, (_, i) => (clipe.duracao * i) / n);
};

/** `[{ clipe, t, osso, p, q }]`: lugar (m) e giro no mundo de cada osso, nos eixos do arquivo. */
export function esperado(robo, porSegundo = 60) {
  const prep = prepararEsqueleto(robo.motores);
  return clipesDoRobo(robo).flatMap((clipe) => {
    const leitor = lerClipe(prep, clipe);
    return instantesDoClipe(clipe, porSegundo).flatMap((t) => {
      const c = cinematicaDireta(prep, leitor.postura(t));
      return robo.motores.ossos.map((o, i) => ({ clipe: clipe.id, t, osso: o.nome, p: c.posicoes[i], q: c.orientacoes[i] }));
    });
  });
}

/* ---- a conferência do arquivo, sem motor de jogo ---- */
const acessor = ({ json, bin }, i) => {
  const a = json.accessors[i], v = json.bufferViews[a.bufferView], n = { SCALAR: 1, VEC3: 3, VEC4: 4 }[a.type];
  return { inicio: bin.byteOffset + (v.byteOffset ?? 0) + (a.byteOffset ?? 0), n, quantos: a.count };
};
const floats = (doc, i) => {
  const { inicio, n, quantos } = acessor(doc, i), dv = new DataView(doc.bin.buffer, inicio, quantos * n * 4);
  return Array.from({ length: quantos }, (_, k) => Array.from({ length: n }, (__, j) => dv.getFloat32(4 * (k * n + j), true)));
};
const unit = (q) => { const m = Math.hypot(...q); return q.map((x) => x / m); };
const vezesQ = ([ax, ay, az, aw], [bx, by, bz, bw]) => [aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz];
export const anguloEntreGiros = (a, b) => { const d = vezesQ([-a[0], -a[1], -a[2], a[3]], b); return (2 * Math.atan2(Math.hypot(d[0], d[1], d[2]), Math.abs(d[3])) * 180) / Math.PI; };

/** Lê o .glb como um motor de jogo (chaves ligadas em linha reta por componente) e compara cada osso de cada clipe com o robô. `recusas` diz o que passa do teto. */
export function conferirArquivo(bytes, robo) {
  const doc = lerGlb(Uint8Array.from(bytes)), { json } = doc;
  const pai = new Map(); json.nodes.forEach((n, i) => (n.children ?? []).forEach((c) => pai.set(c, i)));
  const porNome = new Map(json.nodes.map((n, i) => [n.name, i]));
  const animacoes = new Map((json.animations ?? []).map((a) => [a.name, a.channels.map((c) => {
    const s = a.samplers[c.sampler];
    return { no: c.target.node, caminho: c.target.path, tempos: floats(doc, s.input).map((x) => x[0]), valores: floats(doc, s.output), degrau: s.interpolation === 'STEP' };
  })]));
  const ler = (canal, t) => {
    const { tempos, valores } = canal;
    let b = tempos.findIndex((x) => x > t);
    if (b === 0) return valores[0];
    if (b < 0) return valores.at(-1);
    const u = canal.degrau ? 0 : (t - tempos[b - 1]) / (tempos[b] - tempos[b - 1]);
    const v = valores[b - 1].map((x, k) => x + (valores[b][k] - x) * u);
    return canal.caminho === 'rotation' ? unit(v) : v;
  };
  const pior = { lugar: { mm: 0, onde: '' }, giro: { graus: 0, onde: '' } };
  let posicoes = 0, chave = '', mundo;
  for (const e of esperado(robo)) {
    if (chave !== `${e.clipe}@${e.t}`) {
      chave = `${e.clipe}@${e.t}`;
      const locais = json.nodes.map((n) => ({ translation: n.translation ?? [0, 0, 0], rotation: n.rotation ?? [0, 0, 0, 1] }));
      for (const c of animacoes.get(e.clipe) ?? []) locais[c.no] = { ...locais[c.no], [c.caminho]: ler(c, e.t) };
      mundo = new Map();
      const de = (i) => {
        if (!mundo.has(i)) {
          const l = locais[i], p = pai.has(i) ? de(pai.get(i)) : { p: [0, 0, 0], q: [0, 0, 0, 1] };
          mundo.set(i, { p: soma(p.p, girar(p.q, l.translation)), q: vezesQ(p.q, l.rotation) });
        }
        return mundo.get(i);
      };
      for (const o of robo.motores.ossos) de(porNome.get(o.nome));
    }
    const m = mundo.get(porNome.get(e.osso)), mm = Math.hypot(...m.p.map((x, k) => x - e.p[k])) * 1000, graus = anguloEntreGiros(unit(m.q), e.q), onde = `${e.osso} em ${e.clipe} t=${e.t.toFixed(3)}`;
    if (mm > pior.lugar.mm) pior.lugar = { mm, onde };
    if (graus > pior.giro.graus) pior.giro = { graus, onde };
    posicoes += 1;
  }
  const recusas = [];
  if (!animacoes.size || robo.movimentos.some((m) => !animacoes.has(m.clipe.id))) recusas.push('falta clipe no arquivo');
  if (pior.lugar.mm > TOLERANCIA.lugar) recusas.push(`lugar ${pior.lugar.mm.toFixed(2)} mm (${pior.lugar.onde})`);
  if (pior.giro.graus > TOLERANCIA.giro) recusas.push(`giro ${pior.giro.graus.toFixed(2)} graus (${pior.giro.onde})`);
  return { posicoes, ...pior, recusas };
}

/** O defeito plantado: nos giros dos dois cotovelos, a parte de X vai para o eixo `para` ('y' ou 'z'). O resto do arquivo fica. */
export function trocarEixoDoCotovelo(bytes, para = 'z') {
  const { json, bin } = lerGlb(Uint8Array.from(bytes)), copia = Uint8Array.from(bin), doc = { json, bin: copia }, k = { y: 1, z: 2 }[para];
  const feitos = new Set();
  for (const a of json.animations) for (const c of a.channels) {
    const saida = a.samplers[c.sampler].output;
    if (c.target.path !== 'rotation' || !json.nodes[c.target.node].name.startsWith('antebraco.') || feitos.has(saida)) continue;
    feitos.add(saida);
    const { inicio, quantos } = acessor(doc, saida), dv = new DataView(copia.buffer, inicio, quantos * 16);
    for (let i = 0; i < quantos; i += 1) { const x = dv.getFloat32(16 * i, true); dv.setFloat32(16 * i, dv.getFloat32(16 * i + 4 * k, true), true); dv.setFloat32(16 * i + 4 * k, x, true); }
  }
  return escreverGlb(json, copia);
}

export function contagens(bytes) {
  const { json } = lerGlb(Uint8Array.from(bytes)), prims = json.meshes.flatMap((m) => m.primitives);
  return {
    vertices: prims.reduce((s, p) => s + json.accessors[p.attributes.POSITION].count, 0), triangulos: prims.reduce((s, p) => s + json.accessors[p.indices].count / 3, 0),
    materiais: json.materials.length, malhas: json.meshes.length, primitivas: prims.length, ossos: json.skins[0].joints.length, clipes: json.animations?.length ?? 0, bytes: bytes.length,
  };
}

/** As peças com borda chanfrada (discos de três anéis) e as que mais custam, para decidir o chanfro por nível. */
export function pecasPorCusto(robo) {
  const lados = (q) => (q.motor.diametro === robo.ficha.motorGrande.diametro ? 24 : 16);
  return {
    chanfradas: robo.blocos.filter((q) => q.motor && q.vertices.length === 3 * lados(q)).map((q) => q.nome),
    motores: contar(robo.blocos.filter((q) => q.motor)), resto: contar(robo.blocos.filter((q) => !q.motor)),
    maiores: robo.blocos.map((q) => ({ nome: q.nome, ...contar([q]) })).sort((a, b) => b.vertices - a.vertices).slice(0, 10),
  };
}

const escrever = (arquivo, bytes) => { mkdirSync(dirname(arquivo), { recursive: true }); writeFileSync(arquivo, bytes); };
function gravarPacote(pasta, pacote) { for (const [c, bytes] of pacote.arquivos) escrever(join(pasta, c), bytes); }

const escreverMovimentos = (arquivo, movimentos) => escrever(arquivo, `${JSON.stringify(movimentos, null, 1)}\n`);

/** O robô em blocos de um desenho, num nível só. */
export function gravar(pasta, ficha, desenho = DESENHO) {
  const robo = roboDoJogo(ficha, desenho), saida = exportarRobo(robo), pacote = empacotarRobo(saida);
  escrever(join(pasta, `robo-${robo.ficha.nome}.glb`), saida.bytes);
  escreverMovimentos(join(pasta, `robo-${robo.ficha.nome}.movimentos.json`), saida.movimentos);
  gravarPacote(join(pasta, 'pacotes'), pacote);
  return { robo, saida, pacote };
}

export function gravarNiveis(pasta, ficha) {
  /* o pacote do robô de outra ficha leva o nome dela, para os dois caberem no mesmo jogo */
  const niveis = exportarNiveis(ficha), { nome: de } = niveis[0].robo.ficha, id = de === 'realista' ? ID_DOS_NIVEIS : `${ID_DOS_NIVEIS}-${de}`, pacote = empacotarNiveis(niveis, { id });
  for (const { nome, robo, saida } of niveis) escrever(join(pasta, `robo-${robo.ficha.nome}-${nome}.glb`), saida.bytes);
  escreverMovimentos(join(pasta, `robo-${niveis[0].robo.ficha.nome}.movimentos.json`), niveis[0].saida.movimentos);
  gravarPacote(join(pasta, 'pacotes'), pacote);
  return { niveis, pacote, id };
}

export function gravarRealista(pasta, ficha = 'realista') {
  const robo = montarRealista(carregarFicha(ficha)), saida = exportarRobo(robo), arquivo = join(pasta, `robo-${robo.ficha.nome}-realista.glb`);
  escrever(arquivo, saida.bytes);
  escreverMovimentos(join(pasta, `robo-${robo.ficha.nome}-realista.movimentos.json`), saida.movimentos);
  return { robo, saida, arquivo };
}

export function gravarPrincipal(pasta, ficha = 'realista') {
  const robo = montarNivel(carregarFicha(ficha), 'principal'), saida = exportarRobo(robo), arquivo = join(pasta, `robo-${robo.ficha.nome}-principal.glb`);
  escrever(arquivo, saida.bytes);
  escreverMovimentos(join(pasta, `robo-${robo.ficha.nome}-principal.movimentos.json`), saida.movimentos);
  return { robo, saida, arquivo };
}

/** O nível principal como a prova o leva, num nível só. */
export function principalAProva(ficha = 'realista') {
  const robo = montarNivel(carregarFicha(ficha), 'principal');
  return [{ nome: 'principal', robo, saida: exportarRobo(robo) }];
}

/* o que as provas levam: os dois níveis, ou um desenho em blocos num nível só */
function paraAProva(desenho) {
  const niveis = desenho ? [{ nome: 'perto', robo: roboDoJogo('primeiro', desenho) }].map((n) => ({ ...n, saida: exportarRobo(n.robo) })) : exportarNiveis();
  return { niveis, robo: niveis[0].robo, id: desenho ? ID : ID_DOS_NIVEIS, pacote: (lista, o) => (desenho ? empacotarRobo(lista[0].saida, o) : empacotarNiveis(lista, o)) };
}

/* ---- a prova na Unity ---- */
/* mede no editor, com SampleAnimation, instala e gera o executável */
const PROVA_CS = String.raw`using System; using System.IO; using System.Linq; using System.Collections.Generic; using System.Globalization;
using Modelar.Pacote; using Modelar.Pacote.Editor; using UnityEditor; using UnityEditor.SceneManagement; using UnityEngine;

public static class ProvaDoRobo
{
    static string Arg(string n) { var a = Environment.GetCommandLineArgs(); return a[Array.IndexOf(a, n) + 1]; }
    static readonly List<string> saida = new List<string>();
    static string N(double v) => v.ToString("F4", CultureInfo.InvariantCulture);

    public static void Rodar()
    {
        var codigo = 1;
        try { Fazer(); codigo = 0; }
        catch (Exception e) { saida.Add("ERRO " + e); }
        File.WriteAllLines(Arg("-provaSaida"), saida);
        EditorApplication.Exit(codigo);
    }

    static GameObject Instalar(string origem, string id)
    {
        var r = Instalador.Instalar(origem, null, null);
        if (r.recusados > 0 || r.montados != 1) throw new Exception(r.relatorio);
        return AssetDatabase.LoadAssetAtPath<GameObject>(Instalador.Gerado + "/" + id + "/" + id + ".prefab");
    }

    static void Fazer()
    {
        saida.Add("unity " + Application.unityVersion);
        var bom = Instalar(Arg("-provaOrigem"), Arg("-provaId"));
        var ruim = Instalar(Arg("-provaRuim"), Arg("-provaId") + "-eixo");
        Medir(bom, "arquivo");
        Medir(ruim, "cotovelo-trocado");

        var cena = EditorSceneManager.NewScene(NewSceneSetup.DefaultGameObjects, NewSceneMode.Single);
        var v = new GameObject("virada").AddComponent<Virada>();
        v.modelo = bom;
        v.controlador = AssetDatabase.LoadAssetAtPath<RuntimeAnimatorController>(Instalador.Gerado + "/" + Arg("-provaId") + "/" + Arg("-provaId") + ".teste.controller");
        v.esperado = AssetDatabase.LoadAssetAtPath<TextAsset>("Assets/esperado.txt");
        EditorSceneManager.SaveScene(cena, "Assets/cena.unity");
        var b = UnityEditor.BuildPipeline.BuildPlayer(new[] { "Assets/cena.unity" }, Arg("-provaExe"), BuildTarget.StandaloneWindows64, BuildOptions.None);
        saida.Add("executavel " + b.summary.result + " erros=" + b.summary.totalErrors);
        if (b.summary.result != UnityEditor.Build.Reporting.BuildResult.Succeeded) throw new Exception("o executável não saiu");
    }

    static void Medir(GameObject prefab, string nome)
    {
        var go = UnityEngine.Object.Instantiate(prefab);
        var comp = go.GetComponent<PacoteModelar>();
        var peles = go.GetComponentsInChildren<SkinnedMeshRenderer>();
        var malha = new Mesh();
        double baixo = 1e9, alto = -1e9;
        foreach (var r in peles)
        {
            r.BakeMesh(malha, true);
            double de = 1e9, ate = -1e9;
            foreach (var p in malha.vertices) { var q = r.transform.localToWorldMatrix.MultiplyPoint3x4(p); de = Math.Min(de, q.y); ate = Math.Max(ate, q.y); }
            saida.Add(nome + " nivel " + r.name + " altura " + N((ate - de) * 1000) + " mm, vertices " + r.sharedMesh.vertexCount + " triangulos " + r.sharedMesh.triangles.Length / 3 + " materiais " + r.sharedMaterials.Length);
            baixo = Math.Min(baixo, de); alto = Math.Max(alto, ate);
        }
        var lod = go.GetComponent<LODGroup>();
        saida.Add(nome + " lods " + (lod == null ? 0 : lod.lodCount) + (lod == null ? "" : " trocas " + string.Join(" ", lod.GetLODs().Select(l => N(l.screenRelativeTransitionHeight)))));
        saida.Add(nome + " malhas " + peles.Length + " vertices " + peles.Sum(r => r.sharedMesh.vertexCount) + " triangulos " + peles.Sum(r => r.sharedMesh.triangles.Length / 3)
            + " materiais " + peles.SelectMany(r => r.sharedMaterials).Distinct().Count() + " ossos " + peles.Max(r => r.bones.Length) + " avatar " + go.GetComponent<Animator>().avatar.isValid);
        saida.Add(nome + " altura " + N((alto - baixo) * 1000) + " mm, base " + N(baixo * 1000) + " mm");
        var clipes = comp.clipes.ToDictionary(c => c.id);
        var conta = new Comparacao(go.transform, File.ReadAllText("Assets/esperado.txt"));
        foreach (var grupo in conta.linhas.GroupBy(l => l.clipe))
        {
            foreach (var instante in grupo.GroupBy(l => l.t)) { clipes[grupo.Key].clipe.SampleAnimation(go, instante.Key); conta.Somar(instante); }
            saida.Add(nome + " amostra " + grupo.Key + " " + conta.Fechar());
        }
        foreach (var c in comp.clipes)
            foreach (var e in AnimationUtility.GetAnimationEvents(c.clipe).Where(e => e.stringParameter.StartsWith("evento:")))
                saida.Add(nome + " evento " + c.id + " " + e.stringParameter + " t=" + N(e.time) + " de " + N(c.clipe.length));
        UnityEngine.Object.DestroyImmediate(go);
    }
}
`;

/* o que o executável e o editor têm em comum: ler o esperado e medir cada osso, já nos eixos da Unity (X trocado) */
const COMPARACAO_CS = String.raw`using System; using System.Linq; using System.Collections.Generic; using System.Globalization; using UnityEngine;

public sealed class Comparacao
{
    public struct Linha { public string clipe, osso; public float t; public Vector3 p; public Quaternion q; }
    public readonly List<Linha> linhas = new List<Linha>();
    readonly Dictionary<string, Transform> ossos;
    double lugar, giro; int posicoes; string ondeLugar = "-", ondeGiro = "-";

    public Comparacao(Transform raiz, string texto)
    {
        ossos = raiz.GetComponentsInChildren<Transform>().GroupBy(x => x.name).ToDictionary(g => g.Key, g => g.First());
        foreach (var s in texto.Split(new[] { '\n' }, StringSplitOptions.RemoveEmptyEntries))
        {
            var a = s.Split(' ');
            float F(int i) => float.Parse(a[i], CultureInfo.InvariantCulture);
            linhas.Add(new Linha { clipe = a[0], t = F(1), osso = a[2], p = new Vector3(-F(3), F(4), F(5)), q = new Quaternion(F(6), -F(7), -F(8), F(9)) });
        }
    }

    public void Somar(IEnumerable<Linha> instante)
    {
        foreach (var l in instante)
        {
            var o = ossos[l.osso];
            var mm = (o.position - l.p).magnitude * 1000.0;
            var d = Quaternion.Inverse(o.rotation) * l.q;
            var graus = 2 * Math.Atan2(Math.Sqrt((double)d.x * d.x + (double)d.y * d.y + (double)d.z * d.z), Math.Abs((double)d.w)) * 180 / Math.PI;
            posicoes++;
            if (mm > lugar) { lugar = mm; ondeLugar = l.osso + "@" + l.t.ToString("F3", CultureInfo.InvariantCulture); }
            if (graus > giro) { giro = graus; ondeGiro = l.osso + "@" + l.t.ToString("F3", CultureInfo.InvariantCulture); }
        }
    }

    public string Fechar()
    {
        var s = string.Format(CultureInfo.InvariantCulture, "posicoes {0} lugar {1:F4} mm {2} giro {3:F4} graus {4}", posicoes, lugar, ondeLugar, giro, ondeGiro);
        lugar = giro = 0; posicoes = 0; ondeLugar = ondeGiro = "-";
        return s;
    }
}
`;

/* no executável: cada clipe pelo Animator, e depois virar, ler o número do nome do evento, girar e começar o clipe seguinte sem mistura */
const VIRADA_CS = String.raw`using System; using System.IO; using System.Linq; using System.Collections.Generic; using System.Globalization;
using Modelar.Pacote; using UnityEngine;

[DefaultExecutionOrder(1000)]
public sealed class Virada : MonoBehaviour
{
    public GameObject modelo; public RuntimeAnimatorController controlador; public TextAsset esperado;
    readonly List<string> saida = new List<string>();
    Animator animator; PacoteModelar pacote; Transform[] ossos; float graus; bool girou; int quadros;

    static string N(double v) => v.ToString("F4", CultureInfo.InvariantCulture);
    Vector3[] Lugares() => ossos.Select(o => o.position).ToArray();
    static double Maior(Vector3[] a, Vector3[] b) => a.Zip(b, (x, y) => (double)(x - y).magnitude).Max() * 1000;

    Vector3[] Posta(string clipe, float rumo)
    {
        pacote.transform.rotation = Quaternion.Euler(0, rumo, 0);
        animator.Play(clipe, 0, 0); animator.Update(0);
        return Lugares();
    }

    void Start()
    {
        Time.captureDeltaTime = 1f / 60;
        var go = Instantiate(modelo);
        pacote = go.GetComponent<PacoteModelar>();
        animator = go.GetComponent<Animator>();
        animator.runtimeAnimatorController = controlador;
        animator.cullingMode = AnimatorCullingMode.AlwaysAnimate;
        var conta = new Comparacao(go.transform, esperado.text);
        foreach (var grupo in conta.linhas.GroupBy(l => l.clipe))
        {
            var c = pacote.Achar(grupo.Key);
            foreach (var instante in grupo.GroupBy(l => l.t))
            {
                /* o fim do clipe que repete é o começo dele */
                animator.Play(grupo.Key, 0, instante.Key / c.duracao); animator.Update(0);
                conta.Somar(instante);
            }
            saida.Add("jogo amostra " + grupo.Key + " " + conta.Fechar());
        }
        var nomes = new HashSet<string>(conta.linhas.Select(l => l.osso));
        ossos = go.GetComponentsInChildren<Transform>().Where(t => nomes.Contains(t.name)).ToArray();
        pacote.Evento += nome =>
        {
            if (!nome.StartsWith("evento:girou:")) return;
            graus = float.Parse(nome.Substring("evento:girou:".Length), CultureInfo.InvariantCulture);
            girou = true;
        };
        animator.Play("virar", 0, 0); animator.Update(0);
    }

    /* o evento chega depois da avaliação do quadro: a troca é feita aqui, antes de o quadro ser desenhado */
    void LateUpdate()
    {
        quadros++;
        if (!girou)
        {
            if (quadros > 600) { saida.Add("jogo virada o evento girou não chegou"); Sair(1); }
            return;
        }
        var info = animator.GetCurrentAnimatorStateInfo(0);
        var fim = Lugares();
        saida.Add("jogo virada evento no quadro " + quadros + " tempo " + N(info.normalizedTime * info.length) + " de " + N(info.length) + " graus " + N(graus));
        /* +X do arquivo é a esquerda, e na Unity ela é -X: a virada à esquerda é um giro negativo em Y */
        var parado = Posta("parado", 0);
        saida.Add("jogo virada salto ate parado girado " + N(Maior(fim, Posta("parado", -graus))) + " mm");
        saida.Add("jogo virada salto ate parado sem girar " + N(Maior(fim, parado)) + " mm");
        saida.Add("jogo virada salto ate parado girado ao contrario " + N(Maior(fim, Posta("parado", graus))) + " mm");
        var andar = Posta("andar", 0);
        var semVirar = Maior(parado, andar);
        var comVirar = Maior(fim, Posta("andar", -graus));
        saida.Add("jogo virada parado para andar " + N(semVirar) + " mm, virar para andar " + N(comVirar) + " mm");
        Sair(0);
    }

    void Sair(int codigo)
    {
        var a = Environment.GetCommandLineArgs();
        File.WriteAllLines(a[Array.IndexOf(a, "-provaSaida") + 1], saida);
        enabled = false;
        Application.Quit(codigo);
    }
}
`;

export const textoDoEsperado = (robo) => esperado(robo).map((e) => [e.clipe, e.t.toFixed(6), e.osso, ...e.p.map((x) => x.toFixed(7)), ...e.q.map((x) => x.toFixed(7))].join(' ')).join('\n');

export function provarNaUnity(pasta, desenho, levar) {
  const inicio = Date.now(), prova = levar ?? paraAProva(desenho), { robo, id } = prova, raiz = resolve(pasta), jogo = join(raiz, 'projeto'), bons = join(raiz, 'pacotes'), ruins = join(raiz, 'pacotes-ruins');
  for (const d of [bons, ruins]) rmSync(d, { recursive: true, force: true });
  gravarPacote(bons, prova.pacote(prova.niveis));
  const trocados = prova.niveis.map((n) => ({ ...n, saida: { bytes: trocarEixoDoCotovelo(n.saida.bytes, 'z'), movimentos: n.saida.movimentos } }));
  gravarPacote(ruins, prova.pacote(trocados, { id: `${id}-eixo`, classe: `${CLASSE}-eixo` }));
  projeto(jogo);
  escrever(join(jogo, 'Assets/Editor/ProvaDoRobo.cs'), PROVA_CS);
  escrever(join(jogo, 'Assets/Comparacao.cs'), COMPARACAO_CS);
  escrever(join(jogo, 'Assets/Virada.cs'), VIRADA_CS);
  escrever(join(jogo, 'Assets/esperado.txt'), textoDoEsperado(robo));
  const noEditor = join(raiz, 'editor.txt'), noJogo = join(raiz, 'jogo.txt'), exe = join(raiz, 'executavel', 'prova.exe');
  for (const f of [noEditor, noJogo]) rmSync(f, { force: true });
  const status = rodarNaUnity(jogo, 'ProvaDoRobo.Rodar', ['-provaOrigem', bons, '-provaRuim', ruins, '-provaId', id, '-provaSaida', noEditor, '-provaExe', exe]);
  const linhas = existsSync(noEditor) ? readFileSync(noEditor, 'utf8').split(/\r?\n/).filter(Boolean) : [`a prova não rodou; veja ${join(jogo, 'unity.log')}`];
  let statusDoJogo = null;
  if (status === 0) {
    /* spawnSync espera o executável que ele abriu, e o encerra sozinho no tempo esgotado */
    statusDoJogo = spawnSync(exe, ['-batchmode', '-nographics', '-provaSaida', noJogo, '-logFile', join(raiz, 'jogo.log')], { stdio: 'ignore', timeout: 300000 }).status;
    if (existsSync(noJogo)) linhas.push(...readFileSync(noJogo, 'utf8').split(/\r?\n/).filter(Boolean));
    else linhas.push(`o executável não gravou nada; veja ${join(raiz, 'jogo.log')}`);
  }
  const veredito = julgarUnity(linhas, robo, prova.niveis.length);
  return { linhas, status, statusDoJogo, veredito, segundos: (Date.now() - inicio) / 1000 };
}

/** O que passa e o que falha nas linhas da prova: a lista vazia é o arquivo aceito e o trocado recusado. */
export function julgarUnity(linhas, robo, niveis = 1) {
  const falhas = [], clipes = robo.movimentos.map((m) => m.clipe.id);
  const amostras = (prefixo) => linhas.map((l) => new RegExp(`^${prefixo} amostra (\\S+) posicoes (\\d+) lugar (\\S+) mm \\S+ giro (\\S+) graus`).exec(l)).filter(Boolean);
  const passa = (a) => Number(a[3]) <= TOLERANCIA.lugar && Number(a[4]) <= TOLERANCIA.giro;
  for (const origem of ['arquivo', 'jogo']) {
    const a = amostras(origem);
    if (a.length !== clipes.length) falhas.push(`${origem}: ${a.length} de ${clipes.length} clipes medidos`);
    for (const x of a.filter((y) => !passa(y))) falhas.push(`${origem}: ${x[1]} fora do teto, ${x[3]} mm e ${x[4]} graus`);
  }
  if (!amostras('cotovelo-trocado').some((a) => !passa(a))) falhas.push('o arquivo com o eixo do cotovelo trocado não foi recusado');
  const altura = /^arquivo altura (\S+) mm/.exec(linhas.find((l) => l.startsWith('arquivo altura')) ?? '');
  if (!altura || Math.abs(Number(altura[1]) - robo.ficha.altura) > TOLERANCIA.altura) falhas.push(`altura ${altura?.[1] ?? 'não medida'} contra ${robo.ficha.altura} mm`);
  const salto = (nome) => Number(new RegExp(`^jogo virada salto ate ${nome} (\\S+) mm`).exec(linhas.find((l) => l.startsWith(`jogo virada salto ate ${nome} `)) ?? '')?.[1] ?? NaN);
  if (!(salto('parado girado') <= TOLERANCIA.lugar)) falhas.push(`virar e girar dá salto de ${salto('parado girado')} mm`);
  if (!(salto('parado sem girar') > 10)) falhas.push('virar sem girar não aparece como salto');
  if (niveis > 1) {
    const alturas = linhas.map((l) => /^arquivo nivel \S+ altura (\S+) mm/.exec(l)).filter(Boolean).map((a) => Number(a[1]));
    if (alturas.length !== niveis) falhas.push(`${alturas.length} de ${niveis} níveis medidos`);
    for (const a of alturas.filter((x) => !(Math.abs(x - robo.ficha.altura) <= TOLERANCIA.altura))) falhas.push(`altura de um nível ${a} contra ${robo.ficha.altura} mm`);
    if (!linhas.some((l) => l.startsWith(`arquivo lods ${niveis} `))) falhas.push(`o prefab não tem ${niveis} níveis no LODGroup`);
  }
  return falhas;
}

/* ---- o Blender, que só aceita roteiro em Python ---- */
const BLENDER_PY = String.raw`import bpy, sys, json, math
glb, pedido, saida = sys.argv[sys.argv.index('--') + 1:]
pedido = json.load(open(pedido))
bpy.ops.wm.read_factory_settings(use_empty=True)
cena = bpy.context.scene
cena.render.fps = 60
bpy.ops.import_scene.gltf(filepath=glb)
arm = [o for o in cena.objects if o.type == 'ARMATURE'][0]
malhas = [o for o in cena.objects if o.type == 'MESH' and o.find_armature()]
dados = arm.animation_data
for trilha in dados.nla_tracks:
    trilha.mute = True
# a altura no repouso, pela malha já deformada pelos ossos
arm.data.pose_position = 'REST'
bpy.context.view_layer.update()
grafo = bpy.context.evaluated_depsgraph_get()
alturas = []
for o in malhas:
    e = o.evaluated_get(grafo)
    alturas += [(e.matrix_world @ v.co).z for v in e.data.vertices]
arm.data.pose_position = 'POSE'
M = arm.matrix_world
clipes = {}
for clipe, tempos in pedido.items():
    acao = [a for a in bpy.data.actions if a.name == clipe or a.name.startswith(clipe + '_')]
    if not acao:
        continue
    acao = acao[0]
    for pb in arm.pose.bones:
        pb.location = (0, 0, 0)
        pb.rotation_quaternion = (1, 0, 0, 0)
    dados.action = acao
    if hasattr(dados, 'action_slot') and len(acao.slots):
        dados.action_slot = acao.slots[0]
    medidas = []
    for t in tempos:
        f = t * 60
        cena.frame_set(int(math.floor(f)), subframe=f - math.floor(f))
        bpy.context.view_layer.update()
        for pb in arm.pose.bones:
            p = M @ pb.head
            q = (M @ pb.matrix).to_quaternion() @ (M @ pb.bone.matrix_local).to_quaternion().inverted()
            medidas.append({'t': t, 'osso': pb.name, 'p': [p.x, p.z, -p.y], 'q': [q.x, q.z, -q.y, q.w]})
    clipes[clipe] = medidas
json.dump({'versao': bpy.app.version_string, 'ossos': len(arm.pose.bones), 'malhas': len(malhas), 'altura': (max(alturas) - min(alturas)) * 1000, 'clipes': clipes}, open(saida, 'w'))
`;

export function provarNoBlender(pasta, desenho, niveis) {
  const blender = process.env.MODELAR_BLENDER;
  if (!blender) throw new Error('aponte o Blender em MODELAR_BLENDER');
  const raiz = resolve(pasta, 'blender'), py = join(raiz, 'medir.py');
  escrever(py, BLENDER_PY);
  return (niveis ?? paraAProva(desenho).niveis).map(({ nome, robo, saida }) => {
    const arquivo = join(raiz, `${nome}.glb`), pedido = join(raiz, `${nome}.pedido.json`), medido = join(raiz, `${nome}.medido.json`);
    escrever(arquivo, saida.bytes);
    const esperadas = esperado(robo, 30), tempos = {};
    for (const e of esperadas) (tempos[e.clipe] ??= new Set()).add(e.t);
    escrever(pedido, JSON.stringify(Object.fromEntries(Object.entries(tempos).map(([k, v]) => [k, [...v]]))));
    rmSync(medido, { force: true });
    const r = spawnSync(blender, ['-b', '--factory-startup', '--python-exit-code', '1', '--python', py, '--', arquivo, pedido, medido], { encoding: 'utf8', timeout: 600000 });
    if (!existsSync(medido)) throw new Error(`o Blender não mediu: ${(r.stdout ?? '').slice(-1500)}${(r.stderr ?? '').slice(-1500)}`);
    const m = JSON.parse(readFileSync(medido, 'utf8'));
    const por = Object.fromEntries(Object.entries(m.clipes).map(([k, l]) => [k, new Map(l.map((x) => [`${x.t}|${x.osso}`, x]))]));
    let lugar = 0, giro = 0;
    for (const e of esperadas) {
      const x = por[e.clipe]?.get(`${e.t}|${e.osso}`);
      lugar = Math.max(lugar, x ? Math.hypot(...x.p.map((v, k) => v - e.p[k])) * 1000 : Infinity);
      giro = Math.max(giro, x ? anguloEntreGiros(unit(x.q), e.q) : 180);
    }
    return { nivel: nome, versao: m.versao, clipes: Object.keys(m.clipes).length, ossos: m.ossos, malhas: m.malhas, altura: m.altura, erroDaAltura: Math.abs(m.altura - robo.ficha.altura), posicoes: esperadas.length, lugar, giro };
  });
}

export async function rodar(todos) {
  const [ficha, [comando, ...argumentos]] = fichaPedida(todos);
  const desenho = argumentos.find((a) => a.startsWith('--desenho='))?.slice(10), resto = argumentos.filter((a) => !a.startsWith('--'));
  if (desenho && !DESENHOS[desenho]) { console.error(`desenho "${desenho}" não existe; há ${Object.keys(DESENHOS).join(', ')}`); return 1; }
  const pasta = resto[0] ?? 'tmp/movimento/robo-jogo';
  const conferido = async (id) => { const c = await conferir(join(pasta, 'pacotes', id)); console.log(`pacote conferido: ${c.ok ? 'sem problema' : c.problemas.map((p) => p.mensagem).join('; ')}`); return c.ok; };
  const conferidoNoArquivo = (bytes, robo) => {
    const c = conferirArquivo(bytes, robo);
    console.log(`conferência: ${c.posicoes} posições, lugar ${c.lugar.mm.toFixed(4)} mm, giro ${c.giro.graus.toFixed(4)} graus, ${c.recusas.join('; ') || 'sem recusa'}`);
    for (const eixo of ['z', 'y']) console.log(`cotovelo trocado para ${eixo}: ${conferirArquivo(trocarEixoDoCotovelo(bytes, eixo), robo).recusas.join('; ') || 'PASSOU'}`);
    return !c.recusas.length;
  };
  if (comando === 'gravar' && desenho) {
    const { robo, saida, pacote } = gravar(pasta, resto[1], desenho);
    const nivel = pacote.arquivos.get(`${ID}/modelo.perto.glb`), custo = pecasPorCusto(robo);
    const ok = await conferido(ID);
    console.log(`arquivo: ${JSON.stringify(contagens(saida.bytes))}`);
    console.log(`pacote, nível de perto: ${JSON.stringify(contagens(nivel))}; clipes comuns ${pacote.arquivos.get(`comum/${CLASSE}/clipes.glb`).length} bytes`);
    console.log(`motores ${JSON.stringify(custo.motores)}, carcaças e resto ${JSON.stringify(custo.resto)}`);
    console.log(`com chanfro: ${custo.chanfradas.join(', ')}`);
    console.log(`maiores: ${custo.maiores.map((q) => `${q.nome} ${q.vertices}v ${q.triangulos}t`).join('; ')}`);
    return conferidoNoArquivo(saida.bytes, robo) && ok ? 0 : 1;
  }
  if (comando === 'gravar') {
    const { niveis, pacote, id } = gravarNiveis(pasta, resto[1] ?? ficha);
    let ok = await conferido(id);
    for (const n of medirPacote(pacote, id)) { console.log(`nível ${n.nome}: ${JSON.stringify(n.medida)}; ${n.acima.join('; ') || 'dentro dos tetos do plano'}`); ok &&= !n.acima.length; }
    console.log(`clipes comuns: ${pacote.arquivos.get(`comum/${CLASSE}/clipes.glb`).length} bytes`);
    for (const n of niveis) { console.log(`arquivo ${n.nome}: ${JSON.stringify(contagens(n.saida.bytes))}`); ok = conferidoNoArquivo(n.saida.bytes, n.robo) && ok; }
    const [perto, longe] = niveis.map((n) => n.robo), variam = [perto, longe].flatMap((r) => variacoesNoCurso(folgasNoCurso(r)));
    const contorno = argumentos.includes('--varredura') ? varrerContorno(perto, longe) : contornoEntreNiveis(perto, longe);
    console.log(`contorno entre níveis: ${contorno.pontos.toFixed(2)} ponto(s) da tela (${contorno.onde}), teto ${PONTOS_DE_TELA}`);
    console.log(`folga das faces planas: ${variam.length} que variam no curso das juntas`);
    return ok && contorno.pontos <= PONTOS_DE_TELA && !variam.length ? 0 : 1;
  }
  if (comando === 'realista') {
    const { robo, saida, arquivo } = gravarRealista(pasta, ficha);
    console.log(`${arquivo}: ${JSON.stringify(contagens(saida.bytes))}`);
    return conferidoNoArquivo(saida.bytes, robo) ? 0 : 1;
  }
  if (comando === 'principal') {
    const { robo, saida, arquivo } = gravarPrincipal(pasta, ficha);
    console.log(`${arquivo}: ${JSON.stringify(contagens(saida.bytes))}`);
    try { empacotarRobo(saida); console.log('o pacote aceita no perfil computador'); } catch (e) { console.log(`o pacote recusa: ${e.message}`); }
    return conferidoNoArquivo(saida.bytes, robo) ? 0 : 1;
  }
  if (comando === 'unity') {
    const r = provarNaUnity(resto[0] ?? join(tmpdir(), 'modelar-prova-robo'), desenho);
    console.log(r.linhas.join('\n'));
    console.log(`Unity ${r.status}, executável ${r.statusDoJogo}, ${r.segundos.toFixed(0)} s; ${r.veredito.join('; ') || 'aceito'}`);
    return r.veredito.length ? 1 : 0;
  }
  if (comando === 'blender') {
    const principal = resto[0] === 'principal';
    const r = principal ? provarNoBlender(resto[1] ?? 'tmp/movimento/robo-jogo', undefined, principalAProva()) : provarNoBlender(pasta, desenho);
    for (const n of r) console.log(JSON.stringify(n));
    return r.every((n) => n.lugar <= TOLERANCIA.lugar && n.giro <= TOLERANCIA.giro && n.erroDaAltura <= TOLERANCIA.altura) ? 0 : 1;
  }
  console.error(`comando desconhecido "${comando ?? ''}"; aceitos: gravar, realista, principal, unity, blender`);
  return 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) process.exitCode = await rodar(process.argv.slice(2));
