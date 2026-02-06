require('dotenv').config();
const mongoose = require('mongoose');
const { Restaurant, Menu } = require('./models/Schemas');
const connectDB = require('./config/db');

const verify = async () => {
    await connectDB();

    const rCount = await Restaurant.countDocuments();
    console.log(`Restaurants count: ${rCount}`);

    const mCount = await Menu.countDocuments();
    console.log(`Menu Items count: ${mCount}`);

    if (rCount < 5) {
        console.log('WARNING: Missing restaurants!');
    }

    if (mCount === 0) {
        console.log('WARNING: Menu is empty!');
    }

    process.exit();
};

verify();
