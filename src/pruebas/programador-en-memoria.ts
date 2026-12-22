// Programador de avisos en memoria para las pruebas de HU-004: guarda los avisos pendientes por
// identificador y registra las llamadas. No es un test: lo importan las pruebas.

import type {
  AvisoPlanificado,
  EstadoDelPermiso,
  ProgramadorDeAvisos,
} from '../dominio/recordatorios';

export class ProgramadorEnMemoria implements ProgramadorDeAvisos {
  pendientes = new Map<string, AvisoPlanificado>();
  llamadas: string[] = [];

  constructor(public permiso: EstadoDelPermiso = 'concedido') {}

  async estadoDelPermiso(): Promise<EstadoDelPermiso> {
    return this.permiso;
  }

  async cancelarTodos(): Promise<void> {
    this.llamadas.push('cancelarTodos');
    this.pendientes.clear();
  }

  async cancelar(id: string): Promise<void> {
    this.llamadas.push(`cancelar:${id}`);
    this.pendientes.delete(id);
  }

  async programar(aviso: AvisoPlanificado): Promise<void> {
    this.llamadas.push(`programar:${aviso.id}`);
    this.pendientes.set(aviso.id, aviso);
  }
}
