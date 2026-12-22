// La disciplina de hoy en la sesión (HU-007, parte b). Fuente: specs/HU-007/spec.md (R6 a R11).
// Los escenarios salen de la historia: los tests no se cambian para que pasen.

import { render, screen, userEvent } from '@testing-library/react-native';

import type { Habito } from '../../dominio/configurar-habito';
import type { ContenidoDelDia } from '../../dominio/contenido';
import type { DiaCumplido, Emocion, RepositorioDiasCumplidos } from '../../dominio/dias-cumplidos';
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
    const dia = { ...existente, emocion };
    this.dias.set(fecha, dia);
    return { dia, aplicada: true };
  }
}

const habito = (disciplina: Habito['disciplina']): Habito => ({
  disciplina,
  ancla: 'Después de preparar el café',
  hora: '06:50',
  fechaOnboarding: '2027-01-04',
});

// El texto dice la disciplina, el nivel y el día del ciclo: así los tests ven de dónde salió.
const contenido: ContenidoDelDia = (disciplina, nivel, dia) => ({
  texto: `Texto de ${disciplina} en ${nivel} del día ${dia}`,
});

const dos: DiaCumplido[] = [
  { fecha: '2027-01-03', nivel: '15 segundos' },
  { fecha: '2027-01-04', nivel: '1 minuto' },
];

function sesion(o: {
  habitual?: Habito['disciplina'];
  repositorio?: RepositorioDiasCumplidos;
  hoy?: string;
}) {
  return (
    <Sesion
      habito={habito(o.habitual ?? 'Oración guiada')}
      repositorio={o.repositorio ?? new RepositorioEnMemoria(dos)}
      contenido={contenido}
      hoy={() => o.hoy ?? '2027-01-05'}
      alVolver={jest.fn()}
    />
  );
}

