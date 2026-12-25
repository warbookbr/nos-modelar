/* jp-cortina-leito — biombo de hospital de quadro de tubo com rodinhas e cortina de tecido em pregas suaves.
 *
 * Gerada por ferramentas/pecas_macias.py do jogo; mude lá. Medidas em mm; frente em +z. */
import { gaiolaVarrida } from '../../nucleo/gaiola-varrida.js';
const PANOS = {"cortina-de-leito":{"pano":{"pontos":[[-832.94,0.0,2.71],[-828.17,-348.72,46.1],[-791.44,-10.76,47.64],[-876.86,-340.0,2.99],[-827.06,-0.07,-2.71],[-825.14,-349.76,38.1],[-871.55,-340.03,-2.99],[-787.94,-12.59,39.64],[-783.88,-363.96,46.1],[-749.99,-34.24,47.64],[-787.15,-363.02,38.1],[-753.49,-32.41,39.64],[-739.72,-368.71,2.88],[-708.49,-44.93,2.71],[-745.28,-369.06,-2.88],[-714.37,-44.93,-2.71],[-698.67,-358.83,-36.17],[-669.36,-32.41,-39.64],[-701.87,-359.93,-44.17],[-672.86,-34.24,-47.64],[-662.81,-346.28,-36.17],[-634.92,-12.59,-39.64],[-659.62,-345.34,-44.17],[-631.42,-10.76,-47.64],[-621.65,-340.04,2.92],[-595.8,-0.07,2.71],[-616.17,-340.31,-2.92],[-589.92,-0.07,-2.71],[-579.67,-348.3,41.87],[-554.29,-10.76,47.64],[-576.53,-349.35,33.87],[-550.79,-12.59,39.64],[-538.52,-362.67,41.87],[-512.85,-34.24,47.64],[-541.7,-361.68,33.87],[-516.35,-32.41,39.64],[-497.14,-369.11,2.85],[-471.35,-44.93,2.71],[-502.75,-369.08,-2.85],[-477.22,-44.93,-2.71],[-458.04,-361.89,-37.4],[-432.22,-32.41,-39.64],[-461.43,-362.93,-45.4],[-435.72,-34.24,-47.64],[-423.25,-349.59,-37.4],[-397.78,-12.59,-39.64],[-419.98,-348.49,-45.4],[-394.28,-10.76,-47.64],[-382.16,-340.26,2.86],[-358.65,-0.07,2.71],[-376.56,-340.02,-2.86],[-352.78,-0.07,-2.71],[-339.92,-345.22,44.3],[-317.15,-10.76,47.64],[-336.65,-346.17,36.3],[-313.65,-12.59,39.64],[-297.39,-359.87,44.3],[-275.71,-34.24,47.64],[-300.58,-358.77,36.3],[-279.21,-32.41,39.64],[-253.8,-369.06,2.96],[-234.2,-44.93,2.71],[-259.17,-368.73,-2.96],[-240.08,-44.93,-2.71],[-211.72,-362.95,-33.53],[-195.08,-32.41,-39.64],[-214.71,-363.82,-41.53],[-198.58,-34.24,-47.64],[-173.38,-349.56,-33.53],[-160.64,-12.59,-39.64],[-170.36,-348.54,-41.53],[-157.14,-10.76,-47.64],[-131.88,-340.22,2.97],[-121.51,-0.07,2.71],[-126.52,-340.01,-2.97],[-115.63,-0.07,-2.71],[-86.29,-346.34,45.29],[-80.01,-10.76,47.64],[-83.15,-347.32,37.29],[-76.51,-12.59,39.64],[-41.06,-362.03,45.29],[-38.56,-34.24,47.64],[-44.18,-361.02,37.29],[-42.06,-32.41,39.64],[4.85,-369.02,2.93],[2.94,-44.93,2.71],[-0.59,-369.13,-2.93],[-2.94,-44.93,-2.71],[48.21,-359.67,-37.46],[42.06,-32.41,-39.64],[45.06,-360.73,-45.46],[38.56,-34.24,-47.64],[86.46,-346.29,-37.46],[76.51,-12.59,-39.64],[89.71,-345.34,-45.46],[80.01,-10.76,-47.64],[127.99,-340.04,2.95],[115.63,-0.07,2.71],[133.4,-340.33,-2.95],[121.51,-0.07,-2.71],[172.53,-349.27,41.54],[157.14,-10.76,47.64],[175.52,-350.3,33.54],[160.64,-12.59,39.64],[215.64,-364.08,41.54],[198.58,-34.24,47.64],[212.57,-363.21,33.54],[195.08,-32.41,39.64],[258.67,-368.77,2.92],[240.08,-44.93,2.71],[253.2,-369.08,-2.92],[234.2,-44.93,-2.71],[298.69,-359.43,-36.09],[279.21,-32.41,-39.64],[295.44,-360.53,-44.09],[275.71,-34.24,-47.64],[333.66,-347.08,-36.09],[313.65,-12.59,-39.64],[336.86,-346.1,-44.09],[317.15,-10.76,-47.64],[374.66,-340.0,2.84],[352.78,-0.07,2.71],[380.29,-340.15,-2.84],[358.65,-0.07,-2.71],[416.0,-347.19,45.55],[394.28,-10.76,47.64],[419.39,-348.29,37.55],[397.78,-12.59,39.64],[457.18,-361.62,45.55],[435.72,-34.24,47.64],[453.8,-360.51,37.55],[432.22,-32.41,39.64],[498.63,-369.13,2.86],[477.22,-44.93,2.71],[493.03,-368.94,-2.86],[471.35,-44.93,-2.71],[538.17,-362.78,-33.99],[516.35,-32.41,-39.64],[535.02,-363.71,-41.99],[512.85,-34.24,-47.64],[573.99,-350.24,-33.99],[550.79,-12.59,-39.64],[577.05,-349.18,-41.99],[554.29,-10.76,-47.64],[615.18,-340.39,2.94],[589.92,-0.07,2.71],[620.61,-340.07,-2.94],[595.8,-0.07,-2.71],[658.47,-345.02,43.96],[631.42,-10.76,47.64],[661.66,-345.93,35.96],[634.92,-12.59,39.64],[702.03,-359.98,43.96],[672.86,-34.24,47.64],[698.92,-358.91,35.96],[669.36,-32.41,39.64],[746.84,-369.1,2.92],[714.37,-44.93,2.71],[741.38,-368.84,-2.92],[708.49,-44.93,-2.71],[789.95,-362.16,-38.16],[753.49,-32.41,-39.64],[786.75,-363.14,-46.16],[749.99,-34.24,-47.64],[828.73,-348.53,-38.16],[787.94,-12.59,-39.64],[831.95,-347.48,-46.16],[791.44,-10.76,-47.64],[871.43,-340.04,2.88],[827.06,-0.07,2.71],[876.98,-340.0,-2.88],[832.94,0.0,-2.71],[-858.22,-1740.0,47.06],[-932.03,-1740.0,3.44],[-856.03,-1740.0,39.06],[-927.97,-1740.0,-3.44],[-806.68,-1740.0,47.06],[-809.74,-1740.0,39.06],[-757.46,-1740.0,3.06],[-762.61,-1740.0,-3.06],[-714.72,-1740.0,-30.77],[-717.5,-1740.0,-38.77],[-679.91,-1740.0,-30.77],[-677.15,-1740.0,-38.77],[-636.58,-1740.0,3.22],[-631.84,-1740.0,-3.22],[-599.3,-1740.0,28.87],[-596.82,-1740.0,20.87],[-564.91,-1740.0,28.87],[-567.61,-1740.0,20.87],[-530.81,-1740.0,2.9],[-536.39,-1740.0,-2.9],[-498.8,-1740.0,-36.02],[-502.58,-1740.0,-44.02],[-469.77,-1740.0,-36.02],[-466.68,-1740.0,-44.02],[-426.87,-1740.0,2.94],[-421.44,-1740.0,-2.94],[-388.11,-1740.0,39.33],[-384.94,-1740.0,31.33],[-346.28,-1740.0,39.33],[-349.03,-1740.0,31.33],[-300.15,-1740.0,3.43],[-304.37,-1740.0,-3.43],[-251.79,-1740.0,-19.43],[-253.58,-1740.0,-27.43],[-203.6,-1740.0,-19.43],[-201.69,-1740.0,-27.43],[-158.41,-1740.0,3.44],[-154.27,-1740.0,-3.44],[-101.47,-1740.0,43.58],[-98.93,-1740.0,35.58],[-44.79,-1740.0,43.58],[-47.28,-1740.0,35.58],[13.89,-1740.0,3.28],[9.29,-1740.0,-3.28],[69.17,-1740.0,-36.29],[66.6,-1740.0,-44.29],[117.01,-1740.0,-36.29],[120.02,-1740.0,-44.29],[162.28,-1740.0,3.38],[166.71,-1740.0,-3.38],[213.49,-1740.0,27.45],[215.27,-1740.0,19.45],[258.58,-1740.0,27.45],[256.49,-1740.0,19.45],[301.63,-1740.0,3.27],[296.92,-1740.0,-3.27],[338.72,-1740.0,-30.42],[335.63,-1740.0,-38.42],[368.69,-1740.0,-30.42],[371.46,-1740.0,-38.42],[411.08,-1740.0,2.87],[416.73,-1740.0,-2.87],[444.99,-1740.0,44.69],[448.8,-1740.0,36.69],[479.47,-1740.0,44.69],[475.7,-1740.0,36.69],[513.94,-1740.0,2.96],[508.45,-1740.0,-2.96],[548.38,-1740.0,-21.38],[545.84,-1740.0,-29.38],[582.93,-1740.0,-21.38],[585.05,-1740.0,-29.38],[626.47,-1740.0,3.34],[630.92,-1740.0,-3.34],[670.92,-1740.0,37.85],[673.66,-1740.0,29.85],[718.41,-1740.0,37.85],[716.02,-1740.0,29.85],[771.14,-1740.0,3.25],[766.46,-1740.0,-3.25],[825.01,-1740.0,-39.29],[822.24,-1740.0,-47.29],[875.78,-1740.0,-39.29],[878.64,-1740.0,-47.29],[927.46,-1740.0,3.09],[932.54,-1740.0,-3.09]],"faces":{"mod-branco":[[0,1,2],[0,3,1],[4,5,6],[4,7,5],[2,8,9],[2,1,8],[7,10,5],[7,11,10],[9,12,13],[9,8,12],[11,14,10],[11,15,14],[13,16,17],[13,12,16],[15,18,14],[15,19,18],[17,20,21],[17,16,20],[19,22,18],[19,23,22],[21,24,25],[21,20,24],[23,26,22],[23,27,26],[25,28,29],[25,24,28],[27,30,26],[27,31,30],[29,32,33],[29,28,32],[31,34,30],[31,35,34],[33,36,37],[33,32,36],[35,38,34],[35,39,38],[37,40,41],[37,36,40],[39,42,38],[39,43,42],[41,44,45],[41,40,44],[43,46,42],[43,47,46],[45,48,49],[45,44,48],[47,50,46],[47,51,50],[49,52,53],[49,48,52],[51,54,50],[51,55,54],[53,56,57],[53,52,56],[55,58,54],[55,59,58],[57,60,61],[57,56,60],[59,62,58],[59,63,62],[61,64,65],[61,60,64],[63,66,62],[63,67,66],[65,68,69],[65,64,68],[67,70,66],[67,71,70],[69,72,73],[69,68,72],[71,74,70],[71,75,74],[73,76,77],[73,72,76],[75,78,74],[75,79,78],[77,80,81],[77,76,80],[79,82,78],[79,83,82],[81,84,85],[81,80,84],[83,86,82],[83,87,86],[85,88,89],[85,84,88],[87,90,86],[87,91,90],[89,92,93],[89,88,92],[91,94,90],[91,95,94],[93,96,97],[93,92,96],[95,98,94],[95,99,98],[97,100,101],[97,96,100],[99,102,98],[99,103,102],[101,104,105],[101,100,104],[103,106,102],[103,107,106],[105,108,109],[105,104,108],[107,110,106],[107,111,110],[109,112,113],[109,108,112],[111,114,110],[111,115,114],[113,116,117],[113,112,116],[115,118,114],[115,119,118],[117,120,121],[117,116,120],[119,122,118],[119,123,122],[121,124,125],[121,120,124],[123,126,122],[123,127,126],[125,128,129],[125,124,128],[127,130,126],[127,131,130],[129,132,133],[129,128,132],[131,134,130],[131,135,134],[133,136,137],[133,132,136],[135,138,134],[135,139,138],[137,140,141],[137,136,140],[139,142,138],[139,143,142],[141,144,145],[141,140,144],[143,146,142],[143,147,146],[145,148,149],[145,144,148],[147,150,146],[147,151,150],[149,152,153],[149,148,152],[151,154,150],[151,155,154],[153,156,157],[153,152,156],[155,158,154],[155,159,158],[157,160,161],[157,156,160],[159,162,158],[159,163,162],[161,164,165],[161,160,164],[163,166,162],[163,167,166],[165,168,169],[165,164,168],[167,170,166],[167,171,170],[0,6,3],[0,4,6],[169,170,171],[169,168,170],[0,7,4],[0,2,7],[2,11,7],[2,9,11],[9,15,11],[9,13,15],[13,19,15],[13,17,19],[17,23,19],[17,21,23],[21,27,23],[21,25,27],[25,31,27],[25,29,31],[29,35,31],[29,33,35],[33,39,35],[33,37,39],[37,43,39],[37,41,43],[41,47,43],[41,45,47],[45,51,47],[45,49,51],[49,55,51],[49,53,55],[53,59,55],[53,57,59],[57,63,59],[57,61,63],[61,67,63],[61,65,67],[65,71,67],[65,69,71],[69,75,71],[69,73,75],[73,79,75],[73,77,79],[77,83,79],[77,81,83],[81,87,83],[81,85,87],[85,91,87],[85,89,91],[89,95,91],[89,93,95],[93,99,95],[93,97,99],[97,103,99],[97,101,103],[101,107,103],[101,105,107],[105,111,107],[105,109,111],[109,115,111],[109,113,115],[113,119,115],[113,117,119],[117,123,119],[117,121,123],[121,127,123],[121,125,127],[125,131,127],[125,129,131],[129,135,131],[129,133,135],[133,139,135],[133,137,139],[137,143,139],[137,141,143],[141,147,143],[141,145,147],[145,151,147],[145,149,151],[149,155,151],[149,153,155],[153,159,155],[153,157,159],[157,163,159],[157,161,163],[161,167,163],[161,165,167],[165,171,167],[165,169,171]],"mod-verde":[[3,172,1],[3,173,172],[6,174,175],[6,5,174],[1,176,8],[1,172,176],[5,177,174],[5,10,177],[8,178,12],[8,176,178],[10,179,177],[10,14,179],[12,180,16],[12,178,180],[14,181,179],[14,18,181],[16,182,20],[16,180,182],[18,183,181],[18,22,183],[20,184,24],[20,182,184],[22,185,183],[22,26,185],[24,186,28],[24,184,186],[26,187,185],[26,30,187],[28,188,32],[28,186,188],[30,189,187],[30,34,189],[32,190,36],[32,188,190],[34,191,189],[34,38,191],[36,192,40],[36,190,192],[38,193,191],[38,42,193],[40,194,44],[40,192,194],[42,195,193],[42,46,195],[44,196,48],[44,194,196],[46,197,195],[46,50,197],[48,198,52],[48,196,198],[50,199,197],[50,54,199],[52,200,56],[52,198,200],[54,201,199],[54,58,201],[56,202,60],[56,200,202],[58,203,201],[58,62,203],[60,204,64],[60,202,204],[62,205,203],[62,66,205],[64,206,68],[64,204,206],[66,207,205],[66,70,207],[68,208,72],[68,206,208],[70,209,207],[70,74,209],[72,210,76],[72,208,210],[74,211,209],[74,78,211],[76,212,80],[76,210,212],[78,213,211],[78,82,213],[80,214,84],[80,212,214],[82,215,213],[82,86,215],[84,216,88],[84,214,216],[86,217,215],[86,90,217],[88,218,92],[88,216,218],[90,219,217],[90,94,219],[92,220,96],[92,218,220],[94,221,219],[94,98,221],[96,222,100],[96,220,222],[98,223,221],[98,102,223],[100,224,104],[100,222,224],[102,225,223],[102,106,225],[104,226,108],[104,224,226],[106,227,225],[106,110,227],[108,228,112],[108,226,228],[110,229,227],[110,114,229],[112,230,116],[112,228,230],[114,231,229],[114,118,231],[116,232,120],[116,230,232],[118,233,231],[118,122,233],[120,234,124],[120,232,234],[122,235,233],[122,126,235],[124,236,128],[124,234,236],[126,237,235],[126,130,237],[128,238,132],[128,236,238],[130,239,237],[130,134,239],[132,240,136],[132,238,240],[134,241,239],[134,138,241],[136,242,140],[136,240,242],[138,243,241],[138,142,243],[140,244,144],[140,242,244],[142,245,243],[142,146,245],[144,246,148],[144,244,246],[146,247,245],[146,150,247],[148,248,152],[148,246,248],[150,249,247],[150,154,249],[152,250,156],[152,248,250],[154,251,249],[154,158,251],[156,252,160],[156,250,252],[158,253,251],[158,162,253],[160,254,164],[160,252,254],[162,255,253],[162,166,255],[164,256,168],[164,254,256],[166,257,255],[166,170,257],[3,175,173],[3,6,175],[168,257,170],[168,256,257],[173,174,172],[173,175,174],[172,177,176],[172,174,177],[176,179,178],[176,177,179],[178,181,180],[178,179,181],[180,183,182],[180,181,183],[182,185,184],[182,183,185],[184,187,186],[184,185,187],[186,189,188],[186,187,189],[188,191,190],[188,189,191],[190,193,192],[190,191,193],[192,195,194],[192,193,195],[194,197,196],[194,195,197],[196,199,198],[196,197,199],[198,201,200],[198,199,201],[200,203,202],[200,201,203],[202,205,204],[202,203,205],[204,207,206],[204,205,207],[206,209,208],[206,207,209],[208,211,210],[208,209,211],[210,213,212],[210,211,213],[212,215,214],[212,213,215],[214,217,216],[214,215,217],[216,219,218],[216,217,219],[218,221,220],[218,219,221],[220,223,222],[220,221,223],[222,225,224],[222,223,225],[224,227,226],[224,225,227],[226,229,228],[226,227,229],[228,231,230],[228,229,231],[230,233,232],[230,231,233],[232,235,234],[232,233,235],[234,237,236],[234,235,237],[236,239,238],[236,237,239],[238,241,240],[238,239,241],[240,243,242],[240,241,243],[242,245,244],[242,243,245],[244,247,246],[244,245,247],[246,249,248],[246,247,249],[248,251,250],[248,249,251],[250,253,252],[250,251,253],[252,255,254],[252,253,255],[254,257,256],[254,255,257]]}}}};
const m = (mm) => mm / 1000;
const lista = [];

