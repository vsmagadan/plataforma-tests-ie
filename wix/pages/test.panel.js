/***************************************************************
 * INGENIEROS DEL ESTADO
 * Página Tests (/test) · integración del panel de inicio
 *
 * Cambios sobre el código actual de la página (copiado del editor
 * el 19/12/2026). Son cuatro pasos; todo lo demás se queda igual.
 * El panel usa las funciones que ya tiene la página: abrir(),
 * panel(), crearTestIE, crearTestRepasoIE y obtenerTestIE.
 ***************************************************************/


/* PASO 1 · Añadir estas dos líneas a los import del principio. */

import { obtenerPanelIE } from 'backend/panel.web';
import wixLocation from 'wix-location-frontend';


/* PASO 2 · Añadir estas funciones (por ejemplo, justo antes de $w.onReady). */

async function mostrarInicio() {
  await estado('inicio');
  actual = null;
  const p = $w('#panelOpositor');
  p.setAttribute('estado', 'cargando');
  try {
    p.setAttribute('datos', JSON.stringify(await obtenerPanelIE()));
    p.setAttribute('estado', 'listo');
  } catch (e) {
    console.error('[IE TESTS] panel: ' + (e && e.message));
    p.setAttribute('estado', 'error:No hemos podido cargar tu panel. Vuelve a cargar la página.');
  }
}

async function crearDesdePanel(a) {
  // El panel llama "ordinario" a lo que la página llama "normal".
  const modalidad = a.modalidad === 'ordinario' ? 'normal' : a.modalidad;
  const datos = { temas: a.temas || [], numero: Number(a.numero), penalizacion: 0.3333, modalidad };
  // Misma idempotencia que comenzar(): si se repite la petición, no se crea un test duplicado.
  const firma = JSON.stringify(datos);
  let solicitud = session.getItem('ieSolicitudTest');
  if (!solicitud || session.getItem('ieConfigTest') !== firma) {
    solicitud = uuid();
    session.setItem('ieConfigTest', firma);
    session.setItem('ieSolicitudTest', solicitud);
  }
  const crear = modalidad === 'normal' ? crearTestIE : crearTestRepasoIE;
  const t = await crear({ ...datos, solicitudId: solicitud });
  await abrir(t);
  session.removeItem('ieSolicitudTest');
}

async function accionPanel(event) {
  const a = event.detail || {};
  if (a.tipo === 'simulacros') return wixLocation.to('/simulacros');
  if (ocupado) return;
  ocupado = true;
  try {
    if (a.tipo === 'crear') await crearDesdePanel(a);
    else if (a.tipo === 'continuar' || a.tipo === 'revisar') await abrir(await obtenerTestIE(a.testId));
    else if (a.tipo === 'historial') await panel();
  } catch (e) {
    $w('#panelOpositor').setAttribute('estado',
      'error:' + (a.tipo === 'crear' ? 'No se ha podido crear el test. Inténtalo de nuevo.' : 'No se ha podido abrir el test. Inténtalo de nuevo.'));
  } finally {
    ocupado = false;
    controles();
  }
}


/* PASO 3 · En controles(), añadir esta línea como primera instrucción:

     if (vista === 'inicio') return;

   Y en ejecutar(), como primera línea del catch, para que el fallo salga en
   la consola (antes se perdía):

     console.error('[IE TESTS] '+vista+': '+(e&&e.message));
*/


/* PASO 4 · Que la página empiece (y vuelva tras "Nuevo test") en el panel.

   En $w.onReady, sustituir:
       $w('#btnNuevoTest').onClick(()=>ejecutar(inicio));
       ...
       await ejecutar(inicio);
   por:
       $w('#btnNuevoTest').onClick(()=>ejecutar(async()=>{await inicio();await mostrarInicio();}));
       $w('#panelOpositor').on('accion', accionPanel);
       ...
       ejecutar(async()=>{await inicio();await mostrarInicio();});   // SIN await

   Ojo con ese await: Wix no pinta la página hasta que termina onReady, y
   changeState('inicio') espera a que la página esté pintada. Con await se
   esperan el uno al otro y la página se queda en blanco.

   inicio() se sigue llamando porque carga el catálogo y activa el acceso
   (accesoIE) que necesitan las pantallas de realización y resultados.
   El estado "configuracion" con la lista de temas sigue existiendo, por si
   se quiere volver a él.
*/
