// Demo pública de la herramienta de tests: elemento personalizado <demo-tests-ie>.
// Usa las pantallas reales (<panel-opositor> y <pantallas-ie>) con un servidor de mentira
// en memoria. No llama a Wix ni a Supabase y no guarda nada.
// Atributos opcionales: enlace="https://…", el destino del botón final; video, video-movil,
// portada y portada-movil, para cambiar el vídeo de entrada (por defecto, los de video.json).
// Este archivo no se carga suelto: `node wix/demo/construir.mjs` lo une a las pantallas.

const BANCO = /*PREGUNTAS*/[]; // dos por tema; las 10 primeras son las del primer test
const VIDEO = /*VIDEO*/{};
const LETRA = ['A', 'B', 'C', 'D'];
const MAX = 10; // test inicial, y mínimo al que se completa un test de pocos temas

// Publicadas por tema el 02/01/2027. Actualizar al cargar preguntas nuevas.
const PUBLICADAS = {
  1: [109, 131, 77, 57, 78, 80, 67, 52, 61, 62, 64, 113, 115, 85, 125, 124, 71, 117, 76, 126, 90, 110, 115, 125, 65, 133, 83, 130, 81, 96],
  2: [68, 75, 115, 70, 107, 58, 98, 124, 129, 71, 65, 69, 120, 94, 91, 98, 104, 148, 93, 97, 105, 115, 83, 75, 77, 111, 71, 63, 78, 65]
};

