require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const { Restaurant, Menu } = require('./models/Schemas');
const connectDB = require('./config/db');

const DATA_DIR = path.join(__dirname, 'data');

const forceSeedAll = async () => {
    try {
        await connectDB();

        // 1. Restaurants
        console.log('Clearing Restaurants...');
        await Restaurant.deleteMany({});

        console.log('Inserting Restaurants from JSON...');
        const restaurants = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'restaurants.json')));
        await Restaurant.insertMany(restaurants);
        console.log(`Verified Restaurants: ${await Restaurant.countDocuments()}`);

        // 2. Menu
        console.log('Clearing Menu...');
        await Menu.deleteMany({});

        console.log('Inserting Menu from JSON...');
        const menuData = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'menu.json')));
        let menuItems = [];
        Object.keys(menuData).forEach(rId => {
            const items = menuData[rId].map(item => ({ ...item, restaurantId: rId }));
            menuItems = [...menuItems, ...items];
        });
        await Menu.insertMany(menuItems);
        console.log(`Verified Menu Items: ${await Menu.countDocuments()}`);

        process.exit();
    } catch (err) {
        console.error('FORCE SEED ERROR:', err);
        process.exit(1);
    }
};

forceSeedAll();
