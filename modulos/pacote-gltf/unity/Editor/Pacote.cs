// A leitura e a conferência de uma pasta de pacote, sem tocar em asset nenhum: formato, campos, caminhos, sha256 de cada arquivo, clipes do
// manifesto dentro de clipes.glb e a passagem da versão instalada para a que chega.
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;

namespace Modelar.Pacote.Editor
{
    internal sealed class Recusa : Exception { public Recusa(string m) : base(m) { } }

    internal sealed class Pacote
    {
        public const string Formato = "modelar.pacote@1";
        // o teste do módulo confere que esta lista é a do formato
        public static readonly string[] Campos = {
            "formato", "id", "versao", "perfil", "licenca", "autoria", "versaoAnterior", "tabela", "importador", "origem", "nomeDaCena",
            "arquivos", "esqueleto", "clipes", "niveis", "materiais", "encaixes", "colisores", "boneco", "dados", "pecas", "zonas" };
        static readonly Regex Id = new Regex("^[a-z0-9][a-z0-9-]*$");
        static readonly Regex Versao = new Regex(@"^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$");

        public string id, versao, classe;
        Func<string, string> onde;
        /// onde cada arquivo está ou vai ficar no projeto, por caminho de dentro da saída
        public readonly Dictionary<string, string> destinos = new Dictionary<string, string>();
        public Dictionary<string, object> manifesto;
        /// caminho relativo à pasta de saída (`<id>/...` ou `comum/<classe>/...`), na ordem do manifesto, com o manifesto por último
        public readonly List<string> arquivos = new List<string>();

        public static Dictionary<string, object> Objeto(object v) => v as Dictionary<string, object>;
        public static List<object> Lista(object v) => v as List<object> ?? new List<object>();
        public static object Campo(Dictionary<string, object> o, string k) => o != null && o.TryGetValue(k, out var v) ? v : null;
        static string Texto(Dictionary<string, object> o, string k) => Campo(o, k) as string ?? throw new Recusa("o manifesto não tem o texto '" + k + "'. Monte o pacote de novo.");

        public static string Sha256(byte[] b)
        {
            using (var h = SHA256.Create()) return string.Concat(h.ComputeHash(b).Select(x => x.ToString("x2")));
        }

        public static Dictionary<string, object> LerManifesto(string arquivo)
        {
            Dictionary<string, object> m;
            try { m = Objeto(Json.Ler(File.ReadAllText(arquivo, Encoding.UTF8))); }
            catch (Exception e) { throw new Recusa("'" + arquivo + "' não é um JSON que se leia (" + e.Message + "). Copie o pacote de novo."); }
            if (m == null) throw new Recusa("'" + arquivo + "' não é um manifesto. Copie o pacote de novo.");
            var formato = Campo(m, "formato") as string;
            if (formato != Formato) throw new Recusa("o formato é '" + formato + "' e este instalador só conhece " + Formato + ". Atualize o pacote com.modelar.pacote.");
            var estranho = m.Keys.FirstOrDefault(k => !Campos.Contains(k));
            if (estranho != null) throw new Recusa("o manifesto tem o campo '" + estranho + "', que este instalador não conhece. Atualize o pacote com.modelar.pacote.");
            return m;
        }

