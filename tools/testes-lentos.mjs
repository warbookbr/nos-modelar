/* testes-lentos.mjs — a lista dos arquivos de teste que saem da bateria padrão, e o comando que roda cada uma das duas.
 *
 * Medido em 2026-10-16 (plano gates em poucos minutos, fatia 1): a suíte inteira levava 18 minutos sozinha no contêiner de 4
 * processadores, e os 59 arquivos acima de 5 s somavam 92% do tempo, um deles com 309 s. Eles vieram para cá, com os testes do
 * servidor MCP e os que abrem a bancada, que disputam o servidor de desenvolvimento e o cache do Vite com os gates de MCP.
 *
 * `npm run test:rapidos` roda todo o resto, sempre. `npm run test:lentos` roda só os desta lista que importam, direta ou
 * indiretamente, um arquivo mudado desde o ramo remoto (`vitest --changed`), e roda todos com `--completo` no `npm run gates`
 * (variável GATES_COMPLETO=1), no CI (variável CI) e quando não dá para saber o ramo remoto. Assim nenhum teste deixa de rodar
 * antes de chegar à main. `npm test` continua rodando a suíte inteira de uma vez. A bateria local (`npm run gates`) roda os lentos
 * ligados ao que o envio mudou, com teto de 8 arquivos e 5 minutos (tools/gates/lentos-ligados.mjs); o resto fica para o CI.
 *
 * ---
 * defeito: teste rápido acima do teto de 12 s fora da lista dos lentos, ou lento que não roda no CI
 * escopo: [todo arquivo de teste]
 * camada: lento
 * teto: 665
 * origem: a suíte levava 18 minutos, 59 arquivos acima de 5 s, 2026-10-16
 * prova: tools/testes-lentos.test.mjs, caso "o teto reprova o rápido que passa dele e ignora o que já está na lista dos lentos"
 * --- */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { availableParallelism, loadavg } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { lerHistorico } from './vitest-duracoes.mjs';

