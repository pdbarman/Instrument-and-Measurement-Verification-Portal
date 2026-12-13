const path = require('path');
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const User = require('./models/user');

const app = express();

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, '..')));

app.post('/api/auth/signup', async (req, res) => {
    try {
        const { role, fullName, orgName, licenseId, email, password } = req.body || {};

        if (!role || !fullName || !orgName || !licenseId || !email || !password) {
            return res.status(400).json({
                message: 'Please fill in all fields'
            });
        }

        const existingUser = await User.findOne({
            $or: [
                { email: email.trim().toLowerCase() },
                { licenseId: licenseId.trim() }
            ]
        });

        if (existingUser) {
            return res.status(409).json({
                message: 'Email or License ID already exists'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const newUser = new User({
            role: role.trim(),
            fullName: fullName.trim(),
            orgName: orgName.trim(),
            licenseId: licenseId.trim(),
            email: email.trim().toLowerCase(),
            password: hashedPassword
        });

        await newUser.save();

        res.status(201).json({
            message: 'Account created successfully!'
        });
    } catch (error) {
        console.error('Signup error:', error);

        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Email or License ID already exists'
            });
        }

        res.status(500).json({
            message: 'Something went wrong during signup'
        });
    }
});

module.exports = app;