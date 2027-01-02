// Pantallas de la plataforma de test IE: hacer el test, resultado y revisión,
// lista de errores, progreso e historial, y simulacros. Elemento personalizado de Wix: <pantallas-ie>.
// Mismo estilo que <panel-opositor>. Solo pinta: quien habla con Supabase es la página,
// a través de public/pantallas-controlador.js.
//
// Entrada:
//   datos   JSON { vista: 'test'|'resultado'|'errores'|'progreso'|'simulacros', ... }
//   estado  'cargando' | 'listo' | 'procesando' | 'guardando' | 'guardado'
//           | 'sin-guardar:<n>' | 'error:<mensaje>' | 'incidencia-ok:<idPregunta>' | 'cancelado'
//           | 'sin-acceso' | 'corregida:<json de la pregunta corregida>'
// Salida: evento "accion" con detail = { tipo, ... }:
//   responder { testId, preguntaId, respuesta, revision } | entregar { testId } | cancelar { testId } | tiempo { testId }
//   reintentar | salir | recargar | progreso | simulacros | tests
//   abrir { testId } | historial { offset, filtro } | incidencia { testId, preguntaId, motivo, comentario }
//   crear-simulacro { codigo, cronometro } | errores { tema, estado, offset } | repasar { temas, numero, correccion }
//   corregir { testId, preguntaId } (solo con corrección al momento) | repasar-fallos { testId, correccion }

