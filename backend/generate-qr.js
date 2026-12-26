require("dotenv").config();

const QRCode = require("qrcode");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const tables = [
    ...Array.from({ length: 15 }, (_, i) => `C${i + 1}`),
    ...Array.from({ length: 3 }, (_, i) => `G${i + 1}`),
    ...Array.from({ length: 3 }, (_, i) => `L${i + 1}`)
];

const secret = process.env.TABLE_QR_SECRET;

if (!secret) {
    console.error("TABLE_QR_SECRET is missing in .env");
    process.exit(1);
}

const frontendURL =
    process.env.CLIENT_URL || "http://localhost:5173";

const outputFolder = path.join(__dirname, "table-qrcodes");

fs.mkdirSync(outputFolder, { recursive: true });

async function generateQR() {
    for (const table of tables) {
        const token = crypto
            .createHmac("sha256", secret)
            .update(table)
            .digest("hex");

        const url = new URL("/order", frontendURL);

        url.searchParams.set("table", table);
        url.searchParams.set("token", token);

        await QRCode.toFile(
            path.join(outputFolder, `${table}.png`),
            url.toString(),
            {
                width: 500,
                margin: 3,
                color: {
                    dark: "#7A183B",
                    light: "#FFFFFF"
                }
            }
        );

        console.log(`QR generated for Table ${table}`);
    }

    console.log("All 21 QR codes generated successfully!");
}

generateQR().catch(console.error);