// Do pacote já conferido e importado ao prefab: esqueleto único com as malhas de todos os níveis, LODGroup, avatar, clipes com repetição e
// eventos, limites medidos nos clipes e os pontos declarados. Atualizar edita o mesmo prefab: o que existia continua sendo o mesmo objeto.
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using UnityEditor;
using UnityEditor.Animations;
using UnityEngine;

namespace Modelar.Pacote.Editor
{
    internal static class Montador
    {
        static Dictionary<string, object> O(object v) => Pacote.Objeto(v);
        static List<object> L(object v) => Pacote.Lista(v);
        static object C(Dictionary<string, object> o, string k) => Pacote.Campo(o, k);
        static string S(Dictionary<string, object> o, string k) => C(o, k) as string;
        static float F(object v) => (float)(double)v;
        // o glTF é destro e a Unity, canhota: o importador nega o X
        static Vector3 Ponto(object v) { var l = L(v); return new Vector3(-F(l[0]), F(l[1]), F(l[2])); }
        static Quaternion Giro(object v) { var l = L(v); return new Quaternion(F(l[0]), -F(l[1]), -F(l[2]), F(l[3])); }

        static T Gravar<T>(T novo, string caminho) where T : UnityEngine.Object
        {
            novo.name = Path.GetFileNameWithoutExtension(caminho);
            var antigo = AssetDatabase.LoadAssetAtPath<T>(caminho);
            if (antigo == null) { AssetDatabase.CreateAsset(novo, caminho); AssetDatabase.SaveAssetIfDirty(novo); return novo; }
            // o conteúdo muda e o guid fica
            EditorUtility.CopySerialized(novo, antigo);
            EditorUtility.SetDirty(antigo);
            AssetDatabase.SaveAssetIfDirty(antigo);
            return antigo;
        }

        static void GarantirPasta(string pasta)
        {
            if (Directory.Exists(pasta) && AssetDatabase.IsValidFolder(pasta)) return;
            Directory.CreateDirectory(pasta);
            AssetDatabase.Refresh(ImportAssetOptions.ForceSynchronousImport);
        }

        // O glTFast segue sem o que não conseguiu ler e só anota no .meta. Sem o módulo de imagem, o objeto entraria sem pintura.
        static void ConferirImportacao(Pacote p)
        {
            foreach (var caminho in p.destinos.Values.Where(c => c.EndsWith(".glb", StringComparison.Ordinal)).OrderBy(c => c, StringComparer.Ordinal))
            {
                if (OQueFaltou(caminho) == null) continue;
                // o que está anotado pode ser de antes de o projeto ter o que faltava
                AssetDatabase.ImportAsset(caminho, ImportAssetOptions.ForceSynchronousImport | ImportAssetOptions.ForceUpdate);
                var falta = OQueFaltou(caminho);
                if (falta != null) throw new Recusa("o importador não leu '" + caminho + "' inteiro: " + falta);
            }
        }

        static string OQueFaltou(string caminho)
        {
            var importador = AssetImporter.GetAtPath(caminho);
            var itens = importador == null ? null : new SerializedObject(importador).FindProperty("reportItems");
            if (itens == null) return "quem importa .glb neste projeto não é o glTFast. Deixe com.unity.cloud.gltfast como importador e instale de novo.";
            for (var i = 0; i < itens.arraySize; i++)
            {
                var item = itens.GetArrayElementAtIndex(i);
                var tipo = (LogType)item.FindPropertyRelative("type").intValue;
                if (tipo != LogType.Error && tipo != LogType.Exception) continue;
                var c = item.FindPropertyRelative("code");
                var codigo = c.enumValueIndex >= 0 ? c.enumNames[c.enumValueIndex] : c.intValue.ToString(CultureInfo.InvariantCulture);
                var mensagens = item.FindPropertyRelative("messages");
                var texto = string.Join(" ", Enumerable.Range(0, mensagens.arraySize).Select(k => mensagens.GetArrayElementAtIndex(k).stringValue));
                return "o glTFast registrou " + codigo + (texto == "" ? "" : " (" + texto + ")") + (codigo == "ImageConversionNotEnabled"
                    ? ". Ative os módulos Image Conversion e Unity Web Request Texture no Package Manager e instale de novo."
                    : ". Veja o inspetor do arquivo.");
            }
            return ImagemQueFaltou(caminho);
        }

