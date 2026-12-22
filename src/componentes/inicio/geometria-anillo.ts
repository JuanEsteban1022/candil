// Geometría del arco del anillo de constancia (HU-005 R7). Funciones puras, sin dibujar.

export function geometriaDelAnillo(tamano: number, grosor: number) {
  const radio = (tamano - grosor) / 2; // el trazo cabe entero dentro del tamaño
  return {
    centro: tamano / 2,
    radio,
    circunferencia: 2 * Math.PI * radio,
  };
}

// Desplazamiento del trazo discontinuo: toda la circunferencia = arco vacío; 0 = arco completo.
export function desplazamientoDelArco(circunferencia: number, fraccion: number): number {
  const acotada = Math.min(Math.max(fraccion, 0), 1);
  return circunferencia * (1 - acotada);
}