export const TESTES_LENTOS = [
  /* 2026-12-29: o carro realista em quinze arquivos, um por perfil ou assunto, para as partes do CI ficarem parecidas: antes eram três, de 233 a 612 s sozinhos (plano da lataria curva,
     fatia 2). O defeito plantado de cada construção está no arquivo sem perfil no nome */
  'procedural/familias/carro-lowpoly/realista-interior.test.mjs',
  'procedural/familias/carro-lowpoly/realista-interior-alto.test.mjs',
  'procedural/familias/carro-lowpoly/realista-interior-baixo.test.mjs',
  'procedural/familias/carro-lowpoly/realista-interior-base.test.mjs',
  'procedural/familias/carro-lowpoly/realista-interior-compacto.test.mjs',
  'procedural/familias/carro-lowpoly/realista-interior-grande.test.mjs',
  'procedural/familias/carro-lowpoly/realista-portas.test.mjs',
  'procedural/familias/carro-lowpoly/realista-portas-alto.test.mjs',
  'procedural/familias/carro-lowpoly/realista-portas-articulacao.test.mjs',
  'procedural/familias/carro-lowpoly/realista-portas-baixo.test.mjs',
  /* 2026-12-31: os para-choques em peças, com o defeito plantado (mesmo plano) */
  'procedural/familias/carro-lowpoly/realista-para-choques.test.mjs',
  'procedural/familias/carro-lowpoly/realista-portas-compacto.test.mjs',
  'procedural/familias/carro-lowpoly/realista-portas-grande.test.mjs',
  'procedural/familias/carro-lowpoly/realista.test.mjs',
  'procedural/familias/carro-lowpoly/realista-receita.test.mjs',
  'procedural/familias/carro-lowpoly/realista-linhas.test.mjs',
  'procedural/familias/carro-lowpoly/realista-vao.test.mjs',
  /* 2026-12-30: sete variações dos sedãs, feitas inteiras (plano da lataria curva) */
  'procedural/familias/carro-lowpoly/realista-variacoes-altos.test.mjs',
  'procedural/familias/carro-lowpoly/realista-variacoes-baixos.test.mjs',
  'procedural/familias/carro-lowpoly/realista-variacoes-cabine.test.mjs',
  'procedural/familias/carro-lowpoly/realista-variacoes-grandes.test.mjs',
  'procedural/familias/carro-lowpoly/realista-variacoes-suvs-atras.test.mjs',
  'procedural/familias/carro-lowpoly/realista-variacoes-suvs-entrada.test.mjs',
  'procedural/familias/carro-lowpoly/realista-variacoes-suvs-longos.test.mjs',
  'procedural/familias/carro-lowpoly/realista-variacoes-suvs-tampa.test.mjs',
  'procedural/familias/carro-lowpoly/realista-variacoes-suvs-vidros.test.mjs',
  'procedural/familias/carro-lowpoly/realista-variacoes-suvs.test.mjs',
  'procedural/familias/carro-lowpoly/realista-receita-altos.test.mjs',
  /* 2026-12-29: o hatch realista, um arquivo por construção (mesmo plano) */
  'procedural/familias/carro-lowpoly/realista-hatch.test.mjs',
  'procedural/familias/carro-lowpoly/realista-portas-hatch.test.mjs',
  'procedural/familias/carro-lowpoly/realista-interior-hatch.test.mjs',
  /* 2026-12-29: os três SUVs realistas, um arquivo por construção (mesmo plano) */
  'procedural/familias/carro-lowpoly/realista-suv.test.mjs',
  'procedural/familias/carro-lowpoly/realista-portas-suv.test.mjs',
  'procedural/familias/carro-lowpoly/realista-interior-suv.test.mjs',
  'procedural/familias/carro-lowpoly/realista-suv-longo.test.mjs',
  'procedural/familias/carro-lowpoly/realista-portas-suv-longo.test.mjs',
  'procedural/familias/carro-lowpoly/realista-interior-suv-longo.test.mjs',
  'procedural/familias/carro-lowpoly/realista-suv-curto.test.mjs',
  'procedural/familias/carro-lowpoly/realista-portas-suv-curto.test.mjs',
  'procedural/familias/carro-lowpoly/realista-interior-suv-curto.test.mjs',
  /* 2026-12-30: as três picapes realistas, um arquivo por construção (mesmo plano) */
  'procedural/familias/carro-lowpoly/realista-picape.test.mjs',
  'procedural/familias/carro-lowpoly/realista-portas-picape.test.mjs',
  'procedural/familias/carro-lowpoly/realista-interior-picape.test.mjs',
  'procedural/familias/carro-lowpoly/realista-picape-estendida.test.mjs',
  'procedural/familias/carro-lowpoly/realista-portas-picape-estendida.test.mjs',
  'procedural/familias/carro-lowpoly/realista-interior-picape-estendida.test.mjs',
  'procedural/familias/carro-lowpoly/realista-picape-dupla.test.mjs',
  'procedural/familias/carro-lowpoly/realista-portas-picape-dupla.test.mjs',
  'procedural/familias/carro-lowpoly/realista-interior-picape-dupla.test.mjs',
  /* 2026-12-29: as compleições da base 2 (plano de corpo por nível, fatia 10); a forma monta e cruza a pele de várias versões */
  'procedural/familias/corpo/base-2-compleicoes.test.mjs',
  'procedural/familias/corpo/base-2-compleicoes-dado.test.mjs',
  /* 2026-12-26: a ficha do humanoide gerada, medida e conferida nos movimentos; 30 s sozinho (plano do contrato da pessoa, fatia 3) */
  'tools/humanoide/ficha.test.mjs',
  /* 2026-12-26: as duas páginas do corpo e o `conferir`, que roda os 13 movimentos das quatro fichas (plano dos humanoides com variações, fatia 5) */
  'tools/corpo/corpo.test.mjs',
  /* 2026-12-26: a ficha do humanoide conferida nas poses e nos 13 movimentos a cada `guardar` e `conferir` (plano dos humanoides com variações, fatia 5) */
  'procedural/familias/corpo/ficha.test.mjs',
  /* 2026-12-26: os movimentos candidatos medidos com a malha em dois corpos, antes e depois (plano dos humanoides com variações, fatia 5) */
  'tools/movimento/candidatos.test.mjs',
  /* 2026-12-26: a imagem de 512 do zumbi e da pessoa, pintada várias vezes; 15 s sozinho (plano dos humanoides com variações, fatia 4) */
  'procedural/familias/corpo/pintor.test.mjs',
  /* 2026-12-26: de 9 a 20 s no CI, conforme a máquina que ele recebe, contra o teto de 12 s dos rápidos */
  'procedural/familias/carro-lowpoly/vidros.test.mjs',
  'procedural/familias/corpo/corpo.test.mjs',
  'procedural/familias/corpo/imagem-no-corpo.test.mjs',
  'tools/movimento/movimento.test.mjs',
  /* 2026-12-26: o corpo nas poses e nos 13 clipes, dois corpos, de perto e de longe, e o estado zumbi sobre as duas pessoas; 25 s e 15 s sozinhos (plano dos humanoides com variações, fatias 1 e 2) */
  'tools/corpo/deformacao.test.mjs',
  'tools/corpo/deformacao-do-estado.test.mjs',
  /* 2026-12-29: a comparação entre duas versões do corpo nas poses e em toda a biblioteca de movimentos (plano de corpo por nível, fatia 10) */
  'tools/corpo/comparacao.test.mjs',
  /* 2026-12-29: a conferência completa no corpo reprovado e nas quatro fichas salvas (plano de corpo por nível, fatia 10, ferramenta 2) */
  'tools/corpo/conferencia.test.mjs',
  /* 2026-12-29: a folha de imagens do corpo, com a medida de todos os movimentos e a pasta do crítico gerada duas vezes (plano de corpo por nível, fatia 10, ferramenta 3) */
  'tools/corpo/imagens.test.mjs',
  /* 2026-12-29: o exame do corpo, com a luz, o júri e as âncoras do banco de provas; 13 s sozinho */
  'tools/corpo/exame.test.mjs',
  /* 2026-12-26: as 12 pessoas do lote nas poses e nos 13 clipes, 22 s sozinho (plano do contrato da pessoa, fatia 2) */
  'tools/humanoide/lote-medidas.test.mjs',
  /* 2026-12-26: cada campo da ficha do humanoide mexido e gerado, para achar o que ninguém lê; 19 s sozinho (revisão da fatia 2 dos humanoides com variações) */
  'procedural/familias/corpo/ficha-campos.test.mjs',
  /* 2026-12-26: o ombro, o joelho e o pescoço em movimento, cada um com o peso de antes plantado; 10 s sozinho com outras cargas, contra o teto de 12 s no CI (fatia 6 dos humanoides com variações) */
  'procedural/familias/corpo/ombro.test.mjs',
  /* 2026-12-29: os três corpos da base 2 gerados e conferidos por sha256; 13 s sozinho, quase todo para carregar o comando do corpo (plano de corpo por nível, fatia 10) */
  'procedural/familias/corpo/base-2.test.mjs',
  /* 2026-12-27: a mão de dedos nas quatro fichas e em três larguras, com cada defeito plantado; 15 s sozinho */
  'procedural/familias/corpo/mao.test.mjs',
  /* 2026-12-27: a grade de mão e polegar e um sorteio fixo de fichas, nas poses e nos 13 movimentos, com os dedos e com a mão fechada; perto de 1 minuto (revisão da mão de dedos) */
  'procedural/familias/corpo/mao-sorteio.test.mjs',
  /* 2026-12-27: um sorteio fixo de fichas e os cantos de ombro e peito, nas poses e nos 13 movimentos, com a boca e sem ela; perto de 1 minuto (revisão do ombro novo) */
  'procedural/familias/corpo/ombro-sorteio.test.mjs',
  /* 2026-12-29: as doze fichas do sorteio no corpo sem a boca; à parte do outro, que estourou 120 s no CI num caso só */
  'procedural/familias/corpo/ombro-sem-a-boca.test.mjs',
  /* 2026-12-29: três fichas de membro fino nos 13 movimentos e cada defeito ao longo do osso plantado, nas 17 poses e em três movimentos; passa do teto dos rápidos */
  'procedural/familias/corpo/medidas-do-osso.test.mjs',
  /* 2026-12-29: cada defeito plantado num corpo salvo e no reprovado, com a conferência parada e das poses (plano de corpo por nível, fatia 10, ferramenta 5) */
  'procedural/familias/corpo/defeitos.test.mjs',
  /* 2026-12-29: os mesmos defeitos na versão de longe de três corpos (plano de corpo por nível, fatia 10, ferramenta 5) */
  'procedural/familias/corpo/defeitos-de-longe.test.mjs',
  /* 2026-12-26: um repositório de prova com dois commits, cada lado num processo, e a bancada aberta duas vezes; de 20 a 30 s sozinho (plano do aceite por perfil, fatia 2) */
  'tools/modelar/antes-e-depois.test.mjs',
  /* 2026-12-25: cada opção de teto do carro low poly nos treze perfis; uns 6 s sozinho e de 14 a 17 s no CI, contra sete perfis antes das picapes e dos SUVs (plano das famílias do jogo, fatia 2) */
  'procedural/familias/carro-lowpoly/teto.test.mjs',
  /* 2026-12-25: o ombro e o padrão do carro low poly, pelo mesmo motivo do teto; 16 s e 11 s no CI, no limite de 12 s ou acima dele */
  'procedural/familias/carro-lowpoly/ombro.test.mjs',
  'procedural/familias/carro-lowpoly/padrao.test.mjs',
  /* 2026-12-24: a família do carro low poly com dez perfis e a recusa de cada restrição construída até o carro; uns 16 s sozinha, contra menos de 10 antes das picapes (plano da picape no gerador de carro, fechamento) */
  'procedural/familias/carro-lowpoly/familia.test.mjs',
  /* 2026-12-24: a picape de cabine estendida e a dupla em cada extremo de faixa, com a caçamba medida numa grade; uns 27 s sozinha (plano da picape no gerador de carro, fatia 4) */
  'procedural/familias/carro-lowpoly/picape-cabines.test.mjs',
  /* 2026-12-24: a picape do carro low poly em cada extremo de faixa, com a caçamba medida numa grade; uns 8 s sozinha (plano da picape no gerador de carro, fatia 2) */
  'procedural/familias/carro-lowpoly/picape.test.mjs',
  /* 2026-12-24: a roda do carro low poly nos oito perfis, com a pintura do aro e do piso conferida face a face; uns 10 s sozinha (plano da picape no gerador de carro, fatia 3) */
  'procedural/familias/carro-lowpoly/roda.test.mjs',
  /* 2026-12-23: a perua do carro low poly em cada extremo de faixa; uns 8 s sozinha (plano da perua no gerador de carro, fatia 2) */
  'procedural/familias/carro-lowpoly/perua.test.mjs',
  /* 2026-12-23: o hatch do carro low poly em cada extremo de faixa; uns 11 s sozinho (plano do hatch no gerador de carro, fatia 2) */
  'procedural/familias/carro-lowpoly/hatch.test.mjs',
  /* 2026-12-22: copia o repositório e roda nela cada comando que grava; uns 42 s sozinho (plano cérebro por etapa e técnica, fatia 5) */
  'tools/cerebro/outra-copia.test.mjs',
  /* 2026-12-21: importa a receita de todas as peças do acervo; uns 13 s sozinho (plano cérebro por etapa e técnica, fatia 2) */
  'tools/cerebro/acervo-no-mapa.test.mjs',
  /* 2026-12-17: a prancha de revisão desenhada quatro vezes no Chromium; uns 18 s sozinho (plano das vistas de revisão, fatia 1) */
  'tools/modelar/prancha-de-revisao.test.mjs',
  /* 2026-11-30: a ativação da bancada, com a leitura única dos passos e as ferramentas da rede pela cópia lida; uns 12 s sozinho (plano do laço de modelagem mais rápido, fatia 4) */
  'tools/modelar/ativar-bancada.test.mjs',
  /* 2026-11-29: as pernas e os braços gerados do esqueleto pelos encaixes, com o reflexo e as poses; uns 16 a 19 s, 8,5 s deles importando as famílias (plano do robô humanoide, fatia 2) */
  'tools/fixtures/elo-entre-juntas/perna-gerada.test.mjs',
  'tools/fixtures/esqueleto/encaixes-em-arvore.test.mjs',
  /* 2026-11-24: os 14 perfis de polia, engrenagem e cremalheira exportados em STEP e OBJ; uns 27 s sozinho (plano de engrenagem, polia e correia, fatia 6) */
  'tools/fixtures/transmissao/exportacao.test.mjs',
  'tools/fixtures/tubulacao/exportacao.test.mjs',
  /* 2026-11-27: a perna de prova do elo entre juntas exportada em STEP e OBJ com as oito partes; uns 35 s sozinho (plano do elo entre juntas, fatia 3) */
  'tools/fixtures/elo-entre-juntas/perna-de-prova-exportacao.test.mjs',
  /* 2026-11-27: a perna de prova montada, com os cursos e a perna dobrada; uns 19 s sozinho (plano da perna estreita) */
  'tools/fixtures/elo-entre-juntas/perna-de-prova.test.mjs',
  /* 2026-11-27: a perna estreita exportada em STEP e OBJ; uns 17 s sozinho (plano da perna estreita) */
  'tools/fixtures/elo-entre-juntas/perna-estreita-exportacao.test.mjs',
  /* 2026-11-27: o cabo vivo no Blender como biblioteca, com o addon instalado e o gravar; uns 15 s sozinho quando há bpy (plano dos cabos) */
  'tools/blender/cabo-vivo.test.mjs',
  'tools/fixtures/elementos-de-maquina/mesa-linear.test.mjs',
  'tools/fixtures/corrente-e-esteira/exportacao.test.mjs',
  /* 2026-11-23: o pedido de prova do braço respondido e o recusado, cada um exportando a ficha do braço inteiro; uns 70 s (plano da ponte, fatia 4) */
  'tools/modelar/conferir-pedido.test.mjs',
  /* 2026-11-23: a ficha do braço exportada duas vezes, cada uma resolvendo a montagem inteira; uns 60 s (plano da ponte, fatia 1) */
  'tools/modelar/exportar-ficha.test.mjs',
  /* 2026-11-22: o ajuste da subdivisão contra o denso de referência, que com a curvatura normal refaz a conta quatro vezes (plano do G2, fatia 2);
     16,7 s sozinho no CI, 14 s dos 16 nas três comparações com o denso */
  'procedural/nucleo/subdivisao.test.mjs',
  /* 2026-11-21: a divisão por contorno com as chapas de prova da fatia 2 e 3; 13 s sozinho e 33 s na bateria do CI */
  'procedural/nucleo/operacoes/divisao-por-contorno.test.mjs',
  /* 2026-11-21: a porta de autoria confere a forma pedida montando a peça; 19 s sozinho e 43 s na bateria do CI */
  'src/autoria/porta-confere-forma.test.js',
  /* 2026-11-21: o objetivo de lisura de `ajustarCurvaLisa` em três escalas e duas densidades, cada caso ajustado nos dois sentidos dos pontos; uns 30 s
     (plano das curvas lisas, fatia 5) */
  'procedural/nucleo/ajuste-de-curva-lisa-lisura.test.mjs',
  /* 2026-11-18: o dado guardado dos ajustes de curva lisa conferido em cada receita do acervo que os declara (hoje a lataria do carro, cinco ajustes): refaz os ajustes,
     11 s com a máquina livre e o dobro ou o triplo no CI */
  'tools/modelar/regravar-ajustes-de-curva.test.mjs',
  /* 2026-11-17: cada consumidor do estado das etapas sobre um registro v3 em disco, numa cópia do carrinho de mão; uns 40 s com a máquina dividida (plano das etapas pela impressão, fatia 2) */
  'tools/modelar/etapas-consumidores-v3.test.mjs',
  /* 2026-11-17: reabrir a base do braço resolve a montagem inteira de doze etapas, com a placa de controle na base; uns 35 s */
  'tools/modelar/etapas-reabrir-braco.test.mjs',
  /* 2026-11-17: o cache por prefixo no conjunto de cobertura (plano do cache por passo, fatia 3): o exemplo de cada operação e sete peças
     baratas, 24 s com a máquina dividida, 14 deles no exemplo de cada operação e na leitura das 121 receitas para conferir a cobertura; a
     varredura das 121 só roda com CACHE_ACERVO_INTEIRO=1 */
  'procedural/nucleo/planejador/cache-por-prefixo-acervo.test.mjs',
  /* 2026-11-17: a leitura declarada conferida em cinco peças do acervo (plano do cache por passo, fatia 2); 21 s com a máquina dividida */
  'procedural/nucleo/planejador/leitura-declarada-acervo.test.mjs',
  /* 2026-11-16: as uniões das juntas soldadas do quadro da bicicleta em cinco medidas vizinhas; uns 10 s cada, 50 s com a máquina livre */
  'procedural/nucleo/operacoes/booleana-juntas-vizinhas-da-bicicleta.test.mjs',
  /* 2026-11-16: as visões de reflexo por comando (zebra em duas chapas, luz rasante e curvatura), cada captura abrindo navegador e peça;
     38 s com a máquina livre */
  'tools/modelar/olhar-bancada-visoes.test.mjs',
  /* 2026-11-19: a energia de variação de curvatura (o protótipo da etapa A e a opção alisarSuperficie do núcleo) nas três superfícies
     analíticas (com o cruzamento no centro e fora dele), nas três chapas emendadas e na rede sem ruído, com o oráculo da superfície
     limite; 66 s com a máquina livre */
  'tools/fixtures/correcao-de-superficie/energia-de-curvatura.test.mjs',
  /* 2026-11-19: o preenchimento do miolo pelas curvas vizinhas, o núcleo (alisarSuperficie) contra o protótipo nas dezoito chapas
     analíticas, nas três emendadas e na rede sem ruído; 62 s com a máquina livre */
  'tools/fixtures/correcao-de-superficie/preenchimento-do-miolo.test.mjs',
  /* 2026-11-15: a ondulação da saliência declarada da lataria do carro; 14,1 e 14,8 s sozinho no CI, em duas execuções seguidas */
  'tools/modelar/ondulacao-saliencia-declarada.test.mjs',
  /* 2026-11-15: a leitura por regiões; 14,8 e 15,3 s sozinho no CI, com dois avisos seguidos de três */
  'tools/modelar/leitura-por-regioes.test.mjs',
  /* 2026-11-15: o cordão de solda na costura de tubos, com três junções da fixture do nó de tubos em tubos de anéis de 4 mm e as
     recusas; 29 s com a máquina livre */
  'procedural/nucleo/operacoes/friso-na-costura.test.ts',
  /* 2026-11-15: o arredondarCostura em sete casos da fixture do nó de tubos, dois raios cada; 32 s com a máquina livre */
  'procedural/nucleo/operacoes/arredondar-costura-no.test.ts',
  /* 2026-11-14: o rastreio declarado do retrato contra a conta completa em onze receitas do acervo, a chapa de prova e o kukri, três caminhos cada; 11 a 13 s com a máquina livre */
  'procedural/nucleo/rastreio-do-retrato.test.ts',
  /* 2026-11-14: os casos de ataque ao rastreio (booleanas coincidentes, três aberturas na mesma chapa, vãos colados) mais a injeção de falha; 14 s com a máquina livre */
  'procedural/nucleo/rastreio-ataque.test.ts',
  /* 2026-11-14: a recusa do limite de vértices e faces do passo subdivisao, com uma gaiola de 576 quadros no nível 5 e espessura; 11 s com a máquina livre */
  'procedural/nucleo/operacoes/subdivisao-limite.test.ts',
  /* 2026-11-13: o furo passante por subtração e limpeza de lascas, com a conferência das bocas; 21 s sozinho e 53 s na bateria do CI */
  'procedural/nucleo/furo-passante.test.mjs',
  /* 2026-11-13: os três casos do estudo do método medidos no método atual e no protótipo; 11 a 12 s com a máquina livre, quase tudo nas receitas do método atual */
  'procedural/nucleo/forma-exata/casos-medidos.test.mjs',
  /* 2026-11-12: roda as 101 receitas do acervo num processo só, 7,7 s com a máquina livre, e no CI de 2 a 3 vezes isso */
  'tools/modelar/custo-de-importar-receita.test.mjs',
  /* 2026-11-12: o sedã em cinco receitas faz cada importação custar 5,5 s, e estes dois, que percorrem o acervo, levam sozinhos 13,3 e 10,5 s com a máquina livre (de 18,1 e 15,6 s antes de baixar o custo das ferramentas gerais) */
  'src/autoria/material-da-receita.acervo.test.js',
  'tools/modelar/mapa-da-receita.test.mjs',
  'tools/modelar/ondulacao-corte-e-quina.test.mjs',
  'tools/modelar/raio-da-aresta.test.mjs',
  'modulos/esboco-nucleo/tests/leitor.test.js',
  'tools/modelar/modelo-aberto.test.mjs',
  'procedural/pecas/instalacao-solar/conferencias.test.mjs',
  'procedural/nucleo/paineis-por-vaos-curva.test.ts',
  'procedural/nucleo/paineis-por-vaos-superficie.test.ts',
  'procedural/nucleo/paineis-por-vaos-separa.test.ts',
  'tools/modelar/guardas/etapas-do-acervo.test.mjs',
  'tools/fixtures/solido-por-lacos/solido-por-lacos.test.ts',
  'tools/fixtures/solido-por-lacos/tubos.test.ts',
  'tools/fixtures/solido-por-lacos/tubos-fatiados.test.ts',
  'tools/modelar/vinco-oculto-pecas.test.mjs',
  'tools/modelar/dobras-aceitas-reguas.test.mjs',
  'tools/fixtures/aberturas-em-teste/chapa-grande.test.ts',
  'tools/fixtures/aberturas-em-teste/vizinhanca.test.ts',
  /* 2026-11-10: no CI os dois rodam sozinhos a 12,4 a 13,9 s, acima do teto de 12, e reprovaram a bateria rápida em dois envios de
     três no mesmo dia sem mudança neles; na máquina local levam 8,7 e 11,7 s */
  'tools/fixtures/aberturas-em-teste/superficies.test.ts',
  'modulos/textura/tests/mapas.test.js',
  'procedural/nucleo/operacoes/abertura-por-contorno.test.ts',
  'src/bancada/sessao/montagem-em-dados-acervo.test.js',
  'tools/modelar/exportar-gltf-braco.test.mjs',
  'modulos/exportador-cad/tests/exportador-cad.test.js',
  'modulos/textura/tests/metal-tecido.test.js',
  'procedural/familias/cilindro-hidraulico/cilindro-hidraulico.test.js',
  'procedural/familias/dobradica/dobradica.test.mjs',
  'procedural/familias/movel-de-caixa/movel-de-caixa.test.mjs',
  'procedural/familias/roda-pneu/roda-pneu.test.js',
  'procedural/familias/superficie-aerodinamica/superficie-aerodinamica.test.js',
  /* 2026-12-19: as 326 sondas dos cinco perfis do carro low poly, com a união e a conferência de cada sólido; 15,8 s na bateria local */
  'procedural/familias/carro-lowpoly/sondas.test.mjs',
  /* 2026-12-22: as mesmas sondas com as escolhas do padrão, com para-choques, faróis e lanternas; 32 s sozinho */
  'procedural/familias/carro-lowpoly/extremos-do-padrao.test.mjs',
  /* 2026-12-20: o sólido do carro low poly com as escolhas de ombro, teto e porta-malas; 11,4 s na bateria local, perto do teto dos rápidos */
  'procedural/familias/carro-lowpoly/solido.test.mjs',
  /* 2026-12-20: o alto dos vidros e o porta-malas do carro low poly em todos os perfis e tetos; 10,9 a 12,5 s e 10 s na bateria local */
  'procedural/familias/carro-lowpoly/topo-dos-vidros.test.mjs',
  'procedural/familias/carro-lowpoly/porta-malas.test.mjs',
  /* 2026-12-20: a camada de detalhes do carro low poly nos cinco perfis, e a receita do carro de base com os grupos frestas e paraChoque;
     5,6 s e 15 s sozinhos */
  'procedural/familias/carro-lowpoly/detalhes.test.mjs',
  /* 2026-12-21: os cantos da lataria acima do para-choque do carro low poly, nos cinco perfis e nas quatro folhas; 6,7 s sozinho */
  'procedural/familias/carro-lowpoly/cantos.test.mjs',
  /* 2026-12-21: o chanfro do ombro no capô do carro low poly, as duas opções nos cinco perfis e nas quatro folhas; 7,7 s sozinho */
  'procedural/familias/carro-lowpoly/ombro-na-frente.test.mjs',
  /* 2026-12-25: o SUV nos três perfis, com os extremos de faixa de cada um; 30 s sozinho */
  'procedural/familias/carro-lowpoly/suv.test.mjs',
  /* 2026-12-25: a van nos três perfis, com os extremos de faixa de cada um; 32 s sozinho */
  'procedural/familias/carro-lowpoly/van.test.mjs',
  /* 2026-12-25: o conversível nos três perfis, com a cabine pela Manifold em cada extremo de faixa; 41 s sozinho */
  'procedural/familias/carro-lowpoly/conversivel.test.mjs',
  /* 2026-12-26: as faces finas da lataria em 95 pedidos sorteados em volta dos 19 perfis, cada um com e sem o acerto; uns 25 s sozinho */
  'procedural/familias/carro-lowpoly/faces-finas.test.mjs',
  /* 2026-12-26: os dois estilos nos 19 perfis e em três pedidos sorteados em volta de cada um; uns 22 s sozinho */
  'procedural/familias/carro-lowpoly/estilos.test.mjs',
  /* 2026-12-27: os quatro carros detalhados e quatro pedidos sorteados em volta de cada um, com a conferência inteira; uns 12 s sozinho */
  'procedural/familias/carro-lowpoly/detalhado.test.mjs',
  'procedural/pecas/carro-lowpoly-base/receita.test.mjs',
  'procedural/nucleo/friso-contato.test.mjs',
  'procedural/nucleo/paineis-por-vaos-grande.test.ts',
  'procedural/nucleo/limpar-lascas.test.ts',
  'procedural/nucleo/apoio-do-vinco.test.ts',
  'procedural/nucleo/gaiola-por-rede-contato.test.mjs',
  'procedural/nucleo/operacoes/arredondar-costura-convexa.test.ts',
  'procedural/nucleo/operacoes/arredondar-costura-tubos-altos.test.ts',
  /* 2026-11-26: o arredondamento na placa e no barril, com o avanço da parede de 14 a 25 mm e o nome do barril, que o resgate dos ramos
     trouxe; passou do teto dos rápidos no CI */
  'procedural/nucleo/operacoes/arredondar-costura-placa-e-barril.test.ts',
  'procedural/nucleo/operacoes/booleana-casca-raspada.test.ts',
  'procedural/pecas/carenagem-de-prova/receita.test.mjs',
  'src/autoria/curvatura-da-lataria.test.mjs',
  'tools/blender/blender.test.mjs',
  'tools/blender/comparar-vincos.test.mjs',
  'tools/blender/conferir-refino.test.mjs',
  'tools/blender/leitura-blender.test.mjs',
  'tools/blender/leitura-do-pacote.test.mjs',
  'tools/blender/limiar-de-dobra.test.mjs',
  'tools/blender/linhas-pelos-cortes.test.mjs',
  'tools/blender/regua-sinal-curvatura-cortes.test.mjs',
  'tools/blender/superficie.test.mjs',
  'tools/mcp/catalogo-montagens.test.mjs',
  'tools/mcp/ensaio-ponta-a-ponta.test.mjs',
  'tools/mcp/mcp.test.mjs',
  'tools/mcp/perfis/parametros.test.mjs',
  'tools/mcp/procedural.test.mjs',
  'tools/mcp/universo-dependencias.test.mjs',
  'tools/modelar/acervo-real.test.mjs',
  'tools/modelar/alisar-a-superficie.test.mjs',
  'tools/modelar/alisar-rede.test.mjs',
  'tools/modelar/calibracao-do-critico.test.mjs',
  'tools/modelar/capturar-montagem.test.ts',
  'tools/modelar/cilindro-hidraulico-aprovacao.test.mjs',
  'tools/modelar/conferir-vistas.test.mjs',
  'tools/modelar/tracar-placa.test.mjs',
  /* 2026-11-26: a dobra pela execução guardada provada em três peças, uma de duas chapas; 15,8 s sozinho */
  'tools/modelar/dobra-da-superficie.test.mjs',
  'tools/modelar/familia.test.mjs',
  'tools/modelar/forma-do-esboco.test.mjs',
  'tools/modelar/guardas/abre-na-bancada.test.mjs',
  'tools/modelar/guardas/abre-na-bancada-pecas-1.test.mjs',
  'tools/modelar/guardas/abre-na-bancada-pecas-2.test.mjs',
  'tools/modelar/guardas/abre-na-bancada-pecas-3.test.mjs',
  'tools/modelar/guardas/guarda-acervo.test.mjs',
  'tools/modelar/mcp-degrau-1-preparacao.test.mjs',
  'tools/modelar/olhar-bancada.test.mjs',
  'tools/modelar/material-amostra.test.mjs',   // 17 s: abre o navegador e desenha a amostra (2026-12-17)
  'tools/modelar/ondulacao-aneis.test.mjs',
  'tools/modelar/ondulacao-da-superficie.test.mjs',
  'tools/modelar/ondulacao-gota.test.mjs',
  'tools/modelar/ondulacao-leitura.test.mjs',
  'tools/modelar/ondulacao-rede.test.mjs',
  'tools/modelar/parametros-peca.test.mjs',
  'tools/modelar/rodada-de-modelagem.test.mjs',
  'tools/modelar/vinco-na-imagem.test.mjs',
  'tools/modelar/vincos-da-rede.test.mjs',
  'tools/modelar/vincos-das-linhas.test.mjs',
  'tools/modelar/vistas-de-superficie.test.mjs',
  'tools/modelar/vistas-para-critica.test.mjs',
  'tools/modelar/entrada-de-medida.test.mjs',
  'tools/oficina/oficina.test.ts',
];

