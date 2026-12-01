// [BORRADOR IA — EN REVISIÓN] · R3. Punto de entrada. Solo importa lo que hace falta para arrancar;
// la lámina y el modelo se importan al pulsar (import() dinámico).
import { sumarLaborables } from "./fechas.js";

const $ = id => document.getElementById(id);
const t = () => (performance.now() / 1000).toFixed(2).replace(".", ",") + " s";
const linea = txt => { $("estado").textContent += "\n" + txt; };

const esMovil = Math.min(screen.width, screen.height) < 600;
$("estado").textContent = `Listo en ${t()} · ${esMovil ? "móvil" : "ordenador o tablet"} · plazo de prueba: ${sumarLaborables("2026-12-04", 3, new Set(["2026-12-08"]))}`;
window.R3 = { listo: performance.now() };

if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
  navigator.serviceWorker.register("sw.js", { scope: "./" }).then(() => navigator.serviceWorker.ready).then(() => { window.R3.sw = true; });
}

$("btnLamina").addEventListener("click", async () => {
  const t0 = performance.now();
  try {
    const { abrirLaminaPrueba } = await import("./lamina.js");
    const r = await abrirLaminaPrueba($("lienzo"));
    window.R3.lamina = { ...r, ms: Math.round(performance.now() - t0) };
    linea(`Lámina: ${r.paginas} página, ${r.ancho}×${r.alto} px, en ${window.R3.lamina.ms} ms`);
  } catch (e) { window.R3.lamina = { error: e.message }; linea("Lámina: ERROR " + e.message); }
});

$("btnCopiar").addEventListener("click", () => {
  const modo = matchMedia("(display-mode: standalone)").matches || navigator.standalone ? "app instalada" : "navegador";
  const controla = navigator.serviceWorker && navigator.serviceWorker.controller ? "trabajador de servicio" : "red";
  const txt = JSON.stringify({ hora: new Date().toLocaleString("es-ES"), modo, sirve: controla, ua: navigator.userAgent,
    listoMs: Math.round(window.R3.listo), lamina: window.R3.lamina, modelo: window.R3.modelo }, null, 1);
  (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => linea("Medidas copiadas."), () => prompt("Copia esto:", txt));
});

$("btnModelo").addEventListener("click", async () => {
  if (esMovil) { linea("Modelo: en el móvil no se carga nunca"); window.R3.modelo = { bloqueado: true }; return; }
  const t0 = performance.now();
  try {
    const { abrirModeloPrueba } = await import("./modelo.js");
    const r = await abrirModeloPrueba($("vista3d"));
    window.R3.modelo = { ...r, ms: Math.round(performance.now() - t0) };
    linea(`Modelo: ${r.elementos} elemento (${r.tipos.join(", ")}, marca ${r.marcas.join(", ")}), planta ${r.plantas.join(", ")}, ${r.triangulos} triángulos, en ${window.R3.modelo.ms} ms`);
  } catch (e) { window.R3.modelo = { error: e.message }; linea("Modelo: ERROR " + e.message); }
});
