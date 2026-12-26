const nodemailer = require('nodemailer');
const crypto = require('node:crypto');

// Import new professional PDF receipt
const receipt = require('./receipt');

const configured = () => Boolean(
  process.env.SMTP_HOST &&
  process.env.SMTP_PORT &&
  process.env.SMTP_USER &&
  process.env.SMTP_PASS &&
  process.env.MAIL_FROM &&
  process.env.RECEIPT_SECRET
);

function token(id) {
  return crypto
    .createHmac('sha256', process.env.RECEIPT_SECRET)
    .update(String(id))
    .digest('hex');
}

function verify(id, value) {
  const expected = Buffer.from(token(id));
  const actual = Buffer.from(value || '');

  return (
    expected.length === actual.length &&
    crypto.timingSafeEqual(expected, actual)
  );
}

async function send(b) {
  if (!configured()) {
    throw Error('Email is not configured. Check backend/.env.');
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),

    secure: Number(process.env.SMTP_PORT) === 465,
    requireTLS: Number(process.env.SMTP_PORT) === 587,

    family: 4,
    dnsTimeout: 30000,
    connectionTimeout: 30000,
    greetingTimeout: 30000,
    socketTimeout: 60000,

    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  const pdf = await receipt(b);

  await transporter.sendMail({
    from: process.env.MAIL_FROM,

    to: b.email,

    subject:
      `Reservation Confirmed | The Love Late Cafe - ${b._id}`,

    text: `Hello ${b.name},

Thank you for choosing The Love Late Cafe!

We are delighted to confirm your table reservation.

-----------------------------------
BOOKING CONFIRMATION
-----------------------------------

Guest Name: ${b.name}
Booking ID: ${b._id}
Table Number: ${b.tableId}
Reservation Date: ${b.date}
Reservation Time: ${b.time} IST
Booking Amount: INR ${b.finalPrice}
Reservation Status: ${b.status}

-----------------------------------

Your official booking confirmation receipt is attached to this email.

Please show the attached receipt when you arrive at the cafe.

We look forward to welcoming you and making your visit special!

With love,
The Love Late Cafe

-----------------------------------
TEST MODE
No real money was charged.
This receipt is not a tax invoice.
-----------------------------------`,

    attachments: [
      {
        filename: `Love-Late-Receipt-${b._id}.pdf`,
        content: pdf
      }
    ]
  });
}

module.exports = {
  configured,
  token,
  verify,
  receipt,
  send
};