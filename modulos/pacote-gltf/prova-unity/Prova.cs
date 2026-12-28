// A prova do instalador num projeto descartável, chamada por rodar.mjs. Cada linha diz OK ou FALHOU e o que mediu; sai com 1 se algo falhar.
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Security.Cryptography;
using System.Text.RegularExpressions;
using Modelar.Pacote;
using Modelar.Pacote.Editor;
using UnityEditor;
using UnityEditor.Animations;
using UnityEditor.SceneManagement;
using UnityEngine;

public static class Prova
{
    static readonly List<string> linhas = new List<string>();
    static int falhas;
    const string G = "Assets/ModelarGerado/";

    static void Conferir(string o, bool ok, string medido = "")
    {
        if (!ok) falhas++;
        linhas.Add((ok ? "OK     " : "FALHOU ") + o + (medido == "" ? "" : ": " + medido));
        File.WriteAllLines("prova.txt", linhas);
    }

    static Instalador.Resultado Instalar(string pasta, bool remover = false) => Instalador.Instalar(Path.GetFullPath("Pacotes/" + pasta), null, null, remover);

    static Dictionary<string, string> Arquivos()
    {
        using (var h = SHA256.Create())
            return Directory.GetFiles("Assets", "*", SearchOption.AllDirectories).ToDictionary(c => c.Replace('\\', '/'), c => Convert.ToBase64String(h.ComputeHash(File.ReadAllBytes(c))));
    }
    static string Mudaram(Dictionary<string, string> antes)
    {
        var agora = Arquivos();
        return string.Join(", ", agora.Where(p => !antes.TryGetValue(p.Key, out var v) || v != p.Value).Select(p => p.Key).Concat(antes.Keys.Except(agora.Keys).Select(c => "-" + c)));
    }

    // recusa sem mudar um arquivo
    static void Recusa(string o, Func<Instalador.Resultado> f, string diz)
    {
        var antes = Arquivos();
        var r = f();
        var mudou = Mudaram(antes);
        Conferir(o, r.recusados > 0 && r.relatorio.Contains(diz) && mudou == "", "recusados " + r.recusados + (mudou == "" ? ", nenhum arquivo mudou" : ", mudaram " + mudou) + (r.relatorio.Contains(diz) ? "" : "; relatório: " + r.relatorio));
    }

    static GameObject Prefab(string caminho) => AssetDatabase.LoadAssetAtPath<GameObject>(caminho);
    static GameObject Prefab_(string id) => Prefab(G + id + "/" + id + ".prefab");
    static Transform No(GameObject g, string nome) => g.GetComponentsInChildren<Transform>(true).FirstOrDefault(t => t.name == nome);
    static void Editar(string caminho, Action<GameObject> f)
    {
        var p = PrefabUtility.LoadPrefabContents(caminho);
        f(p);
        PrefabUtility.SaveAsPrefabAsset(p, caminho);
        PrefabUtility.UnloadPrefabContents(p);
    }

    // os renderizadores de um nível, pelo identificador dentro do prefab
    static List<long> MalhasDe(string prefab, string sufixo) => Prefab(prefab).GetComponentsInChildren<Renderer>(true).Where(x => x.name.EndsWith(sufixo)).Select(x =>
    {
        AssetDatabase.TryGetGUIDAndLocalFileIdentifier(x, out string _, out long id);
        return id;
    }).OrderBy(x => x).ToList();

    static byte[] Foto(string caminho)
    {
        EditorSceneManager.NewScene(NewSceneSetup.DefaultGameObjects, NewSceneMode.Single);
        var g = (GameObject)PrefabUtility.InstantiatePrefab(Prefab(caminho));
        var cam = new GameObject("camera").AddComponent<Camera>();
        cam.clearFlags = CameraClearFlags.SolidColor;
        cam.backgroundColor = Color.gray;
        cam.transform.position = new Vector3(1.2f, 1.4f, 2.6f);
        cam.transform.LookAt(new Vector3(0, .95f, 0));
        var alvo = new RenderTexture(300, 400, 24);
        cam.targetTexture = alvo;
        cam.Render();
        RenderTexture.active = alvo;
        var t = new Texture2D(300, 400, TextureFormat.RGB24, false);
        t.ReadPixels(new Rect(0, 0, 300, 400), 0, 0);
        t.Apply();
        RenderTexture.active = null;
        cam.targetTexture = null;
        UnityEngine.Object.DestroyImmediate(cam.gameObject);
        UnityEngine.Object.DestroyImmediate(g);
        return t.GetRawTextureData();
    }
    static int Corpo(byte[] f) => Enumerable.Range(0, f.Length / 3).Count(i => f[3 * i] != f[0] || f[3 * i + 1] != f[1] || f[3 * i + 2] != f[2]);