// ---------- servidor de mentira ----------
function crearServidor() {
  // Opositor de ejemplo: respuestas (r), preguntas vistas (v) y acertadas (a) de cada tema.
  const temas = [];
  [1, 2].forEach((b) => PUBLICADAS[b].forEach((n, i) => {
    const c = b * 100 + i + 1;
    const r = c % 7 === 0 || c > 224 ? 0 : 6 + (c * 31) % 9;
    temas.push({ codigo: String(c), bloque: b, preguntas: n, r, v: r, a: Math.round(r * (12 + (c * 53 + 17) % 83) / 100) });
  }));
  const tema = (c) => temas.find((t) => t.codigo === c);
  const ficha = new Map(BANCO.map((q) => [q.id, { q, ultima: null, acertada: false, veces: 0, vista: false, dudosa: false }]));
  const tests = new Map();
  let serie = 0;
  const visita = Date.now().toString(36); // al volver a la página, un test nuevo no hereda el tiempo de otro
  const base = { tests: 42, racha: 5 };
  const hace = (dias, h) => { const d = new Date(Date.now() - dias * 864e5); d.setHours(h, 40, 0, 0); return d; };

  function nuevo(qs, extra) {
    const id = 'demo-' + visita + '-' + (++serie);
    const t = {
      id, estado: 'en_curso', tipo: 'multitema', numero_preguntas: qs.length, penalizacion: 0.3333,
      configuracion: { temas: [...new Set(qs.map((q) => q.tema))].sort() }, fecha_inicio: new Date().toISOString(),
      preguntas: qs.map((q, k) => ({ id: id + '-' + k, orden: k + 1, _q: q, enunciado: q.e, a: q.o[0], b: q.o[1], c: q.o[2], d: q.o[3], respuesta: null, revision: false })),
      ...extra
    };
    tests.set(id, t);
    qs.forEach((q) => { ficha.get(q.id).vista = true; });
    return t;
  }

  // La cita va al final de la explicación, como en la herramienta: ahí la busca el enlace al BOE.
  const porque = (q) => [q.j, q.f].filter(Boolean).join('\n\n');

  function corregir(t, motivo) {
    t.preguntas.forEach((p) => {
      p.correcta = p._q.c;
      p.es_correcta = p.respuesta == null ? null : p.respuesta === p._q.c;
      p.justificacion = porque(p._q);
      p.fuente = null;
    });
    const cuentan = t.preguntas.filter((p) => p.computable !== false);
    t.aciertos = cuentan.filter((p) => p.es_correcta === true).length;
    t.errores = cuentan.filter((p) => p.es_correcta === false).length;
    t.sin_responder = cuentan.length - t.aciertos - t.errores;
    t.nota_sobre_10 = 10 * (t.aciertos - t.errores / 3) / cuentan.length;
    t.nota_simulacro = t.nota_simulacro_2d = Math.max(0, 2 * t.nota_sobre_10);
    t.estado = 'finalizado';
    t.motivo_finalizacion = motivo;
    t.fecha_fin = t.fecha_fin || new Date().toISOString();
    t.duracion_segundos = Math.max(1, Math.round((new Date(t.fecha_fin) - new Date(t.fecha_inicio)) / 1000));
  }

  // Lleva las respuestas al mapa de dominio y a los errores pendientes.
  function anotar(t, sumar) {
    t.preguntas.forEach((p) => {
      const f = ficha.get(p._q.id);
      f.dudosa = p.respuesta == null || Boolean(p.revision);
      if (p.es_correcta == null) return;
      const primera = f.ultima == null;
      f.ultima = p.es_correcta;
      f.acertada = f.acertada || p.es_correcta;
      if (!p.es_correcta) f.veces++;
      if (!sumar) return;
      const x = tema(p._q.tema);
      if (primera) x.v++;
      x.r++;
      if (p.es_correcta) x.a++;
    });
  }

  // Tests anteriores del opositor de ejemplo: a = acierto, f = fallo, - = en blanco.
  function pasado(dias, h, minutos, patron, orden, extra) {
    const ini = hace(dias, h);
    const t = nuevo(orden.map((i) => BANCO[i]), { fecha_inicio: ini.toISOString(), fecha_fin: new Date(+ini + minutos * 6e4).toISOString(), ...extra });
    t.preguntas.forEach((p, k) => {
      const ok = LETRA.indexOf(p._q.c);
      p.respuesta = patron[k] === '-' ? null : LETRA[patron[k] === 'a' ? ok : (ok + 1) % 4];
    });
    corregir(t, 'usuario');
    anotar(t, false);
  }
  pasado(6, 19, 11, 'affa-', [0, 6, 2, 3, 5]);
  pasado(3, 20, 13, 'aafaf', [1, 9, 7, 8, 4]);
  pasado(1, 20, 14, 'aafaa-faaf', [0, 1, 2, 3, 4, 5, 6, 8, 9, 7]);

  const lista = () => [...tests.values()].reverse();
  const enCurso = () => lista().find((t) => t.estado === 'en_curso') || null;
  const terminados = () => lista().filter((t) => t.estado === 'finalizado');
  const de = (c) => BANCO.filter((q) => q.tema === c).map((q) => ficha.get(q.id));
  const errores = (c) => de(c).filter((f) => f.ultima === false).length;
  const nunca = (c) => de(c).filter((f) => f.ultima === false && !f.acertada).length;
  const dominio = (t) => (t.r ? Math.round(100 * t.a / t.r) : null);
  const suma = (f) => temas.reduce((s, t) => s + f(t), 0);
  const notas = () => [4.8, 5.2, 5.0, 5.9, 6.1, 5.6, 6.6].concat(terminados().filter((t) => !t.es_simulacro).map((t) => t.nota_sobre_10).reverse()).slice(-10);
  const pct = () => Math.round(100 * suma((t) => t.a) / suma((t) => t.r));
  const media = (v) => v.reduce((s, n) => s + n, 0) / v.length;
  const n1 = (v) => v.toFixed(1).replace('.', ',').replace('-', '−');
  const dia = (iso) => {
    const d = new Date(iso);
    return d.toDateString() === new Date().toDateString() ? 'Hoy' : d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
  };
  const nombreTipo = (t) => (t.es_simulacro ? 'Simulacro' : { errores: 'Repaso de errores', nunca_acertadas: 'Nunca acertadas', nuevas: 'Preguntas nuevas', hoy: 'Test de hoy', dudosas: 'Dudosas y en blanco', fallos_test: 'Fallos de un test' }[t.configuracion.modalidad] || 'Multitema');

  function publica(t) {
    if (t._fin && t.estado === 'en_curso') {
      if (Date.now() >= t._fin) { corregir(t, 'tiempo_agotado'); anotar(t, true); }
      t.segundos_restantes = Math.max(0, Math.ceil((t._fin - Date.now()) / 1000));
    }
    return JSON.parse(JSON.stringify(t, (k, v) => (k[0] === '_' ? undefined : v)));
  }
  const buscar = (id) => { const t = tests.get(id); if (!t) throw new Error('test desconocido'); return t; };
  const pausa = () => new Promise((r) => setTimeout(r, 120));

  const mezcla = (v) => { const a = [...v]; for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } return a; };
  // Las que aún no te han salido, primero.
  const sinVer = (v) => [...v.filter((x) => !x.vista), ...v.filter((x) => x.vista)];

  // Test de hoy: lo fallado o dudoso, lo acertado que toca repasar y, hasta 20, preguntas nuevas.
  let hoyHecho = false;
  function deHoy() {
    const f = mezcla(ficha.values());
    const fallos = f.filter((x) => x.ultima === false || x.dudosa).slice(0, 8);
    const repaso = f.filter((x) => x.ultima && !x.dudosa).slice(0, 6);
    const nuevas = f.filter((x) => !x.vista).slice(0, 20 - fallos.length - repaso.length);
    return { fallos, repaso, nuevas };
  }
  function hoy() {
    const { fallos, repaso, nuevas } = deHoy();
    return { total: fallos.length + repaso.length + nuevas.length, fallos: fallos.length, repaso: repaso.length, nuevas: nuevas.length, hecho: hoyHecho };
  }
  const dudosas = (c) => de(c).filter((f) => f.dudosa).length;

  function crear({ modalidad, temas: pedidos, numero, primera, correccion, fichas }) {
    const pide = new Set(pedidos || []);
    const f = mezcla(ficha.values());
    const esta = (x) => !pide.size || pide.has(x.q.tema);
    const cuantas = numero || MAX;
    let fs;
    if (primera) fs = BANCO.slice(0, MAX).map((q) => ficha.get(q.id));
    else if (fichas) fs = fichas;
    else if (modalidad === 'hoy') { const h = deHoy(); fs = [...h.fallos, ...h.repaso, ...h.nuevas]; }
    else if (modalidad === 'dudosas') fs = f.filter((x) => esta(x) && x.dudosa);
    else if (modalidad === 'errores') fs = f.filter((x) => esta(x) && x.ultima === false);
    else if (modalidad === 'nunca_acertadas') fs = f.filter((x) => esta(x) && x.ultima === false && !x.acertada);
    else {
      fs = f.filter(esta);
      if (modalidad === 'nuevas') fs = sinVer(fs);
      // Con pocos temas se completa hasta 10 con otros, antes los del mismo bloque.
      const falta = Math.min(MAX, cuantas) - fs.length;
      if (falta > 0) {
        const bloques = new Set([...pide].map((c) => c[0]));
        const resto = sinVer(f.filter((x) => !esta(x)));
        fs = [...fs, ...[...resto.filter((x) => bloques.has(x.q.tema[0])), ...resto.filter((x) => !bloques.has(x.q.tema[0]))].slice(0, falta)];
      }
    }
    fs = fs.slice(0, cuantas);
    const repaso = modalidad && modalidad !== 'ordinario';
    const t = nuevo(fs.map((x) => x.q), {});
    if (repaso) Object.assign(t.configuracion, { modo: 'repaso', modalidad });
    if (correccion) t.configuracion.correccion = correccion;
    return { test: publica(t), recortado: cuantas > fs.length, otros: fs.some((x) => !esta(x)) };
  }

  const SIMULACROS = [
    { codigo: 'COMPLETO', nombre: 'Simulacro completo', descripcion: 'Como el examen: 110 preguntas de los 60 temas, en el orden del programa.', numero_preguntas: 100, preguntas_reserva: 10, tiempo_segundos: 7200 },
    { codigo: 'CORTO', nombre: 'Simulacro corto', descripcion: 'Para ver cómo funciona en unos minutos. Solo está en la versión de prueba.', numero_preguntas: 8, preguntas_reserva: 2, tiempo_segundos: 600 }
  ].map((s) => ({ ...s, puntuacion_maxima: 20, distribucion: [1, 2].map((b) => ({ bloque: String(b), preguntas: s.numero_preguntas / 2 })), disponible: true, permite_sin_cronometro: true }));
  // Se anuncia, pero no se puede hacer: sus 110 preguntas solo están en la herramienta.
  const OFICIAL = { ...SIMULACROS[0], codigo: 'OFICIAL', oficial: true, disponible: false, nombre: 'Examen del 9 de mayo de 2026', descripcion: 'El último examen, con las mismas preguntas y en el mismo orden.' };

  // La mitad de cada bloque, repartida entre todos los temas que quepan y en el orden del programa.
  function preguntasDe(s) {
    const ordinarias = [], sobran = [];
    ['1', '2'].forEach((b) => {
      const vistos = new Set(), una = [], otra = [];
      mezcla(BANCO.filter((q) => q.tema[0] === b)).forEach((q) => { (vistos.has(q.tema) ? otra : una).push(q); vistos.add(q.tema); });
      const todas = [...una, ...otra], n = s.numero_preguntas / 2;
      ordinarias.push(...todas.slice(0, n).sort((x, y) => x.tema - y.tema));
      sobran.push(...todas.slice(n, n + s.preguntas_reserva / 2));
    });
    return [...ordinarias, ...sobran];
  }
  const avisos = [];

  return {
    enCurso, publica, terminados,
    crear,
    panel() {
      const c = enCurso();
      return {
        enCurso: c && { id: c.id, esSimulacro: Boolean(c.es_simulacro), titulo: nombreTipo(c) + ' · ' + c.numero_preguntas + (c.numero_preguntas === 1 ? ' pregunta' : ' preguntas'), respondidas: c.preguntas.filter((p) => p.respuesta != null).length, total: c.numero_preguntas, fechaTexto: 'Hoy' },
        repaso: { errores_pendientes: suma((t) => errores(t.codigo)), nunca_acertadas: suma((t) => nunca(t.codigo)), nuevas: suma((t) => Math.max(0, t.preguntas - t.v)) },
        hoy: hoy(),
        simulacro: { nombre: 'Examen completo', preguntas: 110, minutos: 120, reserva: 10, bloques: [{ bloque: '1', preguntas: 50 }, { bloque: '2', preguntas: 50 }] },
        temas: temas.map((t) => ({ codigo: t.codigo, nombre: 'Tema ' + t.codigo, bloque: t.bloque, permitido: true, preguntas: t.preguntas, dominio: dominio(t), errores_pendientes: errores(t.codigo), nunca_acertadas: nunca(t.codigo), dudosas: dudosas(t.codigo), mas_falladas: 0, nuevas: Math.max(0, t.preguntas - t.v) })),
        stats: { nota_media: media(notas()), porcentaje_aciertos: pct(), preguntas_respondidas: suma((t) => t.r), racha: base.racha },
        notas: notas(),
        historial: terminados().slice(0, 4).map((t) => ({ id: t.id, fechaTexto: dia(t.fecha_fin), tipoTexto: nombreTipo(t), temas: t.configuracion.temas, aciertos: t.aciertos, errores: t.errores, blancos: t.sin_responder, notaTexto: t.es_simulacro ? n1(t.nota_simulacro) + ' / 20' : n1(t.nota_sobre_10), esSimulacro: t.es_simulacro }))
      };
    },
    // Lo que pide pantallas-controlador.js
    api: {
      async obtenerTest(id) { return publica(buscar(id)); },
      async guardar(r) {
        const t = buscar(r.testId);
        const v = publica(t); // cierra el simulacro si se acabó el tiempo
        if (t.estado === 'finalizado') return { ok: false, finalizado: true, test: v };
        const p = t.preguntas.find((x) => x.id === r.preguntaId);
        p.revision = r.revision;
        if (!p.corregida) p.respuesta = r.respuesta; // una vez comprobada, no cambia
        return { ok: true };
      },
      async finalizar(id) {
        await pausa();
        const t = buscar(id);
        if (publica(t).estado === 'en_curso') { corregir(t, 'usuario'); anotar(t, true); if (t.configuracion.modalidad === 'hoy') hoyHecho = true; }
        return publica(t);
      },
      async corregir({ testId, preguntaId }) {
        await pausa();
        const p = buscar(testId).preguntas.find((x) => x.id === preguntaId);
        Object.assign(p, { corregida: true, correcta: p._q.c, es_correcta: p.respuesta === p._q.c, justificacion: porque(p._q), fuente: null });
        return { id: p.id, corregida: true, respuesta: p.respuesta, correcta: p.correcta, es_correcta: p.es_correcta, justificacion: p.justificacion, fuente: null };
      },
      // Sin otros opositores no hay media del grupo ni porcentajes de fallo: no se inventan.
      async extras(id) {
        const c = enCurso();
        return { grupo: null, dificultad: {}, fallos: buscar(id).preguntas.filter((p) => p.es_correcta === false).length, en_curso: c ? c.id : null };
      },
      async repasarFallos({ testId, correccion }) {
        await pausa();
        const fichas = buscar(testId).preguntas.filter((p) => p.es_correcta === false).map((p) => ficha.get(p._q.id));
        return crear({ modalidad: 'fallos_test', numero: fichas.length, fichas, correccion }).test;
      },
      // Como en la herramienta: el test a medias desaparece y no cuenta en nada.
      async cancelar(id) {
        await pausa();
        const v = publica(buscar(id)); // cierra el simulacro si se acabó el tiempo
        if (v.estado === 'finalizado') return { ok: false, finalizado: true, test: v };
        tests.delete(id);
        return { ok: true };
      },
      async errores({ tema: t, estado, offset }) {
        const todas = [...ficha.values()].filter((f) => f.veces);
        const fs = todas.filter((f) => (!t || f.q.tema === t) && (!estado || estado === 'todos' || (f.ultima === false) === (estado === 'pendientes')))
          .sort((x, y) => (y.ultima === false) - (x.ultima === false) || y.veces - x.veces || x.q.tema - y.q.tema);
        const c = enCurso();
        const cuenta = (cod, pend) => todas.filter((f) => f.q.tema === cod && (f.ultima === false) === pend).length;
        return {
          tema: t || null, estado: estado || 'todos', offset: offset || 0, limite: 25, total: fs.length, hay_mas: false, enCurso: c && { id: c.id },
          errores: fs.map((f) => ({ tema: f.q.tema, enunciado: f.q.e, veces: f.veces, pendiente: f.ultima === false })),
          temas: [...new Set(todas.map((f) => f.q.tema))].sort().map((cod) => ({ tema: cod, nombre: 'Bloque ' + cod[0], pendientes: cuenta(cod, true), corregidos: cuenta(cod, false) }))
        };
      },
      repasar: async ({ temas: ts, numero, correccion }) => crear({ modalidad: 'errores', temas: ts, numero, correccion }).test,
      async incidencia({ testId, preguntaId, motivo, comentario }) {
        await pausa();
        const q = buscar(testId).preguntas.find((p) => p.id === preguntaId)._q;
        avisos.unshift({ tema: q.tema, enunciado: q.e, estado: 'pendiente', tipo: motivo, comentario, fecha_creacion: new Date().toISOString() });
      },
      async historial({ filtro }) { return { tests: lista().filter((t) => filtro === 'todos' || t.estado === filtro).map((t) => ({ ...publica(t), respondidas: t.preguntas.filter((p) => p.respuesta != null).length })), offset: 0, limite: 20, hay_mas: false }; },
      async progreso() {
        const v = notas();
        const hechos = terminados().length;
        return {
          estadisticas: { tests_finalizados: base.tests + hechos - 3, nota_media: media(v), mejor_nota: Math.max(...v), porcentaje_aciertos: pct(), preguntas_distintas_respondidas: suma((t) => t.v), simulacros_finalizados: 2 + terminados().filter((t) => t.es_simulacro).length },
          evolucion: v.map((n, k) => ({ fecha: hace(v.length - 1 - k, 12).toISOString().slice(0, 10), nota_media: n })),
          temas: temas.map((t) => ({ tema: t.codigo, nombre: 'Bloque ' + t.bloque, preguntas_disponibles: t.preguntas, preguntas_publicadas_respondidas: t.v, porcentaje_aciertos: dominio(t), intentos: t.r })),
          historial: { ...(await this.historial({ filtro: 'todos' })), filtro: 'todos' },
          incidencias: avisos.slice()
        };
      },
      async simulacros() {
        const c = enCurso();
        return {
          enCurso: c && { id: c.id, es_simulacro: c.es_simulacro, numero_preguntas: c.numero_preguntas, respondidas: c.preguntas.filter((p) => p.respuesta != null).length },
          simulacros: [...SIMULACROS, OFICIAL]
        };
      },
      async crearSimulacro({ codigo, cronometro }) {
        await pausa();
        const s = SIMULACROS.find((x) => x.codigo === codigo) || SIMULACROS[0];
        const ms = s.tiempo_segundos * 1000;
        const t = nuevo(preguntasDe(s), {
          es_simulacro: true, numero_ordinarias: s.numero_preguntas, numero_reserva: s.preguntas_reserva, configuracion: { puntuacion_maxima: 20 },
          fecha_limite: cronometro ? new Date(Date.now() + ms).toISOString() : null, _fin: cronometro ? Date.now() + ms : null
        });
        t.preguntas.slice(-s.preguntas_reserva).forEach((p) => { p.es_reserva = true; p.computable = false; });
        return publica(t);
      }
    }
  };
}

