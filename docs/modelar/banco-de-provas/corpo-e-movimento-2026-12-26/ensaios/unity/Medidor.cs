/* Mede o custo de cópias animadas. O quadro fica preso à taxa do monitor, então o que vale é o tempo de trabalho por quadro
   (FrameTimingManager, sem a espera) e os marcadores da animação e da pele. */
using System.IO; using System.Linq; using System.Collections.Generic; using System.Globalization; using UnityEngine; using Unity.Profiling;
public class Medidor : MonoBehaviour {
  public GameObject[] modelos; static readonly int[] NS={40,400}; static readonly SkinWeights[] PS={SkinWeights.TwoBones,SkinWeights.FourBones};
  static readonly string[] MARCAS={"PreLateUpdate.DirectorUpdateAnimationBegin","PreLateUpdate.DirectorUpdateAnimationEnd","PostLateUpdate.UpdateAllSkinnedMeshes","MeshSkinning.Update","Animators.Update"};
  List<GameObject> vivos=new List<GameObject>(); int fase=-1,quadro; List<double> pr=new List<double>(),re=new List<double>(),gp=new List<double>(); List<double>[] mk; ProfilerRecorder[] rec; string saida=""; FrameTiming[] ft=new FrameTiming[1];
  int m,ni,pi; bool anima; float ini;
  void Start(){ Application.targetFrameRate=-1; QualitySettings.vSyncCount=0; Screen.SetResolution(1280,720,false); rec=MARCAS.Select(x=>new ProfilerRecorder(x,1,ProfilerRecorderOptions.Default|ProfilerRecorderOptions.SumAllSamplesInFrame)).ToArray(); foreach(var r in rec) r.Start(); Prox(); }
  void Prox(){ fase++; quadro=0; ini=Time.realtimeSinceStartup; pr.Clear(); re.Clear(); gp.Clear(); mk=MARCAS.Select(_=>new List<double>()).ToArray(); foreach(var g in vivos) Destroy(g); vivos.Clear();
    if(fase>=16){ File.WriteAllText(Path.Combine(Application.dataPath,"../custo.txt"),saida+"GPU "+SystemInfo.graphicsDeviceName+" CPU "+SystemInfo.processorType+"\n"); Application.Quit(); return; }
    anima=fase%2==1; m=(fase/2)%2; pi=(fase/4)%2; ni=fase/8; QualitySettings.skinWeights=PS[pi];
    for(int i=0;i<NS[ni];i++){ var g=Instantiate(modelos[m],new Vector3((i%20-9.5f)*.7f,0,(i/20)*.9f),Quaternion.identity); var a=g.GetComponent<Animator>(); a.Play(0,0,i/(float)NS[ni]); a.enabled=anima; vivos.Add(g);} }
  static double Med(List<double> l,double q=.5){ if(l.Count==0) return -1; l.Sort(); return l[(int)((l.Count-1)*q)]; }
  void Update(){ FrameTimingManager.CaptureFrameTimings(); quadro++; if(quadro>60 && FrameTimingManager.GetLatestTimings(1,ft)>0){ pr.Add(ft[0].cpuMainThreadFrameTime); re.Add(ft[0].cpuRenderThreadFrameTime); gp.Add(ft[0].gpuFrameTime); for(int i=0;i<rec.Length;i++) if(rec[i].Valid) mk[i].Add(rec[i].LastValue*1e-6); }
    if(quadro>60 && Time.realtimeSinceStartup-ini>5f){ saida+=string.Format(CultureInfo.InvariantCulture,"{0} pesos={1} n={2} anima={3} principal={4:F3} p95={5:F3} render={6:F3} gpu={7:F3} |",modelos[m].name,PS[pi],NS[ni],anima,Med(pr),Med(pr,.95),Med(re),Med(gp)); for(int i=0;i<rec.Length;i++) saida+=string.Format(CultureInfo.InvariantCulture," {0}={1:F3}",MARCAS[i].Split('.').Last(),Med(mk[i])); saida+=" quadros="+pr.Count+"\n"; File.WriteAllText(Path.Combine(Application.dataPath,"../parcial.txt"),saida); Prox(); } }
}
