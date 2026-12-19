// Métodos web del panel de inicio del opositor (/test).
// Solo lectura sobre Supabase, salvo crearTestDesdePanelIE, que usa las mismas
// funciones que ya crean tests hoy (ie_crear_test e ie_crear_test_repaso).
//
// Depende de los módulos que ya existen en el sitio:
//   backend/supabase.js  -> sbRpc(nombreFuncion, parametros)
// Si sbRpc tiene otra firma, basta con adaptar la función rpc() de abajo.

import { Permissions, webMethod } from 'wix-web-module';
import { currentMember } from 'wix-members-backend';
import { sbRpc } from 'backend/supabase';

const MODALIDADES_REPASO = ['errores', 'nunca_acertadas', 'nuevas', 'vistas'];
const TZ = 'Europe/Madrid';

function rpc(nombre, parametros) {
  return sbRpc(nombre, parametros);
}

async function miembro() {
  const m = await currentMember.getMember({ fieldsets: ['FULL'] });
  if (!m || !m._id) throw new Error('Inicia sesión para ver tu panel.');
  const nombre = (m.contactDetails && m.contactDetails.firstName) || (m.profile && m.profile.nickname) || '';
  return { wixId: m._id, nombre: String(nombre).split(' ')[0] };
}

function fechaCorta(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', timeZone: TZ });
}

function fechaRelativa(iso) {
  if (!iso) return '';
  const f = new Date(iso);
  const dia = (x) => x.toLocaleDateString('es-ES', { timeZone: TZ });
  const hoy = new Date();
  const ayer = new Date(hoy.getTime() - 86400000);
  const hora = f.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', timeZone: TZ });
  if (dia(f) === dia(hoy)) return 'Hoy, ' + hora;
  if (dia(f) === dia(ayer)) return 'Ayer, ' + hora;
  return fechaCorta(iso) + ', ' + hora;
}

function nombreTipo(t) {
  const c = t.configuracion || {};
  if (t.es_simulacro) return 'Simulacro';
  if (c.modo === 'repaso') {
    return {
      errores: 'Repaso de errores',
      nunca_acertadas: 'Nunca acertadas',
      nuevas: 'Preguntas nuevas',
      vistas: 'Preguntas ya vistas'
    }[c.modalidad] || 'Repaso';
  }
  return t.tipo === 'monotema' ? 'Monotema' : 'Multitema';
}

function temasDe(t) {
  const c = t.configuracion || {};
  return Array.isArray(c.temas) ? c.temas.map(String) : [];
}

