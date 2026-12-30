/***************************************************************
 * INGENIEROS DEL ESTADO
 * WIX VELO - PLATAFORMA DE TESTS
 * Backend: errores.web.js
 *
 * Lista de errores del opositor. Solo lectura. El repaso se crea
 * con crearTestRepasoIE (repaso.web.js), modalidad «errores».
 ***************************************************************/

import { Permissions, webMethod } from 'wix-web-module';
import { sbRpc } from 'backend/supabase';
import { obtenerMiembroIE } from 'backend/accesos';

const POR_PAGINA = 25;

export const obtenerErroresIE = webMethod(Permissions.SiteMember, async ({ tema, estado, offset } = {}) => {
  try {
    const { id } = await obtenerMiembroIE();
    const [lista, abiertos] = await Promise.all([
      sbRpc('ie_lista_errores', {
        p_wix_id: id,
        p_tema: /^\d{3}$/.test(String(tema || '')) ? String(tema) : null,
        p_estado: ['pendientes', 'corregidos'].includes(estado) ? estado : 'todos',
        p_limite: POR_PAGINA,
        p_offset: Math.max(0, Math.floor(Number(offset)) || 0)
      }),
      sbRpc('ie_historial', { p_wix_id: id, p_limite: 1, p_offset: 0, p_estado: 'en_curso' })
    ]);
    const t = ((abiertos && abiertos.tests) || [])[0];
    return { ...lista, enCurso: t ? { id: t.id } : null };
  } catch (error) {
    console.error('Lista de errores: ' + error.message);
    throw new Error('No se ha podido cargar la lista de errores.');
  }
});