// ---------- pantallas reales con los textos que en una demo serían falsos cambiados ----------
class PantallasDemo extends customElements.get('demo-pantallas-base') {
  htmlGuardado() { return 'Versión de prueba: tus respuestas se borran al cerrar la página'; }
  htmlTest() { return super.htmlTest().replace('Si quieres seguir otro día, usa «Guardar y salir»', 'Si quieres seguir luego, usa «Salir»').replace('Guardar y salir', 'Salir'); }
  htmlSimulacros() { return super.htmlSimulacros().replace('Sin límite de tiempo: puedes salir y seguir otro día.', 'Sin límite de tiempo, para ir a tu ritmo.').replace(/(Simulacro corto[^]*?)<dd>Todos los tuyos<\/dd>/, '$1<dd>Una muestra de los dos bloques</dd>').replace('Necesitas tener en tu matrícula todos los temas del examen.', 'Solo para los opositores de la academia.'); }
  // En la demo no hay preparador que reciba avisos.
  htmlRevision(p, k) { return super.htmlRevision(p, k).replace('Gracias. Un preparador lo revisará y te contestará en un plazo de 3 días laborables. Verás la respuesta en «Mi progreso».', 'En la versión de prueba los avisos no se envían. En la herramienta, un preparador te contesta en un plazo de 3 días laborables.'); }
}
class PanelDemo extends customElements.get('demo-panel-base') {
  constructor() { super(); this.numero = MAX; }
  // «Las más falladas» sale de las respuestas de todos los opositores, que aquí no hay.
  htmlMapa(d) { return super.htmlMapa(d).replace(/<button data-modo="mas_falladas"[^]*?<\/button>/, '').replace(/<span><i class="sw"[^>]*><\/i>Fuera de tu matrícula<\/span>/, ''); }
  htmlCabecera(d) {
    return super.htmlCabecera(d).replace(/<h1 class="serif">[^<]*<\/h1>/, '<h1 class="serif">Tu panel</h1>')
      .replace('</p>', '</p><p class="muted" style="font-size:14px">El progreso es de un opositor de ejemplo. Cambia con lo que hagas tú. Las preguntas más falladas, la media del grupo y el examen oficial solo están en la herramienta de la academia.</p>');
  }
}
if (!customElements.get('pantallas-ie-demo')) customElements.define('pantallas-ie-demo', PantallasDemo);
if (!customElements.get('panel-opositor-demo')) customElements.define('panel-opositor-demo', PanelDemo);