        // cada imagem que um material do .glb usa tem de estar numa textura do material importado, do mesmo tamanho
        static string ImagemQueFaltou(string caminho)
        {
            var bytes = File.ReadAllBytes(caminho);
            var fim = 20 + BitConverter.ToInt32(bytes, 12);
            var json = O(Json.Ler(System.Text.Encoding.UTF8.GetString(bytes, 20, fim - 20)));
            var materiais = L(C(json, "materials")).Select(O).ToList();
            if (materiais.Count == 0) return null;
            var importados = AssetDatabase.LoadAllAssetsAtPath(caminho).OfType<Material>().ToList();
            int N(object v) => v == null ? 0 : (int)(double)v;
            foreach (var material in materiais)
            {
                var pbr = O(C(material, "pbrMetallicRoughness"));
                var esperadas = new[] { C(pbr, "baseColorTexture"), C(pbr, "metallicRoughnessTexture"), C(material, "normalTexture"), C(material, "occlusionTexture"), C(material, "emissiveTexture") }
                    .Where(x => x != null).Select(x => C(O(L(C(json, "textures"))[N(C(O(x), "index"))]), "source")).Where(x => x != null).Select(N).Distinct()
                    .Select(i =>
                    {
                        var vista = O(L(C(json, "bufferViews"))[N(C(O(L(C(json, "images"))[i]), "bufferView"))]);
                        // o bloco binário começa depois do cabeçalho de 8 bytes dele
                        return Tamanho(bytes, fim + 8 + N(C(vista, "byteOffset")));
                    }).ToList();
                if (esperadas.Count == 0) continue;
                var nome = S(material, "name");
                var m = importados.FirstOrDefault(x => x.name == nome);
                if (m == null) return "o material '" + nome + "' não foi importado.";
                var tem = m.GetTexturePropertyNameIDs().Select(m.GetTexture).Where(t => t != null).Distinct().Select(t => t.width + " por " + t.height).ToList();
                foreach (var g in esperadas.GroupBy(x => x))
                    if (tem.Count(x => x == g.Key) < g.Count())
                        return "o material '" + nome + "' ficou sem a imagem de " + g.Key + (tem.Count == 0 ? "" : " (tem " + string.Join(", ", tem) + ")") + ". Veja o inspetor do arquivo.";
            }
            return null;
        }

        // largura e altura de um PNG ou de um JPEG
        static string Tamanho(byte[] b, int i)
        {
            int Dois(int k) => b[k] << 8 | b[k + 1];
            if (b[i] == 0x89) return (Dois(i + 16) << 16 | Dois(i + 18)) + " por " + (Dois(i + 20) << 16 | Dois(i + 22));
            for (var k = i + 2; k + 9 < b.Length; k += 2 + Dois(k + 2))
                if (b[k + 1] >= 0xC0 && b[k + 1] <= 0xCF && b[k + 1] != 0xC4 && b[k + 1] != 0xC8 && b[k + 1] != 0xCC) return Dois(k + 7) + " por " + Dois(k + 5);
            return "tamanho desconhecido";
        }

        public static void Montar(Pacote p, Alvos a, Registro registro, List<string> avisos, bool removerOssos)
        {
            ConferirImportacao(p);
            GarantirPasta(a.pasta);
            GarantirPasta(Path.GetDirectoryName(a.prefab).Replace('\\', '/'));
            var niveis = L(C(p.manifesto, "niveis")).Select(O).ToList();
            var modelos = niveis.Select(n =>
            {
                var caminho = a.pastaDoPacote + "/" + S(n, "arquivo");
                var m = AssetDatabase.LoadAssetAtPath<GameObject>(caminho);
                if (m == null) throw new Recusa("o glTFast não importou '" + caminho + "'. Instale com.unity.cloud.gltfast e remonte, ou monte o pacote de novo.");
                return m;
            }).ToList();

            var existe = File.Exists(a.prefab);
            var raiz = existe ? PrefabUtility.LoadPrefabContents(a.prefab) : new GameObject(p.id);
            try
            {
                var comp = raiz.GetComponent<PacoteModelar>();
                if (comp == null) comp = raiz.AddComponent<PacoteModelar>();
                comp.id = p.id;
                comp.versao = p.versao;

                var antes = registro?.manifesto;
                var porNome = Hierarquia(raiz, comp, p, antes, modelos, removerOssos, avisos);
                RenomearNiveis(comp, p, antes, avisos);
                Malhas(raiz, comp, a, niveis, modelos, porNome);
                Pontos(comp, p, porNome, avisos);
                Dados(comp, p);
                var clipes = Clipes(comp, p, a);
                Avatar(raiz, comp, p, a, porNome, avisos);
                Limites(raiz, comp, clipes, porNome, p);
                // depois dos limites, para o tamanho do grupo ser o mesmo na primeira vez e nas seguintes
                Niveis(raiz, comp, p, niveis, avisos);
                PrefabUtility.SaveAsPrefabAsset(raiz, a.prefab, out var gravou);
                if (!gravou) throw new Recusa("a Unity não gravou " + a.prefab + ". Veja o Console e corrija o prefab.");
                ControladorDeTeste(a.controlador, clipes);
            }
            finally
            {
                if (existe) PrefabUtility.UnloadPrefabContents(raiz); else UnityEngine.Object.DestroyImmediate(raiz);
            }
        }

