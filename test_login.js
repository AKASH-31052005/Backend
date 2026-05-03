const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const testLogin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to DB');

        const email = 'akashnatarajan3105@gmail.com';
        const password = '31MAY2005';

        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            console.log('❌ User not found');
            process.exit(1);
        }

        console.log('User found:', user.email);
        console.log('Stored Hash:', user.password);

        const isMatch = await bcrypt.compare(password, user.password);

        if (isMatch) {
            console.log('✅ PASSWORD MATCHES! The credentials are correct.');
            console.log('The issue might be in the Frontend or how you are typing it.');
        } else {
            console.log('❌ PASSWORD DOES NOT MATCH.');
            console.log('This means the seeding process hashed the password incorrectly.');
        }

    } catch (error) {
        console.error(error);
    } finally {
        await mongoose.disconnect();
    }
};

testLogin();
