/**
 * RAMGOLD FITNESS — HR Inquiry Google Sheet Connector
 * ---------------------------------------------------
 * Setup Steps for HR / Admin:
 * 1. Create a Google Sheet named "RAMGOLD HR Inquiries" (e.g. sheet.new).
 * 2. Click Extensions -> Apps Script, delete any default code, and paste this script.
 * 3. Click Deploy -> New deployment -> Select type: "Web app".
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Authorize & copy the Web App URL (ends with /exec).
 * 5. Paste that URL into `DATA.booking.googleSheetUrl` in `js/data.js`
 *    (or click "Connect Google Sheet" directly on the website form).
 */

var HEADERS = [
  "Timestamp",
  "Inquiry Type",
  "Full Name",
  "Phone Number",
  "Age",
  "Height",
  "Weight (kg)",
  "Preferred Plan",
  "Attached Package",
  "HR Status"
];

function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
    }

    var raw = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
    var data = JSON.parse(raw);

    sheet.appendRow([
      data.timestamp || new Date().toISOString(),
      data.modeLabel || "Interested for Admission",
      data.name || "",
      data.phone || "",
      data.age || "",
      data.height || "",
      data.weight || "",
      data.plan || "",
      data.attachedPackage || "",
      "New"
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, row: sheet.getLastRow() }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, service: "RAMGOLD HR Sheet Webhook Ready" }))
    .setMimeType(ContentService.MimeType.JSON);
}
