# Banco de provas da ferramenta de material (2026-12-17)

Provas do plano [ferramenta de material](../../planos/2026-11-08-ferramenta-de-material.md).

## Fatia 2: troca de material sobre a malha em cache

Medido em 2026-12-17, nesta máquina, uma captura por vez, com `npm run bancada -- furgao-realista --vistas=isometrica --ambiente=estudio`, o tempo de parede do comando inteiro (servidor, ativação, contatos, página e imagem). A linha de base remedida é a captura depois de mudar a receita, reproduzida com `--sem-cache`, porque editar o material na receita muda o hash dela e a execução inteira se repete: 236 s. Uma segunda captura sem a opção, com o cache por prefixo, levou 187 s e ainda executou a receita (87,9 s de ativação). Com `--materiais=<arquivo.json>` a receita não executa: a ativação lê a execução do cache em 8 s, a troca reescreve a receita da sessão e a impressão do neutro gravado, e a página usa o neutro sem executar. A captura com a lataria trocada para `#b02a20` levou 89 s, e a captura com o material da própria receita (`lataria` como declarado) levou 99 s. O resto do tempo é a página carregar a malha e desenhar.

A captura com o material da receita dá o mesmo PNG que sem a opção, byte a byte: as capturas da linha de base, sem a opção e com `--materiais` igual à receita têm o mesmo sha256, `36b87f468f7d7ff835f0c908f0f88cd29b80cf3adb88310127f3711bdf01afd8`. A captura com a lataria vermelha difere (`e04ec3df3468b67981c36ddd8fe6d6de83f86a1df8189ce597e016286789ce05`). As imagens ficaram em `tmp/prova-mat/` e não entram no repositório.
