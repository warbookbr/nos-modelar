# Pacote pronto para o jogo

**Estado:** ativo

**Núcleo:** não

**Território:** `modulos/pacote-gltf/`, `tools/pacote/`, `docs/modelar/banco-de-provas/pacote-gltf-2026-12-26/`

**Responsável:** a IA da sessão conduz, com um `implementador`; a pessoa aprova o plano e vê o pacote no jogo.
 Aprovado pela pessoa em 2026-12-26: "Aprovo o plano", em resposta ao resumo do motor de pessoas com as recomendações e o começo por este plano e pelo vizinho.

**Repositório e base:** este repositório, sobre `72bcb6dc9`. Filho E do [motor de pessoas](rascunhos/2026-12-26-motor-de-pessoas.md).

## Problema observado

Medidas de 2026-12-26 sobre `874616807`, na Unity 6000.6.11f1 com glTFast 6.22.0. O Zumbi B sai num arquivo de 712 KB, com 510 de clipes que se repetem em cada personagem. Com 16 materiais, 40 cópias pedem 3.172 chamadas de desenho e 14,8 ms de placa; com um material, 202 e 7,2 ms, e a imagem fica igual. O corpo de perto com imagem já sai com um material; a fusão serve à cor lisa e aos corpos de longe. Trocar o arquivo pelo da pessoa perdeu a referência de 23 dos 23 nós, porque o nome da cena mudou. O avatar, os eventos e os níveis de distância são montados à mão no jogo.

## Resultado

Um comando transforma qualquer objeto nosso numa pasta conferida, no tamanho que a plataforma aceita, e um script monta o prefab na Unity e o atualiza sem perder referência.

## Desenho

O módulo recebe um descritor com partes, níveis, materiais, pontos, colisores e clipes, e não conhece pessoa: um teste usa uma caixa sem ossos, e outro recusa importação de família. O descritor sai do `.glb` e do `movimentos.json` já exportados, sem importar a família e sem mudar `modulos/exportador-gltf/`, que está no território do plano de humanoides.

A pasta tem o corpo por nível, as peças, as imagens, o manifesto `modelar.pacote@1` e um relatório; os clipes ficam numa pasta comum por classe de esqueleto. Cada passagem de adequação declara o que perde, mede e escreve no relatório. Quando a perda passa do desvio do perfil, o pacote é recusado com o número que falta. Nome de nó, osso, malha, material e clipe é identidade permanente.

## Filtro Agent-First

ENVOLVER o glTFast e o validador do glTF. USAR DIRETO a leitura e a geração de `.glb` que já existem. REFATORAR nada. ADIAR FBX, leitor para Unreal e Godot e compactação de malha, que não reduz memória na Unity.

## Incluído

- separar os clipes comuns, fundir materiais compatíveis e fixar os nomes;
- manifesto, conferência de ida e volta e comparação entre versões;
- o script de editor da Unity, versionado aqui: avatar, níveis de distância, repetição, eventos e conferência;
- perfis de celular, web e computador, com os tetos como ponto de partida.

## Excluído

- colisores, boneco solto e encaixe na mão, do plano I do motor de pessoas, e os demais encaixes, do plano G;
- peça trocada no jogo, do plano G;
- shader, inteligência, som e distâncias finais, que são do jogo.

## Gate de saída

1. O Zumbi B e a pessoa 1 usam os mesmos clipes, com osso a até 0,1 mm da nossa conta na Unity.
2. A fusão de materiais muda cada ponto da imagem em no máximo 4 de 255, e o corpo sem clipes ocupa até 250 KB.
3. 10 de 10 pacotes defeituosos são recusados, e o validador dá 0 erro.
4. Trocar o Zumbi B pela pessoa 1 no mesmo caminho guarda a referência de 23 dos 23 nós, uma versão com um osso a mais guarda as antigas, e a comparação acusa 5 de 5 mudanças que quebrariam o jogo.
5. O script monta o prefab inteiro sem passo manual, numa execução de até 120 s.
6. O Zumbi B de perto, com 3.264 triângulos, cabe em web e computador e é recusado no perfil de celular, de 2.000, com a diferença escrita; o de longe, com 1.986, cabe.
7. Uma caixa sem ossos vira pacote pelo mesmo comando.
8. A sessão do jogo monta o pacote uma vez no projeto dela e diz o que faltou.

