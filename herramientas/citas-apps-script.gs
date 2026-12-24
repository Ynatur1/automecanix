// Agenda de citas de Automecanix (Google Apps Script "Citas Automecanix").
// Recibe las citas de automecanix.com, las guarda en la hoja "Citas Automecanix"
// y permite una sola cita por sucursal, fecha y hora. El aviso al negocio va por WhatsApp desde la página.
// Para liberar una hora: en la hoja, cambia "Estado" a Cancelada (o borra la fila).
// Este archivo es la copia del código; el que funciona es el publicado en script.google.com.
var MAX_PER_SLOT = 1;          // citas por sucursal a la misma hora
var MAX_PER_PHONE = 3;         // límite anti-abuso: citas por teléfono cada 6 horas
var SHEET_NAME = 'Citas';
var TZ = 'America/Costa_Rica';
var BRANCHES = ['San Sebastián', 'Rohrmoser', 'Ciudad Quesada', 'Aguas Zarcas', 'Liberia'];
var OPEN_MIN = 8 * 60, STEP_MIN = 30, MAX_DAYS = 60;   // igual que en index.html
var HEADERS = ['Registrada', 'Estado', 'Sucursal', 'Fecha', 'Hora', 'Termina', 'Servicios', 'Minutos', 'Nombre', 'Teléfono', 'Correo', 'Placa', 'Vehículo', 'Comentario', 'Clave'];

function getSheet_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('SHEET_ID'), ss = null;
  if (id) { try { ss = SpreadsheetApp.openById(id); } catch (e) { ss = null; } }
  if (!ss) {
    ss = SpreadsheetApp.create('Citas Automecanix');
    props.setProperty('SHEET_ID', ss.getId());
    var first = ss.getSheets()[0];
    first.setName(SHEET_NAME);
    first.getRange(1, 1, 1000, HEADERS.length).setNumberFormat('@');
    first.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold').setBackground('#001E47').setFontColor('#FFFFFF');
    first.setFrozenRows(1);
  }
  return ss.getSheetByName(SHEET_NAME) || ss.getSheets()[0];
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function clean_(v, max) {
  return String(v === undefined || v === null ? '' : v).replace(/[\u0000-\u001F]/g, ' ').trim().slice(0, max || 200);
}

function digits_(v) { return String(v).replace(/\D/g, ''); }

// Evita que un texto del cliente se guarde como fórmula en la hoja.
function cell_(v) { return /^[=+\-@]/.test(v) ? "'" + v : v; }

// Citas activas de una sucursal y fecha: [{ time, phone, plate }]
function bookings_(sh, branch, date) {
  var last = sh.getLastRow(), prefix = branch + '|' + date + '|';
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, HEADERS.length).getValues().filter(function (r) {
    return String(r[14]).indexOf(prefix) === 0 && !/^cancelad[ao]$/i.test(String(r[1]).trim());
  }).map(function (r) {
    return { time: Number(String(r[14]).slice(prefix.length)), phone: digits_(r[9]), plate: String(r[11]) };
  });
}

function validSlot_(date, time, minutes) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(time) || !(minutes > 0)) return false;
  var day = new Date(date + 'T12:00:00Z');
  if (isNaN(day.getTime())) return false;
  var now = new Date();
  var today = Utilities.formatDate(now, TZ, 'yyyy-MM-dd');
  var max = Utilities.formatDate(new Date(now.getTime() + MAX_DAYS * 86400000), TZ, 'yyyy-MM-dd');
  if (date < today || date > max) return false;
  if (date === today) {
    var hm = Utilities.formatDate(now, TZ, 'HH:mm').split(':');
    if (time <= Number(hm[0]) * 60 + Number(hm[1])) return false;
  }
  var dow = day.getUTCDay(), close = dow === 0 ? 0 : (dow === 6 ? 12 * 60 : 17 * 60);
  return time >= OPEN_MIN && (time - OPEN_MIN) % STEP_MIN === 0 && time + minutes <= close;
}

// GET ?action=busy&branch=Liberia&date=2026-12-09  ->  {"ok":true,"full":[540,570]}
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.action === 'busy' && p.branch && p.date) {
    var counts = {};
    bookings_(getSheet_(), clean_(p.branch, 40), clean_(p.date, 10)).forEach(function (b) { counts[b.time] = (counts[b.time] || 0) + 1; });
    return json_({ ok: true, full: Object.keys(counts).filter(function (t) { return counts[t] >= MAX_PER_SLOT; }).map(Number) });
  }
  return json_({ ok: true, service: 'Citas Automecanix' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();   // una reserva a la vez: dos personas no pueden tomar la misma hora
  try {
    lock.waitLock(20000);
    var d = JSON.parse(e.postData.contents);
    if (d._honey) return json_({ ok: true });
    var b = {
      name: clean_(d.name, 80), phone: clean_(d.phone, 30), plate: clean_(d.plate, 15).toUpperCase(),
      vehicle: clean_(d.vehicle, 80), notes: clean_(d.notes, 500), branch: clean_(d.branch, 40), date: clean_(d.date, 10),
      time: parseInt(d.time, 10), minutes: parseInt(d.minutes, 10),
      services: [].concat(d.services || []).map(function (s) { return clean_(s, 60); }).slice(0, 10).join(', '),
      dateText: clean_(d.dateText, 60), timeText: clean_(d.timeText, 20), endText: clean_(d.endText, 20)
    };
    var phone = digits_(b.phone);
    if (!b.name || phone.length < 8 || !b.plate || !b.vehicle || !b.services || !b.dateText || !b.timeText) return json_({ ok: false, error: 'missing' });
    if (BRANCHES.indexOf(b.branch) < 0 || !validSlot_(b.date, b.time, b.minutes)) return json_({ ok: false, error: 'invalid' });

    var sh = getSheet_();
    var same = bookings_(sh, b.branch, b.date).filter(function (x) { return x.time === b.time; });
    // Reintento de la misma persona (por ejemplo, se cortó la conexión): su cita ya está guardada.
    if (same.some(function (x) { return x.phone === phone && x.plate === b.plate; })) return json_({ ok: true });
    if (same.length >= MAX_PER_SLOT) return json_({ ok: false, error: 'full' });

    var cache = CacheService.getScriptCache(), ck = 't:' + phone, sent = parseInt(cache.get(ck) || '0', 10);
    if (sent >= MAX_PER_PHONE) return json_({ ok: false, error: 'limit' });

    var now = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm');
    sh.appendRow([now, 'Pendiente', b.branch, b.dateText, b.timeText, b.endText, b.services, String(b.minutes), b.name, b.phone,
      '', b.plate, b.vehicle, b.notes, b.branch + '|' + b.date + '|' + b.time].map(cell_));
    SpreadsheetApp.flush();                 // guardar antes de soltar el turno
    cache.put(ck, String(sent + 1), 21600);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: 'server' });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}
