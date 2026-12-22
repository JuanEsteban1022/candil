// Pruebas del adaptador de expo-notifications que implementa ProgramadorDeAvisos (HU-004, paso C).
// Fuente: specs/HU-004/spec.md y docs/adr/0002-recordatorios-locales.md.
// expo-notifications se simula; la verificación en un dispositivo real es aparte.

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { sincronizarRecordatorios } from '../dominio/recordatorios';
import type { AvisoPlanificado } from '../dominio/recordatorios';
import { CANAL_RECORDATORIOS } from './permiso-notificaciones';
import { ProgramadorDeAvisosExpo } from './programador-de-avisos-expo';

jest.mock('expo-notifications', () => ({
  getPermissionsAsync: jest.fn(),
  cancelAllScheduledNotificationsAsync: jest.fn(),
  cancelScheduledNotificationAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
  setNotificationChannelAsync: jest.fn(),
  SchedulableTriggerInputTypes: { DATE: 'date' },
  AndroidImportance: { DEFAULT: 5 },
}));

const mocks = {
  permisos: Notifications.getPermissionsAsync as jest.Mock,
  cancelarTodas: Notifications.cancelAllScheduledNotificationsAsync as jest.Mock,
  cancelarUna: Notifications.cancelScheduledNotificationAsync as jest.Mock,
  programar: Notifications.scheduleNotificationAsync as jest.Mock,
  crearCanal: Notifications.setNotificationChannelAsync as jest.Mock,
};

const AVISO: AvisoPlanificado = {
  id: 'recordatorio-2027-01-05',
  fecha: '2027-01-05',
  hora: '06:50',
  titulo: 'Candil',
  texto: 'Después de preparar el café, abre Candil',
  tipo: 'diario',
};

beforeEach(() => {
  jest.restoreAllMocks();
  Object.values(mocks).forEach((m) => m.mockReset());
  mocks.programar.mockResolvedValue('id');
  mocks.crearCanal.mockResolvedValue(null);
  mocks.cancelarTodas.mockResolvedValue(undefined);
  mocks.cancelarUna.mockResolvedValue(undefined);
});

describe('estadoDelPermiso', () => {
  test('concedido cuando el sistema lo concedió', async () => {
    mocks.permisos.mockResolvedValue({ granted: true, status: 'granted', canAskAgain: true });

    expect(await new ProgramadorDeAvisosExpo().estadoDelPermiso()).toBe('concedido');
  });

  test('sin preguntar cuando todavía no se ha pedido', async () => {
    mocks.permisos.mockResolvedValue({ granted: false, status: 'undetermined', canAskAgain: true });

    expect(await new ProgramadorDeAvisosExpo().estadoDelPermiso()).toBe('sin-preguntar');
  });

  test('denegado cuando la persona lo rechazó', async () => {
    mocks.permisos.mockResolvedValue({ granted: false, status: 'denied', canAskAgain: false });

    expect(await new ProgramadorDeAvisosExpo().estadoDelPermiso()).toBe('denegado');
  });

  test('un rechazo que todavía permite volver a preguntar sigue contando como denegado', async () => {
    mocks.permisos.mockResolvedValue({ granted: false, status: 'denied', canAskAgain: true });

    expect(await new ProgramadorDeAvisosExpo().estadoDelPermiso()).toBe('denegado');
  });

  test('propaga el error del sistema (el dominio lo captura)', async () => {
    mocks.permisos.mockRejectedValue(new Error('no disponible'));

    await expect(new ProgramadorDeAvisosExpo().estadoDelPermiso()).rejects.toThrow('no disponible');
  });
});

describe('cancelar', () => {
  test('cancelarTodos cancela todos los avisos pendientes', async () => {
    await new ProgramadorDeAvisosExpo().cancelarTodos();

    expect(mocks.cancelarTodas).toHaveBeenCalledTimes(1);
  });

  test('cancelar quita solo el aviso con ese identificador', async () => {
    await new ProgramadorDeAvisosExpo().cancelar('recordatorio-2027-01-05');

    expect(mocks.cancelarUna).toHaveBeenCalledTimes(1);
    expect(mocks.cancelarUna).toHaveBeenCalledWith('recordatorio-2027-01-05');
    expect(mocks.cancelarTodas).not.toHaveBeenCalled();
  });
});

