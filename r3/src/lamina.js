// [BORRADOR IA — EN REVISIÓN] · R3. Lámina de prueba: pdf-lib la crea en la página (sin datos de obra)
// y pdf.js la pinta. Prueba las dos librerías de PDF de la v1.
import { pdfjs, pdfLib } from "./libs.js";

export async function abrirLaminaPrueba(lienzo) {
  const PDFLib = await pdfLib();
  const doc = await PDFLib.PDFDocument.create();
  const pag = doc.addPage([841.89, 595.28]);   // A3 apaisado en puntos, la mitad
  pag.drawRectangle({ x: 20, y: 20, width: 801.89, height: 555.28, borderWidth: 2, borderColor: PDFLib.rgb(0, 0, 0) });
  pag.drawText("LAMINA DE PRUEBA R3", { x: 60, y: 520, size: 28 });
  const bytes = await doc.save();

  const lib = await pdfjs();
  const pdf = await lib.getDocument({ data: bytes }).promise;
  const p1 = await pdf.getPage(1);
  const vp = p1.getViewport({ scale: 1 });
  lienzo.width = vp.width; lienzo.height = vp.height; lienzo.hidden = false;
  await p1.render({ canvasContext: lienzo.getContext("2d"), viewport: vp }).promise;
  return { paginas: pdf.numPages, ancho: Math.round(vp.width), alto: Math.round(vp.height) };
}
