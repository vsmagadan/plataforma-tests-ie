// GENERADO por wix/demo/construir.mjs. No editar a mano: cambiar los originales y volver a construir.
(() => {
// Panel de inicio del opositor (plataforma de test IE).
// Elemento personalizado de Wix: <panel-opositor>.
//
// Entrada: atributo "datos" con el JSON que devuelve obtenerPanelIE() (backend/panel.web.js).
// Salida: evento "accion" con detail = { tipo, ... }:
//   { tipo: 'continuar', testId }   (si el test a medias es un simulacro: { tipo: 'simulacros' })
//   { tipo: 'crear', modalidad: 'ordinario'|'errores'|'nunca_acertadas'|'nuevas', temas: [...], numero }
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
.b-osc{background:#1F2328;color:#fff;border:none}
.b-sec{background:#fff;color:#1F2328;border:1px solid #1F2328}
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
  .tarjetas .card.beige{grid-column:1/-1}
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
  reloj: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>'
};

const MODOS = [
  { id: 'ordinario', etiqueta: 'Aleatorias', ayuda: 'Al azar entre todas las de los temas elegidos, las hayas hecho o no.' },
  { id: 'errores', etiqueta: 'Solo mis errores', ayuda: 'Las que fallaste la última vez que las respondiste. Cuando aciertas una, sale de aquí.' },
  { id: 'nunca_acertadas', etiqueta: 'Nunca acertadas', ayuda: 'Las que has fallado alguna vez y no has acertado nunca. Solo cuentan tus respuestas, no las de otros opositores.' },
  { id: 'nuevas', etiqueta: 'Nuevas', ayuda: 'Las que todavía no te han salido en ningún test.' }
];
const CANTIDADES = [10, 25, 50, 100, 'todas'];
// El mismo tope que ie_crear_test e ie_crear_test_repaso en Supabase.
const MAX_PREGUNTAS = 500;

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

  // ---------- cálculo ----------
  temasPermitidos() { return (this.datos.temas || []).filter((t) => t.permitido); }

  disponibles() {
    const r = this.datos.repaso || {};
    const elegidos = this.temasPermitidos().filter((t) => this.sel.has(t.codigo));
    const campo = { ordinario: 'preguntas', errores: 'errores_pendientes', nunca_acertadas: 'nunca_acertadas', nuevas: 'nuevas' }[this.modo];
    const suma = elegidos.reduce((s, t) => s + (Number(t[campo]) || 0), 0);
    if (elegidos.length === 0 && this.modo !== 'ordinario') return Number(r[campo]) || 0;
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
    return `<div class="tarjetas">
      <div class="card"><div class="cab">${icono('repaso')}Repasar errores</div>
        <div class="cifra serif">${num(r.errores_pendientes)} <small>pendientes</small></div>
        <p class="muted" style="font-size:14px">Preguntas que fallaste la última vez que las viste.</p>
        <button class="b-prim self" data-acc="rep-errores" ${nErr ? '' : 'disabled'}>${nErr ? 'Repasar ' + nErrores(nErr) : 'Sin errores pendientes'}</button>
        <button class="link self" data-acc="errores">Ver la lista de errores</button></div>
      <div class="card"><div class="cab">${icono('nuevas')}Preguntas nuevas</div>
        <div class="cifra serif">${num(r.nuevas)} <small>sin ver</small></div>
        <p class="muted" style="font-size:14px">De tus temas autorizados${Number(r.nunca_acertadas) ? `, hay ${num(r.nunca_acertadas)} ${Number(r.nunca_acertadas) === 1 ? 'pregunta' : 'preguntas'} que nunca has acertado` : ''}.</p>
        <button class="b-sec self" data-acc="rep-nuevas" ${nNue ? '' : 'disabled'}>Test de ${nNue || 25} nuevas</button></div>
      <div class="card beige"><div class="cab">${icono('reloj')}Simulacro</div>
        <div class="serif" style="font-size:22px;font-weight:600;line-height:1.2">${s ? esc(s.nombre) + ' · ' + num(s.preguntas) + ' preguntas · ' + num(s.minutos) + ' min' : 'Sin simulacros abiertos ahora'}</div>
        ${s ? `<p class="entran" style="font-size:14px">${this.temasSimulacro(s)}</p>` : ''}
        <p class="muted" style="font-size:14px">Como el examen: con o sin límite de tiempo, penalización de 1/3 y nota sobre 20.</p>
        <button class="b-osc self" data-acc="simulacros">Ver simulacros</button></div>
    </div>`;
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
    const puede = !necesitaTemas && !corto && !sinNada && !this.ocupado && !d.enCurso;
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
        <div class="linea"><b style="font-size:16px">${esc(titulo)}</b><span class="muted" style="font-size:14px">${necesitaTemas ? '' : num(disp) + ' preguntas disponibles'}</span></div>
        <div class="ctrls">
          <div class="grupo"><span id="l-modo">Qué preguntas</span><div class="seg" role="group" aria-labelledby="l-modo">${MODOS.map((m) => `<button data-modo="${m.id}" aria-pressed="${this.modo === m.id}">${m.etiqueta}</button>`).join('')}</div><p class="ayuda" aria-live="polite">${MODOS.find((m) => m.id === this.modo).ayuda}</p></div>
          <div class="grupo"><span id="l-num">Cuántas</span><div class="seg num" role="group" aria-labelledby="l-num">${CANTIDADES.map((n) => `<button data-num="${n}" aria-pressed="${this.numero === n}">${n === 'todas' ? 'Todas' : n}</button>`).join('')}</div></div>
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
    r.querySelectorAll('[data-revisar]').forEach((b) => b.addEventListener('click', () => this.emitir({ tipo: 'revisar', testId: b.dataset.revisar })));
    r.querySelectorAll('[data-acc]').forEach((b) => b.addEventListener('click', () => {
      const a = b.dataset.acc;
      const rp = d.repaso || {};
      if (a === 'continuar') this.emitir(d.enCurso.esSimulacro ? { tipo: 'simulacros' } : { tipo: 'continuar', testId: d.enCurso.id });
      else if (a === 'simulacros') this.emitir({ tipo: 'simulacros' });
      else if (a === 'historial') this.emitir({ tipo: 'historial' });
      else if (a === 'errores') this.emitir({ tipo: 'errores' });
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
    if (this.ocupado || !numero) return;
    this.ocupado = true;
    this.repintarConFoco('[data-acc="crear"]');
    this.emitir({ tipo: 'crear', modalidad, temas, numero });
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
// El almacén del navegador se sustituye por uno en memoria: al cerrar la página no queda nada.
((localStorage) => {
// Pantallas de la plataforma de test IE: hacer el test, resultado y revisión,
// lista de errores, progreso e historial, y simulacros. Elemento personalizado de Wix: <pantallas-ie>.
// Mismo estilo que <panel-opositor>. Solo pinta: quien habla con Supabase es la página,
// a través de public/pantallas-controlador.js.
//
// Entrada:
//   datos   JSON { vista: 'test'|'resultado'|'errores'|'progreso'|'simulacros', ... }
//   estado  'cargando' | 'listo' | 'procesando' | 'guardando' | 'guardado'
//           | 'sin-guardar:<n>' | 'error:<mensaje>' | 'incidencia-ok:<idPregunta>' | 'cancelado'
//           | 'sin-acceso'
// Salida: evento "accion" con detail = { tipo, ... }:
//   responder { testId, preguntaId, respuesta, revision } | entregar { testId } | cancelar { testId } | tiempo { testId }
//   reintentar | salir | recargar | progreso | simulacros | tests
//   abrir { testId } | historial { offset, filtro } | incidencia { testId, preguntaId, motivo, comentario }
//   crear-simulacro { codigo, cronometro } | errores { tema, estado, offset } | repasar { temas, numero }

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
  if (c.modo === 'repaso') return { errores: 'Repaso de errores', nunca_acertadas: 'Nunca acertadas', nuevas: 'Preguntas nuevas', vistas: 'Preguntas ya vistas' }[c.modalidad] || 'Repaso';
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
    const sub = t.es_simulacro ? (t.numero_reserva ? `${num(t.numero_ordinarias)} preguntas y ${num(t.numero_reserva)} de reserva` : plural(ps.length, 'pregunta', 'preguntas')) : resumenTemas(t);
    const mapa = `<div class="tiles">${ps.map((x, k) => `<button class="tile ${x.respuesta != null ? 'hecha' : ''} ${x.revision ? 'rev' : ''}" data-ir="${k}" ${k === this.i ? 'aria-current="true"' : ''} aria-label="Pregunta ${k + 1}, ${x.respuesta != null ? 'respondida' : 'en blanco'}${x.revision ? ', marcada para revisar' : ''}${x.es_reserva ? ', de reserva' : ''}">${k + 1}</button>`).join('')}</div>
      <div class="leyenda"><span><i class="sw" style="background:#1F2328"></i>Respondida</span><span><i class="sw" style="background:#EFEAE3;border:1px solid #D5CCC1"></i>En blanco</span><span><i class="sw" style="background:#F0A9AB;border:1px solid #7E3236;border-radius:50%"></i>Para revisar</span></div>`;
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
          <div class="ops" role="radiogroup" aria-labelledby="enun">${LETRAS.map((l) => { const s = p.respuesta === l; return `<button class="op" role="radio" aria-checked="${s}" data-op="${l}" ${this.vencido || this.ocupado ? 'disabled' : ''}><span class="let">${l}</span><span>${esc(p[l.toLowerCase()])}</span></button>`; }).join('')}</div>
          <div class="acc"><button class="chip${p.revision ? ' marcada' : ''}" data-acc="marcar">${p.revision ? 'Desmarcar para revisar' : 'Marcar para revisar'}</button><button class="chip" data-acc="blanco" ${p.respuesta == null ? 'disabled style="color:#6B7078"' : ''}>Dejar en blanco</button></div>
          <div class="pie-test"><button class="b-sec" data-acc="ant" ${this.i === 0 ? 'disabled' : ''}>Anterior</button>
            ${ultima ? '<button class="b-prim" data-acc="pedir-entrega">Terminar</button>' : '<button class="b-prim" data-acc="sig">Siguiente</button>'}</div>
          <div class="guard" id="guard" role="status">${this.htmlGuardado()}</div>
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
    const notas = [];
    if (t.motivo_finalizacion && /vencimiento|tiempo/i.test(t.motivo_finalizacion)) notas.push('Se acabó el tiempo y se entregó solo.');
    if (t.numero_anuladas) notas.push(`${plural(t.numero_anuladas, 'pregunta anulada', 'preguntas anuladas')}; ${plural(t.numero_reservas_utilizadas || 0, 'reserva utilizada', 'reservas utilizadas')} en su lugar.`);
    const cfg = t.configuracion || {};
    const maxima = sim ? cfg.puntuacion_maxima || 20 : 10;
    if (sim && cfg.umbral_referencia != null && nota != null) notas.push(`Umbral de referencia: ${num(cfg.umbral_referencia, 2)}. ${Number(nota) >= Number(cfg.umbral_referencia) ? 'Lo has alcanzado.' : 'No lo has alcanzado.'}`);
    return `<div class="cab"><div><span class="eyebrow">${esc(tipoTest(t))} terminado</span><h1 class="serif">Tu resultado</h1><p class="muted">${esc([resumenTemas(t), fecha(t.fecha_fin)].filter(Boolean).join(' · '))}</p></div>
        <div class="acc">${sim ? '' : '<button class="b-sec" data-acc="progreso">Ver mi progreso</button>'}${cfg.modalidad === 'errores' ? '<button class="b-sec" data-acc="errores">Ver mis errores</button>' : ''}<button class="b-prim" data-acc="${sim ? 'simulacros' : 'salir'}">${sim ? 'Volver a simulacros' : 'Nuevo test'}</button></div></div>
      ${this.htmlError()}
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
      <div class="acc"><button class="b-prim" data-acc="${sim ? 'simulacros' : 'salir'}">${sim ? 'Volver a simulacros' : 'Nuevo test'}</button></div>`;
  }

  textoReserva(p) {
    if (!p.es_reserva) return '';
    const o = p.reserva_utilizada && this.datos.test.preguntas.find((q) => q.id === p.sustituye_a);
    return o ? ' · reserva, sustituye a la ' + o.orden : ' · reserva';
  }

  htmlRevision(p, k) {
    const r = resultado(p);
    const id = String(p.id);
    const ops = LETRAS.map((l) => {
      const ok = !p.anulada && p.correcta === l, tuya = p.respuesta === l;
      const nota = ok && tuya ? '✓ Tu respuesta, correcta' : ok ? '✓ Correcta' : tuya ? '✕ Tu respuesta' : '';
      return `<div class="op ${ok ? 'bien' : tuya ? 'mal' : ''}"><span class="let">${l}</span><span>${esc(p[l.toLowerCase()])}${nota ? `<em>${nota}</em>` : ''}</span></div>`;
    }).join('');
    let aviso;
    if (this.enviadas.has(id)) aviso = '<div class="aviso ok" role="status">Gracias. Hemos recibido tu aviso y lo revisará un preparador.</div>';
    else if (this.avisando === id) {
      const b = this.borrador;
      aviso = `<div class="form"><label>¿Qué le pasa a esta pregunta?<select data-campo="motivo">${MOTIVOS.map(([v, n]) => `<option value="${v}" ${b.motivo === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        <label>Explícalo (mínimo 10 caracteres)<textarea data-campo="comentario" rows="3" maxlength="3000">${esc(b.comentario)}</textarea></label>
        ${b.corto ? '<div class="aviso" role="alert">Escribe al menos 10 caracteres para que podamos entenderlo.</div>' : ''}${this.htmlError()}
        <div class="acc"><button class="b-prim" data-acc="enviar-inc" ${this.ocupado ? 'disabled' : ''}>${this.ocupado ? 'Enviando…' : 'Enviar aviso'}</button><button class="b-sec" data-acc="cerrar-inc">Cancelar</button></div></div>`;
    } else aviso = `<button class="link" style="align-self:flex-start" data-avisar="${esc(id)}" aria-label="Avisar de un error en la pregunta ${k + 1}">Avisar de un error</button>`;
    return `<article class="panel" id="p-${k}" tabindex="-1"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><b class="muted">Pregunta ${k + 1}${esc(this.textoReserva(p))}</b><span class="et ${r === 'bien' ? 'bien' : r === 'mal' ? 'mal' : ''}">${ETIQUETA[r]}</span></div>
      <div class="enun" style="font-size:18px">${esc(p.enunciado)}</div>
      ${p.motivo_anulacion ? `<p class="peq muted">Motivo de la anulación: ${esc(p.motivo_anulacion)}</p>` : ''}
      <div class="ops">${ops}</div>
      ${p.justificacion && String(p.justificacion).trim() ? `<div class="porque"><b>Por qué</b>${esc(String(p.justificacion).trim())}${p.fuente ? `<span class="peq muted" style="display:block;margin-top:10px">${esc(p.fuente)}</span>` : ''}</div>` : ''}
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
      const bloques = s.distribucion || [];
      const min = s.tiempo_segundos ? duracion(s.tiempo_segundos) : 'Sin límite';
      const crono = s.permite_sin_cronometro && s.tiempo_segundos;
      let pie;
      if (!s.disponible) pie = '<p class="muted peq">Aún no hay preguntas suficientes en tus temas para este simulacro.</p>';
      else if (abierto) pie = `<div class="form">${crono ? `<div style="display:flex;flex-direction:column;gap:6px"><span class="peq" id="l-cr"><b>Tiempo</b></span><div class="seg" role="group" aria-labelledby="l-cr"><button data-crono="1" aria-pressed="${this.cronometro}">Con límite de tiempo</button><button data-crono="0" aria-pressed="${!this.cronometro}">Sin límite</button></div></div>` : ''}
          <p class="peq">${s.tiempo_segundos && (this.cronometro || !crono) ? `Tendrás ${esc(min)}. El tiempo empieza al pulsar y no se detiene aunque salgas.` : 'Sin límite de tiempo: puedes salir y seguir otro día.'}</p>
          <button class="b-prim" data-acc="crear-sim" ${this.ocupado ? 'disabled' : ''}>${this.ocupado ? 'Preparando…' : 'Empezar ahora'}</button><button class="b-sec" data-acc="cerrar-sim" ${this.ocupado ? 'disabled' : ''}>Cancelar</button></div>`;
      else pie = `<button class="b-prim" style="align-self:flex-start" data-sim="${esc(s.codigo)}" ${c ? 'disabled' : ''}>Hacer este simulacro</button>`;
      return `<div class="panel"><h2 class="serif">${esc(s.nombre)}</h2>${s.descripcion ? `<p class="muted peq">${esc(s.descripcion)}</p>` : ''}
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
      this.emitir({ tipo: 'repasar', temas: tema ? [tema] : [], numero: Math.min(REPASO, pend) });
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
    if (this.vencido || this.ocupado) return;
    p.respuesta = letra;
    this.guardar(p, letra ? `[data-op="${letra}"]` : '[data-op="A"]');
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

})((() => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); } };
})());
(() => {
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
 *      repasar({temas,numero})
 * nav: salir(), simulacros(), tests(), arriba(),
 *      terminado(id): ese test ya no está a medias (opcional)
 ***************************************************************/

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
    mostrar({ vista: t.estado === 'finalizado' ? 'resultado' : 'test', test: t });
  };

  // Guarda de una en una y en orden. Si falla, la respuesta queda pendiente para reintentar.
  async function vaciar() {
    estado('guardando');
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
    estado('guardado');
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
      case 'repasar': return hacer('No se ha podido crear el repaso. Inténtalo de nuevo.', async () => mostrarTest(await api.repasar({ temas: a.temas, numero: a.numero })));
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

  return { accion, abrir, progreso, errores: () => errores({}, 'cargando'), simulacros, mostrarTest, estado };
}

// Demo pública de la herramienta de tests: elemento personalizado <demo-tests-ie>.
// Usa las pantallas reales (<panel-opositor> y <pantallas-ie>) con un servidor de mentira
// en memoria. No llama a Wix ni a Supabase y no guarda nada.
// Atributo opcional: enlace="https://…", el destino del botón final.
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
 }
];
const LETRA = ['A', 'B', 'C', 'D'];
const MAX = 10;
const MINUTOS = 10;
const NRES = 2; // preguntas de reserva en el simulacro de muestra

// Publicadas por tema el 30/12/2026. Actualizar al cargar preguntas nuevas.
const PUBLICADAS = {
  1: [99, 85, 68, 49, 67, 69, 57, 39, 51, 52, 44, 88, 67, 47, 106, 115, 61, 58, 75, 102, 77, 88, 105, 82, 49, 104, 82, 120, 71, 62],
  2: [56, 62, 105, 60, 76, 46, 86, 105, 104, 59, 54, 59, 95, 84, 81, 87, 95, 137, 84, 75, 45, 99, 73, 66, 68, 100, 60, 53, 49, 54]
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
  const ficha = new Map(BANCO.map((q) => [q.id, { q, ultima: null, acertada: false, veces: 0 }]));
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
    return t;
  }

  function corregir(t, motivo) {
    t.preguntas.forEach((p) => {
      p.correcta = p._q.c;
      p.es_correcta = p.respuesta == null ? null : p.respuesta === p._q.c;
      p.justificacion = p._q.j;
      p.fuente = p._q.f;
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
      if (p.es_correcta == null) return;
      const f = ficha.get(p._q.id);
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
  const nombreTipo = (t) => (t.es_simulacro ? 'Simulacro' : { errores: 'Repaso de errores', nunca_acertadas: 'Nunca acertadas', nuevas: 'Preguntas nuevas' }[t.configuracion.modalidad] || 'Multitema');

  function publica(t) {
    if (t._fin && t.estado === 'en_curso') {
      if (Date.now() >= t._fin) { corregir(t, 'tiempo_agotado'); anotar(t, true); }
      t.segundos_restantes = Math.max(0, Math.ceil((t._fin - Date.now()) / 1000));
    }
    return JSON.parse(JSON.stringify(t, (k, v) => (k[0] === '_' ? undefined : v)));
  }
  const buscar = (id) => { const t = tests.get(id); if (!t) throw new Error('test desconocido'); return t; };
  const pausa = () => new Promise((r) => setTimeout(r, 120));

  function crear({ modalidad, temas: pedidos, numero }) {
    const pide = new Set(pedidos || []);
    const f = [...ficha.values()];
    const esta = (x) => !pide.size || pide.has(x.q.tema);
    let fs;
    if (modalidad === 'errores') fs = f.filter((x) => esta(x) && x.ultima === false);
    else if (modalidad === 'nunca_acertadas') fs = f.filter((x) => esta(x) && x.ultima === false && !x.acertada);
    else fs = [...f.filter(esta), ...f.filter((x) => !esta(x))]; // primero los temas pedidos
    fs = fs.slice(0, Math.min(MAX, numero || MAX));
    const repaso = modalidad && modalidad !== 'ordinario';
    const t = nuevo(fs.map((x) => x.q), {});
    if (repaso) Object.assign(t.configuracion, { modo: 'repaso', modalidad });
    const otros = fs.some((x) => !esta(x));
    return { test: publica(t), recortado: numero > fs.length, otros };
  }

  return {
    enCurso, publica, terminados,
    crear,
    panel() {
      const c = enCurso();
      return {
        enCurso: c && { id: c.id, esSimulacro: Boolean(c.es_simulacro), titulo: nombreTipo(c) + ' · ' + c.numero_preguntas + (c.numero_preguntas === 1 ? ' pregunta' : ' preguntas'), respondidas: c.preguntas.filter((p) => p.respuesta != null).length, total: c.numero_preguntas, fechaTexto: 'Hoy' },
        repaso: { errores_pendientes: suma((t) => errores(t.codigo)), nunca_acertadas: suma((t) => nunca(t.codigo)), nuevas: suma((t) => Math.max(0, t.preguntas - t.v)) },
        simulacro: { nombre: 'Examen completo', preguntas: 110, minutos: 120, reserva: 10, bloques: [{ bloque: '1', preguntas: 50 }, { bloque: '2', preguntas: 50 }] },
        temas: temas.map((t) => ({ codigo: t.codigo, nombre: 'Tema ' + t.codigo, bloque: t.bloque, permitido: true, preguntas: t.preguntas, dominio: dominio(t), errores_pendientes: errores(t.codigo), nunca_acertadas: nunca(t.codigo), nuevas: Math.max(0, t.preguntas - t.v) })),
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
        Object.assign(t.preguntas.find((p) => p.id === r.preguntaId), { respuesta: r.respuesta, revision: r.revision });
        return { ok: true };
      },
      async finalizar(id) {
        await pausa();
        const t = buscar(id);
        if (publica(t).estado === 'en_curso') { corregir(t, 'usuario'); anotar(t, true); }
        return publica(t);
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
      repasar: async ({ temas: ts, numero }) => crear({ modalidad: 'errores', temas: ts, numero }).test,
      async incidencia() { throw new Error('no disponible en la demo'); },
      async historial({ filtro }) { return { tests: lista().filter((t) => filtro === 'todos' || t.estado === filtro).map((t) => ({ ...publica(t), respondidas: t.preguntas.filter((p) => p.respuesta != null).length })), offset: 0, limite: 20, hay_mas: false }; },
      async progreso() {
        const v = notas();
        const hechos = terminados().length;
        return {
          estadisticas: { tests_finalizados: base.tests + hechos - 3, nota_media: media(v), mejor_nota: Math.max(...v), porcentaje_aciertos: pct(), preguntas_distintas_respondidas: suma((t) => t.v), simulacros_finalizados: 2 + terminados().filter((t) => t.es_simulacro).length },
          evolucion: v.map((n, k) => ({ fecha: hace(v.length - 1 - k, 12).toISOString().slice(0, 10), nota_media: n })),
          temas: temas.map((t) => ({ tema: t.codigo, nombre: 'Bloque ' + t.bloque, preguntas_disponibles: t.preguntas, preguntas_publicadas_respondidas: t.v, porcentaje_aciertos: dominio(t), intentos: t.r })),
          historial: { ...(await this.historial({ filtro: 'todos' })), filtro: 'todos' },
          incidencias: []
        };
      },
      async simulacros() {
        const c = enCurso();
        return {
          enCurso: c && { id: c.id, es_simulacro: c.es_simulacro, numero_preguntas: c.numero_preguntas, respondidas: c.preguntas.filter((p) => p.respuesta != null).length },
          simulacros: [{ codigo: 'MUESTRA', nombre: 'Muestra de simulacro', descripcion: `Aquí pruebas uno corto. El de la herramienta tiene 110 preguntas (100 y 10 de reserva) y dura 2 horas.`, numero_preguntas: MAX - NRES, preguntas_reserva: NRES, tiempo_segundos: MINUTOS * 60, puntuacion_maxima: 20, distribucion: [{ bloque: '1', preguntas: 4 }, { bloque: '2', preguntas: 4 }], disponible: true, permite_sin_cronometro: true }]
        };
      },
      async crearSimulacro({ cronometro }) {
        await pausa();
        const orden = [6, 3, 9, 1, 4, 5, 0, 7, 8, 2]; // otro orden que el test normal: 4 de cada bloque y 2 de reserva
        const seg = MINUTOS * 60;
        const t = nuevo(orden.map((i) => BANCO[i]), {
          es_simulacro: true, numero_ordinarias: MAX - NRES, numero_reserva: NRES, configuracion: { puntuacion_maxima: 20 },
          fecha_limite: cronometro ? new Date(Date.now() + seg * 1000).toISOString() : null, _fin: cronometro ? Date.now() + seg * 1000 : null
        });
        t.preguntas.slice(-NRES).forEach((p) => { p.es_reserva = true; p.computable = false; });
        return publica(t);
      }
    }
  };
}

// ---------- pantallas reales con los textos que en una demo serían falsos cambiados ----------
class PantallasDemo extends customElements.get('demo-pantallas-base') {
  htmlGuardado() { return 'Es una demo: tus respuestas se borran al cerrar la página'; }
  htmlTest() { return super.htmlTest().replace('Si quieres seguir otro día, usa «Guardar y salir»', 'Si quieres seguir luego, usa «Salir»').replace('Guardar y salir', 'Salir'); }
  htmlSimulacros() { return super.htmlSimulacros().replace('Sin límite de tiempo: puedes salir y seguir otro día.', 'Sin límite de tiempo, para ir a tu ritmo.').replace('<dd>Todos los tuyos</dd>', '<dd>Una muestra de los dos bloques</dd>'); }
  // En la demo no hay preparador que reciba avisos.
  htmlRevision(p, k) { return super.htmlRevision(p, k).replace(/<button class="link"[^>]*data-avisar[^]*?<\/button>/, ''); }
}
class PanelDemo extends customElements.get('demo-panel-base') {
  constructor() { super(); this.numero = MAX; }
  htmlMapa(d) { return super.htmlMapa(d).replace(/<span><i class="sw"[^>]*><\/i>Fuera de tu matrícula<\/span>/, ''); }
  htmlCabecera(d) {
    return super.htmlCabecera(d).replace(/<h1 class="serif">[^<]*<\/h1>/, '<h1 class="serif">Tu panel</h1>')
      .replace('</p>', '</p><p class="muted" style="font-size:14px">El progreso es de un opositor de ejemplo. Cambia con lo que hagas tú.</p>');
  }
}
if (!customElements.get('pantallas-ie-demo')) customElements.define('pantallas-ie-demo', PantallasDemo);
if (!customElements.get('panel-opositor-demo')) customElements.define('panel-opositor-demo', PanelDemo);

// ---------- marco de la demo ----------
const PASOS = [
  ['medida', 'Tests a tu medida', 'Eliges los temas, cuántas preguntas y de qué tipo.'],
  ['nota', 'Nota con los fallos descontados', 'Cada error resta un tercio de acierto.'],
  ['porque', 'Respuestas explicadas', 'Por qué es la correcta y en qué artículo está.'],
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
.intro{background:#1F2328;color:#FAF8F5;padding:48px 0 40px}
.intro button:focus-visible,.fin a:focus-visible,.fin button:focus-visible{outline-color:#F0A9AB}
.cab{display:flex;flex-wrap:wrap;gap:24px 48px;align-items:flex-end;justify-content:space-between}
.cab>div:first-child{flex:1 1 480px;display:flex;flex-direction:column;gap:14px}
.sub{font-size:18px;color:#C9CDD3;max-width:620px}
.acc{display:flex;gap:12px;flex-wrap:wrap}
.pasos{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:36px 0 0;padding:0;list-style:none}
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
      <header class="intro" id="intro"><div class="w">
        <div class="cab"><div><h1 class="serif">Prueba la herramienta de tests</h1>
          <p class="sub">Responde 10 preguntas reales y mira tu nota, por qué has fallado y cómo queda tu mapa del temario. Sin registrarte.</p></div>
          <div class="acc"><button class="prim" id="empezar">Empezar el test</button></div></div>
        <ul class="pasos">${PASOS.map(([id, t, d]) => `<li><button class="paso" data-paso="${id}"><b>${t}</b><small>${d}</small><i></i></button></li>`).join('')}</ul>
      </div></header>
      <div class="tira" id="tira" hidden><div class="w"><span id="aviso" role="status"></span><button id="volver">Ver todo lo que puedes probar</button></div></div>
      <main class="zona" id="zona"><panel-opositor-demo id="panel"></panel-opositor-demo><pantallas-ie-demo id="pant" hidden></pantallas-ie-demo></main>
      <footer class="fin"><div class="w"><div><h2 class="serif">Más de 9.000 preguntas de los 60 temas</h2><p>Para el primer examen del proceso selectivo al Cuerpo de Ingenieros Industriales del Estado.</p></div>
        <div class="acc"><a class="b prim" id="enlace" target="_top">Ir a ingenierosdelestado.es</a></div></div></footer>`;
    const $ = (id) => this.shadowRoot.getElementById(id);
    this.$ = $;
    this.attributeChangedCallback();
    this.ctrl = crearControlador($('pant'), this.srv.api, {
      salir: () => this.inicio(true), tests: () => this.inicio(true), simulacros: () => this.verSimulacros()
    });
    $('empezar').addEventListener('click', () => { const c = this.srv.enCurso(); if (c) this.seguir(c.id); else this.crear({ numero: MAX }); });
    $('volver').addEventListener('click', () => this.inicio(false));
    this.shadowRoot.querySelectorAll('[data-paso]').forEach((b) => b.addEventListener('click', () => this.paso(b.dataset.paso)));
    $('panel').addEventListener('accion', (e) => { e.stopPropagation(); this.accionPanel(e.detail); });
    $('pant').addEventListener('accion', (e) => {
      e.stopPropagation();
      if (e.detail.tipo === 'repasar') $('aviso').textContent = 'Las que aciertes ahora pasarán de «Fallada» a «Acertada» en tu lista de errores.';
      Promise.resolve(this.ctrl.accion(e)).then(() => this.revisarPaso());
    });
    this.inicio(false, true);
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
    const pide = (pedido.temas || []).length;
    let aviso = 'Demo con preguntas reales. No se guarda nada.';
    if (recortado && otros) aviso = `La demo tiene ${MAX} preguntas, así que tu test es de ${test.numero_preguntas} y mezcla otros temas.`;
    else if (recortado) aviso = `La demo tiene ${MAX} preguntas, así que tu test es de ${test.numero_preguntas}.`;
    else if (otros && pide) aviso = `La demo tiene ${MAX} preguntas, así que el test mezcla otros temas además de los tuyos.`;
    this.mostrar(test, aviso);
  }
  mostrar(test, aviso) {
    this.ver('pant', aviso || 'Demo con preguntas reales. No se guarda nada.');
    this.ctrl.mostrarTest(test);
    this.subir(this.$('tira'));
  }
  async seguir(id) {
    this.ver('pant', 'Demo con preguntas reales. No se guarda nada.');
    await this.ctrl.abrir(id);
    this.subir(this.$('tira'));
  }
  async verErrores() {
    this.ver('pant', this.acabado === this.ejemplo.id ? 'Errores de un opositor de ejemplo. Los que falles tú se añaden aquí.' : 'Tus errores se suman a los del opositor de ejemplo.');
    await this.ctrl.errores();
    this.subir(this.$('tira'));
  }
  async verSimulacros() {
    this.ver('pant', 'Demo: simulacro corto, con las mismas reglas que el examen.');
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
    if (t.configuracion.modalidad === 'errores') this.hechos.add('errores');
    this.$('aviso').textContent = 'Al volver al inicio verás tu mapa actualizado y tus errores pendientes.';
    this.subir(this.$('tira'));
  }

  async paso(id) {
    const panel = this.$('panel').shadowRoot;
    if (id === 'medida') return this.subir(panel.querySelector('.crear'));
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
