// Envío de la foto de uso por HTTP (RT-01, R10 y R14). Sin red real: fetch es un doble.

import type { FotoDeUso } from '../dominio/uso-anonimo';
import { EnviadorDeUsoHttp } from './enviador-de-uso-http';

const DIRECCION = 'https://uso.candil.example/registrar';

const FOTO: FotoDeUso = {
  id: '3f2b8a40-5c1d-4e7a-9b6c-1d2e3f4a5b6c',
  onboarding: '2027-01-04',
  dias: [{ fecha: '2027-01-05', nivel: '1 minuto' }],
  version: '1.0.0',
};

const respuesta = (status: number) => ({ ok: status >= 200 && status < 300, status }) as Response;

afterEach(() => {
  jest.useRealTimers();
});

describe('EnviadorDeUsoHttp', () => {
  test('R14: hace un POST con la foto en JSON y el encabezado de contenido', async () => {
    const fetchFn = jest.fn().mockResolvedValue(respuesta(204));

    await new EnviadorDeUsoHttp(DIRECCION, { fetch: fetchFn }).enviar(FOTO);

    expect(fetchFn).toHaveBeenCalledTimes(1);
    const [url, init] = fetchFn.mock.calls[0];
    expect(url).toBe(DIRECCION);
    expect(init.method).toBe('POST');
    expect(init.headers).toEqual({ 'Content-Type': 'application/json' });
    expect(JSON.parse(init.body)).toEqual(FOTO);
  });

  test('no envía cookies ni credenciales', async () => {
    const fetchFn = jest.fn().mockResolvedValue(respuesta(200));

    await new EnviadorDeUsoHttp(DIRECCION, { fetch: fetchFn }).enviar(FOTO);

    expect(fetchFn.mock.calls[0][1].credentials).toBe('omit');
  });

  test.each([200, 201, 204])('R14: la respuesta %i cuenta como enviada', async (status) => {
    const fetchFn = jest.fn().mockResolvedValue(respuesta(status));

    await expect(
      new EnviadorDeUsoHttp(DIRECCION, { fetch: fetchFn }).enviar(FOTO),
    ).resolves.toBeUndefined();
  });

  test.each([301, 400, 404, 429, 500, 503])('R14: la respuesta %i lanza', async (status) => {
    const fetchFn = jest.fn().mockResolvedValue(respuesta(status));

    await expect(
      new EnviadorDeUsoHttp(DIRECCION, { fetch: fetchFn }).enviar(FOTO),
    ).rejects.toThrow();
  });

  test('un fallo de red se propaga (lo capta el dominio)', async () => {
    const fetchFn = jest.fn().mockRejectedValue(new TypeError('Network request failed'));

    await expect(new EnviadorDeUsoHttp(DIRECCION, { fetch: fetchFn }).enviar(FOTO)).rejects.toThrow(
      'Network request failed',
    );
  });

  test('R14: se rinde a los 10 segundos sin respuesta', async () => {
    jest.useFakeTimers();
    const fetchFn = jest.fn(
      (_url: string, init: { signal: AbortSignal }) =>
        new Promise<Response>((_resolver, rechazar) => {
          init.signal.addEventListener('abort', () => rechazar(new Error('abortado')));
        }),
    );
    const envio = new EnviadorDeUsoHttp(DIRECCION, { fetch: fetchFn as never }).enviar(FOTO);
    const resultado = expect(envio).rejects.toThrow('abortado');

    await jest.advanceTimersByTimeAsync(9999);
    expect(fetchFn.mock.calls[0][1].signal.aborted).toBe(false);
    await jest.advanceTimersByTimeAsync(1);

    await resultado;
    expect(fetchFn.mock.calls[0][1].signal.aborted).toBe(true);
  });

  test('el tiempo máximo se puede configurar', async () => {
    jest.useFakeTimers();
    const fetchFn = jest.fn(
      (_url: string, init: { signal: AbortSignal }) =>
        new Promise<Response>((_resolver, rechazar) => {
          init.signal.addEventListener('abort', () => rechazar(new Error('abortado')));
        }),
    );
    const envio = new EnviadorDeUsoHttp(DIRECCION, {
      fetch: fetchFn as never,
      tiempoMaximoMs: 500,
    }).enviar(FOTO);
    const resultado = expect(envio).rejects.toThrow('abortado');

    await jest.advanceTimersByTimeAsync(500);

    await resultado;
  });

  test('al terminar no deja el temporizador de espera pendiente', async () => {
    jest.useFakeTimers();
    const fetchFn = jest.fn().mockResolvedValue(respuesta(204));

    await new EnviadorDeUsoHttp(DIRECCION, { fetch: fetchFn }).enviar(FOTO);

    expect(jest.getTimerCount()).toBe(0);
  });

  test('tampoco lo deja pendiente cuando falla', async () => {
    jest.useFakeTimers();
    const fetchFn = jest.fn().mockRejectedValue(new Error('sin red'));

    await expect(
      new EnviadorDeUsoHttp(DIRECCION, { fetch: fetchFn }).enviar(FOTO),
    ).rejects.toThrow();

    expect(jest.getTimerCount()).toBe(0);
  });
});
