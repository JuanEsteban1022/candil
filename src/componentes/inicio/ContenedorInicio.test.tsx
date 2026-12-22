// Contenedor del inicio (HU-005 R3 a R5 y R10): carga los días cumplidos y calcula el resumen
// con la fecha de hoy cada vez que el inicio recupera el foco. Fuente: specs/HU-005/spec.md.

import { render, screen, userEvent } from '@testing-library/react-native';

import type { Habito } from '../../dominio/configurar-habito';
import type { DiaCumplido, RepositorioDiasCumplidos } from '../../dominio/dias-cumplidos';
import { ProgramadorEnMemoria } from '../../pruebas/programador-en-memoria';
import { ContenedorInicio } from './ContenedorInicio';

const GRACIA = 'Cada día cuenta. Empieza hoy con 15 segundos.';

const HABITO: Habito = {
  disciplina: 'Oración guiada',
  ancla: 'Después de preparar el café',
  hora: '06:50',
  fechaOnboarding: '2027-01-04',
};

function repositorioCon(fechas: string[]): RepositorioDiasCumplidos {
  const dias: DiaCumplido[] = fechas.map((fecha) => ({ fecha, nivel: '15 segundos' }));
  return {
    obtenerTodos: async () => dias,
    guardarSiNoExiste: async (dia) => ({ dia, creado: true, total: dias.length + 1 }),
    guardarEmocionSiNoHay: async () => null,
  };
}

function inicio(opciones: {
  repositorio: RepositorioDiasCumplidos;
  hoy: string;
  version?: number;
  alEmpezarSesion?: () => void;
}) {
  return (
    <ContenedorInicio
      habito={HABITO}
      repositorioDias={opciones.repositorio}
      hoy={() => opciones.hoy}
      version={opciones.version ?? 0}
      alEmpezarSesion={opciones.alEmpezarSesion ?? jest.fn()}
      programador={new ProgramadorEnMemoria('concedido')}
      solicitarPermiso={async () => true}
      abrirAjustes={jest.fn()}
    />
  );
}