        // o nome que a tabela dá a um nó, dito como `nome` ou `nível/nome`
        static string NovoNome(Pacote p, Dictionary<string, object> antes, string nome)
        {
            var chaves = new[] { nome }.Concat(L(C(antes, "niveis")).Select(O).Select(n => S(n, "nome") + "/" + nome));
            foreach (var grupo in new[] { "nos", "ossos" })
                foreach (var chave in chaves)
                {
                    var novo = Pacote.Destino(p.manifesto, grupo, chave, out var achou);
                    if (achou && novo != null) return novo.Substring(novo.IndexOf('/') + 1);
                }
            return null;
        }

        // a malha de outro nível se chama `nó@nível`: acompanha o nó e o nível que a tabela renomeia
        static void RenomearNiveis(PacoteModelar comp, Pacote p, Dictionary<string, object> antes, List<string> avisos)
        {
            foreach (var r in comp.renderizadores.Where(r => r != null && r.name.Contains("@")))
            {
                var corte = r.name.LastIndexOf('@');
                string no = r.name.Substring(0, corte), nivel = r.name.Substring(corte + 1);
                var nivelNovo = Pacote.Destino(p.manifesto, "niveis", nivel, out var achou);
                var nome = (NovoNome(p, antes, no) ?? no) + "@" + (achou && nivelNovo != null ? nivelNovo : nivel);
                if (nome == r.name) continue;
                avisos.Add("'" + r.name + "' passou a se chamar '" + nome + "'");
                r.gameObject.name = nome;
            }
        }

        // chave de cada transformação do modelo: o nome, ou o pai e o nome quando o importador repete
        // Com um nó só, o importador o junta na raiz do modelo: a raiz com malha conta como nó, com o nome que o manifesto dá a ele.
        static List<(string chave, Transform no, string pai)> Nos(Transform raiz, string nomeDaRaiz)
        {
            var junta = raiz.GetComponent<Renderer>() != null;
            var todos = raiz.GetComponentsInChildren<Transform>(true).Where(t => junta || t != raiz).ToList();
            string Nome(Transform t) => t == raiz ? nomeDaRaiz : t.name;
            var repetidos = new HashSet<string>(todos.GroupBy(Nome).Where(g => g.Count() > 1).Select(g => g.Key));
            string Chave(Transform t) => t == raiz ? (junta ? nomeDaRaiz : null) : repetidos.Contains(Nome(t)) ? Chave(t.parent) + "/" + Nome(t) : Nome(t);
            return todos.Select(t => (Chave(t), t, t == raiz ? null : Chave(t.parent))).ToList();
        }

        static string NomeDaRaiz(Dictionary<string, object> nivel) => L(C(nivel, "nos")).Select(O).Where(x => C(x, "pai") == null).Select(x => S(x, "nome")).First();

        static Dictionary<string, Transform> Hierarquia(GameObject raiz, PacoteModelar comp, Pacote p, Dictionary<string, object> antes, List<GameObject> modelos, bool removerOssos, List<string> avisos)
        {
            var nossos = new Dictionary<string, Transform>();
            for (var i = 0; i < comp.nos.Count; i++)
                if (comp.nos[i] != null) nossos[comp.chaves[i]] = comp.nos[i];

            // renomear pela tabela mantém o objeto, e com ele o que o jogo pendurou
            foreach (var chave in nossos.Keys.ToList())
            {
                var curto = NovoNome(p, antes, chave);
                if (curto == null || nossos.ContainsKey(curto)) continue;
                var t = nossos[chave];
                nossos.Remove(chave);
                t.name = curto;
                nossos[curto] = t;
                avisos.Add("'" + chave + "' passou a se chamar '" + curto + "'");
            }

            var modelo = Nos(modelos[0].transform, NomeDaRaiz(L(C(p.manifesto, "niveis")).Select(O).First()));
            var feitos = new Dictionary<string, Transform>();
            foreach (var (chave, no, pai) in modelo)
            {
                var paiNosso = pai == null ? raiz.transform : feitos[pai];
                var nome = chave.Substring(chave.LastIndexOf('/') + 1);
                if (!nossos.TryGetValue(chave, out var t)) t = new GameObject(nome).transform;
                if (t.parent != paiNosso) t.SetParent(paiNosso, false);
                t.localPosition = no.localPosition;
                t.localRotation = no.localRotation;
                t.localScale = no.localScale;
                feitos[chave] = t;
            }

            var ossos = new HashSet<string>(L(C(O(C(antes, "esqueleto")), "ossos")).Select(o => S(O(o), "nome")));
            var atuais = new HashSet<string>(L(C(O(C(p.manifesto, "esqueleto")), "ossos")).Select(o => S(O(o), "nome")));
            var foraDoPacote = new HashSet<string>(ossos.Where(o => !atuais.Contains(o)));
            // um renderizador que o instalador não pôs é do jogo, mesmo num objeto nosso
            bool DoJogo(Component c) => !(c is Transform) && !(c is Renderer r && comp.renderizadores.Contains(r)) && !(c is MeshFilter f && comp.renderizadores.Contains(f.GetComponent<Renderer>())) && !comp.pontos.Contains(c.gameObject);
            foreach (var par in nossos.OrderByDescending(x => x.Value == null ? 0 : x.Value.GetComponentsInParent<Transform>(true).Length).ToList())
            {
                if (feitos.ContainsKey(par.Key) || par.Value == null) continue;
                var t = par.Value;
                var eraOsso = foraDoPacote.Contains(par.Key) || !atuais.Contains(par.Key) && comp.ossosGuardados.Contains(par.Key);
                var temDoJogo = t.GetComponentsInChildren<Component>(true).Any(DoJogo)
                    || t.GetComponentsInChildren<Transform>(true).Any(x => x != t && !comp.nos.Contains(x) && !comp.pontos.Contains(x.gameObject) && !comp.renderizadores.Any(r => r != null && r.transform == x));
                if (eraOsso && !removerOssos)
                {
                    avisos.Add("o osso '" + par.Key + "' saiu do pacote e continua no prefab; para tirá-lo, instale com -modelarRemoverOssos");
                    feitos[par.Key] = t;
                    if (!comp.ossosGuardados.Contains(par.Key)) comp.ossosGuardados.Add(par.Key);
                }
                else if (temDoJogo || t.childCount > 0 && feitos.Values.Any(f => f != null && f.IsChildOf(t)))
                {
                    avisos.Add("'" + par.Key + "' saiu do pacote e ficou no prefab, porque o jogo pôs algo nele");
                    feitos[par.Key] = t;
                }
                else UnityEngine.Object.DestroyImmediate(t.gameObject);
            }
            comp.ossosGuardados.RemoveAll(o => atuais.Contains(o) || !feitos.ContainsKey(o));
            comp.chaves = feitos.Keys.ToList();
            comp.nos = feitos.Values.ToList();
            return feitos;
        }

