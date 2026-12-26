// Os bytes de antes de tudo o que uma instalação vai tocar, com os .meta, para devolver o projeto como estava quando algo falha no meio.
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using UnityEditor;

namespace Modelar.Pacote.Editor
{
    internal sealed class Volta
    {
        // caminho -> os bytes de antes, ou null para o que não existia
        readonly Dictionary<string, byte[]> antes = new Dictionary<string, byte[]>();
        readonly List<string> pastas = new List<string>();

        public void Guardar(string caminho)
        {
            foreach (var c in new[] { caminho, caminho + ".meta" })
                if (!antes.ContainsKey(c)) antes[c] = File.Exists(c) ? File.ReadAllBytes(c) : null;
            for (var p = Path.GetDirectoryName(caminho).Replace('\\', '/'); p.Length > "Assets".Length && !Directory.Exists(p); p = Path.GetDirectoryName(p).Replace('\\', '/'))
                if (!pastas.Contains(p)) pastas.Add(p);
        }

        public List<string> Presos() => antes.Where(p => p.Value != null && !Escreve(p.Key)).Select(p => p.Key).ToList();

        static bool Escreve(string caminho)
        {
            try { using (new FileStream(caminho, FileMode.Open, FileAccess.Write, FileShare.ReadWrite)) return true; }
            catch (Exception e) when (e is IOException || e is UnauthorizedAccessException) { return false; }
        }

        /// Devolve o que não voltou.
        public List<string> Desfazer()
        {
            var ficou = new List<string>();
            var voltaram = new List<string>();
            foreach (var p in antes)
            {
                try
                {
                    if (p.Value == null) { if (File.Exists(p.Key)) File.Delete(p.Key); continue; }
                    if (File.Exists(p.Key) && Pacote.Sha256(File.ReadAllBytes(p.Key)) == Pacote.Sha256(p.Value)) continue;
                    Directory.CreateDirectory(Path.GetDirectoryName(p.Key));
                    File.WriteAllBytes(p.Key, p.Value);
                    voltaram.Add(p.Key);
                }
                catch (Exception e) when (e is IOException || e is UnauthorizedAccessException) { ficou.Add(p.Key); }
            }
            foreach (var p in pastas.OrderByDescending(x => x.Length))
                if (Directory.Exists(p) && !Directory.EnumerateFileSystemEntries(p).Any()) { Directory.Delete(p); if (File.Exists(p + ".meta")) File.Delete(p + ".meta"); }
            AssetDatabase.Refresh(ImportAssetOptions.ForceSynchronousImport);
            foreach (var c in voltaram.Where(c => !c.EndsWith(".meta", StringComparison.Ordinal))) AssetDatabase.ImportAsset(c, ImportAssetOptions.ForceUpdate | ImportAssetOptions.ForceSynchronousImport);
            return ficou;
        }
    }
}
