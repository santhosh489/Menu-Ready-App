require('dotenv').config();
const mongoose = require('mongoose');
const { User } = require('./models/Schemas');
const connectDB = require('./config/db');

const forceInsert = async () => {
    try {
        await connectDB();
        console.log('Connected. Inserting users manually...');

        // Define users explicitly to be 100% sure
        const users = [
            { username: 'admin', password: '123', role: 'admin' },
            { username: 'kitchen', password: '123', role: 'kitchen' },
            { username: 'user', password: '123', role: 'customer' }
        ];

        // Drop the collection to remove conflicting indexes (like the unexpected 'email' unique index)
        try {
            await mongoose.connection.collection('users').drop();
            console.log('Collection dropped to clear indexes.');
        } catch (e) {
            console.log('Collection might not exist, skipping drop.');
        }

        for (const u of users) {
            // Create new
            const created = await User.create(u);
            console.log(`CREATED: ${created.username} with role ${created.role} and ID ${created._id}`);
        }

        console.log('Force insert complete.');
        process.exit();
    } catch (err) {
        console.error('FORCE INSERT ERROR:', err);
        process.exit(1);
    }
};

forceInsert();