describe('programar en iOS', () => {
  test('programa con identificador, título, texto y fecha exacta local', async () => {
    await new ProgramadorDeAvisosExpo().programar(AVISO);

    expect(mocks.programar).toHaveBeenCalledTimes(1);
    const peticion = mocks.programar.mock.calls[0][0];
    expect(peticion.identifier).toBe('recordatorio-2027-01-05');
    expect(peticion.content).toEqual({
      title: 'Candil',
      body: 'Después de preparar el café, abre Candil',
    });
    expect(peticion.trigger.type).toBe('date');
    expect(peticion.trigger.date.getTime()).toBe(new Date(2027, 0, 5, 6, 50, 0).getTime());
  });

  test('no crea canal ni lo pone en el disparador (no existen en iOS)', async () => {
    await new ProgramadorDeAvisosExpo().programar(AVISO);

    expect(Platform.OS).toBe('ios');
    expect(mocks.crearCanal).not.toHaveBeenCalled();
    expect(mocks.programar.mock.calls[0][0].trigger).not.toHaveProperty('channelId');
  });

  test('el aviso de reactivación mantiene su identificador y su texto', async () => {
    await new ProgramadorDeAvisosExpo().programar({
      id: 'reactivacion-2027-02-04',
      fecha: '2027-02-04',
      hora: '06:50',
      titulo: 'Candil',
      texto: 'Aquí sigues tú. Abre Candil cuando quieras: tu progreso te espera.',
      tipo: 'reactivacion',
    });

    const peticion = mocks.programar.mock.calls[0][0];
    expect(peticion.identifier).toBe('reactivacion-2027-02-04');
    expect(peticion.content.body).toBe(
      'Aquí sigues tú. Abre Candil cuando quieras: tu progreso te espera.',
    );
  });

  test('propaga el error del sistema (el dominio lo captura)', async () => {
    mocks.programar.mockRejectedValue(new Error('el sistema no pudo programar'));

    await expect(new ProgramadorDeAvisosExpo().programar(AVISO)).rejects.toThrow(
      'el sistema no pudo programar',
    );
  });
});

describe('programar en Android', () => {
  beforeEach(() => {
    jest.replaceProperty(Platform, 'OS', 'android');
  });

  test('programa en el canal de recordatorios', async () => {
    await new ProgramadorDeAvisosExpo().programar(AVISO);

    expect(mocks.programar.mock.calls[0][0].trigger.channelId).toBe(CANAL_RECORDATORIOS);
  });

  test('se asegura de que el canal exista antes del primer aviso', async () => {
    await new ProgramadorDeAvisosExpo().programar(AVISO);

    expect(mocks.crearCanal).toHaveBeenCalledWith(CANAL_RECORDATORIOS, {
      name: 'Recordatorios',
      importance: 5,
    });
    expect(mocks.crearCanal.mock.invocationCallOrder[0]).toBeLessThan(
      mocks.programar.mock.invocationCallOrder[0],
    );
  });

  test('crea el canal una sola vez aunque se programen muchos avisos', async () => {
    const programador = new ProgramadorDeAvisosExpo();

    await programador.programar(AVISO);
    await programador.programar({ ...AVISO, id: 'recordatorio-2027-01-06', fecha: '2027-01-06' });
    await programador.programar({ ...AVISO, id: 'recordatorio-2027-01-07', fecha: '2027-01-07' });

    expect(mocks.crearCanal).toHaveBeenCalledTimes(1);
    expect(mocks.programar).toHaveBeenCalledTimes(3);
  });

  test('si falla crear el canal, igual programa el aviso', async () => {
    mocks.crearCanal.mockRejectedValue(new Error('no se pudo crear el canal'));

    await new ProgramadorDeAvisosExpo().programar(AVISO);

    expect(mocks.programar).toHaveBeenCalledTimes(1);
  });
});

describe('con el dominio (sincronizarRecordatorios)', () => {
  const habito = {
    disciplina: 'Oración guiada' as const,
    ancla: 'Después de preparar el café',
    hora: '06:50',
    fechaOnboarding: '2027-01-04',
  };
  const entrada = { habito, dias: [], ahora: { fecha: '2027-01-05', hora: '06:00' } };

  test('con permiso cancela y programa los 31 avisos con sus identificadores', async () => {
    mocks.permisos.mockResolvedValue({ granted: true, status: 'granted', canAskAgain: true });

    const resultado = await sincronizarRecordatorios(entrada, {
      programador: new ProgramadorDeAvisosExpo(),
    });

    expect(resultado).toEqual({ ok: true, programados: 31, permiso: 'concedido' });
    expect(mocks.cancelarTodas).toHaveBeenCalledTimes(1);
    expect(mocks.programar).toHaveBeenCalledTimes(31);
    expect(mocks.cancelarTodas.mock.invocationCallOrder[0]).toBeLessThan(
      mocks.programar.mock.invocationCallOrder[0],
    );
    const ids = mocks.programar.mock.calls.map((c) => c[0].identifier);
    expect(ids[0]).toBe('recordatorio-2027-01-05');
    expect(ids[29]).toBe('recordatorio-2027-02-03');
    expect(ids[30]).toBe('reactivacion-2027-02-04');
  });

  test('con el permiso denegado no programa nada, pero cancela los pendientes', async () => {
    mocks.permisos.mockResolvedValue({ granted: false, status: 'denied', canAskAgain: false });

    const resultado = await sincronizarRecordatorios(entrada, {
      programador: new ProgramadorDeAvisosExpo(),
    });

    expect(resultado).toEqual({ ok: true, programados: 0, permiso: 'denegado' });
    expect(mocks.cancelarTodas).toHaveBeenCalledTimes(1);
    expect(mocks.programar).not.toHaveBeenCalled();
  });

  test('un fallo del sistema al programar devuelve ok: false sin lanzar', async () => {
    mocks.permisos.mockResolvedValue({ granted: true, status: 'granted', canAskAgain: true });
    mocks.programar.mockRejectedValue(new Error('el sistema no pudo programar'));

    expect(
      await sincronizarRecordatorios(entrada, { programador: new ProgramadorDeAvisosExpo() }),
    ).toEqual({ ok: false });
  });
});