// Todo dentro de una función: comparte página con panel-opositor.js, que usa los mismos nombres.
(() => {
const ESTILOS = `
:host{display:block;scroll-margin-top:130px;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;color:#1F2328;font-size:15px;line-height:1.5;container-type:inline-size}
*{box-sizing:border-box}
[id^="p-"],#t-errs{scroll-margin-top:130px}
.serif{font-family:"Source Serif 4",Georgia,"Times New Roman",serif}
.wrap{display:flex;flex-direction:column;gap:24px;padding:24px 24px 48px}
.eyebrow{font-size:13px;font-weight:600;letter-spacing:.08em;color:#A8454A;text-transform:uppercase}
h1{margin:0;font-size:40px;line-height:1.1;font-weight:600;overflow-wrap:anywhere}
h2{margin:0;font-size:24px;line-height:1.25;font-weight:600}
h1:focus,h2:focus{outline:none}
p{margin:0}
.sub{font-size:17px;color:#4A4F57;max-width:640px}
.muted{color:#4A4F57}.peq{font-size:14px}
button,select,textarea{font:inherit}
button{cursor:pointer;min-height:44px;border-radius:8px;padding:10px 18px;font-weight:600}
button:focus-visible,select:focus-visible,textarea:focus-visible,summary:focus-visible{outline:3px solid #A8454A;outline-offset:2px}
button:disabled{cursor:not-allowed}
.b-prim{background:#A8454A;color:#fff;border:none}
.b-prim:hover:not(:disabled){background:#7E3236}
.b-prim:disabled{background:#857A6F}
.b-osc{background:#1F2328;color:#fff;border:none}
.b-sec{background:#fff;color:#1F2328;border:1px solid #1F2328}
.b-sec:disabled{color:#6B7078;border-color:#D5CCC1}
.b-claro{background:#FAF8F5;color:#1F2328;border:none}
.b-fant{background:transparent;color:#FAF8F5;border:1px solid #7A8088}
.link{background:none;border:none;color:#A8454A;padding:0;font-weight:600;text-align:left}
.link:hover{color:#7E3236;text-decoration:underline}
.cab{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap}
.cab>div:first-child{display:flex;flex-direction:column;gap:8px;min-width:0}
.acc{display:flex;gap:10px;flex-wrap:wrap}
.main{display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start}
.ancha{flex:999 1 560px;min-width:0}
.lado{flex:1 1 280px;min-width:0;display:flex;flex-direction:column;gap:20px}
.panel{background:#fff;border:1px solid #E8E2DA;border-radius:16px;padding:28px;display:flex;flex-direction:column;gap:20px;min-width:0}
.lado .panel{padding:22px;gap:16px}
.oscuro{background:#1F2328;color:#FAF8F5;border-radius:16px;padding:24px 28px;display:flex;flex-direction:column;gap:14px}
.oscuro .eyebrow{color:#F0A9AB}.oscuro .muted{color:#C9CDD3}
.eyebrow .det{text-transform:none;letter-spacing:normal;font-size:14px}
.barra{height:8px;background:#EFEAE3;border-radius:4px;overflow:hidden}
.barra>div{height:8px;background:#A8454A;border-radius:4px}
.crono{font-size:34px;font-weight:600;line-height:1;font-variant-numeric:tabular-nums}
.crono.poco{color:#F0A9AB}
.reloj{position:relative}
.reloj .fila{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.reloj .oscuro .b-fant{padding:8px 14px;font-size:14px}
.reloj .quieto{background:#fff;border:1px solid #E8E2DA;border-radius:16px;padding:12px 14px;display:flex;flex-direction:column;gap:6px}
.ayuda-b{flex:none;width:44px;height:44px;padding:0;border-radius:50%;background:#fff;color:#1F2328;border:1px solid #857A6F;font-size:17px}
.ayuda{position:absolute;z-index:5;top:calc(100% + 8px);right:0;width:min(360px,100%);background:#fff;color:#1F2328;border:1px solid #857A6F;border-radius:12px;padding:20px;display:flex;flex-direction:column;gap:12px;box-shadow:0 12px 32px rgba(31,35,40,.22);font-size:15px}
.enun{font-size:21px;line-height:1.45;font-weight:600;overflow-wrap:anywhere;white-space:pre-line}
.ops{display:flex;flex-direction:column;gap:10px}
.op{display:flex;align-items:flex-start;gap:14px;width:100%;text-align:left;background:#fff;color:#1F2328;border:1px solid #D5CCC1;border-radius:12px;padding:12px 16px;font-weight:500;font-size:16px;overflow-wrap:anywhere}
.op>span:last-child{padding-top:4px;min-width:0}
button.op:hover{border-color:#1F2328}
.op .let{flex:none;width:32px;height:32px;border-radius:8px;background:#EFEAE3;display:flex;align-items:center;justify-content:center;font-weight:600;font-size:15px}
.op[aria-checked="true"]{border-color:#1F2328;background:#F1ECE5;box-shadow:inset 0 0 0 1px #1F2328}
.op[aria-checked="true"] .let{background:#1F2328;color:#fff}
.op.bien{border-color:#1E4C7A;background:#E3ECF4}.op.bien .let{background:#1E4C7A;color:#fff}
.op.mal{border-color:#A8454A;background:#FBEDED}.op.mal .let{background:#A8454A;color:#fff}
.op em{display:block;font-style:normal;font-weight:600;font-size:13px;margin-top:2px}
.op.bien em{color:#1E4C7A}.op.mal em{color:#7E3236}
.pie-test{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;border-top:1px solid #EFEAE3;padding-top:20px}
.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(44px,1fr));gap:6px}
.tile{position:relative;height:44px;min-height:0;padding:0;border-radius:8px;border:1px solid transparent;font-size:13px;background:#EFEAE3;color:#4A4F57}
.tile.hecha{background:#1F2328;color:#fff}
.tile.bien{background:#5B8FC0;color:#10263B}.tile.mal{background:#A8454A;color:#fff}.tile.anul{background:#fff;border:1px dashed #6B7078;color:#4A4F57}
.tile[aria-current="true"]{box-shadow:0 0 0 2px #fff,0 0 0 5px #A8454A}
.tile.rev::after{content:"";position:absolute;top:4px;right:4px;width:9px;height:9px;border-radius:50%;background:#F0A9AB;border:1px solid #7E3236}
.leyenda{display:flex;gap:8px 16px;flex-wrap:wrap;font-size:13px;color:#4A4F57}
.leyenda span{display:flex;align-items:center;gap:6px}
.sw{width:14px;height:14px;border-radius:4px;display:inline-block}
.aviso{font-size:14px;color:#8A3A12;background:#FBEBDD;border-radius:8px;padding:10px 14px;display:flex;gap:6px 16px;align-items:center;flex-wrap:wrap}
.aviso.ok{color:#1E4C7A;background:#E3ECF4}
.guard{font-size:13px;color:#4A4F57;min-height:20px}
.teclas{display:none;font-size:13px;color:#4A4F57}
@media (hover:hover) and (pointer:fine){.teclas{display:block}}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:16px}
.kpi b{display:block;font-size:32px;font-weight:600;line-height:1}
.kpi small{display:block;font-size:13px;color:#4A4F57;margin-top:4px}
.nota{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;font-size:64px;font-weight:600;line-height:1}
.nota small{font-family:Inter,system-ui,sans-serif;font-size:18px;font-weight:500;color:#C9CDD3}
.reparto{display:flex;height:14px;border-radius:7px;overflow:hidden;gap:2px}
.chips{display:flex;gap:8px;flex-wrap:wrap}
.chip{background:#fff;color:#1F2328;border:1px solid #D5CCC1;border-radius:999px;padding:8px 14px;font-size:14px;font-weight:500}
.chip[aria-pressed="true"],.chip.marcada{background:#1F2328;color:#fff;border-color:#1F2328}
.et{font-size:13px;font-weight:600;border-radius:999px;padding:4px 12px;background:#EFEAE3;color:#4A4F57;white-space:nowrap}
.et.bien{background:#E3ECF4;color:#1E4C7A}.et.mal{background:#FBEDED;color:#7E3236}
.porque{background:#FAF8F5;border:1px solid #E8E2DA;border-left:4px solid #A8454A;border-radius:12px;padding:16px 20px;overflow-wrap:anywhere;white-space:pre-line}
.porque b{display:block;margin-bottom:4px}
.porque a{color:#A8454A;font-weight:600;text-underline-offset:2px}.porque a:hover{color:#7E3236}
.form{background:#FAF8F5;border:1px solid #E8E2DA;border-radius:12px;padding:20px;display:flex;flex-direction:column;gap:14px}
.form label{display:flex;flex-direction:column;gap:6px;font-size:14px;font-weight:600}
select,textarea{width:100%;background:#fff;color:#1F2328;border:1px solid #857A6F;border-radius:8px;padding:10px 12px;font-size:16px;min-height:44px;font-weight:400}
.graf{height:150px;display:flex;align-items:flex-end;gap:4px;border-bottom:1px solid #D5CCC1;position:relative}
.graf .ref{position:absolute;left:0;right:0;bottom:50%;border-top:1px dashed #857A6F}
.graf .bar{flex:1;border-radius:4px 4px 0 0;min-height:2px}
.pie{display:flex;justify-content:space-between;gap:8px;font-size:12px;color:#5E636B}
.tema{display:grid;grid-template-columns:44px minmax(0,1fr) 120px 56px;gap:4px 14px;align-items:center;padding:10px 0;border-top:1px solid #EFEAE3;font-size:14px}
.tema .barra>div{background:#1E4C7A}
.tema .pct{text-align:right}
.filtros{display:flex;gap:16px 24px;flex-wrap:wrap;align-items:flex-end}
.filtros label{display:flex;flex-direction:column;gap:6px;font-size:14px;font-weight:600;flex:1 1 260px;max-width:460px;min-width:0}
.errs{list-style:none;margin:0;padding:0}
.err{display:grid;grid-template-columns:52px minmax(0,1fr) 84px 88px;gap:4px 16px;align-items:start;padding:16px 0;border-top:1px solid #EFEAE3}
.err p{overflow-wrap:anywhere;white-space:pre-line}
.err .veces{text-align:right;white-space:nowrap}
.err .et{justify-self:end}
.tabla{overflow-x:auto;position:relative}
table{width:100%;border-collapse:collapse;font-size:14px;min-width:620px}
th{text-align:left;color:#4A4F57;font-size:13px;font-weight:600;padding:8px 12px}
td{padding:6px 12px;border-top:1px solid #EFEAE3}
th:first-child,td:first-child{padding-left:0}
th:last-child,td:last-child{padding-right:0;text-align:right}
.tarjetas{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:20px}
.datos{display:grid;grid-template-columns:1fr auto;gap:8px 12px;font-size:14px;margin:0}
.datos dt{color:#4A4F57}.datos dd{margin:0;font-weight:600;text-align:right}
.seg{display:flex;gap:6px;flex-wrap:wrap}
.seg button{background:#fff;color:#1F2328;border:1px solid #D5CCC1;padding:9px 14px;font-size:14px}
.seg button[aria-pressed="true"]{background:#1F2328;color:#fff;border-color:#1F2328}
summary{cursor:pointer;font-weight:600;min-height:44px;display:flex;align-items:center;gap:8px}
summary::before{content:"▸"}details[open]>summary::before{content:"▾"}
.estado{padding:72px 24px;text-align:center;color:#4A4F57;display:flex;flex-direction:column;gap:16px;align-items:center}
.estado a{color:#A8454A;font-weight:600;overflow-wrap:anywhere}
.oculto{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@container (max-width:700px){
  .wrap{padding:16px 12px 32px;gap:18px}
  table{min-width:0;font-size:13px}
  th:nth-child(3),td:nth-child(3),th:nth-child(4),td:nth-child(4){display:none}
  th,td{padding-left:0;padding-right:8px}
  th:last-child,td:last-child{padding-right:0;text-align:right}
  h1{font-size:30px}
  .panel{padding:18px}
  .oscuro{padding:18px}
  .enun{font-size:18px}
  .pie-test button{flex:1 1 40%}
  .main:has(.reloj) .lado{display:contents}
  .main:has(.reloj) .reloj{order:-1;width:100%}
  /* Con el cronómetro oculto, la pregunta va antes: en el móvil cada línea cuenta. */
  .main:has(.reloj .quieto) .reloj{order:0}
  .cab:has([data-acc="salir"]) .acc button{padding:8px 12px;font-size:14px}
  .reloj .oscuro{padding:14px 18px;gap:6px}
  .main:has(.reloj) .lado .panel{width:100%}
  .tema{grid-template-columns:40px minmax(0,1fr) 52px}
  .err{grid-template-columns:auto minmax(0,1fr) auto;align-items:center}
  .err p{grid-column:1/4;grid-row:2}
  .err .veces{text-align:left}
  .tema .barra{grid-column:2/4;grid-row:2}
}
@media (prefers-reduced-motion:no-preference){button{transition:background-color .15s,border-color .15s}}
`;

const REPASO = 25; // preguntas por repaso, como en el panel
const LETRAS = ['A', 'B', 'C', 'D'];
const MOTIVOS = [
  ['respuesta_incorrecta', 'La respuesta marcada como correcta no lo es'],
  ['varias_correctas', 'Hay varias respuestas correctas'],
  ['ninguna_correcta', 'Ninguna respuesta es correcta'],
  ['enunciado_ambiguo', 'El enunciado es ambiguo'],
  ['desactualizada', 'Está desactualizada'],
  ['errata', 'Tiene una errata'],
  ['formato', 'Se ve mal'],
  ['otro', 'Otro motivo']
];
const ESTADOS_INC = { pendiente: 'Pendiente', en_revision: 'En revisión', resuelta: 'Resuelta', descartada: 'Descartada' };

function esc(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function num(v, dec) {
  if (v == null || v === '' || isNaN(v)) return '–';
  const [ent, frac] = Math.abs(Number(v)).toFixed(dec || 0).split('.');
  return (Number(v) < 0 ? '−' : '') + ent.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (frac ? ',' + frac : '');
}
function plural(n, uno, varios) { return num(n) + ' ' + (Number(n) === 1 ? uno : varios); }
function reloj(s) {
  const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60;
  return (h ? h + ':' : '') + String(m).padStart(2, '0') + ':' + String(x).padStart(2, '0');
}
function duracion(s) {
  if (s == null) return '–';
  const m = Math.round(Number(s) / 60);
  if (m < 1) return 'menos de 1 min';
  return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : '');
}
function fecha(iso) {
  if (!iso) return '–';
  // Las fechas sin hora (ie_evolucion) se fijan a mediodía para que no cambien de día.
  const d = new Date(String(iso).length === 10 ? iso + 'T12:00:00Z' : iso);
  return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', timeZone: 'Europe/Madrid' });
}
function tipoTest(t) {
  const c = t.configuracion || {};
  if (t.es_simulacro) return 'Simulacro';
  if (c.modo === 'repaso') return { errores: 'Repaso de errores', nunca_acertadas: 'Nunca acertadas', nuevas: 'Preguntas nuevas', vistas: 'Preguntas ya vistas', hoy: 'Test de hoy', dudosas: 'Dudosas y en blanco', mas_falladas: 'Las más falladas', fallos_test: 'Fallos de un test' }[c.modalidad] || 'Repaso';
  return t.tipo === 'monotema' ? 'Monotema' : 'Multitema';
}
function temasTest(t) {
  const c = t.configuracion || {};
  return Array.isArray(c.temas) ? c.temas.map(String) : [];
}
function resumenTemas(t) {
  const ts = temasTest(t);
  if (!ts.length) return '';
  return ts.length === 1 ? 'Tema ' + ts[0] : ts.length > 6 ? ts.length + ' temas' : 'Temas ' + ts.join(', ');
}
function resultado(p) {
  if (p.anulada) return 'anulada';
  if (p.computable === false) return 'reserva';
  return p.respuesta == null ? 'blanco' : p.es_correcta ? 'bien' : 'mal';
}
// Lo que el opositor elige sobre el cronómetro y el tiempo que lleva se guardan en su navegador.
const memoria = {
  leer(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  poner(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } },
  borrar(k) { try { localStorage.removeItem(k); } catch (e) { /* sin almacenamiento */ } }
};
// La elige el opositor en el panel.
const correccion = () => (memoria.leer('ie-correccion') === 'momento' ? 'momento' : 'final');
// Explicación con sus enlaces al BOE: [[desde, hasta, url], …], calculados en public/enlaces-boe.js.
function explicacion(p) {
  const t = String(p.justificacion || '').trim();
  let hasta = 0;
  let html = '';
  (p.enlaces || []).forEach(([a, b, url]) => {
    if (!/^https:\/\/(www\.boe\.es|eur-lex\.europa\.eu)\//.test(url) || a < hasta) return;
    html += esc(t.slice(hasta, a)) + `<a href="${esc(url)}" target="_blank" rel="noopener" title="Abrir en ${url.includes('boe.es') ? 'el BOE' : 'EUR-Lex'}, en otra pestaña">${esc(t.slice(a, b))}</a>`;
    hasta = b;
  });
  return html + esc(t.slice(hasta));
}
const ETIQUETA = { bien: 'Acertada', mal: 'Fallada', blanco: 'En blanco', anulada: 'Anulada', reserva: 'Reserva no usada' };

// Lo ve quien entra con una cuenta sin acceso a los tests.
const SIN_ACCESO = '<div class="estado" role="status"><div>Tu usuario no tiene acceso a la herramienta de test, lamentamos el inconveniente.<br>Si se trata de un error, por favor comunícanoslo escribiendo a <a href="mailto:tests@ingenierosdelestado.es">tests@ingenierosdelestado.es</a></div></div>';

class PantallasIE extends HTMLElement {
  static get observedAttributes() { return ['datos', 'estado']; }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.datos = null;
    this.reiniciar();
    this.onTecla = this.onTecla.bind(this);
  }

  reiniciar() {
    this.i = 0;
    this.confirmando = false;
    this.cancelando = false;
    this.filtro = 'todas';
    this.avisando = null;
    this.borrador = {};
    this.enviadas = new Set();
    this.elegido = null;
    this.cronometro = true;
    this.fin = null;
    this.vencido = false;
    this.verReloj = false;
    this.ayuda = false;
    this.llevado = 0;
  }

  connectedCallback() {
    this.addEventListener('keydown', this.onTecla);
    this.ultimo = Date.now();
    // Wix crea el elemento al cambiar de estado, ya con sus datos: sin el foco dentro, el teclado no responde.
    if (this.enTest) this.focoTitulo = true;
    this.pintar();
    this.arrancarReloj();
  }

  disconnectedCallback() {
    this.removeEventListener('keydown', this.onTecla);
    clearInterval(this.tic);
    this.guardarTiempo();
  }

  attributeChangedCallback(nombre, _ant, valor) {
    if (nombre === 'datos') {
      const antes = this.clave();
      this.guardarTiempo();
      try { this.datos = valor ? JSON.parse(valor) : null; } catch (e) { this.datos = null; }
      const cambia = this.clave() !== antes;
      if (cambia) { this.reiniciar(); this.focoTitulo = this.isConnected; }
      if (this.datos && this.datos.vista === 'test') this.prepararTest(cambia);
      if (this.datos && this.datos.vista === 'resultado') memoria.borrar('ie-tiempo-' + this.datos.test.id);
      this.pintar();
      this.arrancarReloj();
      if (cambia && this.isConnected && this.datos) {
        // Al cambiar de pantalla, el foco y la vista van al título.
        if (this.getBoundingClientRect().top < 0) this.scrollIntoView({ block: 'start' });
      }
      if (this.subirLista) {
        // Al pasar de página, a la primera pregunta de la lista.
        this.subirLista = false;
        const titulo = this.shadowRoot.getElementById('t-errs');
        if (titulo) { titulo.tabIndex = -1; titulo.focus({ preventScroll: true }); titulo.scrollIntoView({ block: 'start' }); }
      }
      return;
    }
    const v = valor || '';
    if (v === 'cancelado' && this.enTest) {
      // Test borrado: tampoco queda aquí ni su tiempo.
      clearInterval(this.tic);
      memoria.borrar('ie-tiempo-' + this.datos.test.id);
      this.datos = null;
      this.reiniciar();
    }
    if (v.startsWith('incidencia-ok:')) { this.enviadas.add(v.slice(14)); this.avisando = null; this.borrador = {}; }
    if (v.startsWith('corregida:') && this.enTest) {
      const r = JSON.parse(v.slice(10));
      const p = this.datos.test.preguntas.find((x) => x.id === r.id);
      if (p) Object.assign(p, r);
      this.pintar();
      // La explicación queda a la vista y el foco, en el botón que sigue.
      const caja = this.shadowRoot.getElementById('solucion');
      if (caja && p && p === this.datos.test.preguntas[this.i]) { this.enfocar('.pie-test .b-prim'); caja.scrollIntoView({ block: 'nearest' }); }
      return;
    }
    if (v.startsWith('error:')) { this.confirmando = false; this.cancelando = false; this.subirLista = false; }
    // Guardar una respuesta solo cambia el aviso: no se repinta la pregunta.
    const g = this.shadowRoot.getElementById('guard');
    if (g && /^(guardando|guardado|sin-guardar:)/.test(v) && !this.repintarTrasEstado) { g.innerHTML = this.htmlGuardado(); this.enlazar(g); return; }
    this.repintarTrasEstado = /^(procesando|error:)/.test(v);
    this.pintar();
  }

  clave() {
    const d = this.datos;
    return d ? d.vista + ':' + ((d.test && d.test.id) || '') : '';
  }

  prepararTest(nuevo) {
    const t = this.datos.test;
    if (nuevo) {
      const k = t.preguntas.findIndex((p) => p.respuesta == null);
      this.i = k < 0 ? 0 : k;
    }
    // Sin fecha límite no hay cuenta atrás, aunque el servidor mande 0 segundos restantes.
    this.fin = t.es_simulacro && t.fecha_limite ? Date.now() + Number(t.segundos_restantes) * 1000 : null;
    this.vencido = false;
    if (nuevo) {
      this.ultimo = Date.now();
      // Con límite se ve de entrada, porque al acabar se entrega solo. Sin límite, solo si el opositor lo pide.
      this.verReloj = Boolean(this.fin);
      this.llevado = Number(memoria.leer('ie-tiempo-' + t.id)) || 0;
    }
  }

  get estado() { return this.getAttribute('estado') || ''; }
  get ocupado() { return this.estado === 'procesando'; }

  emitir(detalle) {
    this.dispatchEvent(new CustomEvent('accion', { detail: detalle, bubbles: true, composed: true }));
  }

  // ---------- cronómetro ----------
  get enTest() { return Boolean(this.datos && this.datos.vista === 'test'); }

  arrancarReloj() {
    clearInterval(this.tic);
    if (!this.enTest || !this.isConnected) return;
    this.ultimo = Date.now();
    this.tic = setInterval(() => this.pasoReloj(), 500);
    this.pasoReloj();
  }

  // Sin límite cuenta el tiempo con el test abierto; con límite, lo que queda según el servidor.
  pasoReloj() {
    const ahora = Date.now();
    if (this.clientWidth) this.llevado += ahora - this.ultimo;
    this.ultimo = ahora;
    if (!this.fin && ahora - (this.guardadoEn || 0) > 5000) this.guardarTiempo();
    const s = this.fin ? Math.max(0, Math.ceil((this.fin - ahora) / 1000)) : Math.floor(this.llevado / 1000);
    const el = this.shadowRoot.getElementById('crono');
    if (el) { el.textContent = reloj(s); el.classList.toggle('poco', Boolean(this.fin) && s <= 300); }
    if (this.fin && s === 0 && !this.vencido) {
      this.vencido = true;
      clearInterval(this.tic);
      this.emitir({ tipo: 'tiempo', testId: this.datos.test.id });
    }
  }

  guardarTiempo() {
    if (!this.enTest || this.fin) return;
    this.guardadoEn = Date.now();
    memoria.poner('ie-tiempo-' + this.datos.test.id, String(Math.round(this.llevado)));
  }

  htmlReloj() {
    const ayuda = `<button class="ayuda-b" data-acc="ayuda-crono" aria-expanded="${this.ayuda}" aria-label="Sobre el cronómetro">?</button>`;
    const caja = this.ayuda ? `<div class="ayuda" role="dialog" aria-labelledby="t-ayuda"><h2 class="serif" id="t-ayuda" style="font-size:19px">El tiempo, por tu cuenta</h2>
        <p>En el examen, el cronómetro es responsabilidad tuya.</p>
        <p>Para practicar en condiciones lo más reales posibles, cuenta el tiempo de estos tests por tu cuenta, fuera de la herramienta.</p>
        <button class="b-osc" data-acc="cerrar-ayuda">Entendido</button></div>` : '';
    const fin = this.fin ? '<p class="muted peq">Al acabar el tiempo se entrega solo.</p>' : '';
    const bloque = this.verReloj
      ? `<div class="oscuro"><div class="fila"><span class="eyebrow">${this.fin ? 'Tiempo restante' : 'Tiempo que llevas'}</span>${ayuda}</div>
          <div class="fila"><div class="crono serif" id="crono" role="timer"></div><button class="b-fant" data-acc="reloj">Ocultar cronómetro</button></div>${fin}</div>`
      : `<div class="quieto"><div class="fila"><button class="chip" data-acc="reloj">Mostrar cronómetro</button>${ayuda}</div>${fin}</div>`;
    return `<div class="reloj">${bloque}${caja}</div>`;
  }

  // ---------- pintado ----------
  pintar() {
    const e = this.estado;
    let html;
    if (e === 'sin-acceso') html = SIN_ACCESO;
    else if (e === 'cargando' || !this.datos) {
      const error = e.startsWith('error:') ? e.slice(6) : '';
      html = `<div class="estado" role="status">${error ? `<span>${esc(error)}</span><button class="b-sec" data-acc="salir">Volver al inicio</button>` : 'Cargando…'}</div>`;
    } else {
      const v = { test: 'htmlTest', resultado: 'htmlResultado', progreso: 'htmlProgreso', errores: 'htmlErrores', simulacros: 'htmlSimulacros' }[this.datos.vista];
      html = `<div class="wrap">${v ? this[v]() : ''}</div>`;
    }
    const foco = this.selectorFoco();
    this.shadowRoot.innerHTML = `<style>${ESTILOS}</style>${html}`;
    this.enlazar(this.shadowRoot);
    if (this.enTest && this.isConnected && !this.vencido) this.pasoReloj();
    const titulo = this.focoTitulo && this.shadowRoot.querySelector('h1');
    if (titulo) this.focoTitulo = false;
    this.enfocar(titulo ? 'h1' : foco);
  }

  // Control que tiene el foco, para devolvérselo después de repintar.
  selectorFoco() {
    const a = this.shadowRoot.activeElement;
    if (!a) return '';
    if (/^H\d$/.test(a.tagName)) return a.tagName;
    const d = Object.entries(a.dataset)[0];
    return d ? `[data-${d[0]}="${CSS.escape(d[1])}"]` : '';
  }

  enfocar(selector) {
    const el = selector && this.shadowRoot.querySelector(selector);
    if (!el) return;
    if (/^H\d$/.test(el.tagName)) el.tabIndex = -1;
    el.focus({ preventScroll: true });
  }

  htmlError() {
    return this.estado.startsWith('error:') ? `<div class="aviso" role="alert">${esc(this.estado.slice(6))}</div>` : '';
  }

  htmlGuardado() {
    const e = this.estado;
    if (e === 'guardando') return 'Guardando…';
    if (e === 'guardado') return 'Respuestas guardadas';
    if (e.startsWith('sin-guardar:')) {
      const n = Number(e.slice(12));
      return `<div class="aviso">${n === 1 ? 'Hay 1 respuesta' : `Hay ${n} respuestas`} sin guardar. Comprueba tu conexión.<button class="link" data-acc="reintentar">Reintentar</button></div>`;
    }
    return 'Tus respuestas se guardan solas';
  }

  // ---------- hacer el test ----------
  htmlTest() {
    const t = this.datos.test;
    const ps = t.preguntas;
    const p = ps[this.i];
    const hechas = ps.filter((x) => x.respuesta != null).length;
    const marcadas = ps.filter((x) => x.revision).length;
    const blancos = ps.length - hechas;
    const ultima = this.i === ps.length - 1;
    const momento = (t.configuracion || {}).correccion === 'momento';
    const como = (x) => (x.corregida ? (x.es_correcta ? 'bien' : 'mal') : x.respuesta != null ? 'hecha' : '');
    const dice = (x) => (x.corregida ? (x.es_correcta ? 'acertada' : 'fallada') : x.respuesta != null ? 'respondida' : 'en blanco');
    const comprobar = momento && !p.corregida ? `<button class="b-osc" data-acc="corregir" ${p.respuesta == null || this.ocupado ? 'disabled style="background:#857A6F"' : ''}>${this.ocupado ? 'Comprobando…' : 'Comprobar respuesta'}</button>` : '';
    const sub = t.es_simulacro ? (t.numero_reserva ? `${num(t.numero_ordinarias)} preguntas y ${num(t.numero_reserva)} de reserva` : plural(ps.length, 'pregunta', 'preguntas')) : resumenTemas(t);
    const mapa = `<div class="tiles">${ps.map((x, k) => `<button class="tile ${como(x)} ${x.revision ? 'rev' : ''}" data-ir="${k}" ${k === this.i ? 'aria-current="true"' : ''} aria-label="Pregunta ${k + 1}, ${dice(x)}${x.revision ? ', marcada para revisar' : ''}${x.es_reserva ? ', de reserva' : ''}">${k + 1}</button>`).join('')}</div>
      <div class="leyenda"><span><i class="sw" style="background:#1F2328"></i>Respondida</span>${momento ? '<span><i class="sw" style="background:#5B8FC0"></i>Acierto</span><span><i class="sw" style="background:#A8454A"></i>Fallo</span>' : ''}<span><i class="sw" style="background:#EFEAE3;border:1px solid #D5CCC1"></i>En blanco</span><span><i class="sw" style="background:#F0A9AB;border:1px solid #7E3236;border-radius:50%"></i>Para revisar</span></div>`;
    const entrega = this.confirmando ? `<div class="form" role="group" aria-label="Entregar el test">
        <h2 class="serif" id="t-entrega" style="font-size:20px">¿Entregas ya?</h2>
        <p class="peq">${blancos ? `Dejas ${plural(blancos, 'pregunta', 'preguntas')} en blanco. No restan.` : 'Has respondido todas las preguntas.'}${marcadas ? ` Tienes ${plural(marcadas, 'marcada', 'marcadas')} para revisar.` : ''} Después no podrás cambiar nada.</p>
        <button class="b-prim" data-acc="entregar" ${this.ocupado ? 'disabled' : ''}>${this.ocupado ? 'Corrigiendo…' : 'Entregar y ver la nota'}</button>
        <button class="b-sec" data-acc="no-entregar" ${this.ocupado ? 'disabled' : ''}>Seguir con el test</button></div>`
      : '<button class="b-osc" data-acc="pedir-entrega">Entregar test</button>';
    const que = t.es_simulacro ? 'simulacro' : 'test';
    const cancela = this.cancelando ? `<div class="form" role="group" aria-labelledby="t-cancela">
        <h2 class="serif" id="t-cancela" style="font-size:20px">¿Cancelas el ${que}?</h2>
        <p class="peq">${hechas ? `Se borra${hechas === 1 ? '' : 'n'} ${plural(hechas, 'respuesta', 'respuestas')} y no` : 'No'} tendrás nota. No contará en tu progreso ni en tus errores. No se puede deshacer. Si quieres seguir otro día, usa «Guardar y salir».</p>
        <div class="acc"><button class="b-prim" data-acc="cancelar" ${this.ocupado ? 'disabled' : ''}>${this.ocupado ? 'Cancelando…' : `Sí, cancelar el ${que}`}</button>
        <button class="b-sec" data-acc="no-cancelar" ${this.ocupado ? 'disabled' : ''}>Seguir con el ${que}</button></div></div>` : '';
    return `<div class="cab"><div><span class="eyebrow">${esc(tipoTest(t))}${sub ? `: <span class="det">${esc(sub.charAt(0).toLowerCase() + sub.slice(1))}</span>` : ''}</span><h1 class="serif">Pregunta ${this.i + 1} de ${ps.length}</h1></div>
        <div class="acc"><button class="b-sec" data-acc="pedir-cancelar" aria-expanded="${this.cancelando}">Cancelar ${que}</button><button class="b-sec" data-acc="salir">Guardar y salir</button></div></div>
      ${this.htmlError()}${cancela}
      <div class="main">
        <section class="panel ancha" aria-label="Pregunta ${this.i + 1}">
          ${p.es_reserva ? '<span class="et" style="align-self:flex-start">Pregunta de reserva</span>' : ''}
          <div class="enun" id="enun">${esc(p.enunciado)}</div>
          ${p.corregida ? `<div class="ops">${this.htmlOpciones(p)}</div><div id="solucion" role="status"><p class="et ${p.es_correcta ? 'bien' : 'mal'}" style="display:inline-block;margin-bottom:12px">${p.es_correcta ? 'Acertada' : 'Fallada'}</p>${this.htmlPorque(p)}</div>` : `<div class="ops" role="radiogroup" aria-labelledby="enun">${LETRAS.map((l) => { const s = p.respuesta === l; return `<button class="op" role="radio" aria-checked="${s}" data-op="${l}" ${this.vencido || this.ocupado ? 'disabled' : ''}><span class="let">${l}</span><span>${esc(p[l.toLowerCase()])}</span></button>`; }).join('')}</div>`}
          ${comprobar ? `<div class="acc">${comprobar}</div>` : ''}
          <div class="acc"><button class="chip${p.revision ? ' marcada' : ''}" data-acc="marcar">${p.revision ? 'Desmarcar para revisar' : 'Marcar para revisar'}</button>${p.corregida ? '' : `<button class="chip" data-acc="blanco" ${p.respuesta == null ? 'disabled style="color:#6B7078"' : ''}>Dejar en blanco</button>`}</div>
          <div class="pie-test"><button class="b-sec" data-acc="ant" ${this.i === 0 ? 'disabled' : ''}>Anterior</button>
            ${ultima ? '<button class="b-prim" data-acc="pedir-entrega">Terminar</button>' : '<button class="b-prim" data-acc="sig">Siguiente</button>'}</div>
          <div class="guard" id="guard" role="status">${this.htmlGuardado()}</div>
          <p class="teclas">Con el teclado: A, B, C y D responden;${momento ? ' Intro comprueba la respuesta;' : ''} ← y → cambian de pregunta.</p>
        </section>
        <aside class="lado">
          ${this.htmlReloj()}
          <div class="panel">
            <div style="display:flex;flex-direction:column;gap:8px"><b>${num(hechas)} de ${num(ps.length)} respondidas</b><div class="barra" role="progressbar" aria-label="Respondidas" aria-valuemin="0" aria-valuemax="${ps.length}" aria-valuenow="${hechas}"><div style="width:${100 * hechas / ps.length}%"></div></div></div>
            ${ps.length > 50 ? `<details ${this.mapaAbierto ? 'open' : ''} id="mapa"><summary>Ver todas las preguntas</summary>${mapa}</details>` : mapa}
            ${entrega}
          </div>
        </aside>
      </div>`;
  }

  // ---------- resultado y revisión ----------
  htmlResultado() {
    const t = this.datos.test;
    const ps = t.preguntas;
    const sim = t.es_simulacro;
    const nota = sim ? (t.nota_simulacro_2d ?? t.nota_simulacro) : t.nota_sobre_10;
    const total = (t.aciertos || 0) + (t.errores || 0) + (t.sin_responder || 0) || 1;
    const cuenta = { todas: ps.length, mal: 0, blanco: 0, bien: 0, marcadas: 0 };
    ps.forEach((p) => { const r = resultado(p); if (r in cuenta) cuenta[r]++; if (p.revision) cuenta.marcadas++; });
    const pasa = (p) => this.filtro === 'todas' || (this.filtro === 'marcadas' ? p.revision : resultado(p) === this.filtro);
    const visibles = ps.map((p, k) => [p, k]).filter(([p]) => pasa(p));
    const filtros = [['todas', 'Todas'], ['mal', 'Fallos'], ['blanco', 'En blanco'], ['bien', 'Aciertos'], ['marcadas', 'Marcadas']];
    const x = this.datos.extras || {};
    const fallos = Number(x.fallos) || 0;
    const que = sim ? 'simulacro' : 'test';
    const repasar = !fallos ? '' : x.en_curso ? '' : `<button class="b-prim" data-acc="repasar-fallos" ${this.ocupado ? 'disabled' : ''}>${this.ocupado ? 'Preparando…' : fallos === 1 ? 'Repasar el fallo de este ' + que : `Repasar los ${num(fallos)} fallos de este ${que}`}</button>`;
    const nuevo = `<button class="${repasar ? 'b-sec' : 'b-prim'}" data-acc="${sim ? 'simulacros' : 'salir'}">${sim ? 'Volver a simulacros' : 'Nuevo test'}</button>`;
    const notas = [];
    if (t.motivo_finalizacion && /vencimiento|tiempo/i.test(t.motivo_finalizacion)) notas.push('Se acabó el tiempo y se entregó solo.');
    if (t.numero_anuladas) notas.push(`${plural(t.numero_anuladas, 'pregunta anulada', 'preguntas anuladas')}; ${plural(t.numero_reservas_utilizadas || 0, 'reserva utilizada', 'reservas utilizadas')} en su lugar.`);
    const cfg = t.configuracion || {};
    const maxima = sim ? cfg.puntuacion_maxima || 20 : 10;
    if (sim && cfg.umbral_referencia != null && nota != null) notas.push(`Umbral de referencia: ${num(cfg.umbral_referencia, 2)}. ${Number(nota) >= Number(cfg.umbral_referencia) ? 'Lo has alcanzado.' : 'No lo has alcanzado.'}`);
    if (x.grupo && x.grupo.media != null) {
      const dif = Math.round((Number(nota) - Number(x.grupo.media)) * 100) / 100;
      notas.push(`Media de los otros ${num(x.grupo.opositores)} opositores que lo han hecho: ${num(x.grupo.media, 2)}. ${dif === 0 ? 'Estás justo en la media.' : `Estás ${num(Math.abs(dif), 2)} ${Math.abs(dif) === 1 ? 'punto' : 'puntos'} por ${dif > 0 ? 'encima' : 'debajo'}.`}`);
    } else if (x.grupo && x.grupo.faltan) notas.push('Cuando lo hayan hecho al menos otros cinco opositores, aquí verás su nota media.');
    return `<div class="cab"><div><span class="eyebrow">${esc(tipoTest(t))} terminado</span><h1 class="serif">Tu resultado</h1><p class="muted">${esc([resumenTemas(t), fecha(t.fecha_fin)].filter(Boolean).join(' · '))}</p></div>
        <div class="acc">${sim ? '' : '<button class="b-sec" data-acc="progreso">Ver mi progreso</button>'}${cfg.modalidad === 'errores' ? '<button class="b-sec" data-acc="errores">Ver mis errores</button>' : ''}${nuevo}${repasar}</div></div>
      ${fallos && x.en_curso ? `<p class="muted peq">Para repasar los fallos de este ${que}, termina antes el que tienes a medias.</p>` : ''}${this.avisando ? '' : this.htmlError()}
      <div class="main">
        <div class="oscuro" style="flex:1 1 280px"><span class="eyebrow">Tu nota</span><div class="nota serif">${num(nota, 2)} <small>sobre ${num(maxima)}</small></div><p class="muted peq">Con los fallos descontados: cada error resta un tercio de acierto.</p>${notas.map((n) => `<p class="peq">${esc(n)}</p>`).join('')}</div>
        <div class="panel" style="flex:2 1 420px"><div class="kpis">
            <div class="kpi"><b class="serif">${num(t.aciertos)}</b><small>${Number(t.aciertos) === 1 ? 'acierto' : 'aciertos'}</small></div>
            <div class="kpi"><b class="serif">${num(t.errores)}</b><small>${Number(t.errores) === 1 ? 'fallo' : 'fallos'}</small></div>
            <div class="kpi"><b class="serif">${num(t.sin_responder)}</b><small>en blanco</small></div>
            <div class="kpi"><b class="serif" style="font-size:24px;line-height:32px">${duracion(t.duracion_segundos)}</b><small>de principio a fin</small></div></div>
          <div class="reparto" aria-hidden="true"><div style="background:#5B8FC0;width:${100 * t.aciertos / total}%"></div><div style="background:#A8454A;width:${100 * t.errores / total}%"></div><div style="background:#C9C0B4;flex:1"></div></div>
          <div class="tiles">${ps.map((p, k) => { const r = resultado(p); return `<button class="tile ${r === 'bien' ? 'bien' : r === 'mal' ? 'mal' : r === 'anulada' || r === 'reserva' ? 'anul' : ''}" data-ver="${k}" aria-label="Pregunta ${k + 1}, ${ETIQUETA[r].toLowerCase()}">${k + 1}</button>`; }).join('')}</div>
          <div class="leyenda"><span><i class="sw" style="background:#5B8FC0"></i>Acierto</span><span><i class="sw" style="background:#A8454A"></i>Fallo</span><span><i class="sw" style="background:#EFEAE3;border:1px solid #D5CCC1"></i>En blanco</span>${cuenta.todas > cuenta.mal + cuenta.bien + cuenta.blanco ? '<span><i class="sw" style="border:1px dashed #6B7078"></i>No computa</span>' : ''}</div>
        </div>
      </div>
      <div class="cab"><h2 class="serif">Revisa tus respuestas</h2><div class="chips" role="group" aria-label="Qué preguntas ver">${filtros.filter(([id]) => id === 'todas' || cuenta[id]).map(([id, n]) => `<button class="chip" data-filtro="${id}" aria-pressed="${this.filtro === id}">${n} (${cuenta[id]})</button>`).join('')}</div></div>
      ${visibles.map(([p, k]) => this.htmlRevision(p, k)).join('')}
      <div class="acc">${nuevo}${repasar}</div>`;
  }

  textoReserva(p) {
    if (!p.es_reserva) return '';
    const o = p.reserva_utilizada && this.datos.test.preguntas.find((q) => q.id === p.sustituye_a);
    return o ? ' · reserva, sustituye a la ' + o.orden : ' · reserva';
  }

  // Las cuatro opciones ya corregidas: cuál era y cuál elegiste.
  htmlOpciones(p) {
    return LETRAS.map((l) => {
      const ok = !p.anulada && p.correcta === l, tuya = p.respuesta === l;
      const nota = ok && tuya ? '✓ Tu respuesta, correcta' : ok ? '✓ Correcta' : tuya ? '✕ Tu respuesta' : '';
      return `<div class="op ${ok ? 'bien' : tuya ? 'mal' : ''}"><span class="let">${l}</span><span>${esc(p[l.toLowerCase()])}${nota ? `<em>${nota}</em>` : ''}</span></div>`;
    }).join('');
  }

  htmlPorque(p) {
    if (!p.justificacion || !String(p.justificacion).trim()) return '';
    return `<div class="porque"><b>Por qué</b>${explicacion(p)}${p.fuente ? `<span class="peq muted" style="display:block;margin-top:10px">${esc(p.fuente)}</span>` : ''}</div>`;
  }

  htmlRevision(p, k) {
    const r = resultado(p);
    const id = String(p.id);
    const dificultad = ((this.datos.extras || {}).dificultad || {})[id];
    let aviso;
    if (this.enviadas.has(id)) aviso = '<div class="aviso ok" role="status">Gracias. Un preparador lo revisará y te contestará en un plazo de 3 días laborables. Verás la respuesta en «Mi progreso».</div>';
    else if (this.avisando === id) {
      const b = this.borrador;
      aviso = `<div class="form"><label>¿Qué le pasa a esta pregunta?<select data-campo="motivo">${MOTIVOS.map(([v, n]) => `<option value="${v}" ${b.motivo === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        <label>Explícalo (mínimo 10 caracteres)<textarea data-campo="comentario" rows="3" maxlength="3000">${esc(b.comentario)}</textarea></label>
        ${b.corto ? '<div class="aviso" role="alert">Escribe al menos 10 caracteres para que podamos entenderlo.</div>' : ''}${this.htmlError()}
        <div class="acc"><button class="b-prim" data-acc="enviar-inc" ${this.ocupado ? 'disabled' : ''}>${this.ocupado ? 'Enviando…' : 'Enviar aviso'}</button><button class="b-sec" data-acc="cerrar-inc">Cancelar</button></div></div>`;
    } else aviso = `<button class="link" style="align-self:flex-start" data-avisar="${esc(id)}" aria-label="Avisar de un error en la pregunta ${k + 1}">Avisar de un error</button>`;
    return `<article class="panel" id="p-${k}" tabindex="-1"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><b class="muted">Pregunta ${k + 1}${esc(this.textoReserva(p))}</b><span class="et ${r === 'bien' ? 'bien' : r === 'mal' ? 'mal' : ''}">${ETIQUETA[r]}</span></div>
      ${dificultad == null ? '' : `<p class="peq muted">La falla el ${num(dificultad)} % de los opositores que la han respondido.</p>`}
      <div class="enun" style="font-size:18px">${esc(p.enunciado)}</div>
      ${p.motivo_anulacion ? `<p class="peq muted">Motivo de la anulación: ${esc(p.motivo_anulacion)}</p>` : ''}
      <div class="ops">${this.htmlOpciones(p)}</div>
      ${this.htmlPorque(p)}
      ${aviso}</article>`;
  }

  // ---------- lista de errores ----------
  // No enseña la respuesta correcta, para no estropear el repaso.
  htmlErrores() {
    const d = this.datos;
    const temas = d.temas || [];
    const tema = temas.find((t) => t.tema === d.tema);
    const suma = (campo) => (tema ? [tema] : d.tema ? [] : temas).reduce((s, t) => s + (Number(t[campo]) || 0), 0);
    const pend = suma('pendientes'), corr = suma('corregidos');
    const n = Math.min(REPASO, pend);
    const offset = Number(d.offset) || 0;
    const limite = Number(d.limite) || 25;
    const lista = d.errores || [];
    const cab = `<div class="cab"><div><span class="eyebrow">Primer examen <span class="det">(test)</span> · IIE</span><h1 class="serif">Mis errores</h1><p class="sub">Las preguntas que has fallado en tus tests. Cuando aciertas una, pasa de «Fallada» a «Acertada».</p></div><button class="b-sec" data-acc="salir">Volver al inicio</button></div>${this.htmlError()}`;
    if (!temas.length) return `${cab}<div class="panel"><h2 class="serif">Todavía no tienes errores</h2><p class="muted">Aquí aparecerán las preguntas que falles cuando entregues un test.</p></div>`;
    const donde = tema ? ' del tema ' + tema.tema : '';
    let repaso;
    if (d.enCurso) repaso = `<p class="muted peq">Tienes un test a medias. Entrégalo antes de empezar un repaso.</p><button class="b-claro" style="align-self:flex-start" data-abrir="${esc(d.enCurso.id)}">Continuar test</button>`;
    else if (pend) repaso = `<p class="muted peq">${pend > n ? `Un test con los ${num(n)} que más veces has fallado.` : 'Un test solo con estas preguntas.'} Si dejas una en blanco, sigue pendiente.</p><button class="b-claro" style="align-self:flex-start" data-acc="repasar" ${this.ocupado ? 'disabled' : ''}>Repasar ${plural(n, 'error', 'errores')}${donde}</button>`;
    else repaso = '<p class="muted peq">Has vuelto a acertar todas las que habías fallado.</p>';
    const filas = lista.map((e) => `<li class="err"><b>${esc(e.tema)}</b><p>${esc(e.enunciado)}</p><span class="muted peq veces">${plural(e.veces, 'fallo', 'fallos')}</span><span class="et ${e.pendiente ? 'mal' : 'bien'}">${e.pendiente ? ETIQUETA.mal : ETIQUETA.bien}</span></li>`).join('');
    const rango = lista.length ? `${num(offset + 1)}–${num(offset + lista.length)} de ${num(d.total)}` : '';
    return `${cab}
      <div class="oscuro"><span class="eyebrow">Pendientes${donde}</span><div class="crono serif">${num(pend)}</div>${repaso}</div>
      <section class="panel" aria-labelledby="t-errs">
        <div class="filtros"><label>Tema<select data-sel="tema"><option value="">Todos los temas</option>${temas.map((t) => `<option value="${esc(t.tema)}" ${t.tema === d.tema ? 'selected' : ''}>${t.nombre && t.nombre !== 'Tema ' + t.tema ? `${esc(t.tema)} · ${esc(t.nombre)}` : `Tema ${esc(t.tema)}`}</option>`).join('')}</select></label>
          <div class="chips" role="group" aria-label="Qué errores ver">${[['todos', 'Todas', pend + corr], ['pendientes', 'Falladas', pend], ['corregidos', 'Acertadas', corr]].map(([v, t, c]) => `<button class="chip" data-err="${v}" aria-pressed="${(d.estado || 'todos') === v}">${t} (${num(c)})</button>`).join('')}</div></div>
        <div class="cab"><h2 class="serif" id="t-errs">${tema ? `Tema ${esc(tema.tema)}` : 'Preguntas que has fallado'}</h2><span class="muted peq" role="status">${rango}</span></div>
        ${filas ? `<ul class="errs">${filas}</ul>` : '<p class="muted">No hay preguntas que mostrar con este filtro.</p>'}
        ${offset > 0 || d.hay_mas ? `<div class="acc"><button class="b-sec" data-errpag="${Math.max(0, offset - limite)}" ${offset > 0 ? '' : 'disabled'}>Anteriores</button><button class="b-sec" data-errpag="${offset + limite}" ${d.hay_mas ? '' : 'disabled'}>Siguientes</button></div>` : ''}
      </section>`;
  }

  pedirErrores(cambio) {
    const { tema, estado } = this.datos;
    this.emitir({ tipo: 'errores', tema: tema || null, estado: estado || 'todos', offset: 0, ...cambio });
  }

  // ---------- progreso ----------
  htmlProgreso() {
    const d = this.datos;
    const s = d.estadisticas || {};
    const h = d.historial || { tests: [] };
    const ev = (d.evolucion || []).slice(-30);
    const temas = d.temas || [];
    const activos = temas.filter((t) => Number(t.intentos) > 0);
    const bar = ev.map((x) => { const n = Number(x.nota_media); return `<div class="bar" style="height:${Math.min(100, Math.max(1.5, n * 10))}%;background:${n >= 5 ? '#5B8FC0' : '#C9C0B4'}" title="${esc(fecha(x.fecha))}: ${num(n, 1)}"></div>`; }).join('');
    const filas = (h.tests || []).map((t) => {
      const curso = t.estado === 'en_curso';
      const nota = curso ? 'A medias' : t.es_simulacro ? num(t.nota_simulacro, 2) + ' / 20' : num(t.nota_sobre_10, 1);
      return `<tr><td class="muted">${esc(fecha(t.fecha_fin || t.fecha_inicio))}</td><td>${esc(tipoTest(t))}</td><td>${esc(temasTest(t).length > 6 ? temasTest(t).length + ' temas' : temasTest(t).join(', ') || '–')}</td><td>${curso ? `${num(t.respondidas)} de ${num(t.numero_preguntas)}` : `${num(t.aciertos)} · ${num(t.errores)} · ${num(t.sin_responder)}`}</td><td style="font-weight:600;white-space:nowrap">${nota}</td><td><button class="link" data-abrir="${esc(t.id)}" aria-label="${curso ? 'Continuar' : 'Revisar'} el test del ${esc(fecha(t.fecha_inicio))}">${curso ? 'Continuar' : 'Revisar'}</button></td></tr>`;
    }).join('');
    const filtro = h.filtro || 'todos';
    const offset = Number(h.offset) || 0;
    const limite = Number(h.limite) || 20;
    const inc = d.incidencias || [];
    return `<div class="cab"><div><span class="eyebrow">Primer examen <span class="det">(test)</span> · IIE</span><h1 class="serif">Mi progreso</h1></div><div class="acc"><button class="b-sec" data-acc="errores">Ver mis errores</button><button class="b-prim" data-acc="salir">Volver al inicio</button></div></div>
      ${this.htmlError()}
      <div class="panel"><div class="kpis">
        <div class="kpi"><b class="serif">${num(s.tests_finalizados)}</b><small>tests terminados</small></div>
        <div class="kpi"><b class="serif">${num(s.nota_media, 2)}</b><small>nota media</small></div>
        <div class="kpi"><b class="serif">${num(s.mejor_nota, 2)}</b><small>mejor nota</small></div>
        <div class="kpi"><b class="serif">${s.porcentaje_aciertos == null ? '–' : num(s.porcentaje_aciertos) + ' %'}</b><small>de aciertos al responder</small></div>
        <div class="kpi"><b class="serif">${num(s.preguntas_distintas_respondidas)}</b><small>preguntas distintas</small></div>
        <div class="kpi"><b class="serif">${num(s.simulacros_finalizados)}</b><small>simulacros</small></div>
      </div></div>
      <div class="panel"><h2 class="serif">Cómo evoluciona tu nota</h2>${ev.length ? `<div class="graf" role="img" aria-label="Nota media de los últimos ${ev.length} días con tests. La última, ${num(ev[ev.length - 1].nota_media, 1)} sobre 10"><div class="ref"></div>${bar}</div><div class="pie"><span>${esc(fecha(ev[0].fecha))}</span><span>nota media por día, sobre 10; línea: 5</span><span>${esc(fecha(ev[ev.length - 1].fecha))}</span></div>` : '<p class="muted">Aquí verás tu nota día a día cuando termines tu primer test.</p>'}</div>
      <section class="panel" aria-labelledby="t-hist"><div class="cab"><h2 class="serif" id="t-hist">Historial</h2><div class="chips">${[['todos', 'Todos'], ['finalizado', 'Terminados'], ['en_curso', 'A medias']].map(([v, n]) => `<button class="chip" data-hist="${v}" aria-pressed="${filtro === v}">${n}</button>`).join('')}</div></div>
        ${filas ? `<div class="tabla"><table><thead><tr><th>Fecha</th><th>Tipo</th><th>Temas</th><th>Aciertos · fallos · blancos</th><th>Nota</th><th><span class="oculto">Acción</span></th></tr></thead><tbody>${filas}</tbody></table></div>` : '<p class="muted">No hay tests que mostrar.</p>'}
        ${offset > 0 || h.hay_mas ? `<div class="acc"><button class="b-sec" data-pag="${Math.max(0, offset - limite)}" ${offset > 0 ? '' : 'disabled'}>Más recientes</button><button class="b-sec" data-pag="${offset + limite}" ${h.hay_mas ? '' : 'disabled'}>Más antiguos</button></div>` : ''}
      </section>
      <section class="panel" aria-labelledby="t-temas"><div><h2 class="serif" id="t-temas">Tema a tema</h2><p class="muted peq">Porcentaje de aciertos en las preguntas que has respondido.</p></div>
        <div>${activos.length ? activos.map((t) => `<div class="tema"><b>${esc(t.tema)}</b><span>${esc(t.nombre)}<span class="muted peq" style="display:block">${num(t.preguntas_publicadas_respondidas)} de ${num(t.preguntas_disponibles)} preguntas vistas</span></span><div class="barra" aria-hidden="true"><div style="width:${Number(t.porcentaje_aciertos) || 0}%"></div></div><span class="pct">${t.porcentaje_aciertos == null ? '–' : num(t.porcentaje_aciertos) + ' %'}</span></div>`).join('') : '<p class="muted">Todavía no has practicado ningún tema.</p>'}</div></section>
      ${inc.length ? `<section class="panel" aria-labelledby="t-inc"><h2 class="serif" id="t-inc">Tus avisos de errores</h2>${inc.map((x) => `<div style="border-top:1px solid #EFEAE3;padding-top:14px;display:flex;flex-direction:column;gap:6px"><div style="display:flex;justify-content:space-between;gap:12px"><b>Tema ${esc(x.tema)}</b><span class="et">${esc(ESTADOS_INC[x.estado] || String(x.estado).replace(/_/g, ' '))}</span></div><p class="peq">${esc(x.enunciado)}</p><p class="peq muted">Tu aviso del ${esc(fecha(x.fecha_creacion))}: ${esc(x.comentario)}</p>${x.respuesta_preparador ? `<div class="porque peq"><b>Respuesta del preparador</b>${esc(x.respuesta_preparador)}</div>` : ''}</div>`).join('')}</section>` : ''}`;
  }

  // ---------- simulacros ----------
  htmlSimulacros() {
    const d = this.datos;
    const c = d.enCurso;
    const cont = c ? `<div class="oscuro"><span class="eyebrow">Tienes un ${c.es_simulacro ? 'simulacro' : 'test'} a medias</span><b style="font-size:20px">${num(c.respondidas)} de ${num(c.numero_preguntas)} respondidas</b><p class="muted peq">${c.es_simulacro ? 'Si tiene límite de tiempo, sigue corriendo.' : 'Entrégalo antes de empezar un simulacro.'}</p><button class="b-claro" style="align-self:flex-start" data-abrir="${esc(c.id)}" data-sim-si="${Boolean(c.es_simulacro)}">Continuar</button></div>` : '';
    const tarjetas = (d.simulacros || []).map((s) => {
      const abierto = this.elegido === s.codigo;
      const bloques = s.oficial ? [] : s.distribucion || [];
      const min = s.tiempo_segundos ? duracion(s.tiempo_segundos) : 'Sin límite';
      const crono = s.permite_sin_cronometro && s.tiempo_segundos;
      let pie;
      if (!s.disponible) pie = `<p class="muted peq">${s.oficial ? 'Necesitas tener en tu matrícula todos los temas del examen.' : 'Aún no hay preguntas suficientes en tus temas para este simulacro.'}</p>`;
      else if (abierto) pie = `<div class="form">${crono ? `<div style="display:flex;flex-direction:column;gap:6px"><span class="peq" id="l-cr"><b>Tiempo</b></span><div class="seg" role="group" aria-labelledby="l-cr"><button data-crono="1" aria-pressed="${this.cronometro}">Con límite de tiempo</button><button data-crono="0" aria-pressed="${!this.cronometro}">Sin límite</button></div></div>` : ''}
          <p class="peq">${s.tiempo_segundos && (this.cronometro || !crono) ? `Tendrás ${esc(min)}. El tiempo empieza al pulsar y no se detiene aunque salgas.` : 'Sin límite de tiempo: puedes salir y seguir otro día.'}</p>
          <button class="b-prim" data-acc="crear-sim" ${this.ocupado ? 'disabled' : ''}>${this.ocupado ? 'Preparando…' : 'Empezar ahora'}</button><button class="b-sec" data-acc="cerrar-sim" ${this.ocupado ? 'disabled' : ''}>Cancelar</button></div>`;
      else pie = `<button class="b-prim" style="align-self:flex-start" data-sim="${esc(s.codigo)}" ${c ? 'disabled' : ''}>Hacer este simulacro</button>`;
      return `<div class="panel">${s.oficial ? '<span class="et bien" style="align-self:flex-start">Examen oficial</span>' : ''}<h2 class="serif">${esc(s.nombre)}</h2>${s.descripcion ? `<p class="muted peq">${esc(s.descripcion)}</p>` : ''}
        <dl class="datos"><dt>Preguntas</dt><dd>${num(s.numero_preguntas)}${s.preguntas_reserva ? ` + ${num(s.preguntas_reserva)} de reserva` : ''}</dd>${bloques.length ? `<dt>Temas</dt><dd>${bloques.length > 1 ? 'Todos los tuyos' : 'Todos los tuyos del bloque ' + esc(bloques[0].bloque)}</dd>` : ''}${bloques.length > 1 ? `<dt>Reparto</dt><dd>${bloques.every((x) => x.preguntas === bloques[0].preguntas) ? num(bloques[0].preguntas) + ' por bloque' : bloques.map((x) => `${num(x.preguntas)} del bloque ${esc(x.bloque)}`).join(' y ')}</dd>` : ''}<dt>Tiempo</dt><dd>${esc(min)}${crono ? ', opcional' : ''}</dd><dt>Cada error resta</dt><dd>1/3 de acierto</dd><dt>Nota</dt><dd>sobre ${num(s.puntuacion_maxima)}</dd></dl><div style="margin-top:auto;display:flex;flex-direction:column">${pie}</div></div>`;
    }).join('');
    return `<div class="cab"><div><span class="eyebrow">Primer examen <span class="det">(test)</span> · IIE</span><h1 class="serif">Simulacros</h1><p class="sub">El examen, antes del examen: mismas reglas y misma forma de puntuar.</p></div><button class="b-sec" data-acc="tests">Volver a los tests</button></div>
      ${this.htmlError()}${cont}
      ${tarjetas ? `<div class="tarjetas">${tarjetas}</div>` : '<div class="panel"><h2 class="serif">Ahora no hay simulacros abiertos</h2><p class="muted">Mientras tanto puedes montar un test con los temas que elijas.</p></div>'}`;
  }

  // ---------- eventos ----------
  enlazar(raiz) {
    const al = (sel, fn) => raiz.querySelectorAll(sel).forEach((b) => b.addEventListener('click', () => fn(b.dataset, b)));
    al('[data-acc]', (x) => this.accion(x.acc));
    al('[data-op]', (x) => this.responder(x.op));
    al('[data-ir]', (x) => this.ir(Number(x.ir), `[data-ir="${x.ir}"]`));
    al('[data-ver]', (x) => {
      this.filtro = 'todas';
      this.pintar();
      const el = this.shadowRoot.getElementById('p-' + x.ver);
      el.scrollIntoView({ block: 'start' });
      el.focus({ preventScroll: true });
    });
    al('[data-filtro]', (x) => { this.filtro = x.filtro; this.repintar(`[data-filtro="${x.filtro}"]`); });
    al('[data-avisar]', (x) => { this.avisando = x.avisar; this.borrador = { motivo: MOTIVOS[0][0], comentario: '' }; this.repintar('[data-campo="motivo"]'); });
    al('[data-abrir]', (x) => this.emitir({ tipo: 'abrir', testId: x.abrir, ...(x.simSi ? { esSimulacro: x.simSi === 'true' } : {}) }));
    al('[data-hist]', (x) => this.emitir({ tipo: 'historial', filtro: x.hist, offset: 0 }));
    al('[data-pag]', (x) => this.emitir({ tipo: 'historial', filtro: (this.datos.historial || {}).filtro || 'todos', offset: Number(x.pag) }));
    al('[data-err]', (x) => this.pedirErrores({ estado: x.err }));
    al('[data-errpag]', (x) => { this.subirLista = true; this.pedirErrores({ offset: Number(x.errpag) }); });
    raiz.querySelectorAll('[data-sel="tema"]').forEach((c) => c.addEventListener('change', () => this.pedirErrores({ tema: c.value || null })));
    al('[data-sim]', (x) => { this.elegido = x.sim; this.cronometro = true; this.repintar('[data-acc="crear-sim"]'); });
    al('[data-crono]', (x) => { this.cronometro = x.crono === '1'; this.repintar(`[data-crono="${x.crono}"]`); });
    raiz.querySelectorAll('[data-campo]').forEach((c) => c.addEventListener('input', () => { this.borrador[c.dataset.campo] = c.value; }));
    const mapa = raiz.querySelector('#mapa');
    if (mapa) mapa.addEventListener('toggle', () => { this.mapaAbierto = mapa.open; });
  }

  accion(a) {
    const t = this.datos && this.datos.test;
    if (a === 'sig') this.ir(this.i + 1, 'h1');
    else if (a === 'ant') this.ir(this.i - 1, 'h1');
    else if (a === 'marcar') { const p = t.preguntas[this.i]; p.revision = !p.revision; this.guardar(p, '[data-acc="marcar"]'); }
    else if (a === 'blanco') this.responder(null);
    else if (a === 'reloj') {
      this.verReloj = !this.verReloj;
      this.repintar('[data-acc="reloj"]');
    } else if (a === 'ayuda-crono') { this.ayuda = !this.ayuda; this.repintar(`[data-acc="${this.ayuda ? 'cerrar-ayuda' : 'ayuda-crono'}"]`); }
    else if (a === 'cerrar-ayuda') { this.ayuda = false; this.repintar('[data-acc="ayuda-crono"]'); }
    else if (a === 'pedir-entrega') { this.confirmando = true; this.cancelando = false; this.repintar('[data-acc="entregar"]'); }
    else if (a === 'no-entregar') { this.confirmando = false; this.repintar('[data-acc="pedir-entrega"]'); }
    else if (a === 'pedir-cancelar') { this.cancelando = true; this.confirmando = false; this.repintar('#t-cancela'); }
    else if (a === 'no-cancelar') { this.cancelando = false; this.repintar('[data-acc="pedir-cancelar"]'); }
    else if (a === 'cancelar') this.emitir({ tipo: 'cancelar', testId: t.id });
    else if (a === 'corregir') this.corregir();
    else if (a === 'repasar-fallos') this.emitir({ tipo: 'repasar-fallos', testId: t.id, correccion: correccion() });
    else if (a === 'entregar') this.emitir({ tipo: 'entregar', testId: t.id });
    else if (a === 'cerrar-inc') { const id = this.avisando; this.avisando = null; this.repintar(`[data-avisar="${id}"]`); }
    else if (a === 'enviar-inc') {
      const b = this.borrador;
      b.corto = String(b.comentario || '').trim().length < 10;
      if (b.corto) this.repintar('[data-campo="comentario"]');
      else this.emitir({ tipo: 'incidencia', testId: t.id, preguntaId: this.avisando, motivo: b.motivo, comentario: b.comentario.trim() });
    } else if (a === 'cerrar-sim') { const c = this.elegido; this.elegido = null; this.repintar(`[data-sim="${c}"]`); }
    else if (a === 'repasar') {
      const { tema, temas } = this.datos;
      const pend = temas.filter((x) => !tema || x.tema === tema).reduce((s, x) => s + Number(x.pendientes), 0);
      this.emitir({ tipo: 'repasar', temas: tema ? [tema] : [], numero: Math.min(REPASO, pend), correccion: correccion() });
    } else if (a === 'crear-sim') this.emitir({ tipo: 'crear-simulacro', codigo: this.elegido, cronometro: this.cronometro });
    else this.emitir({ tipo: a });
  }

  ir(k, foco) {
    const n = this.datos.test.preguntas.length;
    if (k < 0 || k >= n) return;
    this.i = k;
    this.confirmando = false;
    this.cancelando = false;
    this.repintar(foco);
    if (this.getBoundingClientRect().top < 0) this.scrollIntoView({ block: 'start' });
  }

  responder(letra) {
    const p = this.datos.test.preguntas[this.i];
    if (this.vencido || this.ocupado || p.corregida) return;
    p.respuesta = letra;
    this.guardar(p, letra ? `[data-op="${letra}"]` : '[data-op="A"]');
  }

  corregir() {
    const t = this.datos.test;
    const p = t.preguntas[this.i];
    if ((t.configuracion || {}).correccion !== 'momento' || p.corregida || p.respuesta == null || this.ocupado) return;
    this.emitir({ tipo: 'corregir', testId: t.id, preguntaId: p.id });
  }

  guardar(p, foco) {
    this.repintar(foco);
    this.emitir({ tipo: 'responder', testId: this.datos.test.id, preguntaId: p.id, respuesta: p.respuesta == null ? null : p.respuesta, revision: Boolean(p.revision) });
  }

  // Teclado durante el test: A–D responde y las flechas cambian de pregunta.
  onTecla(e) {
    if (e.key === 'Escape' && this.cancelando && !this.ocupado) { e.preventDefault(); this.accion('no-cancelar'); return; }
    if (e.key === 'Escape' && this.ayuda) { e.preventDefault(); this.accion('cerrar-ayuda'); return; }
    if (!this.datos || this.datos.vista !== 'test' || this.confirmando || this.cancelando || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toUpperCase();
    if (LETRAS.includes(k)) { e.preventDefault(); this.responder(k); }
    else if (e.key === 'Enter') {
      // Con el foco en otro botón, Intro lo pulsa como siempre.
      const a = this.shadowRoot.activeElement;
      const p = this.datos.test.preguntas[this.i];
      if ((this.datos.test.configuracion || {}).correccion !== 'momento' || p.corregida || (a && a.tagName === 'BUTTON' && !a.dataset.op)) return;
      e.preventDefault();
      this.corregir();
    }
    else if (e.key === 'ArrowRight') { e.preventDefault(); this.ir(this.i + 1, 'h1'); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); this.ir(this.i - 1, 'h1'); }
  }

  repintar(selector) {
    this.pintar();
    this.enfocar(selector);
  }
}

if (!customElements.get('pantallas-ie')) customElements.define('pantallas-ie', PantallasIE);
})();
