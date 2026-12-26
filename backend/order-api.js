const router = require("express").Router();
const crypto = require("node:crypto");

const Order = require("./models/Order");
const menu = require("./menu");

const tables = [
    ...Array.from({ length: 15 }, (_, i) => `C${i + 1}`),
    ...Array.from({ length: 3 }, (_, i) => `G${i + 1}`),
    ...Array.from({ length: 3 }, (_, i) => `L${i + 1}`)
];

function validTableToken(table, token) {
    const secret = process.env.TABLE_QR_SECRET;

    if (!secret || typeof token !== "string") {
        return false;
    }

    const expected = crypto
        .createHmac("sha256", secret)
        .update(table)
        .digest("hex");

    if (!/^[a-f0-9]{64}$/.test(token)) {
        return false;
    }

    return crypto.timingSafeEqual(
        Buffer.from(expected, "hex"),
        Buffer.from(token, "hex")
    );
}

// Get digital menu
router.get("/menu", (req, res) => {
    res.json(menu);
});

// Place food order
router.post("/orders", async (req, res) => {
    try {
        const { tableNumber, token, items, specialInstructions } = req.body;

        if (!tables.includes(tableNumber)) {
            return res.status(400).json({
                message: "Invalid table number."
            });
        }

        if (!validTableToken(tableNumber, token)) {
            return res.status(403).json({
                message: "Invalid table QR code."
            });
        }

        if (!Array.isArray(items) || items.length === 0 || items.length > 20) {
            return res.status(400).json({
                message: "Please select valid food items."
            });
        }

        const orderItems = [];

        for (const item of items) {
            const food = menu.find(m => m.id === item.id);

            if (!food || !Number.isInteger(item.quantity) ||
                item.quantity < 1 || item.quantity > 20) {
                return res.status(400).json({
                    message: "Invalid food item or quantity."
                });
            }

            orderItems.push({
                name: food.name,
                price: food.price,
                quantity: item.quantity
            });
        }

        const totalAmount = orderItems.reduce(
            (total, item) => total + item.price * item.quantity,
            0
        );

        const order = await Order.create({
            tableNumber,
            items: orderItems,
            totalAmount,
            specialInstructions:
                typeof specialInstructions === "string"
                    ? specialInstructions.slice(0, 300)
                    : ""
        });

        res.status(201).json({
            message: "Order placed successfully!",
            orderId: order._id,
            tableNumber: order.tableNumber,
            totalAmount: order.totalAmount,
            status: order.status
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Could not place order."
        });
    }
});

module.exports = router;