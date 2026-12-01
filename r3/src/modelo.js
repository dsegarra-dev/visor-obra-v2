// [BORRADOR IA — EN REVISIÓN] · R3. Modelo de prueba: un IFC sintético (un muro) leído por el trabajador
// IFC de la v1 y pintado con three.js r128.
import { three, lectorIfc } from "./libs.js";

export async function abrirModeloPrueba(contenedor) {
  const [THREE, lector, buffer] = await Promise.all([three(), lectorIfc(),
    fetch(new URL("../prueba/muro.ifc", import.meta.url)).then(r => r.arrayBuffer())]);
  const m = await lector.cargar(buffer);

  contenedor.hidden = false;
  const ancho = contenedor.clientWidth, alto = contenedor.clientHeight;
  const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(50, ancho / alto, 0.1, 1000);
  const render = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  render.setSize(ancho, alto); render.setClearColor(0xffffff);
  contenedor.replaceChildren(render.domElement);
  escena.add(new THREE.HemisphereLight(0xffffff, 0x888888, 1));
  let triangulos = 0;
  for (const p of m.parts) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(p.pos, 3));
    g.setAttribute("normal", new THREE.BufferAttribute(p.nor, 3));
    g.setIndex(new THREE.BufferAttribute(p.idx, 1));
    triangulos += p.idx.length / 3;
    escena.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: new THREE.Color(p.color[0], p.color[1], p.color[2]) })));
  }
  const caja = new THREE.Box3().setFromObject(escena), centro = caja.getCenter(new THREE.Vector3());
  camara.position.set(centro.x + 6, centro.y + 5, centro.z + 6);
  const controles = new THREE.OrbitControls(camara, render.domElement);
  controles.target.copy(centro); controles.update();
  render.render(escena, camara);
  return { elementos: m.ids.length, tipos: m.types, marcas: m.tags, plantas: m.storeyOrder, triangulos };
}
