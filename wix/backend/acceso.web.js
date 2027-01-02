/***************************************************************
 * INGENIEROS DEL ESTADO
 * WIX VELO - PLATAFORMA DE TESTS
 * Backend: acceso.web.js
 *
 * Las páginas lo llaman cuando algo no ha cargado, para saber si es
 * porque la cuenta no tiene acceso o por otro fallo. Solo lectura.
 ***************************************************************/

import { Permissions, webMethod } from 'wix-web-module';
import { sbRpc } from 'backend/supabase';
import { obtenerMiembroIE } from 'backend/accesos';

// true: la cuenta no tiene acceso. false: lo tiene, o no se ha podido saber.
export const sinAccesoIE = webMethod(Permissions.SiteMember, async () => {
  let id;
  try {
    ({ id } = await obtenerMiembroIE());
  } catch (error) {
    // Cuenta de Wix pendiente de aprobar o bloqueada.
    return /no autorizada\. Estado: (?!NO INFORMADO|UNKNOWN)/.test(error.message);
  }
  try {
    await sbRpc('ie_alumno_autorizado', { p_wix_id: id });
    return false;
  } catch (error) {
    // La función solo responde 400 cuando el alumno no tiene acceso activo;
    // los cortes y las credenciales dan otros códigos.
    return /Supabase: 400$/.test(error.message);
  }
});
