require('dotenv').config();
const mongoose = require('mongoose');
const { Menu } = require('./models/Schemas');
const connectDB = require('./config/db');

const findMissingImages = async () => {
    await connectDB();
    const items = await Menu.find({
        $or: [
            { image: { $exists: false } },
            { image: "" },
            { image: null }
        ]
    });

    console.log(`Found ${items.length} items with missing/empty images.`);
    items.forEach(i => console.log(`- ${i.name} (${i.restaurantId})`));

    process.exit();
};

findMissingImages();
