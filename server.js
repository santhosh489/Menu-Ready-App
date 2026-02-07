require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const connectDB = require('./config/db');
const { User, Restaurant, Menu, Order } = require('./models/Schemas');

const app = express();
const PORT = process.env.PORT || 3000;

// Connect Database
connectDB();

// Middleware
app.use(bodyParser.json());
app.use(cors());

// Redirect root to login BEFORE static files
app.get('/', (req, res) => {
    res.redirect('/login.html');
});

// Static Files
app.use(express.static(path.join(__dirname, 'public')));

// Data Files (For Seeding Only)
const DATA_DIR = path.join(__dirname, 'data');

// --- SEEDING LOGIC ---
const seedData = async () => {
    try {
        const rCount = await Restaurant.countDocuments();
        if (rCount === 0) {
            console.log('Seeding Restaurants...');
            const restaurants = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'restaurants.json')));
            await Restaurant.insertMany(restaurants);
        }

        const mCount = await Menu.countDocuments();
        if (mCount === 0) {
            console.log('Seeding Menu...');
            const menuData = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'menu.json')));
            // Convert dictionary {"1": [...], "2": [...]} to list [ {restaurantId: "1", ...}, ... ]
            let menuItems = [];
            Object.keys(menuData).forEach(rId => {
                const items = menuData[rId].map(item => ({ ...item, restaurantId: rId }));
                menuItems = [...menuItems, ...items];
            });
            await Menu.insertMany(menuItems);
        }

        const uCount = await User.countDocuments();
        if (uCount === 0) {
            console.log('Seeding Users...');
            const users = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'users.json')));
            await User.insertMany(users);
        }

        // Orders are dynamic, so we might not want to seed them, or maybe just load existing ones once
        // For now, let's leave orders empty or migration logic if strict persistence needed
        // But for prototype upgrade, fresh orders is fine.
        console.log('Database Seeded/Verified.');
    } catch (err) {
        console.error('Seeding Error:', err);
    }
};

// Run Seeder on Start
seedData();

// --- API ROUTES ---

// 1. Get Restaurants
app.get('/api/restaurants', async (req, res) => {
    try {
        const restaurants = await Restaurant.find();
        res.json(restaurants);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 2. Get Menu by Restaurant ID
app.get('/api/menu/:restaurantId', async (req, res) => {
    try {
        const { restaurantId } = req.params;
        const menu = await Menu.find({ restaurantId });
        res.json(menu);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 6. Login
app.post('/api/login', async (req, res) => {
    console.log('Login attempt:', req.body);
    const { username, password } = req.body;
    try {
        const user = await User.findOne({ username, password });
        if (user) {
            console.log('Login successful:', user.role);
            res.json({ success: true, role: user.role });
        } else {
            console.log('Login failed: Invalid credentials');
            res.status(401).json({ success: false });
        }
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// 3. Place Order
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

// 4. Get Orders (For Admin/Kitchen)
app.get('/api/orders', async (req, res) => {
    try {
        const orders = await Order.find();
        res.json(orders);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 5. Update Order Status
app.put('/api/orders/:id/status', async (req, res) => {
    try {
        const { id } = req.params; // bookingId string like BK-1234
        const { status } = req.body;

        const order = await Order.findOneAndUpdate(
            { id: id },
            { status: status },
            { new: true }
        );

        if (order) {
            res.json({ success: true, order });
        } else {
            res.status(404).json({ success: false, message: 'Order not found' });
        }
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});