    public static void Rodar()
    {
        try { Passos(); }
        catch (Exception e) { Conferir("a prova chegou ao fim", false, e.ToString()); }
        Fim();
    }

    static void Fim()
    {
        linhas.Add(falhas + " falha(s) em " + (linhas.Count) + " conferências");
        File.WriteAllLines("prova.txt", linhas);
        EditorApplication.Exit(falhas == 0 ? 0 : 1);
    }

    // num projeto sem os módulos de imagem: o pintado é recusado e o liso entra
    public static void SemImagem()
    {
        try
        {
            Conferir("o projeto está mesmo sem o módulo de imagem", !File.ReadAllText("Packages/packages-lock.json").Contains("com.unity.modules.imageconversion"));
            var r = Instalar("v1");
            Conferir("sem os módulos de imagem, o pacote sem imagem entra", r.montados == 2 && r.recusados == 0, r.relatorio.Trim());
            Recusa("sem os módulos de imagem, o pacote pintado é recusado com a causa", () => Instalar("pintado"), "ImageConversionNotEnabled");
        }
        catch (Exception e) { Conferir("a prova chegou ao fim", false, e.ToString()); }
        Fim();
    }

    // o maior desvio, por canal, entre a textura do material no prefab e os pontos que rodar.mjs pintou (linha 0 em cima)
    static string DesvioDaPintura(GameObject g)
    {
        var t = g.GetComponentsInChildren<Renderer>(true).SelectMany(r => r.sharedMaterials).SelectMany(m => m.GetTexturePropertyNameIDs().Select(m.GetTexture)).FirstOrDefault(x => x != null);
        if (t == null) return "sem textura";
        var nosso = File.ReadAllBytes("Pacotes/pintado.rgba");
        var alvo = RenderTexture.GetTemporary(t.width, t.height, 0, RenderTextureFormat.ARGB32, RenderTextureReadWrite.sRGB);
        t.filterMode = FilterMode.Point;
        Graphics.Blit(t, alvo);
        RenderTexture.active = alvo;
        var lida = new Texture2D(t.width, t.height, TextureFormat.RGBA32, false);
        lida.ReadPixels(new Rect(0, 0, t.width, t.height), 0, 0);
        lida.Apply();
        RenderTexture.active = null;
        RenderTexture.ReleaseTemporary(alvo);
        var p = lida.GetPixels32();
        if (p.Length * 4 != nosso.Length) return "tamanho " + t.width + " por " + t.height;
        var pior = 0;
        for (var y = 0; y < t.height; y++)
            for (var x = 0; x < t.width; x++)
            {
                var c = p[(t.height - 1 - y) * t.width + x];
                var i = 4 * (y * t.width + x);
                pior = Math.Max(pior, Math.Max(Math.Abs(c.r - nosso[i]), Math.Max(Math.Abs(c.g - nosso[i + 1]), Math.Abs(c.b - nosso[i + 2]))));
            }
        return pior.ToString();
    }

