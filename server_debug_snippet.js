// 3. Place Order
app.post('/api/orders', async (req, res) => {
    console.log("RECEIVED ORDER PAYLOAD:", JSON.stringify(req.body, null, 2)); // DEBUG LOG
    try {
        const { restaurantId, items, customerName, bookingDate, bookingTime } = req.body;

        // Validation logging
        if (!bookingDate || !bookingTime) {
            console.log("MISSING FIELDS: Date or Time missing");
        }

        const bookingId = 'BK-' + Math.floor(1000 + Math.random() * 9000);
        const tableNo = Math.floor(1 + Math.random() * 20);

        const newOrder = await Order.create({
            id: bookingId,
            customerName,
            restaurantId,
            tableNo,
            items,
            bookingDate,
            bookingTime,
            status: 'New',
            timestamp: new Date()
        });

        console.log("ORDER CREATED SUCCESS:", newOrder.id);
        res.json({ success: true, bookingId, tableNo });
    } catch (err) {
        console.error("ORDER CREATE ERROR:", err); // FULL ERROR LOG
        res.status(500).json({ success: false, error: err.message });
    }
});
