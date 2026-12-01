// [BORRADOR IA — EN REVISIÓN] · R3. Lógica pura de ejemplo, sin DOM: el mismo archivo se usa en el
// navegador y en las pruebas de Node, sin compilar.

// Suma n días laborables (lunes a viernes, sin festivos) a una fecha 'AAAA-MM-DD'. Devuelve 'AAAA-MM-DD'.
export function sumarLaborables(inicio, n, festivos = new Set()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(inicio)) throw new Error("fecha no válida: " + inicio);
  if (!Number.isInteger(n) || n < 0) throw new Error("días no válidos: " + n);
  const d = new Date(inicio + "T12:00:00Z");
  let quedan = n;
  while (quedan > 0) {
    d.setUTCDate(d.getUTCDate() + 1);
    const dia = d.getUTCDay(), iso = d.toISOString().slice(0, 10);
    if (dia !== 0 && dia !== 6 && !festivos.has(iso)) quedan--;
  }
  return d.toISOString().slice(0, 10);
}