/** Tubo redondo pelo caminho `pts`, com raio de curva `dobra` nos cantos; `fechado` dá uma argola. */
function tubo(nome, material, pts, raio, { lados = 5, dobra = 0, fechado = false, u = [1, 0, 0] } = {}) {
  const secao = Array.from({ length: lados }, (_, i) => { const w = 2 * Math.PI * (i + 0.5) / lados; return [raio * Math.cos(w), raio * Math.sin(w)]; });
  const G = gaiolaVarrida({ nome, trilho: { pontos: pts, ...(dobra ? { raios: dobra } : {}), ...(fechado ? { fechado: true } : {}) }, quadro: { u, modo: 'acompanha' }, secao, fechada: true, ...(fechado ? {} : { tampas: true }), estacoes: { passo: 2000, graus: 45, flecha: 12 } });
  lista.push({ nome, material, liso: 80, pontos: G.pontos, faces: G.faces, vincos: G.vincos ?? [] });
}

/** Argola no plano yz (roda de frente para x). */
function argola(nome, material, x, y, z, R, raio, n, lados = 5) {
  const pontos = {}, faces = [], id = (i, k) => `${nome}_${(i + n) % n}_${(k + lados) % lados}`;
  for (let i = 0; i < n; i++) for (let k = 0; k < lados; k++) { const a = 2 * Math.PI * i / n, w = 2 * Math.PI * k / lados, r = R + raio * Math.cos(w); pontos[id(i, k)] = [x + raio * Math.sin(w), y + r * Math.sin(a), z + r * Math.cos(a)].map(m); faces.push([id(i, k), id(i + 1, k), id(i + 1, k + 1), id(i, k + 1)]); }
  lista.push({ nome, material, liso: 80, pontos, faces, vincos: [] });
}