        /// `saida` é a pasta que tem `<id>/` e `comum/`.
        /// `onde` leva um caminho de dentro da saída (`<id>/...` ou `comum/<classe>/...`) ao arquivo no disco.
        public static Pacote Abrir(string saida, string id, Func<string, string> onde)
        {
            var p = new Pacote { onde = onde };
            var manifesto = onde(id + "/pacote.json");
            if (!File.Exists(manifesto)) throw new Recusa("não há '" + id + "/pacote.json' em " + saida + ". Aponte para a pasta que tem os pacotes e a comum.");
            var m = p.manifesto = LerManifesto(manifesto);
            p.id = Texto(m, "id");
            p.versao = Texto(m, "versao");
            if (p.id != id || !Id.IsMatch(p.id)) throw new Recusa("o manifesto diz '" + p.id + "' e a pasta é '" + id + "'. Renomeie a pasta ou monte o pacote de novo.");
            if (!Versao.IsMatch(p.versao)) throw new Recusa("a versão '" + p.versao + "' não é maior.menor.correção.");
            var esqueleto = Objeto(Campo(m, "esqueleto"));
            if (esqueleto != null)
            {
                p.classe = Texto(esqueleto, "classe");
                if (!Id.IsMatch(p.classe)) throw new Recusa("a classe '" + p.classe + "' não serve de pasta.");
            }
            foreach (var item in Lista(Campo(m, "arquivos")))
            {
                var a = Objeto(item);
                var caminho = Texto(a, "caminho");
                var partes = caminho.Split('/');
                var comum = partes[0] == "..";
                if (caminho.Contains("\\") || partes.Skip(comum ? 1 : 0).Any(x => x.Length == 0 || x.Trim('.').Length == 0 || x.Contains(":")) || (comum && (partes.Length != 4 || partes[1] != "comum" || partes[2] != p.classe)))
                    throw new Recusa("o caminho '" + caminho + "' sai da pasta do pacote.");
                var relativo = comum ? string.Join("/", partes.Skip(1)) : id + "/" + caminho;
                var papel = Texto(a, "papel");
                if (!CabeNoPapel(papel, caminho, p.classe)) throw new Recusa("'" + caminho + "' não pode ter o papel '" + papel + "': o instalador só copia os papéis que conhece, com o nome e a extensão deles. Monte o pacote de novo.");
                var no = onde(relativo);
                if (!File.Exists(no)) throw new Recusa("falta o arquivo '" + relativo + "'. Copie o pacote inteiro, com a pasta comum, ou monte de novo.");
                var bytes = File.ReadAllBytes(no);
                var sha = Texto(a, "sha256");
                if (Sha256(bytes) != sha)
                    throw new Recusa("'" + relativo + "' não é o arquivo que o manifesto registrou. " + (TrocouFimDeLinha(relativo, bytes, sha)
                        ? "Só o fim de linha mudou: o git o converteu. Ponha um .gitattributes com '* -text' na pasta do pacote e copie de novo."
                        : "Copie o pacote de novo; se o esqueleto ou os clipes da classe mudaram, monte este pacote de novo."));
                p.arquivos.Add(relativo);
            }
            p.arquivos.Add(id + "/pacote.json");
            if (Lista(Campo(m, "niveis")).Count == 0) throw new Recusa("o manifesto não tem nível nenhum. Monte o pacote de novo.");
            var ossos = new HashSet<string>(Lista(Campo(esqueleto, "ossos")).Select(x => Texto(Objeto(x), "nome")));
            foreach (var (campo, lista) in new[] { ("encaixe", Lista(Campo(m, "encaixes"))), ("colisor", Lista(Campo(m, "colisores"))) })
            {
                var vistos = new HashSet<string>();
                foreach (var x in lista.Select(Objeto))
                {
                    var nome = Texto(x, "id");
                    if (!Id.IsMatch(nome) || !vistos.Add(nome)) throw new Recusa("o " + campo + " '" + nome + "' tem id repetido ou que não serve. Monte o pacote de novo.");
                    if (!ossos.Contains(Texto(x, "osso"))) throw new Recusa("o " + campo + " '" + nome + "' cita o osso '" + Texto(x, "osso") + "', que o esqueleto não tem. Corrija as declarações e monte o pacote de novo.");
                }
            }
            foreach (var n in Lista(Campo(m, "niveis")).Select(Objeto))
            {
                if (!Id.IsMatch(Texto(n, "nome")) || !p.arquivos.Contains(id + "/" + Texto(n, "arquivo"))) throw new Recusa("um nível do manifesto aponta para arquivo que não está listado.");
            }
            var deClipes = Lista(Campo(m, "clipes")).Count;
            if (deClipes > 0 && Campo(esqueleto, "avatar") as string == "humanoid")
                throw new Recusa("o pacote pede avatar Humanoid e traz " + deClipes + " clipes, que são curvas de osso: com Humanoid a Unity só anima por curva de músculo, e o objeto ficaria parado. Monte o pacote de novo sem --avatar=humanoid, que sai com o avatar genérico e toca os clipes.");
            p.ConferirClipes();
            return p;
        }

