// Tests de HU-004 · Recordatorios (dominio). Fuente: specs/HU-004/spec.md y ADR-0002.
// Los tests salen de la spec: no se cambian para que pasen.

import type { Habito } from './configurar-habito';
import type { DiaCumplido } from './dias-cumplidos';
import {
  DIAS_DE_VENTANA,
  TEXTO_DE_REACTIVACION,
  TITULO_DE_LOS_AVISOS,
  cancelarRecordatorioDelDia,
  planDeAvisos,
  sincronizarRecordatorios,
  textoDelRecordatorio,
} from './recordatorios';
import type { AvisoPlanificado, EstadoDelPermiso, ProgramadorDeAvisos } from './recordatorios';

const HABITO: Habito = {
  disciplina: 'Oración guiada',
  ancla: 'Después de preparar el café',
  hora: '06:50',
  fechaOnboarding: '2027-01-04',
};

const PALABRAS_DE_CULPA = /atrasad|racha|perdiste|fallaste|culpa|debes|tienes que/i;

const fechas = (plan: AvisoPlanificado[]) => plan.map((a) => a.fecha);

// Programador en memoria: guarda los avisos pendientes por identificador y registra las llamadas.
class ProgramadorEnMemoria implements ProgramadorDeAvisos {
  pendientes = new Map<string, AvisoPlanificado>();
  llamadas: string[] = [];

  constructor(public permiso: EstadoDelPermiso = 'concedido') {}

  async estadoDelPermiso() {
    return this.permiso;
  }
  async cancelarTodos() {
    this.llamadas.push('cancelarTodos');
    this.pendientes.clear();
  }
  async cancelar(id: string) {
    this.llamadas.push(`cancelar:${id}`);
    this.pendientes.delete(id);
  }
  async programar(aviso: AvisoPlanificado) {
    this.llamadas.push(`programar:${aviso.id}`);
    this.pendientes.set(aviso.id, aviso);
  }
}

const dia = (fecha: string): DiaCumplido => ({ fecha, nivel: '15 segundos' });

describe('constantes aprobadas', () => {
  test('título "Candil", ventana de 30 días y texto de reactivación sin culpa', () => {
    expect(TITULO_DE_LOS_AVISOS).toBe('Candil');
    expect(DIAS_DE_VENTANA).toBe(30);
    expect(TEXTO_DE_REACTIVACION).toBe(
      'Aquí sigues tú. Abre Candil cuando quieras: tu progreso te espera.',
    );
    expect(TEXTO_DE_REACTIVACION).not.toMatch(PALABRAS_DE_CULPA);
  });
});

describe('textoDelRecordatorio (R2)', () => {
  test('Escenario: la frase del ancla seguida de ", abre Candil"', () => {
    expect(textoDelRecordatorio('Después de preparar el café')).toBe(
      'Después de preparar el café, abre Candil',
    );
  });

  test('Escenario: el texto sigue la preposición del ancla elegida', () => {
    expect(textoDelRecordatorio('Antes de dormir')).toBe('Antes de dormir, abre Candil');
  });

  test('funciona con un ancla escrita por la persona', () => {
    expect(textoDelRecordatorio('Al llegar a la oficina')).toBe(
      'Al llegar a la oficina, abre Candil',
    );
  });

  test('Escenario: el recordatorio no culpa (R7)', () => {
    for (const ancla of [
      'Después de preparar el café',
      'Después de lavarme los dientes',
      'Antes de salir de casa',
      'Antes de dormir',
    ]) {
      expect(textoDelRecordatorio(ancla)).not.toMatch(PALABRAS_DE_CULPA);
    }
  });
});

