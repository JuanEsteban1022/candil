// Pruebas de pantalla de HU-002 (b) · Sesión diaria.
// Fuente: specs/HU-002/spec.md (escenarios 1, 2, 4 a 10 y reglas R10 a R15).
// Los tests salen de la spec: no se cambian para que pasen.
// El contenido es un doble que devuelve el día recibido: así se comprueba qué día del ciclo se pide.

import { render, screen, userEvent } from '@testing-library/react-native';

import type { Habito } from '../../dominio/configurar-habito';
import type { ContenidoDelDia } from '../../dominio/contenido';
import type {
  DiaCumplido,
  Emocion,
  RepositorioDiasCumplidos,
} from '../../dominio/dias-cumplidos';
import { Sesion } from './Sesion';

class RepositorioEnMemoria implements RepositorioDiasCumplidos {
  private dias = new Map<string, DiaCumplido>();

  constructor(iniciales: DiaCumplido[] = []) {
    iniciales.forEach((d) => this.dias.set(d.fecha, d));
  }

  async obtenerTodos() {
    return [...this.dias.values()];
  }

  async guardarSiNoExiste(dia: DiaCumplido) {
    const existente = this.dias.get(dia.fecha);
    if (existente) {
      return { dia: existente, creado: false, total: this.dias.size };
    }
    this.dias.set(dia.fecha, dia);
    return { dia, creado: true, total: this.dias.size };
  }

  async guardarEmocionSiNoHay(fecha: string, emocion: Emocion) {
    const existente = this.dias.get(fecha);
    if (!existente) {
      return null;
    }
    if (existente.emocion) {
      return { dia: existente, aplicada: false };
    }
    const dia = { ...existente, emocion };
    this.dias.set(fecha, dia);
    return { dia, aplicada: true };
  }
}

const contenido: ContenidoDelDia = (disciplina, nivel, dia) => ({
  texto: `${disciplina} · ${nivel} · día ${dia}`,
});

const ORACION: Habito = {
  disciplina: 'Oración guiada',
  ancla: 'Después de preparar el café',
  hora: '06:50',
  fechaOnboarding: '2027-01-04',
};
const SALMO: Habito = { ...ORACION, disciplina: 'Lectura de un Salmo' };

const dias = (fechas: string[]): DiaCumplido[] =>
  fechas.map((fecha) => ({ fecha, nivel: '15 segundos' }));

function preparar(opciones: {
  habito?: Habito;
  repositorio?: RepositorioDiasCumplidos;
  hoy?: () => string;
}) {
  const repositorio = opciones.repositorio ?? new RepositorioEnMemoria();
  const alVolver = jest.fn();
  const elemento = (
    <Sesion
      habito={opciones.habito ?? ORACION}
      repositorio={repositorio}
      contenido={contenido}
      hoy={opciones.hoy ?? (() => '2027-01-06')}
      alVolver={alVolver}
    />
  );
  return { elemento, repositorio, alVolver };
}

