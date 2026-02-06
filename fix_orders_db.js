require('dotenv').config();
const mongoose = require('mongoose');
const { Order } = require('./models/Schemas');
const connectDB = require('./config/db');

const fixOrders = async () => {
    try {
        await connectDB();
        console.log('Connected. Dropping "orders" collection to clear bad indexes...');

        try {
            await mongoose.connection.collection('orders').drop();
            console.log('SUCCESS: "orders" collection dropped.');
        } catch (e) {
            console.log('Collection "orders" probably didn\'t exist. That is fine.');
        }

        process.exit();
    } catch (err) {
        console.error('ERROR:', err);
        process.exit(1);
    }
};

fixOrders();
