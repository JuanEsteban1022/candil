// El inicio avisa con los días cargados para actualizar la foto de uso (RT-01, R9).

import { render, screen, waitFor } from '@testing-library/react-native';

import type { Habito } from '../../dominio/configurar-habito';
import type { DiaCumplido, RepositorioDiasCumplidos } from '../../dominio/dias-cumplidos';
import { ProgramadorEnMemoria } from '../../pruebas/programador-en-memoria';
import { ContenedorInicio } from './ContenedorInicio';

const HABITO: Habito = {
  disciplina: 'Oración guiada',
  ancla: 'Después de preparar el café',
  hora: '06:50',
  fechaOnboarding: '2027-01-04',
};

const DIAS: DiaCumplido[] = [{ fecha: '2027-01-05', nivel: '1 minuto' }];

function repositorio(dias: DiaCumplido[] | 'falla'): RepositorioDiasCumplidos {
  return {
    obtenerTodos: async () => {
      if (dias === 'falla') {
        throw new Error('sin lectura');
      }
      return dias;
    },
    guardarSiNoExiste: async (dia) => ({ dia, creado: true, total: 1 }),
    guardarEmocionSiNoHay: async () => null,
  };
}

function inicio(
  dias: DiaCumplido[] | 'falla',
  alActualizarUso?: (dias: readonly DiaCumplido[]) => void,
  version = 0,
) {
  return (
    <ContenedorInicio
      habito={HABITO}
      repositorioDias={repositorio(dias)}
      hoy={() => '2027-01-06'}
      horaActual={() => '06:00'}
      version={version}
      alEmpezarSesion={jest.fn()}
      programador={new ProgramadorEnMemoria('concedido')}
      solicitarPermiso={async () => true}
      abrirAjustes={jest.fn()}
      alActualizarUso={alActualizarUso}
    />
  );
}

describe('ContenedorInicio · uso anónimo', () => {
  test('R9: al cargar los días avisa con ellos, sin esperar', async () => {
    const alActualizarUso = jest.fn();
    await render(inicio(DIAS, alActualizarUso));

    await waitFor(() => expect(alActualizarUso).toHaveBeenCalledTimes(1));
    expect(alActualizarUso).toHaveBeenCalledWith(DIAS);
  });

  test('sin días cumplidos avisa con una lista vacía', async () => {
    const alActualizarUso = jest.fn();
    await render(inicio([], alActualizarUso));

    await waitFor(() => expect(alActualizarUso).toHaveBeenCalledWith([]));
  });

  test('si no se pueden leer los días, no avisa', async () => {
    const alActualizarUso = jest.fn();
    await render(inicio('falla', alActualizarUso));

    expect(await screen.findByText('Hacer mi sesión de hoy')).toBeTruthy();
    expect(alActualizarUso).not.toHaveBeenCalled();
  });

  test('R10: si el aviso lanza o no termina nunca, el inicio sigue igual', async () => {
    await render(
      inicio(DIAS, () => {
        throw new Error('falló el envío');
      }),
    );

    expect(await screen.findByText('Hacer mi sesión de hoy')).toBeTruthy();
  });

  test('vuelve a avisar cuando el inicio se recarga (nueva versión)', async () => {
    const alActualizarUso = jest.fn();
    const { rerender } = await render(inicio(DIAS, alActualizarUso, 0));
    await waitFor(() => expect(alActualizarUso).toHaveBeenCalledTimes(1));

    await rerender(inicio(DIAS, alActualizarUso, 1));

    await waitFor(() => expect(alActualizarUso).toHaveBeenCalledTimes(2));
  });

  test('sin la propiedad el inicio funciona como siempre', async () => {
    await render(inicio(DIAS));

    expect(await screen.findByText('Hacer mi sesión de hoy')).toBeTruthy();
  });
});
