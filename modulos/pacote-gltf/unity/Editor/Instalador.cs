// Instala pacotes no projeto e monta o prefab de cada um, sem passo manual. A origem é conferida antes de qualquer arquivo entrar em Assets.
// Os pacotes ficam em Assets/Modelar/ e o que se monta deles em Assets/ModelarGerado/. Não mexe em shader, em controlador do jogo, em
// camada de física nem no que o jogo acrescentou ao prefab.
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using UnityEditor;
using UnityEngine;

namespace Modelar.Pacote.Editor
{
    public static class Instalador
    {
        public const string Pacotes = "Assets/Modelar";
        public const string Gerado = "Assets/ModelarGerado";

        [MenuItem("Modelar/Instalar pacotes de uma pasta...")]
        static void DoMenu()
        {
            var origem = EditorUtility.OpenFolderPanel("Pasta com os pacotes e a comum", "", "");
            if (!string.IsNullOrEmpty(origem)) Avisar(Instalar(origem, null, null));
        }

        [MenuItem("Modelar/Remontar os pacotes instalados")]
        static void Remontar() => Avisar(Instalar(null, null, null));

        static void Avisar(Resultado r)
        {
            if (r.recusados > 0) Debug.LogError(r.relatorio); else Debug.Log(r.relatorio);
        }

        /// -executeMethod Modelar.Pacote.Editor.Instalador.EmLote [-modelarOrigem <pasta>] [-modelarPacotes a,b] [-modelarRelatorio <arquivo>]
        /// Sai com 1 quando algum pacote é recusado.
        public static void EmLote()
        {
            var a = Environment.GetCommandLineArgs();
            string Opcao(string k) { var i = Array.IndexOf(a, k); return i >= 0 && i + 1 < a.Length ? a[i + 1] : null; }
            var arquivo = Opcao("-modelarRelatorio") ?? "Logs/modelar-pacote.txt";
            var codigo = 1;
            try
            {
                var r = Instalar(Opcao("-modelarOrigem"), Opcao("-modelarPacotes")?.Split(','), arquivo);
                codigo = r.recusados > 0 ? 1 : 0;
            }
            catch (Exception e) { File.WriteAllText(arquivo, "ERRO " + e); }
            EditorApplication.Exit(codigo);
        }

        public struct Resultado { public int montados, recusados; public string relatorio; }

