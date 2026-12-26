/* Faces finas da carroceria em pedidos sorteados perto de cada perfil: node medir.mjs <perfis por vírgula> <pedidos por perfil>. */
const R=new URL('../../../../procedural/familias/carro-lowpoly/',import.meta.url).href;
const {carroLowpoly,CONTRATO_LIDO}=await import(R+'index.js');const {finas}=await import(R+'medir-picape.js');
const [,,quais,N]=process.argv;let s;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
for(const p of quais.split(',')){s=7;const c={...CONTRATO_LIDO.perfis[p].parametros};for(const k of['comprimento','largura','altura'])c[k]??=CONTRATO_LIDO.parametros[k].padrao;
 let ok=0,com=0,tot=0,max=0,rec=0;const t=Date.now();
 for(let i=0;i<+N;i++){const q={perfil:p};for(const k of['comprimento','largura','altura'])q[k]=Math.round(c[k]*(0.93+0.14*rnd())/10)*10;
  let m;try{m=carroLowpoly(q)}catch{rec++;continue}ok++;const f=finas(m);if(f){com++;tot+=f;max=Math.max(max,f)}}
 console.log(p,'construidos',ok,'recusados',rec,'com finas',com,'pior',max,'total',tot,Date.now()-t+'ms')}
