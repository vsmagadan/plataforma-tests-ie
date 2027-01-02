// Une las pantallas reales y la demo en un solo archivo para Wix, y crea la página suelta.
// Uso: node wix/demo/construir.mjs   (repetir si cambian las pantallas o las preguntas)
import { readFileSync, writeFileSync } from 'node:fs';
const wix = new URL('../', import.meta.url);
const leer = (r) => readFileSync(new URL(r, wix), 'utf8');
const preguntas = JSON.stringify(JSON.parse(leer('demo/preguntas.json')).map(({ id, ...q }, k) => ({ id: 'q' + k, ...q })), null, 1);
// La demo registra las pantallas con otra etiqueta: Wix no recarga al cambiar de página, y así
// no se mezclan con las de /test y /simulacros.
const con = (codigo, etiqueta, otra) => {
  const n = codigo.split(`'${etiqueta}'`).length - 1;
  if (n !== 2) throw new Error(`Se esperaban 2 usos de '${etiqueta}' y hay ${n}`);
  return codigo.split(`'${etiqueta}'`).join(`'${otra}'`);
};
const js = `// GENERADO por wix/demo/construir.mjs. No editar a mano: cambiar los originales y volver a construir.
// El almacén del navegador se sustituye por uno en memoria: al cerrar la página no queda nada.
((localStorage) => {
(() => {
${con(leer('public/custom-elements/panel-opositor.js'), 'panel-opositor', 'demo-panel-base')}
})();
(() => {
${con(leer('public/custom-elements/pantallas-ie.js'), 'pantallas-ie', 'demo-pantallas-base')}
})();
(() => {
${leer('public/enlaces-boe.js').replace('export function', 'function')}
${leer('public/pantallas-controlador.js').replace(/^import .*enlaces-boe.*$/m, '').replace('export function', 'function')}
${leer('demo/demo.js').replace('/*PREGUNTAS*/[]', () => preguntas).replace('/*VIDEO*/{}', () => JSON.stringify(JSON.parse(leer('demo/video.json'))))}
})();
})((() => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); } };
})());
`;
writeFileSync(new URL('public/custom-elements/demo-tests-ie.js', wix), js);
writeFileSync(new URL('preview/demo.html', wix), leer('demo/pagina.html').replace('/*DEMO*/', () => js));