        void ConferirClipes()
        {
            var declarados = Lista(Campo(manifesto, "clipes")).Select(c => Texto(Objeto(c), "id")).ToList();
            if (declarados.Count == 0) return;
            if (declarados.Any(c => !Id.IsMatch(c.Replace(".", "-")))) throw new Recusa("um clipe tem nome que não serve de arquivo.");
            var glb = arquivos.FirstOrDefault(a => a == "comum/" + classe + "/clipes.glb");
            if (glb == null) throw new Recusa("o manifesto declara clipes e não lista clipes.glb. Monte o pacote de novo.");
            var bytes = File.ReadAllBytes(onde(glb));
            var json = Objeto(Json.Ler(Encoding.UTF8.GetString(bytes, 20, BitConverter.ToInt32(bytes, 12))));
            var dentro = Lista(Campo(json, "animations")).Select(a => Texto(Objeto(a), "name")).ToList();
            var falta = declarados.Except(dentro).ToList();
            if (falta.Count > 0) throw new Recusa("clipes.glb não tem o clipe '" + string.Join("', '", falta) + "', que o manifesto declara. Monte o pacote de novo.");
        }

        // cada papel tem um nome e uma extensão; nada além disso entra em Assets
        static bool CabeNoPapel(string papel, string caminho, string classe)
        {
            var comum = "../comum/" + classe + "/";
            switch (papel)
            {
                case "nivel": return Regex.IsMatch(caminho, @"^modelo\.[a-z0-9][a-z0-9-]*\.glb$");
                case "relatorio": return caminho == "relatorio.json";
                case "esqueleto": return classe != null && caminho == comum + "esqueleto.json";
                case "clipes": return classe != null && caminho == comum + "clipes.glb";
                case "movimentos": return classe != null && caminho == comum + "movimentos.json";
                case "imagem": return Regex.IsMatch(caminho, @"^imagens/[a-z0-9][a-z0-9.-]*\.png$");
                case "peca": return Regex.IsMatch(caminho, @"^pecas/[a-z0-9][a-z0-9-]*\.glb$");
                default: return false;
            }
        }

        static bool TrocouFimDeLinha(string caminho, byte[] bytes, string registrado)
        {
            if (!caminho.EndsWith(".json", StringComparison.Ordinal)) return false;
            var lf = Encoding.UTF8.GetString(bytes).Replace("\r\n", "\n");
            return new[] { lf, lf.Replace("\n", "\r\n") }.Any(t => Sha256(Encoding.UTF8.GetBytes(t)) == registrado);
        }

        public static int Comparar(string a, string b)
        {
            var x = a.Split('.').Select(int.Parse).ToArray();
            var y = b.Split('.').Select(int.Parse).ToArray();
            for (var i = 0; i < 3; i++) if (x[i] != y[i]) return x[i].CompareTo(y[i]);
            return 0;
        }

        static List<string> Nomes(Dictionary<string, object> m, string grupo)
        {
            var niveis = Lista(Campo(m, "niveis")).Select(Objeto);
            switch (grupo)
            {
                case "nos": return niveis.SelectMany(n => Lista(Campo(n, "nos")).Select(x => Texto(n, "nome") + "/" + Texto(Objeto(x), "nome"))).ToList();
                case "materiais": return Lista(Campo(m, "materiais")).Select(x => Texto(Objeto(x), "id")).ToList();
                case "clipes": return Lista(Campo(m, "clipes")).Select(x => Texto(Objeto(x), "id")).ToList();
                case "niveis": return niveis.Select(n => Texto(n, "nome")).ToList();
                case "ossos": return Lista(Campo(Objeto(Campo(m, "esqueleto")), "ossos")).Select(x => Texto(Objeto(x), "nome")).ToList();
                default: return Lista(Campo(m, "clipes")).Select(Objeto).SelectMany(c => Lista(Campo(c, "eventos")).Select(e => Texto(c, "id") + "/" + Texto(Objeto(e), "nome"))).Distinct().ToList();
            }
        }

