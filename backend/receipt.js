const PDFDocument = require("pdfkit");
const path = require("path");

const BURGUNDY = "#590B1A";
const GOLD = "#A77A37";
const INK = "#312126";
const MUTED = "#74666A";
const PALE = "#FBF6EE";

function safe(value) {
  return value === undefined || value === null || value === "" ? "-" : String(value);
}
function money(value) {
  const n = Number(value);
  return Number.isFinite(n) ? "INR " + n.toLocaleString("en-IN", {
    minimumFractionDigits: 2, maximumFractionDigits: 2
  }) : "-";
}
function shortId(value) {
  const s = safe(value);
  return s.length > 24 ? s.slice(-24) : s;
}

function stamp(doc, cx, cy) {
  doc.save();
  doc.translate(cx, cy).rotate(-12).opacity(0.72);
  doc.lineWidth(2.3).strokeColor(BURGUNDY).circle(0, 0, 64).stroke();
  doc.lineWidth(0.8).circle(0, 0, 58).stroke();
  doc.lineWidth(0.7).moveTo(-45, -19).lineTo(45, -19).stroke();
  doc.moveTo(-45, 21).lineTo(45, 21).stroke();
  doc.fillColor(BURGUNDY).font("Helvetica-Bold").fontSize(9)
    .text("THE LOVE LATE CAFE", -53, -39, { width: 106, align: "center", lineBreak: false });
  doc.fontSize(13).text("SEAT", -50, -13, { width: 100, align: "center", lineBreak: false });
  doc.text("CONFIRMED", -53, 2, { width: 106, align: "center", lineBreak: false });
  doc.fontSize(8).text("BOOKING APPROVED", -54, 28, { width: 108, align: "center", lineBreak: false });
  doc.restore();
}

function receipt(b) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 45, info: {
      Title: "Booking Confirmation Receipt",
      Author: "The Love Late Cafe"
    }});
    const chunks = [];
    doc.on("data", c => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const w = doc.page.width;
    const right = w - 45;
    const content = right - 45;
    const id = safe(b._id);
    const logo = path.join(__dirname, "cafe-logo.jpg");

    doc.rect(0, 0, w, 8).fill(BURGUNDY);
    doc.rect(45, 34, 78, 78).fill(PALE);
    try { doc.image(logo, 45, 34, { fit: [78, 78], align: "center", valign: "center" }); }
    catch (_) { /* The document still renders if the logo is missing. */ }

    doc.fillColor(BURGUNDY).font("Helvetica-Bold").fontSize(21)
      .text("THE LOVE LATE CAFE", 136, 42, { width: 240 });
    doc.fillColor(MUTED).font("Helvetica").fontSize(10)
      .text("BOOKING CONFIRMATION", 136, 73, { width: 240 });
    doc.fillColor(GOLD).font("Helvetica-Bold").fontSize(13)
      .text("PAYMENT RECEIPT", 360, 47, { width: right - 360, align: "right" });
    doc.fillColor(MUTED).font("Helvetica").fontSize(8)
      .text("Ref: " + shortId(id), 340, 73, { width: right - 340, align: "right" });

    doc.strokeColor(GOLD).lineWidth(0.8).moveTo(45, 130).lineTo(right, 130).stroke();
    doc.fillColor(INK).font("Helvetica-Bold").fontSize(17)
      .text("Your table is reserved", 45, 150);
    doc.fillColor(MUTED).font("Helvetica").fontSize(10)
      .text("Thank you for choosing The Love Late Cafe.", 45, 177);

    function field(label, value, x, y, width) {
      doc.fillColor(MUTED).font("Helvetica-Bold").fontSize(8)
        .text(label, x, y, { width, lineBreak: false });
      doc.fillColor(INK).font("Helvetica").fontSize(11)
        .text(safe(value), x, y + 15, { width, height: 30, ellipsis: true });
    }
    doc.roundedRect(45, 211, content, 112, 8).fill(PALE);
    field("GUEST NAME", b.name, 59, 226, 230);
    field("TABLE NUMBER", b.tableId, 300, 226, 235);
    field("BOOKING DATE", b.date, 59, 277, 230);
    field("BOOKING TIME", b.time, 300, 277, 235);

    doc.fillColor(BURGUNDY).font("Helvetica-Bold").fontSize(12)
      .text("PAYMENT DETAILS", 45, 348);
    doc.strokeColor("#E8DCCE").lineWidth(0.6).moveTo(45, 369).lineTo(right, 369).stroke();
    field("BOOKING STATUS", b.status, 45, 385, 230);
    field("PAYMENT STATUS", b.paymentStatus, 300, 385, 235);
    field("DEMO TRANSACTION ID", b.demoTransactionId, 45, 440, content);

    doc.roundedRect(45, 490, content, 51, 6).fill(BURGUNDY);
    doc.fillColor("#FFFFFF").font("Helvetica-Bold").fontSize(12)
      .text("BOOKING AMOUNT", 59, 508, { width: 230 });
    doc.fillColor("#FFFFFF").font("Helvetica-Bold").fontSize(15)
      .text(money(b.finalPrice), 300, 505, { width: right - 314, align: "right" });

    stamp(doc, right - 78, 640);
    doc.fillColor(INK).font("Helvetica-Bold").fontSize(11)
      .text("Thank you for your reservation!", 45, 600, { width: 320 });
    doc.fillColor(MUTED).font("Helvetica").fontSize(9)
      .text("Please show this receipt when you arrive.", 45, 621, { width: 300 });

    doc.strokeColor("#E8DCCE").lineWidth(0.6).moveTo(45, 718).lineTo(right, 718).stroke();
    doc.fillColor(MUTED).font("Helvetica").fontSize(8)
      .text("DEMO PAYMENT RECEIPT - NOT A TAX INVOICE", 45, 733, { width: content, align: "center" });
    doc.fillColor(GOLD).font("Helvetica").fontSize(9)
      .text("THE LOVE LATE CAFE", 45, 750, { width: content, align: "center" });
    doc.end();
  });
}

module.exports = receipt;
