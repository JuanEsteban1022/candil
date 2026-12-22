// El contenedor del inicio sincroniza los recordatorios al cargar y al recuperar el foco, y
// muestra la tarjeta según el permiso (HU-004, R5, R8 a R11). Fuente: specs/HU-004/spec.md.

import { render, screen, userEvent, waitFor } from '@testing-library/react-native';

import type { Habito } from '../../dominio/configurar-habito';
import type { DiaCumplido, RepositorioDiasCumplidos } from '../../dominio/dias-cumplidos';
import type { EstadoDelPermiso } from '../../dominio/recordatorios';
import { ProgramadorEnMemoria } from '../../pruebas/programador-en-memoria';
import { ContenedorInicio } from './ContenedorInicio';

const HABITO: Habito = {
  disciplina: 'Oración guiada',
  ancla: 'Después de preparar el café',
  hora: '06:50',
  fechaOnboarding: '2027-01-04',
};

const TARJETA_OFERTA = '¿Quieres un recordatorio?';
const TARJETA_AJUSTES = 'Activa las notificaciones para recibir tu recordatorio';

function repositorioCon(fechas: string[]): RepositorioDiasCumplidos {
  const dias: DiaCumplido[] = fechas.map((fecha) => ({ fecha, nivel: '15 segundos' }));
  return {
    obtenerTodos: async () => dias,
    guardarSiNoExiste: async (dia) => ({ dia, creado: true, total: dias.length + 1 }),
    guardarEmocionSiNoHay: async () => null,
  };
}

function inicio(o: {
  programador: ProgramadorEnMemoria;
  repositorio?: RepositorioDiasCumplidos;
  hoy?: string;
  horaActual?: string;
  version?: number;
  solicitarPermiso?: () => Promise<boolean>;
  abrirAjustes?: () => void;
}) {
  return (
    <ContenedorInicio
      habito={HABITO}
      repositorioDias={o.repositorio ?? repositorioCon([])}
      hoy={() => o.hoy ?? '2027-01-05'}
      horaActual={() => o.horaActual ?? '06:00'}
      version={o.version ?? 0}
      alEmpezarSesion={jest.fn()}
      programador={o.programador}
      solicitarPermiso={o.solicitarPermiso ?? (async () => true)}
      abrirAjustes={o.abrirAjustes ?? jest.fn()}
    />
  );
}

