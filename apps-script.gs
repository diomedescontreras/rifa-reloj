/**
 * Backend gratuito de la rifa (Google Sheets + Apps Script).
 * Hoja "Rifa": Numero | Nombre | Telefono | Direccion | Fecha | Estado
 *
 * ⚠️ CAMBIA ESTA CLAVE antes de implementar. Es la contraseña de tu panel (admin.html).
 *    No la compartas. Este archivo en GitHub NO tiene tu clave real.
 */
const CLAVE = 'CAMBIA-ESTA-CLAVE';
const HOJA = 'Rifa';

function hoja_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(HOJA);
  if (!sh) {
    sh = ss.insertSheet(HOJA);
    sh.appendRow(['Numero', 'Nombre', 'Telefono', 'Direccion', 'Fecha', 'Estado']);
    sh.setFrozenRows(1);
  }
  return sh;
}

// Filas activas (sin liberados), con su número de fila en la hoja
function filas_() {
  const v = hoja_().getDataRange().getValues();
  const out = [];
  for (let i = 1; i < v.length; i++) {
    const f = v[i];
    if (f[0] === '' || f[0] === null) continue;
    const estado = String(f[5]).trim().toLowerCase();
    if (estado === 'liberado') continue;
    out.push({
      fila: i + 1, numero: Number(f[0]), nombre: String(f[1]), telefono: String(f[2]),
      direccion: String(f[3]), fecha: f[4] instanceof Date ? f[4].toISOString() : String(f[4]),
      pagado: estado === 'pagado'
    });
  }
  return out;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function esAdmin_(clave) {
  return CLAVE !== 'CAMBIA-ESTA-CLAVE' && String(clave) === CLAVE;
}

// Público: solo dice qué números están ocupados (sin datos ni estado de pago)
function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.clave !== undefined) {
    if (!esAdmin_(p.clave)) return json_({ ok: false, error: 'clave' });
    return json_({ ok: true, filas: filas_() });
  }
  return json_({ ok: true, ocupados: filas_().map(f => f.numero) });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents);

    // Acciones del panel de administración
    if (d.accion) {
      if (!esAdmin_(d.clave)) return json_({ ok: false, error: 'clave' });
      const n = Number(d.numero);
      const f = filas_().find(x => x.numero === n);
      if (!f) return json_({ ok: false, error: 'No existe' });
      const sh = hoja_();
      if (d.accion === 'pagar') sh.getRange(f.fila, 6).setValue('Pagado');
      else if (d.accion === 'pendiente') sh.getRange(f.fila, 6).setValue('Apartado');
      else if (d.accion === 'liberar') sh.getRange(f.fila, 6).setValue('Liberado');
      return json_({ ok: true });
    }

    // Apartar números (público)
    const lista = [...new Set((d.numeros || [d.numero]).map(Number))];
    const nombre = String(d.nombre || '').trim().slice(0, 100);
    const tel = String(d.telefono || '').trim().slice(0, 30);
    const dir = String(d.direccion || '').trim().slice(0, 200) || 'Sin dirección';
    const validos = lista.length > 0 && lista.length <= 20 && lista.every(n => Number.isInteger(n) && n >= 0 && n <= 99);
    if (!validos || !nombre || !tel) return json_({ ok: false, error: 'Datos incompletos' });
    const tomados = new Set(filas_().map(f => f.numero));
    const ocupados = lista.filter(n => tomados.has(n));
    if (ocupados.length) return json_({ ok: false, error: 'ocupado', ocupados: ocupados });
    const sh = hoja_(), fecha = new Date();
    lista.forEach(n => sh.appendRow([n, nombre, "'" + tel, dir, fecha, 'Apartado']));
    return json_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}
