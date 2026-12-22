// Cambiar la hora del recordatorio (HU-006). Fuente: specs/HU-006/spec.md.
// Los tests salen de la spec: no se cambian para que pasen.

import { cambiarHoraDelRecordatorio } from './cambiar-hora';
import type { Habito, RepositorioHabito } from './configurar-habito';
import type { DiaCumplido } from './dias-cumplidos';
import { sincronizarRecordatorios } from './recordatorios';
import { ProgramadorEnMemoria } from '../pruebas/programador-en-memoria';

const HABITO: Habito = {
  disciplina: 'Oración guiada',
  ancla: 'Después de preparar el café',
  hora: '06:50',
  fechaOnboarding: '2027-01-04',
};

class RepositorioEnMemoria implements RepositorioHabito {
  guardado: Habito | null = HABITO;
  guardados = 0;
  falla = false;

  async guardar(habito: Habito) {
    if (this.falla) {
      throw new Error('almacenamiento lleno');
    }
    this.guardado = habito;
    this.guardados += 1;
  }
}

const SIN_DIAS: DiaCumplido[] = [];

// Deja programados los avisos del hábito a las 06:50 antes del cambio, como en la app real.
async function conAvisosA0650(programador: ProgramadorEnMemoria) {
  await sincronizarRecordatorios(
    {
      habito: HABITO,
      dias: SIN_DIAS,
      ahora: { fecha: '2027-01-05', hora: '06:00' },
    },
    { programador },
  );
  programador.llamadas.length = 0;
}

function cambiar(
  hora: string,
  o: {
    repositorio?: RepositorioEnMemoria;
    programador?: ProgramadorEnMemoria;
    dias?: DiaCumplido[] | null;
    ahora?: { fecha: string; hora: string };
  } = {},
) {
  return cambiarHoraDelRecordatorio(
    {
      habito: HABITO,
      hora,
      dias: o.dias === undefined ? SIN_DIAS : o.dias,
      ahora: o.ahora ?? { fecha: '2027-01-05', hora: '06:00' },
    },
    {
      repositorio: o.repositorio ?? new RepositorioEnMemoria(),
      programador: o.programador ?? new ProgramadorEnMemoria('concedido'),
    },
  );
}

const horasDe = (programador: ProgramadorEnMemoria) =>
  new Set([...programador.pendientes.values()].map((a) => a.hora));

