/* Libera na placa de vídeo a peça que sai de cena: as geometrias e os materiais da raiz velha que a raiz nova não usa. A
   triangulação guardada por grupo de partes (a memória do adaptador) é de arrays, e não de objetos do three, então a peça
   nova sempre traz geometrias e materiais seus; a conferência pela raiz nova protege o que ela reaproveitar mesmo assim.
   As texturas ficam: as do material vêm do cache de texturas do adaptador, que as divide entre materiais e peças. */
export function objetosDaRaiz(raiz) {
  const geometrias = new Set();
  const materiais = new Set();
  raiz?.traverse?.((objeto) => {
    if (objeto.geometry) geometrias.add(objeto.geometry);
    const lista = Array.isArray(objeto.material) ? objeto.material : objeto.material ? [objeto.material] : [];
    for (const material of lista) materiais.add(material);
  });
  return { geometrias, materiais };
}

export function liberarModeloQueSai(raizQueSai, raizQueEntra = null) {
  const sai = objetosDaRaiz(raizQueSai);
  const fica = objetosDaRaiz(raizQueEntra);
  let geometrias = 0;
  let materiais = 0;
  for (const geometria of sai.geometrias) {
    if (fica.geometrias.has(geometria)) continue;
    geometria.dispose();
    geometrias += 1;
  }
  for (const material of sai.materiais) {
    if (fica.materiais.has(material)) continue;
    material.dispose();
    materiais += 1;
  }
  return { geometrias, materiais };
}
