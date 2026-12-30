/***************************************************************
 * INGENIEROS DEL ESTADO
 * WIX VELO - PLATAFORMA DE TESTS
 * Backend: cancelar.web.js
 *
 * Cancela un test o simulacro a medias: lo borra sin guardar nada.
 * Si ya estaba terminado, no lo toca y devuelve su resultado.
 ***************************************************************/

import { Permissions, webMethod } from 'wix-web-module';
import { sbRpc } from 'backend/supabase';
import { obtenerMiembroIE } from 'backend/accesos';

export const cancelarTestIE = webMethod(Permissions.SiteMember, async (testId) => {
  try {
    const { id } = await obtenerMiembroIE();
    return await sbRpc('ie_cancelar_test', { p_wix_id: id, p_test_id: String(testId || '') });
  } catch (error) {
    console.error('Cancelar test: ' + error.message);
    throw new Error('No se ha podido cancelar el test.');
  }
});