        static bool DoPacote(Material m, Alvos a)
        {
            if (m == null) return true;
            var c = AssetDatabase.GetAssetPath(m);
            return c.StartsWith(a.pastaDoPacote + "/", StringComparison.Ordinal) || c.StartsWith(Instalador.Pacotes + "/", StringComparison.Ordinal);
        }

        static void Malhas(GameObject raiz, PacoteModelar comp, Alvos a, List<Dictionary<string, object>> niveis, List<GameObject> modelos, Dictionary<string, Transform> porNome)
        {
            var usados = new List<Renderer>();
            for (var n = 0; n < niveis.Count; n++)
            {
                var nivel = S(niveis[n], "nome");
                foreach (var (chave, no, pai) in Nos(modelos[n].transform, NomeDaRaiz(niveis[n])))
                {
                    var origem = no.GetComponent<Renderer>();
                    if (origem == null) continue;
                    Transform destino;
                    if (n == 0) destino = porNome[chave];
                    else
                    {
                        // a malha de outro nível fica num objeto irmão e usa os mesmos ossos
                        var nome = chave.Substring(chave.LastIndexOf('/') + 1) + "@" + nivel;
                        var paiNosso = pai != null && porNome.TryGetValue(pai, out var achado) ? achado : raiz.transform;
                        destino = comp.renderizadores.Where(r => r != null && r.name == nome).Select(r => r.transform).FirstOrDefault();
                        if (destino == null) destino = new GameObject(nome).transform;
                        if (destino.parent != paiNosso) destino.SetParent(paiNosso, false);
                        destino.localPosition = no.localPosition;
                        destino.localRotation = no.localRotation;
                        destino.localScale = no.localScale;
                    }
                    Renderer meu;
                    if (origem is SkinnedMeshRenderer pele)
                    {
                        var r = destino.GetComponent<SkinnedMeshRenderer>();
                        if (r == null) r = destino.gameObject.AddComponent<SkinnedMeshRenderer>();
                        Transform Osso(Transform b) => porNome.TryGetValue(b.name, out var t) ? t : throw new Recusa("o nível '" + nivel + "' usa o osso '" + b.name + "', que o nível principal não tem. Monte o pacote de novo.");
                        r.sharedMesh = pele.sharedMesh;
                        r.bones = pele.bones.Select(Osso).ToArray();
                        r.rootBone = pele.rootBone != null ? Osso(pele.rootBone) : r.bones[0];
                        meu = r;
                    }
                    else
                    {
                        var f = destino.GetComponent<MeshFilter>();
                        if (f == null) f = destino.gameObject.AddComponent<MeshFilter>();
                        f.sharedMesh = no.GetComponent<MeshFilter>().sharedMesh;
                        var r = destino.GetComponent<MeshRenderer>();
                        if (r == null) r = destino.gameObject.AddComponent<MeshRenderer>();
                        meu = r;
                    }
                    // material que o jogo trocou pelo dele continua
                    var atuais = meu.sharedMaterials;
                    if (atuais.Length != origem.sharedMaterials.Length || atuais.All(m => DoPacote(m, a))) meu.sharedMaterials = origem.sharedMaterials;
                    usados.Add(meu);
                }
            }
            foreach (var r in comp.renderizadores)
            {
                if (r == null || usados.Contains(r)) continue;
                var t = r.gameObject;
                if (!comp.nos.Contains(t.transform) && t.transform.childCount == 0 && t.GetComponents<Component>().All(c => c is Transform || c == r || c is MeshFilter)) UnityEngine.Object.DestroyImmediate(t);
                else { var f = t.GetComponent<MeshFilter>(); UnityEngine.Object.DestroyImmediate(r); if (f != null) UnityEngine.Object.DestroyImmediate(f); }
            }
            comp.renderizadores = usados;
        }

