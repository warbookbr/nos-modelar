/* poses-extremas.js — as poses em que as juntas de um corpo humanoide são medidas e vistas: graus nos eixos nomeados de cada osso do esqueleto. O repouso tem os
   braços a 45 graus do corpo, e por isso o braço na horizontal é 45 graus a mais, e o quase na vertical, 105. Um terço da subida é do ombro, como no corpo. */
const dosDois = (o) => Object.fromEntries(Object.entries(o).flatMap(([n, g]) => [[`${n}.E`, g], [`${n}.D`, g]]));

export const POSES_EXTREMAS = [
  { id: 'ombro-90', titulo: 'Braços na horizontal', vista: 'frente', giros: dosDois({ ombro: { elevacao: 15 }, braco: { abertura: 30 } }) },
  { id: 'ombro-150', titulo: 'Braços quase para cima', vista: 'frente', giros: dosDois({ ombro: { elevacao: 35 }, braco: { abertura: 70 } }) },
  { id: 'braco-a-frente', titulo: 'Braços para a frente', vista: 'tres', giros: dosDois({ ombro: { avanco: 15 }, braco: { flexao: 90, abertura: -30 } }) },
  { id: 'cotovelo-90', titulo: 'Cotovelo dobrado', vista: 'tres', giros: dosDois({ braco: { abertura: -35 }, antebraco: { flexao: 90 } }) },
  { id: 'cotovelo-130', titulo: 'Cotovelo todo dobrado', vista: 'tres', giros: dosDois({ braco: { abertura: -35 }, antebraco: { flexao: 130 } }) },
  { id: 'joelho-90', titulo: 'Joelho dobrado', vista: 'lado', giros: { 'coxa.E': { flexao: -20 }, 'canela.E': { flexao: 90 } } },
  { id: 'joelho-130', titulo: 'Joelho todo dobrado', vista: 'lado', giros: { 'coxa.E': { flexao: -45 }, 'canela.E': { flexao: 130 } } },
  { id: 'quadril-90', titulo: 'Coxa levantada', vista: 'tres', giros: { 'coxa.E': { flexao: -90 }, 'canela.E': { flexao: 80 } } },
  { id: 'tronco-torcido', titulo: 'Tronco torcido', vista: 'tres', giros: { lombar: { torcao: 20 }, torax: { torcao: 35 }, pescoco: { torcao: 25 } } },
  { id: 'tronco-dobrado', titulo: 'Tronco dobrado', vista: 'lado', giros: { quadril: { flexao: 0 }, lombar: { flexao: 45 }, torax: { flexao: 35 }, pescoco: { flexao: 20 } } },
  { id: 'punho-dobrado', titulo: 'Punho dobrado', vista: 'frente', giros: { 'mao.E': { flexao: 80 }, 'mao.D': { flexao: -75 } } },
  { id: 'pe-esticado', titulo: 'Pé esticado', vista: 'lado', giros: dosDois({ pe: { flexao: 60 } }) },
  { id: 'braco-torcido', titulo: 'Braço torcido', vista: 'frente', giros: dosDois({ braco: { torcao: 90 } }) },
  { id: 'braco-190', titulo: 'Braços para trás da cabeça', vista: 'lado', giros: dosDois({ braco: { flexao: 190 } }) },
  { id: 'cabeca-girada', titulo: 'Cabeça virada', vista: 'tres', giros: { pescoco: { torcao: 45 }, cabeca: { torcao: 45 } } },
  { id: 'cabeca-baixa', titulo: 'Cabeça abaixada', vista: 'lado', giros: { pescoco: { flexao: 45 }, cabeca: { flexao: 35 } } },
  { id: 'cabeca-para-tras', titulo: 'Cabeça para trás', vista: 'lado', giros: { pescoco: { flexao: -40 }, cabeca: { flexao: -30 } } },
];
