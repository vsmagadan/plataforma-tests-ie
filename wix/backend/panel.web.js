/***************************************************************
 * INGENIEROS DEL ESTADO
 * WIX VELO - PLATAFORMA DE TESTS
 * Backend: panel.web.js
 *
 * Datos del panel de inicio del opositor (/test). Solo lectura:
 * reúne en una llamada las funciones de Supabase que ya usa la
 * página. Crear, abrir y revisar tests sigue en tests.web.js y
 * repaso.web.js.
 ***************************************************************/

import { Permissions, webMethod } from 'wix-web-module';
import { currentMember } from 'wix-members-backend';
import { sbRpc } from 'backend/supabase';
import { obtenerMiembroIE } from 'backend/accesos';

const TZ = 'Europe/Madrid';

function rpc(nombre, parametros) {
  return sbRpc(nombre, parametros);
}

// Cuentas de la academia cuyo nombre en Wix no es el de una persona.
const NOMBRES = {
  '539ae645-991b-4da8-a7e0-268465635f5b': 'Víctor',
  '4a495973-1112-464b-890d-76a7dd26f63c': 'Víctor'
};

// Primer nombre para el saludo. Vacío si lo que hay es un usuario o el nombre de una cuenta.
function nombrePila(texto) {
  const n = String(texto || '').trim().split(/\s+/)[0].replace(/(\p{Ll})\p{Lu}.*$/u, '$1');
  if (!/^\p{L}[\p{L}'’-]+$/u.test(n) || /^cuenta$/i.test(n)) return '';
  return n === n.toLowerCase() || n === n.toUpperCase() ? n[0].toUpperCase() + n.slice(1).toLowerCase() : n;
}

async function miembro() {
  // obtenerMiembroIE valida la cuenta (estado APPROVED) igual que el resto de la plataforma.
  const { id } = await obtenerMiembroIE();
  let nombre = '';
  try {
    const m = await currentMember.getMember({ fieldsets: ['FULL'] });
    nombre = NOMBRES[id] || nombrePila(m && m.contactDetails && m.contactDetails.firstName) || nombrePila(m && m.profile && m.profile.nickname);
  } catch (e) {
    nombre = '';
  }
  return { wixId: id, nombre };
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
      vistas: 'Preguntas ya vistas',
      hoy: 'Test de hoy',
      dudosas: 'Dudosas y en blanco',
      mas_falladas: 'Las más falladas',
      fallos_test: 'Fallos de un test'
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
  try {
    return await datosPanel();
  } catch (error) {
    console.error('Panel opositor: ' + error.message);
    throw new Error('No se ha podido cargar el panel.');
  }
});

async function datosPanel() {
  const { wixId, nombre } = await miembro();
  const p = { p_wix_id: wixId };

  const [catalogo, repaso, estTemas, estadisticas, evolucion, enCurso, terminados, simulacros, mejoras] = await Promise.all([
    rpc('ie_catalogo', p),
    rpc('ie_catalogo_repaso', p),
    rpc('ie_estadisticas_temas', p),
    rpc('ie_estadisticas', p),
    rpc('ie_evolucion', { p_wix_id: wixId, p_dias: 90 }),
    rpc('ie_historial', { p_wix_id: wixId, p_limite: 1, p_offset: 0, p_estado: 'en_curso' }),
    rpc('ie_historial', { p_wix_id: wixId, p_limite: 10, p_offset: 0, p_estado: 'finalizado' }),
    rpc('ie_catalogo_simulacros', p).catch(() => []),
    // Sin estos datos el panel funciona igual, pero sin «Tu test de hoy» ni los tipos nuevos.
    rpc('ie_mejoras_panel', p).catch(() => null)
  ]);

  const permitidos = new Map((catalogo || []).map((t) => [String(t.codigo), t]));
  const repasoPorTema = new Map(((repaso && repaso.temas) || []).map((t) => [String(t.tema), t]));

  const mejorasPorTema = new Map(((mejoras && mejoras.temas) || []).map((t) => [String(t.tema), t]));

  const temas = (estTemas || []).map((t) => {
    const codigo = String(t.tema);
    const cat = permitidos.get(codigo);
    const rp = repasoPorTema.get(codigo) || {};
    const mj = mejorasPorTema.get(codigo) || {};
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
      nuevas: Number(rp.nuevas) || 0,
      dudosas: Number(mj.dudosas) || 0,
      mas_falladas: Number(mj.mas_falladas) || 0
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
      (temasActual.length ? ' · ' + (temasActual.length > 4 ? temasActual.length + ' temas' : (temasActual.length === 1 ? 'tema ' : 'temas ') + temasActual.join(', ')) : '') +
      ' · ' + actual.numero_preguntas + ' preguntas',
    respondidas: Number(actual.respondidas) || 0,
    total: Number(actual.numero_preguntas) || 0,
    fechaTexto: fechaRelativa(actual.fecha_inicio),
    esSimulacro: Boolean(actual.es_simulacro)
  } : null;

  // El más completo de los disponibles, no el piloto corto. Los exámenes oficiales se eligen en /simulacros.
  const sim = (simulacros || []).filter((s) => s.disponible && !s.oficial).sort((a, b) => b.numero_total - a.numero_total)[0];

  return {
    nombre,
    enCurso: enCursoDatos,
    hoy: (mejoras && mejoras.hoy) || null,
    repaso: {
      errores_pendientes: Number(repaso && repaso.errores_pendientes) || 0,
      nunca_acertadas: Number(repaso && repaso.nunca_acertadas) || 0,
      nuevas: Number(repaso && repaso.nuevas) || 0
    },
    simulacro: sim ? { codigo: sim.codigo, nombre: sim.nombre, preguntas: sim.numero_total, minutos: Math.round(sim.tiempo_segundos / 60), bloques: sim.distribucion || [], reserva: Number(sim.preguntas_reserva) || 0 } : null,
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
}
