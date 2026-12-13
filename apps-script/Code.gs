/**
 * Previaje Villa Gesell — backend en Google Apps Script.
 * Guarda las inscripciones en una Google Sheet de tu Drive.
 *
 * 1) Cambiá la CLAVE de organizador acá abajo.
 * 2) Implementar > Nueva implementación > Aplicación web
 *    - Ejecutar como: Yo
 *    - Quién tiene acceso: Cualquier usuario
 * 3) Copiá la URL que termina en /exec y pegala en config.js de la página.
 */

const CLAVE = 'gesell2027';          // <- CAMBIALA: con esta se baja el Excel completo
const NOMBRE_PLANILLA = 'Previaje Villa Gesell - Inscripciones';
const COLUMNAS = ['NOMBRE', 'APELLIDO', 'DNI', 'COLEGIO', 'CURSO', 'NUMERO DE CONTRATO',
                  '¿Tiene alguna dieta especial?', 'Whatssap', 'FECHA DE CARGA'];

function hoja_() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty('SHEET_ID');
  let ss;
  if (id) {
    try { ss = SpreadsheetApp.openById(id); } catch (e) { ss = null; }
  }
  if (!ss) {
    ss = SpreadsheetApp.create(NOMBRE_PLANILLA);
    props.setProperty('SHEET_ID', ss.getId());
    const sh = ss.getSheets()[0];
    sh.setName('Inscriptos');
    sh.getRange(1, 1, 1, COLUMNAS.length).setValues([COLUMNAS]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return ss.getSheets()[0];
}

/** Ejecutala una vez desde el editor para crear la planilla y ver su link en el registro. */
function crearPlanilla() {
  const sh = hoja_();
  Logger.log('Planilla: ' + sh.getParent().getUrl());
}

function filas_() {
  const sh = hoja_();
  const n = sh.getLastRow();
  if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, COLUMNAS.length).getValues();
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

const limpio_ = (v, max) => String(v == null ? '' : v).replace(/^[=+\-@]+/, '').trim().slice(0, max || 80);

// GET ?accion=lista            -> lista pública: solo nombre, apellido y curso
// GET ?accion=excel&clave=...  -> todos los datos (solo con la clave)
function doGet(e) {
  const p = (e && e.parameter) || {};
  const filas = filas_();
  if (p.accion === 'excel') {
    if (p.clave !== CLAVE) return json_({ ok: false, error: 'Clave incorrecta' });
    return json_({ ok: true, columnas: COLUMNAS, filas: filas.map(f => f.map(v => v instanceof Date ? v.toISOString() : v)) });
  }
  const lista = filas.map(f => ({ nombre: f[0], apellido: f[1], curso: f[4] }));
  return json_({ ok: true, total: lista.length, lista });
}

// POST (cuerpo JSON como text/plain) -> alta o actualización por DNI
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents || '{}');
    if (d.web) return json_({ ok: true }); // trampa anti-bots (campo oculto)
    const dni = String(d.dni || '').replace(/\D/g, '');
    const fila = [
      limpio_(d.nombre), limpio_(d.apellido), dni, limpio_(d.colegio), limpio_(d.curso, 20),
      String(d.contrato || '').replace(/\D/g, ''), limpio_(d.dieta, 120),
      String(d.whatsapp || '').replace(/[^\d+]/g, ''), new Date()
    ];
    if (!fila[0] || !fila[1] || dni.length < 7 || dni.length > 9 || !fila[3] || !fila[4] || !fila[5] || !fila[7]) {
      return json_({ ok: false, error: 'Faltan datos o el DNI no es válido' });
    }
    const sh = hoja_();
    const dnis = filas_().map(f => String(f[2]));
    const i = dnis.indexOf(dni);
    if (i >= 0) {
      sh.getRange(i + 2, 1, 1, fila.length).setValues([fila]);
      return json_({ ok: true, actualizado: true });
    }
    sh.appendRow(fila);
    sh.getRange(sh.getLastRow(), 3).setNumberFormat('0');
    return json_({ ok: true, actualizado: false });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