/** Argola deitada, no plano xz. */
function argolaDeitada(nome, material, x, y, z, R, raio, n, lados = 5) {
  const pontos = {}, faces = [], id = (i, k) => `${nome}_${(i + n) % n}_${(k + lados) % lados}`;
  for (let i = 0; i < n; i++) for (let k = 0; k < lados; k++) { const a = 2 * Math.PI * i / n, w = 2 * Math.PI * k / lados, r = R + raio * Math.cos(w); pontos[id(i, k)] = [x + r * Math.cos(a), y + raio * Math.sin(w), z + r * Math.sin(a)].map(m); faces.push([id(i, k), id(i + 1, k), id(i + 1, k + 1), id(i, k + 1)]); }
  lista.push({ nome, material, liso: 80, pontos, faces, vincos: [] });
}

/** Almofada de contorno arredondado: anéis [recuo da borda, altura], de baixo para cima; `mapa(u, v, h)` põe cada ponto no lugar e dá a curva.
 *  `grupos`: { material: [primeiro anel, último anel] }, quando ela tem mais de um. */
function coxim(nome, material, a, b, aneis, mapa, { n = 20, e = 5, grupos = null } = {}) {
  const pontos = {}, faces = [], pot = (c) => Math.sign(c) * Math.abs(c) ** (2 / e);
  aneis.forEach(([d, h], j) => { for (let i = 0; i < n; i++) { const w = 2 * Math.PI * (i + 0.5) / n; pontos[`${nome}_${j}_${i}`] = mapa((a - d) * pot(Math.cos(w)), (b - d) * pot(Math.sin(w)), h).map(m); } });
  pontos[`${nome}_ini`] = mapa(0, 0, aneis[0][1]).map(m); pontos[`${nome}_fim`] = mapa(0, 0, aneis.at(-1)[1]).map(m);
  for (let i = 0; i < n; i++) { const s = (i + 1) % n, q = (j, k) => `${nome}_${j}_${k}`; faces.push([q(0, i), q(0, s), `${nome}_ini`]); for (let j = 0; j + 1 < aneis.length; j++) faces.push([q(j, i), q(j + 1, i), q(j + 1, s), q(j, s)]); const z = aneis.length - 1; faces.push([q(z, s), q(z, i), `${nome}_fim`]); }
  const g = grupos && Object.entries(grupos).map(([mat, [p, q]]) => ({ nome: mat, pontos: [...Array.from({ length: q - p + 1 }, (_, k) => Array.from({ length: n }, (_, i) => `${nome}_${p + k}_${i}`)).flat(), ...(p === 0 ? [`${nome}_ini`] : []), ...(q === aneis.length - 1 ? [`${nome}_fim`] : [])] }));
  lista.push({ nome, material, liso: 80, pontos, faces, vincos: [], grupos: g });
}

