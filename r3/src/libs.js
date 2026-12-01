// [BORRADOR IA — EN REVISIÓN] · R3. Carga perezosa de las librerías de la v1 (scripts clásicos que dejan
// una variable global) desde módulos ES. Cada una se pide solo cuando hace falta: en el móvil, three.js
// y el lector IFC no se descargan nunca.
const pendientes = new Map();

// Se recuerda por URL, no por la variable global: OrbitControls se cuelga de THREE, que ya existe.
function scriptClasico(url, global) {
  if (!pendientes.has(url)) {
    pendientes.set(url, new Promise((ok, mal) => {
      const s = document.createElement("script");
      s.src = url;
      s.onload = () => (window[global] ? ok(window[global]) : mal(new Error(url + " no ha dejado " + global)));
      s.onerror = () => { pendientes.delete(url); mal(new Error("No se ha podido cargar " + url)); };
      document.head.appendChild(s);
    }));
  }
  return pendientes.get(url);
}

const base = new URL("../lib/", import.meta.url).href;

export async function pdfjs() {
  const lib = await scriptClasico(base + "pdf.min.js", "pdfjsLib");
  lib.GlobalWorkerOptions.workerSrc = base + "pdf.worker.min.js";   // archivo real: lo guarda el trabajador de servicio
  return lib;
}

export function pdfLib() { return scriptClasico(base + "pdf-lib.min.js", "PDFLib"); }

export async function three() {
  const THREE = await scriptClasico(base + "three.min.js", "THREE");
  await scriptClasico(base + "three-orbitcontrols.js", "THREE");
  if (!THREE.OrbitControls) throw new Error("No ha cargado OrbitControls");
  return THREE;
}

// Lector IFC: trabajador clásico que importa los dos archivos de la v1 sin cambiarlos.
let ifc = null;
export function lectorIfc() {
  if (ifc) return ifc;
  ifc = Promise.all([fetch(base + "web-ifc.wasm").then(r => { if (!r.ok) throw new Error("web-ifc.wasm " + r.status); return r.arrayBuffer(); })])
    .then(([wasm]) => new Promise((ok, mal) => {
      const w = new Worker(base + "ifc-arranque.js");
      let rid = 0; const espera = {};
      w.onmessage = e => {
        const m = e.data;
        if (m.cmd === "ready") return ok({ cargar(buffer) { return new Promise((a, b) => { const id = ++rid; espera[id] = { a, b }; w.postMessage({ cmd: "load", rid: id, buffer }, [buffer]); }); } });
        if (m.cmd === "error" && m.rid === undefined) return mal(new Error(m.message));
        if (m.rid !== undefined && espera[m.rid]) { const p = espera[m.rid]; delete espera[m.rid]; m.cmd === "error" ? p.b(new Error(m.message)) : p.a(m); }
      };
      w.onerror = e => mal(new Error("trabajador IFC: " + e.message));
      w.postMessage({ cmd: "init", wasm }, [wasm]);
    }));
  return ifc;
}
