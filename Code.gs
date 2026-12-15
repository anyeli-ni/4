/**
 * AMIGO SECRETO - Backend Google Apps Script
 * 1) Crea una hoja de cálculo vacía.
 * 2) Extensiones > Apps Script y pega este código.
 * 3) Ejecuta setup() una vez y autoriza los permisos.
 * 4) En Configuración del proyecto > Propiedades del script,
 *    agrega ADMIN_PASSWORD con una contraseña larga y única.
 */

const SHEET_NAME = "Respuestas";

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(["Nombre", "PIN", "Respuestas_JSON", "Última actualización"]);
    sh.setFrozenRows(1);
  }
  sh.getRange("A:D").setVerticalAlignment("middle");
  sh.autoResizeColumns(1, 4);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const body = JSON.parse((e.postData && e.postData.contents) || "{}");
    if (body.action === "adminLogin") {
      const expected = PropertiesService.getScriptProperties().getProperty("ADMIN_PASSWORD");
      const token = String(body.token || "");
      if (!expected || !constantTimeEquals(String(body.password || ""), expected) || token.length < 20) {
        return jsonOutput({ok:false,error:"No autorizado."});
      }
      CacheService.getScriptCache().put("admin_" + token, "ok", 600);
      return jsonOutput({ok:true});
    }
    if (body.action !== "save") return jsonOutput({ok:false,error:"Acción no válida."});
    const nombre = cleanName(body.nombre);
    const pin = String(body.pin || "");
    if (!nombre || !/^[0-9]{4,8}$/.test(pin)) {
      return jsonOutput({ok:false,error:"Nombre o clave no válidos."});
    }
    const respuestas = body.respuestas || {};
    lock.waitLock(15000);
    const sh = getSheet();
    const rows = sh.getDataRange().getValues();
    let foundRow = -1;
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0]).trim().toLocaleLowerCase() === nombre.toLocaleLowerCase()) {
        foundRow = i + 1; break;
      }
    }
    const now = new Date();
    if (foundRow > 0) {
      const existingPin = String(sh.getRange(foundRow, 2).getValue());
      if (existingPin !== pin) {
        lock.releaseLock();
        return jsonOutput({ok:false,error:"Ese nombre ya tiene una ficha. La clave no coincide."});
      }
      sh.getRange(foundRow, 3, 1, 2).setValues([[JSON.stringify(respuestas), now]]);
    } else {
      sh.appendRow([nombre, pin, JSON.stringify(respuestas), now]);
    }
    lock.releaseLock();
    return jsonOutput({ok:true});
  } catch (err) {
    try { lock.releaseLock(); } catch (_) {}
    return jsonOutput({ok:false,error:String(err.message || err)});
  }
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  const callback = String(p.callback || "");
  let result;
  try {
    if (p.action === "check") {
      const row = findParticipant(p.nombre);
      result = row && String(row.pin) === String(p.pin)
        ? {ok:true} : {ok:false,error:"No se pudo validar el guardado. Comprueba tu nombre y clave."};
    } else if (p.action === "admin") {
      const token = String(p.token || "");
      const validToken = token && CacheService.getScriptCache().get("admin_" + token) === "ok";
      if (!validToken) {
        result = {ok:false,error:"Tu sesión venció o no es válida. Ingresa nuevamente."};
      } else {
        const sh = getSheet();
        const values = sh.getDataRange().getValues();
        const participantes = values.slice(1).filter(r => r[0]).map(r => ({
          nombre:String(r[0]),
          respuestas:parseAnswers(r[2])
        }));
        result = {ok:true,participantes};
      }
    } else {
      result = {ok:false,error:"Solicitud no válida."};
    }
  } catch(err) { result = {ok:false,error:String(err.message || err)}; }

  const json = JSON.stringify(result).replace(/</g,"\\u003c");
  if (callback && /^[a-zA-Z0-9_$]+$/.test(callback)) {
    return ContentService.createTextOutput(callback + "(" + json + ");")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function getSheet() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sh) throw new Error("No existe la pestaña Respuestas. Ejecuta setup().");
  return sh;
}
function findParticipant(nombre) {
  const sh = getSheet();
  const rows = sh.getDataRange().getValues();
  const target = cleanName(nombre).toLocaleLowerCase();
  for (let i=1;i<rows.length;i++) {
    if (String(rows[i][0]).trim().toLocaleLowerCase() === target) {
      return {pin:rows[i][1]};
    }
  }
  return null;
}
function parseAnswers(value) {
  try { return JSON.parse(value || "{}"); } catch (_) { return {}; }
}
function cleanName(value) {
  return String(value || "").trim().replace(/\s+/g," ").slice(0,60);
}
function constantTimeEquals(a,b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i=0;i<a.length;i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
function jsonOutput(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