/* O ORÇAMENTO DE TEMPO DOS RÁPIDOS.
 *
 * Um arquivo da bateria rápida que passa de TETO_DO_RAPIDO_MS reprova o `test:rapidos`, com o nome dele: ou ele vai para a lista
 * acima, ou fica mais leve. O teto é largo porque a duração depende da carga da máquina: medido em 2026-10-16, o mais lento dos
 * rápidos levava 4,9 s sozinho e 18 s dentro do `npm run gates`, com outros três gates rodando ao lado. Um teste novo de 8 s
 * sozinho já passa dele na bateria, que foi como o teste do importador de STEP, de 18 a 50 s, entrou sem ninguém notar. */
export const TETO_DO_RAPIDO_MS = 30_000;

/* O TETO RELATIVO À MEDIANA, E TRÊS SEGUIDAS PARA REPROVAR.
 *
 * Três reprovações do CI numa semana (2026-11-12) foram arquivo com a peça certa que passou de um teto posto com uma medida só:
 * as conferências da instalação solar a 80 s no CI e 27 s sozinhas, o `acervo-real.test` a 337 s contra 320 s, e o
 * `abre-na-bancada.test` a 180 s. A máquina do CI varia de duas a três vezes (apoio-do-vinco: 65,6 s no CI, 18,4 s sozinho, 22,8 s
 * na bateria local; as conferências solares: 80/27, 3,0 vezes), e essa variação é de uma execução, não do arquivo. O que o teto quer
 * pegar é o arquivo que ficou mais lento e continua assim.
 *
 * Por isso, com histórico (tools/vitest-duracoes.mjs guarda as últimas execuções de cada arquivo), o teto é FATOR_DO_TETO vezes a
 * mediana das execuções de referência, que são todas menos as `SEGUIDAS_QUE_REPROVAM` últimas (a que se avalia e as duas de antes), para que uma regressão que se
 * repete não entre na própria referência. O fator é 2: abaixo das 3 vezes de uma execução ruim do CI, que por isso só avisa, e
 * abaixo do dobro de tempo que o plano quer ver reprovado quando se mantém. Uma execução acima do teto é aviso; a última e as duas
 * anteriores acima do teto, três seguidas, reprovam. Com menos de `MINIMO_DE_REFERENCIA` execuções de referência vale o teto fixo
 * do arquivo, e a ação é a de antes: o rápido reprova, o lento só avisa. O piso evita teto de poucos segundos para arquivo que
 * leva um. */