describe('cambiarHoraDelRecordatorio', () => {
  test('Escenario: guarda la hora nueva y conserva todo lo demás (R1)', async () => {
    const repositorio = new RepositorioEnMemoria();

    const r = await cambiar('07:30', { repositorio });

    expect(r).toEqual({
      ok: true,
      cambio: true,
      habito: { ...HABITO, hora: '07:30' },
    });
    expect(repositorio.guardado).toEqual({ ...HABITO, hora: '07:30' });
  });

  test('Escenario: los avisos se reprograman con la hora nueva (R5)', async () => {
    const programador = new ProgramadorEnMemoria('concedido');
    await conAvisosA0650(programador);

    await cambiar('07:30', { programador });

    expect(programador.pendientes.size).toBe(31);
    expect(horasDe(programador)).toEqual(new Set(['07:30']));
    expect(programador.pendientes.has('recordatorio-2027-01-05')).toBe(true);
    expect(programador.pendientes.has('recordatorio-2027-02-03')).toBe(true);
    expect(programador.pendientes.get('reactivacion-2027-02-04')?.hora).toBe('07:30');
  });

  test('Escenario: si la hora nueva de hoy aún no llegó, hoy se avisa a esa hora', async () => {
    const programador = new ProgramadorEnMemoria('concedido');
    await conAvisosA0650(programador);

    await cambiar('06:20', { programador });

    expect(programador.pendientes.get('recordatorio-2027-01-05')?.hora).toBe('06:20');
  });

  test('Escenario: si la hora nueva de hoy ya pasó, hoy no hay aviso y mañana sí', async () => {
    const programador = new ProgramadorEnMemoria('concedido');
    await conAvisosA0650(programador);

    await cambiar('07:30', {
      programador,
      ahora: { fecha: '2027-01-05', hora: '08:00' },
    });

    expect(programador.pendientes.has('recordatorio-2027-01-05')).toBe(false);
    expect(programador.pendientes.get('recordatorio-2027-01-06')?.hora).toBe('07:30');
  });

  test('Escenario: si ya cumplió hoy, el cambio solo afecta a los días siguientes', async () => {
    const programador = new ProgramadorEnMemoria('concedido');
    await conAvisosA0650(programador);

    await cambiar('07:30', {
      programador,
      dias: [{ fecha: '2027-01-05', nivel: '15 segundos' }],
    });

    expect(programador.pendientes.has('recordatorio-2027-01-05')).toBe(false);
    expect(programador.pendientes.get('recordatorio-2027-01-06')?.hora).toBe('07:30');
  });

  test('Escenario: sin permiso se guarda la hora y no se programa nada (R6)', async () => {
    const repositorio = new RepositorioEnMemoria();
    const programador = new ProgramadorEnMemoria('denegado');

    const r = await cambiar('07:30', { repositorio, programador });

    expect(r.ok).toBe(true);
    expect(repositorio.guardado?.hora).toBe('07:30');
    expect(programador.pendientes.size).toBe(0);
  });

  test('Escenario: elegir la misma hora no guarda ni toca los avisos (R3)', async () => {
    const repositorio = new RepositorioEnMemoria();
    const programador = new ProgramadorEnMemoria('concedido');
    await conAvisosA0650(programador);

    const r = await cambiar('06:50', { repositorio, programador });

    expect(r).toEqual({ ok: true, cambio: false, habito: HABITO });
    expect(repositorio.guardados).toBe(0);
    expect(programador.llamadas).toEqual([]);
    expect(horasDe(programador)).toEqual(new Set(['06:50']));
  });

  test('Escenario: si no se puede guardar, hay mensaje y la hora y los avisos siguen igual (R4)', async () => {
    const repositorio = new RepositorioEnMemoria();
    repositorio.falla = true;
    const programador = new ProgramadorEnMemoria('concedido');
    await conAvisosA0650(programador);

    const r = await cambiar('07:30', { repositorio, programador });

    expect(r).toEqual({
      ok: false,
      error: 'NO_SE_PUDO_GUARDAR',
      mensaje: 'No pudimos guardar tu configuración. Inténtalo de nuevo',
    });
    expect(repositorio.guardado).toEqual(HABITO);
    expect(programador.llamadas).toEqual([]);
    expect(horasDe(programador)).toEqual(new Set(['06:50']));
  });

  test.each(['', '7:30', '25:00', '07:60', 'abc'])(
    'R2: la hora inválida "%s" se rechaza y no se guarda nada',
    async (hora) => {
      const repositorio = new RepositorioEnMemoria();
      const programador = new ProgramadorEnMemoria('concedido');

      const r = await cambiar(hora, { repositorio, programador });

      expect(r).toEqual({
        ok: false,
        error: 'HORA_INVALIDA',
        mensaje: 'Elige una hora válida',
      });
      expect(repositorio.guardados).toBe(0);
      expect(programador.llamadas).toEqual([]);
    },
  );

  test('Escenario: si falla la reprogramación no hay error y la hora queda guardada (R7)', async () => {
    const repositorio = new RepositorioEnMemoria();
    const programador = new ProgramadorEnMemoria('concedido');
    programador.programar = async () => {
      throw new Error('el sistema no pudo programar');
    };

    const r = await cambiar('07:30', { repositorio, programador });

    expect(r).toEqual({
      ok: true,
      cambio: true,
      habito: { ...HABITO, hora: '07:30' },
    });
    expect(repositorio.guardado?.hora).toBe('07:30');
  });

  test('R7: si no se pudieron leer los días, se guarda y no se reprograma nada', async () => {
    const repositorio = new RepositorioEnMemoria();
    const programador = new ProgramadorEnMemoria('concedido');

    const r = await cambiar('07:30', { repositorio, programador, dias: null });

    expect(r.ok).toBe(true);
    expect(repositorio.guardado?.hora).toBe('07:30');
    expect(programador.llamadas).toEqual([]);
  });

  test('un fallo al leer el permiso tampoco rompe el cambio', async () => {
    const programador = new ProgramadorEnMemoria('concedido');
    programador.estadoDelPermiso = async () => {
      throw new Error('sin respuesta del sistema');
    };

    const r = await cambiar('07:30', { programador });

    expect(r.ok).toBe(true);
  });

  test('R10: ningún mensaje de error culpa ni habla de atrasos', async () => {
    const repositorio = new RepositorioEnMemoria();
    repositorio.falla = true;

    const guardar = await cambiar('07:30', { repositorio });
    const hora = await cambiar('xx');

    for (const r of [guardar, hora]) {
      expect(r.ok).toBe(false);
      if (!r.ok) {
        expect(r.mensaje).not.toMatch(/tard|atrasad|racha|perdiste|culpa/i);
      }
    }
  });
});
