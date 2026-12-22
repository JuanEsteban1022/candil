// Envío de la foto de uso por HTTP (RT-01, R14). Implementa EnviadorDeUso del dominio.
// Un POST con la foto en JSON, sin cookies, con un tiempo máximo de espera. Solo una respuesta
// 2xx cuenta como enviada; cualquier otra cosa lanza y la capta el dominio (R10).

import type { EnviadorDeUso } from '../dominio/compartir-uso';
import type { FotoDeUso } from '../dominio/uso-anonimo';

const TIEMPO_MAXIMO_POR_DEFECTO_MS = 10_000;

export class EnviadorDeUsoHttp implements EnviadorDeUso {
  private readonly fetchFn: typeof fetch;
  private readonly tiempoMaximoMs: number;

  constructor(
    private readonly direccion: string,
    opciones: { fetch?: typeof fetch; tiempoMaximoMs?: number } = {},
  ) {
    this.fetchFn = opciones.fetch ?? ((...argumentos) => fetch(...argumentos));
    this.tiempoMaximoMs = opciones.tiempoMaximoMs ?? TIEMPO_MAXIMO_POR_DEFECTO_MS;
  }

  async enviar(foto: FotoDeUso): Promise<void> {
    const control = new AbortController();
    const temporizador = setTimeout(() => control.abort(), this.tiempoMaximoMs);
    try {
      const respuesta = await this.fetchFn(this.direccion, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(foto),
        credentials: 'omit',
        signal: control.signal,
      });
      if (!respuesta.ok) {
        throw new Error(`El servicio respondió ${respuesta.status}`);
      }
    } finally {
      clearTimeout(temporizador);
    }
  }
}
