# Usar o Modelar

Esta pasta é para quem vai **usar** o Modelar: criar, inspecionar, corrigir
ou auditar uma peça. Fora dela, a leitura de uso são as skills e o catálogo
gerado de operações, que os roteiros entregam.

A entrada de qualquer tarefa é o `CLAUDE.md`, o contrato mínimo, e
`npm run comecar -- <roteiro>`, que diz o que ler. Quem vai **mudar** o
Modelar (núcleo, gates, arquitetura, plano) segue o roteiro `mudar`, que separa
o trabalho do plano da correção de um defeito.

## Por onde começar

O roteiro entrega a skill da tarefa, e ela diz os passos e aponta o documento
certo na hora certa. Os documentos abaixo são o contrato que as skills aplicam;
o que se lê antes de começar é o que o roteiro diz.

| se a tarefa é | skill | contrato |
| --- | --- | --- |
| conduzir um objeto de várias partes, da imagem à montagem | `npm run fluxo:objeto` (e `npm run objeto` nas referências com mapa e prancha) e as skills de cada passo | [`FLUXO-DO-OBJETO.md`](FLUXO-DO-OBJETO.md) |
| combinar o que modelar, antes do primeiro passo | `alinhar-modelagem` | a própria skill; um caso respondido em [`RODADA-DE-ALINHAMENTO-EXEMPLO.md`](RODADA-DE-ALINHAMENTO-EXEMPLO.md) |
| criar ou refinar uma peça | `criar-peca` | [`AUTORIA-DE-PECA.md`](AUTORIA-DE-PECA.md), [`FLUXO-DO-OBJETO.md`](FLUXO-DO-OBJETO.md#a-peça-receita-e-esteira), [`AUTORIA-RECEITA-DECLARATIVA.md`](AUTORIA-RECEITA-DECLARATIVA.md), [`INTENCAO-PECA-V1.md`](INTENCAO-PECA-V1.md) |
| conferir uma peça pronta | `auditar-peca` | [`REFERENCIA-E-CRITICA-VISUAL.md`](REFERENCIA-E-CRITICA-VISUAL.md) |
| conferir um conjunto montado | `auditar-montagem` | [`MONTAGENS-SEMANTICAS.md`](MONTAGENS-SEMANTICAS.md) |
| parar e analisar uma forma antes de declará-la pronta | `olhar-bancada --analise` | [`PARE-E-ANALISE.md`](PARE-E-ANALISE.md) |
| ver um ponto ou só a chapa de perto, provar malha idêntica, achar onde uma crista varia | `olhar-bancada --mirar`, `vista:rapida --ate-passo`, `malha:assinatura`, `crista:regularidade` | [`PARE-E-ANALISE.md`](PARE-E-ANALISE.md#olhar-de-perto-sem-recortar-captura) |
| mostrar à pessoa as opções de forma em disputa, lado a lado | `esbocar-opcoes` (`npm run esboco:nucleo`, `npm run variantes`) | [`PARE-E-ANALISE.md`](PARE-E-ANALISE.md#opções-de-forma) |
| desenhar a prancha alvo | `desenhar-prancha` | [`CONTRATO-AUTORIA-PRANCHA.md`](CONTRATO-AUTORIA-PRANCHA.md) |
| trazer de volta um ajuste feito na bancada | `absorver-ajuste-da-bancada` | [`AJUSTE-DA-BANCADA.md`](AJUSTE-DA-BANCADA.md) |

## Documentos que pedem contexto

A leitura obrigatória é a de cada ramo de `npm run comecar -- modelar/peca`, e o
gate `leitura:obrigatoria` a confere contra o orçamento. Aqui ficam os documentos
que o roteiro abre sob demanda e que precisam de uma frase sobre quando servem.

[`LACO-VISUAL.md`](LACO-VISUAL.md) reúne as quatro regras que valem em qualquer
tarefa que produza forma: olhar o PNG, sobrepor ao alvo, despachar o crítico sem
contexto e saber onde o método diagnóstico para de render.

[`GOTCHAS-AUTORIA-VISUAL.md`](GOTCHAS-AUTORIA-VISUAL.md) é o registro do que já
falhou e não pode se repetir. Ler antes
custa minutos; descobrir depois já custou doze rodadas neste repositório.

[`METODO-DIAGNOSTICO-E-SEU-LIMITE.md`](METODO-DIAGNOSTICO-E-SEU-LIMITE.md) diz
onde "observar, medir, corrigir" acha defeito para sempre sem a forma andar.

[`CACHE-POR-PASSO.md`](CACHE-POR-PASSO.md) diz como o cache por passo da receita se liga, onde mora, como limpá-lo e como desligá-lo com `--sem-cache`; serve quando um comando repetido sobre a mesma peça parece lento ou serve um resultado suspeito.

[`CONFERIR-CONTRA-REFERENCIA.md`](CONFERIR-CONTRA-REFERENCIA.md): com foto e sem
prancha, `npm run conferir:referencia` mede a borda em milímetro e separa erro
de inclinação de erro de altura.

[`PARAMETROS-VIVOS.md`](PARAMETROS-VIVOS.md): antes de alterar um número, saber
se aquele parâmetro está ligado em algo. `npm run parametros`.

[`MEDIDAS-AVULSAS.md`](MEDIDAS-AVULSAS.md) diz quando usar cada ferramenta de medida que nenhum outro documento de uso apresenta: as da montagem, as da superfície de chapa e as que comparam o modelo com a imagem de referência.

[`MATERIAL.md`](MATERIAL.md) é a ficha da capacidade de material: os campos com faixa, padrão e efeito, a amostra, a folha de opções (`npm run material:opcoes`) e a aplicação da escolha (`npm run material:aplicar`), para criar ou trocar material sem ler código.

[`EXPORTACAO.md`](EXPORTACAO.md) reúne os quatro formatos de saída (STEP, OBJ, glTF e ficha do objeto), com o comando de cada um e quando ele serve.