// ---------- marco de la demo ----------
const AVISO = 'Versión de prueba con preguntas reales. Tu progreso se borra al cerrar la página.';
const PASOS = [
  ['medida', 'Tests a tu medida', 'Eliges los temas, cuántas preguntas y de qué tipo.'],
  ['hoy', 'Tu test de hoy', 'Fallos, repasos y preguntas nuevas, elegidos para ti.'],
  ['nota', 'Nota con los fallos descontados', 'Cada error resta un tercio de acierto.'],
  ['porque', 'Respuestas explicadas', 'Por qué es la correcta, con enlace al artículo.'],
  ['momento', 'Corrección al momento', 'Si quieres, compruebas cada pregunta al responderla.'],
  ['errores', 'Repaso de errores', 'La lista de lo que fallas, hasta que lo aciertas.'],
  ['mapa', 'Mapa del temario', 'Los 60 temas: qué dominas y qué no.'],
  ['simulacro', 'Simulacros de 110', 'Con 10 de reserva, con o sin límite de tiempo.']
];
const CSS_DEMO = `
:host{display:block;background:#FAF8F5;color:#1F2328;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;font-size:16px;line-height:1.5;container-type:inline-size}
*{box-sizing:border-box}[hidden]{display:none!important}
.serif{font-family:"Source Serif 4",Georgia,"Times New Roman",serif}
.w{max-width:1240px;margin:0 auto;padding:0 24px}
h1,h2,p{margin:0}
h1{font-size:52px;line-height:1.05;font-weight:600;letter-spacing:-.01em;text-wrap:balance}
button,a.b{font:inherit;font-weight:600;cursor:pointer;min-height:48px;border-radius:8px;padding:12px 24px;border:none;text-decoration:none;display:inline-flex;align-items:center;justify-content:center}
button:focus-visible,a:focus-visible{outline:3px solid #A8454A;outline-offset:2px}
.prim{background:#A8454A;color:#fff}.prim:hover{background:#7E3236}
.sec{background:transparent;color:inherit;border:1px solid currentColor}
.vid{background:#1F2328;color:#FAF8F5;padding:28px 0 36px}
.vid h1{font-size:40px}.vid .cab>div:first-child{gap:8px}
.vid video{display:block;width:100%;max-width:calc((100vh - 290px)*16/9);min-width:min(100%,560px);aspect-ratio:16/9;margin:24px auto 0;border-radius:12px;background:#FAF8F5}
.vid video.alto{width:auto;min-width:0;max-width:100%;height:min(66vh,720px);aspect-ratio:9/16;margin-top:16px}
.intro{background:#1F2328;color:#FAF8F5;padding:48px 0 40px}
.intro button:focus-visible,.vid button:focus-visible,.fin a:focus-visible,.fin button:focus-visible{outline-color:#F0A9AB}
.cab{display:flex;flex-wrap:wrap;gap:24px 48px;align-items:flex-end;justify-content:space-between}
.cab>div:first-child{flex:1 1 480px;display:flex;flex-direction:column;gap:14px}
.sub{font-size:18px;color:#C9CDD3;max-width:620px}
.acc{display:flex;gap:12px;flex-wrap:wrap}
.pasos{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:36px 0 0;padding:0;list-style:none}
.paso{width:100%;height:100%;flex-direction:column;align-items:flex-start;justify-content:flex-start;text-align:left;gap:4px;padding:16px 18px;background:#2B3037;color:#FAF8F5;border:1px solid #3A3F46;border-radius:12px;font-weight:400}
.paso:hover{border-color:#F0A9AB}
.paso b{display:flex;gap:10px;align-items:baseline;font-weight:600;font-size:17px;line-height:1.3}
.paso small{font-size:14px;color:#C9CDD3}
.paso i{font-style:normal;font-size:13px;font-weight:600;color:#A9C6E0;margin-top:auto;padding-top:4px}
.tira{background:#F1ECE5;border-bottom:1px solid #E8E2DA;font-size:14px}
.tira .w{display:flex;flex-wrap:wrap;gap:4px 20px;align-items:center;justify-content:space-between;min-height:52px;padding-top:4px;padding-bottom:4px}
.tira button{min-height:44px;padding:8px 0;background:none;color:#A8454A;font-size:14px}
.zona{max-width:1240px;margin:0 auto}
.fin{background:#1F2328;color:#FAF8F5;padding:44px 0}
.fin .w{display:flex;flex-wrap:wrap;gap:24px 48px;align-items:center;justify-content:space-between}
.fin h2{font-size:32px;line-height:1.15;font-weight:600}
.fin p{color:#C9CDD3;margin-top:8px;text-wrap:pretty}
@container (min-width:1000px){.fin p{white-space:nowrap}}
@container (max-width:760px){
  .vid{padding:20px 0 24px}.vid h1{font-size:26px}.vid .sub{font-size:15px}.vid .cab{gap:14px}.vid .cab>div:first-child{flex-basis:100%}
  .w{padding:0 16px}h1{font-size:36px}.intro{padding:32px 0 28px}
  .pasos{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:24px}
  .paso{padding:12px 14px}.paso b{font-size:15px}.paso small{font-size:13px}
  .cab .acc,.cab .acc button,.fin .b{width:100%}
  .fin h2{font-size:26px}
}
@container (max-width:340px){.pasos{grid-template-columns:minmax(0,1fr)}}
`;

