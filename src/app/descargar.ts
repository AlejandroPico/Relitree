/** Entrega un archivo generado localmente sin conservar su URL temporal. */
export function descargarArchivo(contenido: Blob, nombre: string): void {
  const enlace = document.createElement('a');
  const url = URL.createObjectURL(contenido);
  enlace.href = url;
  enlace.download = nombre;
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