        static bool Perto(float x, float y) => Mathf.Abs(x - y) <= 1e-4f * Mathf.Max(1f, Mathf.Abs(x));

        // o grupo é nosso só se o instalador o criou, e cada valor é trocado só enquanto é o que ele gravou
        static void Niveis(GameObject raiz, PacoteModelar comp, Pacote p, List<Dictionary<string, object>> niveis, List<string> avisos)
        {
            var grupo = raiz.GetComponent<LODGroup>();
            var nomes = niveis.Select(n => S(n, "nome")).ToList();
            List<Renderer> Nossos(int i) => comp.renderizadores.Where(r => i == 0 ? !r.name.Contains("@") : r.name.EndsWith("@" + nomes[i], StringComparison.Ordinal)).ToList();
            // sem grupo nosso, os níveis a mais ficariam um sobre o outro
            void SoOPrincipal(string porque)
            {
                for (var i = 1; i < nomes.Count; i++) foreach (var r in Nossos(i)) r.enabled = false;
                if (nomes.Count > 1) avisos.Add(porque + "; as malhas dos outros níveis ficam desligadas");
            }

            if (grupo == null && comp.criouLod) { SoOPrincipal("o jogo tirou o LODGroup do pacote"); return; }
            if (grupo != null && !comp.criouLod) { SoOPrincipal("o LODGroup é do jogo e não foi mexido"); return; }
            // com um nível só não há o que alternar, e a fração dele faria o corpo sumir
            if (niveis.Count < 2)
            {
                if (grupo == null) return;
                if (grupo.GetLODs().SelectMany(l => l.renderers).Any(r => r != null && !comp.renderizadores.Contains(r))) { avisos.Add("o LODGroup ficou, porque o jogo pôs malha nele"); return; }
                UnityEngine.Object.DestroyImmediate(grupo);
                comp.criouLod = false;
                comp.lodNiveis.Clear();
                comp.lodAlturas.Clear();
                return;
            }
            var novo = grupo == null;
            if (novo) grupo = raiz.AddComponent<LODGroup>();
            var antigos = novo ? new LOD[0] : grupo.GetLODs();
            var lods = new LOD[niveis.Count];
            var gravar = new float[niveis.Count];
            for (var i = 0; i < niveis.Count; i++)
            {
                var doPacote = F(C(niveis[i], "fracaoDaTela"));
                // o nível é o mesmo pelo nome, seguindo a tabela
                var j = comp.lodNiveis.FindIndex(n => n == nomes[i] || Pacote.Destino(p.manifesto, "niveis", n, out _) == nomes[i]);
                var antigo = j >= 0 && j < antigos.Length ? antigos[j] : (LOD?)null;
                var altura = doPacote;
                if (antigo is LOD l && !Perto(l.screenRelativeTransitionHeight, comp.lodAlturas[j]))
                {
                    altura = l.screenRelativeTransitionHeight;
                    avisos.Add("a distância do nível '" + nomes[i] + "' é a do jogo e ficou");
                    gravar[i] = comp.lodAlturas[j];
                }
                else gravar[i] = doPacote;
                var doJogo = antigo is LOD a ? a.renderers.Where(r => r != null && !comp.renderizadores.Contains(r)) : Enumerable.Empty<Renderer>();
                lods[i] = new LOD(altura, Nossos(i).Concat(doJogo).ToArray()) { fadeTransitionWidth = antigo?.fadeTransitionWidth ?? 0 };
            }
            for (var i = 1; i < lods.Length; i++)
                if (!(lods[i].screenRelativeTransitionHeight < lods[i - 1].screenRelativeTransitionHeight))
                    throw new Recusa("as distâncias que o jogo pôs no LODGroup não cabem com as do pacote no nível '" + nomes[i] + "'. Ajuste o LODGroup e instale de novo.");
            var tamanhoDoJogo = !novo && !Perto(grupo.size, comp.lodTamanho);
            var (tamanho, centro) = (grupo.size, grupo.localReferencePoint);
            grupo.SetLODs(lods);
            if (tamanhoDoJogo) { grupo.size = tamanho; grupo.localReferencePoint = centro; }
            else { grupo.RecalculateBounds(); comp.lodTamanho = grupo.size; }
            comp.criouLod = true;
            comp.lodNiveis = nomes;
            comp.lodAlturas = gravar.ToList();
        }

