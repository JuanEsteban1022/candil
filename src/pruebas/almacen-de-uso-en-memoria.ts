// Almacén y enviador de uso en memoria para las pruebas de RT-01 (no son tests).

import type { AlmacenDeUso, Consentimiento, EnviadorDeUso } from '../dominio/compartir-uso';
import type { FotoDeUso } from '../dominio/uso-anonimo';

export class AlmacenDeUsoEnMemoria implements AlmacenDeUso {
  consentimiento: Consentimiento | null = null;
  id: string | null = null;
  falla = { leerConsentimiento: false, guardarConsentimiento: false, guardarId: false };

  async obtenerConsentimiento() {
    if (this.falla.leerConsentimiento) {
      throw new Error('no se pudo leer el consentimiento');
    }
    return this.consentimiento;
  }

  async guardarConsentimiento(consentimiento: Consentimiento) {
    if (this.falla.guardarConsentimiento) {
      throw new Error('no se pudo guardar el consentimiento');
    }
    this.consentimiento = consentimiento;
  }

  async obtenerId() {
    return this.id;
  }

  async guardarId(id: string) {
    if (this.falla.guardarId) {
      throw new Error('no se pudo guardar el ID');
    }
    this.id = id;
  }
}

export class EnviadorDeUsoEnMemoria implements EnviadorDeUso {
  enviadas: FotoDeUso[] = [];
  falla = false;

  async enviar(foto: FotoDeUso) {
    if (this.falla) {
      throw new Error('el servidor no respondió');
    }
    this.enviadas.push(JSON.parse(JSON.stringify(foto)) as FotoDeUso);
  }
}