export const FATOR_DO_TETO = 2;
export const SEGUIDAS_QUE_REPROVAM = 3;
export const MINIMO_DE_REFERENCIA = 3;
export const PISO_DO_TETO_RELATIVO_MS = 10_000;

export function mediana(valores) {
  const ordenados = [...valores].sort((a, b) => a - b);
  const meio = Math.floor(ordenados.length / 2);
  return ordenados.length % 2 ? ordenados[meio] : (ordenados[meio - 1] + ordenados[meio]) / 2;
}

/* `historico`: as durações do arquivo, da mais antiga para a mais nova, com a execução que se avalia no fim.
   Devolve { teto, relativo, ms, acima, seguidas, veredito } com veredito 'ok', 'aviso' ou 'reprova'. */
export function avaliarTeto(historico, { fixo, piso = PISO_DO_TETO_RELATIVO_MS, semHistorico = 'reprova' }) {
  const ms = historico.at(-1);
  const referencia = historico.slice(0, -SEGUIDAS_QUE_REPROVAM);
  const relativo = referencia.length >= MINIMO_DE_REFERENCIA;
  const teto = relativo ? Math.max(FATOR_DO_TETO * mediana(referencia), piso) : fixo;
  const acima = ms > teto;
  let seguidas = 0;
  for (let i = historico.length - 1; i >= 0 && historico[i] > teto; i -= 1) seguidas += 1;
  const veredito = !acima ? 'ok' : !relativo ? semHistorico : seguidas >= SEGUIDAS_QUE_REPROVAM ? 'reprova' : 'aviso';
  return { teto, relativo, ms, acima, seguidas, veredito };
}

