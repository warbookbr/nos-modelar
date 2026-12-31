// O que o prefab montado leva para o jogo: a identidade do pacote, a tabela de clipes, as medidas do corpo e a entrega dos eventos dos
// clipes. As listas escondidas dizem o que o instalador criou; o que não está nelas é do jogo e não é tocado.
using System;
using System.Collections.Generic;
using UnityEngine;

namespace Modelar.Pacote
{
    public sealed class PacoteModelar : MonoBehaviour
    {
        [Serializable]
        public sealed class Clipe
        {
            public string id;
            public AnimationClip clipe;
            public bool repete;
            public float duracao;
            public bool temVelocidade;
            public Vector3 velocidade;
            // o espaço que a malha de perto ocupa no clipe inteiro, em metros a partir da raiz; falso no pacote que não traz a medida.
            // Esquerda e direita são as do objeto, que olha para +Z (a esquerda dele é -X na Unity).
            public bool temMedidas;
            public float largura;
            public float ladoMaior;
            public float esquerda;
            public float direita;
            public float altura;
            public float frente;
            public float atras;
        }

        public string id;
        public string versao;
        public List<Clipe> clipes = new List<Clipe>();

        public bool temDados;
        public float altura;
        public float raio;
        public Vector3 centroDeMassa;
        public Vector3 olhos;

        [HideInInspector] public List<Transform> nos = new List<Transform>();
        [HideInInspector] public List<string> chaves = new List<string>();
        [HideInInspector] public List<Renderer> renderizadores = new List<Renderer>();
        [HideInInspector] public List<string> ossosGuardados = new List<string>();
        [HideInInspector] public List<GameObject> pontos = new List<GameObject>();
        // o que o instalador gravou: um valor só é trocado enquanto continua sendo este
        [HideInInspector] public List<string> gravados = new List<string>();
        [HideInInspector] public bool criouLod;
        [HideInInspector] public List<string> lodNiveis = new List<string>();
        [HideInInspector] public List<float> lodAlturas = new List<float>();
        [HideInInspector] public float lodTamanho;

        /// Nomes: "evento:<nome>", "contato:<apoio>/<ponto>" e "solta:<apoio>/<ponto>".
        public event Action<string> Evento;

        // chamado pelos eventos de animação
        public void ModelarEvento(string nome) => Evento?.Invoke(nome);

        public Clipe Achar(string nome) => clipes.Find(c => c.id == nome);
    }
}