describe('HU-007 · La disciplina de hoy en la sesión', () => {
  const user = userEvent.setup();

  test('Escenario: se ofrece hacer hoy el Salmo y no se muestra "Hoy:" (R6)', async () => {
    await render(sesion({ habitual: 'Oración guiada' }));

    expect(await screen.findByText('¿Cómo está tu día?')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Hoy prefiero leer un Salmo' })).toBeTruthy();
    expect(screen.queryByText(/^Hoy:/)).toBeNull();
    expect(screen.queryByRole('button', { name: 'Hoy prefiero orar' })).toBeNull();
  });

  test('Escenario: quien tiene el Salmo como habitual ve el enlace de oración', async () => {
    await render(sesion({ habitual: 'Lectura de un Salmo' }));

    expect(await screen.findByRole('button', { name: 'Hoy prefiero orar' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Hoy prefiero leer un Salmo' })).toBeNull();
  });

  test('Escenario: hacer hoy la otra disciplina cambia el texto y la cabecera (R7 y R8)', async () => {
    await render(sesion({ habitual: 'Oración guiada' }));

    await user.press(await screen.findByRole('button', { name: 'Hoy prefiero leer un Salmo' }));

    expect(screen.getByText('Hoy: Lectura de un Salmo')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Hoy prefiero orar' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Hoy prefiero leer un Salmo' })).toBeNull();

    await user.press(screen.getByText('1 minuto'));

    expect(screen.getByText('Texto de Lectura de un Salmo en 1 minuto del día 3')).toBeTruthy();
    expect(screen.getByText('Lectura de un Salmo · 1 minuto')).toBeTruthy();
  });

  test('también de Salmo a oración: "Hoy: Oración guiada"', async () => {
    await render(sesion({ habitual: 'Lectura de un Salmo' }));

    await user.press(await screen.findByRole('button', { name: 'Hoy prefiero orar' }));

    expect(screen.getByText('Hoy: Oración guiada')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Hoy prefiero leer un Salmo' })).toBeTruthy();
  });

  test('Escenario: volver a la habitual antes de empezar (R7)', async () => {
    await render(sesion({ habitual: 'Oración guiada' }));
    await user.press(await screen.findByRole('button', { name: 'Hoy prefiero leer un Salmo' }));

    await user.press(screen.getByRole('button', { name: 'Hoy prefiero orar' }));

    expect(screen.queryByText(/^Hoy:/)).toBeNull();
    expect(screen.getByRole('button', { name: 'Hoy prefiero leer un Salmo' })).toBeTruthy();
    await user.press(screen.getByText('15 segundos'));
    expect(screen.getByText('Texto de Oración guiada en 15 segundos del día 3')).toBeTruthy();
  });

  test('"Cambiar nivel" conserva la elección de hoy (R8)', async () => {
    await render(sesion({ habitual: 'Oración guiada' }));
    await user.press(await screen.findByRole('button', { name: 'Hoy prefiero leer un Salmo' }));
    await user.press(screen.getByText('5 minutos'));

    await user.press(screen.getByText('Cambiar nivel'));

    expect(screen.getByText('Hoy: Lectura de un Salmo')).toBeTruthy();
    await user.press(screen.getByText('1 minuto'));
    expect(screen.getByText('Texto de Lectura de un Salmo en 1 minuto del día 3')).toBeTruthy();
  });

  test('el enlace solo está al elegir nivel: no aparece leyendo, ni al terminar', async () => {
    await render(sesion({ habitual: 'Oración guiada' }));
    await user.press(await screen.findByText('15 segundos'));

    expect(screen.queryByRole('button', { name: /Hoy prefiero/ })).toBeNull();

    await user.press(screen.getByText('Terminé'));
    await screen.findByText('Día cumplido');
    expect(screen.queryByRole('button', { name: /Hoy prefiero/ })).toBeNull();
  });

  test('Escenario: el día cumplido guarda la disciplina y "Ya cumpliste hoy" muestra el mismo texto (R9 y R10)', async () => {
    const repositorio = new RepositorioEnMemoria(dos);
    const { unmount } = await render(sesion({ habitual: 'Oración guiada', repositorio }));
    await user.press(await screen.findByRole('button', { name: 'Hoy prefiero leer un Salmo' }));
    await user.press(screen.getByText('1 minuto'));
    await user.press(screen.getByText('Terminé'));
    await screen.findByText('Día cumplido');
    await unmount();

    expect((await repositorio.obtenerTodos()).find((d) => d.fecha === '2027-01-05')).toEqual({
      fecha: '2027-01-05',
      nivel: '1 minuto',
      disciplina: 'Lectura de un Salmo',
    });

    await render(sesion({ habitual: 'Oración guiada', repositorio }));

    expect(await screen.findByText('Ya cumpliste hoy')).toBeTruthy();
    expect(screen.getByText('Texto de Lectura de un Salmo en 1 minuto del día 3')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Hoy prefiero/ })).toBeNull();
  });

  test('un día con la habitual también guarda su disciplina', async () => {
    const repositorio = new RepositorioEnMemoria(dos);
    await render(sesion({ habitual: 'Lectura de un Salmo', repositorio }));

    await user.press(await screen.findByText('5 minutos'));
    await user.press(screen.getByText('Terminé'));
    await screen.findByText('Día cumplido');

    expect(
      (await repositorio.obtenerTodos()).find((d) => d.fecha === '2027-01-05')?.disciplina,
    ).toBe('Lectura de un Salmo');
  });

  test('R10: un día guardado sin disciplina (anterior a HU-007) se lee como la habitual', async () => {
    const repositorio = new RepositorioEnMemoria([{ fecha: '2027-01-05', nivel: '5 minutos' }]);
    await render(sesion({ habitual: 'Oración guiada', repositorio }));

    expect(await screen.findByText('Ya cumpliste hoy')).toBeTruthy();
    expect(screen.getByText('Texto de Oración guiada en 5 minutos del día 1')).toBeTruthy();
  });

  test('R9: si el día ya estaba cumplido al tocar "Terminé", se muestra la disciplina del primer registro', async () => {
    const base = new RepositorioEnMemoria(dos);
    const existente: DiaCumplido = {
      fecha: '2027-01-05',
      nivel: '5 minutos',
      disciplina: 'Oración guiada',
    };
    const repositorio: RepositorioDiasCumplidos = {
      obtenerTodos: () => base.obtenerTodos(),
      guardarEmocionSiNoHay: (f, e) => base.guardarEmocionSiNoHay(f, e),
      // Otra apertura de la app ya cumplió el día mientras esta estaba abierta.
      guardarSiNoExiste: async () => ({ dia: existente, creado: false, total: 3 }),
    };
    await render(sesion({ habitual: 'Oración guiada', repositorio }));
    await user.press(await screen.findByRole('button', { name: 'Hoy prefiero leer un Salmo' }));
    await user.press(screen.getByText('15 segundos'));

    await user.press(screen.getByText('Terminé'));

    expect(await screen.findByText('Ya cumpliste hoy')).toBeTruthy();
    expect(screen.getByText('Texto de Oración guiada en 5 minutos del día 3')).toBeTruthy();
  });

  test('Escenario: mañana vuelve la habitual (R8)', async () => {
    const repositorio = new RepositorioEnMemoria([
      ...dos,
      { fecha: '2027-01-05', nivel: '1 minuto', disciplina: 'Lectura de un Salmo' },
    ]);

    await render(sesion({ habitual: 'Oración guiada', repositorio, hoy: '2027-01-06' }));

    expect(await screen.findByText('¿Cómo está tu día?')).toBeTruthy();
    expect(screen.queryByText(/^Hoy:/)).toBeNull();
    expect(screen.getByRole('button', { name: 'Hoy prefiero leer un Salmo' })).toBeTruthy();
    await user.press(screen.getByText('15 segundos'));
    expect(screen.getByText('Texto de Oración guiada en 15 segundos del día 4')).toBeTruthy();
  });

  test('Escenario: salir sin terminar no deja rastro y la próxima vez empieza la habitual', async () => {
    const repositorio = new RepositorioEnMemoria(dos);
    const { unmount } = await render(sesion({ habitual: 'Oración guiada', repositorio }));
    await user.press(await screen.findByRole('button', { name: 'Hoy prefiero leer un Salmo' }));
    await user.press(screen.getByText('5 minutos'));
    await unmount();

    expect(await repositorio.obtenerTodos()).toEqual(dos);

    await render(sesion({ habitual: 'Oración guiada', repositorio }));
    expect(await screen.findByText('¿Cómo está tu día?')).toBeTruthy();
    expect(screen.queryByText(/^Hoy:/)).toBeNull();
  });

  test('Escenario: el día del ciclo no depende de la disciplina (R11)', async () => {
    const repositorio = new RepositorioEnMemoria([
      { fecha: '2027-01-02', nivel: '15 segundos', disciplina: 'Oración guiada' },
      { fecha: '2027-01-03', nivel: '15 segundos', disciplina: 'Lectura de un Salmo' },
      { fecha: '2027-01-04', nivel: '15 segundos', disciplina: 'Oración guiada' },
    ]);
    await render(sesion({ habitual: 'Oración guiada', repositorio }));

    await user.press(await screen.findByText('15 segundos'));

    expect(screen.getByText('Texto de Oración guiada en 15 segundos del día 4')).toBeTruthy();
    expect(screen.getByText('Día 4 · Después de preparar el café')).toBeTruthy();
  });

  test('sin tono de culpa: ningún texto de la elección de hoy culpa', async () => {
    await render(sesion({ habitual: 'Oración guiada' }));
    await user.press(await screen.findByRole('button', { name: 'Hoy prefiero leer un Salmo' }));

    expect(
      screen.queryByText(/atrasad|racha|perdiste|fallaste|culpa|debes|tienes que|faltar/i),
    ).toBeNull();
  });
});
