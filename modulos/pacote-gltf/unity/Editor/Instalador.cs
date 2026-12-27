// Instala pacotes no projeto e monta o prefab de cada um, sem passo manual. Tudo o que se pode recusar é recusado antes de qualquer
// arquivo entrar em Assets; o que falhar depois devolve byte por byte o que havia, por classe. Os pacotes novos vão para Assets/Modelar/ e
// o que se monta deles para Assets/ModelarGerado/; o que o jogo moveu é atualizado onde está. Não mexe em shader, em controlador do jogo,
// em camada de física nem no que o jogo acrescentou ao prefab, e só grava os assets que gera.
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;

namespace Modelar.Pacote.Editor
{
    /// Onde cada coisa de um pacote está ou vai ficar.
    internal sealed class Alvos
    {
        public string pasta, prefab, avatar, controlador, registro, pastaDoPacote, pastaDosClipes;
        public Dictionary<string, string> clipes = new Dictionary<string, string>();
        /// (de, para) dos clipes que a tabela renomeia
        public List<(string de, string para)> renomear = new List<(string, string)>();
    }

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
        /// [-modelarRemoverOssos]. Sai com 1 quando algum pacote é recusado ou não há pacote.
        public static void EmLote()
        {
            var a = Environment.GetCommandLineArgs();
            string Opcao(string k) { var i = Array.IndexOf(a, k); return i >= 0 && i + 1 < a.Length ? a[i + 1] : null; }
            var arquivo = Opcao("-modelarRelatorio") ?? "Logs/modelar-pacote.txt";
            var codigo = 1;
            try
            {
                var r = Instalar(Opcao("-modelarOrigem"), Opcao("-modelarPacotes")?.Split(','), arquivo, a.Contains("-modelarRemoverOssos"));
                codigo = r.recusados > 0 ? 1 : 0;
                Debug.Log(r.relatorio);
            }
            catch (Exception e) { Debug.LogError(e); }
            EditorApplication.Exit(codigo);
        }

        public struct Resultado { public int montados, recusados; public string relatorio; }

        sealed class Item
        {
            public Pacote pacote;
            public Registro registro;
            public Alvos alvos;
            public string instalada;
            public List<string> avisos = new List<string>();
        }

