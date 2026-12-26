// Leitor de JSON pequeno, para o pacote não depender de outro: objeto vira Dictionary, lista vira List, número vira double.
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Text;

namespace Modelar.Pacote.Editor
{
    internal static class Json
    {
        public static object Ler(string texto)
        {
            var i = 0;
            var v = Valor(texto, ref i);
            Brancos(texto, ref i);
            if (i != texto.Length) throw new FormatException("sobra texto depois do JSON");
            return v;
        }

        static void Brancos(string t, ref int i) { while (i < t.Length && char.IsWhiteSpace(t[i])) i++; }

        static void Exigir(string t, ref int i, char c)
        {
            Brancos(t, ref i);
            if (i >= t.Length || t[i] != c) throw new FormatException("JSON: esperava '" + c + "' na posição " + i);
            i++;
        }

        static bool Vem(string t, ref int i, char c)
        {
            Brancos(t, ref i);
            if (i >= t.Length || t[i] != c) return false;
            i++;
            return true;
        }

        static object Valor(string t, ref int i)
        {
            Brancos(t, ref i);
            if (i >= t.Length) throw new FormatException("JSON incompleto");
            if (Vem(t, ref i, '{'))
            {
                var o = new Dictionary<string, object>();
                if (Vem(t, ref i, '}')) return o;
                do
                {
                    Brancos(t, ref i);
                    var k = Texto(t, ref i);
                    Exigir(t, ref i, ':');
                    o[k] = Valor(t, ref i);
                } while (Vem(t, ref i, ','));
                Exigir(t, ref i, '}');
                return o;
            }
            if (Vem(t, ref i, '['))
            {
                var l = new List<object>();
                if (Vem(t, ref i, ']')) return l;
                do l.Add(Valor(t, ref i)); while (Vem(t, ref i, ','));
                Exigir(t, ref i, ']');
                return l;
            }
            if (t[i] == '"') return Texto(t, ref i);
            foreach (var par in new[] { ("true", (object)true), ("false", (object)false), ("null", null) })
            {
                if (string.CompareOrdinal(t, i, par.Item1, 0, par.Item1.Length) != 0) continue;
                i += par.Item1.Length;
                return par.Item2;
            }
            var a = i;
            while (i < t.Length && "+-.eE0123456789".IndexOf(t[i]) >= 0) i++;
            return double.Parse(t.Substring(a, i - a), CultureInfo.InvariantCulture);
        }

        static string Texto(string t, ref int i)
        {
            Exigir(t, ref i, '"');
            var s = new StringBuilder();
            while (t[i] != '"')
            {
                var c = t[i++];
                if (c != '\\') { s.Append(c); continue; }
                var e = t[i++];
                if (e == 'u') { s.Append((char)int.Parse(t.Substring(i, 4), NumberStyles.HexNumber)); i += 4; }
                else s.Append(e == 'n' ? '\n' : e == 't' ? '\t' : e == 'r' ? '\r' : e == 'b' ? '\b' : e == 'f' ? '\f' : e);
            }
            i++;
            return s.ToString();
        }
    }
}
