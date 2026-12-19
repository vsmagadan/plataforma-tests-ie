// Código para la página Tests (/test): muestra el panel de inicio del opositor.
//
// Requisitos en el Editor de Wix (ver docs/panel-opositor.md):
//   - Un elemento personalizado con ID #panelOpositor, etiqueta "panel-opositor",
//     origen: public/custom-elements/panel-opositor.js
//   - El panel va en un estado nuevo "inicio" de #boxTests (o encima de la caja).
//
// Este bloque se añade al código que ya tiene la página. Las funciones marcadas
// con "ENGANCHE" deben llamar a las que la página ya usa para mostrar un test.

import { obtenerPanelIE, crearTestDesdePanelIE, abrirTestDesdePanelIE } from 'backend/panel.web';
import wixLocation from 'wix-location-frontend';

const panel = () => $w('#panelOpositor');

export async function cargarPanel() {
  panel().setAttribute('estado', 'cargando');
  try {
    const datos = await obtenerPanelIE();
    panel().setAttribute('datos', JSON.stringify(datos));
    panel().setAttribute('estado', 'listo');
  } catch (e) {
    panel().setAttribute('estado', 'error:No hemos podido cargar tu panel. Recarga la página o avisa a coordinación.');
    console.error('Panel opositor', e);
  }
}

function mensajeError(e) {
  const texto = String((e && e.message) || '');
  // Mensajes de Supabase que el alumno puede entender; el resto, genérico.
  if (/No existen preguntas|insuficientes|Tema no autorizado|en curso/i.test(texto)) return texto;
  return 'No se ha podido crear el test. Inténtalo de nuevo.';
}

async function manejarAccion(event) {
  const a = event.detail || {};
  try {
    if (a.tipo === 'crear') {
      const test = await crearTestDesdePanelIE({ modalidad: a.modalidad, temas: a.temas, numero: a.numero });
      mostrarTest(test);
    } else if (a.tipo === 'continuar') {
      mostrarTest(await abrirTestDesdePanelIE(a.testId));
    } else if (a.tipo === 'revisar') {
      mostrarResultados(a.testId);
    } else if (a.tipo === 'simulacros') {
      wixLocation.to('/simulacros');
    } else if (a.tipo === 'historial') {
      mostrarHistorial();
    }
  } catch (e) {
    console.error('Panel opositor', a, e);
    panel().setAttribute('estado', 'error:' + mensajeError(e));
  }
}

// ENGANCHE: pasa el test (formato de ie_obtener_test) a la función que hoy pinta
// el estado "realizacion" de #boxTests, y cambia a ese estado.
function mostrarTest(test) {
  // p. ej.: iniciarRealizacion(test); $w('#boxTests').changeState('realizacion');
  throw new Error('Falta enlazar mostrarTest con la página');
}

// ENGANCHE: abre la corrección de un test terminado (estado "resultados").
function mostrarResultados(testId) {
  // p. ej.: cargarResultados(testId); $w('#boxTests').changeState('resultados');
}

// ENGANCHE: muestra el historial completo que ya existe en la página.
function mostrarHistorial() {
}

$w.onReady(() => {
  panel().on('accion', manejarAccion);
  cargarPanel();
  // Al terminar un test, llamar a cargarPanel() y volver al estado "inicio"
  // para que el mapa y las notas se actualicen.
});
