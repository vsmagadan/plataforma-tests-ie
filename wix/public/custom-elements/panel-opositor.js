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
@container (min-width:700.02px) and (max-width:1019.98px){
  /* Con cuatro tarjetas, dos y dos: tres y una dejaban un hueco. */
  .tarjetas:has(>:nth-child(4):last-child){grid-template-columns:repeat(2,minmax(0,1fr))}
}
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

if (!customElements.get('panel-opositor')) customElements.define('panel-opositor', PanelOpositor);
