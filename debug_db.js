require('dotenv').config();
const mongoose = require('mongoose');
const { User } = require('./models/Schemas');
const connectDB = require('./config/db');

const checkUsers = async () => {
    await connectDB();
    const users = await User.find({});
    console.log('--- USERS IN DB ---');
    console.log(users);
    console.log('-------------------');
    process.exit();
};

checkUsers();
