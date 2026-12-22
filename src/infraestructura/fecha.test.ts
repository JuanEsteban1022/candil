// Ayudantes de fecha y hora locales (el dominio recibe fechas como texto).

import { fechaDeHora, fechaLocal, fechaYHoraADate, horaDeFecha } from './fecha';

describe('fechaLocal', () => {
  test('da la fecha local como AAAA-MM-DD', () => {
    expect(fechaLocal(new Date(2027, 0, 4, 6, 50))).toBe('2027-01-04');
  });

  test('usa la fecha local, no la UTC, cerca de la medianoche', () => {
    expect(fechaLocal(new Date(2027, 0, 11, 0, 3))).toBe('2027-01-11');
    expect(fechaLocal(new Date(2027, 0, 10, 23, 58))).toBe('2027-01-10');
  });
});

describe('horaDeFecha', () => {
  test('da la hora local como HH:MM con ceros a la izquierda', () => {
    expect(horaDeFecha(new Date(2027, 0, 4, 6, 5))).toBe('06:05');
    expect(horaDeFecha(new Date(2027, 0, 4, 23, 59))).toBe('23:59');
  });
});

describe('fechaDeHora', () => {
  test('convierte HH:MM en una fecha con esa hora local', () => {
    const fecha = fechaDeHora('06:50');

    expect(fecha.getHours()).toBe(6);
    expect(fecha.getMinutes()).toBe(50);
  });
});

describe('fechaYHoraADate', () => {
  test('convierte una fecha AAAA-MM-DD y una hora HH:MM en una fecha local exacta', () => {
    const fecha = fechaYHoraADate('2027-01-05', '06:50');

    expect(fecha.getTime()).toBe(new Date(2027, 0, 5, 6, 50, 0, 0).getTime());
  });

  test('usa los componentes locales, no UTC', () => {
    const fecha = fechaYHoraADate('2027-02-04', '22:30');

    expect(fecha.getFullYear()).toBe(2027);
    expect(fecha.getMonth()).toBe(1);
    expect(fecha.getDate()).toBe(4);
    expect(fecha.getHours()).toBe(22);
    expect(fecha.getMinutes()).toBe(30);
    expect(fecha.getSeconds()).toBe(0);
  });

  test('es la inversa de fechaLocal y horaDeFecha', () => {
    const fecha = fechaYHoraADate('2027-12-31', '00:05');

    expect(fechaLocal(fecha)).toBe('2027-12-31');
    expect(horaDeFecha(fecha)).toBe('00:05');
  });
});