/** As faces olham para fora: decide pelo sinal do volume. */
function virar(M) {
  let vol = 0;
  for (const f of M.faces) for (let i = 1; i + 1 < f.length; i++) { const [a, b, c] = [f[0], f[i], f[i + 1]].map((k) => M.pontos[k]); vol += a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0]); }
  return vol < 0 ? { ...M, faces: M.faces.map((f) => [...f].reverse()) } : M;
}

/** Caixa de cantos retos ou chanfrados (`chanfro` em mm): móvel, chapa, tela. Tela e adesivo: 3 mm de espessura, encostados na frente da parte. */
function caixa(nome, material, x0, x1, y0, y1, z0, z1, chanfro = 0) {
  const f = chanfro, pontos = {}, faces = [], X = [x0, x1], Y = [y0, y1], Z = [z0, z1], s = [1, -1], id = (...i) => `${nome}_${i.join('')}`;
  if (!f) {
    for (const i of [0, 1]) for (const j of [0, 1]) for (const k of [0, 1]) pontos[id(i, j, k)] = [X[i], Y[j], Z[k]].map(m);
    faces.push([id(0, 0, 0), id(0, 0, 1), id(0, 1, 1), id(0, 1, 0)], [id(1, 0, 0), id(1, 1, 0), id(1, 1, 1), id(1, 0, 1)], [id(0, 0, 0), id(1, 0, 0), id(1, 0, 1), id(0, 0, 1)], [id(0, 1, 0), id(0, 1, 1), id(1, 1, 1), id(1, 1, 0)], [id(0, 0, 0), id(0, 1, 0), id(1, 1, 0), id(1, 0, 0)], [id(0, 0, 1), id(1, 0, 1), id(1, 1, 1), id(0, 1, 1)]);
  } else {
    /* cada canto vira três pontos, um por face */
    const p = (i, j, k, e) => id(i, j, k, 'xyz'[e]);
    for (const i of [0, 1]) for (const j of [0, 1]) for (const k of [0, 1]) for (const e of [0, 1, 2]) pontos[p(i, j, k, e)] = [X[i] + (e === 0 ? 0 : f * s[i]), Y[j] + (e === 1 ? 0 : f * s[j]), Z[k] + (e === 2 ? 0 : f * s[k])].map(m);
    const quad = (e, a) => { const v = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([b, c]) => { const q = [0, 0, 0]; q[e] = a; q[(e + 1) % 3] = b; q[(e + 2) % 3] = c; return p(...q, e); }); return a ? v : v.reverse(); };
    for (const e of [0, 1, 2]) for (const a of [0, 1]) faces.push(quad(e, a));
    for (const e of [0, 1, 2]) { const u = (e + 1) % 3, w = (e + 2) % 3; for (const b of [0, 1]) for (const c of [0, 1]) { const q = (a) => { const r = [0, 0, 0]; r[e] = a; r[u] = b; r[w] = c; return r; }; const v = [p(...q(0), u), p(...q(1), u), p(...q(1), w), p(...q(0), w)]; faces.push((b + c) % 2 ? v : v.reverse()); } }
    for (const i of [0, 1]) for (const j of [0, 1]) for (const k of [0, 1]) { const v = [0, 1, 2].map((e) => p(i, j, k, e)); faces.push((i + j + k) % 2 ? v : v.reverse()); }
  }
  lista.push({ nome, material, liso: 20, pontos, faces, vincos: [] });
}

