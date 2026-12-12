/**
 * Backend gratuito de la rifa (Google Sheets + Apps Script).
 * Hoja "Rifa" con columnas: Numero | Nombre | Telefono | Direccion | Fecha | Estado
 * Estado: "Apartado" (al escoger), "Pagado" (lo cambias tú al recibir el pago).
 * Para liberar un número que no pagaron: borra la fila completa.
 * La página pública SOLO recibe número y estado, nunca los datos personales.
 */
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

function estados_() {
  const filas = hoja_().getDataRange().getValues().slice(1);
  const out = {};
  filas.forEach(f => {
    if (f[0] === '' || f[0] === null) return;
    const n = Number(f[0]);
    const e = String(f[5]).trim().toLowerCase();
    if (e === 'liberado') return;
    out[n] = e === 'pagado' ? 'pagado' : 'apartado';
  });
  return out;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return json_({ ok: true, estados: estados_() });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents);
    const lista = [...new Set((d.numeros || [d.numero]).map(Number))];
    const nombre = String(d.nombre || '').trim().slice(0, 100);
    const tel = String(d.telefono || '').trim().slice(0, 30);
    const dir = String(d.direccion || '').trim().slice(0, 200);
    const validos = lista.length > 0 && lista.length <= 20 && lista.every(n => Number.isInteger(n) && n >= 0 && n <= 99);
    if (!validos || !nombre || !tel || !dir) return json_({ ok: false, error: 'Datos incompletos' });
    const est = estados_();
    const ocupados = lista.filter(n => est[n]);
    if (ocupados.length) return json_({ ok: false, error: 'ocupado', ocupados: ocupados });
    const sh = hoja_(), fecha = new Date();
    lista.forEach(n => sh.appendRow([n, nombre, "'" + tel, dir, fecha, 'Apartado']));
    return json_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}