        /// `origem` nula remonta o que já está no projeto.
        public static Resultado Instalar(string origem, string[] quais, string arquivoDoRelatorio)
        {
            var relogio = System.Diagnostics.Stopwatch.StartNew();
            var texto = new StringBuilder();
            var r = new Resultado();
            var saida = origem ?? Pacotes;
            if (!Directory.Exists(saida)) throw new DirectoryNotFoundException("não há a pasta " + saida);
            var ids = quais ?? Directory.GetDirectories(saida).Select(Path.GetFileName)
                .Where(n => n != "comum" && !n.StartsWith(".") && File.Exists(Path.Combine(saida, n, "pacote.json"))).OrderBy(n => n, StringComparer.Ordinal).ToArray();

            var aceitos = new List<(Pacote pacote, Dictionary<string, object> instalado, List<string> avisos)>();
            foreach (var id in ids)
            {
                try
                {
                    var p = Pacote.Abrir(saida, id);
                    var avisos = new List<string>();
                    // o que está instalado é o último manifesto montado, guardado junto do prefab
                    var registro = Gerado + "/" + id + "/instalado.json";
                    var instalado = File.Exists(registro) ? Pacote.LerManifesto(registro) : null;
                    p.ConferirPassagem(instalado, avisos);
                    aceitos.Add((p, instalado, avisos));
                }
                catch (Recusa e) { r.recusados++; texto.AppendLine("RECUSADO " + id + ": " + e.Message); }
            }

            if (origem != null)
                foreach (var classe in aceitos.Select(x => x.pacote.classe).Where(c => c != null).Distinct().ToList())
                {
                    var deFora = TrocaDaClasse(origem, classe, aceitos.Select(x => x.pacote).ToList());
                    if (deFora.Count == 0) continue;
                    foreach (var (p, _, _) in aceitos.Where(x => x.pacote.classe == classe))
                    {
                        r.recusados++;
                        texto.AppendLine("RECUSADO " + p.id + ": a pasta comum '" + classe + "' mudaria e deixaria para trás " + string.Join(", ", deFora) + ". Instale junto as versões novas deles.");
                    }
                    aceitos.RemoveAll(x => x.pacote.classe == classe);
                }

            if (origem != null)
                foreach (var (p, _, _) in aceitos)
                    foreach (var c in p.arquivos) Copiar(Path.Combine(origem, c), Pacotes + "/" + c);
            AssetDatabase.Refresh(ImportAssetOptions.ForceSynchronousImport);

            foreach (var (p, instalado, avisos) in aceitos)
            {
                try
                {
                    Montador.Montar(p, instalado, avisos);
                    Directory.CreateDirectory(Gerado + "/" + p.id);
                    File.Copy(Pacotes + "/" + p.id + "/pacote.json", Gerado + "/" + p.id + "/instalado.json", true);
                    r.montados++;
                    texto.AppendLine("MONTADO " + p.id + " " + p.versao + (instalado == null ? " (novo)" : " (antes " + instalado["versao"] + ")") + ": " + Gerado + "/" + p.id + "/" + p.id + ".prefab");
                }
                catch (Exception e)
                {
                    r.recusados++;
                    texto.AppendLine("FALHOU " + p.id + ": " + (e is Recusa ? e.Message : e.ToString()));
                }
                foreach (var a in avisos) texto.AppendLine("  aviso: " + a);
            }
            Atrasados(texto);
            AssetDatabase.SaveAssets();
            AssetDatabase.Refresh(ImportAssetOptions.ForceSynchronousImport);
            texto.AppendLine(r.montados + " montado(s), " + r.recusados + " recusado(s), em " + relogio.Elapsed.TotalSeconds.ToString("F1", System.Globalization.CultureInfo.InvariantCulture) + " s");
            r.relatorio = texto.ToString();
            if (arquivoDoRelatorio != null) File.WriteAllText(arquivoDoRelatorio, r.relatorio);
            return r;
        }

        // os instalados da classe que não vêm junto, quando o que chega muda um arquivo da pasta comum
        static List<string> TrocaDaClasse(string origem, string classe, List<Pacote> chegam)
        {
            var muda = chegam.Where(p => p.classe == classe).SelectMany(p => p.arquivos).Where(c => c.StartsWith("comum/", StringComparison.Ordinal))
                .Any(c => File.Exists(Pacotes + "/" + c) && Pacote.Sha256(File.ReadAllBytes(Pacotes + "/" + c)) != Pacote.Sha256(File.ReadAllBytes(Path.Combine(origem, c))));
            if (!muda || !Directory.Exists(Pacotes)) return new List<string>();
            return Directory.GetDirectories(Pacotes).Select(Path.GetFileName)
                .Where(id => id != "comum" && chegam.All(p => p.id != id) && File.Exists(Pacotes + "/" + id + "/pacote.json"))
                .Where(id => Pacote.Objeto(Pacote.Campo(Pacote.LerManifesto(Pacotes + "/" + id + "/pacote.json"), "esqueleto")) is Dictionary<string, object> e && Pacote.Campo(e, "classe") as string == classe)
                .ToList();
        }

        static void Copiar(string de, string para)
        {
            var bytes = File.ReadAllBytes(de);
            if (File.Exists(para) && Pacote.Sha256(File.ReadAllBytes(para)) == Pacote.Sha256(bytes)) return;
            Directory.CreateDirectory(Path.GetDirectoryName(para));
            // gravar por cima mantém o .meta, e com ele o guid
            File.WriteAllBytes(para, bytes);
        }

        // pacote instalado cuja pasta comum mudou sem ele ser montado de novo
        static void Atrasados(StringBuilder texto)
        {
            if (!Directory.Exists(Pacotes)) return;
            foreach (var pasta in Directory.GetDirectories(Pacotes))
            {
                var id = Path.GetFileName(pasta);
                if (id == "comum" || !File.Exists(Path.Combine(pasta, "pacote.json"))) continue;
                try { Pacote.Abrir(Pacotes, id); }
                catch (Recusa e) { texto.AppendLine("aviso: o pacote instalado '" + id + "' ficou para trás: " + e.Message); }
            }
        }
    }
}