    static void Passos()
    {
        var r = Instalar("v1");
        Conferir("primeira instalação", r.montados == 2 && r.recusados == 0, r.relatorio.Trim());
        var medidos = Prefab_("a").GetComponent<PacoteModelar>().clipes;
        Conferir("o componente leva as medidas de cada clipe", medidos.Count > 0 && medidos.All(c => c.temMedidas && c.altura > 0 && c.largura > 0 && Mathf.Approximately(c.ladoMaior, Mathf.Max(c.esquerda, c.direita)) && Mathf.Abs(c.largura - c.esquerda - c.direita) < 0.0015f), string.Join("; ", medidos.Select(c => c.id + " " + c.largura + " m")));
        var antes = Arquivos();
        Instalar("v1");
        Conferir("reinstalar igual não muda arquivo", Mudaram(antes) == "", antes.Count + " arquivos; mudaram: " + Mudaram(antes));

        var a = G + "a/a.prefab";
        var original = File.ReadAllBytes(a);
        Editar(a, g => g.AddComponent<CoisaDoJogo>());
        var texto = File.ReadAllText(a).Replace(AssetDatabase.AssetPathToGUID("Assets/CoisaDoJogo.cs"), "abcdefabcdefabcdefabcdefabcdefab");
        File.WriteAllText(a, texto);
        AssetDatabase.ImportAsset(a, ImportAssetOptions.ForceUpdate);
        antes = Arquivos();
        r = Instalar("v11");
        var doA = Mudaram(antes).Split(new[] { ", " }, StringSplitOptions.RemoveEmptyEntries).Where(c => c.Contains("/a/")).ToList();
        Conferir("prefab com script faltando é recusado e o outro do lote entra", r.recusados == 1 && r.montados == 1 && r.relatorio.Contains("script faltando em a") && doA.Count == 0, "recusados " + r.recusados + ", montados " + r.montados + ", arquivos de 'a' mudados " + doA.Count);
        File.WriteAllBytes(a, original);
        AssetDatabase.ImportAsset(a, ImportAssetOptions.ForceUpdate);

        var foto = Foto(a);
        Recusa("glb que não importa, depois da cópia", () => Instalar("quebrado"), "FALHOU a");
        var depois = Foto(a);
        Conferir("foto do personagem igual depois da falha", Corpo(foto) > 1000 && foto.SequenceEqual(depois), Corpo(foto) + " pontos antes, " + Corpo(depois) + " depois");
        Recusa("Humanoid que a Unity não aceita, depois da cópia", () => Instalar("humano-ruim"), "não aceitou o mapa de ossos");
        Recusa("Humanoid com clipes de curva de osso", () => Instalar("humano-com-clipes"), "são curvas de osso");
        Recusa("arquivo .cs no pacote", () => Instalar("script"), "não pode ter o papel");
        Recusa("colisor em osso que não há", () => Instalar("osso"), "que o esqueleto não tem");
        Directory.CreateDirectory("Pacotes/vazia");
        Recusa("pasta sem pacote", () => Instalar("vazia"), "não há pacote nenhum");
        var preso = "Assets/Modelar/a/modelo.perto.glb";
        File.SetAttributes(preso, FileAttributes.ReadOnly);
        Recusa("arquivo que não aceita escrita", () => Instalar("v11"), "não aceitam escrita");
        File.SetAttributes(preso, FileAttributes.Normal);

        var aberto = PrefabStageUtility.OpenPrefab(a);
        aberto.prefabContentsRoot.AddComponent<CoisaDoJogo>();
        EditorSceneManager.MarkSceneDirty(aberto.scene);
        Recusa("prefab aberto com alteração não salva", () => Instalar("v11"), "alteração não salva");
        aberto.ClearDirtiness();
        StageUtility.GoToMainStage();

        Editar(a, g =>
        {
            var grupo = g.GetComponent<LODGroup>();
            var l = grupo.GetLODs();
            l[0].screenRelativeTransitionHeight = 0.6f;
            l[1].screenRelativeTransitionHeight = 0.08f;
            grupo.SetLODs(l);
            var c = No(g, "colisor:cranio").GetComponent<SphereCollider>();
            c.isTrigger = true;
            c.radius = 0.5f;
            c.gameObject.layer = 9;
            new GameObject("pena").transform.SetParent(No(g, "chapeu"), false);
            g.AddComponent<CoisaDoJogo>().alvo = No(g, "chapeu");
        });
        var material = new Material(Shader.Find("Standard"));
        AssetDatabase.CreateAsset(material, "Assets/do-jogo.mat");
        AssetDatabase.SaveAssets();
        var materialNoDisco = File.ReadAllText("Assets/do-jogo.mat");
        material.color = Color.red;
        EditorUtility.SetDirty(material);
        r = Instalar("v11");
        var p = Prefab_("a");
        var lods = p.GetComponent<LODGroup>().GetLODs();
        Conferir("atualização", r.montados == 2 && p.GetComponent<PacoteModelar>().versao == "1.1.0", r.relatorio.Trim());
        Conferir("distâncias do LODGroup do jogo ficam", Mathf.Approximately(lods[0].screenRelativeTransitionHeight, 0.6f) && Mathf.Approximately(lods[1].screenRelativeTransitionHeight, 0.08f), lods[0].screenRelativeTransitionHeight + " e " + lods[1].screenRelativeTransitionHeight);
        var cranio = No(p, "colisor:cranio");
        Conferir("colisor mudado pelo jogo fica, com o novo na frente da lista", cranio.GetComponent<SphereCollider>().isTrigger && Mathf.Approximately(cranio.GetComponent<SphereCollider>().radius, 0.5f) && cranio.gameObject.layer == 9 && No(p, "colisor:quadril") != null, "raio " + cranio.GetComponent<SphereCollider>().radius);
        Conferir("o que o jogo pendurou fica", No(p, "pena") != null && p.GetComponent<CoisaDoJogo>().alvo != null);
        Conferir("o pacote sem as medidas instala e o componente diz que não as tem", p.GetComponent<PacoteModelar>().clipes.All(c => !c.temMedidas && c.largura == 0));
        Conferir("asset do jogo não salvo não é gravado", File.ReadAllText("Assets/do-jogo.mat") == materialNoDisco);

        AssetDatabase.CreateFolder("Assets", "Personagens");
        var guid = AssetDatabase.AssetPathToGUID(a);
        AssetDatabase.MoveAsset(G + "a", "Assets/Personagens/a");
        AssetDatabase.MoveAsset(G + "b/b.prefab", "Assets/Personagens/inimigo.prefab");
        r = Instalar("v11");
        Conferir("pasta e prefab movidos são atualizados onde estão", r.montados == 2 && AssetDatabase.AssetPathToGUID("Assets/Personagens/a/a.prefab") == guid && !Directory.Exists(G + "a") && !File.Exists(G + "b/b.prefab") && Corpo(Foto("Assets/Personagens/a/a.prefab")) > 1000, r.relatorio.Trim());

        a = "Assets/Personagens/a/a.prefab";
        r = Instalar("v2");
        Conferir("osso que sai fica no prefab, com aviso", r.montados == 2 && No(Prefab(a), "chapeu") != null && No(Prefab("Assets/Personagens/inimigo.prefab"), "chapeu") != null && Regex.Matches(r.relatorio, "o osso 'chapeu' saiu").Count == 2, r.relatorio.Trim());
        r = Instalar("v2", true);
        Conferir("com a opção, o osso sem nada do jogo sai e o outro fica", No(Prefab("Assets/Personagens/inimigo.prefab"), "chapeu") == null && No(Prefab(a), "pena") != null, r.relatorio.Trim());

        var deLonge = MalhasDe(a, "@longe");
        r = Instalar("v3");
        var renomeadas = MalhasDe(a, "@distante");
        Conferir("nível renomeado pela tabela mantém os mesmos objetos", r.montados == 2 && deLonge.Count > 0 && MalhasDe(a, "@longe").Count == 0 && renomeadas.SequenceEqual(deLonge), deLonge.Count + " malhas antes, " + renomeadas.Count + " depois; " + r.relatorio.Trim());

        var b = "Assets/Personagens/inimigo.prefab";
        AssetDatabase.CreateFolder("Assets", "Copias");
        AssetDatabase.CopyAsset(b, "Assets/Copias/um.prefab");
        AssetDatabase.CopyAsset(b, "Assets/Copias/dois.prefab");
        var copias = File.ReadAllText("Assets/Copias/um.prefab");
        r = Instalar("v3");
        Conferir("com o original no lugar, as cópias não são tocadas", r.montados == 2 && File.ReadAllText("Assets/Copias/um.prefab") == copias, r.relatorio.Trim());
        AssetDatabase.DeleteAsset(b);
        antes = Arquivos();
        r = Instalar("v3");
        var mudados = Mudaram(antes).Split(new[] { ", " }, StringSplitOptions.RemoveEmptyEntries).Where(c => c.Contains("Copias") || c.Contains("/b/")).ToList();
        Conferir("mais de um prefab candidato é recusado e o outro do lote entra", r.recusados == 1 && r.montados == 1 && r.relatorio.Contains("há mais de um prefab") && mudados.Count == 0, "recusados " + r.recusados + ", montados " + r.montados + ", arquivos de 'b' e das cópias mudados " + mudados.Count);

        r = Instalar("pintado");
        var desvio = r.montados == 1 ? DesvioDaPintura(Prefab_("c")) : r.relatorio;
        Conferir("a textura do prefab é a imagem que pintamos", desvio == "0" || desvio == "1", "maior desvio " + desvio);
        Recusa("imagem que o importador não lê", () => Instalar("imagem-estragada"), "não leu");

        AssetDatabase.DeleteAsset("Assets/Copias/dois.prefab");
        var controlador = AnimatorController.CreateAnimatorControllerAtPath("Assets/jogo.controller");
        var estado = controlador.layers[0].stateMachine.AddState("andando");
        estado.motion = Prefab(a).GetComponent<PacoteModelar>().clipes.First(c => c.id == "andando").clipe;
        AssetDatabase.SaveAssets();
        var referencia = AssetDatabase.GetAssetPath(estado.motion);
        var guidDoClipe = AssetDatabase.AssetPathToGUID(referencia);
        r = Instalar("v4");
        Conferir("clipe renomeado é avisado, com as duas velocidades", r.montados == 2 && r.relatorio.Contains("o clipe 'andando' passou a se chamar 'correndo' e a velocidade dele passou de 1 m/s para 2.5 m/s"), r.relatorio.Trim());
        Conferir("o estado do jogo passa a tocar o clipe renomeado", estado.motion != null && estado.motion.name == "correndo" && AssetDatabase.AssetPathToGUID(AssetDatabase.GetAssetPath(estado.motion)) == guidDoClipe, estado.motion == null ? "sem clipe" : AssetDatabase.GetAssetPath(estado.motion));
        r = Instalar("v4");
        Conferir("reinstalar não repete o aviso do clipe", r.montados == 2 && !r.relatorio.Contains("passou a se chamar 'correndo'"), r.relatorio.Trim());
    }
}
