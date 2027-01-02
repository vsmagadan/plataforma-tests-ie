/***************************************************************
 * INGENIEROS DEL ESTADO · Controlador de <pantallas-ie>
 *
 * Une el elemento con los métodos web. Lo usan igual la página
 * Tests y la página Simulacros; cada una pasa sus funciones en `api`
 * y a dónde ir en `nav`. No importa nada de Wix, así que
 * también se prueba fuera (wix/preview).
 *
 * api: obtenerTest(id), guardar({testId,preguntaId,respuesta,revision}),
 *      finalizar(id), cancelar(id), incidencia({testId,preguntaId,motivo,comentario}),
 *      progreso(), historial({filtro,offset}), simulacros(),
 *      crearSimulacro({codigo,cronometro}), errores({tema,estado,offset}),
 *      repasar({temas,numero,correccion}),
 *      corregir({testId,preguntaId}): corrige una pregunta y la deja fija (opcional),
 *      extras(id): media del grupo, dificultad y fallos repetibles (opcional),
 *      repasarFallos({testId,correccion}): test nuevo con los fallos de otro;
 *        si no devuelve nada, la página ya se ha ido a otro sitio (opcional)
 * nav: salir(), simulacros(), tests(), arriba(),
 *      terminado(id): ese test ya no está a medias (opcional)
 ***************************************************************/

import { enlacesBoe } from 'public/enlaces-boe.js';

// Añade a cada explicación los enlaces al artículo citado.
const conEnlaces = (p) => (p.justificacion ? { ...p, enlaces: enlacesBoe(p.justificacion) } : p);

