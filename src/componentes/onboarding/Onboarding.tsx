// Onboarding de HU-001: 3 pasos (disciplina, ancla, hora) y el aviso previo al permiso.
// Las reglas viven en el dominio; aquí solo se muestran sus mensajes.
// Orden (decisión del plan): confirmar hora → guardar → aviso previo → permiso → inicio.
// R8: no se guarda progreso parcial; al reabrir la app empieza en el paso 1.

import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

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
import { estilos } from '../estilos';
import {
  ANCLAS_SUGERIDAS,
  DISCIPLINAS,
  HORA_POR_DEFECTO,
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

function Boton({
  texto,
  alPresionar,
  secundario = false,
}: {
  texto: string;
  alPresionar: () => void;
  secundario?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={alPresionar}
      style={secundario ? estilos.botonSecundario : estilos.boton}
    >
      <Text style={secundario ? estilos.textoBotonSecundario : estilos.textoBoton}>
        {texto}
      </Text>
    </Pressable>
  );
}

function Opcion({
  texto,
  elegida,
  alPresionar,
}: {
  texto: string;
  elegida: boolean;
  alPresionar: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected: elegida }}
      onPress={alPresionar}
      style={[estilos.opcion, elegida && estilos.opcionElegida]}
    >
      <Text style={estilos.textoOpcion}>{texto}</Text>
    </Pressable>
  );
}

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

  return (
    <View style={estilos.contenedor}>
      {paso === 'disciplina' && (
        <>
          <Text style={estilos.titulo}>¿Qué quieres cultivar?</Text>
          {DISCIPLINAS.map((d) => (
            <Opcion
              key={d}
              texto={d}
              elegida={disciplina === d}
              alPresionar={() => {
                setDisciplina(d);
                setError(null);
              }}
            />
          ))}
          {error && (
            <Text accessibilityRole="alert" style={estilos.error}>
              {error}
            </Text>
          )}
          <Boton texto="Continuar" alPresionar={continuarDeDisciplina} />
        </>
      )}

      {paso === 'ancla' && (
        <>
          <Text style={estilos.titulo}>¿Después de qué rutina abrirás Candil?</Text>
          {ANCLAS_SUGERIDAS.map((a) => (
            <Opcion
              key={a}
              texto={a}
              elegida={!usaOtro && anclaDeLista === a}
              alPresionar={() => {
                setUsaOtro(false);
                setAnclaDeLista(a);
                setError(null);
              }}
            />
          ))}
          <Opcion
            texto="Otro..."
            elegida={usaOtro}
            alPresionar={() => {
              setUsaOtro(true);
              setAnclaDeLista(null);
              setError(null);
            }}
          />
          {usaOtro && (
            <>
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
              <Text style={estilos.contador}>
                {`${textoOtro.length}/${LIMITE_ANCLA_LIBRE}`}
              </Text>
            </>
          )}
          {error && (
            <Text accessibilityRole="alert" style={estilos.error}>
              {error}
            </Text>
          )}
          <Boton texto="Continuar" alPresionar={continuarDeAncla} />
        </>
      )}

      {paso === 'hora' && (
        <>
          <Text style={estilos.titulo}>¿A qué hora?</Text>
          <SelectorHora hora={hora} alCambiar={setHora} />
          {error && (
            <Text accessibilityRole="alert" style={estilos.error}>
              {error}
            </Text>
          )}
          <Boton texto="Confirmar" alPresionar={confirmar} />
        </>
      )}

      {paso === 'aviso' && (
        <>
          <Text style={estilos.explicacion}>{TEXTO_AVISO_PERMISO}</Text>
          <Boton texto="Activar recordatorio" alPresionar={activarRecordatorio} />
          <Boton
            texto="Ahora no"
            secundario
            alPresionar={() => habito && alCompletar(habito)}
          />
        </>
      )}
    </View>
  );
}