describe('HU-005 · Inicio con los días reales', () => {
  const user = userEvent.setup();

  test('Escenario: tras fallar tres días, el mensaje es de gracia y el anillo muestra lo cumplido', async () => {
    await render(
      inicio({
        repositorio: repositorioCon(['2027-01-04', '2027-01-05']),
        hoy: '2027-01-09',
      }),
    );

    expect(await screen.findByText(GRACIA)).toBeTruthy();
    expect(screen.getByText('2 de 66 días cumplidos')).toBeTruthy();
    expect(screen.getByText('3 %')).toBeTruthy();
    expect(screen.queryByText(/atrasad|racha|perdiste|fallaste/i)).toBeNull();
  });

  test('Escenario: cumplió ayer y hoy aún no, no hay mensaje de gracia', async () => {
    await render(
      inicio({ repositorio: repositorioCon(['2027-01-08']), hoy: '2027-01-09' }),
    );

    expect(await screen.findByText('Hacer mi sesión de hoy')).toBeTruthy();
    expect(screen.queryByText(GRACIA)).toBeNull();
  });

  test('Escenario: si ya cumplió hoy no hay mensaje, aunque antes faltaran días', async () => {
    await render(
      inicio({
        repositorio: repositorioCon(['2027-01-04', '2027-01-08']),
        hoy: '2027-01-08',
      }),
    );

    expect(await screen.findByText('2 de 66 días cumplidos')).toBeTruthy();
    expect(screen.queryByText(GRACIA)).toBeNull();
  });

  test('Escenario: quien nunca hizo una sesión recibe el mensaje de gracia', async () => {
    await render(inicio({ repositorio: repositorioCon([]), hoy: '2027-01-09' }));

    expect(await screen.findByText(GRACIA)).toBeTruthy();
    expect(screen.getByText('Día 1 de 66')).toBeTruthy();
    expect(screen.getByText('0 %')).toBeTruthy();
  });

  test('Escenario: el mismo día del onboarding no hay mensaje', async () => {
    await render(inicio({ repositorio: repositorioCon([]), hoy: '2027-01-04' }));

    expect(await screen.findByText('Día 1 de 66')).toBeTruthy();
    expect(screen.queryByText(GRACIA)).toBeNull();
  });

  test('Escenario: el anillo no se cierra incompleto a los 67 días calendario', async () => {
    const cumplidos = Array.from({ length: 49 }, (_, i) => {
      const f = new Date(Date.UTC(2027, 0, 4 + i));
      return f.toISOString().slice(0, 10);
    });
    await render(
      inicio({
        repositorio: repositorioCon([...cumplidos, '2027-03-10']),
        hoy: '2027-03-11',
      }),
    );

    expect(await screen.findByText('50 de 66 días cumplidos')).toBeTruthy();
    expect(screen.getByText('76 %')).toBeTruthy();
    expect(screen.queryByText(/vencid|fracaso/i)).toBeNull();
  });

  test('Escenario: un día sin cumplir no reduce el progreso', async () => {
    const repositorio = repositorioCon(['2027-01-11', '2027-01-12', '2027-01-13']);
    const { rerender } = await render(inicio({ repositorio, hoy: '2027-01-14' }));
    expect(await screen.findByText('3 de 66 días cumplidos')).toBeTruthy();

    await rerender(inicio({ repositorio, hoy: '2027-01-20', version: 1 }));

    expect(await screen.findByText('3 de 66 días cumplidos')).toBeTruthy();
    expect(screen.getByText('5 %')).toBeTruthy();
  });

  test('R10: al recuperar el foco se vuelve a calcular con la fecha de hoy', async () => {
    const repositorio = repositorioCon(['2027-01-08']);
    const { rerender } = await render(inicio({ repositorio, hoy: '2027-01-09' }));
    expect(await screen.findByText('Hacer mi sesión de hoy')).toBeTruthy();
    expect(screen.queryByText(GRACIA)).toBeNull();

    // La app sigue abierta; pasan los días y el inicio recupera el foco (nueva versión).
    await rerender(inicio({ repositorio, hoy: '2027-01-12', version: 1 }));

    expect(await screen.findByText(GRACIA)).toBeTruthy();
  });

  test('si no se pueden leer los días, no se inventa un mensaje de gracia', async () => {
    const repositorio: RepositorioDiasCumplidos = {
      obtenerTodos: async () => {
        throw new Error('almacenamiento no disponible');
      },
      guardarSiNoExiste: async (dia) => ({ dia, creado: true, total: 1 }),
      guardarEmocionSiNoHay: async () => null,
    };
    await render(inicio({ repositorio, hoy: '2027-01-09' }));

    expect(await screen.findByText('Hacer mi sesión de hoy')).toBeTruthy();
    expect(screen.queryByText(GRACIA)).toBeNull();
  });

  test('mientras carga no muestra el inicio con datos falsos', async () => {
    let resolver: (dias: DiaCumplido[]) => void = () => undefined;
    const repositorio: RepositorioDiasCumplidos = {
      obtenerTodos: () => new Promise((res) => (resolver = res)),
      guardarSiNoExiste: async (dia) => ({ dia, creado: true, total: 1 }),
      guardarEmocionSiNoHay: async () => null,
    };
    await render(inicio({ repositorio, hoy: '2027-01-09' }));

    expect(screen.queryByText('Día 1 de 66')).toBeNull();
    expect(screen.queryByText(GRACIA)).toBeNull();

    resolver([{ fecha: '2027-01-08', nivel: '15 segundos' }]);

    expect(await screen.findByText('1 de 66 días cumplidos')).toBeTruthy();
  });

  test('el botón "Hacer mi sesión de hoy" lleva a la sesión', async () => {
    const alEmpezarSesion = jest.fn();
    await render(
      inicio({ repositorio: repositorioCon([]), hoy: '2027-01-04', alEmpezarSesion }),
    );

    await user.press(await screen.findByText('Hacer mi sesión de hoy'));

    expect(alEmpezarSesion).toHaveBeenCalledTimes(1);
  });
});