/** Forma redonda em pé: `perfil` é [raio, altura] de baixo para cima, no eixo que passa por (x, z). */
function torno(nome, material, perfil, x, z, n = 12) {
  const pontos = {}, faces = [], q = (j, i) => `${nome}_${j}_${(i + n) % n}`, fim = perfil.length - 1;
  perfil.forEach(([r, y], j) => { for (let i = 0; i < n; i++) { const w = 2 * Math.PI * i / n, R = Math.max(r, 0.5); pontos[q(j, i)] = [x + R * Math.sin(w), y, z + R * Math.cos(w)].map(m); } });
  for (let j = 0; j < fim; j++) for (let i = 0; i < n; i++) faces.push([q(j, i), q(j, i + 1), q(j + 1, i + 1), q(j + 1, i)]);
  faces.push(Array.from({ length: n }, (_, i) => q(0, n - 1 - i)), Array.from({ length: n }, (_, i) => q(fim, i)));
  lista.push({ nome, material, liso: 50, pontos, faces, vincos: [] });
}

/** Almofada solta ou travesseiro: duas metades de pano costuradas na borda, cheias no meio, com quinas em ponta e lados puxados para dentro.
 *  `a`, `b`: meia largura e meia profundidade; `alto`: grossura no meio; `mapa(u, v, h)` põe no lugar (veja `deitada` e `encostada`). `botao`: quanto o meio afunda; `cheia`: menor = mais gorda perto da borda. */