        static string Numeros(params float[] v) => string.Join(" ", v.Select(x => x.ToString("R", CultureInfo.InvariantCulture)));
        static bool Iguais(string x, string y)
        {
            var a = x.Split(' ');
            var b = y.Split(' ');
            return a.Length == b.Length && a.Zip(b, (m, n) => Perto(float.Parse(m, CultureInfo.InvariantCulture), float.Parse(n, CultureInfo.InvariantCulture))).All(v => v);
        }
        static string Lido(GameObject g)
        {
            var t = g.transform;
            var c = g.GetComponent<Collider>();
            var m = c is SphereCollider e ? Numeros(e.radius) : c is CapsuleCollider k ? Numeros(k.radius, k.height) : c is BoxCollider b ? Numeros(b.size.x, b.size.y, b.size.z) : "";
            var q = t.localRotation;
            return (Numeros(t.localPosition.x, t.localPosition.y, t.localPosition.z, q.x, q.y, q.z, q.w) + " " + m).TrimEnd();
        }

        // encaixe e colisor são o mesmo objeto pelo id; o que o jogo mudou neles fica
        static void Pontos(PacoteModelar comp, Pacote p, Dictionary<string, Transform> porNome, List<string> avisos)
        {
            var antigos = comp.pontos.Where(g => g != null).ToDictionary(g => g.name, g => g);
            var gravados = comp.gravados.Select(x => x.Split(new[] { '=' }, 2)).ToDictionary(x => x[0], x => x[1]);
            var novos = new List<GameObject>();
            comp.gravados = new List<string>();
            void Um(string nome, Dictionary<string, object> d, Action<GameObject> forma)
            {
                var existia = antigos.TryGetValue(nome, out var g);
                if (!existia) g = new GameObject(nome);
                novos.Add(g);
                var osso = porNome[S(d, "osso")];
                var doJogo = existia && gravados.TryGetValue(nome, out var antes) && !Iguais(Lido(g), antes);
                if (g.transform.parent != osso) g.transform.SetParent(osso, false);
                if (doJogo) { avisos.Add("'" + nome + "' foi mudado pelo jogo e ficou como está"); comp.gravados.Add(nome + "=" + gravados[nome]); return; }
                g.transform.localPosition = Ponto(C(d, "posicao"));
                g.transform.localRotation = Giro(C(d, "giro"));
                forma?.Invoke(g);
                comp.gravados.Add(nome + "=" + Lido(g));
            }
            foreach (var e in L(C(p.manifesto, "encaixes")).Select(O)) Um("encaixe:" + S(e, "id"), e, null);
            foreach (var c in L(C(p.manifesto, "colisores")).Select(O))
                Um("colisor:" + S(c, "id"), c, g =>
                {
                    var forma = S(c, "forma");
                    var m = L(C(c, "medidas")).Select(F).ToArray();
                    var tipo = forma == "esfera" ? typeof(SphereCollider) : forma == "capsula" ? typeof(CapsuleCollider) : typeof(BoxCollider);
                    var antigo = g.GetComponent<Collider>();
                    var gatilho = antigo != null && antigo.isTrigger;
                    if (antigo != null && antigo.GetType() != tipo) { UnityEngine.Object.DestroyImmediate(antigo); antigo = null; }
                    var feito = antigo != null ? antigo : (Collider)g.AddComponent(tipo);
                    feito.isTrigger = gatilho;
                    if (feito is SphereCollider e) e.radius = m[0];
                    else if (feito is CapsuleCollider k) { k.radius = m[0]; k.height = m[1]; k.direction = 1; }
                    else ((BoxCollider)feito).size = new Vector3(m[0], m[1], m[2]);
                });
            foreach (var g in antigos.Values.Where(g => !novos.Contains(g)))
            {
                var mexido = g.layer != 0 || !g.CompareTag("Untagged") || g.GetComponents<Collider>().Any(c => c.isTrigger);
                if (!mexido && g.transform.childCount == 0 && g.GetComponents<Component>().All(c => c is Transform || c is Collider)) UnityEngine.Object.DestroyImmediate(g);
                else { avisos.Add("'" + g.name + "' saiu do pacote e ficou no prefab, porque o jogo mexeu nele"); novos.Add(g); }
            }
            comp.pontos = novos;
        }

        static void Dados(PacoteModelar comp, Pacote p)
        {
            var d = O(C(p.manifesto, "dados"));
            comp.temDados = d != null;
            comp.altura = C(d, "altura") is double a ? (float)a : 0;
            comp.raio = C(d, "raio") is double r ? (float)r : 0;
            comp.centroDeMassa = C(d, "centroDeMassa") != null ? Ponto(C(d, "centroDeMassa")) : Vector3.zero;
            comp.olhos = C(d, "olhos") != null ? Ponto(C(d, "olhos")) : Vector3.zero;
        }

