using System; using System.IO; using System.Linq; using System.Collections.Generic; using System.Globalization; using UnityEngine; using UnityEditor; using UnityEditor.Animations; using UnityEditor.SceneManagement;
public static class Prova {
  static string L=""; static void W(string s){ L+=s+"\n"; }
  public static void Rodar(){ try{ Fazer(); }catch(Exception e){ W("ERRO "+e); } File.WriteAllText("resultado.txt",L); EditorApplication.Exit(L.Contains("ERRO")?1:0); }
  static void Fazer(){
    var meta=File.ReadAllLines("clipes.txt").Select(l=>l.Split(' ')).ToDictionary(p=>p[0],p=>(dur:float.Parse(p[1],CultureInfo.InvariantCulture),rep:p[2]=="true"));
    var esp=File.ReadAllLines("esperado.txt").Where(l=>l.Length>3).Select(l=>l.Split(' ')).ToList();
    var prefabs=new List<GameObject>();
    foreach(var nome in new[]{"corpo-1500","corpo-5000"}){
      var cam="Assets/modelos/"+nome+".glb"; var subs=AssetDatabase.LoadAllAssetsAtPath(cam);
      var clipes=subs.OfType<AnimationClip>().ToList(); W(nome+" clipes "+string.Join(",",clipes.Select(c=>c.name+" dur="+c.length+" loop="+c.isLooping+" legacy="+c.legacy)));
      var go=(GameObject)UnityEngine.Object.Instantiate(AssetDatabase.LoadAssetAtPath<GameObject>(cam)); go.name=nome;
      foreach(var r in go.GetComponentsInChildren<SkinnedMeshRenderer>()) W("  pele "+r.name+" ossos="+r.bones.Length+" tri="+r.sharedMesh.triangles.Length/3+" vert="+r.sharedMesh.vertexCount+" foraDaTela="+r.updateWhenOffscreen);
      W("  animator="+(go.GetComponentsInChildren<Animator>().Length));
      foreach(var x in go.GetComponentsInChildren<Animator>().Where(x=>x.gameObject!=go)) UnityEngine.Object.DestroyImmediate(x);
      var an=go.GetComponent<Animator>(); if(an==null) an=go.AddComponent<Animator>();
      var av=AvatarBuilder.BuildGenericAvatar(go,""); W("  avatar valido="+av.isValid+" humano="+av.isHuman); AssetDatabase.CreateAsset(av,"Assets/"+nome+"-avatar.asset"); an.avatar=av;
      var ctl=AnimatorController.CreateAnimatorControllerAtPath("Assets/"+nome+".controller");
      foreach(var c in clipes){ var k=UnityEngine.Object.Instantiate(c); k.name=c.name; var s=AnimationUtility.GetAnimationClipSettings(k); s.loopTime=meta[c.name].rep; AnimationUtility.SetAnimationClipSettings(k,s); AssetDatabase.CreateAsset(k,"Assets/"+nome+"-"+c.name+".anim"); var st=ctl.layers[0].stateMachine.AddState(c.name); st.motion=k; }
      an.runtimeAnimatorController=ctl; an.cullingMode=AnimatorCullingMode.AlwaysAnimate; an.applyRootMotion=false;
      var ossos=go.GetComponentsInChildren<Transform>().GroupBy(t=>t.name).ToDictionary(g=>g.Key,g=>g.First());
      foreach(var g in esp.GroupBy(p=>p[0])){ double pior=0; string onde=""; int cont=0; double piorS=0;
        foreach(var gi in g.GroupBy(p=>p[1])){ float t=float.Parse(gi.Key,CultureInfo.InvariantCulture); float nt=t/meta[g.Key].dur; an.Rebind(); an.Play(g.Key,0,nt>=1f?0.999999f:nt); an.Update(0f);
          foreach(var p in gi){ if(!ossos.ContainsKey(p[2])){ W("ERRO osso ausente "+p[2]); continue; } var v=new Vector3(-float.Parse(p[3],CultureInfo.InvariantCulture),float.Parse(p[4],CultureInfo.InvariantCulture),float.Parse(p[5],CultureInfo.InvariantCulture)); double d=(ossos[p[2]].position-v).magnitude*1000; cont++; if(d>pior){pior=d;onde=p[2]+" t="+gi.Key;} } }
        W(string.Format(CultureInfo.InvariantCulture,"  {0}: {1} posicoes, pior {2:F4} mm em {3}",g.Key,cont,pior,onde)); }
      prefabs.Add(PrefabUtility.SaveAsPrefabAsset(go,"Assets/"+nome+".prefab")); UnityEngine.Object.DestroyImmediate(go);
    }
    var cena=EditorSceneManager.NewScene(NewSceneSetup.DefaultGameObjects,NewSceneMode.Single); var m=new GameObject("medidor").AddComponent<Medidor>(); m.modelos=prefabs.ToArray(); Camera.main.transform.position=new Vector3(0,3,-9); Camera.main.transform.LookAt(new Vector3(0,1,3));
    EditorSceneManager.SaveScene(cena,"Assets/cena.unity"); PlayerSettings.fullScreenMode=FullScreenMode.Windowed; PlayerSettings.runInBackground=true; PlayerSettings.enableFrameTimingStats=true;
    var r2=BuildPipeline.BuildPlayer(new[]{"Assets/cena.unity"},"build/prova.exe",BuildTarget.StandaloneWindows64,BuildOptions.Development); W("build "+r2.summary.result+" erros="+r2.summary.totalErrors);
  }
}