function fofo(nome, material, a, b, alto, mapa, { n = 6, puxa = 0.09, baixo = 0.32, botao = 0, cheia = 0.42 } = {}) {
  const pontos = {}, faces = [], borda = (i, k) => i === 0 || k === 0 || i === n || k === n;
  const id = (l, i, k) => `${nome}_${borda(i, k) ? 'c' : l}_${i}_${k}`, s = (i) => Math.sin(Math.PI / 2 * (2 * i / n - 1));
  for (let i = 0; i <= n; i++) for (let k = 0; k <= n; k++) for (const l of borda(i, k) || (2 * i === n && 2 * k === n) ? ['s', 'i'] : ['s']) {
    const p = s(i), q = s(k), f = ((1 - p * p) * (1 - q * q)) ** cheia * (1 - (2 * i === n && 2 * k === n ? botao : 0));
    pontos[id(l, i, k)] = mapa(a * p * (1 - puxa * (1 - q * q) * p * p), b * q * (1 - puxa * (1 - p * p) * q * q), alto * (l === 's' ? baixo + (1 - baixo) * f : baixo * (1 - f))).map(m);
  }
  for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) { faces.push([id('s', i, k), id('s', i, k + 1), id('s', i + 1, k + 1), id('s', i + 1, k)]); }
  /* o lado de baixo não aparece: um leque do meio até a costura */
  const volta = [...Array.from({ length: n }, (_, i) => [i, 0]), ...Array.from({ length: n }, (_, k) => [n, k]), ...Array.from({ length: n }, (_, i) => [n - i, n]), ...Array.from({ length: n }, (_, k) => [0, n - k])];
  volta.forEach(([i, k], j) => { const [x, z] = volta[(j + 1) % volta.length]; faces.push([id('i', n / 2, n / 2), id('c', i, k), id('c', x, z)]); });
  lista.push({ nome, material, liso: 100, pontos, faces, vincos: [] });
}
/** Lugar da almofada deitada: meio em (x, z), assentada em y; `giro` em graus. */
const deitada = (x, y, z, giro = 0) => { const c = Math.cos(giro * Math.PI / 180), s = Math.sin(giro * Math.PI / 180); return (u, v, h) => [x + c * u + s * v, y + h, z - s * u + c * v]; };
/** Lugar da almofada em pé, tombada para trás `graus`: o pé de trás em (y, z), a meia altura `b`. */
const encostada = (x, y, z, b, graus = 14, rola = 0) => { const c = Math.cos(graus * Math.PI / 180), s = Math.sin(graus * Math.PI / 180), C = Math.cos(rola * Math.PI / 180), S = Math.sin(rola * Math.PI / 180); return (u, v, h) => { const U = C * u + S * v, V = C * v - S * u + b; return [x + U, y + c * V + s * h, z - s * V + c * h]; }; };