/* O teto de cada arquivo desta execução, com o histórico lido do disco; sem histórico do arquivo, o fixo. */
export function avaliarDuracoes(duracoes, historicos, opcoes) {
  return duracoes.map(({ arquivo, ms }) => {
    const anteriores = historicos[arquivo] ?? [];
    /* o histórico já traz esta execução, gravada pelo repórter; se não trouxer (outro modo de rodar), entra aqui */
    const historico = anteriores.at(-1) === ms ? anteriores : [...anteriores, ms];
    return { arquivo, ...avaliarTeto(historico, opcoes) };
  });
}

/* Os arquivos fora da lista dos lentos acima do teto. `historicos` (opcional) dá o teto relativo de cada arquivo, sem piso abaixo
   do teto fixo, porque um rápido que passa do fixo deve ir para a lista dos lentos; sem ele, o teto fixo para todos, como sempre foi. */
export function acimaDoTeto(duracoes, teto = TETO_DO_RAPIDO_MS, historicos = {}) {
  const rapidos = duracoes.filter(({ arquivo }) => !TESTES_LENTOS.includes(arquivo));
  return avaliarDuracoes(rapidos, historicos, { fixo: teto, piso: teto, semHistorico: 'reprova' }).filter((a) => a.acima);
}

/* O arquivo que passou do teto dentro da bateria roda de novo sozinho, e só reprova se ainda passar de TETO_SOZINHO_MS. Entre
 * 2026-10-22 e 2026-10-24 o teto reprovou quase toda bateria completa com arquivos de 4 a 12 s sozinhos que passaram de 30 s
 * só porque os testes que abrem o Blender e os agentes de modelagem disputavam os 4 processadores; a conferência sozinha separa
 * a carga da máquina do arquivo pesado, que é o que o teto quer pegar (um teste de 8 s sozinho já passa dele na bateria). */