describe('planDeAvisos (R1, R3 y R4)', () => {
  const base = {
    hoy: '2027-01-05',
    horaActual: '06:00',
    habito: HABITO,
    fechasCumplidas: [] as string[],
  };

  test('Escenario: se programan los avisos de los próximos 30 días y uno de reactivación', () => {
    const plan = planDeAvisos(base);

    const diarios = plan.filter((a) => a.tipo === 'diario');
    expect(diarios).toHaveLength(30);
    expect(fechas(diarios)[0]).toBe('2027-01-05');
    expect(fechas(diarios)[29]).toBe('2027-02-03');
    expect(diarios.every((a) => a.hora === '06:50')).toBe(true);

    const reactivacion = plan.filter((a) => a.tipo === 'reactivacion');
    expect(reactivacion).toEqual([
      {
        id: 'reactivacion-2027-02-04',
        fecha: '2027-02-04',
        hora: '06:50',
        titulo: 'Candil',
        texto: 'Aquí sigues tú. Abre Candil cuando quieras: tu progreso te espera.',
        tipo: 'reactivacion',
      },
    ]);
    expect(plan).toHaveLength(31);
  });

  test('cada aviso diario lleva su identificador, el título y el texto del ancla', () => {
    const [primero] = planDeAvisos(base);

    expect(primero).toEqual({
      id: 'recordatorio-2027-01-05',
      fecha: '2027-01-05',
      hora: '06:50',
      titulo: 'Candil',
      texto: 'Después de preparar el café, abre Candil',
      tipo: 'diario',
    });
  });

  test('R1: hay un solo aviso por día, sin segundo aviso', () => {
    const diarios = planDeAvisos(base).filter((a) => a.tipo === 'diario');

    expect(new Set(fechas(diarios)).size).toBe(diarios.length);
  });

  test('los avisos van ordenados por fecha y la reactivación al final', () => {
    const plan = planDeAvisos(base);

    expect(fechas(plan)).toEqual([...fechas(plan)].sort());
    expect(plan[plan.length - 1].tipo).toBe('reactivacion');
  });

  test('Escenario: no hay aviso de un día ya cumplido', () => {
    const plan = planDeAvisos({ ...base, fechasCumplidas: ['2027-01-05'] });

    expect(fechas(plan.filter((a) => a.tipo === 'diario'))[0]).toBe('2027-01-06');
    expect(plan.some((a) => a.id === 'recordatorio-2027-01-05')).toBe(false);
  });

  test('un día cumplido no alarga la ventana: la reactivación sigue en hoy + 30', () => {
    const plan = planDeAvisos({ ...base, fechasCumplidas: ['2027-01-06'] });

    expect(plan.filter((a) => a.tipo === 'diario')).toHaveLength(29);
    expect(fechas(plan.filter((a) => a.tipo === 'reactivacion'))).toEqual(['2027-02-04']);
  });

  test('R3: hoy solo se programa si la hora del ancla todavía no llegó', () => {
    const plan = planDeAvisos({ ...base, horaActual: '07:30' });

    expect(fechas(plan)[0]).toBe('2027-01-06');
  });

  test('Escenario: la ventana se renueva al abrir la app pasados varios días', () => {
    const plan = planDeAvisos({ ...base, hoy: '2027-01-15' });

    const diarios = plan.filter((a) => a.tipo === 'diario');
    expect(fechas(diarios)[0]).toBe('2027-01-15');
    expect(fechas(diarios)[29]).toBe('2027-02-13');
    expect(fechas(plan.filter((a) => a.tipo === 'reactivacion'))).toEqual(['2027-02-14']);
  });

  test('la hora de los avisos es la del ancla configurada', () => {
    const plan = planDeAvisos({ ...base, habito: { ...HABITO, hora: '22:30', ancla: 'Antes de dormir' } });

    expect(plan.every((a) => a.hora === '22:30')).toBe(true);
    expect(plan[0].texto).toBe('Antes de dormir, abre Candil');
  });

  test('el tamaño de la ventana se puede cambiar', () => {
    const plan = planDeAvisos({ ...base, dias: 5 });

    expect(plan.filter((a) => a.tipo === 'diario')).toHaveLength(5);
    expect(fechas(plan.filter((a) => a.tipo === 'reactivacion'))).toEqual(['2027-01-10']);
  });

  test('R7: ningún texto del plan menciona atrasos, rachas ni pérdidas', () => {
    const plan = planDeAvisos({ ...base, fechasCumplidas: ['2027-01-05'] });

    for (const aviso of plan) {
      expect(aviso.texto).not.toMatch(PALABRAS_DE_CULPA);
      expect(aviso.titulo).not.toMatch(PALABRAS_DE_CULPA);
    }
  });

  test('con una ventana completa nunca se acerca al límite de 64 de iOS', () => {
    expect(planDeAvisos(base).length).toBeLessThanOrEqual(64);
  });
});