/** Gomo estofado dentro da caixa dada: borda redonda e face abaulada, virada para `face` ('y' em cima, 'z' na frente, 'x' ou '-x' de lado). `onda`: ondulação do pano, em mm. */
function gomo(nome, material, x0, x1, y0, y1, z0, z1, { raio = 40, estufa = 14, n = 14, e = 6, face = 'y', onda = 0 } = {}) {
  const M = { y: [x0, x1, z0, z1, y0, y1], z: [x0, x1, y0, y1, z0, z1], x: [z0, z1, y0, y1, x0, x1], '-x': [z0, z1, y0, y1, x1, x0] }[face];
  const [u0, u1, v0, v1, h0, h1] = M, a = (u1 - u0) / 2, b = (v1 - v0) / 2, S = Math.sign(h1 - h0), H = Math.abs(h1 - h0) - estufa - onda, r = Math.min(raio, H * 0.55);
  coxim(nome, material, a, b, [[r * 0.25, 0], [0, H - r * 0.75], [r * 0.3, H - r * 0.22], [r * 1.15, H]], (u, v, h) => {
    const k = Math.max(0, (h - H * 0.5) / (H * 0.5)), t = h + k * (estufa * (1 - (u / a) ** 2) * (1 - (v / b) ** 2) + onda * (0.5 + 0.5 * Math.sin(u / 95 + 1) * Math.sin(v / 140)));
    const q = [(u0 + u1) / 2 + u, (v0 + v1) / 2 + v, h0 + S * t];
    return face === 'y' ? [q[0], q[2], q[1]] : face === 'z' ? q : [q[2], q[1], q[0]];
  }, { n, e });
}

/** Placa de contorno livre (um lado só, sem furo) estendida de `de` a `ate` no eixo `eixo`: 'x' usa pontos [z, y]; 'z' usa [x, y]. */
function chapa(nome, material, contorno, de, ate, eixo) {
  const pontos = {}, faces = [], n = contorno.length, id = (i, k) => `${nome}_${(i + n) % n}_${k}`;
  contorno.forEach(([p, y], i) => [de, ate].forEach((d, k) => { pontos[id(i, k)] = (eixo === 'x' ? [d, y, p] : [p, y, d]).map(m); }));
  for (let i = 0; i < n; i++) faces.push([id(i, 0), id(i + 1, 0), id(i + 1, 1), id(i, 1)]);
  faces.push(contorno.map((_, i) => id(n - 1 - i, 0)), contorno.map((_, i) => id(i, 1)));
  lista.push({ nome, material, liso: 20, pontos, faces, vincos: [] });
}

/** Pano pronto, solto no nos-modelar e guardado em `panos/<qual>.json` (mm). `mapa(x, y, z)` põe cada ponto no lugar; só gire e mova, sem espelhar.
 *  `cores`: um material, ou { material do pano: material aqui } quando ele tem dois. */
function malha(nome, qual, cores, mapa, parte = Object.keys(PANOS[qual])[0]) {
  const P = PANOS[qual][parte], id = (i) => `${nome}_${i}`, mats = Object.keys(P.faces), um = typeof cores === 'string';
  const pontos = Object.fromEntries(P.pontos.map((p, i) => [id(i), mapa(...p).map(m)]));
  const grupos = um ? null : mats.map((k) => ({ nome: cores[k], pontos: [...new Set(P.faces[k].flat())].map(id) }));
  lista.push({ nome, material: um ? cores : null, liso: 50, pontos, faces: mats.flatMap((k) => P.faces[k].map((f) => f.map(id))), vincos: [], ...(grupos ? { grupos } : {}) });
}
export const TABELA = {
  altura: 2195,
  quadro: { x: 968, topo: 2178, varao: 2070, baixo: 215 },
  cortina: { y1: 2030, argola: 830 },
};

