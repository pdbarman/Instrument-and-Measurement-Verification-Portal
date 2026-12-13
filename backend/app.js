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

app.post('/api/auth/login', async (req, res) => {
  try {
    const { role, username, password } = req.body || {};

    if (!role || !username || !password) {
      return res.status(400).json({
        message: 'Please select a role and enter your ID/email and password',
      });
    }

    const identifier = username.trim();

    const user = await User.findOne({
      role: role.trim(),
      $or: [
        { email: identifier.toLowerCase() },
        { licenseId: identifier },
      ],
    });

    if (!user) {
      return res.status(401).json({
        message: 'Account not found or invalid credentials',
      });
    }

    // Compare plain password against hashed password in database
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: 'Invalid password',
      });
    }

    return res.status(200).json({
      message: 'Login successful!',
      redirectTo: '../index.html',
      user: {
        id: user._id,
        role: user.role,
        fullName: user.fullName,
        orgName: user.orgName,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      message: 'Something went wrong during login',
    });
  }
});
module.exports = app;