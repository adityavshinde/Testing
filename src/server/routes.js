const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const { validateRegistrationData, sanitizeUserData } = require('./validators');

const registeredUsers = [];
const logsDir = path.join(__dirname, '../../logs');

router.post('/register', (req, res) => {
    const startTime = Date.now();
    
    try {
        const registrationData = req.body;

        const validationResult = validateRegistrationData(registrationData);

        if (!validationResult.valid) {
            logRegistrationAttempt(registrationData, false, validationResult.errors);
            
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: validationResult.errors
            });
        }

        const sanitizedData = sanitizeUserData(registrationData);

        const usernameExists = registeredUsers.some(
            user => user.username.toLowerCase() === sanitizedData.username.toLowerCase()
        );

        if (usernameExists) {
            return res.status(409).json({
                success: false,
                message: 'Username already exists',
                errors: [{ field: 'username', message: 'This username is already taken' }]
            });
        }

        const emailExists = registeredUsers.some(
            user => user.email.toLowerCase() === sanitizedData.email.toLowerCase()
        );

        if (emailExists) {
            return res.status(409).json({
                success: false,
                message: 'Email already registered',
                errors: [{ field: 'email', message: 'This email is already registered' }]
            });
        }

        const user = {
            id: generateUserId(),
            username: sanitizedData.username,
            email: sanitizedData.email,
            age: sanitizedData.age,
            phone: sanitizedData.phone,
            country: sanitizedData.country,
            gender: sanitizedData.gender,
            newsletter: sanitizedData.newsletter || false,
            registeredAt: new Date().toISOString()
        };

        registeredUsers.push(user);

        logRegistrationAttempt(sanitizedData, true, []);

        res.status(201).json({
            success: true,
            message: 'Registration successful',
            data: {
                userId: user.id,
                username: user.username,
                email: user.email
            }
        });
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

router.post('/check-username', (req, res) => {
    const { username } = req.body;
    
    if (!username) {
        return res.status(400).json({
            success: false,
            message: 'Username is required'
        });
    }
    
    const exists = registeredUsers.some(
        user => user.username.toLowerCase() === username.toLowerCase()
    );
    
    res.json({
        available: !exists,
        username: username
    });
});

router.post('/check-email', (req, res) => {
    const { email } = req.body;
    
    if (!email) {
        return res.status(400).json({
            success: false,
            message: 'Email is required'
        });
    }
    
    const exists = registeredUsers.some(
        user => user.email.toLowerCase() === email.toLowerCase()
    );
    
    res.json({
        available: !exists,
        email: email
    });
});

router.get('/users', (req, res) => {
    res.json({
        success: true,
        count: registeredUsers.length,
        users: registeredUsers
    });
});

router.delete('/users/:id', (req, res) => {
    const { id } = req.params;
    
    const index = registeredUsers.findIndex(user => user.id === id);
    
    if (index === -1) {
        return res.status(404).json({
            success: false,
            message: 'User not found'
        });
    }
    
    const deletedUser = registeredUsers.splice(index, 1)[0];
    
    res.json({
        success: true,
        message: 'User deleted',
        user: deletedUser
    });
});

router.post('/reset', (req, res) => {
    const count = registeredUsers.length;
    registeredUsers.length = 0;
    
    res.json({
        success: true,
        message: 'All users deleted',
        count: count
    });
});

router.get('/stats', (req, res) => {
    const logFile = path.join(logsDir, 'registrations.log');
    
    let totalAttempts = 0;
    let successfulAttempts = 0;
    let failedAttempts = 0;
    
    try {
        if (fs.existsSync(logFile)) {
            const logs = fs.readFileSync(logFile, 'utf8');
            const lines = logs.split('\n').filter(line => line.trim() !== '');
            
            totalAttempts = lines.length;
            
            lines.forEach(line => {
                if (line.includes('"success":true')) {
                    successfulAttempts++;
                } else if (line.includes('"success":false')) {
                    failedAttempts++;
                }
            });
        }
    } catch (error) {}

    res.json({
        success: true,
        stats: {
            currentUsers: registeredUsers.length,
            totalAttempts: totalAttempts,
            successfulAttempts: successfulAttempts,
            failedAttempts: failedAttempts,
            successRate: totalAttempts > 0 ? ((successfulAttempts / totalAttempts) * 100).toFixed(2) + '%' : '0%'
        }
    });
});

function generateUserId() {
    return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function logRegistrationAttempt(data, success, errors) {
    const logFile = path.join(logsDir, 'registrations.log');
    
    const logEntry = {
        timestamp: new Date().toISOString(),
        success: success,
        username: data.username,
        email: data.email,
        age: data.age,
        phone: data.phone,
        country: data.country,
        gender: data.gender,
        errors: errors.length > 0 ? errors : undefined
    };
    
    const logLine = JSON.stringify(logEntry) + '\n';
    
    try {
        if (!fs.existsSync(logsDir)) {
            fs.mkdirSync(logsDir, { recursive: true });
        }
        
        fs.appendFileSync(logFile, logLine);
    } catch (error) {}
}

module.exports = router;