describe('HU-002 (b) · Sesión diaria', () => {
  const user = userEvent.setup();

  test('Regla R10: al abrir ofrece los 3 niveles y todavía no hay "Terminé"', async () => {
    await render(preparar({}).elemento);

    expect(await screen.findByText('¿Cómo está tu día?')).toBeTruthy();
    expect(screen.getByText('15 segundos')).toBeTruthy();
    expect(screen.getByText('1 minuto')).toBeTruthy();
    expect(screen.getByText('5 minutos')).toBeTruthy();
    expect(screen.queryByText('Terminé')).toBeNull();
  });

  test('Escenario: Daniela hace la sesión corta en un día pesado', async () => {
    const { elemento, repositorio } = preparar({
      repositorio: new RepositorioEnMemoria(dias(['2027-01-04', '2027-01-05'])),
      hoy: () => '2027-01-06',
    });
    await render(elemento);

    await user.press(await screen.findByText('15 segundos'));
    expect(screen.getByText('Oración guiada · 15 segundos · día 3')).toBeTruthy();
    await user.press(screen.getByText('Terminé'));

    expect(await screen.findByText('Día cumplido')).toBeTruthy();
    expect(screen.getByText('Llevas 3 de 66 días')).toBeTruthy();
    expect((await repositorio.obtenerTodos()).pop()).toEqual({
      fecha: '2027-01-06',
      nivel: '15 segundos',
      disciplina: 'Oración guiada',
    });
  });

  test('Escenario: Daniela hace la sesión larga un día tranquilo', async () => {
    const { elemento, repositorio } = preparar({
      habito: SALMO,
      repositorio: new RepositorioEnMemoria(
        dias(['2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07', '2027-01-08']),
      ),
      hoy: () => '2027-01-09',
    });
    await render(elemento);

    await user.press(await screen.findByText('5 minutos'));
    expect(screen.getByText('Lectura de un Salmo · 5 minutos · día 6')).toBeTruthy();
    await user.press(screen.getByText('Terminé'));

    expect(await screen.findByText('Día cumplido')).toBeTruthy();
    expect((await repositorio.obtenerTodos()).pop()).toEqual({
      fecha: '2027-01-09',
      nivel: '5 minutos',
      disciplina: 'Lectura de un Salmo',
    });
  });

  test('Escenario: Salir antes de terminar no cuenta el día', async () => {
    const { elemento, repositorio } = preparar({ hoy: () => '2027-01-07' });
    const { unmount } = await render(elemento);

    await user.press(await screen.findByText('1 minuto'));
    await unmount();

    expect(await repositorio.obtenerTodos()).toEqual([]);
  });

  test('Escenario: Salir antes de terminar no muestra mensajes de culpa ni de fallo', async () => {
    await render(preparar({ hoy: () => '2027-01-07' }).elemento);

    await user.press(await screen.findByText('1 minuto'));

    expect(screen.queryByText(/fallo|perdiste|atrasad|racha|culpa/i)).toBeNull();
    expect(screen.queryByText(/No pudimos/)).toBeNull();
  });

  test('Escenario: La sesión que cruza la medianoche cuenta en la fecha de "Terminé"', async () => {
    let fecha = '2027-01-10'; // 23:58, cuando se abre la sesión
    const { elemento, repositorio } = preparar({ hoy: () => fecha });
    await render(elemento);

    await user.press(await screen.findByText('5 minutos'));
    fecha = '2027-01-11'; // 00:03, cuando se toca "Terminé"
    await user.press(screen.getByText('Terminé'));

    expect(await screen.findByText('Día cumplido')).toBeTruthy();
    expect(await repositorio.obtenerTodos()).toEqual([
      { fecha: '2027-01-11', nivel: '5 minutos', disciplina: 'Oración guiada' },
    ]);
  });

  test('Escenario: Tocar "Terminé" dos veces seguidas no duplica el día', async () => {
    const { elemento, repositorio } = preparar({ hoy: () => '2027-01-08' });
    await render(elemento);
    await user.press(await screen.findByText('1 minuto'));
    const boton = screen.getByText('Terminé');

    await Promise.all([user.press(boton), user.press(boton)]);

    expect(await screen.findByText('Llevas 1 de 66 días')).toBeTruthy();
    expect(await repositorio.obtenerTodos()).toEqual([
      { fecha: '2027-01-08', nivel: '1 minuto', disciplina: 'Oración guiada' },
    ]);
  });

  test('Escenario: El dispositivo no puede guardar el día', async () => {
    const repositorio: RepositorioDiasCumplidos = {
      obtenerTodos: async () => [],
      guardarSiNoExiste: async () => {
        throw new Error('almacenamiento lleno');
      },
      guardarEmocionSiNoHay: async () => null,
    };
    await render(preparar({ repositorio, hoy: () => '2027-01-08' }).elemento);

    await user.press(await screen.findByText('15 segundos'));
    await user.press(screen.getByText('Terminé'));

    expect(
      await screen.findByText('No pudimos guardar tu día. Inténtalo de nuevo'),
    ).toBeTruthy();
    expect(screen.queryByText('Día cumplido')).toBeNull();
    expect(screen.getByText('Terminé')).toBeTruthy(); // puede reintentar
  });

  test('Escenario: Volver a la sesión cuando el día ya está cumplido', async () => {
    const { elemento, alVolver } = preparar({
      repositorio: new RepositorioEnMemoria([
        { fecha: '2027-01-06', nivel: '1 minuto' },
      ]),
      hoy: () => '2027-01-06',
    });
    await render(elemento);

    expect(await screen.findByText('Ya cumpliste hoy')).toBeTruthy();
    expect(screen.getByText('Llevas 1 de 66 días')).toBeTruthy();
    expect(screen.getByText('Oración guiada · 1 minuto · día 1')).toBeTruthy();
    expect(screen.queryByText('Terminé')).toBeNull();
    expect(screen.queryByText('¿Cómo está tu día?')).toBeNull();

    await user.press(screen.getByText('Volver al inicio'));
    expect(alVolver).toHaveBeenCalledTimes(1);
  });

  test('Escenario: El contenido sigue los días cumplidos, no el calendario', async () => {
    const { elemento } = preparar({
      repositorio: new RepositorioEnMemoria(dias(['2027-01-04', '2027-01-05'])),
      hoy: () => '2027-01-12',
    });
    await render(elemento);

    await user.press(await screen.findByText('1 minuto'));

    expect(screen.getByText('Oración guiada · 1 minuto · día 3')).toBeTruthy();
    expect(screen.queryByText('Oración guiada · 1 minuto · día 9')).toBeNull();
  });

  test('Escenario: Cambiar de nivel antes de terminar', async () => {
    const { elemento, repositorio } = preparar({ hoy: () => '2027-01-06' });
    await render(elemento);

    await user.press(await screen.findByText('5 minutos'));
    expect(screen.getByText('Oración guiada · 5 minutos · día 1')).toBeTruthy();
    await user.press(screen.getByText('Cambiar nivel'));
    await user.press(screen.getByText('15 segundos'));

    expect(screen.getByText('Oración guiada · 15 segundos · día 1')).toBeTruthy();
    expect(await repositorio.obtenerTodos()).toEqual([]);
  });

  test('Regla R12: si otro registro ganó el día, se muestra "Ya cumpliste hoy" con el nivel del primero', async () => {
    const { elemento, repositorio } = preparar({ hoy: () => '2027-01-08' });
    await render(elemento);
    await user.press(await screen.findByText('1 minuto'));
    // Entre abrir la sesión y tocar "Terminé", el día queda registrado con otro nivel.
    await repositorio.guardarSiNoExiste({ fecha: '2027-01-08', nivel: '5 minutos' });

    await user.press(screen.getByText('Terminé'));

    expect(await screen.findByText('Ya cumpliste hoy')).toBeTruthy();
    expect(screen.getByText('Oración guiada · 5 minutos · día 1')).toBeTruthy();
    expect(await repositorio.obtenerTodos()).toEqual([
      { fecha: '2027-01-08', nivel: '5 minutos' },
    ]);
  });

  test('tras terminar, "Volver al inicio" avisa a quien embebe la pantalla', async () => {
    const { elemento, alVolver } = preparar({ hoy: () => '2027-01-06' });
    await render(elemento);
    await user.press(await screen.findByText('15 segundos'));
    await user.press(screen.getByText('Terminé'));

    await user.press(await screen.findByText('Volver al inicio'));

    expect(alVolver).toHaveBeenCalledTimes(1);
  });
});

