/***************************************************************
 * INGENIEROS DEL ESTADO
 * Página Tests (/test) · public/pages/xwqoi.js
 *
 * Dos estados de #boxTests: «inicio» (#panelOpositor) y «pantallas»
 * (#pantallasTest). Los estados antiguos (configuracion, realizacion
 * y resultados) siguen en la página, pero ya no se usan.
 ***************************************************************/

import { crearTestIE, obtenerTestIE, guardarRespuestaIE, finalizarTestIE } from 'backend/tests.web';
import { crearTestRepasoIE } from 'backend/repaso.web';
import { cancelarTestIE } from 'backend/cancelar.web';
import { obtenerErroresIE } from 'backend/errores.web';
import { obtenerHistorialIE, obtenerEstadisticasIE, obtenerEstadisticasTemasIE, obtenerEvolucionIE } from 'backend/estadisticas.web';
import { comunicarIncidenciaIE, obtenerMisIncidenciasIE } from 'backend/incidencias.web';
import { obtenerPanelIE } from 'backend/panel.web';
import { sinAccesoIE } from 'backend/acceso.web';
import { crearTestEspecialIE, activarCorreccionIE, corregirPreguntaIE, obtenerExtrasIE } from 'backend/mejoras.web';
import { crearControlador } from 'public/pantallas-controlador.js';
import { session } from 'wix-storage-frontend';
import wixLocation from 'wix-location-frontend';
import wixWindow from 'wix-window-frontend';

let ocupado = false;
let cargas = 0;
let pantallas;
let datosPanel = null; // los últimos que se pintaron en el panel

const uuid = () => 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
  const r = Math.floor(Math.random() * 16);
  return (c === 'x' ? r : (r & 3) | 8).toString(16);
});
const estado = (v) => $w('#boxTests').changeState(v);
const arriba = () => { wixWindow.scrollTo(0, 0, { scrollAnimation: false }); };

const historial = ({ filtro = 'todos', offset = 0 } = {}) => obtenerHistorialIE({ limite: 20, offset, estado: filtro });

const api = {
  obtenerTest: obtenerTestIE,
  guardar: (r) => guardarRespuestaIE(r.testId, r.preguntaId, r.respuesta, r.revision),
  finalizar: finalizarTestIE,
  cancelar: cancelarTestIE,
  incidencia: (a) => comunicarIncidenciaIE({ testId: a.testId, preguntaId: a.preguntaId, tipo: a.motivo, comentario: a.comentario }),
  historial,
  errores: obtenerErroresIE,
  repasar: (a) => crear({ modalidad: 'errores', temas: a.temas, numero: a.numero, correccion: a.correccion }),
  repasarFallos: (a) => crear({ modalidad: 'fallos_test', temas: [], numero: 0, origen: a.testId, correccion: a.correccion }),
  corregir: (a) => corregirPreguntaIE(a.testId, a.preguntaId),
  extras: obtenerExtrasIE,
  async progreso() {
    const [estadisticas, temas, evolucion, h, avisos] = await Promise.all([
      obtenerEstadisticasIE(), obtenerEstadisticasTemasIE(), obtenerEvolucionIE(90), historial(), obtenerMisIncidenciasIE({ limite: 50 })
    ]);
    return { estadisticas, temas, evolucion, historial: { ...h, filtro: 'todos' }, incidencias: avisos.incidencias };
  }
};

async function mostrarInicio() {
  const carga = ++cargas;
  const p = $w('#panelOpositor');
  p.setAttribute('estado', 'cargando');
  await estado('inicio');
  arriba();
  try {
    const datos = await obtenerPanelIE();
    if (carga !== cargas) return; // hay otra carga más reciente
    datosPanel = datos;
    p.setAttribute('datos', JSON.stringify(datos));
    p.setAttribute('estado', 'listo');
  } catch (e) {
    console.error('[IE TESTS] panel: ' + (e && e.message));
    const sinAcceso = await sinAccesoIE().catch(() => false);
    if (carga !== cargas) return;
    p.setAttribute('estado', sinAcceso ? 'sin-acceso' : 'error:No hemos podido cargar tus tests. Comprueba que has entrado con tu cuenta de opositor y vuelve a cargar la página.');
  }
}

