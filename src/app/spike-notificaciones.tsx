// SPIKE (desechable): prueba de notificaciones locales en dispositivos reales.
// Guía y tabla de resultados: docs/spikes/notificaciones-locales.md.
// Solo funciona en desarrollo. No forma parte del producto: se elimina al terminar el spike.

import { isRunningInExpoGo } from 'expo';
import * as Notifications from 'expo-notifications';
import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  idRecordatorio,
  planificarRecordatorios,
} from '../dominio/ventana-recordatorios';
import { fechaLocal, horaDeFecha } from '../infraestructura/fecha';

const CANAL = 'recordatorios';
const ES_ANDROID = Platform.OS === 'android';

// Para ver los avisos también con la app abierta.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

const hora = (d: Date = new Date()) =>
  `${horaDeFecha(d)}:${String(d.getSeconds()).padStart(2, '0')}`;

export default function SpikeNotificaciones() {
  const [lineas, setLineas] = useState<string[]>([]);
  const registrar = (texto: string) =>
    setLineas((previas) => [`${hora()}  ${texto}`, ...previas]);

  useEffect(() => {
    const suscripcion = Notifications.addNotificationReceivedListener((n) =>
      registrar(`RECIBIDO con la app abierta: ${n.request.content.title}`),
    );
    return () => suscripcion.remove();
  }, []);

  if (!__DEV__) {
    return <Redirect href="/" />;
  }

  async function ejecutar(nombre: string, accion: () => Promise<string | void>) {
    try {
      const resultado = await accion();
      registrar(resultado ? `${nombre}: ${resultado}` : `${nombre}: ok`);
    } catch (error) {
      registrar(`${nombre}: ERROR ${String(error)}`);
    }
  }

  const contar = async () =>
    (await Notifications.getAllScheduledNotificationsAsync()).length;

  const estado = () =>
    ejecutar('Estado', async () => {
      const permiso = await Notifications.getPermissionsAsync();
      let exacta = '';
      if (ES_ANDROID) {
        const alarma = await Notifications.getExactAlarmPermissionsAsync();
        exacta = ` · alarmas exactas: ${alarma.granted ? 'sí' : 'no'}`;
      }
      return `Expo Go: ${isRunningInExpoGo() ? 'sí' : 'no'} · ${Platform.OS} ${Platform.Version} · permiso: ${permiso.status} (canAskAgain ${permiso.canAskAgain})${exacta} · pendientes: ${await contar()}`;
    });

  const crearCanal = () =>
    ejecutar('Crear canal', async () => {
      if (!ES_ANDROID) {
        return 'solo Android';
      }
      await Notifications.setNotificationChannelAsync(CANAL, {
        name: 'Recordatorios',
        // eslint-disable-next-line import/namespace -- falso positivo: se reexporta con `export *`
        importance: Notifications.AndroidImportance.HIGH,
      });
    });

  const pedirPermiso = () =>
    ejecutar('Pedir permiso', async () => {
      const r = await Notifications.requestPermissionsAsync();
      return `status ${r.status}, granted ${r.granted}`;
    });

  const enSegundos = (segundos: number) =>
    ejecutar(`Programar en ${segundos} s`, async () => {
      await Notifications.scheduleNotificationAsync({
        content: { title: `Spike: ${segundos} s`, body: 'Aviso de prueba' },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: segundos,
          ...(ES_ANDROID ? { channelId: CANAL } : {}),
        },
      });
      return `debería llegar a las ${hora(new Date(Date.now() + segundos * 1000))}`;
    });

  const enMinutos = (minutos: number, exacta: boolean) =>
    ejecutar(`Programar en ${minutos} min${exacta ? ' (alarmClock)' : ''}`, async () => {
      const fecha = new Date(Date.now() + minutos * 60 * 1000);
      fecha.setSeconds(0, 0);
      await Notifications.scheduleNotificationAsync({
        content: {
          title: `Spike: ${minutos} min${exacta ? ' alarmClock' : ''}`,
          body: 'Bloquea el teléfono y mide el retraso',
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: fecha,
          ...(ES_ANDROID ? { channelId: CANAL } : {}),
          ...(ES_ANDROID && exacta ? { delivery: 'alarmClock' as const } : {}),
        },
      });
      return `fecha exacta pedida: ${hora(fecha)}`;
    });

  const ventana = (dias: number) =>
    ejecutar(`Ventana de ${dias} días`, async () => {
      await Notifications.cancelAllScheduledNotificationsAsync();
      const ahora = new Date();
      // La hora de los avisos es dentro de 3 minutos: así el aviso de hoy siempre se programa y
      // E (cuántos quedan) y F (cancelar el de hoy) se pueden leer sin importar la hora del día.
      const horaAviso = horaDeFecha(new Date(ahora.getTime() + 3 * 60 * 1000));
      const plan = planificarRecordatorios({
        hoy: fechaLocal(ahora),
        horaActual: horaDeFecha(ahora),
        hora: horaAviso,
        diasCumplidos: [],
        dias,
      });
      for (const r of plan) {
        const [h, m] = r.hora.split(':').map(Number);
        const [a, mes, d] = r.fecha.split('-').map(Number);
        await Notifications.scheduleNotificationAsync({
          identifier: r.id,
          content: { title: 'Spike: ventana', body: `Aviso del ${r.fecha}` },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: new Date(a, mes - 1, d, h, m, 0),
            ...(ES_ANDROID ? { channelId: CANAL } : {}),
          },
        });
      }
      const incluyeHoy = plan.some((r) => r.fecha === fechaLocal(ahora));
      return `pedidos ${plan.length} (aviso a las ${horaAviso}, hoy incluido: ${incluyeHoy ? 'sí' : 'no'}), quedaron pendientes ${await contar()}`;
    });

  const cancelarHoy = () =>
    ejecutar('Cancelar el de hoy', async () => {
      await Notifications.cancelScheduledNotificationAsync(
        idRecordatorio(fechaLocal()),
      );
      return `pendientes ahora: ${await contar()}`;
    });

  const verPendientes = () =>
    ejecutar('Ver pendientes', async () => {
      const todas = await Notifications.getAllScheduledNotificationsAsync();
      const ids = todas.map((n) => n.identifier).sort();
      return `${todas.length} · primera ${ids[0] ?? '—'} · última ${ids[ids.length - 1] ?? '—'}`;
    });

  const cancelarTodas = () =>
    ejecutar('Cancelar todas', async () => {
      await Notifications.cancelAllScheduledNotificationsAsync();
      return `pendientes ahora: ${await contar()}`;
    });

  const botones: [string, () => Promise<void>][] = [
    ['1. Ver estado', estado],
    ['2. Crear canal (Android)', crearCanal],
    ['3. Pedir permiso', pedirPermiso],
    ['4. Aviso en 30 s', () => enSegundos(30)],
    ['5. Aviso en 2 min (fecha exacta)', () => enMinutos(2, false)],
    ['6. Aviso en 2 min (alarmClock, Android)', () => enMinutos(2, true)],
    ['7. Ventana de 30 días', () => ventana(30)],
    ['8. Ventana de 64 días', () => ventana(64)],
    ['9. Ventana de 70 días', () => ventana(70)],
    ['10. Cancelar el de hoy', cancelarHoy],
    ['11. Ver pendientes', verPendientes],
    ['12. Cancelar todas', cancelarTodas],
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#ffffff' }}>
      <ScrollView contentContainerStyle={estilos.contenido}>
        <Text style={estilos.titulo}>Spike de notificaciones</Text>
        {botones.map(([texto, accion]) => (
          <Pressable key={texto} style={estilos.boton} onPress={accion}>
            <Text style={estilos.textoBoton}>{texto}</Text>
          </Pressable>
        ))}
        <Text style={estilos.titulo}>Registro (lo más nuevo, arriba)</Text>
        {lineas.map((linea, i) => (
          <Text key={`${i}-${linea}`} style={estilos.linea}>
            {linea}
          </Text>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  contenido: { padding: 16, gap: 8 },
  titulo: { fontSize: 18, fontWeight: '600', marginTop: 8 },
  boton: {
    borderWidth: 1,
    borderColor: '#9aa0a6',
    borderRadius: 10,
    padding: 12,
  },
  textoBoton: { fontSize: 15 },
  linea: { fontSize: 13, color: '#202124' },
});