function montar(T) {
  const { quadro: Q, cortina: C } = T;
  tubo('quadro', 'mod-aco', [[-Q.x, 70, 0], [-Q.x, Q.topo, 0], [Q.x, Q.topo, 0], [Q.x, 70, 0]], 17, { lados: 6, dobra: 130, u: [0, 0, 1] });
  tubo('varao', 'mod-aco', [[-Q.x, Q.varao, 0], [Q.x, Q.varao, 0]], 9, { lados: 5, u: [0, 1, 0] });
  tubo('travessa', 'mod-aco', [[-Q.x, Q.baixo, 0], [Q.x, Q.baixo, 0]], 13, { lados: 6, u: [0, 1, 0] });
  for (const [s, k] of [[-1, 'E'], [1, 'D']]) {
    caixa(`pe${k}`, 'mod-grafite', s * 972 - 20, s * 972 + 20, 45, 82, -58, 58);
    for (const [j, z] of [-31, 31].entries()) tubo(`rodinha${k}${j}`, 'mod-grafite', [[s * 972 - 14, 26, z], [s * 972 + 14, 26, z]], 28, { lados: 8, u: [0, 1, 0] });
  }
  for (let i = 0; i < 8; i++) { const x = -C.argola + 2 * C.argola * i / 7; caixa(`argola${i}`, 'mod-branco', x - 7, x + 7, C.y1 - 12, Q.varao + 14, -12, 12); }
  malha('cortina', 'cortina-de-leito', { 'mod-verde': 'mod-verde', 'mod-branco': 'mod-branco' }, (x, y, z) => [x, C.y1 + y, z]);
}
export function derivar(T) { lista.length = 0; montar(T); return lista.map(virar); }

export function gerarPassos(T) {
  return derivar(T).flatMap((M, i) => {
    const id = i + 1, sel = { origem: { op: 'subdivisao', id } };
    return [
      ['subdivisao', { origemId: id, vertices: Object.keys(M.pontos), faces: M.faces, niveis: 0, liso: M.liso, ...(M.vincos.length ? { vincos: M.vincos } : {}), ...(M.grupos ? { grupos: M.grupos } : {}) }],
      ['parte', { nome: M.nome, sel }],
      ...(M.grupos ? M.grupos.map((g) => ['material', { sel: { origem: { op: 'subdivisao', id, parte: g.nome } }, usa: g.nome }]) : [['material', { sel, usa: M.material }]]),
    ];
  });
}

/* Encaixes de propósito: a ponta de uma parte entra na outra, escondida. */
const CONTATOS = [
  ['argola0', 'cortina', 28, 'a argola segura o tecido no varão'],
  ['argola0', 'varao', 28, 'a argola segura o tecido no varão'],
  ['argola1', 'cortina', 28, 'a argola segura o tecido no varão'],
  ['argola1', 'varao', 28, 'a argola segura o tecido no varão'],
  ['argola2', 'cortina', 28, 'a argola segura o tecido no varão'],
  ['argola2', 'varao', 28, 'a argola segura o tecido no varão'],
  ['argola3', 'cortina', 28, 'a argola segura o tecido no varão'],
  ['argola3', 'varao', 28, 'a argola segura o tecido no varão'],
  ['argola4', 'cortina', 28, 'a argola segura o tecido no varão'],
  ['argola4', 'varao', 28, 'a argola segura o tecido no varão'],
  ['argola5', 'cortina', 28, 'a argola segura o tecido no varão'],
  ['argola5', 'varao', 28, 'a argola segura o tecido no varão'],
  ['argola6', 'cortina', 28, 'a argola segura o tecido no varão'],
  ['argola6', 'varao', 28, 'a argola segura o tecido no varão'],
  ['argola7', 'cortina', 28, 'a argola segura o tecido no varão'],
  ['argola7', 'varao', 28, 'a argola segura o tecido no varão'],
  ['peD', 'quadro', 28, 'os tubos do quadro se encontram soldados'],
  ['peD', 'rodinhaD0', 28, 'a rodinha prende na ponta do pé'],
  ['peD', 'rodinhaD1', 28, 'a rodinha prende na ponta do pé'],
  ['peE', 'quadro', 28, 'os tubos do quadro se encontram soldados'],
  ['peE', 'rodinhaE0', 28, 'a rodinha prende na ponta do pé'],
  ['peE', 'rodinhaE1', 28, 'a rodinha prende na ponta do pé'],
  ['quadro', 'travessa', 28, 'os tubos do quadro se encontram soldados'],
  ['quadro', 'varao', 28, 'os tubos do quadro se encontram soldados'],
].map(([a, b, mm, motivo]) => ({ par: [a, b], motivo, penetracaoMaxima: m(mm) }));

const receita = {
  meta: { nome: 'jp-cortina-leito', desc: 'biombo de hospital de quadro de tubo com rodinhas e cortina de tecido em pregas suaves' },
  PARAMS: TABELA,
  MATERIAIS: {
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-grafite': { tipo: 'liso', cor: '#3C434B' },
    'mod-verde': { tipo: 'liso', cor: '#5FB3A1' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z', ...Object.assign({}, ...derivar(TABELA).map((M) => M.pontos)) },
  PLANO: {
    categoria: 'moveis',
    objeto: 'biombo de hospital de quadro de tubo com rodinhas e cortina de tecido em pregas suaves',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: TABELA.altura },
    partes: derivar(TABELA).map(({ nome, grupos }) => ({ nome, forma: grupos ? 'estofado de dois materiais com borda arredondada' : 'tubo ou estofado de borda arredondada', tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['estofado de quina viva', 'tubo solto da armação', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
