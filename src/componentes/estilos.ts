import { StyleSheet } from 'react-native';

export const estilos = StyleSheet.create({
  contenedor: { flex: 1, padding: 24, gap: 16 },
  titulo: { fontSize: 24, fontWeight: '600' },
  explicacion: { fontSize: 16, lineHeight: 22 },
  opcion: {
    borderWidth: 1,
    borderColor: '#9aa0a6',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  opcionElegida: { borderColor: '#1a5fb4', backgroundColor: '#e8f0fe' },
  textoOpcion: { fontSize: 16 },
  campo: {
    borderWidth: 1,
    borderColor: '#9aa0a6',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
  },
  contador: { fontSize: 13, color: '#5f6368', textAlign: 'right' },
  boton: {
    backgroundColor: '#1a5fb4',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  textoBoton: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
  botonSecundario: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  textoBotonSecundario: { color: '#1a5fb4', fontSize: 16 },
  error: { color: '#b3261e', fontSize: 15 },
  lectura: { fontSize: 18, lineHeight: 28 },
  pie: { gap: 8, paddingTop: 8 },
});
