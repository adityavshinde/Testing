const { expect } = require('chai');
const axios = require('axios');

const API_BASE_URL = 'http://localhost:3000/api';

const validData = {
    username: 'apitest123',
    email: 'apitest@example.com',
    password: 'Test@1234',
    confirmPassword: 'Test@1234',
    age: 25,
    phone: '9876543210',
    country: 'IN',
    gender: 'male',
    terms: true,
    newsletter: false
};

describe('Direct API Testing (Bypassing Client)', function() {
    this.timeout(5000);
    
    before(async function() {
        try {
            await axios.post(`${API_BASE_URL}/reset`);
        } catch (error) {}
    });
    
    describe('TC08: Direct POST with Valid Data', function() {
        it('should successfully register with valid data', async function() {
            try {
                const response = await axios.post(`${API_BASE_URL}/register`, validData);
                
                expect(response.status).to.equal(201);
                expect(response.data.success).to.be.true;
                expect(response.data.message).to.include('successful');
                expect(response.data.data).to.have.property('userId');
            } catch (error) {
                throw error;
            }
        });
    });
    
    describe('TC09: Invalid Username - Too Short', function() {
        it('should reject username shorter than 5 characters', async function() {
            const invalidData = { ...validData, username: 'abc' };
            
            try {
                await axios.post(`${API_BASE_URL}/register`, invalidData);
                throw new Error('Should have been rejected');
            } catch (error) {
                expect(error.response.status).to.equal(400);
                expect(error.response.data.success).to.be.false;
                expect(error.response.data.errors).to.be.an('array');
                
                const usernameError = error.response.data.errors.find(e => e.field === 'username');
                expect(usernameError).to.exist;
            }
        });
    });
    
    describe('TC10: Invalid Username - Too Long', function() {
        it('should reject username longer than 15 characters', async function() {
            const invalidData = { ...validData, username: 'a'.repeat(50) };
            
            try {
                await axios.post(`${API_BASE_URL}/register`, invalidData);
                throw new Error('Should have been rejected');
            } catch (error) {
                expect(error.response.status).to.equal(400);
            }
        });
    });
    
    describe('TC11: Invalid Email Format', function() {
        it('should reject invalid email format', async function() {
            const testEmails = [
                'invalid-email',
                'missing@domain',
                '@nodomain.com',
                'spaces in@email.com',
                'double@@email.com'
            ];
            
            for (const email of testEmails) {
                const invalidData = { ...validData, email, username: 'test' + Date.now() };
                
                try {
                    await axios.post(`${API_BASE_URL}/register`, invalidData);
                    throw new Error(`Email ${email} should have been rejected`);
                } catch (error) {
                    expect(error.response.status).to.equal(400);
                }
            }
        });
    });
    
    describe('TC12: Weak Password', function() {
        it('should reject password not meeting strength requirements', async function() {
            const weakPasswords = [
                '12345678',
                'abcdefgh',
                'ABCDEFGH',
                'Test1234',
                'Test@'
            ];
            
            for (const password of weakPasswords) {
                const invalidData = {
                    ...validData,
                    username: 'test' + Date.now(),
                    email: `test${Date.now()}@example.com`,
                    password,
                    confirmPassword: password
                };
                
                try {
                    await axios.post(`${API_BASE_URL}/register`, invalidData);
                    throw new Error(`Password ${password} should have been rejected`);
                } catch (error) {
                    expect(error.response.status).to.equal(400);
                }
            }
        });
    });
    
    describe('TC13: Password Mismatch', function() {
        it('should reject when passwords do not match', async function() {
            const invalidData = {
                ...validData,
                username: 'test' + Date.now(),
                email: `test${Date.now()}@example.com`,
                password: 'Test@1234',
                confirmPassword: 'Test@5678'
            };
            
            try {
                await axios.post(`${API_BASE_URL}/register`, invalidData);
                throw new Error('Should have been rejected');
            } catch (error) {
                expect(error.response.status).to.equal(400);
                
                const passwordError = error.response.data.errors.find(e => e.field === 'confirmPassword');
                expect(passwordError).to.exist;
                expect(passwordError.message).to.include('match');
            }
        });
    });
    
    describe('TC14: Invalid Age Range', function() {
        it('should reject age outside valid range', async function() {
            const invalidAges = [-5, 0, 17, 101, 150, 999];
            
            for (const age of invalidAges) {
                const invalidData = {
                    ...validData,
                    username: 'test' + Date.now(),
                    email: `test${Date.now()}@example.com`,
                    age
                };
                
                try {
                    await axios.post(`${API_BASE_URL}/register`, invalidData);
                    throw new Error(`Age ${age} should have been rejected`);
                } catch (error) {
                    expect(error.response.status).to.equal(400);
                }
            }
        });
    });
    
    describe('TC15: Invalid Phone Number', function() {
        it('should reject invalid phone numbers', async function() {
            const invalidPhones = [
                '123',
                '12345678901',
                'abcd123456',
                '123-456-7890',
                '+919876543210'
            ];
            
            for (const phone of invalidPhones) {
                const invalidData = {
                    ...validData,
                    username: 'test' + Date.now(),
                    email: `test${Date.now()}@example.com`,
                    phone
                };
                
                try {
                    await axios.post(`${API_BASE_URL}/register`, invalidData);
                    throw new Error(`Phone ${phone} should have been rejected`);
                } catch (error) {
                    expect(error.response.status).to.equal(400);
                }
            }
        });
    });
    
    describe('TC16: Missing Required Fields', function() {
        it('should reject when required fields are missing', async function() {
            const requiredFields = ['username', 'email', 'password', 'confirmPassword', 'age', 'phone', 'country', 'gender', 'terms'];
            
            for (const field of requiredFields) {
                const invalidData = { ...validData };
                delete invalidData[field];
                invalidData.username = 'test' + Date.now();
                invalidData.email = `test${Date.now()}@example.com`;
                
                try {
                    await axios.post(`${API_BASE_URL}/register`, invalidData);
                    throw new Error(`Missing ${field} should have been rejected`);
                } catch (error) {
                    expect(error.response.status).to.equal(400);
                }
            }
        });
    });
    
    describe('TC17: SQL Injection Attempt', function() {
        it('should detect and reject SQL injection attempts', async function() {
            const sqlInjections = [
                "admin'--",
                "' OR '1'='1",
                "'; DROP TABLE users;--",
                "admin' OR 1=1--"
            ];
            
            for (const injection of sqlInjections) {
                const invalidData = {
                    ...validData,
                    username: injection,
                    email: `test${Date.now()}@example.com`
                };
                
                try {
                    await axios.post(`${API_BASE_URL}/register`, invalidData);
                    throw new Error(`SQL injection ${injection} should have been detected`);
                } catch (error) {
                    expect(error.response.status).to.equal(400);
                }
            }
        });
    });
    
    describe('TC18: XSS Injection Attempt', function() {
        it('should detect and reject XSS injection attempts', async function() {
            const xssAttempts = [
                "<script>alert('XSS')</script>",
                "<img src=x onerror=alert('XSS')>",
                "javascript:alert('XSS')",
                "<iframe src='malicious.com'></iframe>"
            ];
            
            for (const xss of xssAttempts) {
                const invalidData = {
                    ...validData,
                    username: 'test' + Date.now(),
                    email: xss
                };
                
                try {
                    await axios.post(`${API_BASE_URL}/register`, invalidData);
                    throw new Error(`XSS attempt should have been detected`);
                } catch (error) {
                    expect(error.response.status).to.equal(400);
                }
            }
        });
    });
    
    describe('TC19: Terms Not Accepted', function() {
        it('should reject when terms are not accepted', async function() {
            const invalidData = {
                ...validData,
                username: 'test' + Date.now(),
                email: `test${Date.now()}@example.com`,
                terms: false
            };
            
            try {
                await axios.post(`${API_BASE_URL}/register`, invalidData);
                throw new Error('Should have been rejected');
            } catch (error) {
                expect(error.response.status).to.equal(400);
                
                const termsError = error.response.data.errors.find(e => e.field === 'terms');
                expect(termsError).to.exist;
            }
        });
    });
    
    describe('TC20: Invalid Country Code', function() {
        it('should reject invalid country codes', async function() {
            const invalidCountries = ['XX', 'ZZ', '123', 'INVALID'];
            
            for (const country of invalidCountries) {
                const invalidData = {
                    ...validData,
                    username: 'test' + Date.now(),
                    email: `test${Date.now()}@example.com`,
                    country
                };
                
                try {
                    await axios.post(`${API_BASE_URL}/register`, invalidData);
                    throw new Error(`Country ${country} should have been rejected`);
                } catch (error) {
                    expect(error.response.status).to.equal(400);
                }
            }
        });
    });
});

module.exports = {
    API_BASE_URL,
    validData
};
