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
            if (antigo == null) { AssetDatabase.CreateAsset(novo, caminho); return novo; }
            // o conteúdo muda e o guid fica
            EditorUtility.CopySerialized(novo, antigo);
            EditorUtility.SetDirty(antigo);
            return antigo;
        }

        public static void Montar(Pacote p, Dictionary<string, object> instalado, List<string> avisos)
        {
            var pasta = Instalador.Gerado + "/" + p.id;
            Directory.CreateDirectory(pasta);
            AssetDatabase.ImportAsset(pasta, ImportAssetOptions.ForceSynchronousImport);
            var niveis = L(C(p.manifesto, "niveis")).Select(O).ToList();
            var modelos = niveis.Select(n =>
            {
                var caminho = Instalador.Pacotes + "/" + p.id + "/" + S(n, "arquivo");
                var m = AssetDatabase.LoadAssetAtPath<GameObject>(caminho);
                if (m == null) throw new Recusa("o glTFast não importou '" + caminho + "'. Instale com.unity.cloud.gltfast e remonte.");
                return m;
            }).ToList();

            var alvo = pasta + "/" + p.id + ".prefab";
            var existe = File.Exists(alvo);
            var raiz = existe ? PrefabUtility.LoadPrefabContents(alvo) : new GameObject(p.id);
            try
            {
                var comp = raiz.GetComponent<PacoteModelar>();
                if (comp == null) comp = raiz.AddComponent<PacoteModelar>();
                comp.id = p.id;
                comp.versao = p.versao;

                var porNome = Hierarquia(raiz, comp, p, modelos, avisos);
                Malhas(raiz, comp, niveis, modelos, porNome);
                Niveis(raiz, comp, niveis);
                Pontos(comp, p, porNome, avisos);
                Dados(comp, p);
                var clipes = Clipes(comp, p, avisos);
                Avatar(raiz, p, pasta, porNome, avisos);
                Limites(raiz, comp, clipes, porNome, p);
                PrefabUtility.SaveAsPrefabAsset(raiz, alvo);
                ControladorDeTeste(pasta + "/" + p.id + ".teste.controller", clipes);
            }
            finally
            {
                if (existe) PrefabUtility.UnloadPrefabContents(raiz); else UnityEngine.Object.DestroyImmediate(raiz);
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

        static Dictionary<string, Transform> Hierarquia(GameObject raiz, PacoteModelar comp, Pacote p, List<GameObject> modelos, List<string> avisos)
        {
            var nossos = new Dictionary<string, Transform>();
            for (var i = 0; i < comp.nos.Count; i++)
                if (comp.nos[i] != null) nossos[comp.chaves[i]] = comp.nos[i];

            // renomear pela tabela mantém o objeto, e com ele o que o jogo pendurou
            foreach (var chave in nossos.Keys.ToList())
                foreach (var grupo in new[] { "nos", "ossos" })
                {
                    var novo = Pacote.Destino(p.manifesto, grupo, chave, out var achou);
                    if (!achou || novo == null) continue;
                    var curto = novo.Substring(novo.IndexOf('/') + 1);
                    if (nossos.ContainsKey(curto)) continue;
                    var t = nossos[chave];
                    nossos.Remove(chave);
                    t.name = curto;
                    nossos[curto] = t;
                    avisos.Add("'" + chave + "' passou a se chamar '" + curto + "'");
                    break;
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
            foreach (var par in nossos)
            {
                if (feitos.ContainsKey(par.Key) || par.Value == null) continue;
                var t = par.Value;
                var doJogo = t.GetComponentsInChildren<Component>(true).Any(c => !(c is Transform || c is SkinnedMeshRenderer || c is MeshFilter || c is MeshRenderer) && !comp.pontos.Contains(c.gameObject))
                    || t.GetComponentsInChildren<Transform>(true).Any(x => x != t && !comp.nos.Contains(x) && !comp.pontos.Contains(x.gameObject) && !comp.renderizadores.Any(r => r != null && r.transform == x));
                if (doJogo)
                {
                    avisos.Add("'" + par.Key + "' saiu do pacote e ficou no prefab, porque o jogo pôs algo nele");
                    feitos[par.Key] = t;
                }
                else UnityEngine.Object.DestroyImmediate(t.gameObject);
            }
            comp.chaves = feitos.Keys.ToList();
            comp.nos = feitos.Values.ToList();
            return feitos;
        }

        static bool DoPacote(Material m) => m == null || AssetDatabase.GetAssetPath(m).StartsWith(Instalador.Pacotes + "/", StringComparison.Ordinal);

        static void Malhas(GameObject raiz, PacoteModelar comp, List<Dictionary<string, object>> niveis, List<GameObject> modelos, Dictionary<string, Transform> porNome)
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
                    if (atuais.Length != origem.sharedMaterials.Length || atuais.All(DoPacote)) meu.sharedMaterials = origem.sharedMaterials;
                    usados.Add(meu);
                }
            }
            foreach (var r in comp.renderizadores)
            {
                if (r == null || usados.Contains(r)) continue;
                var t = r.gameObject;
                if (!comp.nos.Contains(t.transform) && t.transform.childCount == 0 && t.GetComponents<Component>().All(c => c is Transform || c is Renderer || c is MeshFilter)) UnityEngine.Object.DestroyImmediate(t);
                else { var f = t.GetComponent<MeshFilter>(); UnityEngine.Object.DestroyImmediate(r); if (f != null) UnityEngine.Object.DestroyImmediate(f); }
            }
            comp.renderizadores = usados;
        }

        static void Niveis(GameObject raiz, PacoteModelar comp, List<Dictionary<string, object>> niveis)
        {
            var grupo = raiz.GetComponent<LODGroup>();
            // com um nível só não há o que alternar, e a fração dele faria o corpo sumir
            if (niveis.Count < 2) { if (grupo != null) UnityEngine.Object.DestroyImmediate(grupo); return; }
            if (grupo == null) grupo = raiz.AddComponent<LODGroup>();
            var antes = grupo.GetLODs();
            var lods = niveis.Select((n, i) =>
            {
                var nossos = comp.renderizadores.Where(r => (i == 0) == !r.name.Contains("@") && (i == 0 || r.name.EndsWith("@" + S(n, "nome"), StringComparison.Ordinal)));
                var doJogo = i < antes.Length ? antes[i].renderers.Where(r => r != null && !comp.renderizadores.Contains(r)) : Enumerable.Empty<Renderer>();
                return new LOD(F(C(n, "fracaoDaTela")), nossos.Concat(doJogo).ToArray());
            }).ToArray();
            grupo.SetLODs(lods);
            grupo.RecalculateBounds();
        }

        static void Pontos(PacoteModelar comp, Pacote p, Dictionary<string, Transform> porNome, List<string> avisos)
        {
            var antigos = comp.pontos.Where(g => g != null).ToDictionary(g => g.name, g => g);
            var novos = new List<GameObject>();
            GameObject Ponto3(string nome, Dictionary<string, object> d)
            {
                if (!porNome.TryGetValue(S(d, "osso"), out var osso)) throw new Recusa("'" + nome + "' cita o osso '" + S(d, "osso") + "', que o prefab não tem.");
                if (!antigos.TryGetValue(nome, out var g)) g = new GameObject(nome);
                if (g.transform.parent != osso) g.transform.SetParent(osso, false);
                g.transform.localPosition = Ponto(C(d, "posicao"));
                g.transform.localRotation = Giro(C(d, "giro"));
                novos.Add(g);
                return g;
            }
            foreach (var e in L(C(p.manifesto, "encaixes")).Select(O)) Ponto3("encaixe:" + S(e, "id"), e);
            var i = 0;
            foreach (var c in L(C(p.manifesto, "colisores")).Select(O))
            {
                var forma = S(c, "forma");
                var g = Ponto3("colisor:" + S(c, "osso") + ":" + forma + ":" + i++, c);
                var m = L(C(c, "medidas")).Select(F).ToArray();
                if (forma == "esfera") { var s = g.GetComponent<SphereCollider>(); if (s == null) s = g.AddComponent<SphereCollider>(); s.radius = m[0]; }
                else if (forma == "capsula") { var s = g.GetComponent<CapsuleCollider>(); if (s == null) s = g.AddComponent<CapsuleCollider>(); s.radius = m[0]; s.height = m[1]; s.direction = 1; }
                else { var s = g.GetComponent<BoxCollider>(); if (s == null) s = g.AddComponent<BoxCollider>(); s.size = new Vector3(m[0], m[1], m[2]); }
            }
            foreach (var g in antigos.Values.Where(g => !novos.Contains(g)))
            {
                if (g.transform.childCount == 0 && g.GetComponents<Component>().All(c => c is Transform || c is Collider)) UnityEngine.Object.DestroyImmediate(g);
                else { avisos.Add("'" + g.name + "' saiu do pacote e ficou no prefab, porque o jogo pôs algo nele"); novos.Add(g); }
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

        static List<AnimationClip> Clipes(PacoteModelar comp, Pacote p, List<string> avisos)
        {
            var declarados = L(C(p.manifesto, "clipes")).Select(O).ToList();
            var prontos = new List<AnimationClip>();
            comp.clipes = new List<PacoteModelar.Clipe>();
            if (declarados.Count == 0) return prontos;
            var pasta = Instalador.Gerado + "/comum/" + p.classe;
            Directory.CreateDirectory(pasta);
            AssetDatabase.ImportAsset(pasta, ImportAssetOptions.ForceSynchronousImport);
            var origem = Instalador.Pacotes + "/comum/" + p.classe + "/clipes.glb";
            var importados = AssetDatabase.LoadAllAssetsAtPath(origem).OfType<AnimationClip>().ToDictionary(c => c.name);

            // o clipe renomeado guarda o guid que o controlador do jogo usa
            var tabela = O(C(O(C(p.manifesto, "tabela")), "clipes"));
            if (tabela != null)
                foreach (var par in tabela)
                {
                    var velho = pasta + "/" + par.Key + ".anim";
                    if (par.Value is string novo && File.Exists(velho) && !File.Exists(pasta + "/" + novo + ".anim")) AssetDatabase.RenameAsset(velho, novo);
                    else if (par.Value == null && File.Exists(velho)) avisos.Add("o clipe '" + par.Key + "' saiu do pacote; o arquivo fica, sem atualização");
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
                var caminho = pasta + "/" + id + ".anim";
                // evento que o jogo pôs no clipe continua
                var antigo = AssetDatabase.LoadAssetAtPath<AnimationClip>(caminho);
                if (antigo != null) eventos.AddRange(AnimationUtility.GetAnimationEvents(antigo).Where(e => e.functionName != "ModelarEvento"));
                AnimationUtility.SetAnimationEvents(novo, eventos.OrderBy(e => e.time).ThenBy(e => e.stringParameter, StringComparer.Ordinal).ToArray());

                var feito = Gravar(novo, caminho);
                prontos.Add(feito);
                var v = C(c, "velocidade");
                comp.clipes.Add(new PacoteModelar.Clipe { id = id, clipe = feito, repete = repete, duracao = duracao, temVelocidade = v != null, velocidade = v != null ? Ponto(v) : Vector3.zero });
            }
            return prontos;
        }

        static void Avatar(GameObject raiz, Pacote p, string pasta, Dictionary<string, Transform> porNome, List<string> avisos)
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
            UnityEngine.Avatar avatar = null;
            if (S(e, "avatar") == "humanoid")
            {
                var humano = new HumanDescription
                {
                    human = O(C(e, "mapaDeOssos")).Select(par => new HumanBone { humanName = par.Key, boneName = par.Value as string, limit = new HumanLimit { useDefaultValues = true } }).ToArray(),
                    skeleton = raiz.GetComponentsInChildren<Transform>(true).Select(t => new SkeletonBone { name = t.name, position = t.localPosition, rotation = t.localRotation, scale = t.localScale }).ToArray(),
                };
                avatar = AvatarBuilder.BuildHumanAvatar(raiz, humano);
                if (!avatar.isValid) { avisos.Add("a Unity não aceitou o mapa como Humanoid; o avatar ficou Generic"); avatar = null; }
                else avisos.Add("avatar Humanoid montado; o pacote não promete que animação de fora fique boa nele");
            }
            if (avatar == null) avatar = AvatarBuilder.BuildGenericAvatar(raiz, porNome[ossoRaiz].name);
            if (!avatar.isValid) throw new Recusa("a Unity não montou o avatar do esqueleto.");
            animator.avatar = Gravar(avatar, pasta + "/" + p.id + ".avatar.asset");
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
        }
    }
}