export const TETO_SOZINHO_MS = 12_000;

/* A medida "sozinho" só vale se a máquina estiver livre. Em 2026-11-03, com três agentes modelando ao lado, a carga média passou
 * de 11 em 4 processadores, e dois arquivos de uns 6 s mediram 12,5 e 20,5 s sozinhos e reprovaram a bateria. Com a carga média
 * de um minuto acima do número de processadores na hora da medida, o estouro vira aviso, porque não há como separar o arquivo
 * pesado da máquina ocupada; o CI, que roda em máquina limpa, cobra sempre. */
export function maquinaOcupada({ carga, processadores, ci = false }) {
  return !ci && carga > processadores;
}

/* Fora do CI a bateria roda em mais processadores, e em 2026-11-12 levou 22,8 s no arquivo que o CI mediu em 65,6 s (o mesmo
 * arquivo levou 18,4 s sozinho aqui e 16,3 s lá). Com o teto de 30 s da bateria, a conferência local nunca o media sozinho, e
 * dois envios seguidos reprovaram no CI por tempo. Fora do CI, todo arquivo acima de 12 s na bateria é medido sozinho, e o teto
 * sozinho tem margem: o segundo arquivo mediu 10,9 s aqui e 12,2 s no CI. */
export const TETO_LOCAL_DA_BATERIA_MS = 12_000;
export const TETO_LOCAL_SOZINHO_MS = 10_000;

export function tetosDaBateria({ ci = false } = {}) {
  return ci
    ? { bateria: TETO_DO_RAPIDO_MS, sozinho: TETO_SOZINHO_MS }
    : { bateria: TETO_LOCAL_DA_BATERIA_MS, sozinho: TETO_LOCAL_SOZINHO_MS };
}

export function pesadosSozinhos(lentos, medir, teto = TETO_SOZINHO_MS) {
  return lentos.map((d) => ({ ...d, sozinhoMs: medir(d.arquivo) })).filter((d) => d.sozinhoMs > teto);
}

/* Mede o arquivo pelo próprio relatório do vitest (do começo ao fim dos testes dele), e não pelo relógio de parede, que soma
 * a partida do vitest e a importação (3 a 7 s com a máquina ocupada) e fez o primeiro uso reprovar um arquivo de 4,8 s. */
