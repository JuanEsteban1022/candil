// Onboarding de HU-001: 3 pasos (disciplina, ancla, hora) y el aviso previo al permiso.
// Las reglas viven en el dominio; aquí solo se muestran sus mensajes.
// Orden (decisión del plan): confirmar hora → guardar → aviso previo → permiso → inicio.
// R8: no se guarda progreso parcial; al reabrir la app empieza en el paso 1.

import { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';

import {
  configurarHabito,
  validarAncla,
  validarDisciplina,
} from '../../dominio/configurar-habito';
import type {
  AnclaElegida,
  Disciplina,
  Habito,
  RepositorioHabito,
} from '../../dominio/configurar-habito';
import { colores, espaciado, familias, radios } from '../../tema';
import { Boton } from '../ui/Boton';
import { Chip } from '../ui/Chip';
import { Icono } from '../ui/Icono';
import { Logo } from '../ui/Logo';
import { Opcion } from '../ui/Opcion';
import { Tarjeta } from '../ui/Tarjeta';
import { Texto } from '../ui/Texto';
import {
  ANCLAS_SUGERIDAS,
  DETALLE_DE_DISCIPLINA,
  DISCIPLINAS,
  HORA_POR_DEFECTO,
  ICONO_DE_ANCLA,
  LIMITE_ANCLA_LIBRE,
  TEXTO_AVISO_PERMISO,
} from './opciones';
import { SelectorHora } from './SelectorHora';

type Paso = 'disciplina' | 'ancla' | 'hora' | 'aviso';

type Props = {
  repositorio: RepositorioHabito;
  hoy: string; // AAAA-MM-DD, fecha local
  solicitarPermiso: () => Promise<boolean>;
  alCompletar: (habito: Habito) => void;
};

export function Onboarding({
  repositorio,
  hoy,
  solicitarPermiso,
  alCompletar,
}: Props) {
  const [paso, setPaso] = useState<Paso>('disciplina');
  const [disciplina, setDisciplina] = useState<Disciplina | null>(null);
  const [anclaDeLista, setAnclaDeLista] = useState<string | null>(null);
  const [usaOtro, setUsaOtro] = useState(false);
  const [textoOtro, setTextoOtro] = useState('');
  const [hora, setHora] = useState(HORA_POR_DEFECTO);
  const [error, setError] = useState<string | null>(null);
  const [habito, setHabito] = useState<Habito | null>(null);

  const ancla: AnclaElegida | null = usaOtro
    ? { tipo: 'otro', texto: textoOtro }
    : anclaDeLista === null
      ? null
      : { tipo: 'lista', valor: anclaDeLista };

  function continuarDeDisciplina() {
    const resultado = validarDisciplina(disciplina);
    if (!resultado.ok) {
      setError(resultado.mensaje);
      return;
    }
    setError(null);
    setPaso('ancla');
  }

  function continuarDeAncla() {
    const resultado = validarAncla(ancla);
    if (!resultado.ok) {
      setError(resultado.mensaje);
      return;
    }
    setError(null);
    setPaso('hora');
  }

  async function confirmar() {
    const resultado = await configurarHabito(
      { disciplina, ancla, hora },
      { repositorio, hoy },
    );
    if (!resultado.ok) {
      setError(resultado.mensaje);
      return;
    }
    setError(null);
    setHabito(resultado.habito);
    setPaso('aviso');
  }

  async function activarRecordatorio() {
    await solicitarPermiso();
    if (habito) {
      alCompletar(habito);
    }
  }

  const pieDeError = error && (
    <Texto accessibilityRole="alert" color="error">
      {error}
    </Texto>
  );

  return (
    <View style={estilos.contenedor}>
      <View style={estilos.cabecera}>
        <Logo tamano={36} />
        <Texto variante="tituloGrande" style={estilos.marca}>
          Candil
        </Texto>
      </View>

      {paso === 'disciplina' && (
        <>
          <ScrollView contentContainerStyle={estilos.contenido}>
            <Texto variante="displayGrande">Un paso pequeño cada día, sin culpa</Texto>
            <Texto variante="cuerpoGrande" color="onSurfaceVariant">
              Sin cuentas ni rachas que castigan. Todo se guarda solo en tu teléfono.
            </Texto>
            <View style={estilos.fila}>
              <Texto variante="tituloMedio">¿Qué quieres cultivar?</Texto>
              <Texto variante="etiquetaMedia" color="onSurfaceVariant">
                Esta será tu habitual
              </Texto>
            </View>
            {DISCIPLINAS.map((d) => (
              <Opcion
                key={d}
                titulo={d}
                descripcion={DETALLE_DE_DISCIPLINA[d].descripcion}
                icono={DETALLE_DE_DISCIPLINA[d].icono}
                elegida={disciplina === d}
                alPresionar={() => {
                  setDisciplina(d);
                  setError(null);
                }}
              />
            ))}
          </ScrollView>
          <View style={estilos.pie}>
            {pieDeError}
            <Boton texto="Continuar" alPresionar={continuarDeDisciplina} />
          </View>
        </>
      )}

      {paso === 'ancla' && (
        <>
          <ScrollView contentContainerStyle={estilos.contenido}>
            <Texto variante="titularGrande">¿Después de qué rutina abrirás Candil?</Texto>
            <View style={estilos.chips}>
              {ANCLAS_SUGERIDAS.map((a) => (
                <Chip
                  key={a}
                  texto={a}
                  icono={ICONO_DE_ANCLA[a]}
                  elegida={!usaOtro && anclaDeLista === a}
                  alPresionar={() => {
                    setUsaOtro(false);
                    setAnclaDeLista(a);
                    setError(null);
                  }}
                />
              ))}
              <Chip
                texto="Otro..."
                icono="lapiz"
                elegida={usaOtro}
                alPresionar={() => {
                  setUsaOtro(true);
                  setAnclaDeLista(null);
                  setError(null);
                }}
              />
            </View>
            {usaOtro && (
              <View style={estilos.campoConContador}>
                <TextInput
                  accessibilityLabel="Tu rutina"
                  style={estilos.campo}
                  maxLength={LIMITE_ANCLA_LIBRE}
                  value={textoOtro}
                  onChangeText={(texto) => {
                    setTextoOtro(texto);
                    setError(null);
                  }}
                />
                <Texto variante="mono" color="onSurfaceVariant" style={estilos.contador}>
                  {`${textoOtro.length}/${LIMITE_ANCLA_LIBRE}`}
                </Texto>
              </View>
            )}
          </ScrollView>
          <View style={estilos.pie}>
            {pieDeError}
            <Boton texto="Continuar" alPresionar={continuarDeAncla} />
          </View>
        </>
      )}

      {paso === 'hora' && (
        <>
          <ScrollView contentContainerStyle={estilos.contenido}>
            <Texto variante="titularGrande">¿A qué hora?</Texto>
            <SelectorHora hora={hora} alCambiar={setHora} />
          </ScrollView>
          <View style={estilos.pie}>
            {pieDeError}
            <Boton texto="Confirmar" alPresionar={confirmar} />
          </View>
        </>
      )}

      {paso === 'aviso' && (
        <>
          <View style={estilos.contenido}>
            <Tarjeta relleno="lg" style={estilos.aviso}>
              <Icono nombre="campana" color="secondary" tamano={32} />
              <Texto variante="cuerpoGrande">{TEXTO_AVISO_PERMISO}</Texto>
            </Tarjeta>
          </View>
          <View style={estilos.pie}>
            <Boton texto="Activar recordatorio" alPresionar={activarRecordatorio} />
            <Boton
              texto="Ahora no"
              variante="texto"
              alPresionar={() => habito && alCompletar(habito)}
            />
          </View>
        </>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, padding: espaciado.margenPagina, gap: espaciado.md },
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: espaciado.sm },
  marca: { flex: 1 },
  contenido: { gap: espaciado.md, paddingVertical: espaciado.sm },
  fila: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: espaciado.sm },
  campoConContador: { gap: espaciado.xs },
  campo: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colores.outlineVariant,
    borderRadius: radios.md,
    backgroundColor: colores.surfaceContainerLowest,
    paddingHorizontal: espaciado.md,
    fontFamily: familias.cuerpo,
    fontSize: 16,
    color: colores.onSurface,
  },
  contador: { textAlign: 'right' },
  aviso: { gap: espaciado.md },
  pie: { gap: espaciado.sm },
});
