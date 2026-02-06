require('dotenv').config();
const mongoose = require('mongoose');
const { User } = require('./models/Schemas');
const connectDB = require('./config/db');

const testLogin = async () => {
    await connectDB();

    console.log('Testing specific customer login...');
    const user = await User.findOne({ username: 'user' });

    if (!user) {
        console.log('ERROR: User "user" NOT FOUND in DB.');
    } else {
        console.log('User found:', user);
        if (user.password === '123') {
            console.log('Password matches!');
        } else {
            console.log('ERROR: Password mismatch. DB has:', user.password);
        }
    }

    process.exit();
};

testLogin();