export function medirSozinho(raiz) {
  return (arquivo) => {
    const saida = join(raiz, 'tmp', 'gates', 'sozinho.json');
    const inicio = Date.now();
    spawnSync('npx', ['vitest', 'run', arquivo, '--reporter=json', `--outputFile=${saida}`], { cwd: raiz, stdio: 'ignore', shell: true });
    try {
      const r = JSON.parse(readFileSync(saida, 'utf8')).testResults?.[0];
      if (r && Number.isFinite(r.endTime - r.startTime)) return r.endTime - r.startTime;
    } catch { /* sem relatório: cai no relógio de parede */ }
    return Date.now() - inicio;
  };
}

function ramoRemoto() {
  const r = spawnSync('git', ['rev-parse', '--abbrev-ref', '@{u}'], { encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim() : null;
}

export function argumentosDoVitest(modo, { ambiente = process.env, remoto = ramoRemoto } = {}) {
  /* A bateria, pelo seletor (tools/gates/seletor.mjs), passa os arquivos de código mudados desde a última rodada verde; o
     `vitest related` roda só os testes que os importam, respeitando a divisão entre rápidos e lentos da configuração. */
  /* A bateria local, pelos lentos ligados ao que o envio mudou (tools/gates/lentos-ligados.mjs), passa a lista dos que cabem no teto. */
  if (modo === 'lentos' && ambiente.GATES_TESTES_ESCOLHIDOS && !ambiente.CI && ambiente.GATES_COMPLETO !== '1') {
    const arquivos = JSON.parse(readFileSync(ambiente.GATES_TESTES_ESCOLHIDOS, 'utf8'));
    return { args: ['run', ...arquivos], motivo: `os ${arquivos.length} lentos ligados ao que o envio mudou e que cabem no teto da bateria local` };
  }
  if (ambiente.GATES_TESTES_RELACIONADOS && !ambiente.CI && ambiente.GATES_COMPLETO !== '1') {
    const arquivos = JSON.parse(readFileSync(ambiente.GATES_TESTES_RELACIONADOS, 'utf8'));
    return { args: ['related', ...arquivos, '--run', '--passWithNoTests'], motivo: `os ${modo} ligados a ${arquivos.length} arquivo(s) mudados desde a última rodada verde` };
  }
  if (modo === 'rapidos') return { args: ['run'], motivo: 'todos os testes fora da lista dos lentos' };
  if (ambiente.CI || ambiente.GATES_COMPLETO === '1') return { args: ['run'], motivo: 'todos os lentos (CI ou --completo)' };
  const base = remoto();
  if (!base) return { args: ['run'], motivo: 'todos os lentos (não deu para saber o ramo remoto)' };
  return { args: ['run', '--changed', base, '--passWithNoTests'], motivo: `os lentos ligados ao que mudou desde ${base}` };
}

/* No CI os testes lentos rodam divididos entre máquinas: GATES_PARTE=2/5 roda a segunda de cinco partes.
 *
 * Medido em 2026-10-28: o `--shard` do vitest divide pelo número de arquivos, e duas das cinco partes levavam 4,5 e 5 minutos
 * enquanto as outras levavam 2, porque os arquivos mais pesados caíram juntos. Os lentos se dividem pelo peso medido de cada
 * arquivo (`testes-lentos-pesos.json`), o mais pesado primeiro na parte mais leve; o arquivo sem peso medido entra com a
 * mediana. O peso só muda o equilíbrio, nunca quem roda: todo arquivo da lista cai em exatamente uma parte. Para renovar os pesos
 * depois de uma rodada inteira dos lentos: `node tools/testes-lentos.mjs --pesos`. */
export const ARQUIVO_DOS_PESOS = join(dirname(fileURLToPath(import.meta.url)), 'testes-lentos-pesos.json');

export function lerParte(parte) {
  const m = /^(\d+)\/(\d+)$/.exec(parte ?? '');
  if (!m || Number(m[1]) < 1 || Number(m[1]) > Number(m[2])) throw new Error(`GATES_PARTE='${parte}' não é parte/total, como 2/5`);
  return { indice: Number(m[1]), total: Number(m[2]) };
}

export function partesPorPeso(arquivos, pesos, total) {
  const medidos = arquivos.map((a) => pesos[a]).filter((p) => p > 0).sort((x, y) => x - y);
  const mediana = medidos.length ? medidos[Math.floor(medidos.length / 2)] : 1;
  const partes = Array.from({ length: total }, () => ({ peso: 0, arquivos: [] }));
  const ordem = [...arquivos].sort((a, b) => (pesos[b] ?? mediana) - (pesos[a] ?? mediana) || a.localeCompare(b));
  for (const arquivo of ordem) {
    const leve = partes.reduce((min, p) => (p.peso < min.peso ? p : min));
    leve.peso += pesos[arquivo] ?? mediana;
    leve.arquivos.push(arquivo);
  }
  return partes.map((p) => p.arquivos.sort());
}

function lerPesos() {
  try { return JSON.parse(readFileSync(ARQUIVO_DOS_PESOS, 'utf8')).segundos ?? {}; } catch { return {}; }
}

export function comParte(args, ambiente = process.env, modo = 'lentos', pesos = lerPesos()) {
  if (!ambiente.GATES_PARTE) return args;
  const { indice, total } = lerParte(ambiente.GATES_PARTE);
  if (modo === 'lentos' && args.length === 1 && args[0] === 'run') return ['run', ...partesPorPeso(TESTES_LENTOS, pesos, total)[indice - 1]];
  return [...args, `--shard=${indice}/${total}`];
}

function gravarPesos(raiz) {
  const { gravado, duracoes } = JSON.parse(readFileSync(join(raiz, 'tmp', 'gates', 'duracoes-dos-testes-lentos.json'), 'utf8'));
  const medidos = Object.fromEntries(duracoes.map(({ arquivo, ms }) => [arquivo, Math.max(1, Math.round(ms / 1000))]));
  const segundos = Object.fromEntries(TESTES_LENTOS.filter((a) => a in medidos).map((a) => [a, medidos[a]]));
  writeFileSync(ARQUIVO_DOS_PESOS, `${JSON.stringify({ medido: `${gravado.slice(0, 10)}; só a proporção entre os arquivos importa`, segundos }, null, 1)}\n`);
  console.log(`testes-lentos — ${Object.keys(segundos).length} pesos gravados em ${ARQUIVO_DOS_PESOS}.`);
}

/* Os lentos também têm teto: o plano da bateria rápida (fatia 5) pede cada arquivo abaixo de 60 s, e a parte do CI que segura a
   rodada é a do arquivo mais longo. Sem histórico o teto é o fixo e só avisa, como sempre foi; com histórico vale o teto relativo
   à mediana (`avaliarTeto`), uma execução acima avisa e três seguidas reprovam. A lista sai no fim da saída, onde quem lê o
   registro do CI a encontra. */
export const TETO_DO_LENTO_MS = 60_000;

export function relatarLentos(duracoes, historicos) {
  const avaliados = avaliarDuracoes(duracoes, historicos, { fixo: TETO_DO_LENTO_MS, semHistorico: 'aviso' }).filter((a) => a.acima).sort((a, b) => b.ms - a.ms);
  const s = (ms) => `${Math.round(ms / 1000)} s`;
  const linha = (a) => `${a.arquivo} ${s(a.ms)} (teto ${s(a.teto)}${a.relativo ? `, ${FATOR_DO_TETO} vezes a mediana; ${a.seguidas} seguida(s)` : ', fixo, sem histórico'})`;
  const avisos = avaliados.filter((a) => a.veredito === 'aviso');
  const reprovados = avaliados.filter((a) => a.veredito === 'reprova');
  return {
    reprovados,
    linhas: [
      ...(avisos.length ? [`test:lentos — aviso, ${avisos.length} arquivo(s) acima do teto numa execução só: ${avisos.map(linha).join(', ')}.`] : []),
      ...(reprovados.length ? [`test:lentos — ${reprovados.length} arquivo(s) acima do teto em ${SEGUIDAS_QUE_REPROVAM} execuções seguidas: ${reprovados.map(linha).join(', ')}. Meça por etapa antes de dividir, ou suba o teto com a medida.`] : []),
      ...(avaliados.length ? [] : [`test:lentos — nenhum arquivo acima do teto.`]),
    ],
  };
}

/* NO CI O TETO DE TEMPO AVISA E NÃO REPROVA (plano do processo e do CI, 2026-11-26). A máquina do CI varia de duas a três vezes,
   e em dez dias de novembro 12 das 52 falhas do CI foram só teto estourado, sem defeito; no mesmo dia três arquivos que o envio
   não mudou reprovaram dois envios de sessões diferentes. Na máquina local, onde o histórico e a carga são de quem roda, o teto
   continua reprovando. No CI o aviso vai também ao resumo da execução, para ser visto sem abrir o registro. */
export function tetoReprova(ambiente = process.env) { return !ambiente.CI; }

function avisoNoCi(linhas) {
  const texto = ['test: aviso de tempo no CI (o teto reprova só na máquina local):', ...linhas].join('\n');
  console.log(texto);
  if (process.env.GITHUB_STEP_SUMMARY) { try { appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${texto}\n`); } catch { /* sem resumo */ } }
}

function avisarAcimaDoTetoDosLentos(caminho, inicio) {
  const { gravado, duracoes } = JSON.parse(readFileSync(caminho, 'utf8'));
  if (Date.parse(gravado) < inicio) return;
  const { linhas, reprovados } = relatarLentos(duracoes, lerHistorico('lentos'));
  if (reprovados.length && !tetoReprova()) { avisoNoCi(linhas); return; }
  for (const linha of linhas) (reprovados.length ? console.error : console.log)(linha);
  if (reprovados.length) process.exitCode = 1;
}

function rodar(modo) {
  const { args: semParte, motivo } = argumentosDoVitest(modo);
  const args = comParte(semParte, process.env, modo);
  console.log(`test:${modo} — ${motivo}${process.env.GATES_PARTE ? `, parte ${process.env.GATES_PARTE}` : ''}.`);
  const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
  const inicio = Date.now();
  const r = spawnSync('npx', ['vitest', ...args], { cwd: raiz, stdio: 'inherit', shell: true, env: { ...process.env, MODELAR_TESTES: modo } });
  process.exitCode = r.status ?? 1;
  const caminho = join(raiz, 'tmp', 'gates', `duracoes-dos-testes-${modo}.json`);
  if (!existsSync(caminho)) return;
  if (modo === 'lentos') { avisarAcimaDoTetoDosLentos(caminho, inicio); return; }
  const { gravado, duracoes } = JSON.parse(readFileSync(caminho, 'utf8'));
  if (Date.parse(gravado) < inicio) return;
  const tetos = tetosDaBateria({ ci: Boolean(process.env.CI) });
  const lentos = acimaDoTeto(duracoes, tetos.bateria, lerHistorico('rapidos'));
  if (!lentos.length) return;
  const cargaAntes = loadavg()[0];
  const pesados = pesadosSozinhos(lentos, medirSozinho(raiz), tetos.sozinho);
  const carga = Math.max(cargaAntes, loadavg()[0]);
  const processadores = availableParallelism();
  const s1 = (ms) => `${Math.round(ms / 100) / 10} s`;
  for (const d of lentos.filter((l) => !pesados.some((p) => p.arquivo === l.arquivo))) {
    console.log(`test:rapidos — ${d.arquivo} levou ${s1(d.ms)} na bateria, mas roda sozinho abaixo de ${tetos.sozinho / 1000} s: carga da máquina, não reprova.`);
  }
  if (!pesados.length) return;
  if (maquinaOcupada({ carga, processadores, ci: Boolean(process.env.CI) })) {
    console.log(`test:rapidos — aviso: ${pesados.map(({ arquivo, sozinhoMs }) => `${arquivo} (${s1(sozinhoMs)} sozinho)`).join(', ')} passaram do teto, mas a máquina está ocupada (carga ${carga.toFixed(1)} em ${processadores} processadores) e a medida não separa o arquivo da carga; o CI cobra o teto em máquina limpa.`);
    return;
  }
  /* com histórico, o estouro isolado é aviso e só três seguidas reprovam; sem histórico vale o teto fixo, que reprova */
  const avisos = pesados.filter((d) => d.veredito !== 'reprova');
  const reprovados = pesados.filter((d) => d.veredito === 'reprova');
  if (avisos.length) console.log(`test:rapidos — aviso, ${avisos.map(({ arquivo, ms, sozinhoMs, teto, seguidas }) => `${arquivo} (${s1(ms)} na bateria, ${s1(sozinhoMs)} sozinho, teto ${s1(teto)}, ${seguidas} seguida(s) de ${SEGUIDAS_QUE_REPROVAM})`).join(', ')}: acima do teto numa execução só, reprova com ${SEGUIDAS_QUE_REPROVAM} seguidas.`);
  if (!reprovados.length) return;
  if (!tetoReprova()) {
    avisoNoCi(reprovados.map(({ arquivo, ms, sozinhoMs }) => `  test:rapidos — ${s1(ms)} na bateria, ${s1(sozinhoMs)} sozinho  ${arquivo}`));
    return;
  }
  console.error(`test:rapidos — ${reprovados.length} arquivo(s) passaram do teto da bateria rápida (${tetos.bateria / 1000} s, ou ${FATOR_DO_TETO} vezes a mediana das execuções guardadas) e de ${tetos.sozinho / 1000} s sozinhos${process.env.CI ? '' : ' (tetos locais, com margem para o CI)'}:`);
  for (const { arquivo, ms, sozinhoMs } of reprovados) console.error(`  ${s1(ms)} na bateria, ${s1(sozinhoMs)} sozinho  ${arquivo}`);
  console.error('Ponha cada um em TESTES_LENTOS, em tools/testes-lentos.mjs, ou deixe-o mais leve.');
  process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.includes('--pesos')) { gravarPesos(join(dirname(fileURLToPath(import.meta.url)), '..')); process.exit(0); }
  const modo = process.argv.includes('--lentos') ? 'lentos' : process.argv.includes('--rapidos') ? 'rapidos' : null;
  if (!modo) { console.error('uso: node tools/testes-lentos.mjs --rapidos | --lentos'); process.exit(2); }
  rodar(modo);
}
