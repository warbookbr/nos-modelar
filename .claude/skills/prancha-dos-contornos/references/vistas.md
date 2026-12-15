# A vista da prancha

Apoio da skill `prancha-dos-contornos`. Abra quando a vista da prancha for `topo` ou `frontal`.

A prancha é de uma vista só, a da imagem: `lateral` (padrão, a do braço), `topo` ou `frontal`. A vista vem de `"vista"` em `<imagem>.prancha.json`, que o desenhista escreve junto com as cotas, e dá o rótulo e o título da prancha e o nome do que cada sentido da imagem mede. Nas escolhas, `largura` é sempre o sentido horizontal da imagem e `altura` o vertical; na lateral a horizontal é o comprimento e a vertical a altura, no topo a horizontal é a largura e a vertical o comprimento, e na frontal são largura e altura. As cotas gerais e o roteiro do crítico falam nessas palavras, então numa prancha de topo a cota `altura` do arquivo sai escrita comprimento. Imagem chamada `topo` ou `frontal` sem `"vista"` no arquivo não gera prancha: o comando sai com código 2 pedindo a vista, para a de topo não sair rotulada como lateral.
