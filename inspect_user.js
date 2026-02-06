require('dotenv').config();
const mongoose = require('mongoose');
const { User } = require('./models/Schemas');
const connectDB = require('./config/db');

const inspect = async () => {
    await connectDB();
    console.log('Inspecting "user"...');
    const user = await User.findOne({ username: 'user' });

    if (!user) {
        console.log('User not found!');
    } else {
        console.log('Found ID:', user._id);
        console.log('Username:', `"${user.username}"`, 'Length:', user.username.length);
        console.log('Password:', `"${user.password}"`, 'Length:', user.password.length);
        console.log('Role:', user.role);

        const isMatch = user.password === '123';
        console.log('Does password match "123"?', isMatch);
    }
    process.exit();
};

inspect();