const ESPECIALES = ['hoy', 'dudosas', 'mas_falladas', 'fallos_test'];

async function crear(a) {
  // El panel llama "ordinario" a lo que el backend llama "normal".
  const modalidad = a.modalidad === 'ordinario' ? 'normal' : a.modalidad;
  const datos = { temas: a.temas || [], numero: Number(a.numero), penalizacion: 0.3333, modalidad };
  // Si se repite la petición, el servidor devuelve el mismo test en vez de duplicarlo.
  const firma = JSON.stringify({ ...datos, origen: a.origen, correccion: a.correccion });
  let solicitud = session.getItem('ieSolicitudTest');
  if (!solicitud || session.getItem('ieConfigTest') !== firma) {
    solicitud = uuid();
    session.setItem('ieConfigTest', firma);
    session.setItem('ieSolicitudTest', solicitud);
  }
  let t;
  if (ESPECIALES.includes(modalidad)) t = await crearTestEspecialIE({ modalidad, temas: datos.temas, numero: datos.numero, testOrigen: a.origen, solicitudId: solicitud });
  else t = await (modalidad === 'normal' ? crearTestIE : crearTestRepasoIE)({ ...datos, solicitudId: solicitud });
  // Si falla aquí, al repetir se recupera el mismo test y se vuelve a intentar.
  if (a.correccion === 'momento') t = await activarCorreccionIE(t.id);
  session.removeItem('ieSolicitudTest');
  return t;
}

async function accionPanel(event) {
  const a = event.detail || {};
  if (a.tipo === 'simulacros') { wixLocation.to('/simulacros'); return; }
  if (ocupado) return;
  ocupado = true;
  try {
    if (a.tipo === 'historial') { await estado('pantallas'); await pantallas.progreso(); return; }
    if (a.tipo === 'errores') { await estado('pantallas'); await pantallas.errores(); return; }
    const t = a.tipo === 'crear' ? await crear(a) : await obtenerTestIE(a.testId);
    pantallas.mostrarTest(t);
    await estado('pantallas');
    arriba();
  } catch (e) {
    console.error('[IE TESTS] ' + a.tipo + ': ' + (e && e.message));
    $w('#panelOpositor').setAttribute('estado', 'error:' + (a.tipo === 'crear' ? 'No se ha podido crear el test. Inténtalo de nuevo.' : 'No se ha podido abrir. Inténtalo de nuevo.'));
  } finally {
    ocupado = false;
  }
}

$w.onReady(function () {
  pantallas = crearControlador($w('#pantallasTest'), api, {
    salir: mostrarInicio,
    tests: mostrarInicio,
    simulacros: () => wixLocation.to('/simulacros'),
    // El panel tarda en recargarse: el aviso del test a medias se quita ya. Se cambian los datos y no el
    // «estado», porque Wix quita el panel de la página durante el test y solo conserva el último valor.
    terminado: (id) => {
      if (!datosPanel || !datosPanel.enCurso || datosPanel.enCurso.id !== id) return;
      datosPanel = { ...datosPanel, enCurso: null };
      $w('#panelOpositor').setAttribute('datos', JSON.stringify(datosPanel));
    },
    arriba
  });
  $w('#panelOpositor').on('accion', accionPanel);
  $w('#pantallasTest').on('accion', pantallas.accion);
  // Sin await: Wix no pinta la página hasta que acaba onReady, y changeState() espera a que esté pintada.
  // /test?abrir=<id>: viene de «Repasar los fallos» de un simulacro.
  const abrir = wixLocation.query.abrir;
  if (/^[0-9a-f-]{36}$/i.test(abrir || '')) {
    wixLocation.queryParams.remove(['abrir']);
    accionPanel({ detail: { tipo: 'continuar', testId: abrir } }).then(() => { if (!pantallas.abierto()) mostrarInicio(); });
  } else mostrarInicio();
});