export function crearControlador(el, api, nav) {
  let datos = null;
  let ocupado = false;
  let enviando = null;
  let cancelando = false;
  const pendientes = new Map(); // última versión de cada respuesta sin guardar

  const estado = (v) => el.setAttribute('estado', v);
  const mostrar = (d) => {
    const clave = (x) => x && x.vista + (x.test ? x.test.id : '');
    const cambia = clave(d) !== clave(datos);
    datos = d;
    el.setAttribute('datos', JSON.stringify(d));
    estado('listo');
    if (cambia && nav.arriba) nav.arriba();
  };
  const mostrarTest = (t) => {
    if (t.estado === 'finalizado') {
      pendientes.clear();
      if (nav.terminado) nav.terminado(t.id);
    }
    const acabado = t.estado === 'finalizado';
    mostrar({ vista: acabado ? 'resultado' : 'test', test: { ...t, preguntas: (t.preguntas || []).map(conEnlaces) } });
    if (acabado && api.extras) cargarExtras(t.id);
  };
  // La nota se ve ya; los datos del grupo llegan después. Si fallan, la pantalla se queda como está.
  async function cargarExtras(id) {
    try {
      const extras = await api.extras(id);
      if (!extras || !datos || datos.vista !== 'resultado' || datos.test.id !== id) return;
      datos = { ...datos, extras };
      el.setAttribute('datos', JSON.stringify(datos));
    } catch (e) {
      console.error('[IE TESTS] extras: ' + (e && e.message));
    }
  }

  // Guarda de una en una y en orden. Si falla, la respuesta queda pendiente para reintentar.
  async function vaciar() {
    // Al entregar o cancelar manda el aviso de «procesando»: el botón sigue bloqueado mientras se guarda lo pendiente.
    if (!ocupado) estado('guardando');
    while (pendientes.size) {
      const [id, r] = pendientes.entries().next().value;
      let res;
      try {
        res = await api.guardar(r);
        if (!res || (!res.ok && !(res.finalizado && res.test))) throw new Error('respuesta no confirmada');
      } catch (e) {
        console.error('[IE TESTS] guardar: ' + (e && e.message));
        estado('sin-guardar:' + pendientes.size);
        return false;
      }
      if (pendientes.get(id) === r) pendientes.delete(id);
      if (res && res.finalizado && res.test) { mostrarTest(res.test); return true; }
    }
    if (!ocupado) estado('guardado');
    return true;
  }
  function guardarTodo() {
    if (!enviando) enviando = vaciar().finally(() => { enviando = null; });
    return enviando;
  }
  async function asegurarGuardado() {
    if (enviando) await enviando;
    return pendientes.size ? guardarTodo() : true;
  }

  async function hacer(mensaje, fn, espera) {
    if (ocupado) return;
    ocupado = true;
    estado(espera || 'procesando');
    try {
      await fn();
    } catch (e) {
      console.error('[IE TESTS] pantallas: ' + (e && e.message));
      // Solo la página sabe si es la cuenta la que no tiene acceso.
      estado(e && e.sinAcceso ? 'sin-acceso' : 'error:' + mensaje);
    } finally {
      ocupado = false;
    }
  }

  const abrir = (id) => hacer('No se ha podido abrir el test. Inténtalo de nuevo.', async () => mostrarTest(await api.obtenerTest(id)), 'cargando');
  const progreso = () => hacer('No se ha podido cargar tu progreso. Inténtalo de nuevo.', async () => mostrar({ vista: 'progreso', ...(await api.progreso()) }), 'cargando');
  const simulacros = () => hacer('No se han podido cargar los simulacros. Inténtalo de nuevo.', async () => mostrar({ vista: 'simulacros', ...(await api.simulacros()) }), 'cargando');

  const errores = (a = {}, espera) => hacer('No se ha podido cargar tu lista de errores. Inténtalo de nuevo.', async () => mostrar({ vista: 'errores', ...(await api.errores({ tema: a.tema || null, estado: a.estado || 'todos', offset: a.offset || 0 })) }), espera);

  async function entregar(testId) {
    await hacer('No se ha podido entregar. Tus respuestas siguen aquí: comprueba la conexión e inténtalo otra vez.', async () => {
      if (!(await asegurarGuardado())) throw new Error('respuestas sin guardar');
      if (datos.vista === 'resultado') return; // el servidor ya lo había cerrado por tiempo
      estado('procesando');
      mostrarTest(await api.finalizar(testId));
    });
  }

  // Corrección al momento. La pantalla tiene sus propias respuestas: solo se le manda la pregunta corregida.
  async function corregir(a) {
    await hacer('No se ha podido corregir. Tu respuesta sigue aquí: comprueba la conexión e inténtalo otra vez.', async () => {
      if (!(await asegurarGuardado())) throw new Error('respuestas sin guardar');
      if (!datos || datos.vista !== 'test') return;
      const p = await api.corregir({ testId: a.testId, preguntaId: a.preguntaId });
      if (!p || !p.corregida) throw new Error('corrección no confirmada');
      estado('corregida:' + JSON.stringify(conEnlaces(p)));
    });
  }

  // Borra el test en el servidor y vuelve al inicio. Si falla, el test sigue como estaba.
  async function cancelar(testId) {
    if (ocupado) return;
    let hecho = false;
    cancelando = true;
    await hacer('No se ha podido cancelar. El test sigue a medias: comprueba la conexión e inténtalo otra vez.', async () => {
      if (enviando) await enviando;
      if (datos.vista !== 'test') return; // el servidor ya lo había cerrado por tiempo
      estado('procesando');
      const r = await api.cancelar(testId);
      if (r && r.finalizado && r.test) { mostrarTest(r.test); return; }
      if (!r || !r.ok) throw new Error('cancelación no confirmada');
      pendientes.clear();
      datos = null;
      estado('cancelado');
      if (nav.terminado) nav.terminado(testId);
      hecho = true;
    });
    cancelando = false;
    if (hecho) await nav.salir();
  }

  // Se acabó el tiempo: se pide el resultado y, si falla la red, se reintenta solo.
  async function vencer(testId) {
    if (!datos || datos.vista !== 'test' || datos.test.id !== testId) return;
    let ok = false;
    await hacer('Se ha acabado el tiempo. Estamos intentando cargar tu nota; no cierres la página.', async () => {
      await asegurarGuardado();
      if (datos.vista !== 'resultado') mostrarTest(await api.obtenerTest(testId));
      ok = true;
    });
    if (!ok) setTimeout(() => vencer(testId), 5000);
  }

  async function accion(event) {
    const a = (event && event.detail) || {};
    switch (a.tipo) {
      case 'responder':
        if (cancelando) return;
        pendientes.set(a.preguntaId, { testId: a.testId, preguntaId: a.preguntaId, respuesta: a.respuesta, revision: a.revision });
        return guardarTodo();
      case 'reintentar': return guardarTodo();
      case 'entregar': return entregar(a.testId);
      case 'cancelar': return cancelar(a.testId);
      // El servidor cierra el simulacro vencido al pedirlo; no depende del reloj del navegador.
      case 'tiempo': return vencer(a.testId);
      case 'abrir': return abrir(a.testId);
      case 'progreso': return progreso();
      case 'errores': return errores(a, datos && datos.vista === 'errores' ? 'procesando' : 'cargando');
      case 'repasar': return hacer('No se ha podido crear el repaso. Inténtalo de nuevo.', async () => mostrarTest(await api.repasar({ temas: a.temas, numero: a.numero, correccion: a.correccion })));
      case 'corregir': return corregir(a);
      case 'repasar-fallos': return hacer('No se ha podido crear el repaso. Inténtalo de nuevo.', async () => { const t = await api.repasarFallos({ testId: a.testId, correccion: a.correccion }); if (t) mostrarTest(t); });
      case 'historial': return hacer('No se ha podido cargar el historial. Inténtalo de nuevo.', async () => mostrar({ ...datos, historial: { ...(await api.historial({ filtro: a.filtro, offset: a.offset })), filtro: a.filtro } }));
      case 'incidencia': return hacer('No se ha podido enviar el aviso. Inténtalo de nuevo.', async () => { await api.incidencia(a); estado('incidencia-ok:' + a.preguntaId); });
      case 'crear-simulacro': return hacer('No se ha podido crear el simulacro. Inténtalo de nuevo.', async () => mostrarTest(await api.crearSimulacro({ codigo: a.codigo, cronometro: a.cronometro })));
      case 'simulacros': return nav.simulacros();
      case 'tests': return nav.tests();
      case 'salir':
        if (datos && datos.vista === 'test' && !(await asegurarGuardado())) return;
        return nav.salir();
      default:
    }
  }

  return { accion, abrir, progreso, errores: () => errores({}, 'cargando'), simulacros, mostrarTest, estado, abierto: () => Boolean(datos) };
}