function notaTexto(t) {
  if (t.es_simulacro && t.nota_simulacro != null) {
    return Number(t.nota_simulacro).toLocaleString('es-ES', { maximumFractionDigits: 2 }) + ' / 20';
  }
  if (t.nota_sobre_10 == null) return '–';
  return Number(t.nota_sobre_10).toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

// Días seguidos con algún test terminado, contando hasta hoy o hasta ayer.
function racha(evolucion) {
  const dias = new Set((evolucion || []).filter((d) => Number(d.tests) > 0).map((d) => String(d.fecha).slice(0, 10)));
  const clave = (x) => x.toLocaleDateString('sv-SE', { timeZone: TZ });
  let cursor = new Date();
  if (!dias.has(clave(cursor))) cursor = new Date(cursor.getTime() - 86400000);
  let n = 0;
  while (dias.has(clave(cursor))) {
    n++;
    cursor = new Date(cursor.getTime() - 86400000);
  }
  return n;
}

export const obtenerPanelIE = webMethod(Permissions.SiteMember, async () => {
  const { wixId, nombre } = await miembro();
  const p = { p_wix_id: wixId };

  const [catalogo, repaso, estTemas, estadisticas, evolucion, enCurso, terminados, simulacros] = await Promise.all([
    rpc('ie_catalogo', p),
    rpc('ie_catalogo_repaso', p),
    rpc('ie_estadisticas_temas', p),
    rpc('ie_estadisticas', p),
    rpc('ie_evolucion', { p_wix_id: wixId, p_dias: 90 }),
    rpc('ie_historial', { p_wix_id: wixId, p_limite: 1, p_offset: 0, p_estado: 'en_curso' }),
    rpc('ie_historial', { p_wix_id: wixId, p_limite: 10, p_offset: 0, p_estado: 'finalizado' }),
    rpc('ie_catalogo_simulacros', p).catch(() => [])
  ]);

  const permitidos = new Map((catalogo || []).map((t) => [String(t.codigo), t]));
  const repasoPorTema = new Map(((repaso && repaso.temas) || []).map((t) => [String(t.tema), t]));

  const temas = (estTemas || []).map((t) => {
    const codigo = String(t.tema);
    const cat = permitidos.get(codigo);
    const rp = repasoPorTema.get(codigo) || {};
    const intentos = Number(t.intentos) || 0;
    return {
      codigo,
      nombre: t.nombre,
      bloque: t.bloque,
      permitido: Boolean(cat),
      preguntas: cat ? Number(cat.preguntas) : 0,
      dominio: intentos > 0 && t.porcentaje_aciertos != null ? Number(t.porcentaje_aciertos) : null,
      cobertura: t.cobertura == null ? null : Number(t.cobertura),
      errores_pendientes: Number(rp.errores_pendientes) || 0,
      nunca_acertadas: Number(rp.nunca_acertadas) || 0,
      nuevas: Number(rp.nuevas) || 0
    };
  });

  const ultimos = ((terminados && terminados.tests) || []).filter((t) => !t.es_simulacro);
  const notas = ultimos.map((t) => t.nota_sobre_10).filter((v) => v != null).map(Number).reverse();
  const notaMedia = notas.length ? notas.reduce((s, v) => s + v, 0) / notas.length : null;

  const actual = ((enCurso && enCurso.tests) || [])[0];
  const temasActual = actual ? temasDe(actual) : [];
  const enCursoDatos = actual ? {
    id: actual.id,
    titulo: (actual.es_simulacro ? 'Simulacro' : nombreTipo(actual)) +
      (temasActual.length ? ' · ' + (temasActual.length > 4 ? temasActual.length + ' temas' : 'temas ' + temasActual.join(', ')) : '') +
      ' · ' + actual.numero_preguntas + ' preguntas',
    respondidas: Number(actual.respondidas) || 0,
    total: Number(actual.numero_preguntas) || 0,
    fechaTexto: fechaRelativa(actual.fecha_inicio),
    esSimulacro: Boolean(actual.es_simulacro)
  } : null;

  const sim = (simulacros || []).find((s) => s.disponible);

  return {
    nombre,
    enCurso: enCursoDatos,
    repaso: {
      errores_pendientes: Number(repaso && repaso.errores_pendientes) || 0,
      nunca_acertadas: Number(repaso && repaso.nunca_acertadas) || 0,
      nuevas: Number(repaso && repaso.nuevas) || 0
    },
    simulacro: sim ? { codigo: sim.codigo, nombre: sim.nombre, preguntas: sim.numero_preguntas, minutos: Math.round(sim.tiempo_segundos / 60) } : null,
    temas,
    stats: {
      nota_media: notaMedia,
      porcentaje_aciertos: estadisticas ? estadisticas.porcentaje_aciertos_total ?? estadisticas.porcentaje_aciertos : null,
      preguntas_respondidas: estadisticas ? estadisticas.preguntas_respondidas : null,
      racha: racha(evolucion)
    },
    notas,
    historial: ((terminados && terminados.tests) || []).slice(0, 5).map((t) => ({
      id: t.id,
      fechaTexto: fechaCorta(t.fecha_fin || t.fecha_inicio),
      tipoTexto: nombreTipo(t),
      temas: temasDe(t),
      aciertos: t.aciertos,
      errores: t.errores,
      blancos: t.sin_responder,
      notaTexto: notaTexto(t),
      esSimulacro: Boolean(t.es_simulacro)
    }))
  };
});

// Crea el test que pide el panel y devuelve su id para abrirlo en la página.
export const crearTestDesdePanelIE = webMethod(Permissions.SiteMember, async (opciones) => {
  const { wixId } = await miembro();
  const modalidad = String((opciones && opciones.modalidad) || 'ordinario');
  const temas = Array.isArray(opciones && opciones.temas) ? opciones.temas.map(String).filter((c) => /^\d{3}$/.test(c)) : [];
  const numero = Math.trunc(Number(opciones && opciones.numero));
  if (!(numero >= 1 && numero <= 100)) throw new Error('Cantidad de preguntas no válida.');
  const solicitud = crypto.randomUUID();

  if (modalidad === 'ordinario') {
    if (numero < 5) throw new Error('Un test ordinario necesita al menos 5 preguntas.');
    if (!temas.length) throw new Error('Elige al menos un tema.');
    return rpc('ie_crear_test', { p_wix_id: wixId, p_temas: temas, p_numero: numero, p_penalizacion: 1 / 3, p_solicitud_id: solicitud });
  }
  if (!MODALIDADES_REPASO.includes(modalidad)) throw new Error('Tipo de test no válido.');
  return rpc('ie_crear_test_repaso', {
    p_wix_id: wixId,
    p_modalidad: modalidad,
    p_temas: temas.length ? temas : null,
    p_numero: numero,
    p_penalizacion: 1 / 3,
    p_solicitud_id: solicitud
  });
});

// Devuelve un test del alumno (para "Continuar test"), con el mismo formato que al crearlo.
export const abrirTestDesdePanelIE = webMethod(Permissions.SiteMember, async (testId) => {
  const { wixId } = await miembro();
  if (!/^[0-9a-f-]{36}$/i.test(String(testId))) throw new Error('Test no válido.');
  return rpc('ie_obtener_test', { p_wix_id: wixId, p_test_id: String(testId) });
});
