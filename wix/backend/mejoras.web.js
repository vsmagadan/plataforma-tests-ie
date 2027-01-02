/***************************************************************
 * INGENIEROS DEL ESTADO
 * WIX VELO - PLATAFORMA DE TESTS
 * Backend: mejoras.web.js
 *
 * «Tu test de hoy», dudosas y en blanco, las más falladas, repaso de
 * los fallos de un test, corrección al momento y datos del grupo.
 * Necesita supabase/migrations/20270102090000_mejoras_de_otras_plataformas.sql.
 ***************************************************************/

import { Permissions, webMethod } from 'wix-web-module';
import { sbRpc } from 'backend/supabase';
import { obtenerMiembroIE } from 'backend/accesos';

async function llamar(nombre, parametros, mensaje) {
  try {
    const { id } = await obtenerMiembroIE();
    return await sbRpc(nombre, { p_wix_id: id, ...parametros });
  } catch (error) {
    console.error(nombre + ': ' + error.message);
    throw new Error(mensaje);
  }
}

// modalidad: 'hoy' | 'dudosas' | 'mas_falladas' | 'fallos_test' (con testOrigen).
// La misma solicitud devuelve siempre el mismo test.
export const crearTestEspecialIE = webMethod(Permissions.SiteMember, ({ modalidad, temas, numero, testOrigen, solicitudId } = {}) =>
  llamar('ie_crear_test_especial', {
    p_modalidad: String(modalidad || ''),
    p_temas: (Array.isArray(temas) ? temas : []).map(String).filter((t) => /^\d{3}$/.test(t)),
    p_numero: Number.isInteger(Number(numero)) && Number(numero) > 0 ? Number(numero) : null,
    p_test_origen: testOrigen ? String(testOrigen) : null,
    p_solicitud_id: String(solicitudId || '')
  }, 'No se ha podido crear el test.'));

// Justo después de crear el test y antes de contestar nada.
export const activarCorreccionIE = webMethod(Permissions.SiteMember, (testId) =>
  llamar('ie_activar_correccion', { p_test_id: String(testId || '') }, 'No se ha podido activar la corrección al momento.'));

export const corregirPreguntaIE = webMethod(Permissions.SiteMember, (testId, preguntaId) =>
  llamar('ie_corregir_pregunta', { p_test_id: String(testId || ''), p_pregunta_id: String(preguntaId || '') }, 'No se ha podido corregir la pregunta.'));

export const obtenerExtrasIE = webMethod(Permissions.SiteMember, (testId) =>
  llamar('ie_extras_test', { p_test_id: String(testId || '') }, 'No se han podido cargar los datos del grupo.'));
