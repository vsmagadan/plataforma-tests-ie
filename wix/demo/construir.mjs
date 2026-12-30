// Une las pantallas reales y la demo en un solo archivo para Wix, y crea la página suelta.
// Uso: node wix/demo/construir.mjs   (repetir si cambian las pantallas o las preguntas)
import { readFileSync, writeFileSync } from 'node:fs';
const wix = new URL('../', import.meta.url);
const leer = (r) => readFileSync(new URL(r, wix), 'utf8');
const preguntas = JSON.stringify(JSON.parse(leer('demo/preguntas.json')).map(({ id, ...q }, k) => ({ id: 'q' + k, ...q })), null, 1);
const js = `// GENERADO por wix/demo/construir.mjs. No editar a mano: cambiar los originales y volver a construir.
(() => {
${leer('public/custom-elements/panel-opositor.js')}
})();
${leer('public/custom-elements/pantallas-ie.js')}
(() => {
${leer('public/pantallas-controlador.js').replace('export function', 'function')}
${leer('demo/demo.js').replace('/*PREGUNTAS*/[]', () => preguntas)}
})();
`;
writeFileSync(new URL('public/custom-elements/demo-tests-ie.js', wix), js);
writeFileSync(new URL('preview/demo.html', wix), leer('demo/pagina.html').replace('/*DEMO*/', () => js));
