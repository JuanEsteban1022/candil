// Al tocar "Terminé" se cancela el aviso de ese día de inmediato (HU-004, R6).
// Fuente: specs/HU-004/spec.md. Los tests salen de la spec: no se cambian para que pasen.

import { render, screen, userEvent } from '@testing-library/react-native';

import type { Habito } from '../../dominio/configurar-habito';
import type { ContenidoDelDia } from '../../dominio/contenido';
import type {
  DiaCumplido,
  Emocion,
  RepositorioDiasCumplidos,
} from '../../dominio/dias-cumplidos';
import { cancelarRecordatorioDelDia, sincronizarRecordatorios } from '../../dominio/recordatorios';
import { ProgramadorEnMemoria } from '../../pruebas/programador-en-memoria';
import { Sesion } from './Sesion';

class RepositorioEnMemoria implements RepositorioDiasCumplidos {
  private dias = new Map<string, DiaCumplido>();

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

const HABITO: Habito = {
  disciplina: 'Oración guiada',
  ancla: 'Después de preparar el café',
  hora: '06:50',
  fechaOnboarding: '2027-01-04',
};

const contenido: ContenidoDelDia = (disciplina, nivel, dia) => ({
  texto: `${disciplina} · ${nivel} · día ${dia}`,
});

function sesion(o: {
  repositorio?: RepositorioDiasCumplidos;
  hoy?: () => string;
  alCumplirDia?: (fecha: string) => void | Promise<void>;
}) {
  return (
    <Sesion
      habito={HABITO}
      repositorio={o.repositorio ?? new RepositorioEnMemoria()}
      contenido={contenido}
      hoy={o.hoy ?? (() => '2027-01-05')}
      alVolver={jest.fn()}
      alCumplirDia={o.alCumplirDia}
    />
  );
}

describe('HU-004 · Cancelar el aviso de hoy al terminar la sesión', () => {
  const user = userEvent.setup();

  test('Escenario: al tocar "Terminé" se avisa con la fecha del día cumplido', async () => {
    const alCumplirDia = jest.fn();
    await render(sesion({ alCumplirDia }));

    await user.press(await screen.findByText('15 segundos'));
    expect(alCumplirDia).not.toHaveBeenCalled(); // elegir nivel y leer no cuenta
    await user.press(screen.getByText('Terminé'));

    expect(await screen.findByText('Día cumplido')).toBeTruthy();
    expect(alCumplirDia).toHaveBeenCalledTimes(1);
    expect(alCumplirDia).toHaveBeenCalledWith('2027-01-05');
  });

  test('la fecha es la del momento de "Terminé", también al cruzar la medianoche', async () => {
    let fecha = '2027-01-10';
    const alCumplirDia = jest.fn();
    await render(sesion({ hoy: () => fecha, alCumplirDia }));

    await user.press(await screen.findByText('5 minutos'));
    fecha = '2027-01-11';
    await user.press(screen.getByText('Terminé'));

    await screen.findByText('Día cumplido');
    expect(alCumplirDia).toHaveBeenCalledWith('2027-01-11');
  });

  test('salir sin tocar "Terminé" no cancela ningún aviso', async () => {
    const alCumplirDia = jest.fn();
    const { unmount } = await render(sesion({ alCumplirDia }));

    await user.press(await screen.findByText('1 minuto'));
    await unmount();

    expect(alCumplirDia).not.toHaveBeenCalled();
  });

  test('si no se pudo guardar el día, tampoco se cancela el aviso', async () => {
    const repositorio: RepositorioDiasCumplidos = {
      obtenerTodos: async () => [],
      guardarSiNoExiste: async () => {
        throw new Error('almacenamiento lleno');
      },
      guardarEmocionSiNoHay: async () => null,
    };
    const alCumplirDia = jest.fn();
    await render(sesion({ repositorio, alCumplirDia }));

    await user.press(await screen.findByText('15 segundos'));
    await user.press(screen.getByText('Terminé'));

    expect(await screen.findByText('No pudimos guardar tu día. Inténtalo de nuevo')).toBeTruthy();
    expect(alCumplirDia).not.toHaveBeenCalled();
  });

  test('un doble toque en "Terminé" cancela una sola vez', async () => {
    const alCumplirDia = jest.fn();
    await render(sesion({ alCumplirDia }));
    await user.press(await screen.findByText('1 minuto'));
    const boton = screen.getByText('Terminé');

    await Promise.all([user.press(boton), user.press(boton)]);

    await screen.findByText('Día cumplido');
    expect(alCumplirDia).toHaveBeenCalledTimes(1);
  });

  test('la pantalla no espera a la cancelación: sigue aunque nunca termine', async () => {
    await render(sesion({ alCumplirDia: () => new Promise<void>(() => undefined) }));

    await user.press(await screen.findByText('15 segundos'));
    await user.press(screen.getByText('Terminé'));

    expect(await screen.findByText('Día cumplido')).toBeTruthy();
  });

  test('un fallo en la cancelación (síncrono o asíncrono) no rompe la pantalla', async () => {
    const { unmount } = await render(
      sesion({
        alCumplirDia: () => {
          throw new Error('no se pudo cancelar');
        },
      }),
    );
    await user.press(await screen.findByText('15 segundos'));
    await user.press(screen.getByText('Terminé'));
    expect(await screen.findByText('Día cumplido')).toBeTruthy();
    await unmount();

    await render(sesion({ alCumplirDia: () => Promise.reject(new Error('no se pudo cancelar')) }));
    await user.press(await screen.findByText('15 segundos'));
    await user.press(screen.getByText('Terminé'));
    expect(await screen.findByText('Día cumplido')).toBeTruthy();
  });

  test('Escenario (de punta a punta): se cancela solo el aviso de hoy y siguen los demás', async () => {
    const programador = new ProgramadorEnMemoria('concedido');
    await sincronizarRecordatorios(
      { habito: HABITO, dias: [], ahora: { fecha: '2027-01-05', hora: '06:00' } },
      { programador },
    );
    expect(programador.pendientes.size).toBe(31);
    await render(
      sesion({
        alCumplirDia: (fecha) => {
          void cancelarRecordatorioDelDia(fecha, { programador });
        },
      }),
    );

    await user.press(await screen.findByText('15 segundos'));
    await user.press(screen.getByText('Terminé'));

    await screen.findByText('Día cumplido');
    expect(programador.pendientes.has('recordatorio-2027-01-05')).toBe(false);
    expect(programador.pendientes.has('recordatorio-2027-01-06')).toBe(true);
    expect(programador.pendientes.has('reactivacion-2027-02-04')).toBe(true);
    expect(programador.pendientes.size).toBe(30);
  });
});
