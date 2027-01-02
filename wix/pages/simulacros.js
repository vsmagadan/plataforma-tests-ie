/***************************************************************
 * INGENIEROS DEL ESTADO
 * Página Simulacros (/simulacros) · public/pages/zf7k0.js
 *
 * Todo ocurre en el estado «pantallas» de #boxSimulacros, dentro de
 * #pantallasSim. Los estados antiguos siguen en la página sin uso.
 ***************************************************************/

import { obtenerCatalogoSimulacrosIE, crearSimulacroIE, obtenerSimulacroIE, guardarRespuestaSimulacroIE, finalizarSimulacroIE } from 'backend/simulacros.web';
import { cancelarTestIE } from 'backend/cancelar.web';
import { obtenerHistorialIE } from 'backend/estadisticas.web';
import { comunicarIncidenciaIE } from 'backend/incidencias.web';
import { sinAccesoIE } from 'backend/acceso.web';
import { crearTestEspecialIE, activarCorreccionIE, obtenerExtrasIE } from 'backend/mejoras.web';
import { crearControlador } from 'public/pantallas-controlador.js';
import { local } from 'wix-storage-frontend';
import wixLocation from 'wix-location-frontend';
import wixWindow from 'wix-window-frontend';

const SOLICITUD = 'IE_SIMULACRO_SOLICITUD';
let pantallas;

const uuid = () => 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
  const r = Math.floor(Math.random() * 16);
  return (c === 'x' ? r : (r & 3) | 8).toString(16);
});

// Petición a medias de este navegador: se repite con el mismo identificador para no duplicar el simulacro.
function solicitudPara(modelo, cronometro) {
  try {
    const s = JSON.parse(local.getItem(SOLICITUD) || 'null');
    if (s && s.solicitudId && s.modelo === modelo && (s.cronometro !== false) === cronometro) return { ...s, cronometro };
  } catch (e) { /* se crea una nueva */ }
  const s = { modelo, solicitudId: uuid(), cronometro };
  local.setItem(SOLICITUD, JSON.stringify(s));
  return s;
}

// Si falla la red y se repite, se pide el mismo repaso y no otro.
let repaso = null;
function solicitudRepaso(testId) {
  if (!repaso || repaso.testId !== testId) repaso = { testId, id: uuid() };
  return repaso.id;
}

const api = {
  obtenerTest: obtenerSimulacroIE,
  guardar: (r) => guardarRespuestaSimulacroIE(r.testId, r.preguntaId, r.respuesta, r.revision),
  finalizar: finalizarSimulacroIE,
  cancelar: cancelarTestIE,
  incidencia: (a) => comunicarIncidenciaIE({ testId: a.testId, preguntaId: a.preguntaId, tipo: a.motivo, comentario: a.comentario }),
  async simulacros() {
    let simulacros, h;
    try {
      [simulacros, h] = await Promise.all([obtenerCatalogoSimulacrosIE(), obtenerHistorialIE({ limite: 20, offset: 0, estado: 'en_curso' })]);
    } catch (e) {
      if (await sinAccesoIE().catch(() => false)) throw Object.assign(new Error('cuenta sin acceso'), { sinAcceso: true });
      throw e;
    }
    const enCurso = h.tests.find((t) => t.es_simulacro) || h.tests[0] || null;
    return { simulacros, enCurso };
  },
  async crearSimulacro({ codigo, cronometro }) {
    const t = await crearSimulacroIE(solicitudPara(codigo, cronometro !== false));
    local.removeItem(SOLICITUD);
    return t;
  },
  extras: obtenerExtrasIE,
  // El repaso de los fallos es un test normal: se hace en /test.
  async repasarFallos({ testId, correccion }) {
    const t = await crearTestEspecialIE({ modalidad: 'fallos_test', testOrigen: testId, solicitudId: solicitudRepaso(testId) });
    if (correccion === 'momento') await activarCorreccionIE(t.id);
    repaso = null;
    wixLocation.to('/test?abrir=' + t.id);
  }
};

async function accion(event) {
  const a = event.detail || {};
  // «Mi progreso» y los tests ordinarios viven en /test.
  if (a.tipo === 'progreso') { wixLocation.to('/test'); return; }
  if (a.tipo === 'abrir' && a.esSimulacro === false) { wixLocation.to('/test'); return; }
  await pantallas.accion(event);
}

$w.onReady(function () {
  $w('#txtEstadoSim').collapse();
  pantallas = crearControlador($w('#pantallasSim'), api, {
    salir: () => pantallas.simulacros(),
    simulacros: () => pantallas.simulacros(),
    tests: () => wixLocation.to('/test'),
    arriba: () => { wixWindow.scrollTo(0, 0, { scrollAnimation: false }); }
  });
  $w('#pantallasSim').on('accion', accion);
  // Sin await: ver la nota de la página Tests.
  $w('#boxSimulacros').changeState('pantallas');
  pantallas.simulacros();
});