        /// `origem` nula remonta o que já está no projeto. `removerOssos` tira do prefab o osso que saiu do pacote, se o jogo não pôs nada nele.
        public static Resultado Instalar(string origem, string[] quais, string arquivoDoRelatorio, bool removerOssos = false)
        {
            var relogio = System.Diagnostics.Stopwatch.StartNew();
            if (arquivoDoRelatorio != null)
            {
                // o relatório é conferido antes de qualquer mudança
                Directory.CreateDirectory(Path.GetDirectoryName(Path.GetFullPath(arquivoDoRelatorio)));
                File.WriteAllText(arquivoDoRelatorio, "");
            }
            var texto = new StringBuilder();
            var r = new Resultado();
            void Recusar(string id, string porque, string como = "RECUSADO") { r.recusados++; texto.AppendLine(como + " " + id + ": " + porque); }

            var projeto = new Projeto();
            string[] ids;
            if (origem == null) ids = quais ?? projeto.registros.Select(x => x.Id).Distinct().OrderBy(n => n, StringComparer.Ordinal).ToArray();
            else ids = quais ?? (Directory.Exists(origem) ? Directory.GetDirectories(origem).Select(Path.GetFileName)
                .Where(n => n != "comum" && !n.StartsWith(".") && File.Exists(Path.Combine(origem, n, "pacote.json"))).OrderBy(n => n, StringComparer.Ordinal).ToArray() : new string[0]);
            if (ids.Length == 0) Recusar("(pasta)", "não há pacote nenhum em " + (origem ?? "Assets") + ". Aponte para a pasta que tem os pacotes e a comum.");

            var itens = new List<Item>();
            foreach (var id in ids)
            {
                try { itens.Add(Preparar(projeto, origem, id)); }
                catch (Exception e) { Recusar(id, e is Recusa ? e.Message : e.GetType().Name + ": " + e.Message); }
            }

            if (origem != null)
                foreach (var classe in itens.Select(x => x.pacote.classe).Where(c => c != null).Distinct().ToList())
                {
                    var grupo = itens.Where(x => x.pacote.classe == classe).ToList();
                    var deFora = TrocaDaClasse(projeto, origem, classe, grupo);
                    if (deFora.Count == 0) continue;
                    foreach (var x in grupo) Recusar(x.pacote.id, "a pasta comum '" + classe + "' mudaria e deixaria para trás " + string.Join(", ", deFora) + ". Instale junto as versões novas deles.");
                    itens.RemoveAll(x => x.pacote.classe == classe);
                }

            // a classe entra inteira ou volta inteira; o que não tem classe vai sozinho
            foreach (var grupo in itens.GroupBy(x => x.pacote.classe ?? "/" + x.pacote.id).Select(g => g.ToList()).ToList())
            {
                var volta = new Volta();
                string fazendo = null;
                try
                {
                    foreach (var x in grupo) Guardar(volta, origem, x);
                    var presos = volta.Presos();
                    if (presos.Count > 0) throw new Recusa("não aceitam escrita: " + string.Join(", ", presos) + ". Libere os arquivos; nada foi mudado.");
                    if (origem != null)
                        foreach (var x in grupo)
                            foreach (var c in x.pacote.arquivos) Copiar(Path.Combine(origem, c), x.pacote.destinos[c]);
                    AssetDatabase.Refresh(ImportAssetOptions.ForceSynchronousImport);
                    foreach (var x in grupo)
                    {
                        fazendo = x.pacote.id;
                        Montador.Montar(x.pacote, x.alvos, x.registro, x.avisos, removerOssos);
                        Registrar(x);
                    }
                    foreach (var x in grupo)
                    {
                        r.montados++;
                        texto.AppendLine("MONTADO " + x.pacote.id + " " + x.pacote.versao + (x.instalada == null ? " (novo)" : " (antes " + x.instalada + ")") + ": " + x.alvos.prefab);
                        foreach (var a in x.avisos) texto.AppendLine("  aviso: " + a);
                    }
                }
                catch (Exception e)
                {
                    var ficou = volta.Desfazer();
                    var causa = e is Recusa ? e.Message : e.ToString();
                    foreach (var x in grupo)
                        Recusar(x.pacote.id, (fazendo == null || fazendo == x.pacote.id ? causa : "a classe voltou inteira por causa de '" + fazendo + "'.") +
                            (ficou.Count == 0 ? " O que havia continua como estava." : " NÃO voltaram: " + string.Join(", ", ficou) + "."), fazendo == null ? "RECUSADO" : "FALHOU");
                }
            }
            Atrasados(texto);
            // o git não pode converter o fim de linha: o sha256 é dos bytes
            if (Directory.Exists(Pacotes) && !File.Exists(Pacotes + "/.gitattributes")) File.WriteAllText(Pacotes + "/.gitattributes", "* -text\n");
            texto.AppendLine(r.montados + " montado(s), " + r.recusados + " recusado(s), em " + relogio.Elapsed.TotalSeconds.ToString("F1", CultureInfo.InvariantCulture) + " s");
            r.relatorio = texto.ToString();
            if (arquivoDoRelatorio != null) File.WriteAllText(arquivoDoRelatorio, r.relatorio);
            return r;
        }

        static string Pasta(string caminho) => Path.GetDirectoryName(caminho).Replace('\\', '/');

