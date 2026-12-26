// O que já está instalado, achado onde o jogo o tiver posto: pelo guid gravado em instalado.json e pelo id do componente do prefab.
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using UnityEditor;
using UnityEngine;

namespace Modelar.Pacote.Editor
{
    internal sealed class Registro
    {
        public string caminho;
        public Dictionary<string, object> manifesto;
        public Dictionary<string, string> guids = new Dictionary<string, string>();
        public string Id => Pacote.Campo(manifesto, "id") as string;
        public string Classe => Pacote.Campo(Pacote.Objeto(Pacote.Campo(manifesto, "esqueleto")), "classe") as string;

        /// O caminho atual do que foi gravado com esta chave, ou null quando não existe mais.
        public string Onde(string chave)
        {
            if (!guids.TryGetValue(chave, out var g)) return null;
            var c = AssetDatabase.GUIDToAssetPath(g);
            return string.IsNullOrEmpty(c) || !File.Exists(c) ? null : c;
        }

        static object Ler(Dictionary<string, object> o, string chave) => o != null && o.TryGetValue(chave, out var v) ? v : null;

        public static Registro Abrir(string caminho)
        {
            try
            {
                var o = Json.Ler(File.ReadAllText(caminho)) as Dictionary<string, object>;
                var r = new Registro { caminho = caminho, manifesto = Ler(o, "manifesto") as Dictionary<string, object> };
                if (r.manifesto == null || r.Id == null) return null;
                foreach (var par in Ler(o, "guids") as Dictionary<string, object> ?? new Dictionary<string, object>()) r.guids[par.Key] = par.Value as string;
                return r;
            }
            catch (FormatException) { return null; }
        }

        public static string Texto(Dictionary<string, string> guids, string manifesto) =>
            "{\n \"guids\": {\n" + string.Join(",\n", guids.OrderBy(p => p.Key, StringComparer.Ordinal).Select(p => "  \"" + p.Key + "\": \"" + p.Value + "\"")) + "\n },\n \"manifesto\": " + manifesto.TrimEnd() + "\n}\n";
    }

    internal sealed class Projeto
    {
        public readonly List<Registro> registros;
        readonly Dictionary<string, List<string>> prefabs = new Dictionary<string, List<string>>();

        public Projeto()
        {
            registros = AssetDatabase.FindAssets("instalado t:TextAsset").Select(AssetDatabase.GUIDToAssetPath)
                .Where(c => c.EndsWith("/instalado.json", StringComparison.Ordinal)).OrderBy(c => c, StringComparer.Ordinal)
                .Select(Registro.Abrir).Where(r => r != null).ToList();
            var componente = AssetDatabase.FindAssets("PacoteModelar t:MonoScript").Select(AssetDatabase.GUIDToAssetPath).FirstOrDefault(c => c.EndsWith("/PacoteModelar.cs", StringComparison.Ordinal));
            foreach (var caminho in AssetDatabase.FindAssets("t:Prefab").Select(AssetDatabase.GUIDToAssetPath).OrderBy(c => c, StringComparer.Ordinal))
            {
                if (!caminho.StartsWith("Assets/", StringComparison.Ordinal) || !AssetDatabase.GetDependencies(caminho, false).Contains(componente)) continue;
                var g = AssetDatabase.LoadAssetAtPath<GameObject>(caminho);
                // a variante do jogo leva o mesmo componente e não é o prefab do pacote
                if (g == null || PrefabUtility.GetPrefabAssetType(g) == PrefabAssetType.Variant) continue;
                var c = g.GetComponent<PacoteModelar>();
                if (c == null || string.IsNullOrEmpty(c.id)) continue;
                if (!prefabs.ContainsKey(c.id)) prefabs[c.id] = new List<string>();
                prefabs[c.id].Add(caminho);
            }
        }

        static string Pasta(string caminho) => Path.GetDirectoryName(caminho).Replace('\\', '/');

        /// O registro e o prefab do pacote; recusa quando há mais de um que possa ser.
        public (Registro registro, string prefab) Achar(string id)
        {
            var regs = registros.Where(r => r.Id == id).ToList();
            var candidatos = prefabs.TryGetValue(id, out var l) ? l : new List<string>();
            var apontados = regs.Select(r => r.Onde("prefab")).Where(c => c != null && candidatos.Contains(c)).Distinct().ToList();
            string prefab = null;
            if (apontados.Count == 1) prefab = apontados[0];
            else if (apontados.Count == 0 && candidatos.Count == 1) prefab = candidatos[0];
            else if (candidatos.Count > 0) throw new Recusa("há mais de um prefab que pode ser o deste pacote: " + string.Join(", ", candidatos) + ". Deixe um só, ou transforme as cópias em variantes dele.");
            if (regs.Count <= 1) return (regs.FirstOrDefault(), prefab);
            var junto = regs.Where(r => prefab != null && Pasta(r.caminho) == Pasta(prefab)).ToList();
            if (junto.Count != 1) junto = regs.Where(r => Pasta(r.caminho) == Instalador.Gerado + "/" + id).ToList();
            if (junto.Count != 1) throw new Recusa("há mais de um instalado.json deste pacote: " + string.Join(", ", regs.Select(r => r.caminho)) + ". Apague as cópias.");
            return (junto[0], prefab);
        }
    }
}