// ───────────── HU-003 · Micro-cierre emocional (specs/HU-003/spec.md) ─────────────

describe('HU-003 · Micro-cierre emocional en la sesión', () => {
  const user = userEvent.setup();
  const MENSAJE_ERROR = 'No pudimos guardar cómo te sientes. Inténtalo de nuevo';

  async function terminarSesion(
    opciones: Parameters<typeof preparar>[0],
    nivel: '15 segundos' | '1 minuto' | '5 minutos' = '1 minuto',
  ) {
    const preparada = preparar(opciones);
    const renderizado = await render(preparada.elemento);
    await user.press(await screen.findByText(nivel));
    await user.press(screen.getByText('Terminé'));
    await screen.findByText('Día cumplido');
    return { ...preparada, ...renderizado };
  }

  test('Escenario: Daniela cierra con "Agradecido"', async () => {
    const { repositorio } = await terminarSesion({ hoy: () => '2027-01-07' });

    expect(screen.getByText('¿Cómo te sientes?')).toBeTruthy();
    expect(screen.getByText('En paz')).toBeTruthy();
    expect(screen.getByText('Agradecido')).toBeTruthy();
    expect(screen.getByText('Fortalecido')).toBeTruthy();

    await user.press(screen.getByText('Agradecido'));

    expect(await screen.findByText('Gracias por este momento.')).toBeTruthy();
    expect(screen.getByText('Día cumplido')).toBeTruthy();
    expect(await repositorio.obtenerTodos()).toEqual([
      { fecha: '2027-01-07', nivel: '1 minuto', disciplina: 'Oración guiada', emocion: 'Agradecido' },
    ]);
  });

  test('Escenario: Daniela omite el micro-cierre cerrando la app', async () => {
    const { repositorio, unmount } = await terminarSesion(
      { hoy: () => '2027-01-08' },
      '15 segundos',
    );

    await unmount();

    expect(await repositorio.obtenerTodos()).toEqual([
      { fecha: '2027-01-08', nivel: '15 segundos', disciplina: 'Oración guiada' },
    ]);
  });

  test('Regla R2: se puede volver al inicio sin elegir ninguna emoción', async () => {
    const { alVolver, repositorio } = await terminarSesion({ hoy: () => '2027-01-08' });

    await user.press(screen.getByText('Volver al inicio'));

    expect(alVolver).toHaveBeenCalledTimes(1);
    expect((await repositorio.obtenerTodos())[0]).not.toHaveProperty('emocion');
  });

  test('Escenario: Solo se permite una emoción por sesión', async () => {
    const { repositorio } = await terminarSesion({ hoy: () => '2027-01-08' }, '15 segundos');

    await user.press(screen.getByText('En paz'));
    await screen.findByText('Gracias por este momento.');

    // Las opciones desaparecen: no hay forma de tocar "Fortalecido".
    expect(screen.queryByText('Fortalecido')).toBeNull();
    expect(screen.queryByText('¿Cómo te sientes?')).toBeNull();
    expect((await repositorio.obtenerTodos())[0].emocion).toBe('En paz');
  });

  test('Regla R3: dos toques seguidos guardan una sola emoción', async () => {
    const { repositorio } = await terminarSesion({ hoy: () => '2027-01-08' });
    const boton = screen.getByText('En paz');

    await Promise.all([user.press(boton), user.press(boton)]);

    expect(await screen.findByText('Gracias por este momento.')).toBeTruthy();
    expect(await repositorio.obtenerTodos()).toEqual([
      { fecha: '2027-01-08', nivel: '1 minuto', disciplina: 'Oración guiada', emocion: 'En paz' },
    ]);
  });

  test('Escenario: No se pudo guardar la emoción', async () => {
    const base = new RepositorioEnMemoria();
    let fallos = 1; // falla la primera vez y la segunda funciona
    const repositorio: RepositorioDiasCumplidos = {
      obtenerTodos: () => base.obtenerTodos(),
      guardarSiNoExiste: (dia) => base.guardarSiNoExiste(dia),
      guardarEmocionSiNoHay: async (fecha, emocion) => {
        if (fallos-- > 0) {
          throw new Error('almacenamiento lleno');
        }
        return base.guardarEmocionSiNoHay(fecha, emocion);
      },
    };
    await terminarSesion({ repositorio, hoy: () => '2027-01-08' }, '15 segundos');

    await user.press(screen.getByText('Fortalecido'));

    expect(await screen.findByText(MENSAJE_ERROR)).toBeTruthy();
    expect(screen.getByText('Día cumplido')).toBeTruthy(); // el día sigue cumplido
    expect(screen.getByText('Fortalecido')).toBeTruthy(); // y se puede reintentar
    expect(await base.obtenerTodos()).toEqual([
      { fecha: '2027-01-08', nivel: '15 segundos', disciplina: 'Oración guiada' },
    ]);

    await user.press(screen.getByText('Fortalecido'));

    expect(await screen.findByText('Gracias por este momento.')).toBeTruthy();
    expect(screen.queryByText(MENSAJE_ERROR)).toBeNull();
    expect((await base.obtenerTodos())[0].emocion).toBe('Fortalecido');
  });

  test('Escenario: La emoción se guarda en el día que se cumplió', async () => {
    let fecha = '2027-01-10'; // 23:59, cuando se toca "Terminé"
    const { repositorio } = await terminarSesion({ hoy: () => fecha }, '5 minutos');

    fecha = '2027-01-11'; // 00:01, cuando se toca la emoción
    await user.press(screen.getByText('Agradecido'));

    expect(await screen.findByText('Gracias por este momento.')).toBeTruthy();
    expect(await repositorio.obtenerTodos()).toEqual([
      { fecha: '2027-01-10', nivel: '5 minutos', disciplina: 'Oración guiada', emocion: 'Agradecido' },
    ]);
  });

  test('Regla R10: "Ya cumpliste hoy" no vuelve a ofrecer el micro-cierre ni muestra la emoción', async () => {
    const { elemento } = preparar({
      repositorio: new RepositorioEnMemoria([
        { fecha: '2027-01-06', nivel: '1 minuto', emocion: 'En paz' },
      ]),
      hoy: () => '2027-01-06',
    });
    await render(elemento);

    expect(await screen.findByText('Ya cumpliste hoy')).toBeTruthy();
    expect(screen.queryByText('¿Cómo te sientes?')).toBeNull();
    expect(screen.queryByText('En paz')).toBeNull();
    expect(screen.queryByText('Gracias por este momento.')).toBeNull();
  });

  test('la pregunta no trae lenguaje de culpa ni de exigencia', async () => {
    await terminarSesion({ hoy: () => '2027-01-08' });

    expect(screen.queryByText(/debes|tienes que|culpa|fallo/i)).toBeNull();
  });
});
