/**
 * Discgolfi äpp: Google Sheetsi pool.
 *
 * Leht "Ringid": üks rida = üks ring.
 * Leht "Korvid": üks rida = üks korv. Siit on kõige mugavam analüüsida.
 *
 * Leht "Visked": üks rida = üks vise. Puttide jaoks filtreeri veerg Liik = Putt.
 *
 * Kettad loetakse tabelist "Discgolfi kettad", lehelt "Kettad" (kõik read).
 */
const KETASTE_TABEL_ID = '1JqaArlN-pdE1fltkeweGOpELlDFrremhuEGvJK7EfLg';

const PAIS = {
  Ringid: ['Ringi ID', 'Kuupäev', 'Algus', 'Rada', 'Korve', 'Skoor', 'Pari suhtes', 'Draivid %', 'Shankid', 'Birdie %',
    'Scramble %', 'BUE %', 'GRH %', 'OCP', 'ICP sees', 'ICP kokku', 'IBP', 'Karistused',
    'Nagu plaanis %', 'Allikas'],
  Korvid: ['Ringi ID', 'Kuupäev', 'Rada', 'Jrk', 'Korv', 'Par', 'Meetrid', 'Käsi', 'Viske kuju', 'Ketta ID', 'Ketas', 'Plastik', 'Värv',
    'Draivi %', 'Lähenemised', 'Putid 3-10 m', 'Putid alla 3 m', 'Karistus', 'Skoor', 'Pari suhtes', 'Tulemus',
    'BUE', 'GRH', 'OCP', 'ICP sees', 'ICP kokku', 'IBP', 'Scramble',
    'Kalle', 'Viske hinnang', 'Tabas puud', 'Draiv maandus', 'Draiv korvist m', 'Draiv suund', 'Tuul', 'Lisakaristus', 'Allikas',
    // Vead: 1 = juhtus, 0 = ei juhtunud, tühi = vise on hindamata
    'Liiga lahja', 'Liiga kange', 'Liiga hyzer', 'Liiga anny', 'Liiga lühike', 'Liiga pikk', 'Liiga madal', 'Nose up',
    'No commitment', 'Shank', 'Liiga vasakule', 'Liiga paremale', 'Draiv pikkus m'],
  Visked: ['Ringi ID', 'Kuupäev', 'Rada', 'Korv', 'Vise', 'Liik', 'Kust', 'Kuhu', 'Korvist m', 'Suund', 'Pikalt m', 'Paremale m',
    'Tabas puud', 'Karistus', 'Korvi punkt', 'Allikas',
    // Ainult rajakaardiga radadel. Koordinaadid on meetrites korvist: x paremale, y tiist korvi poole
    'Juhtum', 'Viske pikkus m', 'Maandus x', 'Maandus y', 'Puu x', 'Puu y', 'Jätkab x', 'Jätkab y']
};
// Äpi esimeses versioonis oli veerge vähem. Selliseid ridu võtame ka vastu.
const VANA_LAIUS = { Ringid: 18, Korvid: 28, Visked: 16 };

/** Käivita pärast koodi vahetamist. Loob puuduvad lehed ja veerud, olemasolevaid andmeid ei kustuta. */
function seadista() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(PAIS).forEach(nimi => {
    const leht = ss.getSheetByName(nimi) || ss.insertSheet(nimi);
    const n = PAIS[nimi].length;
    if (leht.getMaxColumns() < n) leht.insertColumnsAfter(leht.getMaxColumns(), n - leht.getMaxColumns());
    vanadVeerud_(leht, nimi);
    leht.getRange(1, 1, 1, n).setValues([PAIS[nimi]]).setFontWeight('bold');
    leht.setFrozenRows(1);
    leht.getRange(2, 2, leht.getMaxRows() - 1, 1).setNumberFormat('dd.mm.yyyy');
    // Varem salvestatud ringid tulid kõik äpist
    const read = leht.getLastRow() - 1;
    if (read > 0) {
      const v = leht.getRange(2, PAIS[nimi].indexOf('Allikas') + 1, read, 1), a = v.getValues();
      if (a.some(r => r[0] === '')) v.setValues(a.map(r => [r[0] === '' ? 'Äpp' : r[0]]));
    }
  });
  taidaVead_(leht_('Korvid'));
  const k = loeKettad_();
  Logger.log('Valmis. Kettaid leitud: ' + k.length);
}

/** Kui mõnes lisaveerus on teise pealkirjaga andmed, tühjendab selle veeru, et väärtused ei jääks vale pealkirja alla. */
function vanadVeerud_(leht, nimi) {
  const read = leht.getLastRow(), uued = PAIS[nimi];
  if (read < 1) return;
  leht.getRange(1, 1, 1, uued.length).getValues()[0].forEach((p, i) => {
    if (i < VANA_LAIUS[nimi] || p === '' || p === uued[i]) return;
    leht.getRange(1, i + 1, read, 1).setValues(Array.from({ length: read }, () => ['']));
  });
}

/** Versioonis 2 oli viske hinnang ainult tekstina. Täidab selle järgi vigade veerud. */
function taidaVead_(leht) {
  const read = leht.getLastRow() - 1, P = PAIS.Korvid, h = P.indexOf('Viske hinnang'), v = P.indexOf('Liiga lahja'), n = 12;
  if (read < 1) return;
  const hinnang = leht.getRange(2, h + 1, read, 1).getValues(), ala = leht.getRange(2, v + 1, read, n), a = ala.getValues();
  ala.setValues(a.map((r, i) => {
    const t = String(hinnang[i][0]);
    return !t || r.some(x => x !== '') ? r : P.slice(v, v + n).map(x => t.split(', ').indexOf(x) < 0 ? 0 : 1);
  }));
}

