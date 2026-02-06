const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['customer', 'admin', 'kitchen'], default: 'customer' }
});

const RestaurantSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true }, // Keeping string ID for compatibility
    name: { type: String, required: true },
    cuisine: String,
    image: String,
    rating: Number
});

const MenuSchema = new mongoose.Schema({
    restaurantId: { type: String, required: true },
    id: String, // Item ID like "101"
    name: String,
    price: Number,
    category: String,
    image: String
});

const OrderSchema = new mongoose.Schema({
    id: { type: String, unique: true },
    customerName: String,
    restaurantId: String,
    tableNo: Number,
    items: Array, // Store full item objects for simplicity in this prototype
    bookingDate: String,
    bookingTime: String,
    status: { type: String, default: 'New' },
    timestamp: { type: Date, default: Date.now }
});

module.exports = {
    User: mongoose.model('User', UserSchema),
    Restaurant: mongoose.model('Restaurant', RestaurantSchema),
    Menu: mongoose.model('Menu', MenuSchema),
    Order: mongoose.model('Order', OrderSchema)
};
