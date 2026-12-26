using System; using System.IO; using System.Linq; using System.Collections.Generic; using System.Globalization; using UnityEngine; using Unity.Profiling;
public class Medidor : MonoBehaviour {
  public GameObject[] modelos; public int n = 40;
  List<GameObject> vivos = new List<GameObject>(); int fase = -1, quadro; List<double> cpu = new List<double>(), tot = new List<double>(); string saida = "";
  ProfilerRecorder rec; 
  // para cada modelo: sem animar (Animator desligado), animando
  void Start(){ Application.targetFrameRate=-1; QualitySettings.vSyncCount=0; Screen.SetResolution(1280,720,false); rec=ProfilerRecorder.StartNew(ProfilerCategory.Internal,"Main Thread",1); Prox(); }
  void Prox(){ fase++; quadro=0; cpu.Clear(); tot.Clear(); foreach(var g in vivos) Destroy(g); vivos.Clear();
    if(fase>=modelos.Length*6){ File.WriteAllText(Path.Combine(Application.dataPath,"../custo.txt"),saida+"GPU "+SystemInfo.graphicsDeviceName+" CPU "+SystemInfo.processorType+" skin "+SystemInfo.supportsComputeShaders+"\n"); Application.Quit(); return; }
    bool anima = fase%2==1; int m=(fase/2)%modelos.Length; int q=(fase/2)/modelos.Length; QualitySettings.skinWeights = q==0?SkinWeights.TwoBones: q==1?SkinWeights.FourBones:SkinWeights.Unlimited;
    for(int i=0;i<n;i++){ var g=Instantiate(modelos[m],new Vector3((i%10-4.5f)*1.2f,0,(i/10)*1.5f),Quaternion.identity); var a=g.GetComponent<Animator>(); a.Play(0,0,i/(float)n); a.enabled=anima; vivos.Add(g);} }
  void Update(){ quadro++; if(quadro>300){ cpu.Add(rec.LastValue*1e-6); tot.Add(Time.unscaledDeltaTime*1000);} 
    if(quadro==1800){ cpu.Sort(); tot.Sort(); int m=(fase/2)%modelos.Length; saida+=string.Format(CultureInfo.InvariantCulture,"{0} pesos={1} anima={2} n={3} quadro_mediana={4:F3} p95={5:F3} principal_mediana={6:F3}\n",modelos[m].name,QualitySettings.skinWeights,fase%2==1,n,tot[tot.Count/2],tot[(int)(tot.Count*.95)],cpu[cpu.Count/2]); Prox(); } }
}
