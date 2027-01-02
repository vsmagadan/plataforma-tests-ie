// GENERADO por wix/demo/construir.mjs. No editar a mano: cambiar los originales y volver a construir.
// El almacén del navegador se sustituye por uno en memoria: al cerrar la página no queda nada.
((localStorage) => {
(() => {
// Panel de inicio del opositor (plataforma de test IE).
// Elemento personalizado de Wix: <panel-opositor>.
//
// Entrada: atributo "datos" con el JSON que devuelve obtenerPanelIE() (backend/panel.web.js).
// Salida: evento "accion" con detail = { tipo, ... }:
//   { tipo: 'continuar', testId }   (si el test a medias es un simulacro: { tipo: 'simulacros' })
//   { tipo: 'crear', modalidad: 'ordinario'|'errores'|'nunca_acertadas'|'nuevas', temas: [...], numero, correccion: 'final'|'momento' }
//     (modalidad: también 'hoy'|'dudosas'|'mas_falladas')
//   { tipo: 'simulacros' } | { tipo: 'revisar', testId } | { tipo: 'historial' } | { tipo: 'errores' }
// Atributo opcional "estado": 'cargando' | 'error:<mensaje>' | 'sin-acceso' para mostrar avisos,
// y 'terminado:<idTest>' cuando ese test se entrega o se cancela: deja de salir como «a medias» sin esperar a los datos nuevos.

const ESTILOS = `
:host{display:block;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;color:#1F2328;font-size:15px;line-height:1.5;container-type:inline-size}
*{box-sizing:border-box}
.serif{font-family:"Source Serif 4",Georgia,"Times New Roman",serif}
.wrap{display:flex;flex-direction:column;gap:24px;padding:24px 24px 48px}
.fila{display:flex;flex-wrap:wrap;gap:24px;align-items:stretch}
.saludo{flex:1 1 360px;display:flex;flex-direction:column;justify-content:center;gap:8px}
.eyebrow{font-size:13px;font-weight:600;letter-spacing:.08em;color:#A8454A;text-transform:uppercase}
h1{margin:0;font-size:40px;line-height:1.1;font-weight:600;overflow-wrap:anywhere}
h2{margin:0;font-size:24px;font-weight:600}
p{margin:0}
.sub{font-size:17px;color:#4A4F57;max-width:540px}
.muted{color:#4A4F57}
.curso{flex:1 1 420px;background:#1F2328;color:#FAF8F5;border-radius:16px;padding:24px 28px;display:flex;flex-direction:column;gap:14px}
.eyebrow .det{text-transform:none;letter-spacing:normal;font-size:14px}
.curso .eyebrow{color:#F0A9AB}
.curso .titulo{font-size:20px;font-weight:600}
.barra{flex:1;height:8px;background:#3A3F46;border-radius:4px;overflow:hidden}
.barra>div{height:8px;background:#F0A9AB;border-radius:4px}
.tarjetas{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:20px}
.card{background:#fff;border:1px solid #E8E2DA;border-radius:14px;padding:22px 24px;display:flex;flex-direction:column;gap:10px}
.card.beige{background:#F1ECE5}
.card .cab{display:flex;align-items:center;gap:10px;font-weight:600}
.cifra{font-size:34px;font-weight:600;line-height:1}
.cifra small{font-family:Inter,system-ui,sans-serif;font-size:15px;font-weight:500;color:#5E636B}
button{font:inherit;cursor:pointer;min-height:44px;border-radius:8px;padding:10px 18px;font-weight:600}
button:focus-visible,a:focus-visible{outline:3px solid #A8454A;outline-offset:2px}
button:disabled{cursor:not-allowed}
.b-prim{background:#A8454A;color:#fff;border:none}
.b-prim:hover:not(:disabled){background:#7E3236}
.b-prim:disabled{background:#857A6F}
.b-osc{background:#1F2328;color:#fff;border:none}
.b-sec{background:#fff;color:#1F2328;border:1px solid #1F2328}
.b-sec:disabled{color:#6B7078;border-color:#D5CCC1}
.b-claro{background:#FAF8F5;color:#1F2328;border:none}
.b-fant{background:transparent;color:#FAF8F5;border:1px solid #5E636B;font-weight:500}
.self{align-self:flex-start}
.main{display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start}
.mapa{flex:999 1 600px;min-width:0;background:#fff;border:1px solid #E8E2DA;border-radius:16px;padding:28px;display:flex;flex-direction:column;gap:20px}
.lado{flex:1 1 300px;min-width:0;display:flex;flex-direction:column;gap:20px}
.cabmapa{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap}
.chips{display:flex;gap:8px;flex-wrap:wrap}
.chip{background:#FAF8F5;border:1px solid #D5CCC1;border-radius:999px;padding:8px 14px;font-size:14px;font-weight:500;min-height:40px}
.bloque{display:flex;flex-direction:column;gap:10px}
.bloque .tit{display:flex;justify-content:space-between;font-size:14px;gap:8px}
.tiles{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:6px}
.tile{height:44px;padding:0;border-radius:8px;border:1px solid transparent;font-size:13px;font-weight:600;min-height:0}
.tile[aria-pressed="true"]{box-shadow:inset 0 0 0 3px #A8454A}
.tile:disabled{background:repeating-linear-gradient(135deg,#F4F1EC 0 6px,#ECE7E0 6px 12px);color:#8A8F96}
.leyenda{display:flex;gap:16px;flex-wrap:wrap;font-size:13px;color:#4A4F57;align-items:center}
.leyenda span{display:flex;align-items:center;gap:6px}
.sw{width:14px;height:14px;border-radius:4px;display:inline-block}
.crear{background:#FAF8F5;border:1px solid #E8E2DA;border-radius:12px;padding:20px;display:flex;flex-direction:column;gap:16px}
.crear .linea{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:baseline}
.ctrls{display:flex;flex-wrap:wrap;gap:20px;align-items:flex-end}
.grupo{display:flex;flex-direction:column;gap:6px}
.grupo>span{font-size:13px;font-weight:600;color:#4A4F57}
.seg{display:flex;gap:6px;flex-wrap:wrap}
.seg button{background:#fff;color:#1F2328;border:1px solid #D5CCC1;padding:9px 14px;font-size:14px;min-height:40px}
.seg button[aria-pressed="true"]{background:#1F2328;color:#fff;border-color:#1F2328}
.seg.num button{min-width:54px;padding:9px 8px}
.ayuda{font-size:14px;color:#4A4F57}
.empezar{margin-left:auto;font-size:16px;padding:14px 26px;min-height:48px}
.empezar:disabled{background:#9A8F84}
.aviso{font-size:14px;color:#8A3A12;background:#FBEBDD;border-radius:8px;padding:10px 14px}
.aviso .link{display:inline;text-align:left;text-decoration:underline}
.panel{background:#fff;border:1px solid #E8E2DA;border-radius:16px;padding:24px;display:flex;flex-direction:column;gap:16px}
.kpis{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.kpi b{display:block;font-size:32px;font-weight:600;line-height:1}
.kpi small{display:block;font-size:13px;color:#4A4F57;margin-top:4px}
.graf{height:120px;display:flex;align-items:flex-end;gap:6px;border-bottom:1px solid #D5CCC1;position:relative}
.graf .ref{position:absolute;left:0;right:0;border-top:1px dashed #C9C0B4}
.graf .bar{flex:1;border-radius:4px 4px 0 0;min-height:2px}
.pie{display:flex;justify-content:space-between;font-size:12px;color:#5E636B}
.flojo{display:flex;align-items:center;gap:12px;font-size:14px}
.flojo .cod{width:44px;font-weight:600}
.flojo .pista{flex:1;height:8px;background:#EFEAE3;border-radius:4px;overflow:hidden}
.flojo .pista>div{height:8px;background:#A8454A}
.flojo .pct{width:48px;text-align:right;color:#4A4F57}
.tabla{overflow-x:auto}
table{width:100%;border-collapse:collapse;font-size:14px;min-width:620px}
th{text-align:left;color:#4A4F57;font-size:13px;font-weight:600;padding:8px 12px}
td{padding:12px;border-top:1px solid #EFEAE3}
th:first-child,td:first-child{padding-left:0}
th:last-child,td:last-child{padding-right:0;text-align:right}
.link{background:none;border:none;color:#A8454A;padding:0;min-height:0;font-weight:600}
.link:hover{color:#7E3236;text-decoration:underline}
.vacio{color:#4A4F57;font-size:14px}
.estado{padding:48px 0;text-align:center;color:#4A4F57}
.estado a{color:#A8454A;font-weight:600;overflow-wrap:anywhere}
.oculto{display:none!important}
@container (max-width:700px){
  .wrap{padding:16px 12px 32px}
  table{min-width:0;font-size:13px}
  th:nth-child(3),td:nth-child(3),th:nth-child(4),td:nth-child(4){display:none}
  th,td{padding-left:0;padding-right:8px}
  th:last-child,td:last-child{padding-right:0;text-align:right}
  h1{font-size:30px}
  .tiles{grid-template-columns:repeat(6,minmax(0,1fr))}
  .mapa{padding:18px}
  .curso{padding:18px}
  .empezar{margin-left:0;width:100%}
  .tarjetas{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  .tarjetas .card{padding:14px}
  .tarjetas .card p:not(.entran){display:none}
  .tarjetas .card.beige,.tarjetas .card.hoy{grid-column:1/-1}
  .cifra{font-size:26px}
}
@container (max-width:400px){
  .tarjetas{grid-template-columns:minmax(0,1fr)}
  .mapa,.panel{padding:14px!important}
  .crear{padding:14px}
  .tiles{grid-template-columns:repeat(5,minmax(0,1fr))}
}
`;

const ICONOS = {
  repaso: '<path d="M4 12a8 8 0 1 0 3-6.3"/><path d="M4 4v4h4"/>',
  nuevas: '<path d="M12 3v18M3 12h18"/>',
  hoy: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4M9 15l2 2 4-4"/>',
  reloj: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>'
};

const MODOS = [
  { id: 'ordinario', etiqueta: 'Aleatorias', ayuda: 'Al azar entre todas las de los temas elegidos, las hayas hecho o no.' },
  { id: 'errores', etiqueta: 'Solo mis errores', ayuda: 'Las que fallaste la última vez que las respondiste. Cuando aciertas una, sale de aquí.' },
  { id: 'nunca_acertadas', etiqueta: 'Nunca acertadas', ayuda: 'Las que has fallado alguna vez y no has acertado nunca. Solo cuentan tus respuestas, no las de otros opositores.' },
  { id: 'nuevas', etiqueta: 'Nuevas', ayuda: 'Las que todavía no te han salido en ningún test.' },
  { id: 'dudosas', etiqueta: 'Dudosas y en blanco', ayuda: 'Las que dejaste en blanco o marcaste para revisar la última vez que te salieron.', nueva: true },
  { id: 'mas_falladas', etiqueta: 'Las más falladas', ayuda: 'Las que falla al menos la mitad de los opositores que las han respondido, empezando por las más difíciles.', nueva: true }
];
const CORRECCIONES = [
  { id: 'final', etiqueta: 'Al final', ayuda: 'Ves las respuestas al entregar, como en el examen.' },
  { id: 'momento', etiqueta: 'Al momento', ayuda: 'Compruebas cada pregunta al responderla y lees su explicación. Una vez comprobada, no se puede cambiar.' }
];
const CANTIDADES = [10, 25, 50, 110, 'todas'];
// El mismo tope que ie_crear_test e ie_crear_test_repaso en Supabase.
const MAX_PREGUNTAS = 500;

// La preferencia de corrección se guarda en el navegador y vale también para los repasos.
const leerCorreccion = () => { try { return localStorage.getItem('ie-correccion') === 'momento' ? 'momento' : 'final'; } catch (e) { return 'final'; } };

function esc(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function num(v, dec) {
  if (v == null || isNaN(v)) return '–';
  // Separador de miles también en números de 4 cifras (1.904), que toLocaleString('es-ES') no agrupa.
  const [ent, frac] = Math.abs(Number(v)).toFixed(dec || 0).split('.');
  return (Number(v) < 0 ? '−' : '') + ent.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (frac ? ',' + frac : '');
}
function nErrores(n) {
  return num(n) + (Number(n) === 1 ? ' error' : ' errores');
}
function icono(n) {
  return `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#A8454A" stroke-width="1.8" aria-hidden="true">${ICONOS[n]}</svg>`;
}
// Escala secuencial de un solo tono: la diferencia también es de luminosidad.
function colorDominio(d) {
  if (d == null) return { bg: '#EFEAE3', fg: '#4A4F57' };
  if (d < 40) return { bg: '#E3ECF4', fg: '#1F2328' };
  if (d < 60) return { bg: '#A9C6E0', fg: '#1F2328' };
  if (d < 80) return { bg: '#5B8FC0', fg: '#FFFFFF' };
  return { bg: '#1E4C7A', fg: '#FFFFFF' };
}

// Lo ve quien entra con una cuenta sin acceso a los tests.
const SIN_ACCESO = '<div class="estado" role="status"><div>Tu usuario no tiene acceso a la herramienta de test, lamentamos el inconveniente.<br>Si se trata de un error, por favor comunícanoslo escribiendo a <a href="mailto:tests@ingenierosdelestado.es">tests@ingenierosdelestado.es</a></div></div>';

class PanelOpositor extends HTMLElement {
  static get observedAttributes() { return ['datos', 'estado']; }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.datos = null;
    this.sel = new Set();
    this.modo = 'ordinario';
    this.numero = 25;
    this.correccion = leerCorreccion();
    this.ocupado = false;
  }

  connectedCallback() { this.pintar(); }

  attributeChangedCallback(nombre, _ant, valor) {
    if (nombre === 'datos') {
      try { this.datos = valor ? JSON.parse(valor) : null; } catch (e) { this.datos = null; }
      this.ocupado = false;
      if (this.datos && this.sel.size === 0) {
        // Preselección útil: los temas del test más reciente que el alumno puede usar.
        const ult = (this.datos.historial || [])[0];
        const permitidos = new Set((this.datos.temas || []).filter((t) => t.permitido).map((t) => t.codigo));
        ((ult && ult.temas) || []).filter((c) => permitidos.has(c)).forEach((c) => this.sel.add(c));
      }
    }
    if (nombre === 'estado') {
      this.ocupado = false;
      const c = this.datos && this.datos.enCurso;
      if (c && valor === 'terminado:' + c.id) this.datos.enCurso = null;
    }
    this.pintar();
  }

  emitir(detalle) {
    this.dispatchEvent(new CustomEvent('accion', { detail: detalle, bubbles: true, composed: true }));
  }

  // No se crea un test si ya se está creando uno, si hay otro a medias o si los datos son los de antes y aún se recargan.
  parado() { return this.ocupado || Boolean(this.datos.enCurso) || this.getAttribute('estado') === 'cargando'; }

  // ---------- cálculo ----------
  temasPermitidos() { return (this.datos.temas || []).filter((t) => t.permitido); }

  disponibles() {
    const r = this.datos.repaso || {};
    const elegidos = this.temasPermitidos().filter((t) => this.sel.has(t.codigo));
    const campo = { ordinario: 'preguntas', errores: 'errores_pendientes', nunca_acertadas: 'nunca_acertadas', nuevas: 'nuevas', dudosas: 'dudosas', mas_falladas: 'mas_falladas' }[this.modo];
    const suma = elegidos.reduce((s, t) => s + (Number(t[campo]) || 0), 0);
    if (elegidos.length === 0 && this.modo !== 'ordinario') return campo in r ? Number(r[campo]) || 0 : this.temasPermitidos().reduce((s, t) => s + (Number(t[campo]) || 0), 0);
    return suma;
  }

  temasSimulacro(s) {
    const n = this.temasPermitidos().length;
    const b = s.bloques || [];
    const iguales = b.length > 1 && b.every((x) => x.preguntas === b[0].preguntas);
    const reparto = iguales ? `${num(b[0].preguntas)} preguntas de cada bloque` : b.map((x) => `${num(x.preguntas)} preguntas del bloque ${esc(x.bloque)}`).join(' y ');
    const quienes = b.length === 1 ? `todos tus temas del bloque ${esc(b[0].bloque)}` : n === 60 ? 'los 60 temas' : 'todos tus temas';
    return `Entran <b>${quienes}</b>, no solo los que elijas en el mapa${reparto ? ': ' + reparto + (s.reserva ? ` y ${num(s.reserva)} de reserva` : '') : ''}.`;
  }

  // Preguntas que tendrá el test. El modo ordinario exige la cantidad completa; los repasos generan las que haya.
  cantidad() {
    const disp = this.disponibles();
    if (this.numero === 'todas') return Math.min(disp, MAX_PREGUNTAS);
    return this.modo === 'ordinario' ? this.numero : Math.min(this.numero, disp);
  }

  // ---------- pintado ----------
  pintar() {
    const raiz = this.shadowRoot;
    const estado = this.getAttribute('estado') || '';
    if (estado === 'sin-acceso') { raiz.innerHTML = `<style>${ESTILOS}</style>${SIN_ACCESO}`; return; }
    if (!this.datos) {
      const msg = estado.startsWith('error:') ? esc(estado.slice(6)) : 'Cargando tu panel…';
      raiz.innerHTML = `<style>${ESTILOS}</style><div class="estado" role="status">${msg}</div>`;
      return;
    }
    const d = this.datos;
    raiz.innerHTML = `<style>${ESTILOS}</style><div class="wrap">
      ${this.htmlCabecera(d)}
      ${this.htmlTarjetas(d)}
      <div class="main">
        <section class="mapa" aria-labelledby="t-mapa">${this.htmlMapa(d)}</section>
        <aside class="lado">${this.htmlProgreso(d)}${this.htmlFlojos(d)}</aside>
      </div>
      ${this.htmlHistorial(d)}
    </div>`;
    this.enlazar();
  }

  htmlCabecera(d) {
    const r = d.repaso || {};
    let frase = 'Elige temas en el mapa y empieza un test.';
    if (d.enCurso && r.errores_pendientes > 0) frase = `Tienes un test a medias y ${nErrores(r.errores_pendientes)} esperando repaso.`;
    else if (d.enCurso) frase = 'Tienes un test a medias. Termínalo antes de empezar otro.';
    else if (r.errores_pendientes > 0) frase = `Tienes ${nErrores(r.errores_pendientes)} esperando repaso. Es lo que más nota te da.`;
    const c = d.enCurso;
    const curso = c ? `<div class="curso">
        <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><span class="eyebrow">Continúa donde lo dejaste</span><span style="font-size:13px;color:#C9CDD3">${esc(c.fechaTexto || '')}</span></div>
        <div class="titulo">${esc(c.titulo)}</div>
        <div style="display:flex;align-items:center;gap:14px"><div class="barra" role="progressbar" aria-valuemin="0" aria-valuemax="${c.total}" aria-valuenow="${c.respondidas}"><div style="width:${Math.round(100 * c.respondidas / Math.max(1, c.total))}%"></div></div><span style="font-size:14px;color:#C9CDD3;white-space:nowrap">${num(c.respondidas)} de ${num(c.total)}</span></div>
        <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="b-claro" data-acc="continuar">${c.esSimulacro ? 'Ir al simulacro' : 'Continuar test'}</button></div>
      </div>` : '';
    return `<div class="fila"><div class="saludo">
        <span class="eyebrow">Primer examen <span class="det">(test)</span> · IIE</span>
        <h1 class="serif">Hola${d.nombre ? ' ' + esc(d.nombre) + ',' : ''}</h1>
        <p class="sub">${frase}</p>
      </div>${curso}</div>`;
  }

  htmlTarjetas(d) {
    const r = d.repaso || {};
    const s = d.simulacro;
    const nErr = Math.min(25, Number(r.errores_pendientes) || 0);
    const nNue = Math.min(25, Number(r.nuevas) || 0);
    return `<div class="tarjetas">${this.htmlHoy(d)}
      <div class="card"><div class="cab">${icono('repaso')}Repasar errores</div>
        <div class="cifra serif">${num(r.errores_pendientes)} <small>pendientes</small></div>
        <p class="muted" style="font-size:14px">Preguntas que fallaste la última vez que las viste.</p>
        <button class="b-prim self" data-acc="rep-errores" ${nErr && !this.parado() ? '' : 'disabled'}>${nErr ? 'Repasar ' + nErrores(nErr) : 'Sin errores pendientes'}</button>
        <button class="link self" data-acc="errores">Ver la lista de errores</button></div>
      <div class="card"><div class="cab">${icono('nuevas')}Preguntas nuevas</div>
        <div class="cifra serif">${num(r.nuevas)} <small>sin ver</small></div>
        <p class="muted" style="font-size:14px">De tus temas autorizados${Number(r.nunca_acertadas) ? `, hay ${num(r.nunca_acertadas)} ${Number(r.nunca_acertadas) === 1 ? 'pregunta' : 'preguntas'} que nunca has acertado` : ''}.</p>
        <button class="b-sec self" data-acc="rep-nuevas" ${nNue && !this.parado() ? '' : 'disabled'}>Test de ${nNue || 25} nuevas</button></div>
      <div class="card beige"><div class="cab">${icono('reloj')}Simulacro</div>
        <div class="serif" style="font-size:22px;font-weight:600;line-height:1.2">${s ? esc(s.nombre) + ' · ' + num(s.preguntas) + ' preguntas · ' + num(s.minutos) + ' min' : 'Sin simulacros abiertos ahora'}</div>
        ${s ? `<p class="entran" style="font-size:14px">${this.temasSimulacro(s)}</p>` : ''}
        <p class="muted" style="font-size:14px">Como el examen: con o sin límite de tiempo, penalización de 1/3 y nota sobre 20.</p>
        <button class="b-osc self" data-acc="simulacros">Ver simulacros</button></div>
    </div>`;
  }

  // Repaso espaciado: lo elige el servidor. Sin esos datos no hay tarjeta.
  htmlHoy(d) {
    const h = d.hoy;
    if (!h) return '';
    const n = Number(h.total) || 0;
    const partes = [[h.fallos, 'que fallaste o dudaste'], [h.repaso, 'que toca repasar'], [h.nuevas, Number(h.nuevas) === 1 ? 'nueva' : 'nuevas']].filter(([c]) => Number(c)).map(([c, t]) => num(c) + ' ' + t);
    const mezcla = partes.length > 1 ? partes.slice(0, -1).join(', ') + ' y ' + partes[partes.length - 1] : partes[0];
    return `<div class="card hoy"><div class="cab">${icono('hoy')}Tu test de hoy</div>
        <div class="cifra serif">${h.hecho ? 'Hecho' : num(n)} <small>${h.hecho ? 'por hoy' : n === 1 ? 'pregunta' : 'preguntas'}</small></div>
        <p class="muted entran" style="font-size:14px">${h.hecho ? 'Mañana tendrás otro. Si te quedan ganas, puedes hacer uno más.' : n ? `Elegidas para ti: ${mezcla}.` : 'Ahora no hay preguntas que proponerte.'}</p>
        <button class="${h.hecho ? 'b-sec' : 'b-prim'} self" data-acc="hoy" ${n && !this.parado() ? '' : 'disabled'}>${h.hecho ? 'Hacer otro' : 'Empezar el test de hoy'}</button></div>`;
  }

  htmlMapa(d) {
    const temas = d.temas || [];
    const bloques = [...new Set(temas.map((t) => t.bloque))].sort();
    const bloquesHtml = bloques.map((b) => {
      const ts = temas.filter((t) => t.bloque === b);
      const empez = ts.filter((t) => t.dominio != null).length;
      const rango = ts.length ? `${ts[0].codigo}–${ts[ts.length - 1].codigo}` : '';
      const tiles = ts.map((t) => {
        const c = colorDominio(t.dominio);
        const desc = t.permitido ? (t.dominio == null ? 'sin empezar' : 'dominio ' + num(t.dominio) + ' %') + ', ' + num(t.preguntas) + ' preguntas' : 'no incluido en tu matrícula';
        return `<button class="tile" data-tema="${esc(t.codigo)}" aria-pressed="${this.sel.has(t.codigo)}" ${t.permitido ? '' : 'disabled'} title="${esc(t.codigo + ' · ' + (t.nombre || ''))}" aria-label="Tema ${esc(t.codigo)}, ${esc(desc)}" ${t.permitido ? `style="background:${c.bg};color:${c.fg}"` : ''}>${esc(t.codigo)}</button>`;
      }).join('');
      return `<div class="bloque"><div class="tit"><b>Bloque ${esc(b)} · temas ${esc(rango)}</b><span class="muted">${empez} de ${ts.length} empezados</span></div><div class="tiles">${tiles}</div></div>`;
    }).join('');

    const permitidos = this.temasPermitidos();
    const elegidos = permitidos.filter((t) => this.sel.has(t.codigo));
    const disp = this.disponibles();
    let titulo;
    if (elegidos.length === 0) titulo = this.modo === 'ordinario' ? 'Elige al menos un tema en el mapa' : 'Todos tus temas';
    else if (elegidos.length === 1) titulo = 'Test del tema ' + elegidos[0].codigo;
    else titulo = elegidos.length + ' temas elegidos: ' + elegidos.slice(0, 6).map((t) => t.codigo).join(', ') + (elegidos.length > 6 ? '…' : '');
    const necesitaTemas = this.modo === 'ordinario' && elegidos.length === 0;
    const corto = this.modo === 'ordinario' && !necesitaTemas && disp < this.numero;
    const sinNada = !necesitaTemas && disp === 0;
    const puede = !necesitaTemas && !corto && !sinNada && !this.parado();
    let aviso = '';
    let avisoHtml = '';
    const estado = this.getAttribute('estado') || '';
    if (estado.startsWith('error:')) aviso = estado.slice(6);
    else if (d.enCurso) avisoHtml = `Termina o entrega <button class="link" data-acc="continuar">el ${d.enCurso.esSimulacro ? 'simulacro' : 'test'} que tienes a medias</button> antes de empezar otro.`;
    else if (corto) aviso = `Con estos temas solo hay ${num(disp)} preguntas. Añade temas, baja la cantidad o elige «Todas».`;
    else if (sinNada) aviso = 'No hay preguntas de este tipo en los temas elegidos.';
    else if (this.numero === 'todas' && disp > MAX_PREGUNTAS) aviso = `Hay ${num(disp)} preguntas y el máximo por test es ${MAX_PREGUNTAS}: el test tendrá ${MAX_PREGUNTAS}.`;
    else if (this.modo !== 'ordinario' && disp < this.numero) aviso = `Solo hay ${num(disp)}: el test tendrá esas preguntas.`;
    const etiquetaBoton = this.ocupado ? 'Creando test…' : necesitaTemas ? 'Elige temas' : 'Empezar test de ' + num(this.cantidad());

    return `<div class="cabmapa"><div><h2 id="t-mapa" class="serif">Tu mapa del temario</h2><p class="muted" style="font-size:14px;margin-top:4px">Cada casilla es un tema y su color indica cuánto lo dominas. Pulsa los temas para montar un test.</p></div>
        <div class="chips">${bloques.map((b) => `<button class="chip" data-bloque="${esc(b)}">Todo bloque ${esc(b)}</button>`).join('')}<button class="chip" data-acc="flojos">Mis 5 más flojos</button>${this.sel.size ? '<button class="chip" data-acc="limpiar">Quitar selección</button>' : ''}</div></div>
      ${bloquesHtml}
      <div class="leyenda"><span><i class="sw" style="background:#EFEAE3;border:1px solid #D5CCC1"></i>Sin empezar</span><span><i class="sw" style="background:#E3ECF4"></i>Menos del 40 %</span><span><i class="sw" style="background:#A9C6E0"></i>40–60 %</span><span><i class="sw" style="background:#5B8FC0"></i>60–80 %</span><span><i class="sw" style="background:#1E4C7A"></i>Más del 80 %</span><span><i class="sw" style="background:repeating-linear-gradient(135deg,#F4F1EC 0 3px,#D5CCC1 3px 5px)"></i>Fuera de tu matrícula</span><span class="muted">% de aciertos en el tema</span></div>
      <div class="crear">
        <div class="linea"><b style="font-size:16px">${esc(titulo)}</b><span class="muted" style="font-size:14px">${necesitaTemas ? '' : num(disp) + (disp === 1 ? ' pregunta disponible' : ' preguntas disponibles')}</span></div>
        <div class="ctrls">
          <div class="grupo"><span id="l-modo">Qué preguntas</span><div class="seg" role="group" aria-labelledby="l-modo">${MODOS.filter((m) => !m.nueva || d.hoy).map((m) => `<button data-modo="${m.id}" aria-pressed="${this.modo === m.id}">${m.etiqueta}</button>`).join('')}</div><p class="ayuda" aria-live="polite">${MODOS.find((m) => m.id === this.modo).ayuda}</p></div>
          <div class="grupo"><span id="l-num">Cuántas</span><div class="seg num" role="group" aria-labelledby="l-num">${CANTIDADES.map((n) => `<button data-num="${n}" aria-pressed="${this.numero === n}">${n === 'todas' ? 'Todas' : n}</button>`).join('')}</div></div>
          ${d.hoy ? `<div class="grupo"><span id="l-corr">Corrección</span><div class="seg" role="group" aria-labelledby="l-corr">${CORRECCIONES.map((c) => `<button data-corr="${c.id}" aria-pressed="${this.correccion === c.id}">${c.etiqueta}</button>`).join('')}</div><p class="ayuda" aria-live="polite">${CORRECCIONES.find((c) => c.id === this.correccion).ayuda} Vale para todos tus tests y repasos; los simulacros se corrigen al final.</p></div>` : ''}
          <button class="b-prim empezar" data-acc="crear" ${puede ? '' : 'disabled'}>${etiquetaBoton}</button>
        </div>
        ${aviso || avisoHtml ? `<div class="aviso" role="status">${avisoHtml || esc(aviso)}</div>` : ''}
      </div>`;
  }

  htmlProgreso(d) {
    const s = d.stats || {};
    const notas = (d.notas || []).slice(-10);
    const barras = notas.map((v) => `<div class="bar" style="height:${Math.max(2, Math.round(v * 11))}px;background:${v >= 5 ? '#5B8FC0' : '#C9C0B4'}" title="${num(v, 1)}"></div>`).join('');
    const resumen = notas.length ? `Notas de tus últimos ${notas.length} tests: de ${num(Math.min(...notas), 1)} a ${num(Math.max(...notas), 1)}, la última ${num(notas[notas.length - 1], 1)}` : 'Aún no hay tests terminados';
    return `<div class="panel"><h2 class="serif" style="font-size:22px">Cómo vas</h2>
      <div class="kpis">
        <div class="kpi"><b class="serif">${num(s.nota_media, 1)}</b><small>nota media, últimos 10 tests</small></div>
        <div class="kpi"><b class="serif">${s.porcentaje_aciertos == null ? '–' : num(s.porcentaje_aciertos) + ' %'}</b><small>de aciertos</small></div>
        <div class="kpi"><b class="serif">${num(s.preguntas_respondidas)}</b><small>preguntas respondidas</small></div>
        <div class="kpi"><b class="serif">${num(s.racha)} ${s.racha === 1 ? 'día' : 'días'}</b><small>seguidos practicando</small></div>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px">
        <div class="pie" style="font-size:13px;color:#4A4F57"><span>Nota de tus últimos tests</span><span>sobre 10</span></div>
        ${notas.length ? `<div class="graf" role="img" aria-label="${esc(resumen)}"><div class="ref" style="bottom:55px"></div>${barras}</div>
        <div class="pie"><span>más antiguo</span><span>línea: 5</span><span>último</span></div>` : `<p class="vacio">${resumen}.</p>`}
      </div></div>`;
  }

  htmlFlojos(d) {
    const flojos = (d.temas || []).filter((t) => t.permitido && t.dominio != null).sort((a, b) => a.dominio - b.dominio).slice(0, 4);
    if (!flojos.length) return '';
    return `<div class="panel"><h2 class="serif" style="font-size:22px">Temas a reforzar</h2>
      ${flojos.map((t) => `<div class="flojo"><span class="cod">${esc(t.codigo)}</span><div class="pista"><div style="width:${Math.round(t.dominio)}%"></div></div><span class="pct">${num(t.dominio)} %</span></div>`).join('')}
    </div>`;
  }

  htmlHistorial(d) {
    const h = d.historial || [];
    const filas = h.map((t) => `<tr><td class="muted">${esc(t.fechaTexto)}</td><td>${esc(t.tipoTexto)}</td><td>${esc((t.temas || []).join(', ') || '–')}</td><td>${num(t.aciertos)} · ${num(t.errores)} · ${num(t.blancos)}</td><td style="font-weight:700;color:${t.esSimulacro ? '#8A3A12' : '#1E4C7A'}">${esc(t.notaTexto)}</td><td><button class="link" data-revisar="${esc(t.id)}">Revisar</button></td></tr>`).join('');
    return `<section class="panel" style="padding:28px" aria-labelledby="t-hist">
      <div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;flex-wrap:wrap"><h2 id="t-hist" class="serif" style="font-size:22px">Tus últimos tests</h2><button class="link" data-acc="historial">Ver historial completo →</button></div>
      ${h.length ? `<div class="tabla"><table><thead><tr><th>Fecha</th><th>Tipo</th><th>Temas</th><th>Aciertos · fallos · blancos</th><th>Nota</th><th><span class="oculto">Acción</span></th></tr></thead><tbody>${filas}</tbody></table></div>` : '<p class="vacio">Todavía no has terminado ningún test.</p>'}
    </section>`;
  }

  // ---------- eventos ----------
  enlazar() {
    const r = this.shadowRoot;
    const d = this.datos;
    r.querySelectorAll('[data-tema]').forEach((b) => b.addEventListener('click', () => {
      const c = b.dataset.tema;
      if (this.sel.has(c)) this.sel.delete(c); else this.sel.add(c);
      this.repintarConFoco(`[data-tema="${c}"]`);
    }));
    r.querySelectorAll('[data-bloque]').forEach((b) => b.addEventListener('click', () => {
      this.sel = new Set(this.temasPermitidos().filter((t) => String(t.bloque) === b.dataset.bloque).map((t) => t.codigo));
      this.repintarConFoco(`[data-bloque="${b.dataset.bloque}"]`);
    }));
    r.querySelectorAll('[data-modo]').forEach((b) => b.addEventListener('click', () => { this.modo = b.dataset.modo; this.repintarConFoco(`[data-modo="${this.modo}"]`); }));
    r.querySelectorAll('[data-num]').forEach((b) => b.addEventListener('click', () => { this.numero = b.dataset.num === 'todas' ? 'todas' : Number(b.dataset.num); this.repintarConFoco(`[data-num="${this.numero}"]`); }));
    r.querySelectorAll('[data-corr]').forEach((b) => b.addEventListener('click', () => {
      this.correccion = b.dataset.corr;
      try { localStorage.setItem('ie-correccion', this.correccion); } catch (e) { /* sin almacenamiento */ }
      this.repintarConFoco(`[data-corr="${this.correccion}"]`);
    }));
    r.querySelectorAll('[data-revisar]').forEach((b) => b.addEventListener('click', () => this.emitir({ tipo: 'revisar', testId: b.dataset.revisar })));
    r.querySelectorAll('[data-acc]').forEach((b) => b.addEventListener('click', () => {
      const a = b.dataset.acc;
      const rp = d.repaso || {};
      if (a === 'continuar') this.emitir(d.enCurso.esSimulacro ? { tipo: 'simulacros' } : { tipo: 'continuar', testId: d.enCurso.id });
      else if (a === 'simulacros') this.emitir({ tipo: 'simulacros' });
      else if (a === 'historial') this.emitir({ tipo: 'historial' });
      else if (a === 'errores') this.emitir({ tipo: 'errores' });
      else if (a === 'hoy') this.crear('hoy', [], Number(d.hoy.total) || 0);
      else if (a === 'rep-errores') this.crear('errores', [], Math.min(25, rp.errores_pendientes || 0));
      else if (a === 'rep-nuevas') this.crear('nuevas', [], Math.min(25, rp.nuevas || 0));
      else if (a === 'flojos') {
        const f = this.temasPermitidos().filter((t) => t.dominio != null).sort((x, y) => x.dominio - y.dominio).slice(0, 5);
        this.sel = new Set(f.map((t) => t.codigo));
        this.repintarConFoco('[data-acc="flojos"]');
      } else if (a === 'limpiar') { this.sel.clear(); this.repintarConFoco('[data-acc="flojos"]'); }
      else if (a === 'crear') {
        const temas = this.temasPermitidos().filter((t) => this.sel.has(t.codigo)).map((t) => t.codigo);
        this.crear(this.modo, temas, this.cantidad());
      }
    }));
  }

  crear(modalidad, temas, numero) {
    if (this.parado() || !numero) return;
    this.ocupado = true;
    this.repintarConFoco('[data-acc="crear"]');
    this.emitir({ tipo: 'crear', modalidad, temas, numero, correccion: this.datos.hoy ? this.correccion : 'final' });
  }

  // Tras repintar, devuelve el foco al mismo control para no perder la posición del teclado.
  repintarConFoco(selector) {
    this.pintar();
    const el = this.shadowRoot.querySelector(selector);
    if (el) el.focus();
  }
}

if (!customElements.get('demo-panel-base')) customElements.define('demo-panel-base', PanelOpositor);

})();
(() => {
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

if (!customElements.get('demo-pantallas-base')) customElements.define('demo-pantallas-base', PantallasIE);
})();

})();
(() => {
/***************************************************************
 * INGENIEROS DEL ESTADO · Enlaces al artículo en el BOE
 *
 * Busca la cita del último párrafo de una explicación («Art. 122.1,
 * Ley 39/2015») y dice qué trozos se enlazan y a dónde. No importa
 * nada de Wix, así que también se prueba fuera (docs/mejoras-test.md).
 *
 * NORMAS: clave → [id del BOE, regla, último artículo, excepciones].
 * El BOE no numera igual sus anclas en todas las normas; la tabla sale
 * del índice de su API de datos abiertos (02/01/2027). Reglas:
 *   a   a24        art  art24       o  aveinticuatro
 *   s   del 10 en adelante, primera cifra y orden: 10 → a1-2, 11 → a1-3
 * Excepciones: «38-42=a3-10» (correlativas) y «20bis=a2-3». Vacía:
 * el artículo no está en el BOE con ancla propia y se enlaza la norma.
 * Si la norma no está en la tabla, la cita se queda sin enlace.
 * Normas de la UE: EUR-Lex, con su identificador europeo (ELI).
 ***************************************************************/

const NORMAS = {
  'L 1/2000': ['BOE-A-2000-323', 'a', 827, '226=a2-13 7bis=a7-2 11bis=a11bis 11ter=a1-3 11quater=a1-5 15bis=a15bis 15ter=a1-2 15quater=a1-4 43bis=a4-3 49bis=a49bis 129bis=a1-6 137bis=a1-7 141bis=a141bis 189bis=a189bis 192bis=a192bis 194bis=a194bis 213bis=a213bis 245bis=a2-15 268bis=a2-14 283bis=a2-2 438bis=a4-4 439bis=a4-5 447bis=a4-2 454bis=a454bis 655bis=a6-2 778bis=a778bis 778ter=a778ter 778quinquies=a778quinquies 778sexies=a778sexies 781bis=a781bis'],
  'L 10/2023': ['BOE-A-2023-8456', 's', 17, ''],
  'L 11/2013': ['BOE-A-2013-8187', 'a', 42, ''],
  'L 11/2022': ['BOE-A-2022-10757', 's', 114, ''],
  'L 12/2002': ['BOE-A-2002-9969', 'a', 68, '68=a6-2 20bis=a2-3 20ter=a2-4 23bis=a23bis 23ter=a23ter 23quinquies=a23quinquies 23sexies=a2-2 33bis=a3-4 34bis=a3-2 34ter=a3-3 34quater=a3-5 47bis=a4-2 47ter=a4-3 54bis=a5-2 54ter=a5-3'],
  'L 14/2013': ['BOE-A-2013-10074', 'a', 76, '71bis=a7-6 74bis=a7-2 74ter=a7-3 74quater=a7-4 74quinquies=a7-5'],
  'L 15/1980': ['BOE-A-1980-8650', 'a', 15, ''],
  'L 15/2007': ['BOE-A-2007-12946', 'a', 81, '19=as19a35 71-79=a7-2 80-81=a8-2 39bis=a3-2 45bis=a4-2'],
  'L 15/2009': ['BOE-A-2009-18004', 'a', 79, '10bis=a1-2'],
  'L 16/1985': ['BOE-A-1985-12534', 'o', 79, '10=adiez'],
  'L 16/1987': ['BOE-A-1987-17803', 'a', 188, '150=as150a165 152=a1-2 166=as166a188'],
  'L 18/1982': ['BOE-A-1982-13818', 'o', 23, '10=adiez'],
  'L 18/2015': ['BOE-A-2015-7731', 'a', 0, ''],
  'L 18/2022': ['BOE-A-2022-15818', 's', 17, ''],
  'L 19/1991': ['BOE-A-1991-14392', 'a', 40, ''],
  'L 19/2013': ['BOE-A-2013-12887', 'a', 40, '6bis=ab'],
  'L 2/1997': ['BOE-A-1997-5630', 'a', 4, ''],
  'L 2/2007': ['BOE-A-2007-5584', 'a', 18, ''],
  'L 2/2011': ['BOE-A-2011-4117', 'a', 114, ''],
  'L 2/2014': ['BOE-A-2014-3248', 'a', 60, ''],
  'L 2/2024': ['BOE-A-2024-15937', 's', 41, ''],
  'L 20/2007': ['BOE-A-2007-13409', 'a', 39, '11bis=a11bis 31bis=a3-3 32bis=a3-4 38bis=a3-2 38ter=a3-5 38quater=a3-6 38quinquies=a3-7'],
  'L 20/2013': ['BOE-A-2013-12888', 'a', 28, ''],
  'L 21/1992': ['BOE-A-1992-17363', 'a', 38, ''],
  'L 21/2011': ['BOE-A-2011-12909', 'a', 23, '16bis=a1-2'],
  'L 22/1973': ['BOE-A-1973-1018', 'o', 121, '10=adiez 35= 100='],
  'L 22/2009': ['BOE-A-2009-20375', 'a', 66, '44bis=a4-2 52bis=a5-2'],
  'L 22/2015': ['BOE-A-2015-8147', 'a', 89, ''],
  'L 23/1982': ['BOE-A-1982-15230', 'o', 12, '4=acuao 10=adiez 11=ao 12=ad'],
  'L 23/2015': ['BOE-A-2015-8168', 'a', 35, ''],
  'L 24/2013': ['BOE-A-2013-13645', 'a', 80, '4bis=a4-4 12bis=a1-2 12ter=a1-3 45bis=a4-2 49bis=a4-3'],
  'L 24/2015': ['BOE-A-2015-8328', 'a', 186, ''],
  'L 25/2014': ['BOE-A-2014-12326', 'a', 53, ''],
  'L 25/2015': ['BOE-A-2015-8469', 'a', 10, ''],
  'L 27/1999': ['BOE-A-1999-15681', 'a', 120, '3bis=a3-2 3ter=a3-3 12bis=a1-2 16bis=a1-3 24bis=a2-2 44bis=a4-2 83bis=a8-2'],
  'L 27/2013': ['BOE-A-2013-13756', 'o', 2, ''],
  'L 27/2014': ['BOE-A-2014-12328', 'a', 132, '15bis=a1-2 30bis=a3-3 38bis=a3-2 38ter=a3-4'],
  'L 27/2022': ['BOE-A-2022-21677', 's', 32, ''],
  'L 28/1990': ['BOE-A-1990-31117', 's', 67, '62-67=a6-7 27bis=a2-23 27ter=a2-24 30bis=a3-14 31bis=a3-16 31ter=a3-17 31quinquies=a3-27 35bis=a3-28 40bis=a4-23 40ter=a4-24 40quater=a4-25 46bis=a4-26'],
  'L 28/2022': ['BOE-A-2022-21739', 's', 26, ''],
  'L 29/1998': ['BOE-A-1998-16718', 'a', 139, '87bis=a87bis 87ter=a8-2 102bis=a102bis 122bis=a122bis 122ter=a1-2 122quater=a1-3 127bis=a127bis 127ter=a127ter 127quinquies=a127quinquies'],
  'L 29/2005': ['BOE-A-2005-21524', 'a', 15, ''],
  'L 3/1976': ['BOE-A-1976-5479', 'o', 9, '4=acuao'],
  'L 3/2013': ['BOE-A-2013-5940', 'a', 39, '9bis=a9-2'],
  'L 3/2015': ['BOE-A-2015-3444', 'a', 28, ''],
  'L 30/2003': ['BOE-A-2003-18920', 'a', 2, '1=ap 2=as'],
  'L 31/1995': ['BOE-A-1995-24292', 'a', 54, '32bis=a32bis'],
  'L 33/2003': ['BOE-A-2003-20254', 'a', 197, '20bis=a20bis 20ter=a20ter 190bis=a190bis'],
  'L 34/1988': ['BOE-A-1988-26156', 'a', 33, '6bis=a6bis'],
  'L 34/2002': ['BOE-A-2002-13758', 'a', 45, '12bis=a12bis 12ter=a1-2 35bis=a3-3 36bis=a3-2 39bis=a39bis 39ter=a3-4'],
  'L 35/2006': ['BOE-A-2006-20764', 'a', 108, '61bis=a61bis 80bis=a80bis 81bis=a81bis 95bis=a95bis 95ter=a9-2'],
  'L 36/2011': ['BOE-A-2011-15936', 'a', 305, '86bis=a8-2 138bis=a1-2 225bis=a2-2 247bis=a2-3 247ter=a2-4'],
  'L 37/1992': ['BOE-A-1992-28740', 'a', 171, '8bis=a8-2 9bis=a9-2 20bis=a2-2 117bis=a117bis 119bis=a119bis 134bis=a134bis 140bis=a140bis 140ter=a140ter 140sexies=a140sexies 163bis=as163bisa163quater 163ter=a163ter 163quinquies=a163quinquies 163sexies=a163sexies 166bis=a1-6 166ter=a1-8 166quater=a1-9 166quinquies=a1-10 167bis=a167bis 167ter=a1-7'],
  'L 37/2007': ['BOE-A-2007-19814', 'a', 11, '3bis=a3-2 3ter=a3-3 10bis=a1-2'],
  'L 38/1992': ['BOE-A-1992-28741', 'a', 104, '50bis=a50bis 50ter=a50ter 52bis=a52bis 52ter=a52ter 64bis=a64bis 64ter=a64ter 64quinquies=a6-2 64sexies=a6-3 70bis=a70bis'],
  'L 38/1999': ['BOE-A-1999-21567', 'a', 20, ''],
  'L 38/2003': ['BOE-A-2003-20977', 'a', 69, ''],
  'L 39/2006': ['BOE-A-2006-21990', 'a', 47, '4bis=a4-2 19bis=a1-2 21bis=a2-2 23bis=a2-3 24bis=a2-4 25bis=a25bis 32bis=a3-2 35bis=a3-3'],
  'L 39/2015': ['BOE-A-2015-10565', 'a', 133, ''],
  'L 4/2023': ['BOE-A-2023-5366', 's', 82, ''],
  'L 40/2015': ['BOE-A-2015-10566', 'a', 158, '46bis=a4-2 55bis=a5-2 84bis=a8-2 108bis=a1-2 108ter=a1-3 108quater=a1-4 108quinquies=a1-5 108sexies=a1-6'],
  'L 43/2003': ['BOE-A-2003-21339', 'a', 80, '12bis=a12bis 18bis=a18bis 24bis=a24bis 24ter=a24ter 27bis=a27bis 35bis=a35bis 48bis=a4-2 50bis=a5-2 54bis=a54bis'],
  'L 43/2015': ['BOE-A-2015-10922', 'a', 9, ''],
  'L 44/2015': ['BOE-A-2015-11071', 'a', 20, ''],
  'L 45/2015': ['BOE-A-2015-11072', 'a', 24, ''],
  'L 47/2003': ['BOE-A-2003-21614', 'a', 182, '47bis=a47bis 116bis=a116bis 139bis=a139bis 150bis=a150bis'],
  'L 48/1960': ['BOE-A-1960-10905', 'o', 159, '100='],
  'L 5/2015': ['BOE-A-2015-4607', 'a', 94, ''],
  'L 50/1981': ['BOE-A-1982-837', 'o', 72, '4=acuao 10=adiez'],
  'L 50/1997': ['BOE-A-1997-25336', 'a', 29, ''],
  'L 50/2002': ['BOE-A-2002-25180', 'a', 46, '32bis=a3-2'],
  'L 53/1984': ['BOE-A-1985-151', 'o', 20, '10=adiez'],
  'L 57/2003': ['BOE-A-2003-23103', 'o', 3, ''],
  'L 58/2003': ['BOE-A-2003-23186', 'a', 271, '29bis=a29bis 66bis=a66bis 80bis=a80bis 95bis=a95bis 177bis=a177bis 177ter=a177ter 177quinquies=a177quinquies 177sexies=a177sexies 201bis=a2-2 206bis=a206bis 241bis=a241bis 241ter=a241ter'],
  'L 7/1985': ['BOE-A-1985-5392', 'a', 141, '24bis=a24bis 32bis=a32bis 57bis=a57bis 70bis=a70bis 70ter=a70ter 70quater=a7-2 75bis=a75bis 75ter=a75ter 84bis=a84bis 84ter=a84ter 85bis=a85bis. 85ter=a85ter. 92bis=a92bis 103bis=a103bis 104bis=a104bis 116bis=a116bis 116ter=a116ter 120bis=a120bis'],
  'L 7/1991': ['BOE-A-1991-7354', 'a', 12, ''],
  'L 7/2020': ['BOE-A-2020-14205', 's', 26, ''],
  'L 7/2022': ['BOE-A-2022-5809', 's', 118, ''],
  'L 8/1989': ['BOE-A-1989-8508', 'a', 27, ''],
  'L 8/1994': ['BOE-A-1994-11418', 's', 10, '8=a8-2 9=a9-2'],
  'L 9/2017': ['BOE-A-2017-12902', 's', 347, ''],
  'L 20/2015': ['BOE-A-2015-7897', 'a', 213, '66bis=a6-2 79bis=a7-2 79ter=a7-3 117bis=ab'],
  'L 21/2013': ['BOE-A-2013-12913', 'a', 64, ''],
  'L 7/2021': ['BOE-A-2021-8447', 's', 40, '15bis=a1-12'],
  'L 30/1992': ['BOE-A-1992-26318', 'a', 146, '39bis=a39bis 71bis=a71bis'],
  'L 14/2011': ['BOE-A-2011-9617', 'a', 47, '4bis=a4-2 4ter=a4-3 11bis=a1-2 22bis=a2-3 23bis=a2-2 32bis=a3-2 35bis=a3-3 36bis=a3-4 36ter=a3-5 36quater=a3-6 36quinquies=a3-7 36sexies=a3-8'],
  'L 17/2022': ['BOE-A-2022-14581', 'a', 0, ''],
  'LO 1/1996': ['BOE-A-1996-1069', 'a', 35, '9bis=a9bis 9ter=a9ter 9quinquies=a9quinquies 14bis=a1-2 17bis=a1-3 19bis=a19bis 20bis=a20bis 20ter=a2-2 20quater=a2-3 20quinquies=a2-4 21bis=a21bis 21ter=a2-5 22bis=a22bis 22ter=a22ter 22quinquies=a22quinquies'],
  'LO 1/2004': ['BOE-A-2004-21760', 'a', 72, '19bis=a1-2 28bis=a2-2 28ter=a2-3'],
  'LO 13/1982': ['BOE-A-1982-20824', 'o', 71, '10=adiez'],
  'LO 2/1979': ['BOE-A-1979-23709', 'o', 102, '10=adiez 100='],
  'LO 2/1980': ['BOE-A-1980-1564', 'o', 19, '10=adiez'],
  'LO 2/1982': ['BOE-A-1982-11584', 'o', 49, '10=adiez'],
  'LO 2/2012': ['BOE-A-2012-5730', 'a', 32, ''],
  'LO 2/2023': ['BOE-A-2023-7500', 's', 100, ''],
  'LO 2/2024': ['BOE-A-2024-15936', 'a', 12, '1=ap 2=as 3=at 4=ac 5=aq 6-7=as-2 8=ao 9=an 10=ad 11= 12=ad-2'],
  'LO 3/1980': ['BOE-A-1980-8648', 'o', 27, '10=adiez'],
  'LO 3/1981': ['BOE-A-1981-10325', 'o', 37, '4=acuao 10=adiez'],
  'LO 3/2007': ['BOE-A-2007-6115', 'a', 78, ''],
  'LO 3/2018': ['BOE-A-2018-16673', 's', 97, '53bis=a5-12'],
  'LO 4/2023': ['BOE-A-2023-10213', 'a', 0, ''],
  'LO 5/1985': ['BOE-A-1985-11672', 'o', 199, '10=adiez 100='],
  'LO 6/1985': ['BOE-A-1985-12666', 'o', 199, '10=adiez'],
  'LO 6/2013': ['BOE-A-2013-11935', 'a', 27, ''],
  'LO 8/1980': ['BOE-A-1980-21166', 'o', 10, ''],
  'LO 8/2021': ['BOE-A-2021-9347', 's', 60, ''],
  'LO 9/1992': ['BOE-A-1992-28426', 's', 22, ''],
  'RD 1066/2007': ['BOE-A-2007-14483', 'a', 50, ''],
  'RD 1098/2001': ['BOE-A-2001-19995', 'a', 204, ''],
  'RD 1106/2020': ['BOE-A-2020-16350', 's', 48, ''],
  'RD 1118/2024': ['BOE-A-2024-22929', 's', 37, '18bis=a1-12'],
  'RD 1125/2024': ['BOE-A-2024-22935', 's', 14, ''],
  'RD 1217/2024': ['BOE-A-2024-25205', 's', 125, ''],
  'RD 1330/1997': ['BOE-A-1997-18548', 'a', 16, ''],
  'RD 1372/1986': ['BOE-A-1986-17958', 'art', 135, '1=a1'],
  'RD 1465/1999': ['BOE-A-1999-19277', 'a', 11, ''],
  'RD 1483/2012': ['BOE-A-2012-13419', 's', 53, '10-48=a10 49=a4-2'],
  'RD 1495/2011': ['BOE-A-2011-17560', 'a', 11, ''],
  'RD 1514/2007': ['BOE-A-2007-19884', 'a', 2, ''],
  'RD 1515/2007': ['BOE-A-2007-19966', 'a', 5, ''],
  'RD 1567/1985': ['BOE-A-1985-18958', 'a', 3, ''],
  'RD 1855/2009': ['BOE-A-2009-20890', 'a', 19, ''],
  'RD 1955/2000': ['BOE-A-2000-24019', 'a', 204, '176=as176a180 190=as190a193 194=as194a199 200=as200a204 59bis=a59bis 66bis=a66bis 84bis=a8-2 110bis=a110bis 110ter=a110ter 121bis=a121bis 132bis=a1-2 132ter=a1-3 132quater=a1-4'],
  'RD 2099/1983': ['BOE-A-1983-21534', 'art', 21, ''],
  'RD 210/2024': ['BOE-A-2024-3796', 's', 14, ''],
  'RD 221/2008': ['BOE-A-2008-3868', 's', 14, ''],
  'RD 253/2024': ['BOE-A-2024-4865', 's', 17, ''],
  'RD 260/1986': ['BOE-A-1986-3946', 'art', 5, ''],
  'RD 311/2022': ['BOE-A-2022-7191', 's', 41, ''],
  'RD 33/1986': ['BOE-A-1986-1216', 'a', 51, ''],
  'RD 4/2010': ['BOE-A-2010-1331', 'a', 29, ''],
  'RD 409/2024': ['BOE-A-2024-8193', 's', 10, ''],
  'RD 413/2014': ['BOE-A-2014-6123', 'a', 53, '26bis=a2-3 29bis=a2-2 33bis=a3-2 33ter=a3-3 33quater=a3-4'],
  'RD 43/2021': ['BOE-A-2021-1192', 's', 15, ''],
  'RD 503/2024': ['BOE-A-2024-10239', 's', 18, ''],
  'RD 524/2023': ['BOE-A-2023-14679', 's', 24, ''],
  'RD 56/2016': ['BOE-A-2016-1460', 's', 14, ''],
  'RD 634/2026': ['BOE-A-2026-16550', 's', 27, ''],
  'RD 67/2010': ['BOE-A-2010-2161', 's', 11, ''],
  'RD 799/2005': ['BOE-A-2005-12178', 's', 15, ''],
  'RD 887/2006': ['BOE-A-2006-13371', 'a', 103, '35=a3-2 22bis=a2-2'],
  'RD 931/2017': ['BOE-A-2017-13065', 'a', 3, ''],
  'RD 951/2005': ['BOE-A-2005-14836', 'a', 31, ''],
  'RD 97/2014': ['BOE-A-2014-2110', 'a', 49, ''],
  'RD 364/1995': ['BOE-A-1995-8729', 'a', 80, '66bis=a66bis 66ter=a66ter'],
  'RDL 12/2018': ['BOE-A-2018-12257', 's', 42, ''],
  'RDL 13/2010': ['BOE-A-2010-18651', 'a', 20, ''],
  'RDL 13/2022': ['BOE-A-2022-12482', 'a', 6, '1=ap 2=as 3=at 4=ac 5=aq 6=as-2'],
  'RDL 21/2012': ['BOE-A-2012-9365', 'a', 16, ''],
  'RDL 36/1978': ['BOE-A-1978-28739', 'o', 5, ''],
  'RDL 4/2012': ['BOE-A-2012-2722', 'a', 12, ''],
  'RDL 5/2023': ['BOE-A-2023-15135', 's', 226, ''],
  'RDL 6/2019': ['BOE-A-2019-3244', 'a', 7, ''],
  'RDL 6/2023': ['BOE-A-2023-25758', 's', 129, ''],
  'RDLeg 1/1993': ['BOE-A-1993-25359', 'a', 58, '57bis=a57bis'],
  'RDLeg 1/2001': ['BOE-A-2001-14276', 'a', 135, '16bis=a16bis 36bis=a36bis 36ter=a36ter 40bis=a40bis 77bis=a7-2 92bis=a92bis 92ter=a92ter 99bis=a99bis 108bis=a108bis 109bis=a1-2 109ter=a1-3 109quater=a1-4 109quinquies=a1-5 111bis=a111bis 112bis=a112bis 121bis=a121bis 123bis=a123bis'],
  'RDLeg 1/2007': ['BOE-A-2007-20555', 'a', 170, '166-170=a1-2 20bis=a2-2 20ter=a2-3 52bis=a5-2 52ter=a5-3 59bis=a59bis 60bis=a60bis 60ter=a60ter 66bis=a66bis 66ter=a66ter 76bis=a76bis 97bis=a9-2 106bis=a1-15 108bis=a1-16 108ter=a1-17 108quinquies=a1-19 108sexies=a1-20 115bis=a1-7 115ter=a1-8 115quater=a1-9 119bis=a1-10 119ter=a1-11 119quater=a1-12 126bis=a1-13 127bis=a1-14'],
  'RDLeg 1/2010': ['BOE-A-2010-10544', 'a', 541, '516=a516-2 517=a517-2 518=a518-2 519=a519-2 520=a520-2 521=a521-2 522=a522-2 523=a523-2 524=a524-2 525=a525-2 526=a526-2 527=a527-2 528=a528-2 535=a5-25 538=a538-2 4bis=a4bis 11bis=a11bis 11ter=a11ter 20bis=a2-3 22bis=a2-4 40bis=a4-3 40ter=a4-4 40quater=a4-5 40quinquies=a4-6 182bis=a1-2 197bis=a197bis 212bis=a212bis 231bis=a2-2 241bis=a241bis 249bis=a249bis 348bis=a348bis 424bis=a424bis 424ter=a424ter 497bis=a4-2 511bis=a511bis 520bis=a5-2 520ter=a5-3 521bis=a521bis 522bis=a5-4 524bis=a5-5 524ter=a5-6 527bis=a5-7 527ter=a5-8 527quater=a5-9 527quinquies=a5-10 527sexies=a5-11 529bis=a529bis 529ter=a529ter 529quinquies=a529quinquies 529sexies=a529sexies 535bis=a5-21 535ter=a5-22 535quater=a5-23 535quinquies=a5-24'],
  'RDLeg 1/2013': ['BOE-A-2013-12632', 'a', 105, '7bis=a7-2 7ter=a7-3 13bis=a1-2 29bis=a2-2'],
  'RDLeg 1/2020': ['BOE-A-2020-4859', 's', 755, '753-755=a7-68 37bis=a3-112 37ter=a3-113 37quater=a3-114 37quinquies=a3-115 224bis=a2-112 224ter=a2-113 224quater=a2-114 224quinquies=a2-115 224sexies=a2-116 296bis=a2-118 317bis=a3-116 399bis=a3-117 399ter=a3-118 401bis=a4-112 414bis=a4-113 415bis=a4-114 423bis=a4-115 445bis=a4-116 450bis=a4-117 450ter=a4-118 451bis=a4-119 492bis=a4-120 492ter=a4-121 493bis=a4-122 493ter=a4-123 496bis=a4-124 498bis=a4-125 498ter=a4-126 499bis=a4-127 499ter=a4-128 500bis=a5-112 508bis=a5-113 616bis=a6-112 624bis=a6-113 628bis=a6-114 691bis=a6-115 691ter=a6-116 691quater=a6-117 691quinquies=a6-118 692bis=a6-119 694bis=a6-120 694ter=a6-121 697bis=a6-122 697ter=a6-123 697quater=a6-124 697quinquies=a6-125 697sexies=a6-126 698bis=a6-127 698ter=a6-128 698quater=a6-129 698quinquies=a6-130 699bis=a6-131 699ter=a6-132 699quater=a6-133 707bis=a7-65 735bis=a7-66 745bis=a7-67'],
  'RDLeg 2/2004': ['BOE-A-2004-4214', 'a', 223, '48bis=a48bis 193bis=a193bis'],
  'RDLeg 2/2011': ['BOE-A-2011-16467', 'a', 322, '142=a142-2 143=a143-2 144=a144-2 145=a145-2 146=a146-2 147=a147-2 148=a148-2 149=a149-2 150=a150-2 151=a151-2 152=a152-2 153=a153-2 154=a154-2 155=a155-2 321-322=a3-2 159bis=a159bis 241bis=a241bis'],
  'RDLeg 2/2015': ['BOE-A-2015-11430', 'a', 92, '20bis=a2-2 21bis=a2-3 47bis=a4-2 48bis=a4-3'],
  'RDLeg 4/2000': ['BOE-A-2000-12140', 'a', 37, ''],
  'RDLeg 5/2015': ['BOE-A-2015-11719', 'a', 100, '47bis=a4-2'],
  'RDLeg 670/1987': ['BOE-A-1987-12636', 'a', 64, '37bis=a37bis 37ter=a37ter 52bis=a52bis'],
  'RDLeg 8/2015': ['BOE-A-2015-11724', 'a', 373, '154=a 19bis=a1-4 50bis=a5-2 74bis=a7-2 127bis=a1-5 153bis=a1-2 153ter=a1-3 206bis=a2-4 249bis=a2-3 249ter=a2-2 249quater=a2-5 310bis=a3-2 313bis=a3-3'],
  'LO 3/1984': ['BOE-A-1984-7249', 'o', 12, '11=aundecimo 12=aduodecimo'],
  'RDL 17/1977': ['BOE-A-1977-6061', 'o', 45, '1=auno 2=ados 3=atres 4=acuatro 5=acinco 6=aseis 7=asiete 8=aocho 9=anueve 10=adiez 43='],
  'L 10/2021': ['BOE-A-2021-11472', 's', 22, ''],
  'RD 203/2021': ['BOE-A-2021-5032', 's', 65, ''],
  'RDL 36/2020': ['BOE-A-2020-17340', 's', 69, '52bis=a5-12'],
  'L 2/2023': ['BOE-A-2023-4513', 's', 68, ''],
  'CE': ['BOE-A-1978-31229', 'a', 169, ''],
  'CC': ['BOE-A-1889-4763', 'art', 1976, '1=a1 127-130=a127 325-332=a325 1231=art.1231a1253 94bis=a9 172bis=a172bis 172ter=a172ter 173bis=art173bis 176bis=a176bis 237bis=art237bis 239bis=a239bis 299bis=art299bis 333bis=a3-3 914bis=a9-2 958bis=a 1863bis=art.1863bis 1864bis=art.1864bis 1865bis=art.1865bis 1866bis=art.1866bis 1867bis=art.1867bis 1868bis=art.1868bis 1869bis=art.1869bis 1870bis=art.1870bis 1871bis=art.1871bis 1872bis=art.1872bis 1873bis=art.1873bis'],
  'CCom': ['BOE-A-1885-6627', 'art', 955, '1-4=a1 64-80= 100-105= 151-157=a151 158=art158-159 159-168= 349-379=a349 380-438= 443-543= 573-941=a573 38bis=art38bis 43bis=art43bis'],
  'LEF': ['BOE-A-1954-15431', 'o', 128, '10=adiez 47= 100='],
  'RegCongreso': ['BOE-A-1982-5196', 'art', 207, '1=a1 169=art169-2'],
  'RRM': ['BOE-A-1996-17533', 'a', 428, '61bis=a61bis 94bis=a9-2 131bis=a131bis 160bis=a160bis 224bis=a224bis 226bis=a226bis 269bis=a269bis 308bis=a3-2 308ter=a3-3 308quater=a3-4 308quinquies=a3-5 309bis=a309bis']
};

const NOMBRES = [
  [/Constituci[oó]n(?: Española)?/, 'CE'],
  [/Ley de Expropiación Forzosa(?: de 1954)?/, 'LEF'],
  [/(?:[Tt]exto refundido de la )?Ley de Sociedades de Capital/, 'RDLeg 1/2010'],
  [/(?:[Tt]exto refundido de la )?Ley Concursal/, 'RDLeg 1/2020'],
  [/(?:[Tt]exto refundido de la )?Ley General de la Seguridad Social/, 'RDLeg 8/2015'],
  [/TREBEP|EBEP|(?:[Tt]exto refundido (?:de la Ley )?del )?Estatuto Básico del Empleado Público/, 'RDLeg 5/2015'],
  [/(?:[Tt]exto refundido (?:de la Ley )?del )?Estatuto de los Trabajadores/, 'RDLeg 2/2015'],
  [/Código Civil/, 'CC'],
  [/Código de Comercio/, 'CCom'],
  [/Reglamento del Congreso(?: de los Diputados)?/, 'RegCongreso'],
  [/Reglamento del Registro Mercantil/, 'RRM'],
  [/Tratado de Funcionamiento de la (?:UE|Unión Europea)|TFUE/, 'TFUE'],
  [/Tratado de la (?:UE|Unión Europea)|TUE/, 'TUE']
];
const RANGOS = [
  ['Real Decreto Legislativo|RDLeg', 'RDLeg'], ['Real Decreto-ley|RDL', 'RDL'], ['Real Decreto|RD', 'RD'],
  ['Ley Orgánica|LO', 'LO'], ['Ley', 'L']
];
const NORMA = new RegExp(
  '(?:' + RANGOS.map(([r]) => `(${r})`).join('|') + ') (\\d+/\\d{4})(?!\\d)' +
  '|(Reglamento|Directiva|Decisión) (?:\\((?:UE|CE|CEE)(?:, Euratom)?\\) )?(n\\.º )?(\\d+)/(\\d+)(?:/(?:UE|CE|CEE))?' +
  '|' + NOMBRES.map(([r]) => `(${r.source})`).join('|'), 'g');
const SUFIJO = '(?: (?:bis|ter|quater|quáter|quinquies|sexies|septies|octies|nonies|decies|terdecies)(?!\\w))?';

const UNI = ['', 'primero', 'segundo', 'tercero', 'cuarto', 'quinto', 'sexto', 'septimo', 'octavo', 'noveno', 'decimo'];
const CARD = 'cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte veintiuno veintidos veintitres veinticuatro veinticinco veintiseis veintisiete veintiocho veintinueve'.split(' ');
const DEC = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
function enLetra(n) {
  if (n < 30) return CARD[n];
  if (n < 100) return DEC[Math.floor(n / 10)] + (n % 10 ? 'y' + CARD[n % 10] : '');
  return n === 100 ? 'cien' : 'ciento' + enLetra(n - 100);
}

const excepciones = {};
function excepcion(clave, art) {
  if (!excepciones[clave]) {
    const m = excepciones[clave] = new Map();
    NORMAS[clave][3].split(' ').filter(Boolean).forEach((e) => {
      const [que, id] = e.split('=');
      const [de, a] = que.split('-');
      if (!a) { m.set(de, id); return; }
      const [, base, n] = /^(.*?)(\d*)$/.exec(id);
      for (let k = Number(de); k <= Number(a); k++) m.set(String(k), id && base + (Number(n) + k - Number(de)));
    });
  }
  return excepciones[clave].get(art);
}

// Ancla del artículo dentro de la norma, o vacío si no se sabe con seguridad.
function ancla(clave, art) {
  const [, regla, ultimo] = NORMAS[clave];
  const x = excepcion(clave, art);
  if (x != null) return x;
  const n = Number(art);
  if (!Number.isInteger(n) || n < 1 || n > ultimo) return '';
  if (regla === 'art') return 'art' + n;
  if (regla === 'o') return 'a' + (n <= 10 ? UNI[n] : enLetra(n));
  if (regla === 'a' || n < 10) return 'a' + n;
  // Regla s: orden entre los artículos que empiezan por la misma cifra.
  const c = String(n)[0];
  let k = 1;
  for (let i = Number(c) * 10; i <= n; i++) if (String(i)[0] === c) k++;
  return 'a' + c + '-' + k;
}

function direccion(clave, art) {
  if (clave === 'TFUE' || clave === 'TUE') {
    const t = clave === 'TFUE' ? 'tfeu_2016' : 'teu_2016';
    return `https://eur-lex.europa.eu/eli/treaty/${t}/${/^\d+$/.test(art) ? 'art_' + art + '/' : ''}oj/spa`;
  }
  if (clave.startsWith('eli/')) return `https://eur-lex.europa.eu/${clave}/oj/spa`;
  const a = art ? ancla(clave, art) : '';
  return 'https://www.boe.es/buscar/act.php?id=' + NORMAS[clave][0] + (a ? '#' + a : '');
}

function claveDe(m) {
  const r = RANGOS.findIndex((_, i) => m[i + 1]);
  if (r >= 0) return RANGOS[r][1] + ' ' + m[6];
  if (m[7]) {
    // Desde 2015 el año va delante; antes, en los reglamentos iba detrás: 182/2011, 1467/97.
    const [, , , , , , , tipo, no, x, y] = m;
    const delante = tipo !== 'Reglamento' || (!no && /^20(1[5-9]|[2-9]\d)$/.test(x));
    const anyo = delante ? x : y;
    return `eli/${{ Reglamento: 'reg', Directiva: 'dir', Decisión: 'dec' }[tipo]}/${anyo.length === 2 ? '19' + anyo : anyo}/${delante ? y : x}`;
  }
  return NOMBRES[NOMBRES.findIndex((_, i) => m[i + 11])][1];
}

// Artículos citados: [{ art, ini, fin }]. Con «Art.» en singular solo cuenta el primero.
function articulos(texto, base) {
  const m = /\b[Aa]rts?\. /.exec(texto);
  if (!m || /anexo|protocolo/i.test(texto)) return [];
  const resto = texto.slice(m.index + m[0].length);
  const uno = new RegExp('^(\\d+' + SUFIJO + ')(?:\\.(?:\\d+(?:\\.[ªº])?|[a-zñ]{1,2}\\)|[A-Z][a-z]+))*');
  const lista = [];
  let i = 0;
  for (;;) {
    const a = uno.exec(resto.slice(i));
    if (!a) break;
    lista.push({ art: a[1].replace(' ', ''), ini: base + m.index + (lista.length ? m[0].length + i : 0), fin: base + m.index + m[0].length + i + a[0].length });
    if (!/^arts/i.test(m[0])) break;
    i += a[0].length;
    const sep = /^(?:, | y | e | a | al )/.exec(resto.slice(i));
    if (!sep) break;
    i += sep[0].length;
  }
  return lista;
}

// Trozos de la explicación que llevan enlace: [[desde, hasta, url], …].
function enlacesBoe(texto) {
  const t = String(texto || '').trim();
  const corte = t.lastIndexOf('\n') + 1;
  const cita = t.slice(corte);
  if (cita.length > 260 || !/^(?:Arts?\. \d|Ley |LO |Real Decreto|RD|Constituci|Reglamento|Directiva|Decisión|TREBEP|Estatuto)/.test(cita)) return [];
  const enlaces = [];
  let desde = 0;
  NORMA.lastIndex = 0;
  for (let m = NORMA.exec(cita); m; m = NORMA.exec(cita)) {
    const clave = claveDe(m);
    const tramo = cita.slice(desde, m.index);
    const entreParentesis = /\($/.test(tramo);
    const fin = m.index + m[0].length;
    const conocida = NORMAS[clave] || !/^[A-Z]+[a-z]* \d/.test(clave);
    if (!entreParentesis && conocida) {
      const arts = articulos(tramo, desde);
      const distintos = new Set(arts.map((a) => a.art));
      if (distintos.size <= 1) {
        enlaces.push([arts.length ? arts[0].ini : m.index, fin, direccion(clave, arts.length ? arts[0].art : '')]);
      } else {
        arts.forEach((a) => enlaces.push([a.ini, a.fin, direccion(clave, a.art)]));
        enlaces.push([m.index, fin, direccion(clave, '')]);
      }
    }
    desde = fin;
  }
  return enlaces.map(([a, b, url]) => [corte + a, corte + b, url]);
}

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



// Añade a cada explicación los enlaces al artículo citado.
const conEnlaces = (p) => (p.justificacion ? { ...p, enlaces: enlacesBoe(p.justificacion) } : p);

function crearControlador(el, api, nav) {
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

// Demo pública de la herramienta de tests: elemento personalizado <demo-tests-ie>.
// Usa las pantallas reales (<panel-opositor> y <pantallas-ie>) con un servidor de mentira
// en memoria. No llama a Wix ni a Supabase y no guarda nada.
// Atributos opcionales: enlace="https://…", el destino del botón final; video, video-movil,
// portada y portada-movil, para cambiar el vídeo de entrada (por defecto, los de video.json).
// Este archivo no se carga suelto: `node wix/demo/construir.mjs` lo une a las pantallas.

const BANCO = [
 {
  "id": "q0",
  "tema": "109",
  "e": "¿Cuál es el plazo general para interponer recurso de alzada?",
  "o": [
   "10 días",
   "1 mes",
   "15 días hábiles",
   "2 meses"
  ],
  "c": "B",
  "j": "Si el acto es expreso, el plazo es de un mes. Después, la resolución es firme.\n\nDos meses es el plazo general del recurso contencioso-administrativo.",
  "f": "Art. 122.1, Ley 39/2015"
 },
 {
  "id": "q1",
  "tema": "215",
  "e": "Una empresa vende un producto a 20 €, con un coste variable unitario de 12 € y unos costes fijos totales de 8000 €. ¿Cuál es su punto muerto en unidades?",
  "o": [
   "1000 unidades",
   "800 unidades",
   "400 unidades",
   "1600 unidades"
  ],
  "c": "A",
  "j": "Cada unidad deja un margen de 20 − 12 = 8 €. Para cubrir los costes fijos hacen falta 8.000 / 8 = 1.000 unidades.\n\nSi divides entre el precio de venta obtienes 400: olvidas que cada unidad también tiene un coste variable.",
  "f": null
 },
 {
  "id": "q2",
  "tema": "103",
  "e": "¿Cuál de los siguientes órganos no tiene la consideración de alto cargo?",
  "o": [
   "Subdirector General.",
   "Subsecretario.",
   "Secretario General Técnico.",
   "Director General."
  ],
  "c": "A",
  "j": "Los órganos superiores y directivos son altos cargos, excepto los Subdirectores generales y asimilados.\n\nEl Subdirector general es órgano directivo, y de ahí la confusión: ser directivo no siempre equivale a ser alto cargo.",
  "f": "Art. 55.6, Ley 40/2015"
 },
 {
  "id": "q3",
  "tema": "204",
  "e": "¿Qué tipo de economía se genera por compartir procesos, conocimientos o infraestructuras entre distintos productos?",
  "o": [
   "Economía vertical",
   "Economía de escala",
   "Economía de alcance",
   "Economía de especialización"
  ],
  "c": "C",
  "j": "Hay economía de alcance cuando producir varios productos juntos cuesta menos que producirlos por separado, porque comparten recursos.\n\nLa economía de escala es otra cosa: baja el coste unitario al producir más cantidad de un mismo producto.",
  "f": null
 },
 {
  "id": "q4",
  "tema": "102",
  "e": "¿Qué plazo debe transcurrir desde la presentación de una moción de censura hasta que pueda votarse, según el artículo 113.3 CE?",
  "o": [
   "Un día.",
   "Tres días.",
   "Cinco días.",
   "Diez días."
  ],
  "c": "C",
  "j": "La moción de censura no puede votarse hasta que pasen cinco días desde su presentación.\n\nNo lo confundas con los dos primeros días de ese plazo, que son para presentar mociones alternativas.",
  "f": "Art. 113.3, Constitución Española"
 },
 {
  "id": "q5",
  "tema": "218",
  "e": "Para calcular la intensidad eléctrica de un consumidor que utiliza 18 GWh anuales y obtiene un valor añadido bruto de 9 millones €, si se define como MWh de consumo por millón € de VAB, ¿cuánto vale?",
  "o": [
   "200 MWh/millón €.",
   "500 MWh/millón €.",
   "2.000 MWh/millón €.",
   "18.000 MWh/millón €."
  ],
  "c": "C",
  "j": "Primero se pasan los GWh a MWh: 18 GWh son 18.000 MWh. Después se divide entre el VAB: 18.000 / 9 = 2.000 MWh por millón de euros.\n\n18.000 es el consumo total, sin dividir entre el VAB.",
  "f": null
 },
 {
  "id": "q6",
  "tema": "113",
  "e": "Conforme al artículo 118.1 de la LCSP, ¿a qué importe debe ser estrictamente inferior el valor estimado de un contrato de obras para ser menor?",
  "o": [
   "15.000 euros.",
   "30.000 euros.",
   "40.000 euros.",
   "60.000 euros."
  ],
  "c": "C",
  "j": "Un contrato de obras es menor si su valor estimado es inferior a 40.000 euros.\n\nEl límite de 15.000 euros es el de los contratos de suministro y de servicios.",
  "f": "Art. 118.1, Ley 9/2017"
 },
 {
  "id": "q7",
  "tema": "202",
  "e": "Dos trabajadores indefinidos constituyen una sociedad laboral, repartiéndose al 50 % el capital y los votos. ¿En qué plazo máximo deben ajustarse al límite general de participación individual?",
  "o": [
   "12 meses.",
   "24 meses.",
   "48 meses.",
   "36 meses."
  ],
  "c": "D",
  "j": "Ningún socio puede tener más de un tercio del capital. La ley permite empezar con dos socios al 50 %, pero deben ajustarse a ese límite en 36 meses.\n\nNo lo confundas con los 12 meses para corregir el exceso de horas trabajadas por indefinidos que no son socios.",
  "f": "Arts. 1.2.b) y 1.2.c), Ley 44/2015"
 },
 {
  "id": "q8",
  "tema": "110",
  "e": "¿Qué ocurre con un plazo si su último día es considerado inhábil?",
  "o": [
   "Se entenderá adelantado al último día hábil dentro del plazo.",
   "Se entenderá prorrogado al primer día hábil siguiente.",
   "Se entenderá que finaliza en ese día pese a ser inhábil.",
   "Se entenderá que finaliza al día siguiente independientemente de si es hábil o no."
  ],
  "c": "B",
  "j": "Si el último día es inhábil, el plazo se prorroga al primer día hábil siguiente. Nunca se adelanta.\n\nEn los plazos por días hábiles, los sábados, domingos y festivos no se cuentan.",
  "f": "Arts. 30.2 y 30.5, Ley 39/2015"
 },
 {
  "id": "q9",
  "tema": "104",
  "e": "¿Cuál de los siguientes NO es un ejemplo de Organismo Autónomo Estatal?",
  "o": [
   "Instituto Nacional de Estadística (INE)",
   "Agencia Española de Protección de Datos (AEPD)",
   "Turespaña",
   "Centro Español de Metrología (CEM)"
  ],
  "c": "B",
  "j": "La AEPD es una autoridad administrativa independiente: actúa con plena independencia de los poderes públicos.\n\nQue se llame «Agencia» no la convierte en organismo autónomo ni en agencia estatal.",
  "f": "Art. 44.1, Ley Orgánica 3/2018"
 },
 {
  "id": "q10",
  "tema": "101",
  "e": "Si el Gobierno formaliza directamente un conflicto de competencia contra una resolución autonómica, ¿qué plazo prevé la Ley Orgánica 2/1979, de 3 de octubre, del Tribunal Constitucional?",
  "o": [
   "Un mes.",
   "Dos meses.",
   "Tres meses.",
   "Seis meses."
  ],
  "c": "B",
  "j": "El Gobierno puede acudir directamente al Tribunal Constitucional en el plazo de dos meses, sin requerir antes a la Comunidad Autónoma.\n\nEl plazo de un mes corresponde a otro caso: cuando sí hubo requerimiento y fue rechazado. Los tres meses son el plazo del recurso de inconstitucionalidad. Los seis meses no aparecen en este procedimiento.",
  "f": "Arts. 33, 62 y 63.5, Ley Orgánica 2/1979"
 },
 {
  "id": "q11",
  "tema": "101",
  "e": "¿Cuál de los siguientes no fue miembro de la ponencia constitucional de 1978?",
  "o": [
   "Gabriel Cisneros",
   "Manuel Fraga",
   "Gregorio Peces-Barba",
   "Alfonso Guerra"
  ],
  "c": "D",
  "j": "Alfonso Guerra tuvo un papel importante en las negociaciones, pero no fue ponente.\n\nLos siete ponentes fueron Gabriel Cisneros, Miguel Herrero y Rodríguez de Miñón, José Pedro Pérez-Llorca, Manuel Fraga, Gregorio Peces-Barba, Jordi Solé Tura y Miquel Roca. Las otras tres opciones están en esa lista.",
  "f": null
 },
 {
  "id": "q12",
  "tema": "102",
  "e": "¿Quién sustituye al Defensor del Pueblo con carácter interino en caso de muerte o cese, mientras las Cortes no hagan nueva designación, según su Ley Orgánica?",
  "o": [
   "El presidente de la Comisión Mixta Congreso-Senado.",
   "El letrado mayor de las Cortes Generales.",
   "El presidente del Consejo de Estado.",
   "Sus adjuntos, por su propio orden."
  ],
  "c": "D",
  "j": "En caso de muerte, cese o incapacidad, los Adjuntos desempeñan las funciones de forma interina, por su orden: primero el Adjunto Primero y después el Segundo.\n\nEl presidente de la Comisión Mixta y el letrado mayor pertenecen a las Cortes y no lo sustituyen. El presidente del Consejo de Estado dirige una institución distinta.",
  "f": "Arts. 5.4 y 8.1, Ley Orgánica 3/1981"
 },
 {
  "id": "q13",
  "tema": "103",
  "e": "¿Quién debe refrendar el decreto de disolución de ambas Cámaras cuando concluye sin éxito el plazo de dos meses de investidura?",
  "o": [
   "El presidente del Senado",
   "El Gobierno en funciones",
   "El presidente del Tribunal Constitucional",
   "El presidente del Congreso"
  ],
  "c": "D",
  "j": "El Rey disuelve ambas Cámaras y convoca elecciones con el refrendo del Presidente del Congreso.\n\nEs una excepción: normalmente refrendan el Presidente del Gobierno o los ministros. Como aquí no hay un Gobierno investido, no refrenda el Gobierno en funciones. Los presidentes del Senado y del Tribunal Constitucional tampoco intervienen.",
  "f": "Arts. 64.1 y 99.5, Constitución"
 },
 {
  "id": "q14",
  "tema": "104",
  "e": "¿Qué aportación permite calificar una fundación como integrante del sector público estatal conforme a la Ley 40/2015, de 1 de octubre, de Régimen Jurídico del Sector Público?",
  "o": [
   "Aportación minoritaria de una administración extranjera.",
   "Aportación mayoritaria de una asociación privada sin participación estatal.",
   "Aportación minoritaria de una entidad local.",
   "Aportación mayoritaria de la AGE o de su sector público institucional."
  ],
  "c": "D",
  "j": "La aportación debe ser mayoritaria y proceder de la Administración General del Estado o de su sector público institucional. Puede ser inicial o posterior.\n\nLas aportaciones minoritarias no bastan, vengan de quien vengan. Y si la mayoría la pone una asociación privada, sin participación estatal, la fundación es privada.",
  "f": "Art. 128.1.a), Ley 40/2015"
 },
 {
  "id": "q15",
  "tema": "105",
  "e": "¿Qué territorios españoles quedan excluidos del ámbito territorial de aplicación del IVA en la Ley 37/1992, de 28 de diciembre, del Impuesto sobre el Valor Añadido?",
  "o": [
   "Canarias, Ceuta y Melilla.",
   "Canarias, Baleares y Ceuta.",
   "Ceuta, Melilla y Navarra.",
   "Baleares, Canarias y Navarra."
  ],
  "c": "A",
  "j": "El IVA no se aplica en Canarias, Ceuta ni Melilla, que tienen sus propios impuestos indirectos.\n\nBaleares sí está dentro del ámbito del IVA, aunque también sea un archipiélago. Navarra también: su régimen foral afecta a quién lo recauda, no a si se aplica.",
  "f": "Art. 3, Ley 37/1992"
 },
 {
  "id": "q16",
  "tema": "105",
  "e": "¿Qué facultad tienen las Comunidades Autónomas según la Constitución Española en materia de protección del medio ambiente?",
  "o": [
   "Redactar tratados internacionales en materia ecológica",
   "Dictar normas básicas sobre sostenibilidad energética",
   "Establecer normas adicionales de protección",
   "Declarar zonas de exclusión climática"
  ],
  "c": "C",
  "j": "El Estado dicta la legislación básica y las Comunidades pueden establecer normas adicionales de protección, es decir, más exigentes.\n\nLos tratados corresponden al Estado, que tiene la competencia exclusiva en relaciones internacionales. Las normas básicas, también. Las «zonas de exclusión climática» no existen en la Constitución.",
  "f": "Art. 149.1.23.ª, Constitución"
 },
 {
  "id": "q17",
  "tema": "106",
  "e": "¿Qué regla de composición de la Comisión Nacional de Administración Local establece la Ley 7/1985, de 2 de abril, Reguladora de las Bases del Régimen Local?",
  "o": [
   "Mayoría de vocales elegidos por el Senado.",
   "Mayoría de representantes de las comunidades autónomas.",
   "Igual número de representantes autonómicos y judiciales.",
   "Igual número de representantes estatales y locales."
  ],
  "c": "D",
  "j": "La Comisión tiene igual número de representantes de las entidades locales y de la Administración General del Estado.\n\nEl Senado no elige vocales. Las Comunidades Autónomas pueden asistir si se las convoca, pero no forman mayoría. Los jueces no participan.",
  "f": "Art. 117.2, Ley 7/1985"
 },
 {
  "id": "q18",
  "tema": "106",
  "e": "¿A partir de qué umbral de población es obligatoria la Junta de Gobierno Local en el régimen municipal común, con independencia de las previsiones de su reglamento orgánico?",
  "o": [
   "Más de 1.000 habitantes",
   "Más de 5.000 habitantes",
   "Más de 10.000 habitantes",
   "Más de 20.000 habitantes"
  ],
  "c": "B",
  "j": "Es obligatoria en los municipios de más de 5.000 habitantes. En los menores, solo si lo prevé el reglamento orgánico o lo acuerda el Pleno.\n\nLos umbrales de 1.000, 10.000 y 20.000 habitantes no se aplican a este órgano. El de 20.000 se usa, por ejemplo, para fijar servicios obligatorios.",
  "f": "Art. 20.1.b), Ley 7/1985"
 },
 {
  "id": "q19",
  "tema": "107",
  "e": "¿Qué exige el Código Civil, además de la semejanza entre dos supuestos, para aplicar por analogía una norma que no regula uno de ellos?",
  "o": [
   "Identidad de jurisdicción.",
   "Identidad de fecha.",
   "Identidad de razón.",
   "Identidad de cuantía."
  ],
  "c": "C",
  "j": "Hace falta identidad de razón: que el motivo de la norma valga también para el caso no previsto.\n\nLa fecha, la cuantía y la jurisdicción son datos externos. Que coincidan no justifica aplicar una norma a un caso que no contempla.",
  "f": "Art. 4.1, Código Civil"
 },
 {
  "id": "q20",
  "tema": "107",
  "e": "¿Qué alternativa a remitir una proposición de ley directamente a la Mesa del Congreso ofrece la Constitución Española a las asambleas legislativas autonómicas?",
  "o": [
   "Solicitar al Gobierno la adopción de un proyecto de ley.",
   "Remitir un decreto-ley al Tribunal Constitucional.",
   "Solicitar a la Presidencia del Senado aprobar una ley orgánica.",
   "Ordenar a la Mesa del Congreso dictar una norma reglamentaria."
  ],
  "c": "A",
  "j": "Las Asambleas autonómicas tienen dos vías: pedir al Gobierno que adopte un proyecto de ley o remitir una proposición a la Mesa del Congreso.\n\nNo dictan decretos-leyes estatales ni los envían al Tribunal Constitucional. Tampoco pueden pedir al Senado que apruebe una ley ni dar órdenes a la Mesa del Congreso.",
  "f": "Art. 87.2, Constitución"
 },
 {
  "id": "q21",
  "tema": "108",
  "e": "¿Qué recurso administrativo directo cabe contra una disposición administrativa general conforme a la Ley 39/2015, de 1 de octubre, del Procedimiento Administrativo Común de las Administraciones Públicas?",
  "o": [
   "Recurso de alzada.",
   "Recurso potestativo de reposición.",
   "Recurso extraordinario de revisión.",
   "Ningún recurso administrativo."
  ],
  "c": "D",
  "j": "Contra los reglamentos no cabe ningún recurso administrativo: hay que acudir a los tribunales.\n\nLa alzada, la reposición y la revisión se dirigen contra actos, no contra normas. Lo que sí se puede es recurrir un acto alegando que el reglamento en que se basa es nulo.",
  "f": "Art. 112.3, Ley 39/2015"
 },
 {
  "id": "q22",
  "tema": "108",
  "e": "¿Qué criterio exige el principio de eficiencia en la iniciativa normativa según la Ley 39/2015, de 1 de octubre, del Procedimiento Administrativo Común de las Administraciones Públicas?",
  "o": [
   "Evitar cargas administrativas innecesarias o accesorias.",
   "Aumentar la frecuencia de los trámites documentales.",
   "Reservar el acceso a los expedientes al órgano proponente.",
   "Imponer una revisión mensual a todas las obligaciones."
  ],
  "c": "A",
  "j": "La eficiencia exige evitar cargas administrativas innecesarias o accesorias y racionalizar el uso de los recursos públicos.\n\nAumentar los trámites sería lo contrario. Reservar el acceso a los expedientes choca con la transparencia. Y la ley no impone una revisión mensual de las obligaciones.",
  "f": "Art. 129.6, Ley 39/2015"
 },
 {
  "id": "q23",
  "tema": "109",
  "e": "La Administración dicta un acto prescindiendo total y absolutamente del procedimiento legalmente establecido. Este acto…",
  "o": [
   "Es anulable si el interesado prueba indefensión.",
   "Es nulo de pleno derecho.",
   "Es válido, pero ineficaz hasta su convalidación.",
   "Es irregular, pero no invalidante."
  ],
  "c": "B",
  "j": "Son nulos de pleno derecho los actos dictados prescindiendo total y absolutamente del procedimiento legalmente establecido.\n\nLa anulabilidad con indefensión corresponde a defectos de forma menos graves. Tampoco es una irregularidad no invalidante, y los actos nulos no se pueden convalidar.",
  "f": "Art. 47.1.e), Ley 39/2015"
 },
 {
  "id": "q24",
  "tema": "110",
  "e": "¿Qué plazo ordinario contempla la Ley 39/2015, de 1 de octubre, del Procedimiento Administrativo Común de las Administraciones Públicas, para subsanar una falta o insuficiente acreditación de representación?",
  "o": [
   "Cinco días",
   "Diez días",
   "Veinte días",
   "Treinta días"
  ],
  "c": "B",
  "j": "Se conceden diez días para aportar o subsanar la acreditación, o un plazo mayor si las circunstancias lo requieren.\n\nLos plazos de cinco, veinte y treinta días no son el ordinario. Mientras tanto, la falta de acreditación no impide tener por realizado el acto, si se subsana.",
  "f": "Art. 5.6, Ley 39/2015"
 },
 {
  "id": "q25",
  "tema": "111",
  "e": "¿Qué plazo general establece la Ley 29/1998, de 13 de julio, reguladora de la Jurisdicción Contencioso-administrativa, para recurrir un acto expreso que pone fin a la vía administrativa desde el día siguiente a su notificación?",
  "o": [
   "Dos meses.",
   "Un mes.",
   "Tres meses.",
   "Seis meses."
  ],
  "c": "A",
  "j": "Si el acto es expreso, el plazo es de dos meses desde el día siguiente a la notificación o publicación.\n\nUn mes es el plazo de los recursos administrativos de alzada y reposición, y de ahí la confusión. Tres meses no es un plazo previsto aquí. Seis meses se refería a los actos presuntos.",
  "f": "Art. 46.1, Ley 29/1998"
 },
 {
  "id": "q26",
  "tema": "111",
  "e": "¿Quién carece de legitimación para interponer recurso contencioso-administrativo según la Ley 29/1998, de 13 de julio, reguladora de la Jurisdicción Contencioso-administrativa?",
  "o": [
   "Una entidad local frente a un acto de una comunidad autónoma que afecte a sus competencias.",
   "El Ministerio Fiscal, en los casos previstos legalmente.",
   "Una persona jurídica privada con un interés legítimo razonable.",
   "La Administración autora del acto, sin declarar previamente lesividad."
  ],
  "c": "D",
  "j": "La Administración autora de un acto no puede recurrirlo sin más: antes debe declararlo lesivo para el interés público.\n\nLas otras tres sí están legitimadas: la entidad local, si se afecta a su autonomía; el Ministerio Fiscal, en los casos que marque la ley; y la persona jurídica con un interés legítimo.",
  "f": "Art. 19, Ley 29/1998"
 },
 {
  "id": "q27",
  "tema": "112",
  "e": "¿Qué prerrogativa permite a la Administración recuperar un inmueble demanial ocupado por quien ha perdido el título habilitante de su tenencia, según la Ley 33/2003, de 3 de noviembre, del Patrimonio de las Administraciones Públicas?",
  "o": [
   "La expropiación por razón de utilidad pública.",
   "La apertura de un procedimiento sancionador.",
   "La prescripción adquisitiva administrativa.",
   "El desahucio en vía administrativa."
  ],
  "c": "D",
  "j": "El desahucio administrativo permite echar a quien ocupa un inmueble demanial cuando su título ya se ha extinguido, sin acudir antes al juez.\n\nLa expropiación priva de bienes a los particulares. El procedimiento sancionador impone multas. La prescripción sirve para adquirir un bien, no para recuperarlo.",
  "f": "Art. 41.1.d), Ley 33/2003"
 },
 {
  "id": "q28",
  "tema": "112",
  "e": "¿Qué declaración lleva implícito el acuerdo de incoación del procedimiento de enajenación de un inmueble de la AGE según la Ley 33/2003, de 3 de noviembre, del Patrimonio de las Administraciones Públicas?",
  "o": [
   "La declaración de afectación al uso general.",
   "La declaración de utilidad pública expropiatoria.",
   "La declaración de adscripción interadministrativa.",
   "La declaración de alienabilidad del bien."
  ],
  "c": "D",
  "j": "Iniciar el expediente de venta lleva implícito declarar que el bien puede venderse, es decir, su alienabilidad.\n\nLa afectación produciría lo contrario, porque lo haría demanial. La utilidad pública es propia de la expropiación. La adscripción vincula un bien a un organismo para su servicio.",
  "f": "Art. 138.1, Ley 33/2003"
 },
 {
  "id": "q29",
  "tema": "113",
  "e": "¿Qué debe incluir siempre el precio del contrato según la Ley 9/2017, de 8 de noviembre, de Contratos del Sector Público?",
  "o": [
   "Un margen para imprevistos.",
   "Costes laborales actualizados.",
   "Un coste fijo para el contratista.",
   "El IVA como partida separada."
  ],
  "c": "D",
  "j": "El precio incluye el IVA, que siempre debe indicarse como partida independiente.\n\nNo se exige un margen para imprevistos ni un coste fijo para el contratista. Los costes laborales se tienen en cuenta al estimar el precio en algunos servicios, pero no son un componente obligatorio en todos los contratos.",
  "f": "Art. 102.1, Ley 9/2017"
 },
 {
  "id": "q30",
  "tema": "114",
  "e": "¿Qué exigencia impone la Ley de 16 de diciembre de 1954, sobre expropiación forzosa, a la resolución del Jurado de Expropiación que fija el justiprecio?",
  "o": [
   "Aprobación posterior por notario.",
   "Ratificación por el tribunal económico-administrativo.",
   "Conformidad escrita del expropiado.",
   "Motivación de los criterios de valoración."
  ],
  "c": "D",
  "j": "El Jurado debe motivar su resolución y razonar los criterios de valoración. Así puede comprobarse y recurrirse el precio.\n\nNo se necesita un notario que la apruebe después. Tampoco la conformidad del expropiado, que puede recurrir. Y el tribunal económico-administrativo se ocupa de los tributos.",
  "f": "Art. 35.1, Ley de Expropiación Forzosa"
 },
 {
  "id": "q31",
  "tema": "114",
  "e": "Según la Ley de 16 de diciembre de 1954, sobre expropiación forzosa, respecto al procedimiento de urgencia:",
  "o": [
   "Es necesaria la declaración de urgencia por acuerdo del Consejo de Ministros",
   "Por razones de interés general, no es necesario levantar el acta previa de ocupación sobre el terreno",
   "Formulación por la Administración de las hojas de depósito una vez se ha llevado a cabo la ocupación",
   "No es necesaria la declaración de urgencia por acuerdo del Consejo de Ministros"
  ],
  "c": "A",
  "j": "La ocupación urgente es excepcional y debe declararse mediante acuerdo del Consejo de Ministros.\n\nEl acta previa a la ocupación se levanta en la propia finca y no se puede omitir. Las hojas de depósito se formulan antes de ocupar, no después. Y la declaración de urgencia es imprescindible.",
  "f": "Art. 52, Ley de Expropiación Forzosa"
 },
 {
  "id": "q32",
  "tema": "115",
  "e": "¿Cómo pueden iniciarse los procedimientos de responsabilidad patrimonial si no ha prescrito el derecho a reclamar?",
  "o": [
   "Solo por acuerdo del Consejo de Ministros.",
   "Solo tras interposición de demanda judicial.",
   "Únicamente mediante denuncia de un tercero.",
   "De oficio o a solicitud del interesado."
  ],
  "c": "D",
  "j": "Puede empezarlos la propia Administración o pedirlo el interesado, siempre que el derecho no haya prescrito.\n\nNo los inicia solo el Consejo de Ministros, que resuelve algunos casos. La denuncia de un tercero no es el único medio. Y no hace falta demandar antes ante un juez.",
  "f": "Arts. 65.1 y 67.1, Ley 39/2015"
 },
 {
  "id": "q33",
  "tema": "115",
  "e": "La anulación de un acto administrativo en vía administrativa o judicial:",
  "o": [
   "Presupone automáticamente el derecho a ser indemnizado.",
   "No presupone por sí misma derecho a indemnización.",
   "Obliga a la Administración a reparar el daño sin solicitud previa.",
   "Genera responsabilidad objetiva del Estado."
  ],
  "c": "B",
  "j": "Que se anule un acto no significa, por sí solo, que haya que indemnizar. Hay que probar un daño efectivo, evaluable e individualizado.\n\nPor eso no hay un derecho automático ni una obligación de pagar sin más. La anulación puede ser el origen de la reclamación, pero no basta.",
  "f": "Art. 32.1, Ley 40/2015"
 },
 {
  "id": "q34",
  "tema": "116",
  "e": "¿Qué comunidades autónomas se rigen por sistemas de financiación de carácter foral?",
  "o": [
   "Navarra y País Vasco.",
   "Navarra solamente.",
   "Navarra, País Vasco y Canarias.",
   "Canarias y País Vasco."
  ],
  "c": "A",
  "j": "Navarra y el País Vasco tienen régimen foral: recaudan sus impuestos y pagan al Estado una aportación.\n\nCitar solo Navarra es incompleto. Canarias tiene un régimen económico y fiscal especial, pero no foral: es la confusión más frecuente.",
  "f": "Disposición adicional primera, Constitución"
 },
 {
  "id": "q35",
  "tema": "116",
  "e": "¿Antes de qué fecha debe remitirse a las Cortes el proyecto de Ley de PGE según la Ley 47/2003, de 26 de noviembre, General Presupuestaria?",
  "o": [
   "1 de septiembre del año anterior.",
   "1 de noviembre del año anterior.",
   "1 de octubre del año anterior.",
   "1 de diciembre del año anterior."
  ],
  "c": "C",
  "j": "El proyecto se envía a las Cortes antes del 1 de octubre del año anterior. Así se cumple el plazo de tres meses de la Constitución.\n\nEl 1 de septiembre adelanta la fecha. El 1 de noviembre y el 1 de diciembre no dejarían esos tres meses.",
  "f": "Art. 37.1, Ley 47/2003, y art. 134.3, Constitución"
 },
 {
  "id": "q36",
  "tema": "117",
  "e": "¿Qué tipo de auditoría tiene por objeto verificar que los procedimientos económicos se han desarrollado conforme a las normas aplicables?",
  "o": [
   "Auditoría operativa",
   "Auditoría interna",
   "Auditoría de cumplimiento",
   "Auditoría de regularidad contable"
  ],
  "c": "C",
  "j": "La auditoría de cumplimiento verifica que los actos, operaciones y procedimientos de gestión económico-financiera se han desarrollado de conformidad con las normas aplicables.\n\nLa auditoría operativa examina las operaciones y procedimientos desde la racionalidad económico-financiera y la buena gestión. La de regularidad contable revisa la información contable y su adecuación a las normas contables. «Auditoría interna» no es una de las modalidades que distingue el precepto.",
  "f": "Art. 164.1, Ley 47/2003 (LGP)"
 },
 {
  "id": "q37",
  "tema": "117",
  "e": "¿Qué recoge la cuarta parte del Plan General de Contabilidad Pública de 2010?",
  "o": [
   "Las reglas para fiscalizar las operaciones del inmovilizado",
   "El cuadro de cuentas, con los grupos, subgrupos y cuentas",
   "Los modelos de presupuestos y cuentas bancarias",
   "Las definiciones y relaciones contables de todas las operaciones"
  ],
  "c": "B",
  "j": "La cuarta parte del Plan es el cuadro de cuentas, que contiene los grupos, subgrupos y cuentas con clasificación decimal.\n\nLas definiciones y relaciones contables están en la quinta parte. El Plan no regula la fiscalización del inmovilizado, que es materia de control interno, ni contiene modelos de presupuestos y cuentas bancarias.",
  "f": "Plan General de Contabilidad Pública (Orden EHA/1037/2010), cuarta parte"
 },
 {
  "id": "q38",
  "tema": "118",
  "e": "¿Cuál de los siguientes empleados públicos puede ser cesado de forma discrecional?",
  "o": [
   "Funcionarios de carrera",
   "Funcionarios interinos",
   "Personal laboral fijo",
   "Personal eventual"
  ],
  "c": "D",
  "j": "El nombramiento y el cese del personal eventual son libres. Cesa, además, cuando lo hace la autoridad a la que presta la función de confianza o asesoramiento.\n\nEl funcionario de carrera goza de inamovilidad en su condición. El interino cesa por las causas que fija la ley, no por libre decisión. La extinción del contrato del personal laboral fijo requiere una causa legal.",
  "f": "Art. 12.3, TREBEP (RDLeg 5/2015)"
 },
 {
  "id": "q39",
  "tema": "118",
  "e": "¿Qué tipo de actividad privada puede realizar un funcionario sin necesidad de solicitar compatibilidad?",
  "o": [
   "La administración del patrimonio personal o familiar",
   "La gestión de una empresa privada",
   "La dirección de una consultoría externa en su sector",
   "La prestación de servicios en una ONG con financiación pública"
  ],
  "c": "A",
  "j": "La administración del patrimonio personal o familiar está exceptuada del régimen de incompatibilidades, por lo que no necesita reconocimiento de compatibilidad.\n\nGestionar una empresa privada, dirigir una consultora o prestar servicios en una entidad son actividades profesionales, laborales o mercantiles que exigen ese reconocimiento previo, y pueden estar incluso prohibidas si se relacionan con el puesto público.",
  "f": "Arts. 14 y 19.a), Ley 53/1984"
 },
 {
  "id": "q40",
  "tema": "119",
  "e": "Según la Ley 40/2015, de 1 de octubre, de Régimen Jurídico del Sector Público, ¿de quién dependen orgánicamente los Delegados del Gobierno en las comunidades autónomas?",
  "o": [
   "Del Ministro competente por razón de la materia.",
   "Del Ministro de Política Territorial.",
   "Del Presidente del Gobierno.",
   "Del Presidente de la comunidad autónoma."
  ],
  "c": "C",
  "j": "Los Delegados del Gobierno son órganos directivos con rango de Subsecretario que dependen orgánicamente del Presidente del Gobierno.\n\nLa dependencia del Ministerio competente por razón de la materia es funcional, no orgánica: ahí está la clave de la pregunta. El Ministro de Política Territorial no es quien señala la ley, y el presidente autonómico pertenece a otra Administración.",
  "f": "Art. 72.3, Ley 40/2015 (LRJSP)"
 },
 {
  "id": "q41",
  "tema": "119",
  "e": "Son órganos colegiados aquellos que se creen formalmente y estén integrados por",
  "o": [
   "dos o más personas",
   "tres o más personas",
   "cinco o más personas",
   "diez o más personas"
  ],
  "c": "B",
  "j": "La ley define los órganos colegiados como aquellos que se crean formalmente y están integrados por tres o más personas, con funciones administrativas de decisión, propuesta, asesoramiento, seguimiento o control.\n\nDos personas no alcanzan el mínimo. Cinco o diez superan lo exigido: un órgano de esos tamaños sería colegiado, pero no es el umbral legal.",
  "f": "Art. 20.1, Ley 40/2015 (LRJSP)"
 },
 {
  "id": "q42",
  "tema": "120",
  "e": "La situación en que una disposición, criterio o práctica aparentemente neutros pone a personas de un sexo en desventaja particular con respecto a personas del otro, se denomina:",
  "o": [
   "Discriminación abusiva.",
   "Discriminación indirecta.",
   "Discriminación por razón de sexo.",
   "Discriminación directa."
  ],
  "c": "B",
  "j": "Una disposición, criterio o práctica aparentemente neutros que coloca a personas de un sexo en desventaja particular es discriminación indirecta, salvo que se justifique por una finalidad legítima con medios necesarios y adecuados.\n\nEn la directa el trato es menos favorable en atención al sexo. «Discriminación por razón de sexo» es el género que abarca ambas. «Discriminación abusiva» no es una categoría legal.",
  "f": "Art. 6.2, LO 3/2007"
 },
 {
  "id": "q43",
  "tema": "120",
  "e": "¿Cuál de los siguientes grados de dependencia requiere apoyo intermitente o limitado para la autonomía personal?",
  "o": [
   "Grado I: Dependencia moderada.",
   "Grado II: Dependencia severa.",
   "Grado III: Gran dependencia.",
   "No existe tal categoría en la legislación española."
  ],
  "c": "A",
  "j": "El grado I, dependencia moderada, comprende a quien necesita ayuda para varias actividades al menos una vez al día o tiene necesidades de apoyo intermitente o limitado.\n\nEn el grado II el apoyo es extenso. En el grado III es indispensable y continuo, o generalizado. La categoría existe expresamente en la ley, por lo que la última opción es falsa.",
  "f": "Art. 26.1.a), Ley 39/2006"
 },
 {
  "id": "q44",
  "tema": "121",
  "e": "¿Qué tipo de competencias quedan excluidas del uso del mecanismo de cooperaciones reforzadas?",
  "o": [
   "Ámbitos en los que la Unión tiene competencia exclusiva",
   "Materias reguladas por el procedimiento legislativo especial",
   "Políticas sociales con dimensión transnacional",
   "Sectores de acción exterior coordinada"
  ],
  "c": "A",
  "j": "Las cooperaciones reforzadas solo caben en el marco de las competencias no exclusivas de la Unión.\n\nLas políticas sociales y la acción exterior no están excluidas por sí mismas: incluso hay reglas propias para la política exterior y de seguridad común. Tampoco lo están las materias de procedimiento legislativo especial; de hecho, se ha utilizado en algunas que exigen unanimidad.",
  "f": "Art. 20.1, Tratado de la Unión Europea"
 },
 {
  "id": "q45",
  "tema": "121",
  "e": "¿Qué acto formal convierte definitivamente a un Estado candidato en Estado miembro de pleno derecho de la Unión Europea?",
  "o": [
   "Firma de la declaración conjunta con la Comisión",
   "Emisión del dictamen conforme del Tribunal de Justicia",
   "Ratificación del tratado de adhesión por todas las partes",
   "Notificación del Consejo al Alto Representante de la Unión"
  ],
  "c": "C",
  "j": "El acuerdo de adhesión se somete a la ratificación de todos los Estados contratantes, de conformidad con sus respectivas normas constitucionales. Solo así puede entrar en vigor.\n\nUna declaración con la Comisión no tiene ese efecto. El Tribunal de Justicia no emite un dictamen conforme en este procedimiento; quien da su aprobación es el Parlamento Europeo. Notificar al Alto Representante no es un trámite previsto.",
  "f": "Art. 49, Tratado de la Unión Europea"
 },
 {
  "id": "q46",
  "tema": "122",
  "e": "¿Qué formación del Consejo de la UE queda exceptuada de la presidencia rotatoria de los representantes de los Estados miembros en el Tratado de la Unión Europea?",
  "o": [
   "Asuntos Exteriores.",
   "Asuntos Económicos y Financieros.",
   "Asuntos Generales.",
   "Justicia y Asuntos de Interior."
  ],
  "c": "A",
  "j": "La presidencia de las formaciones del Consejo rota entre los Estados miembros, con la excepción de Asuntos Exteriores, que preside el Alto Representante.\n\nAsuntos Generales, Asuntos Económicos y Financieros y Justicia y Asuntos de Interior sí siguen la rotación.",
  "f": "Art. 16.9, Tratado de la Unión Europea"
 },
 {
  "id": "q47",
  "tema": "122",
  "e": "¿Cuál es la duración máxima total del mandato del presidente del Consejo Europeo si se renueva una vez?",
  "o": [
   "Dos años",
   "Tres años",
   "Cuatro años",
   "Cinco años"
  ],
  "c": "D",
  "j": "El mandato es de dos años y medio y puede renovarse una sola vez. Dos mandatos suman cinco años.\n\nDos años no alcanzan ni un mandato completo. Tres y cuatro años no corresponden a la suma de los dos mandatos posibles.",
  "f": "Art. 15.5, Tratado de la Unión Europea"
 },
 {
  "id": "q48",
  "tema": "123",
  "e": "¿Qué plazo ordinario máximo fija el Tratado de la Unión Europea para convocar una reunión extraordinaria del Consejo por el Alto Representante cuando se requiera una decisión rápida en PESC?",
  "o": [
   "48 horas.",
   "72 horas.",
   "Una semana.",
   "Quince días."
  ],
  "c": "A",
  "j": "Si se necesita una decisión rápida, el Alto Representante convoca una reunión extraordinaria del Consejo en cuarenta y ocho horas, o en menos tiempo en caso de necesidad absoluta.\n\nSetenta y dos horas, una semana y quince días superan ese plazo.",
  "f": "Art. 30.2, Tratado de la Unión Europea"
 },
 {
  "id": "q49",
  "tema": "123",
  "e": "¿Cuál es la principal característica jurídica de la ciudadanía europea respecto a la nacionalidad estatal?",
  "o": [
   "La sustituye automáticamente en caso de residencia prolongada en otro Estado miembro.",
   "Se concede por decisión del Parlamento Europeo.",
   "Se ejerce con independencia de la nacionalidad.",
   "Se añade a la nacionalidad sin sustituirla."
  ],
  "c": "D",
  "j": "Es ciudadano de la Unión quien tiene la nacionalidad de un Estado miembro. La ciudadanía de la Unión se añade a la nacional sin sustituirla.\n\nLa residencia prolongada en otro Estado no cambia la nacionalidad. No la concede el Parlamento Europeo. Y no es independiente de la nacionalidad, sino que se deriva de ella.",
  "f": "Art. 20.1, Tratado de Funcionamiento de la UE"
 },
 {
  "id": "q50",
  "tema": "124",
  "e": "El caso Von Colson y Kamann (1984) introdujo el principio de:",
  "o": [
   "Interpretación conforme",
   "Aplicabilidad directa",
   "Eficacia directa",
   "Exclusividad competencial"
  ],
  "c": "A",
  "j": "En Von Colson y Kamann, el Tribunal estableció que los jueces nacionales deben interpretar su Derecho a la luz del texto y la finalidad de la directiva. Es la interpretación conforme.\n\nEl efecto directo procede de Van Gend en Loos. La aplicabilidad directa es un rasgo de los reglamentos según el Tratado. La exclusividad competencial no era objeto del asunto.",
  "f": null
 },
 {
  "id": "q51",
  "tema": "124",
  "e": "Conforme al Tratado de Funcionamiento de la Unión Europea, ¿cuál de estos motivos puede fundamentar un recurso de anulación de un acto de una institución de la Unión?",
  "o": [
   "La desviación de poder.",
   "La falta de oportunidad política.",
   "El coste excesivo de la medida.",
   "La oposición de un Estado miembro."
  ],
  "c": "A",
  "j": "La desviación de poder es uno de los motivos de anulación, junto con la incompetencia, los vicios sustanciales de forma y la violación de los Tratados o de sus normas de ejecución.\n\nLa oportunidad política, el coste o la oposición de un Estado no son motivos de ilegalidad.",
  "f": "Art. 263, párrafo segundo, Tratado de Funcionamiento de la UE"
 },
 {
  "id": "q52",
  "tema": "125",
  "e": "¿A qué institución de las Cortes corresponde con carácter general aprobar en su nombre un dictamen motivado sobre subsidiariedad de proyectos de actos legislativos de la UE?",
  "o": [
   "Comisión Mixta para la Unión Europea.",
   "Comisión de Asuntos Exteriores del Senado.",
   "Comisión Constitucional del Congreso.",
   "Mesa Conjunta de Congresos autonómicos."
  ],
  "c": "A",
  "j": "La Comisión Mixta para la Unión Europea aprueba con carácter general el dictamen motivado, aunque los Plenos del Congreso o del Senado pueden avocar el debate y la votación.\n\nLa Comisión Constitucional y la de Asuntos Exteriores no tienen esta función. La «Mesa Conjunta de Congresos autonómicos» no existe.",
  "f": "Art. 5.1, Ley 8/1994"
 },
 {
  "id": "q53",
  "tema": "125",
  "e": "¿Qué norma regula la conferencia de cooperación entre el Estado y las comunidades autónomas para abordar su participación en los asuntos comunitarios europeos?",
  "o": [
   "Ley 50/1997, del Gobierno.",
   "Ley 2/1997, de 13 de marzo.",
   "Ley 19/2013, de transparencia.",
   "Ley 39/2015, de procedimiento administrativo."
  ],
  "c": "B",
  "j": "La Ley 2/1997 regula la Conferencia para Asuntos Relacionados con las Comunidades Europeas, órgano de cooperación entre el Estado y las comunidades autónomas.\n\nLa Ley 50/1997 regula el Gobierno. La Ley 19/2013, la transparencia y el buen gobierno. La Ley 39/2015, el procedimiento administrativo común.",
  "f": "Art. 1, Ley 2/1997"
 },
 {
  "id": "q54",
  "tema": "126",
  "e": "¿Con qué frecuencia decide la Comisión si prorroga la supervisión reforzada de un Estado miembro de la zona euro conforme al Reglamento (UE) 472/2013?",
  "o": [
   "Cada tres meses",
   "Cada cuatro meses",
   "Cada seis meses",
   "Cada doce meses"
  ],
  "c": "C",
  "j": "La Comisión decide cada seis meses si prorroga la supervisión reforzada, que se aplica a Estados con graves dificultades financieras o que reciben ciertas ayudas.\n\nTres, cuatro y doce meses no son la periodicidad que fija el Reglamento.",
  "f": "Art. 2, Reglamento (UE) 472/2013"
 },
 {
  "id": "q55",
  "tema": "126",
  "e": "¿Cuál de estos ODS tiene relación directa con el trabajo decente y el crecimiento económico?",
  "o": [
   "ODS 3",
   "ODS 8",
   "ODS 10",
   "ODS 16"
  ],
  "c": "B",
  "j": "El ODS 8 promueve el crecimiento económico sostenido, inclusivo y sostenible, el empleo pleno y productivo y el trabajo decente.\n\nEl ODS 3 trata de la salud. El ODS 10, de la reducción de las desigualdades. El ODS 16, de la paz, la justicia y las instituciones.",
  "f": null
 },
 {
  "id": "q56",
  "tema": "127",
  "e": "¿Qué término define el Reglamento (UE) 2019/1020 del Parlamento Europeo y del Consejo, de 20 de junio de 2019, relativo a la vigilancia del mercado y la conformidad de los productos, como la primera comercialización de un producto en el mercado de la Unión?",
  "o": [
   "La retirada del mercado.",
   "La evaluación de conformidad.",
   "La introducción en el mercado.",
   "La acreditación de conformidad."
  ],
  "c": "C",
  "j": "La introducción en el mercado es la primera comercialización de un producto en el mercado de la Unión; las entregas posteriores son simple comercialización.\n\nLa retirada del mercado busca impedir que se comercialice un producto que está en la cadena de suministro; la evaluación de la conformidad comprueba si cumple los requisitos, y la acreditación reconoce la competencia técnica de quien evalúa.",
  "f": "Art. 3.2, Reglamento (UE) 2019/1020"
 },
 {
  "id": "q57",
  "tema": "127",
  "e": "¿Qué tipos de órbita combina la constelación de comunicaciones seguras IRIS² prevista en el contrato de concesión firmado en diciembre de 2024?",
  "o": [
   "Órbita terrestre media y órbita geoestacionaria.",
   "Órbita terrestre baja y órbita terrestre media.",
   "Órbita terrestre baja y órbita geoestacionaria.",
   "Órbita geoestacionaria y órbita muy elíptica."
  ],
  "c": "B",
  "j": "IRIS² es una constelación multiorbital que combina satélites en órbita terrestre baja (LEO) y en órbita terrestre media (MEO), según el contrato de concesión firmado en diciembre de 2024.\n\nLas combinaciones que incluyen la órbita geoestacionaria o la muy elíptica no describen la constelación contratada, aunque el sistema pueda apoyarse en capacidades geoestacionarias ya existentes.",
  "f": null
 },
 {
  "id": "q58",
  "tema": "128",
  "e": "En el proyecto H2Med, ¿qué dos localidades enlaza la infraestructura prevista CelZa?",
  "o": [
   "Celanova y Zaragoza",
   "Celorico da Beira y Zamora",
   "Celorico da Beira y Barcelona",
   "Celorico da Beira y Marsella"
  ],
  "c": "B",
  "j": "CelZa toma su nombre de Celorico da Beira, en Portugal, y Zamora, en España, los dos extremos de la conexión.\n\nCelanova y Zaragoza coinciden con las sílabas, pero no son sus localidades. Barcelona y Marsella son los extremos del otro tramo de H2Med, BarMar, que es submarino.",
  "f": null
 },
 {
  "id": "q59",
  "tema": "128",
  "e": "¿Qué instrumento legislativo obliga a los Estados miembros a presentar planes nacionales integrados de energía y clima?",
  "o": [
   "Directiva (UE) 2018/2001 sobre energías renovables.",
   "Reglamento de Gobernanza (UE) 2018/1999.",
   "Directiva (UE) 2019/944 sobre normas comunes.",
   "Reglamento (UE) 2019/943 sobre el mercado interior de la electricidad."
  ],
  "c": "B",
  "j": "El Reglamento de Gobernanza obliga a cada Estado a presentar un plan nacional integrado de energía y clima, conocido en España como PNIEC.\n\nLa Directiva 2018/2001 fija objetivos de renovables. El Reglamento 2019/943 ordena el mercado interior de la electricidad. Y la Directiva 2019/944 establece normas comunes para ese mercado y derechos del consumidor.",
  "f": "Art. 3, Reglamento (UE) 2018/1999"
 },
 {
  "id": "q60",
  "tema": "129",
  "e": "Según el Reglamento de IA, ¿qué información debe recibir en general la persona que interactúa directamente con un sistema de IA cuando dicha circunstancia no resulte evidente?",
  "o": [
   "El código fuente completo del sistema",
   "Que está interactuando con una IA",
   "La relación de todos los datos de entrenamiento",
   "Las claves de acceso del proveedor"
  ],
  "c": "B",
  "j": "La persona debe saber que está interactuando con un sistema de inteligencia artificial, salvo que resulte evidente por el contexto.\n\nLa norma no exige entregar el código fuente. Tampoco una relación completa de los datos de entrenamiento a cada usuario. Y las claves de acceso del proveedor son información de seguridad que no debe revelarse.",
  "f": "Art. 50.1, Reglamento (UE) 2024/1689"
 },
 {
  "id": "q61",
  "tema": "129",
  "e": "¿Qué iniciativa establece metas concretas para la transformación digital de Europa en 2030?",
  "o": [
   "El Mercado Único Digital",
   "El Plan de Recuperación y Resiliencia",
   "El Libro Blanco sobre la Inteligencia Artificial",
   "La Brújula Digital 2030"
  ],
  "c": "D",
  "j": "La Brújula Digital 2030 concreta la transformación digital en metas sobre capacidades, infraestructuras, empresas y servicios públicos.\n\nLa estrategia del Mercado Único Digital es anterior, de 2015. El Plan de Recuperación moviliza fondos, pero no define esas metas. Y el Libro Blanco se refiere únicamente a la inteligencia artificial.",
  "f": null
 },
 {
  "id": "q62",
  "tema": "130",
  "e": "¿Cuál de los siguientes países forma parte de la Unión Aduanera con la UE?",
  "o": [
   "Suiza",
   "Turquía",
   "Noruega",
   "Islandia"
  ],
  "c": "B",
  "j": "Turquía mantiene con la Unión una unión aduanera, principalmente para productos industriales, en vigor desde finales de 1995.\n\nSuiza se relaciona mediante acuerdos bilaterales y de libre comercio. Islandia y Noruega participan en el Espacio Económico Europeo, que no es una unión aduanera: cada uno conserva su propio arancel frente a terceros.",
  "f": null
 },
 {
  "id": "q63",
  "tema": "130",
  "e": "¿Qué política de la Unión Europea queda fuera del ámbito del Acuerdo del Espacio Económico Europeo, pese a las disposiciones comerciales específicas sobre productos de ese sector?",
  "o": [
   "La política de competencia.",
   "La libre prestación de servicios.",
   "La política agrícola común.",
   "La protección de los consumidores."
  ],
  "c": "C",
  "j": "El Espacio Económico Europeo no abarca la política agrícola común ni la política pesquera común, aunque contiene normas sobre el comercio de algunos de esos productos.\n\nLa competencia, la protección de los consumidores y la libre prestación de servicios sí están incluidas, porque forman parte del mercado interior o de las políticas que lo acompañan.",
  "f": "Acuerdo sobre el Espacio Económico Europeo"
 },
 {
  "id": "q64",
  "tema": "201",
  "e": "La consideración de la empresa como un nexo de contratos implica aceptar que muchos de ellos son incompletos, lo que tiene como consecuencia económica principal que:",
  "o": [
   "Sea necesario atribuir derechos residuales de control y decisión para resolver contingencias no contractualmente especificadas.",
   "La duración contractual deba limitarse temporalmente para permitir ajustes periódicos ante cambios del entorno.",
   "La coordinación mediante el mercado resulte, en promedio, más eficiente que la organización jerárquica que tiene lugar dentro de una empresa.",
   "Los mecanismos de supervisión pierdan relevancia frente a los incentivos monetarios explícitos, que se presentan como el mecanismo de corrección más eficiente."
  ],
  "c": "A",
  "j": "Como los contratos no pueden prever todas las situaciones, alguien debe tener la última palabra en lo no pactado. Son los derechos residuales de control.\n\nLimitar la duración puede ayudar, pero no es la consecuencia principal. Que los contratos sean incompletos no hace más eficiente al mercado, sino que explica en parte la empresa. Y la supervisión sigue siendo necesaria junto a los incentivos.",
  "f": null
 },
 {
  "id": "q65",
  "tema": "201",
  "e": "¿Qué estilo de liderazgo se basa en la capacidad de adaptación al contexto?",
  "o": [
   "Autocrático",
   "Transformacional",
   "Democrático",
   "Situacional"
  ],
  "c": "D",
  "j": "El liderazgo situacional adapta el estilo a las circunstancias y a la madurez del equipo.\n\nEl autocrático concentra siempre las decisiones. El transformacional motiva mediante una visión de cambio. Y el democrático da participación al grupo. Todos ellos describen un modo de dirigir, no la capacidad de variarlo según el contexto.",
  "f": null
 },
 {
  "id": "q66",
  "tema": "202",
  "e": "En una comunidad de bienes no hay prueba del porcentaje que corresponde a cada partícipe. ¿Qué presunción establece el Código Civil?",
  "o": [
   "Las cuotas se presumen iguales.",
   "Las cuotas se presumen proporcionales a los ingresos.",
   "Las cuotas se presumen proporcionales al tiempo de uso.",
   "Las cuotas se presumen fijadas por el administrador."
  ],
  "c": "A",
  "j": "Si no se prueba otra cosa, se presume que las cuotas de los comuneros son iguales.\n\nLa ley no atiende a los ingresos de cada uno ni al tiempo que usan el bien. Y un administrador no puede decidir las cuotas. La presunción admite prueba en contrario, por ejemplo con el título de adquisición.",
  "f": "Art. 393, Código Civil"
 },
 {
  "id": "q67",
  "tema": "203",
  "e": "Según los estudios de Kaplan y Norton sobre estrategia competitiva, ¿cuál es la principal causa del fracaso estratégico de las empresas?",
  "o": [
   "Una deficiente identificación de los factores PESTEL del entorno general.",
   "La imposibilidad de alcanzar el umbral de rentabilidad en mercados globales.",
   "La elección de una misión y visión demasiado ambiciosas y desalineadas con los objetivos e intereses del capital humano disponible.",
   "Las barreras en la ejecución, como la falta de alineación entre el presupuesto y los objetivos estratégicos."
  ],
  "c": "D",
  "j": "Kaplan y Norton sostienen que las estrategias suelen fracasar al ejecutarse, por ejemplo cuando el presupuesto, los incentivos o los objetivos de las personas no están alineados con ellas. De ahí nació el cuadro de mando integral.\n\nNo sitúan la causa principal en un mal análisis del entorno, en no alcanzar el umbral de rentabilidad ni en el exceso de ambición de la misión.",
  "f": null
 },
 {
  "id": "q68",
  "tema": "203",
  "e": "¿Qué amenaza afecta particularmente a la sostenibilidad de la diferenciación?",
  "o": [
   "El aumento de la demanda internacional",
   "El incremento de la productividad laboral",
   "La concentración del sector bancario",
   "La imitación por parte de competidores"
  ],
  "c": "D",
  "j": "Si los competidores imitan lo que hacía único al producto, la diferenciación pierde valor.\n\nUn aumento de la demanda internacional es una oportunidad. Una mayor productividad mejora los costes. Y la concentración bancaria puede influir en la financiación, pero no hace desaparecer los rasgos distintivos.",
  "f": null
 },
 {
  "id": "q69",
  "tema": "204",
  "e": "¿Qué pregunta responde directamente la estrategia corporativa, pero no la estrategia competitiva?",
  "o": [
   "¿Cómo ofrecer un mejor producto que los competidores?",
   "¿Qué grado de integración vertical conviene adoptar?",
   "¿Cuál es la mejor forma de posicionar un producto?",
   "¿Cómo reducir los costes operativos?"
  ],
  "c": "B",
  "j": "El grado de integración vertical determina qué actividades abarca la empresa, una decisión de estrategia corporativa.\n\nOfrecer un producto mejor, posicionarlo bien o reducir costes son maneras de competir dentro de un mercado, es decir, cuestiones de estrategia competitiva o de las áreas funcionales.",
  "f": null
 },
 {
  "id": "q70",
  "tema": "205",
  "e": "¿Qué principio rige la información que se ofrece al consumidor y usuario sobre bienes o servicios?",
  "o": [
   "Debe ser concisa, correcta y técnica.",
   "Debe ser veraz, eficaz y suficiente.",
   "Puede ser interpretativa y sugerente.",
   "No siempre será obligatoria en todas las transacciones."
  ],
  "c": "B",
  "j": "La información al consumidor debe ser veraz, eficaz y suficiente sobre las características esenciales del bien o servicio.\n\nQue sea técnica puede dificultar su comprensión. No puede ser interpretativa o sugerente, porque induciría a error. Y es obligatoria, sin que el vendedor pueda decidir cuándo la da.",
  "f": null
 },
 {
  "id": "q71",
  "tema": "205",
  "e": "¿Qué organismo tiene competencias para la resolución extrajudicial de conflictos en materia de consumo mediante el sistema arbitral?",
  "o": [
   "Los Tribunales de Justicia exclusivamente",
   "La Fiscalía General del Estado",
   "Las Juntas Arbitrales de Consumo",
   "El Ministerio de Economía"
  ],
  "c": "C",
  "j": "Las Juntas Arbitrales de Consumo administran el arbitraje que resuelve los conflictos entre consumidores y empresas sin acudir a los tribunales.\n\nLos tribunales ofrecen la vía judicial, no la extrajudicial. La Fiscalía defiende la legalidad y el interés público. Y el Ministerio de Economía no resuelve estas reclamaciones.",
  "f": "Arts. 57 y 58, Real Decreto Legislativo 1/2007"
 },
 {
  "id": "q72",
  "tema": "206",
  "e": "¿Qué estructura debería usar un hospital agrupado por especialidades médicas?",
  "o": [
   "Funcional",
   "Divisional",
   "Matricial",
   "En red"
  ],
  "c": "A",
  "j": "Agrupar a los profesionales por especialidades médicas es organizar por funciones: cardiología, pediatría o cirugía.\n\nLa divisional agruparía por productos, mercados o zonas. La matricial añadiría una segunda línea de mando por proyectos. Y la estructura en red conectaría a varios centros independientes.",
  "f": null
 },
 {
  "id": "q73",
  "tema": "206",
  "e": "En diseño organizativo, ¿qué propiedad permite modificar la distribución de recursos y tareas ante cambios de demanda sin alterar necesariamente el objetivo empresarial?",
  "o": [
   "Rigidez jerárquica",
   "Especialización invariable",
   "Flexibilidad organizativa",
   "Centralización absoluta"
  ],
  "c": "C",
  "j": "La flexibilidad organizativa permite mover recursos y tareas cuando cambia la demanda, manteniendo el objetivo.\n\nLa rigidez jerárquica y la especialización invariable dificultan esos cambios. Y la centralización absoluta retrasa las decisiones, porque todo depende de un único nivel.",
  "f": null
 },
 {
  "id": "q74",
  "tema": "207",
  "e": "¿Qué afirmación describe mejor el impacto de un cuello de botella en un proceso productivo compuesto por actividades en serie?",
  "o": [
   "Determina la capacidad máxima efectiva del proceso completo.",
   "Incrementa la eficiencia global al obligar a ralentizar las operaciones más veloces.",
   "Solo afecta al nivel de inventario intermedio, sin modificar la capacidad proyectada.",
   "Aumenta el rendimiento medio por unidad de tiempo al redistribuir la carga de trabajo."
  ],
  "c": "A",
  "j": "En una serie de actividades, la más lenta limita a todas: el proceso no puede producir más que su cuello de botella.\n\nFrenar a las demás no mejora la eficiencia. No afecta solo al inventario intermedio, sino a la producción total. Y no aumenta el rendimiento, sino que lo reduce.",
  "f": null
 },
 {
  "id": "q75",
  "tema": "207",
  "e": "¿Qué diferencia fundamental presenta la elección de localización en una empresa manufacturera respecto a una empresa de servicios?",
  "o": [
   "En la empresa de servicios, la localización responde principalmente a criterios fiscales.",
   "En la manufacturera, la decisión está orientada a la maximización de ingresos.",
   "En la manufacturera, la localización busca minimizar costes operativos.",
   "En la empresa de servicios, la localización se basa en el acceso a materias primas."
  ],
  "c": "C",
  "j": "La fábrica busca un lugar que reduzca costes, como transporte, energía o mano de obra. El servicio busca, sobre todo, ingresos.\n\nLa fiscalidad no es el criterio principal de los servicios. Maximizar ingresos describe a estos, no a la industria. Y el acceso a materias primas interesa a la fábrica.",
  "f": null
 },
 {
  "id": "q76",
  "tema": "208",
  "e": "¿Qué objetivo operativo caracteriza al sistema Just in Time?",
  "o": [
   "Suministrar cantidades necesarias cuando el proceso las requiere",
   "Aumentar los lotes sin considerar necesidades",
   "Acumular existencias intermedias siempre que haya espacio",
   "Programar la producción sin atender consumo del proceso siguiente"
  ],
  "c": "A",
  "j": "Just in Time suministra la cantidad necesaria en el momento en que el proceso la pide.\n\nAumentar los lotes sin necesidad y acumular existencias intermedias son desperdicios. Y programar sin mirar lo que consume la fase siguiente rompe la idea de producir solo lo requerido.",
  "f": null
 },
 {
  "id": "q77",
  "tema": "208",
  "e": "Conforme a la Ley 15/2009, de 11 de noviembre, del contrato de transporte terrestre de mercancías, ¿qué documento tiene valor probatorio del contrato de transporte y de sus condiciones?",
  "o": [
   "La carta de porte",
   "La factura emitida por el cargador",
   "El conocimiento de embarque",
   "El justificante de entrega digital"
  ],
  "c": "A",
  "j": "La carta de porte firmada por ambas partes prueba el contrato, su contenido y la recepción de la mercancía, salvo prueba en contrario.\n\nLa factura solo acredita el cobro. El conocimiento de embarque se utiliza en el transporte marítimo. Y el justificante de entrega demuestra el final del transporte, no sus condiciones.",
  "f": "Art. 14.1, Ley 15/2009"
 },
 {
  "id": "q78",
  "tema": "209",
  "e": "¿Qué especialidad preventiva se dedica específicamente al reconocimiento, evaluación y control de agentes químicos, físicos y biológicos presentes en el ambiente de trabajo?",
  "o": [
   "Seguridad vial",
   "Higiene industrial",
   "Organización comercial",
   "Gestión financiera del riesgo"
  ],
  "c": "B",
  "j": "La higiene industrial reconoce, evalúa y controla los contaminantes químicos, físicos y biológicos para evitar enfermedades profesionales.\n\nLa seguridad vial trata de los accidentes de tráfico. La gestión financiera del riesgo, de pérdidas económicas. Y la organización comercial no es una especialidad preventiva.",
  "f": null
 },
 {
  "id": "q79",
  "tema": "209",
  "e": "Según el texto refundido de la Ley General de la Seguridad Social, aprobado por el Real Decreto Legislativo 8/2015, de 30 de octubre, ¿qué naturaleza tienen las mutuas colaboradoras con la Seguridad Social?",
  "o": [
   "Asociaciones privadas de empresarios sin ánimo de lucro",
   "Sociedades mercantiles constituidas con fin lucrativo",
   "Departamentos ministeriales de contratación laboral",
   "Organismos internacionales dedicados a normalización técnica"
  ],
  "c": "A",
  "j": "Son asociaciones privadas de empresarios que colaboran en la gestión de la Seguridad Social, sin ánimo de lucro, con autorización, dirección y tutela del Ministerio.\n\nNo son departamentos ministeriales. No son sociedades mercantiles, porque no buscan beneficios. Y tampoco organismos internacionales de normalización.",
  "f": "Art. 80.1, Real Decreto Legislativo 8/2015"
 },
 {
  "id": "q80",
  "tema": "210",
  "e": "En la caracterización tradicional del marketing de servicios, ¿a qué se refiere la inseparabilidad?",
  "o": [
   "A que el servicio se almacena antes de venderse",
   "A que se puede evaluar siempre el servicio antes de prestarlo",
   "A que los servicios son bienes físicamente tangibles",
   "A que producción y consumo pueden ser simultáneos"
  ],
  "c": "D",
  "j": "Muchos servicios se producen y se consumen a la vez, como un corte de pelo, y el cliente participa en ellos.\n\nNo pueden almacenarse, y eso es la caducidad. No son bienes tangibles. Y resulta difícil evaluarlos antes de recibirlos, precisamente porque son intangibles.",
  "f": null
 },
 {
  "id": "q81",
  "tema": "210",
  "e": "¿Cómo suele ser el mercado potencial en el marketing industrial en comparación con el marketing de consumo?",
  "o": [
   "Más amplio y diversificado",
   "Más dependiente del marketing masivo",
   "Más superficial y menos especializado",
   "Más reducido y concentrado"
  ],
  "c": "D",
  "j": "En el marketing industrial hay menos compradores, pero más grandes y concentrados.\n\nUn mercado amplio y diversificado es propio del consumo. No es menos especializado, sino más técnico. Y no depende de la publicidad masiva, sino del trato directo.",
  "f": null
 },
 {
  "id": "q82",
  "tema": "211",
  "e": "¿Qué mide el criterio del payback o plazo de recuperación?",
  "o": [
   "El número de años necesarios para duplicar la inversión inicial.",
   "El flujo de caja total generado en un periodo determinado.",
   "El tiempo que se tarda en recuperar el desembolso inicial.",
   "La cantidad de tiempo que transcurre hasta que la inversión recupera su valor, incluyendo ajustes por el coste de oportunidad."
  ],
  "c": "C",
  "j": "El payback mide cuánto tiempo se tarda en recuperar lo desembolsado.\n\nNo es el tiempo para duplicar la inversión. No es una cantidad de dinero, sino un plazo. Y si se ajusta por el coste de oportunidad se trata del payback descontado, una variante de este criterio.",
  "f": null
 },
 {
  "id": "q83",
  "tema": "211",
  "e": "Una empresa dispone de 100.000 euros para un período y tiene proyectos indivisibles que requieren 60.000 euros cada uno. Si no puede obtener financiación adicional, ¿qué restricción existe?",
  "o": [
   "Ausencia de limitación financiera",
   "Indeterminación de la tasa de descuento",
   "Riesgo de tipo de cambio obligatorio",
   "Racionamiento o restricción de capital"
  ],
  "c": "D",
  "j": "Con 100.000 € solo cabe un proyecto de 60.000 €: el capital es limitado y hay que elegir. Eso es racionamiento de capital.\n\nSí existe, por tanto, una limitación financiera. Nada indica operaciones en otra moneda. Y la tasa de descuento puede calcularse igualmente.",
  "f": null
 },
 {
  "id": "q84",
  "tema": "212",
  "e": "¿Qué es lo que más valoran los inversores según la teoría de \"pájaro en mano\"?",
  "o": [
   "Los dividendos futuros",
   "La rentabilidad de la empresa a largo plazo",
   "Los dividendos actuales",
   "La tasa de reinversión de la empresa"
  ],
  "c": "C",
  "j": "«Más vale pájaro en mano»: los inversores prefieren un dividendo seguro hoy a una ganancia incierta mañana.\n\nLos dividendos futuros, la rentabilidad a largo plazo y la reinversión son promesas con más riesgo, y por eso se valoran menos según esta teoría.",
  "f": null
 },
 {
  "id": "q85",
  "tema": "212",
  "e": "En el modelo clásico de John Lintner, ¿qué comportamiento describe el ajuste de dividendos de las empresas?",
  "o": [
   "Modificación aleatoria de la política de dividendos",
   "Ajuste gradual hacia un dividendo objetivo",
   "Reparto obligatorio de todos los beneficios del ejercicio",
   "Reparto idéntico de dividendos en todas las empresas"
  ],
  "c": "B",
  "j": "Lintner observó que las empresas tienen un dividendo objetivo y se acercan a él poco a poco, para no tener que reducirlo después.\n\nNo cambian de forma aleatoria. No están obligadas a repartir todo el beneficio. Y cada empresa tiene su propia política, no una idéntica.",
  "f": null
 },
 {
  "id": "q86",
  "tema": "213",
  "e": "Una entidad en criterio de caja realiza una operación en septiembre de 2025 y nunca llega a cobrarla. ¿Cuándo se devenga el IVA?",
  "o": [
   "El 30 de septiembre de 2025",
   "El 31 de diciembre de 2025",
   "El 30 de septiembre de 2026",
   "El 31 de diciembre de 2026"
  ],
  "c": "D",
  "j": "Si no se cobra, el IVA se devenga el 31 de diciembre del año siguiente al de la operación: el de 2026.\n\nEl 30 de septiembre de 2025 sería una fecha propia de la regla general, no de este régimen. El 31 de diciembre de 2025 es del mismo año, no del siguiente. Y no se cuenta un año exacto desde la operación.",
  "f": "Art. 163 terdecies.Uno, Ley 37/1992"
 },
 {
  "id": "q87",
  "tema": "213",
  "e": "De acuerdo con el texto refundido de la Ley Reguladora de las Haciendas Locales, aprobado por el Real Decreto Legislativo 2/2004, de 5 de marzo, ¿qué contribuyentes están exentos del Impuesto sobre Actividades Económicas con carácter general?",
  "o": [
   "Todas las sociedades anónimas",
   "Todas las personas físicas",
   "Todas las sociedades cotizadas",
   "Todas las sociedades cooperativas"
  ],
  "c": "B",
  "j": "Las personas físicas están exentas del IAE, residan o no en España.\n\nLas sociedades, anónimas, cotizadas o cooperativas, no lo están por su forma jurídica: solo quedan exentas si su cifra de negocios es inferior a un millón de euros o por otro motivo legal.",
  "f": "Art. 82.1.c), Real Decreto Legislativo 2/2004"
 },
 {
  "id": "q88",
  "tema": "214",
  "e": "Una entidad presenta activo total de 250 y patrimonio neto de 100. Si el ratio de autonomía financiera se define como patrimonio neto/activo total, ¿cuál será tras aportar los socios 50 en efectivo?",
  "o": [
   "33,3 %",
   "40 %",
   "50 %",
   "60 %"
  ],
  "c": "C",
  "j": "La aportación suma 50 al activo y al patrimonio neto: 150 / 300 = 50 %.\n\nEl 40 % es el valor antes de aportar. El 33,3 % sale de sumar 50 solo al activo. Y el 60 %, de sumarlos solo al patrimonio neto.",
  "f": null
 },
 {
  "id": "q89",
  "tema": "214",
  "e": "¿En qué consiste el análisis horizontal de estados financieros?",
  "o": [
   "Comparar el peso de cada partida sobre un total.",
   "Comparar una partida entre distintos ejercicios.",
   "Comparar el beneficio fiscal con la base imponible.",
   "Comparar partidas de varias empresas en una fecha."
  ],
  "c": "B",
  "j": "El análisis horizontal compara una partida a lo largo de varios ejercicios para ver su evolución.\n\nEl peso de cada partida sobre el total es el análisis vertical. Comparar varias empresas es el sectorial. Y relacionar beneficio y base imponible es un ajuste fiscal.",
  "f": null
 },
 {
  "id": "q90",
  "tema": "215",
  "e": "¿Cuál de los siguientes costes debería excluirse sistemáticamente en una decisión racional basada en costes?",
  "o": [
   "Costes directos",
   "Costes variables",
   "Costes de oportunidad",
   "Costes hundidos"
  ],
  "c": "D",
  "j": "Los costes hundidos ya se han pagado y no cambian con la decisión, por lo que hay que ignorarlos.\n\nLos costes directos y los variables suelen cambiar según la alternativa. Y el coste de oportunidad es esencial para comparar opciones.",
  "f": null
 },
 {
  "id": "q91",
  "tema": "216",
  "e": "Los costes indirectos variables se presupuestan a 3 €/hora. Para la actividad real se admiten 600 horas estándar, pero se emplean 650. ¿Cuál es la desviación de eficiencia en indirectos variables?",
  "o": [
   "150 € favorable.",
   "150 € desfavorable.",
   "1.800 € desfavorable.",
   "1.950 € favorable."
  ],
  "c": "B",
  "j": "(650 − 600) × 3 = 150 €. Se han usado más horas de las admitidas: es desfavorable.\n\nNo puede ser favorable, porque se ha consumido de más. 1.800 € es el coste de las 600 horas estándar, y 1.950 €, el de las 650 reales; no son la desviación.",
  "f": null
 },
 {
  "id": "q92",
  "tema": "216",
  "e": "En la construcción de indicadores para el CMI, ¿en cuál de los siguientes casos la clasificación de un indicador como “de eficiencia” podría considerarse conceptualmente más discutible?",
  "o": [
   "Un indicador que relaciona el coste total de un programa con el número de beneficiarios atendidos.",
   "Un indicador que mide el porcentaje de objetivos estratégicos alcanzados en un periodo determinado.",
   "Un indicador que relaciona el tiempo medio de resolución de incidencias con los recursos dedicados al servicio.",
   "Un indicador que vincula el consumo energético de la planta con el volumen producido en unidades físicas."
  ],
  "c": "B",
  "j": "El porcentaje de objetivos alcanzados mide eficacia: si se logra lo previsto, sin tener en cuenta los medios empleados.\n\nLa eficiencia relaciona resultados y recursos. Es lo que hacen el coste por beneficiario, el tiempo de resolución en relación con los recursos dedicados y el consumo de energía por unidad producida.",
  "f": null
 },
 {
  "id": "q93",
  "tema": "217",
  "e": "Si dos empresas cotizan al mismo precio por acción, pero la primera obtiene el doble de beneficio por acción que la segunda, ¿qué relación guardan sus PER?",
  "o": [
   "El primero es el doble del segundo.",
   "El primero es igual al segundo.",
   "El segundo es la cuarta parte del primero.",
   "El primero es la mitad del segundo."
  ],
  "c": "D",
  "j": "PER = precio / beneficio. A igual precio, el doble de beneficio da la mitad de PER.\n\nSería el doble si ganara la mitad, no el doble. Solo serían iguales con el mismo beneficio. Y no hay ninguna relación de cuatro a uno.",
  "f": null
 },
 {
  "id": "q94",
  "tema": "217",
  "e": "Un proyecto de empresa emergente permite aplazar una inversión de expansión hasta comprobar la demanda real. ¿Qué flexibilidad puede valorarse como opción real?",
  "o": [
   "Opción de aplazar la expansión.",
   "Opción de liquidar por obligación.",
   "Opción de amortizar intereses.",
   "Opción de repartir dividendos."
  ],
  "c": "A",
  "j": "Esperar a conocer la demanda antes de invertir tiene valor: es la opción de aplazar.\n\nLiquidar por obligación no es elegir. Y amortizar intereses o repartir dividendos son decisiones financieras, no flexibilidad del proyecto.",
  "f": null
 },
 {
  "id": "q95",
  "tema": "218",
  "e": "Una vez implantados los controles y respuestas a un riesgo empresarial, ¿cómo se llama el riesgo que todavía permanece?",
  "o": [
   "Riesgo inherente exclusivamente.",
   "Riesgo transferido íntegramente.",
   "Riesgo inexistente.",
   "Riesgo residual."
  ],
  "c": "D",
  "j": "El riesgo residual es el que queda después de aplicar los controles.\n\nEl inherente es el que existía antes de actuar. Un riesgo transferido lo asume otro, y casi nunca del todo. Y decir que no existe sería falso: siempre queda algo.",
  "f": null
 },
 {
  "id": "q96",
  "tema": "219",
  "e": "¿Qué cualidad debe tener la información para permitir su seguimiento a lo largo del tiempo?",
  "o": [
   "Consistencia lógica",
   "Precisión matemática",
   "Trazabilidad",
   "Integridad semántica"
  ],
  "c": "C",
  "j": "La trazabilidad permite reconstruir el recorrido de un dato: su origen, sus cambios y quién lo modificó a lo largo del tiempo.\n\nLa consistencia lógica evita contradicciones, la precisión mide la exactitud y la integridad semántica preserva el significado, pero ninguna permite por sí sola seguir su historia.",
  "f": null
 },
 {
  "id": "q97",
  "tema": "219",
  "e": "¿Qué riesgo específico puede surgir cuando múltiples equipos analizan datos sin una supervisión centralizada?",
  "o": [
   "Generación de conclusiones contradictorias",
   "Fallo en la recopilación de metadatos",
   "Saturación del canal de comunicación interna",
   "Exceso de almacenamiento redundante"
  ],
  "c": "A",
  "j": "Sin definiciones ni criterios comunes, cada equipo puede calcular de forma distinta el mismo indicador y llegar a conclusiones contradictorias. Por eso se necesita gobierno del dato.\n\nLos fallos en metadatos, la saturación de la comunicación y el almacenamiento redundante pueden darse, pero no son el riesgo específico de analizar sin supervisión central.",
  "f": null
 },
 {
  "id": "q98",
  "tema": "220",
  "e": "Una red IoT de gran densidad funciona con equipos sensores de distintos fabricantes que utilizan formatos de datos incompatibles. ¿Qué problema persiste aunque exista cobertura 5G suficiente?",
  "o": [
   "La falta de ancho de banda de toda red móvil.",
   "La inexistencia universal de direcciones IP.",
   "La falta de interoperabilidad entre los dispositivos.",
   "La obligación de utilizar exclusivamente cables físicos."
  ],
  "c": "C",
  "j": "Aunque la red funcione, los equipos no se entienden porque usan formatos distintos: es un problema de interoperabilidad, que se resuelve con estándares comunes.\n\nEl enunciado indica que la cobertura 5G es suficiente, las direcciones IP existen y no hay obligación de emplear cables.",
  "f": null
 },
 {
  "id": "q99",
  "tema": "220",
  "e": "¿Qué porcentaje del volumen de negocio anual mundial puede alcanzar una sanción por infracción grave según el Reglamento (UE) 2022/2065 del Parlamento Europeo y del Consejo, de 19 de octubre de 2022, de Servicios Digitales?",
  "o": [
   "3 %",
   "6 %",
   "8 %",
   "10 %"
  ],
  "c": "B",
  "j": "El importe máximo de las multas por incumplir una obligación del Reglamento de Servicios Digitales es el 6 % del volumen de negocio anual mundial del ejercicio anterior.\n\nEl 3 % y el 8 % no son el límite previsto, y el 10 % corresponde al Reglamento de Mercados Digitales, no a este.",
  "f": "Art. 52.3, Reglamento (UE) 2022/2065"
 },
 {
  "id": "q100",
  "tema": "221",
  "e": "¿Por qué la innovación disruptiva suele iniciarse en nichos de mercado desatendidos o poco rentables?",
  "o": [
   "Porque los consumidores de los mercados principales rechazan sistemáticamente cualquier innovación que no esté completamente madura.",
   "Porque las tecnologías emergentes solo pueden desplegarse inicialmente en mercados pequeños con menos exigencias funcionales.",
   "Porque los marcos regulatorios limitan la entrada directa en los mercados principales, obligando a los innovadores a operar en segmentos secundarios.",
   "Porque las empresas líderes no consideran atractivos esos segmentos por sus bajos márgenes."
  ],
  "c": "D",
  "j": "Las empresas líderes prefieren los segmentos más rentables y dejan libres los de bajo margen. Ahí el recién llegado puede crecer sin que le respondan.\n\nNo es que la tecnología solo funcione en mercados pequeños. La regulación no suele ser el motivo. Y los clientes principales no rechazan cualquier innovación: simplemente, al principio la nueva opción no cubre lo que ellos piden.",
  "f": null
 },
 {
  "id": "q101",
  "tema": "221",
  "e": "Una red empresarial pasa de contactos informales a contar con entidad coordinadora, estrategia acordada y proyectos conjuntos. ¿Qué proceso está experimentando?",
  "o": [
   "Destrucción de su especialización sectorial.",
   "Formalización y estructuración del clúster.",
   "Conversión automática en un monopolio.",
   "Pérdida total de relaciones de cooperación."
  ],
  "c": "B",
  "j": "Contar con entidad coordinadora, estrategia compartida y proyectos conjuntos convierte una red informal en un clúster formalizado, con gobernanza.\n\nLa especialización no se destruye, las empresas siguen siendo independientes, por lo que no hay monopolio, y la cooperación aumenta en lugar de perderse.",
  "f": null
 },
 {
  "id": "q102",
  "tema": "222",
  "e": "Una empresa puede comprar un componente equivalente de dos mercados. A tiene precio de 100 € y arancel del 15 %; B cuesta 112 € sin arancel. Sin otros gastos, ¿qué opción tiene menor coste?",
  "o": [
   "A, por 3 €.",
   "B, por 3 €.",
   "A, por 12 €.",
   "B, por 15 €."
  ],
  "c": "B",
  "j": "A cuesta 100 + 15 % = 115 €; B cuesta 112 € sin arancel. B es más barata por 115 − 112 = 3 €.\n\nA no es la más barata una vez sumado el arancel, y 12 € y 15 € son la diferencia de precio inicial y el arancel, no la diferencia de coste final.",
  "f": null
 },
 {
  "id": "q103",
  "tema": "222",
  "e": "Dentro de la gestión legal de una empresa globalizada, ¿qué figura es responsable de asegurar el cumplimiento de las normativas locales e internacionales?",
  "o": [
   "Financial Risk Manager.",
   "Gerente de Sostenibilidad.",
   "Compliance Officer.",
   "Director de Operaciones Internacionales."
  ],
  "c": "C",
  "j": "El Compliance Officer se encarga de que la empresa cumpla las normas locales e internacionales y de prevenir incumplimientos.\n\nEl Financial Risk Manager gestiona riesgos financieros, el gerente de sostenibilidad los aspectos ambientales y sociales y el director de operaciones la actividad productiva y logística.",
  "f": null
 },
 {
  "id": "q104",
  "tema": "223",
  "e": "Una empresa tiene sistemas separados para compras y almacén y debe registrar dos veces cada recepción. ¿Qué característica de un ERP integrado reduce este problema?",
  "o": [
   "La utilización de bases de datos incompatibles por departamento.",
   "La duplicación de registros en los diferentes módulos.",
   "El uso compartido de datos entre módulos de gestión.",
   "La necesidad de aprobación manual de toda consulta de inventario."
  ],
  "c": "C",
  "j": "Un ERP integrado comparte los datos entre módulos: la recepción se registra una vez y sirve a compras y almacén.\n\nLas bases incompatibles y la duplicación de registros son la causa del problema, y la aprobación manual de cada consulta añade trabajo.",
  "f": null
 },
 {
  "id": "q105",
  "tema": "223",
  "e": "¿Qué implicación tiene la estrategia de liderazgo en costes sobre la amenaza de productos sustitutivos, según el análisis de Porter?",
  "o": [
   "Aumenta dicha amenaza, al incentivar el lanzamiento de productos diferenciados.",
   "La mantiene estable, ya que el enfoque se centra exclusivamente en eficiencia interna.",
   "Puede disminuirla, al ser más difícil justificar el cambio a un producto más caro.",
   "No afecta a la amenaza, ya que los sustitutos son inevitables en cualquier sector."
  ],
  "c": "C",
  "j": "Con un precio ya competitivo, el cliente tiene menos motivos para pasarse a un sustituto más caro.\n\nEl liderazgo en costes no impulsa productos diferenciados, sí tiene efectos sobre el mercado y no solo internos, y aunque haya sustitutos en muchos sectores su atractivo depende de la relación entre precio y prestaciones.",
  "f": null
 },
 {
  "id": "q106",
  "tema": "224",
  "e": "Una gran empresa y una pyme soportan 100.000 € de costes fijos administrativos similares y producen, respectivamente, 100.000 y 10.000 unidades. ¿Cuánto mayor es el coste fijo por unidad de la pyme?",
  "o": [
   "1 €",
   "5 €",
   "9 €",
   "10 €"
  ],
  "c": "C",
  "j": "Gran empresa: 100.000/100.000 = 1 € por unidad. Pyme: 100.000/10.000 = 10 €. Diferencia: 10 − 1 = 9 €.\n\n10 € es el coste unitario de la pyme y 1 € el de la gran empresa, no la diferencia; 5 € no resulta de la operación.",
  "f": null
 },
 {
  "id": "q107",
  "tema": "224",
  "e": "En un análisis PESTEL del emprendimiento, ¿qué factor se clasifica en la dimensión sociocultural?",
  "o": [
   "La tasa de inflación interanual.",
   "El tipo aplicable del impuesto de sociedades.",
   "La evolución del rendimiento de los microprocesadores.",
   "La actitud cultural ante el riesgo empresarial."
  ],
  "c": "D",
  "j": "La actitud de la sociedad ante el riesgo y el fracaso es un factor sociocultural que influye en cuántas personas emprenden.\n\nLa inflación es un factor económico, el tipo del impuesto de sociedades es político o legal y el rendimiento de los microprocesadores, tecnológico.",
  "f": null
 },
 {
  "id": "q108",
  "tema": "225",
  "e": "¿Cuándo se puede nombrar una administración concursal dual?",
  "o": [
   "Cuando concurra causa de utilidad pública.",
   "Cuando concurra causa de interés público superior.",
   "Cuando concurra causa de interés público.",
   "Cuando concurra causa de interés general."
  ],
  "c": "C",
  "j": "La ley permite nombrar un segundo administrador concursal, que ha de ser una Administración o entidad pública acreedora, cuando concurra causa de interés público.\n\nLas expresiones «utilidad pública», «interés general» o «interés público superior» no son las que emplea el precepto.",
  "f": "Art. 58.1, texto refundido de la Ley Concursal"
 },
 {
  "id": "q109",
  "tema": "225",
  "e": "¿Cuáles son los órganos que intervienen en el concurso de acreedores según el Real Decreto Legislativo 1/2020, de 5 de mayo, por el que se aprueba el texto refundido de la Ley Concursal?",
  "o": [
   "El juez y la administración concursal.",
   "El juez y la administración pública.",
   "El juez y los socios de la empresa.",
   "Los acreedores y la administración pública."
  ],
  "c": "A",
  "j": "Los órganos del concurso son el juez, que lo dirige y resuelve, y la administración concursal, que gestiona o interviene el patrimonio.\n\nLa Administración pública, los socios y los acreedores pueden ser interesados o partes, pero no son órganos que intervienen siempre en el concurso.",
  "f": null
 },
 {
  "id": "q110",
  "tema": "226",
  "e": "Según el texto refundido de la Ley del Estatuto Básico del Empleado Público, aprobado por el Real Decreto Legislativo 5/2015, de 30 de octubre, ¿dentro de qué plazo improrrogable debe ejecutarse una Oferta de Empleo Público o instrumento similar?",
  "o": [
   "Un año.",
   "Dos años.",
   "Tres años.",
   "Cinco años."
  ],
  "c": "C",
  "j": "La ejecución de la oferta de empleo público o instrumento similar debe desarrollarse dentro del plazo improrrogable de tres años.\n\nUno, dos y cinco años no son el plazo que fija la norma; la periodicidad anual se refiere a la aprobación de la oferta, no a su ejecución.",
  "f": "Art. 70.1, texto refundido del Estatuto Básico del Empleado Público (RDLeg 5/2015)"
 },
 {
  "id": "q111",
  "tema": "226",
  "e": "Una estrategia de servicio establece alcanzar respuesta en plazo al 90 % de expedientes. Si se respondieron en plazo 810 de 1.000, ¿cuánto falta para alcanzar la meta?",
  "o": [
   "9 puntos porcentuales.",
   "10 puntos porcentuales.",
   "19 puntos porcentuales.",
   "21 puntos porcentuales."
  ],
  "c": "A",
  "j": "Resultado actual: 810/1.000 = 81 %. Meta: 90 %. Diferencia: 90 − 81 = 9 puntos porcentuales.\n\n19 es lo que falta para el 100 %, no para la meta, y 10 y 21 no resultan de la operación.",
  "f": null
 },
 {
  "id": "q112",
  "tema": "227",
  "e": "Qué campañas institucionales de publicidad y de comunicación no se podrán promover o contratar, a tenor de la Ley 29/2005, de 29 de diciembre, de Publicidad y Comunicación Institucional:",
  "o": [
   "Apoyar a sectores económicos españoles en el exterior",
   "Difundir ofertas de empleo público que por su importancia e interés así lo aconsejen",
   "Promover la difusión y conocimiento de los valores y principios constitucionales",
   "Destacar los logros de gestión de la entidad promotora"
  ],
  "c": "D",
  "j": "La ley prohíbe las campañas que tengan como finalidad destacar los logros de gestión o los objetivos alcanzados por quien las promueve.\n\nApoyar a sectores económicos españoles en el exterior, difundir ofertas de empleo público y dar a conocer los valores y principios constitucionales son objetivos permitidos.",
  "f": "Arts. 3 y 4.1.a), Ley 29/2005"
 },
 {
  "id": "q113",
  "tema": "227",
  "e": "¿Hacia qué tipo de planificación presupuestaria pretende avanzar la reforma de gestión pública del componente 11 del PRTR, según su documento de adenda de 2023?",
  "o": [
   "Una planificación por objetivos y de carácter plurianual.",
   "Una planificación limitada a partidas de gasto mensual.",
   "Una planificación sin seguimiento de resultados.",
   "Una planificación exclusivamente centrada en ingresos corrientes."
  ],
  "c": "A",
  "j": "La reforma pretende pasar a una planificación presupuestaria por objetivos y plurianual, que vincule el gasto con los resultados de las políticas.\n\nLimitarse a partidas mensuales es una visión a corto plazo, prescindir del seguimiento impide evaluar y centrarse solo en ingresos corrientes deja fuera las políticas de gasto.",
  "f": null
 },
 {
  "id": "q114",
  "tema": "228",
  "e": "Conforme al Reglamento eIDAS, ¿qué presume jurídicamente un sello electrónico cualificado respecto a los datos a los que está vinculado?",
  "o": [
   "La autorización previa para divulgar el contenido de los datos.",
   "La integridad de los datos y la corrección de su origen.",
   "La veracidad material de todas las afirmaciones contenidas.",
   "La confidencialidad del contenido frente a cualquier tercero."
  ],
  "c": "B",
  "j": "El sello electrónico cualificado disfruta de la presunción de integridad de los datos y de la corrección de su origen.\n\nNo autoriza a divulgar el contenido, no garantiza que lo afirmado sea verdad ni impide que un tercero lo lea: la confidencialidad exige otras medidas, como el cifrado.",
  "f": "Art. 35.2, Reglamento (UE) n.º 910/2014 (eIDAS)"
 },
 {
  "id": "q115",
  "tema": "228",
  "e": "Según la Ley 39/2015, de 1 de octubre, del Procedimiento Administrativo Común de las Administraciones Públicas, además de las entradas de documentos, ¿qué puede anotarse con carácter potestativo en el Registro Electrónico General?",
  "o": [
   "Las reuniones de los órganos colegiados sin contenido documental.",
   "La totalidad de las comunicaciones verbales entre empleados públicos.",
   "La salida de documentos oficiales a otros órganos o particulares.",
   "Los proyectos de documentos que aún no se han emitido."
  ],
  "c": "C",
  "j": "El registro anota obligatoriamente la entrada de documentos y permite anotar también la salida de los documentos oficiales dirigidos a otros órganos o particulares.\n\nLas comunicaciones verbales, las reuniones sin contenido documental y los proyectos aún no emitidos no son documentos que se registren.",
  "f": "Art. 16.1, Ley 39/2015"
 },
 {
  "id": "q116",
  "tema": "229",
  "e": "¿Qué son los metadatos según la Ley 37/2007, de 16 de noviembre, sobre reutilización de la información del sector público?",
  "o": [
   "Listados de contraseñas de acceso",
   "Documentos jurídicos que autorizan la reutilización de datos",
   "Datos que describen otros datos",
   "Códigos de acceso a servidores públicos"
  ],
  "c": "C",
  "j": "Los metadatos son datos que describen otros datos: título, autor, fecha, formato o condiciones de uso. Facilitan localizarlos y reutilizarlos.\n\nNo son autorizaciones jurídicas, ni contraseñas, ni códigos de acceso a servidores.",
  "f": "Ley 37/2007"
 },
 {
  "id": "q117",
  "tema": "229",
  "e": "Según la Ley 37/2007, de 16 de noviembre, sobre reutilización de la información del sector público, ¿qué mecanismo debe emplearse para ofrecer datos dinámicos para su reutilización cuando resulte pertinente la transferencia de grandes conjuntos?",
  "o": [
   "Una solicitud escrita para cada registro individual.",
   "Un fichero escaneado que exija reconocimiento óptico.",
   "Una descarga masiva, además de API adecuadas.",
   "Una entrega periódica únicamente en soporte físico."
  ],
  "c": "C",
  "j": "Los datos dinámicos se ofrecen a través de API adecuadas y, cuando proceda, también en forma de descarga masiva.\n\nPedir cada registro por escrito, entregar escaneados o usar solo un soporte físico impediría el tratamiento automático y la actualización inmediata.",
  "f": "Art. 5.4, Ley 37/2007"
 },
 {
  "id": "q118",
  "tema": "230",
  "e": "¿Cuál de los siguientes límites al derecho de acceso a la información se encuentra expresamente recogido en la Ley 19/2013, de 9 de diciembre, de transparencia, acceso a la información pública y buen gobierno?",
  "o": [
   "La confidencialidad en el proceso de toma de decisiones",
   "La protección de relaciones institucionales entre ayuntamientos",
   "El interés del partido político gobernante",
   "La necesidad de proteger la productividad administrativa"
  ],
  "c": "A",
  "j": "La ley permite limitar el acceso cuando perjudique la garantía de la confidencialidad o el secreto requerido en procesos de toma de decisión.\n\nEl interés de un partido, las relaciones entre ayuntamientos y la productividad administrativa no figuran en la lista de límites.",
  "f": "Art. 14.1.k), Ley 19/2013"
 },
 {
  "id": "q119",
  "tema": "230",
  "e": "¿Qué diferencia al Código de Buen Gobierno del Sistema de Integridad de la AGE del régimen sancionador legal?",
  "o": [
   "Ofrece pautas y valores éticos de conducta para altos cargos.",
   "Determina por sí mismo la pérdida de derechos políticos.",
   "Establece nuevas sanciones penales mediante instrucciones internas.",
   "Sustituye automáticamente las causas legales de incompatibilidad."
  ],
  "c": "A",
  "j": "El Código de Buen Gobierno orienta la conducta de los altos cargos con valores y pautas éticas; no castiga.\n\nUna instrucción interna no puede crear sanciones penales, el código no priva de derechos políticos y no sustituye a las incompatibilidades que fija la ley.",
  "f": null
 }
]; // dos por tema; las 10 primeras son las del primer test
const VIDEO = {};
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

})();
})((() => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); } };
})());
