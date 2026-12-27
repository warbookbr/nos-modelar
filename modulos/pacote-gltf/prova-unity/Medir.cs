// No editor, para medir.mjs: monta o executável das 40 cópias, ou mede a procura do instalador num projeto cheio de prefabs.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using Modelar.Pacote.Editor;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;

public static class Medir
{
    static string Argumento(string nome)
    {
        var a = Environment.GetCommandLineArgs();
        var i = Array.IndexOf(a, nome);
        return i >= 0 && i + 1 < a.Length ? a[i + 1] : null;
    }
    static string[] Ids => Argumento("-medirIds").Split(',');

    static void Instalar()
    {
        var r = Instalador.Instalar(Argumento("-medirOrigem"), Ids, null);
        if (r.recusados > 0 || r.montados != Ids.Length) throw new Exception(r.relatorio);
    }

    static void Fim(Action f)
    {
        try { f(); EditorApplication.Exit(0); }
        catch (Exception e) { UnityEngine.Debug.LogError(e); EditorApplication.Exit(1); }
    }

    public static void Copias() => Fim(() =>
    {
        Instalar();
        var cena = EditorSceneManager.NewScene(NewSceneSetup.DefaultGameObjects, NewSceneMode.Single);
        var m = new GameObject("medidor").AddComponent<Medidor>();
        m.modelos = Ids.Select(id => AssetDatabase.LoadAssetAtPath<GameObject>(Instalador.Gerado + "/" + id + "/" + id + ".prefab")).ToArray();
        m.controladores = Ids.Select(id => AssetDatabase.LoadAssetAtPath<RuntimeAnimatorController>(Instalador.Gerado + "/" + id + "/" + id + ".teste.controller")).ToArray();
        UnityEngine.Object.FindFirstObjectByType<Light>().shadows = LightShadows.Soft;
        Camera.main.transform.position = new Vector3(0, 4, -10);
        Camera.main.transform.LookAt(new Vector3(0, .8f, 1));
        EditorSceneManager.SaveScene(cena, "Assets/cena.unity");
        PlayerSettings.fullScreenMode = FullScreenMode.Windowed;
        PlayerSettings.runInBackground = true;
        PlayerSettings.enableFrameTimingStats = true;
        var nome = Application.platform == RuntimePlatform.OSXEditor ? "medida.app" : Application.platform == RuntimePlatform.LinuxEditor ? "medida" : "medida.exe";
        var alvo = Application.platform == RuntimePlatform.OSXEditor ? BuildTarget.StandaloneOSX : Application.platform == RuntimePlatform.LinuxEditor ? BuildTarget.StandaloneLinux64 : BuildTarget.StandaloneWindows64;
        var b = BuildPipeline.BuildPlayer(new[] { "Assets/cena.unity" }, "executavel/" + nome, alvo, BuildOptions.Development);
        if (b.summary.result != UnityEditor.Build.Reporting.BuildResult.Succeeded) throw new Exception("o executável não foi montado: " + b.summary.result);
    });

    // mediana de 5, em segundos
    static double Mediana(Action f)
    {
        var t = new List<double>();
        for (var i = 0; i < 5; i++)
        {
            var relogio = Stopwatch.StartNew();
            f();
            t.Add(relogio.Elapsed.TotalSeconds);
        }
        t.Sort();
        return t[2];
    }

    static string Uma(string nome)
    {
        var tipo = typeof(Instalador).Assembly.GetType("Modelar.Pacote.Editor.Projeto");
        var procura = Mediana(() => Activator.CreateInstance(tipo));
        var instalar = Mediana(Instalar);
        return nome + ": " + AssetDatabase.FindAssets("t:Prefab").Length + " prefabs, procurar " + procura.ToString("F2") + " s, reinstalar " + Ids.Length + " pacotes " + instalar.ToString("F2") + " s (medianas de 5)";
    }

    public static void Prefabs() => Fim(() =>
    {
        var quantos = int.Parse(Argumento("-medirPrefabs"));
        Instalar();
        var linhas = new List<string> { Uma("sem os outros") };
        var g = new GameObject("vazio");
        Directory.CreateDirectory("Assets/Cheio");
        AssetDatabase.Refresh();
        PrefabUtility.SaveAsPrefabAsset(g, "Assets/Cheio/p0.prefab");
        UnityEngine.Object.DestroyImmediate(g);
        var molde = File.ReadAllText("Assets/Cheio/p0.prefab");
        for (var i = 1; i < quantos; i++) File.WriteAllText("Assets/Cheio/p" + i + ".prefab", molde);
        AssetDatabase.Refresh();
        linhas.Add(Uma("com " + quantos + " prefabs vazios a mais"));
        File.WriteAllLines("prefabs.txt", linhas);
    });
}
