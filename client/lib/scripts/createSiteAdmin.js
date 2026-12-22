require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const SiteAdmin = require('../models/SiteAdmin');
const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB\n');
        
        console.log('=== CREATE SITE ADMIN ===\n');
        
        rl.question('Username: ', (username) => {
            rl.question('Email: ', (email) => {
                rl.question('Password (min 8 chars): ', (password) => {
                    rl.question('Display Name: ', async (name) => {
                        try {
                            if (password.length < 8) {
                                console.log('\nPassword must be at least 8 characters!');
                                process.exit(1);
                            }

                            const existing = await SiteAdmin.findOne({ 
                                $or: [{ username: username.toLowerCase() }, { email: email.toLowerCase() }] 
                            });
                            
                            if (existing) {
                                existing.password = password;
                                existing.name = name || 'Administrator';
                                await existing.save();
                                console.log('\nSite admin updated successfully!');
                            } else {
                                await SiteAdmin.create({
                                    username: username.toLowerCase(),
                                    email: email.toLowerCase(),
                                    password: password,
                                    name: name || 'Administrator',
                                });
                                console.log('\nSite admin created successfully!');
                            }
                            
                            console.log('Username: ' + username.toLowerCase());
                            console.log('Access admin panel at: /zeozeap-admin');
                        } catch (error) {
                            console.error('Error:', error.message);
                        }
                        mongoose.disconnect();
                        rl.close();
                    });
                });
            });
        });
    } catch (error) {
        console.error('Connection error:', error.message);
        process.exit(1);
    }
};

connectDB();