        static List<AnimationClip> Clipes(PacoteModelar comp, Pacote p, Alvos alvos)
        {
            var declarados = L(C(p.manifesto, "clipes")).Select(O).ToList();
            var prontos = new List<AnimationClip>();
            comp.clipes = new List<PacoteModelar.Clipe>();
            if (declarados.Count == 0) return prontos;
            var origem = p.destinos["comum/" + p.classe + "/clipes.glb"];
            var importados = AssetDatabase.LoadAllAssetsAtPath(origem).OfType<AnimationClip>().ToDictionary(c => c.name);

            // o clipe renomeado guarda o guid que o controlador do jogo usa
            foreach (var (de, para) in alvos.renomear)
            {
                if (!File.Exists(de)) continue;
                var erro = AssetDatabase.RenameAsset(de, Path.GetFileNameWithoutExtension(para));
                if (!string.IsNullOrEmpty(erro)) throw new Recusa("não foi possível renomear '" + de + "': " + erro);
            }

            foreach (var c in declarados)
            {
                var id = S(c, "id");
                if (!importados.TryGetValue(id, out var lido)) throw new Recusa("o glTFast não importou o clipe '" + id + "' de clipes.glb. Confira se o importador está em Mecanim e remonte.");
                var novo = UnityEngine.Object.Instantiate(lido);
                novo.legacy = false;
                var repete = (bool)C(c, "repete");
                var duracao = F(C(c, "duracao"));
                var ajustes = AnimationUtility.GetAnimationClipSettings(novo);
                ajustes.loopTime = repete;
                // o movimento é do jogo: o que o osso raiz faz no clipe fica na pose
                ajustes.loopBlendOrientation = ajustes.loopBlendPositionY = ajustes.loopBlendPositionXZ = true;
                ajustes.keepOriginalOrientation = ajustes.keepOriginalPositionY = ajustes.keepOriginalPositionXZ = true;
                AnimationUtility.SetAnimationClipSettings(novo, ajustes);
                novo.wrapMode = repete ? WrapMode.Loop : WrapMode.ClampForever;

                var eventos = new List<AnimationEvent>();
                void Evento(double tempo, string nome) => eventos.Add(new AnimationEvent { time = Mathf.Clamp((float)tempo, 0, duracao), functionName = "ModelarEvento", stringParameter = nome, messageOptions = SendMessageOptions.DontRequireReceiver });
                foreach (var k in L(C(c, "contatos")).Select(O))
                {
                    var onde = S(k, "apoio") + "/" + S(k, "ponto");
                    Evento((double)C(k, "de"), "contato:" + onde);
                    Evento((double)C(k, "ate"), "solta:" + onde);
                }
                foreach (var e in L(C(c, "eventos")).Select(O)) Evento((double)C(e, "tempo"), "evento:" + S(e, "nome"));
                var caminho = alvos.clipes[id];
                GarantirPasta(Path.GetDirectoryName(caminho).Replace('\\', '/'));
                // evento que o jogo pôs no clipe continua
                var antigo = AssetDatabase.LoadAssetAtPath<AnimationClip>(caminho);
                if (antigo != null) eventos.AddRange(AnimationUtility.GetAnimationEvents(antigo).Where(e => e.functionName != "ModelarEvento"));
                AnimationUtility.SetAnimationEvents(novo, eventos.OrderBy(e => e.time).ThenBy(e => e.stringParameter, StringComparer.Ordinal).ToArray());

                var feito = Gravar(novo, caminho);
                prontos.Add(feito);
                var v = C(c, "velocidade");
                var doJogo = new PacoteModelar.Clipe { id = id, clipe = feito, repete = repete, duracao = duracao, temVelocidade = v != null, velocidade = v != null ? Ponto(v) : Vector3.zero };
                var medidas = O(C(c, "medidas"));
                if (medidas != null)
                {
                    float M(string campo) => Convert.ToSingle(C(medidas, campo), CultureInfo.InvariantCulture);
                    doJogo.temMedidas = true;
                    doJogo.largura = M("largura"); doJogo.ladoMaior = M("ladoMaior"); doJogo.esquerda = M("esquerda"); doJogo.direita = M("direita");
                    doJogo.altura = M("altura"); doJogo.frente = M("frente"); doJogo.atras = M("atras");
                }
                comp.clipes.Add(doJogo);
            }
            return prontos;
        }