## Fatias

1. Pasta com clipes comuns e um material, tocando na Unity. Os clipes são exportados de novo quando a fatia 5 do plano de humanoides os corrigir.
2. Manifesto, conferência e comparação. Revisão adversária no fim, porque nasce um formato salvo.
3. Script da Unity.
4. Perfis, custo de 40 cópias dos personagens que houver, guia, visita ao jogo e fechamento.

O exemplo de `modulos/pacote-gltf/README.md` escutava `evento:acerto`, e o golpe entregue sai como `evento:contato`. O mesmo exemplo procurava o clipe `andando`, que nenhum pacote entrega, e passou a procurar `arrastado-a`. Os dois foram corrigidos em 2026-12-29, e `tools/pacote/guia.test.mjs` os confere contra os clipes reais.

Antes de fechar a fatia 4, três coisas. Primeira: `pacote montar` aceita hoje o pacote sem `--commit`, e o de entrega passa a ser recusado sem ele; um ensaio refaz o Zumbi B a partir do commit gravado e compara os sha256. Segunda: registrar o que voltou da sessão do jogo, que instalou e mediu o Zumbi B 2.1.0 segundo a [lista do que espera a pessoa](../banco-de-provas/corpo-por-nivel-2026-12-26/PARA-VER.md), e perguntar o que faltar: quantos inimigos aparecem na tela, quanto tempo de cada quadro cabe a eles, a medida da porta e do corredor, se o jogo quer boneco solto na morte e quanto tempo o jogador precisa para reagir ao golpe. Terceira: a licença gravada no manifesto segue a decisão da pessoa.

A classe de esqueleto recusa hoje dois esqueletos diferentes, e cada altura ou largura de ombro nova levaria outra cópia dos clipes, de 511 KB. Antes de a segunda altura ir ao jogo, um ensaio na Unity toca os mesmos clipes em 1,50, 1,80 e 1,95 m. Se o osso ficar a até 0,1 mm da nossa conta, a classe passa a aceitar esqueletos de mesmos nomes, pais e proporção de perna, com a bacia e a velocidade na escala de cada um.

## Riscos e parada

- Se a fusão mudar a imagem no projeto do jogo, que usa outro renderizador, a cor por vértice dá lugar a uma imagem pequena de paleta.
- Se o glTFast mudar a regra dos nomes, a prova de troca acusa, e a versão dele fica escrita no manifesto.

## Andamento

Fatias 1 e 2, 2026-12-26: o Zumbi B passa de 712 para 194 KB, com 511 KB de clipes comuns à classe. Na Unity, a pior posição de osso difere 0,0015 mm, a imagem muda no máximo 1 de 255 e a troca pela pessoa 1 guarda 23 de 23 nós. 19 de 19 pacotes defeituosos são recusados.

Fatia 3, 2026-12-26: o script da Unity monta Zumbi B, pessoa 1 e uma caixa em 14 s, sem passo manual. A revisão achou o personagem invisível depois de atualização incompleta, sucesso anunciado sem gravar e ajustes do jogo desfeitos; corrigidos, com 19 de 19 casos na prova `modulos/pacote-gltf/prova-unity`, que o CI não roda. A volta não cobre a Unity fechada no meio da instalação.

Fatia 4, 2026-12-26, sem a visita ao jogo: perfis de computador, web e celular; o corpo pintado de perto com 247 KB. Quarenta cópias do Zumbi B de perto custam 1,4 ms de placa numa RTX 5070, em 1280 por 720, com 204 chamadas. A medida achou o personagem instalado sem a pintura, por falta do módulo de imagem da Unity; o pacote passou a declará-lo e o instalador recusa a falta. A visita ao jogo ficou para depois de a pessoa escolher os movimentos.

Entrega, 2026-12-27: a pessoa ficou com o avatar genérico e 13 clipes. O avatar Humanoid não toca clipe de curva de osso, e a montagem e o instalador passaram a recusar a combinação. A troca para o nível de longe passou a ser fração do perfil, procurada pela imagem: a 16 m no computador, para um objeto de 1,8 m em 1920 por 1080 e 60 graus.

## Fechamento

Preencher ao concluir ou cancelar.