        /// O destino que a tabela dá a um nome (`nivel/nome` ou `nome`); `achou` diz se a tabela fala dele.
        public static string Destino(Dictionary<string, object> manifesto, string grupo, string nome, out bool achou)
        {
            var t = Objeto(Campo(Objeto(Campo(manifesto, "tabela")), grupo));
            var curto = nome.Substring(nome.IndexOf('/') + 1);
            achou = t != null && (t.ContainsKey(nome) || t.ContainsKey(curto));
            return achou ? Campo(t, t.ContainsKey(nome) ? nome : curto) as string : null;
        }

        /// Recusa a versão rebaixada e o nome que sumiu sem a tabela dizer para onde.
        public void ConferirPassagem(Dictionary<string, object> instalado, List<string> avisos)
        {
            if (instalado == null) return;
            var antes = Texto(instalado, "versao");
            var ordem = Comparar(versao, antes);
            if (ordem < 0) throw new Recusa("a versão " + versao + " é menor que a instalada, " + antes + ". Instale uma versão maior; para voltar de propósito, apague a pasta instalada e o prefab, sabendo que as referências se perdem.");
            if (ordem == 0 && Campo(manifesto, "arquivos") is List<object> && !Iguais(instalado)) avisos.Add("a versão " + versao + " já estava instalada com outros arquivos; suba a versão a cada mudança");
            // o clipe renomeado mantém a referência no jogo, mas o nome e a velocidade que o jogo escreveu não mudam sozinhos
            var velhos = Lista(Campo(instalado, "clipes")).Select(Objeto).ToList();
            var novos = Lista(Campo(manifesto, "clipes")).Select(Objeto).ToDictionary(c => Texto(c, "id"));
            foreach (var velho in velhos)
            {
                var nome = Texto(velho, "id");
                var para = Destino(manifesto, "clipes", nome, out _);
                if (para == null || novos.ContainsKey(nome) || !novos.TryGetValue(para, out var novo)) continue;
                var (de, ate) = (Velocidade(velho), Velocidade(novo));
                avisos.Add("o clipe '" + nome + "' passou a se chamar '" + para + "'" + (de == ate ? "" : " e a velocidade dele passou de " + de + " para " + ate));
            }
            var faltam = new List<string>();
            foreach (var grupo in new[] { "niveis", "nos", "ossos", "materiais", "clipes", "eventos" })
                foreach (var nome in Nomes(instalado, grupo).Select(n => grupo == "nos" ? NoNivelNovo(n) : n).Except(Nomes(manifesto, grupo)))
                {
                    Destino(manifesto, grupo, nome, out var achou);
                    if (!achou) faltam.Add(grupo + ": " + nome);
                }
            if (faltam.Count == 0) return;
            var anterior = Campo(manifesto, "versaoAnterior") as string;
            var salto = anterior != null && Comparar(anterior, antes) > 0 ? " A tabela parte da versão " + anterior + ": instale essa antes." : " Monte o pacote com --tabela.";
            throw new Recusa("somem nomes que o jogo pode usar e a tabela não diz o destino: " + string.Join(", ", faltam) + "." + salto);
        }

        static string Velocidade(Dictionary<string, object> clipe) => Campo(clipe, "velocidade") is List<object> v
            ? Math.Sqrt(v.Sum(x => Math.Pow(Convert.ToDouble(x, CultureInfo.InvariantCulture), 2))).ToString("0.##", CultureInfo.InvariantCulture) + " m/s"
            : "nenhuma";

        // o nível que a tabela renomeia leva junto os nós dele
        string NoNivelNovo(string nome)
        {
            var corte = nome.IndexOf('/');
            var novo = Destino(manifesto, "niveis", nome.Substring(0, corte), out var achou);
            return achou && novo != null ? novo + nome.Substring(corte) : nome;
        }

        bool Iguais(Dictionary<string, object> instalado)
        {
            string Resumo(Dictionary<string, object> m) => string.Join(",", Lista(Campo(m, "arquivos")).Select(a => Campo(Objeto(a), "sha256") as string));
            return Resumo(instalado) == Resumo(manifesto);
        }
    }
}
