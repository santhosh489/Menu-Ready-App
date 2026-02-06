require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const { User, Restaurant, Menu } = require('./models/Schemas');
const connectDB = require('./config/db');

const DATA_DIR = path.join(__dirname, 'data');

const reseed = async () => {
    try {
        await connectDB();

        console.log('Clearing Users...');
        await User.deleteMany({});

        console.log('Seeding Users...');
        const users = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'users.json')));
        await User.insertMany(users);

        console.log('All done. Users seeded:');
        const u = await User.find({});
        console.log(u);

        process.exit();
    } catch (error) {
        console.error('RESEED ERROR:', error);
        process.exit(1);
    }
};

reseed();