        // tudo o que se confere antes de mudar qualquer coisa
        static Item Preparar(Projeto projeto, string origem, string id)
        {
            var x = new Item();
            var (registro, prefab) = projeto.Achar(id);
            x.registro = registro;
            var pastaDoPacote = registro?.Onde("pacote") is string m ? Pasta(m) : Pacotes + "/" + id;
            var classeInstalada = registro?.Classe;
            string PastaComum(string classe) => projeto.registros.Where(o => o.Classe == classe).Select(o => o.Onde("comum")).FirstOrDefault(c => c != null) is string c ? Pasta(c) : Pacotes + "/comum/" + classe;
            string NoProjeto(string rel) => rel.StartsWith("comum/", StringComparison.Ordinal)
                ? PastaComum(rel.Split('/')[1]) + "/" + rel.Substring(rel.IndexOf('/', 6) + 1)
                : pastaDoPacote + rel.Substring(rel.IndexOf('/'));
            var p = x.pacote = Pacote.Abrir(origem ?? "Assets", id, origem == null ? NoProjeto : rel => Path.Combine(origem, rel));
            foreach (var c in p.arquivos) p.destinos[c] = NoProjeto(c);

            var a = x.alvos = new Alvos { pastaDoPacote = pastaDoPacote };
            a.pasta = registro != null ? Pasta(registro.caminho) : prefab != null ? Pasta(prefab) : Gerado + "/" + id;
            a.prefab = prefab ?? a.pasta + "/" + id + ".prefab";
            a.avatar = registro?.Onde("avatar") ?? a.pasta + "/" + id + ".avatar.asset";
            a.controlador = registro?.Onde("controlador") ?? a.pasta + "/" + id + ".teste.controller";
            a.registro = a.pasta + "/instalado.json";
            if (prefab == null && File.Exists(a.prefab)) throw new Recusa("já existe '" + a.prefab + "', que não é o prefab deste pacote. Mova-o ou apague-o.");

            var versaoDoPrefab = prefab == null ? null : AssetDatabase.LoadAssetAtPath<GameObject>(prefab).GetComponent<PacoteModelar>().versao;
            x.instalada = registro != null ? Pacote.Campo(registro.manifesto, "versao") as string : versaoDoPrefab;
            p.ConferirPassagem(registro?.manifesto, x.avisos);
            if (registro == null && versaoDoPrefab != null && Pacote.Comparar(p.versao, versaoDoPrefab) < 0)
                throw new Recusa("a versão " + p.versao + " é menor que a do prefab, " + versaoDoPrefab + ". Instale uma versão maior.");

            if (prefab != null) ConferirPrefab(prefab, x.avisos);

            if (p.classe != null)
            {
                var daClasse = projeto.registros.Where(o => o.Classe == p.classe).ToList();
                a.pastaDosClipes = daClasse.SelectMany(o => o.guids.Keys.Where(k => k.StartsWith("clipe:", StringComparison.Ordinal)).Select(o.Onde)).FirstOrDefault(c => c != null) is string onde ? Pasta(onde) : Gerado + "/comum/" + p.classe;
                string Atual(string clipe) => daClasse.Select(o => o.Onde("clipe:" + clipe)).FirstOrDefault(c => c != null) ?? a.pastaDosClipes + "/" + clipe + ".anim";
                foreach (var c in Pacote.Lista(Pacote.Campo(p.manifesto, "clipes")).Select(Pacote.Objeto)) a.clipes[(string)Pacote.Campo(c, "id")] = Atual((string)Pacote.Campo(c, "id"));
                var tabela = Pacote.Objeto(Pacote.Campo(Pacote.Objeto(Pacote.Campo(p.manifesto, "tabela")), "clipes"));
                foreach (var par in tabela ?? new Dictionary<string, object>())
                {
                    var velho = Atual(par.Key);
                    if (!File.Exists(velho)) continue;
                    if (par.Value is string novo && a.clipes.ContainsKey(novo))
                    {
                        var para = Pasta(velho) + "/" + novo + ".anim";
                        if (!File.Exists(para)) a.renomear.Add((velho, para));
                        a.clipes[novo] = para;
                    }
                    else if (par.Value == null) x.avisos.Add("o clipe '" + par.Key + "' saiu do pacote; o arquivo fica, sem atualização");
                }
            }
            return x;
        }

