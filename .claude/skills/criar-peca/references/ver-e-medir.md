# Ver e medir a peça

Apoio da skill `criar-peca`. Abra antes de escolher `--modo`, `--par` ou `--mirar` na bancada, de conferir a malha ou de procurar o documento de consulta de um assunto. Os comandos de partida ficam no corpo da skill.

## Contatos

O que o `descrever` cobra de contato vem da receita: `contatos` lista os pares que devem se tocar e `separados` os que NÃO podem, com `folgaMinima` em metros e o motivo (o pneu e as lâminas do garfo); a pergunta "o que não pode se tocar" é do alinhamento, e o par declarado reprova abaixo da folga, no toque e no atravessamento.

## Modos da bancada

Cada imagem responde uma pergunta: `--modo=isolar` para a superfície, `--modo=contexto` para caber e encaixar, `--par a,b` para uma junta, e todas as partes para a leitura geral. A bancada investiga; o pacote do crítico sai de `npm run vistas:critica`.

## Malha, prancha e foto

`npm run malha:conferir -- <peça>` pega fechamento e face nula; `npm run modelo:sobrepor` e `npm run conferir:referencia` medem contra prancha e foto.

Prancha, recusas, saída, cópia e crítico em duas ordens: o apoio de comparação com a referência, que o corpo da skill aponta.

## De perto

De perto, `--mirar=x,y,z` em vez de recortar captura de 3.200 px; só a chapa, com `npm run vista:rapida -- <peça> --vista=<vista> --saida=<png> --ate-passo=N`; `--sem-contatos` se só se quer a imagem; mais em [`PARE-E-ANALISE.md`](../../../../docs/modelar/usar/PARE-E-ANALISE.md#olhar-de-perto-sem-recortar-captura).

O laço visual (olhar o PNG, sobrepor ao alvo, despachar o crítico cego) mora em [`LACO-VISUAL.md`](../../../../docs/modelar/usar/LACO-VISUAL.md).

## Consulta

O que ler antes e o que abrir sob demanda está no roteiro `modelar/peca` (`npm run comecar -- modelar/peca`), com [`FLUXO-DO-OBJETO.md`](../../../../docs/modelar/usar/FLUXO-DO-OBJETO.md) (a anatomia da receita e a esteira de comandos) e [`GOTCHAS-AUTORIA-VISUAL.md`](../../../../docs/modelar/usar/GOTCHAS-AUTORIA-VISUAL.md) (o que já falhou ao gerar forma), [`INTENCAO-PECA-V1.md`](../../../../docs/modelar/usar/INTENCAO-PECA-V1.md) (o contrato opcional `INTENCAO`, para quando a função não é óbvia pela geometria), [`AUTORIA-RECEITA-DECLARATIVA.md`](../../../../docs/modelar/usar/AUTORIA-RECEITA-DECLARATIVA.md) (a receita como dado JSON, para o MCP) e [`CONFERIR-CONTRA-REFERENCIA.md`](../../../../docs/modelar/usar/CONFERIR-CONTRA-REFERENCIA.md) (a borda da peça contra a foto).