describe('HU-004 · Recordatorios en el inicio', () => {
  const user = userEvent.setup();

  test('Escenario: con permiso se programan los avisos de los próximos 30 días y no hay tarjeta', async () => {
    const programador = new ProgramadorEnMemoria('concedido');
    await render(inicio({ programador }));

    await waitFor(() => expect(programador.pendientes.size).toBe(31));
    expect(programador.pendientes.has('recordatorio-2027-01-05')).toBe(true);
    expect(programador.pendientes.has('recordatorio-2027-02-03')).toBe(true);
    expect(programador.pendientes.has('reactivacion-2027-02-04')).toBe(true);
    expect(screen.queryByText(TARJETA_OFERTA)).toBeNull();
    expect(screen.queryByText(TARJETA_AJUSTES)).toBeNull();
  });

  test('Escenario: quien eligió "Ahora no" ve la oferta con su hora y no se programa nada', async () => {
    const programador = new ProgramadorEnMemoria('sin-preguntar');
    await render(inicio({ programador }));

    expect(await screen.findByText(TARJETA_OFERTA)).toBeTruthy();
    expect(screen.getByText('Te avisaremos a las 06:50, sin insistir.')).toBeTruthy();
    expect(screen.getByText('Hacer mi sesión de hoy')).toBeTruthy();
    expect(programador.pendientes.size).toBe(0);
  });

  test('Escenario: "Activar recordatorio" pide el permiso y, si se concede, programa y quita la tarjeta', async () => {
    const programador = new ProgramadorEnMemoria('sin-preguntar');
    const solicitarPermiso = jest.fn(async () => {
      programador.permiso = 'concedido'; // la persona lo concede en el aviso del sistema
      return true;
    });
    await render(inicio({ programador, solicitarPermiso }));

    await user.press(await screen.findByText('Activar recordatorio'));

    expect(solicitarPermiso).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(programador.pendientes.size).toBe(31));
    await waitFor(() => expect(screen.queryByText(TARJETA_OFERTA)).toBeNull());
  });

  test('R10: si rechaza el permiso, pasa al estado de ajustes y no se programa nada', async () => {
    const programador = new ProgramadorEnMemoria('sin-preguntar');
    const solicitarPermiso = jest.fn(async () => {
      programador.permiso = 'denegado';
      return false;
    });
    await render(inicio({ programador, solicitarPermiso }));

    await user.press(await screen.findByText('Activar recordatorio'));

    expect(await screen.findByText(TARJETA_AJUSTES)).toBeTruthy();
    expect(screen.queryByText(TARJETA_OFERTA)).toBeNull();
    expect(programador.pendientes.size).toBe(0);
  });

  test('Escenario: con el permiso denegado muestra el aviso de ajustes y no programa nada', async () => {
    const programador = new ProgramadorEnMemoria('denegado');
    const abrirAjustes = jest.fn();
    await render(inicio({ programador, abrirAjustes }));

    expect(await screen.findByText(TARJETA_AJUSTES)).toBeTruthy();
    expect(programador.pendientes.size).toBe(0);

    await user.press(screen.getByText('Abrir ajustes'));
    expect(abrirAjustes).toHaveBeenCalledTimes(1);
  });

  test('Escenario: al conceder el permiso desde los ajustes se programan los avisos al volver', async () => {
    const programador = new ProgramadorEnMemoria('denegado');
    const repositorio = repositorioCon([]);
    const { rerender } = await render(inicio({ programador, repositorio }));
    expect(await screen.findByText(TARJETA_AJUSTES)).toBeTruthy();

    programador.permiso = 'concedido'; // la persona lo activó en los ajustes del teléfono
    await rerender(inicio({ programador, repositorio, version: 1 }));

    await waitFor(() => expect(screen.queryByText(TARJETA_AJUSTES)).toBeNull());
    await waitFor(() => expect(programador.pendientes.size).toBe(31));
  });

  test('Escenario: no hay aviso de un día ya cumplido', async () => {
    const programador = new ProgramadorEnMemoria('concedido');
    await render(inicio({ programador, repositorio: repositorioCon(['2027-01-05']) }));

    await waitFor(() => expect(programador.pendientes.size).toBeGreaterThan(0));
    expect(programador.pendientes.has('recordatorio-2027-01-05')).toBe(false);
    expect(programador.pendientes.has('recordatorio-2027-01-06')).toBe(true);
  });

  test('R3: si la hora del ancla de hoy ya pasó, no se programa el aviso de hoy', async () => {
    const programador = new ProgramadorEnMemoria('concedido');
    await render(inicio({ programador, horaActual: '07:30' }));

    await waitFor(() => expect(programador.pendientes.size).toBeGreaterThan(0));
    expect(programador.pendientes.has('recordatorio-2027-01-05')).toBe(false);
  });

  test('Escenario: la ventana se renueva al volver al inicio pasados varios días', async () => {
    const programador = new ProgramadorEnMemoria('concedido');
    const repositorio = repositorioCon(['2027-01-05']);
    const { rerender } = await render(inicio({ programador, repositorio, hoy: '2027-01-05' }));
    await waitFor(() => expect(programador.pendientes.size).toBeGreaterThan(0));

    await rerender(inicio({ programador, repositorio, hoy: '2027-01-15', version: 1 }));

    await waitFor(() => expect(programador.pendientes.has('recordatorio-2027-01-15')).toBe(true));
    expect(programador.pendientes.has('recordatorio-2027-01-06')).toBe(false);
    expect(programador.pendientes.has('reactivacion-2027-02-14')).toBe(true);
    expect(programador.pendientes.size).toBe(31);
  });

  test('Escenario: un fallo al programar no bloquea el inicio ni muestra errores, y se reintenta al volver', async () => {
    const programador = new ProgramadorEnMemoria('concedido');
    const programar = programador.programar.bind(programador);
    programador.programar = async () => {
      throw new Error('el sistema no pudo programar');
    };
    const repositorio = repositorioCon([]);
    const { rerender } = await render(inicio({ programador, repositorio }));

    expect(await screen.findByText('Hacer mi sesión de hoy')).toBeTruthy();
    expect(screen.queryByText(/error|no pudimos|falló/i)).toBeNull();
    expect(screen.queryByText(TARJETA_OFERTA)).toBeNull();
    expect(screen.queryByText(TARJETA_AJUSTES)).toBeNull();

    programador.programar = programar; // la próxima vez funciona
    await rerender(inicio({ programador, repositorio, version: 1 }));

    await waitFor(() => expect(programador.pendientes.size).toBe(31));
  });

  test('si no se pueden leer los días no se programa nada (podría avisar de un día ya cumplido)', async () => {
    const programador = new ProgramadorEnMemoria('concedido');
    const repositorio: RepositorioDiasCumplidos = {
      obtenerTodos: async () => {
        throw new Error('almacenamiento no disponible');
      },
      guardarSiNoExiste: async (dia) => ({ dia, creado: true, total: 1 }),
      guardarEmocionSiNoHay: async () => null,
    };
    await render(inicio({ programador, repositorio }));

    expect(await screen.findByText('Hacer mi sesión de hoy')).toBeTruthy();
    expect(programador.llamadas).toEqual([]);
  });

  test.each<[EstadoDelPermiso, boolean]>([
    ['concedido', false],
    ['sin-preguntar', true],
    ['denegado', true],
  ])('con el permiso %s la tarjeta %s se muestra', async (permiso, hayTarjeta) => {
    const programador = new ProgramadorEnMemoria(permiso);
    await render(inicio({ programador }));

    await screen.findByText('Hacer mi sesión de hoy');
    await waitFor(() => expect(programador.llamadas.length).toBeGreaterThan(0));
    const hay =
      screen.queryByText(TARJETA_OFERTA) !== null || screen.queryByText(TARJETA_AJUSTES) !== null;
    expect(hay).toBe(hayTarjeta);
  });
});