describe('sincronizarRecordatorios (R5, R8 y R11)', () => {
  const ahora = { fecha: '2027-01-05', hora: '06:00' };
  const entrada = { habito: HABITO, dias: [] as DiaCumplido[], ahora };

  test('R5: con permiso cancela los pendientes y programa los 31 avisos, en ese orden', async () => {
    const programador = new ProgramadorEnMemoria('concedido');

    const resultado = await sincronizarRecordatorios(entrada, { programador });

    expect(resultado).toEqual({ ok: true, programados: 31, permiso: 'concedido' });
    expect(programador.llamadas[0]).toBe('cancelarTodos');
    expect(programador.llamadas.filter((l) => l.startsWith('programar:'))).toHaveLength(31);
    expect(programador.pendientes.size).toBe(31);
  });

  test('R5: es idempotente: sincronizar dos veces deja los mismos avisos', async () => {
    const programador = new ProgramadorEnMemoria('concedido');

    await sincronizarRecordatorios(entrada, { programador });
    const primera = [...programador.pendientes.keys()].sort();
    await sincronizarRecordatorios(entrada, { programador });

    expect([...programador.pendientes.keys()].sort()).toEqual(primera);
    expect(programador.pendientes.size).toBe(31);
  });

  test('Escenario: no programa el aviso de un día ya cumplido', async () => {
    const programador = new ProgramadorEnMemoria('concedido');

    await sincronizarRecordatorios(
      { ...entrada, dias: [dia('2027-01-05')] },
      { programador },
    );

    expect(programador.pendientes.has('recordatorio-2027-01-05')).toBe(false);
    expect(programador.pendientes.has('recordatorio-2027-01-06')).toBe(true);
  });

  test('Escenario: sin haber preguntado, no se programa nada', async () => {
    const programador = new ProgramadorEnMemoria('sin-preguntar');

    const resultado = await sincronizarRecordatorios(entrada, { programador });

    expect(resultado).toEqual({ ok: true, programados: 0, permiso: 'sin-preguntar' });
    expect(programador.pendientes.size).toBe(0);
  });

  test('Escenario: Daniela rechazó el permiso: no se envía ninguna notificación', async () => {
    const programador = new ProgramadorEnMemoria('denegado');
    // Había avisos de antes de revocar el permiso: se cancelan.
    await programador.programar({
      id: 'recordatorio-2027-01-05',
      fecha: '2027-01-05',
      hora: '06:50',
      titulo: 'Candil',
      texto: 'x',
      tipo: 'diario',
    });

    const resultado = await sincronizarRecordatorios(entrada, { programador });

    expect(resultado).toEqual({ ok: true, programados: 0, permiso: 'denegado' });
    expect(programador.pendientes.size).toBe(0);
  });

  test('Escenario: al conceder el permiso desde los ajustes se programan los avisos', async () => {
    const programador = new ProgramadorEnMemoria('denegado');
    await sincronizarRecordatorios(entrada, { programador });
    expect(programador.pendientes.size).toBe(0);

    programador.permiso = 'concedido'; // la persona lo activó en los ajustes del teléfono
    const resultado = await sincronizarRecordatorios(entrada, { programador });

    expect(resultado).toMatchObject({ ok: true, programados: 31, permiso: 'concedido' });
    expect(programador.pendientes.size).toBe(31);
  });

  test('Escenario: un fallo al programar no lanza y se reintenta la próxima vez', async () => {
    const programador = new ProgramadorEnMemoria('concedido');
    const original = programador.programar.bind(programador);
    programador.programar = async () => {
      throw new Error('el sistema no pudo programar');
    };

    const fallida = await sincronizarRecordatorios(entrada, { programador });
    expect(fallida).toEqual({ ok: false });

    programador.programar = original; // la próxima vez que se abre la app, funciona
    const reintento = await sincronizarRecordatorios(entrada, { programador });
    expect(reintento).toMatchObject({ ok: true, programados: 31 });
    expect(programador.pendientes.size).toBe(31);
  });

  test('R11: si falla consultar el permiso o cancelar, no lanza', async () => {
    const sinPermiso = new ProgramadorEnMemoria('concedido');
    sinPermiso.estadoDelPermiso = async () => {
      throw new Error('no disponible');
    };
    expect(await sincronizarRecordatorios(entrada, { programador: sinPermiso })).toEqual({
      ok: false,
    });

    const sinCancelar = new ProgramadorEnMemoria('concedido');
    sinCancelar.cancelarTodos = async () => {
      throw new Error('no se pudo cancelar');
    };
    expect(await sincronizarRecordatorios(entrada, { programador: sinCancelar })).toEqual({
      ok: false,
    });
  });
});

describe('cancelarRecordatorioDelDia (R6)', () => {
  test('Escenario: al terminar la sesión se cancela solo el aviso de ese día', async () => {
    const programador = new ProgramadorEnMemoria('concedido');
    await sincronizarRecordatorios(
      { habito: HABITO, dias: [], ahora: { fecha: '2027-01-05', hora: '06:00' } },
      { programador },
    );

    const resultado = await cancelarRecordatorioDelDia('2027-01-05', { programador });

    expect(resultado).toEqual({ ok: true });
    expect(programador.llamadas[programador.llamadas.length - 1]).toBe(
      'cancelar:recordatorio-2027-01-05',
    );
    expect(programador.pendientes.has('recordatorio-2027-01-05')).toBe(false);
    // Los avisos de los días siguientes y la reactivación siguen programados.
    expect(programador.pendientes.has('recordatorio-2027-01-06')).toBe(true);
    expect(programador.pendientes.has('reactivacion-2027-02-04')).toBe(true);
    expect(programador.pendientes.size).toBe(30);
  });

  test('un fallo al cancelar no lanza', async () => {
    const programador = new ProgramadorEnMemoria('concedido');
    programador.cancelar = async () => {
      throw new Error('no se pudo cancelar');
    };

    expect(await cancelarRecordatorioDelDia('2027-01-05', { programador })).toEqual({
      ok: false,
    });
  });
});
