// Rediseño de la sesión (R3): niveles en tarjetas con subtítulo, lectura en tarjeta serif,
// micro-cierre con tres botones con ícono y "Ya cumpliste hoy". Lo funcional lo cubren los tests
// de Sesion de HU-002 y HU-003 (specs).

import { render, screen, userEvent } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import type { Habito } from '../../dominio/configurar-habito';
import type { ContenidoDelDia } from '../../dominio/contenido';
import type {
  DiaCumplido,
  Emocion,
  RepositorioDiasCumplidos,
} from '../../dominio/dias-cumplidos';
import { colores, familias } from '../../tema';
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

const HABITO: Habito = {
  disciplina: 'Oración guiada',
  ancla: 'Después de preparar el café',
  hora: '06:50',
  fechaOnboarding: '2027-01-04',
};

const contenido: ContenidoDelDia = (disciplina, nivel, dia) => ({
  texto: `Texto de ${disciplina} en ${nivel} del día ${dia}`,
});

const estiloDe = (nodo: { props: { style?: unknown } }) =>
  StyleSheet.flatten(nodo.props.style as never) as Record<string, unknown>;

function sesion(repositorio: RepositorioDiasCumplidos = new RepositorioEnMemoria()) {
  return (
    <Sesion
      habito={HABITO}
      repositorio={repositorio}
      contenido={contenido}
      hoy={() => '2027-01-05'}
      alVolver={jest.fn()}
    />
  );
}

describe('Sesión · rediseño', () => {
  const user = userEvent.setup();

  describe('elegir el nivel', () => {
    test('cada nivel es una tarjeta con su insignia, su subtítulo y una flecha', async () => {
      await render(sesion());

      expect(await screen.findByText('¿Cómo está tu día?')).toBeTruthy();
      for (const [insignia, nivel, subtitulo] of [
        ['15s', '15 segundos', 'Un respiro breve'],
        ['1m', '1 minuto', 'Pausa serena'],
        ['5m', '5 minutos', 'Tiempo profundo'],
      ]) {
        expect(screen.getByText(insignia)).toBeTruthy();
        expect(screen.getByRole('button', { name: new RegExp(nivel) })).toBeTruthy();
        expect(screen.getByText(subtitulo)).toBeTruthy();
      }
      expect(screen.getAllByTestId('icono-flecha', { includeHiddenElements: true })).toHaveLength(3);
    });

    test('las insignias van en monoespaciada y el título en serif', async () => {
      await render(sesion());

      expect(estiloDe(await screen.findByText('15s')).fontFamily).toBe(familias.mono);
      expect(estiloDe(screen.getByText('¿Cómo está tu día?')).fontFamily).toBe(familias.titulo);
    });

    test('tocar una tarjeta sigue llevando a la lectura', async () => {
      await render(sesion());

      await user.press(await screen.findByText('1 minuto'));

      expect(screen.getByText('Terminé')).toBeTruthy();
    });
  });

  describe('leer', () => {
    async function leer() {
      await render(sesion());
      await user.press(await screen.findByText('15 segundos'));
    }

    test('el texto va dentro de una tarjeta, en serif', async () => {
      await leer();

      const texto = screen.getByText('Texto de Oración guiada en 15 segundos del día 1');
      expect(estiloDe(texto).fontFamily).toBe(familias.titulo);
    });

    test('la cabecera dice la disciplina y el nivel, en monoespaciada, con flecha para volver', async () => {
      await leer();

      expect(estiloDe(screen.getByText('Oración guiada · 15 segundos')).fontFamily).toBe(
        familias.mono,
      );
      expect(screen.getByRole('button', { name: 'Volver' })).toBeTruthy();
    });

    test('la tarjeta muestra el día del ciclo y el ancla', async () => {
      await leer();

      expect(screen.getByText('Día 1 · Después de preparar el café')).toBeTruthy();
    });

    test('"Terminé" es el botón índigo del tema y "Cambiar nivel" el de texto', async () => {
      await leer();

      expect(estiloDe(screen.getByRole('button', { name: 'Terminé' })).backgroundColor).toBe(
        colores.primary,
      );
      expect(
        estiloDe(screen.getByRole('button', { name: 'Cambiar nivel' })).backgroundColor,
      ).toBe('transparent');
    });

    test('la flecha de volver sale de la sesión sin registrar nada', async () => {
      const alVolver = jest.fn();
      const repositorio = new RepositorioEnMemoria();
      await render(
        <Sesion
          habito={HABITO}
          repositorio={repositorio}
          contenido={contenido}
          hoy={() => '2027-01-05'}
          alVolver={alVolver}
        />,
      );
      await user.press(await screen.findByText('15 segundos'));

      await user.press(screen.getByRole('button', { name: 'Volver' }));

      expect(alVolver).toHaveBeenCalledTimes(1);
      expect(await repositorio.obtenerTodos()).toEqual([]);
    });
  });

  describe('día cumplido y micro-cierre', () => {
    async function cumplir() {
      await render(sesion());
      await user.press(await screen.findByText('15 segundos'));
      await user.press(screen.getByText('Terminé'));
      await screen.findByText('Día cumplido');
    }

    test('el título va en serif y se mantiene "Llevas N de 66 días"', async () => {
      await cumplir();

      expect(estiloDe(screen.getByText('Día cumplido')).fontFamily).toBe(familias.titulo);
      expect(screen.getByText('Llevas 1 de 66 días')).toBeTruthy();
    });

    test('las tres emociones son botones con su ícono', async () => {
      await cumplir();

      expect(screen.getByText('¿Cómo te sientes?')).toBeTruthy();
      for (const [emocion, icono] of [
        ['En paz', 'hoja'],
        ['Agradecido', 'corazon'],
        ['Fortalecido', 'rayo'],
      ]) {
        expect(screen.getByRole('button', { name: new RegExp(emocion) })).toBeTruthy();
        expect(screen.getByTestId(`icono-${icono}`, { includeHiddenElements: true })).toBeTruthy();
      }
    });

    test('al elegir una emoción las opciones desaparecen y se agradece', async () => {
      await cumplir();

      await user.press(screen.getByText('Agradecido'));

      expect(await screen.findByText('Gracias por este momento.')).toBeTruthy();
      expect(screen.queryByText('En paz')).toBeNull();
    });

    test('"Volver al inicio" es el botón índigo del tema', async () => {
      await cumplir();

      expect(
        estiloDe(screen.getByRole('button', { name: 'Volver al inicio' })).backgroundColor,
      ).toBe(colores.primary);
    });
  });

  describe('ya cumpliste hoy', () => {
    async function yaCumplido() {
      await render(
        sesion(new RepositorioEnMemoria([{ fecha: '2027-01-05', nivel: '1 minuto' }])),
      );
      await screen.findByText('Ya cumpliste hoy');
    }

    test('el título va en serif y se mantiene "Llevas N de 66 días"', async () => {
      await yaCumplido();

      expect(estiloDe(screen.getByText('Ya cumpliste hoy')).fontFamily).toBe(familias.titulo);
      expect(screen.getByText('Llevas 1 de 66 días')).toBeTruthy();
    });

    test('el texto que leyó va en una tarjeta, en serif, y hay "Volver al inicio"', async () => {
      await yaCumplido();

      const texto = screen.getByText('Texto de Oración guiada en 1 minuto del día 1');
      expect(estiloDe(texto).fontFamily).toBe(familias.titulo);
      expect(
        estiloDe(screen.getByRole('button', { name: 'Volver al inicio' })).backgroundColor,
      ).toBe(colores.primary);
      expect(screen.queryByText('Terminé')).toBeNull();
    });
  });
});