/** Ainult kontrolliks: kui avad aadressi brauseris, näed, et see töötab. */
function doGet() {
  return ContentService.createTextOutput('Discgolfi äpi ühendus töötab. Kopeeri see aadress äppi.');
}

/** Kõik äpi päringud tulevad siia. */
function doPost(e) {
  let vastus;
  try {
    const p = JSON.parse(e.postData.contents);
    if (p.fn === 'ring') vastus = salvestaRing_(p);
    else if (p.fn === 'lae') vastus = lae_(p);
    else throw new Error('Tundmatu käsk');
  } catch (err) {
    vastus = { ok: false, viga: String(err && err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(vastus)).setMimeType(ContentService.MimeType.JSON);
}

/** p = {id, ring:[...], korvid:[[...], ...], visked:[[...], ...]} veerud samas järjekorras nagu PAIS */
function salvestaRing_(p) {
  const id = String(p.id || '');
  if (!/^R\d{10,}$/.test(id)) throw new Error('Vigane ringi ID');
  const ring = read_('Ringid', id, [p.ring]), korvid = read_('Korvid', id, p.korvid), visked = read_('Visked', id, p.visked || []);
  if (!korvid.length || korvid.length > 36 || visked.length > 1000) throw new Error('Vigane ridade arv');
  const lukk = LockService.getScriptLock();
  lukk.waitLock(20000);
  try {
    // Sama ringi teist korda saatmine asendab vanad read, duplikaate ei teki
    kirjuta_('Korvid', id, korvid);
    kirjuta_('Visked', id, visked);
    kirjuta_('Ringid', id, ring); // viimasena: kui see rida on olemas, on ka ülejäänud olemas
    SpreadsheetApp.flush();
  } finally { lukk.releaseLock(); }
  return { ok: true };
}

/** Kettad ja soovi korral ka ajalugu (uue telefoni jaoks). */
function lae_(p) {
  const v = { ok: true };
  Object.keys(PAIS).forEach(leht_);
  try { v.kettad = loeKettad_(); } catch (e) { v.kettadViga = String(e.message || e); }
  if (p.ajalugu) { v.korvid = loeLeht_('Korvid'); v.visked = loeLeht_('Visked'); }
  return v;
}

/** Kontrollib ridu. Äpi vanemast versioonist tulnud lühemale reale lisab tühjad lahtrid. */
function read_(nimi, id, read) {
  const n = PAIS[nimi].length;
  if (!Array.isArray(read) || read.some(r => !Array.isArray(r) || r.length > n || r.length < VANA_LAIUS[nimi] || r[0] !== id)) throw new Error('Vigased read: ' + nimi);
  return read.map(r => r.concat(Array(n - r.length).fill('')));
}

function kirjuta_(nimi, id, read) {
  const leht = leht_(nimi), n = leht.getLastRow() - 1;
  if (n > 0) {
    const idd = leht.getRange(2, 1, n, 1).getValues();
    for (let i = n - 1; i >= 0; i--) if (String(idd[i][0]) === id) leht.deleteRow(i + 2);
  }
  if (!read.length) return;
  const algus = leht.getLastRow() + 1, viimane = algus + read.length - 1;
  if (leht.getMaxRows() < viimane) leht.insertRowsAfter(leht.getMaxRows(), viimane - leht.getMaxRows());
  leht.getRange(algus, 1, read.length, read[0].length).setValues(read.map(r => r.map(puhas_)));
}

/** Tekst ei tohi tabelis valemiks muutuda. */
function puhas_(x) {
  if (x === null || x === undefined) return '';
  if (typeof x === 'number' || typeof x === 'boolean') return x;
  return String(x).slice(0, 200).replace(/^[=+@-]+/, '');
}

function loeKettad_() {
  const leht = SpreadsheetApp.openById(KETASTE_TABEL_ID).getSheetByName('Kettad');
  if (!leht) throw new Error('Ketaste tabelis puudub leht "Kettad"');
  const a = leht.getDataRange().getValues(), h = a[0].map(x => String(x).trim());
  const v = n => { const i = h.indexOf(n); if (i < 0) throw new Error('Ketaste tabelis puudub veerg "' + n + '"'); return i; };
  const TY = v('Tüüp'), T = v('Tootja'), M = v('Mudel'), P = v('Plastik'), C = v('Värv'), L = ['Speed', 'Glide', 'Turn', 'Fade'].map(v);
  const s = x => String(x).trim(), olemas = {};
  return a.slice(1).filter(r => s(r[M])).map(r => ({
    id: [r[T], r[M], r[P], r[C]].map(s).join('|'), t: s(r[TY]), o: s(r[T]), m: s(r[M]), p: s(r[P]), v: s(r[C]), l: L.map(i => Number(r[i]) || 0)
  })).filter(k => olemas[k.id] ? false : (olemas[k.id] = true));
}

function loeLeht_(nimi) {
  const leht = leht_(nimi), n = leht.getLastRow() - 1;
  if (n < 1) return [];
  const tz = SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone();
  return leht.getRange(2, 1, n, PAIS[nimi].length).getValues().map(r => r.map(x =>
    Object.prototype.toString.call(x) === '[object Date]' ? Utilities.formatDate(x, tz, 'yyyy-MM-dd') : x));
}

function leht_(nimi) {
  const l = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(nimi);
  if (!l) throw new Error('Leht "' + nimi + '" puudub. Käivita Apps Scriptis funktsioon seadista.');
  return l;
}