        // o que impediria gravar o prefab, visto antes de copiar
        static void ConferirPrefab(string prefab, List<string> avisos)
        {
            var g = AssetDatabase.LoadAssetAtPath<GameObject>(prefab);
            string Caminho(Transform t) => t.parent == null ? t.name : Caminho(t.parent) + "/" + t.name;
            var quebrados = g.GetComponentsInChildren<Transform>(true).Where(t => GameObjectUtility.GetMonoBehavioursWithMissingScriptCount(t.gameObject) > 0).Select(Caminho).ToList();
            if (quebrados.Count > 0) throw new Recusa("o prefab " + prefab + " tem script faltando em " + string.Join(", ", quebrados) + ", e a Unity não grava um prefab assim. Restaure o script ou retire o componente e instale de novo.");
            var aberto = PrefabStageUtility.GetCurrentPrefabStage();
            if (aberto == null || aberto.assetPath != prefab) return;
            if (aberto.scene.isDirty) throw new Recusa("o prefab " + prefab + " está aberto com alteração não salva. Salve ou descarte, feche e instale de novo.");
            StageUtility.GoToMainStage();
            avisos.Add("o prefab estava aberto e foi fechado antes de atualizar");
        }

        static void Guardar(Volta volta, string origem, Item x)
        {
            var a = x.alvos;
            if (origem != null) foreach (var c in x.pacote.destinos.Values) volta.Guardar(c);
            foreach (var c in new[] { a.prefab, a.avatar, a.controlador, a.registro }) volta.Guardar(c);
            foreach (var c in a.clipes.Values) volta.Guardar(c);
            foreach (var (de, para) in a.renomear) { volta.Guardar(de); volta.Guardar(para); }
        }

        static void Registrar(Item x)
        {
            var a = x.alvos;
            var guids = new Dictionary<string, string>();
            void Um(string chave, string caminho) { var g = AssetDatabase.AssetPathToGUID(caminho); if (!string.IsNullOrEmpty(g) && File.Exists(caminho)) guids[chave] = g; }
            Um("prefab", a.prefab);
            Um("avatar", a.avatar);
            Um("controlador", a.controlador);
            Um("pacote", a.pastaDoPacote + "/pacote.json");
            var esqueleto = x.pacote.destinos.FirstOrDefault(d => d.Key.EndsWith("/esqueleto.json", StringComparison.Ordinal)).Value;
            if (esqueleto != null) Um("comum", esqueleto);
            foreach (var c in a.clipes) Um("clipe:" + c.Key, c.Value);
            var texto = Registro.Texto(guids, File.ReadAllText(a.pastaDoPacote + "/pacote.json"));
            if (!File.Exists(a.registro) || File.ReadAllText(a.registro) != texto) File.WriteAllText(a.registro, texto);
            AssetDatabase.ImportAsset(a.registro, ImportAssetOptions.ForceSynchronousImport);
        }

        // os instalados da classe que não vêm junto, quando o que chega muda um arquivo da pasta comum
        static List<string> TrocaDaClasse(Projeto projeto, string origem, string classe, List<Item> chegam)
        {
            var muda = chegam.SelectMany(x => x.pacote.destinos).Where(d => d.Key.StartsWith("comum/", StringComparison.Ordinal))
                .Any(d => File.Exists(d.Value) && Pacote.Sha256(File.ReadAllBytes(d.Value)) != Pacote.Sha256(File.ReadAllBytes(Path.Combine(origem, d.Key))));
            if (!muda) return new List<string>();
            return projeto.registros.Where(o => o.Classe == classe).Select(o => o.Id).Distinct().Where(id => chegam.All(x => x.pacote.id != id)).ToList();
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
            var projeto = new Projeto();
            foreach (var registro in projeto.registros)
            {
                if (!(registro.Onde("pacote") is string m)) continue;
                var comum = registro.Onde("comum") is string c ? Pasta(c) : null;
                try { Pacote.Abrir("Assets", registro.Id, rel => rel.StartsWith("comum/", StringComparison.Ordinal) && comum != null ? comum + "/" + rel.Split('/').Last() : Pasta(m) + rel.Substring(rel.IndexOf('/'))); }
                catch (Exception e) { texto.AppendLine("aviso: o pacote instalado '" + registro.Id + "' ficou para trás: " + e.Message); }
            }
        }
    }
}
