require('dotenv').config();
const mongoose = require('mongoose');
const { Menu } = require('./models/Schemas');
const connectDB = require('./config/db');

const audit = async () => {
    await connectDB();

    // Get 1 item from each restaurant to sample
    const distinctRest = await Menu.distinct('restaurantId');

    for (const rId of distinctRest) {
        const item = await Menu.findOne({ restaurantId: rId });
        if (item) {
            console.log(`Rest ${rId}: ${item.image}`);
        }
    }

    process.exit();
};

audit();