        // Montado sobre uma cópia só com os nós do pacote: o que o jogo pendurou não muda o avatar, nem repete nome de osso.
        static void Avatar(GameObject raiz, PacoteModelar comp, Pacote p, Alvos a, Dictionary<string, Transform> porNome, List<string> avisos)
        {
            var e = O(C(p.manifesto, "esqueleto"));
            if (e == null) return;
            var animator = raiz.GetComponent<Animator>();
            if (animator == null)
            {
                animator = raiz.AddComponent<Animator>();
                animator.applyRootMotion = false;
            }
            var ossos = L(C(e, "ossos")).Select(O).ToList();
            var ossoRaiz = S(ossos.First(o => C(o, "pai") == null), "nome");
            var copia = new GameObject(raiz.name);
            try
            {
                var feitas = new Dictionary<Transform, Transform> { [raiz.transform] = copia.transform };
                var nossos = new HashSet<Transform>(comp.nos);
                foreach (var t in raiz.GetComponentsInChildren<Transform>(true))
                {
                    if (t == raiz.transform || !nossos.Contains(t) || !feitas.TryGetValue(t.parent, out var pai)) continue;
                    var c = new GameObject(t.name).transform;
                    c.SetParent(pai, false);
                    c.localPosition = t.localPosition;
                    c.localRotation = t.localRotation;
                    c.localScale = t.localScale;
                    feitas[t] = c;
                }
                UnityEngine.Avatar avatar;
                if (S(e, "avatar") == "humanoid")
                {
                    var humano = new HumanDescription
                    {
                        human = O(C(e, "mapaDeOssos")).Select(par => new HumanBone { humanName = par.Key, boneName = par.Value as string, limit = new HumanLimit { useDefaultValues = true } }).ToArray(),
                        skeleton = copia.GetComponentsInChildren<Transform>(true).Select(t => new SkeletonBone { name = t.name, position = t.localPosition, rotation = t.localRotation, scale = t.localScale }).ToArray(),
                    };
                    avatar = AvatarBuilder.BuildHumanAvatar(copia, humano);
                    if (!avatar.isValid) throw new Recusa("a Unity não aceitou o mapa de ossos como Humanoid (veja o Console). Corrija o --mapa e monte de novo, ou monte sem --avatar=humanoid.");
                    avisos.Add("avatar Humanoid montado; o pacote não promete que animação de fora fique boa nele");
                }
                else avatar = AvatarBuilder.BuildGenericAvatar(copia, porNome[ossoRaiz].name);
                if (!avatar.isValid) throw new Recusa("a Unity não montou o avatar do esqueleto.");
                animator.avatar = Gravar(avatar, a.avatar);
            }
            finally { UnityEngine.Object.DestroyImmediate(copia); }
        }

        // o corpo fora da tela: a caixa de cada malha em todos os clipes, no espaço do osso raiz dela
        static void Limites(GameObject raiz, PacoteModelar comp, List<AnimationClip> clipes, Dictionary<string, Transform> porNome, Pacote p)
        {
            var peles = comp.renderizadores.OfType<SkinnedMeshRenderer>().ToList();
            if (peles.Count == 0) return;
            var repouso = comp.nos.Select(t => (t, t.localPosition, t.localRotation, t.localScale)).ToList();
            var caixas = new Bounds?[peles.Count];
            var malha = new Mesh();
            void Medir()
            {
                for (var i = 0; i < peles.Count; i++)
                {
                    var r = peles[i];
                    r.BakeMesh(malha, true);
                    var paraOsso = r.rootBone.worldToLocalMatrix * r.transform.localToWorldMatrix;
                    foreach (var v in malha.vertices)
                    {
                        var q = paraOsso.MultiplyPoint3x4(v);
                        if (caixas[i] is Bounds b) { b.Encapsulate(q); caixas[i] = b; } else caixas[i] = new Bounds(q, Vector3.zero);
                    }
                }
            }
            void Repor() { foreach (var (t, pos, rot, esc) in repouso) { t.localPosition = pos; t.localRotation = rot; t.localScale = esc; } }
            Medir();
            foreach (var clipe in clipes)
            {
                // trinta instantes por segundo: o golpe passa em poucos quadros
                var amostras = Mathf.Max(1, Mathf.CeilToInt(clipe.length * 30));
                for (var k = 0; k <= amostras; k++)
                {
                    Repor();
                    clipe.SampleAnimation(raiz, clipe.length * k / amostras);
                    Medir();
                }
            }
            Repor();
            UnityEngine.Object.DestroyImmediate(malha);
            for (var i = 0; i < peles.Count; i++)
            {
                peles[i].updateWhenOffscreen = false;
                var caixa = caixas[i].Value;
                // folga para o instante entre duas amostras
                caixa.Expand(0.04f);
                peles[i].localBounds = caixa;
            }
        }

        // só para ver os clipes; não vai no prefab
        static void ControladorDeTeste(string caminho, List<AnimationClip> clipes)
        {
            if (clipes.Count == 0) return;
            var c = AssetDatabase.LoadAssetAtPath<AnimatorController>(caminho);
            if (c == null) c = AnimatorController.CreateAnimatorControllerAtPath(caminho);
            var maquina = c.layers[0].stateMachine;
            foreach (var clipe in clipes)
            {
                var estado = maquina.states.Select(s => s.state).FirstOrDefault(s => s.name == clipe.name);
                if (estado == null) estado = maquina.AddState(clipe.name);
                estado.motion = clipe;
            }
            EditorUtility.SetDirty(c);
            AssetDatabase.SaveAssetIfDirty(c);
        }
    }
}