class DemoTestsIE extends HTMLElement {
  static get observedAttributes() { return ['enlace']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); }
  attributeChangedCallback() { const a = this.shadowRoot.getElementById('enlace'); if (a) a.href = this.destino(); }
  destino() {
    const v = this.getAttribute('enlace') || '';
    return /^(https:\/\/|\/(?!\/))/.test(v) ? v : 'https://www.ingenierosdelestado.es';
  }

  connectedCallback() {
    if (this.srv) return;
    this.srv = crearServidor();
    this.hechos = new Set();
    this.contado = this.srv.terminados()[0];
    this.ejemplo = this.contado;
    this.acabado = this.contado.id;
    this.shadowRoot.innerHTML = `<style>${CSS_DEMO}</style>
      <section class="vid" id="vid" aria-labelledby="t-vid" hidden><div class="w">
        <div class="cab"><div><h1 class="serif" id="t-vid">Así es la herramienta de tests</h1><p class="sub">Mira cómo funciona y, al terminar, pruébala entera.</p></div>
          <div class="acc"><button class="prim" id="saltar">Saltar y probarla ya</button></div></div>
        <video id="video" muted playsinline controls preload="auto" aria-label="Vídeo de presentación de la herramienta, sin sonido"></video>
      </div></section>
      <header class="intro" id="intro"><div class="w">
        <div class="cab"><div><h1 class="serif">Prueba la herramienta de tests</h1>
          <p class="sub">Es la herramienta completa, con ${BANCO.length} preguntas reales: dos de cada uno de los 60 temas. Haz todos los tests que quieras, sin registrarte.</p></div>
          <div class="acc"><button class="prim" id="empezar">Empezar el test</button><button class="sec" id="otravez">Ver el vídeo</button></div></div>
        <ul class="pasos">${PASOS.map(([id, t, d]) => `<li><button class="paso" data-paso="${id}"><b>${t}</b><small>${d}</small><i></i></button></li>`).join('')}</ul>
      </div></header>
      <div class="tira" id="tira" hidden><div class="w"><span id="aviso" role="status"></span><button id="volver">Ver todo lo que puedes probar</button></div></div>
      <main class="zona" id="zona"><panel-opositor-demo id="panel"></panel-opositor-demo><pantallas-ie-demo id="pant" hidden></pantallas-ie-demo></main>
      <footer class="fin" id="fin"><div class="w"><div><h2 class="serif">Más de 9.000 preguntas de los 60 temas</h2><p>Para el primer examen del proceso selectivo al Cuerpo de Ingenieros Industriales del Estado.</p></div>
        <div class="acc"><a class="b prim" id="enlace" target="_top">Ir a ingenierosdelestado.es</a></div></div></footer>`;
    const $ = (id) => this.shadowRoot.getElementById(id);
    this.$ = $;
    this.attributeChangedCallback();
    this.ctrl = crearControlador($('pant'), this.srv.api, {
      salir: () => this.inicio(true), tests: () => this.inicio(true), simulacros: () => this.verSimulacros()
    });
    $('empezar').addEventListener('click', () => { const c = this.srv.enCurso(); if (c) this.seguir(c.id); else { this.crear({ numero: MAX, primera: !this.empezado }); this.empezado = true; } });
    $('volver').addEventListener('click', () => this.inicio(false));
    this.shadowRoot.querySelectorAll('[data-paso]').forEach((b) => b.addEventListener('click', () => this.paso(b.dataset.paso)));
    $('panel').addEventListener('accion', (e) => { e.stopPropagation(); this.accionPanel(e.detail); });
    $('pant').addEventListener('accion', (e) => {
      e.stopPropagation();
      if (e.detail.tipo === 'repasar') $('aviso').textContent = 'Las que aciertes ahora pasarán de «Fallada» a «Acertada» en tu lista de errores.';
      if (e.detail.tipo === 'corregir') this.hechos.add('momento').add('porque');
      const repite = e.detail.tipo === 'repasar-fallos';
      Promise.resolve(this.ctrl.accion(e)).then(() => { this.revisarPaso(); if (repite) { this.$('aviso').textContent = 'Un test nuevo, solo con lo que has fallado.'; this.subir(this.$('tira')); } });
    });
    $('saltar').addEventListener('click', () => this.cerrarVideo());
    $('otravez').addEventListener('click', () => { this.verVideo(true); this.subir(this); });
    $('video').addEventListener('ended', () => this.cerrarVideo());
    $('video').addEventListener('error', () => this.cerrarVideo());
    this.inicio(false, true);
    this.verVideo();
  }
  disconnectedCallback() { const v = this.$ && this.$('video'); if (v) v.pause(); }

  // ---------- vídeo de entrada ----------
  fuente(nombre) { return this.getAttribute(nombre) || VIDEO[nombre] || ''; }
  verVideo(pedido) {
    const { $ } = this;
    const movil = (this.clientWidth || window.innerWidth) <= 760;
    const src = (movil && this.fuente('video-movil')) || this.fuente('video');
    $('otravez').hidden = !src;
    if (!src) return;
    const v = $('video');
    v.classList.toggle('alto', movil && Boolean(this.fuente('video-movil')));
    const portada = (movil && this.fuente('portada-movil')) || this.fuente('portada');
    if (portada) v.poster = portada;
    v.muted = true; // sin sonido, el navegador lo deja arrancar solo
    if (v.getAttribute('src') !== src) v.src = src; else v.currentTime = 0;
    this.conVideo(true);
    // Quien pide menos movimiento lo pone en marcha con el botón del vídeo.
    if (pedido || !matchMedia('(prefers-reduced-motion: reduce)').matches) Promise.resolve(v.play()).catch(() => {});
  }
  conVideo(si) { this.$('vid').hidden = !si; ['intro', 'zona', 'fin'].forEach((x) => { this.$(x).hidden = si; }); }
  cerrarVideo() {
    if (this.$('vid').hidden) return;
    const enfocado = this.$('vid').contains(this.shadowRoot.activeElement);
    this.$('video').pause();
    this.conVideo(false);
    this.subir(this);
    if (enfocado) this.$('empezar').focus({ preventScroll: true });
  }

  // ---------- navegación ----------
  ver(que, aviso) {
    const { $ } = this;
    const panel = que === 'panel';
    $('panel').hidden = !panel;
    $('pant').hidden = panel;
    $('intro').hidden = !panel;
    $('tira').hidden = panel && !aviso;
    $('volver').hidden = panel;
    $('aviso').textContent = aviso || '';
    $('empezar').textContent = this.srv.enCurso() ? 'Seguir con el test' : 'Empezar el test';
    this.shadowRoot.querySelectorAll('[data-paso]').forEach((b) => { b.querySelector('i').textContent = this.hechos.has(b.dataset.paso) ? '✓ Probado' : ''; });
  }
  // Deja sitio a la cabecera fija de la web: 86 px en ordenador y 135 en móvil.
  subir(el) {
    el.style.scrollMarginTop = this.clientWidth <= 760 ? '145px' : '96px';
    el.scrollIntoView({ block: 'start' });
  }

  inicio(alPanel, primera) {
    const nuevo = this.srv.terminados()[0];
    const tuyo = alPanel && nuevo && nuevo !== this.contado && this.acabado === nuevo.id;
    if (tuyo) this.contado = nuevo;
    const ts = tuyo ? [...new Set(nuevo.preguntas.filter((p) => p.respuesta != null).map((p) => p._q.tema))].sort() : [];
    this.$('panel').setAttribute('datos', JSON.stringify(this.srv.panel()));
    this.ver('panel', ts.length ? `Tu mapa ya cuenta lo que acabas de responder: ${ts.length === 1 ? 'tema ' + ts[0] : 'temas ' + ts.slice(0, -1).join(', ') + ' y ' + ts[ts.length - 1]}.` : '');
    if (!primera) this.subir(alPanel ? (ts.length ? this.$('tira') : this.$('zona')) : this);
  }

  crear(pedido) {
    const { test, recortado, otros } = this.srv.crear(pedido);
    let aviso = AVISO;
    const n = test.numero_preguntas;
    const dos = `La versión de prueba tiene ${BANCO.length} preguntas, dos de cada tema`;
    if (otros) aviso = `${dos}. Para que tu test llegue a ${n}, hemos añadido otros temas.`;
    else if (recortado) aviso = `${dos}: tu test es de ${n}.`;
    this.mostrar(test, aviso);
  }
  mostrar(test, aviso) {
    this.ver('pant', aviso || AVISO);
    this.ctrl.mostrarTest(test);
    this.subir(this.$('tira'));
  }
  async seguir(id) {
    this.ver('pant', AVISO);
    await this.ctrl.abrir(id);
    this.subir(this.$('tira'));
  }
  async verErrores() {
    this.ver('pant', this.acabado === this.ejemplo.id ? 'Errores de un opositor de ejemplo. Los que falles tú se añaden aquí.' : 'Tus errores se suman a los del opositor de ejemplo.');
    await this.ctrl.errores();
    this.subir(this.$('tira'));
  }
  async verSimulacros() {
    this.ver('pant', 'El completo es como el examen: 110 preguntas y 2 horas. El corto se hace en unos minutos.');
    await this.ctrl.simulacros();
    this.subir(this.$('tira'));
  }

  accionPanel(a) {
    if (a.tipo === 'crear') { if (a.modalidad === 'ordinario') this.hechos.add('medida'); this.crear(a); }
    else if (a.tipo === 'simulacros') this.verSimulacros();
    else if (a.tipo === 'errores') this.verErrores();
    else if (a.tipo === 'historial') { this.ver('pant', 'Progreso de un opositor de ejemplo, más lo que has hecho tú.'); this.ctrl.progreso().then(() => this.subir(this.$('tira'))); }
    else this.seguir(a.testId);
  }

  // Marca lo probado cuando el visitante termina un test.
  revisarPaso() {
    const t = this.srv.terminados()[0];
    if (this.srv.enCurso() || t.id === this.acabado) return;
    this.acabado = t.id;
    this.hechos.add('nota').add('porque');
    if (t.es_simulacro) this.hechos.add('simulacro');
    if (['errores', 'fallos_test'].includes(t.configuracion.modalidad)) this.hechos.add('errores');
    if (t.configuracion.modalidad === 'hoy') this.hechos.add('hoy');
    this.$('aviso').textContent = 'Al volver al inicio verás tu mapa actualizado y tus errores pendientes.';
    this.subir(this.$('tira'));
  }

  async paso(id) {
    const panel = this.$('panel').shadowRoot;
    if (id === 'medida') return this.subir(panel.querySelector('.crear'));
    if (id === 'hoy') return this.subir(panel.querySelector('.hoy'));
    if (id === 'momento') { panel.querySelector('[data-corr="momento"]').click(); return this.subir(panel.querySelector('.crear')); }
    if (id === 'mapa') { this.hechos.add('mapa'); this.ver('panel', ''); return this.subir(panel.querySelector('.mapa')); }
    if (id === 'simulacro') return this.verSimulacros();
    if (id === 'errores') return this.verErrores();
    // Nota y explicaciones: el último test terminado, tuyo o del opositor de ejemplo.
    const t = this.srv.terminados()[0];
    this.hechos.add(id);
    await this.seguir(t.id);
    this.$('aviso').textContent = t !== this.ejemplo ? 'Este es tu último test.' : 'Test de un opositor de ejemplo. Haz el tuyo y verás tu nota aquí.';
    if (id === 'porque') {
      const s = this.$('pant').shadowRoot;
      const mal = s.querySelector('[data-filtro="mal"]');
      if (mal) mal.click();
      this.subir(s.querySelector('article') || s.querySelector('h1'));
    }
    return undefined;
  }
}
if (!customElements.get('demo-tests-ie')) customElements.define('demo-tests-ie', DemoTestsIE);
