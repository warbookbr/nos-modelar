// No executável de medida: 40 cópias animadas por caso, com sombra e todas à vista. Grava tempos (mediana de 4 s), chamadas de desenho,
// triângulos e a memória de imagem, malha e clipes dos objetos à vista.
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using Unity.Profiling;
using UnityEngine;
using UnityEngine.Profiling;

public class Medidor : MonoBehaviour
{
    const int Copias = 40;
    public GameObject[] modelos;
    public RuntimeAnimatorController[] controladores;

    // um caso por modelo e um misturado, cada um com o nível de perto e o de longe
    readonly List<(string nome, int[] quais, int nivel)> casos = new List<(string, int[], int)>();
    static readonly string[] Contadores = { "Draw Calls Count", "SetPass Calls Count", "Triangles Count" };
    readonly List<GameObject> vivos = new List<GameObject>();
    readonly FrameTiming[] tempo = new FrameTiming[1];
    ProfilerRecorder[] registros;
    List<double>[] medidas;
    Vector3[] antes;
    int caso = -1, quadro;
    float inicio;
    bool mexeu;
    string saida, clipe, texto = "";

    static string Argumento(string nome)
    {
        var a = Environment.GetCommandLineArgs();
        var i = Array.IndexOf(a, nome);
        return i >= 0 && i + 1 < a.Length ? a[i + 1] : null;
    }

    void Start()
    {
        saida = Argumento("-medirSaida") ?? Path.Combine(Application.dataPath, "../copias.txt");
        clipe = Argumento("-medirClipe");
        Application.targetFrameRate = -1;
        QualitySettings.vSyncCount = 0;
        Screen.SetResolution(1280, 720, false);
        foreach (var nivel in new[] { 0, 1 })
        {
            var sufixo = nivel == 0 ? "perto" : "longe";
            for (var i = 0; i < modelos.Length; i++)
                if (nivel == 0 || modelos[i].GetComponent<LODGroup>() != null) casos.Add((modelos[i].name + "-" + sufixo, new[] { i }, nivel));
            if (modelos.Length > 1) casos.Add(("misto-" + sufixo, Enumerable.Range(0, modelos.Length).ToArray(), nivel));
        }
        registros = Contadores.Select(c => ProfilerRecorder.StartNew(ProfilerCategory.Render, c)).ToArray();
        Proximo();
    }

    string Memoria()
    {
        var peles = vivos.SelectMany(g => g.GetComponentsInChildren<SkinnedMeshRenderer>(true)).ToArray();
        var materiais = peles.SelectMany(r => r.sharedMaterials).Distinct().ToArray();
        var imagens = materiais.SelectMany(m => m.GetTexturePropertyNames().Select(m.GetTexture)).Where(t => t != null).Distinct().ToArray();
        var clipes = vivos.SelectMany(g => g.GetComponent<Animator>().runtimeAnimatorController.animationClips).Distinct().ToArray();
        return string.Format("materiais={0} imagens={1} imagemBytes={2} formatos={3} malhaBytes={4} clipes={5} clipeBytes={6}", materiais.Length, imagens.Length,
            imagens.Sum(t => Profiler.GetRuntimeMemorySizeLong(t)), string.Join("/", imagens.Select(t => t is Texture2D d ? d.format + ":" + d.width + ":" + d.mipmapCount : "?")),
            peles.Select(r => r.sharedMesh).Distinct().Sum(m => Profiler.GetRuntimeMemorySizeLong(m)), clipes.Length, clipes.Sum(c => Profiler.GetRuntimeMemorySizeLong(c)));
    }

    Vector3[] Pose() => vivos[0].GetComponentsInChildren<Transform>().Select(t => t.position).ToArray();

    void Proximo()
    {
        caso++;
        quadro = 0;
        mexeu = false;
        inicio = Time.realtimeSinceStartup;
        medidas = Enumerable.Range(0, 6).Select(_ => new List<double>()).ToArray();
        foreach (var g in vivos) DestroyImmediate(g);
        vivos.Clear();
        if (caso >= casos.Count)
        {
            File.WriteAllText(saida, texto + SystemInfo.graphicsDeviceName + ", " + SystemInfo.processorType + ", " + SystemInfo.graphicsDeviceType + "\n");
            Application.Quit();
            return;
        }
        var (_, quais, nivel) = casos[caso];
        for (var i = 0; i < Copias; i++)
        {
            var m = quais[i % quais.Length];
            var g = Instantiate(modelos[m], new Vector3((i % 20 - 9.5f) * .7f, 0, i / 20 * .9f), Quaternion.Euler(0, 180, 0));
            var lod = g.GetComponent<LODGroup>();
            if (lod != null) lod.ForceLOD(nivel);
            var a = g.GetComponent<Animator>();
            a.runtimeAnimatorController = controladores[m];
            a.fireEvents = false;
            a.cullingMode = AnimatorCullingMode.AlwaysAnimate;
            var estado = clipe != null && a.HasState(0, Animator.StringToHash(clipe)) ? clipe : controladores[m].animationClips[0].name;
            a.Play(estado, 0, i / (float)Copias);
            vivos.Add(g);
        }
    }

    static double Mediana(List<double> x)
    {
        if (x.Count == 0) return -1;
        x.Sort();
        return x[x.Count / 2];
    }

    void Update()
    {
        if (caso >= casos.Count) return;
        FrameTimingManager.CaptureFrameTimings();
        quadro++;
        if (quadro == 30) antes = Pose();
        if (quadro == 75) mexeu = Pose().Zip(antes, (a, b) => (a - b).magnitude).Max() > 0.001f;
        if (quadro > 60 && FrameTimingManager.GetLatestTimings(1, tempo) > 0)
        {
            medidas[0].Add(tempo[0].cpuMainThreadFrameTime);
            medidas[1].Add(tempo[0].cpuRenderThreadFrameTime);
            medidas[2].Add(tempo[0].gpuFrameTime);
            for (var i = 0; i < 3; i++) medidas[3 + i].Add(registros[i].LastValue);
        }
        if (quadro <= 90 || Time.realtimeSinceStartup - inicio <= 4f) return;
        texto += string.Format(CultureInfo.InvariantCulture, "{0} principal={1:F2} desenho={2:F2} gpu={3:F2} chamadas={4} trocas={5} triangulos={6} animado={7} {8}\n",
            casos[caso].nome, Mediana(medidas[0]), Mediana(medidas[1]), Mediana(medidas[2]), Mediana(medidas[3]), Mediana(medidas[4]), Mediana(medidas[5]), mexeu, Memoria());
        Proximo();
    }
}
