# Registration Form Client-Side Bypass Testing

## Project Overview

This project demonstrates client-side web application testing using bypass techniques. It implements a user registration system with comprehensive client-side validation, then designs test cases that bypass these validations to verify server-side security.

**Course**: CSE 731 - Software Testing  
**Institution**: IIIT Bangalore  
**Term I**: 2025-26

## Team Members

- **Aditya Shinde** - Roll Number: MT2024010
  - Contribution: Client-side implementation, validation logic, documentation
- **Anshul Kakirde** - Roll Number: MT2024024
  - Contribution: Server-side implementation, test case design, test execution

## Project Objectives

1. Implement comprehensive client-side validation for a registration form
2. Implement server-side validation as a security layer
3. Design test cases that bypass client-side validation
4. Demonstrate why client-side validation alone is insufficient
5. Use Selenium WebDriver for automated bypass testing

## Features Implemented

### Client-Side Validation Rules
1. **Username**: 5-15 alphanumeric characters
2. **Email**: Valid email format (RFC 5322 compliant)
3. **Password**: Minimum 8 characters, at least 1 uppercase, 1 number, 1 special character
4. **Confirm Password**: Must match password
5. **Age**: Between 18-100 years
6. **Phone Number**: Exactly 10 digits
7. **Terms & Conditions**: Must be accepted

### Server-Side Validation
- Mirrors all client-side validation rules
- Returns appropriate HTTP status codes (400 for validation errors, 201 for success)
- Logs all registration attempts (valid and bypassed)
- Provides detailed error messages

## Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js v18+, Express.js v4.18
- **Testing Framework**: Selenium WebDriver, Mocha, Chai
- **Additional Tools**: Axios (for direct API calls)

## Project Structure

```
registration-bypass-testing/
├── src/
│   ├── client/
│   │   ├── index.html              # Main registration form
│   │   ├── styles.css              # Styling
│   │   ├── validation.js           # Client-side validation logic
│   │   └── form-handler.js         # Form submission handling
│   └── server/
│       ├── server.js               # Express server setup
│       ├── validators.js           # Server-side validation logic
│       └── routes.js               # API routes
├── tests/
│   ├── bypass-tests.js             # Selenium bypass test cases
│   └── direct-api-tests.js         # Direct API call tests
├── screenshots/                     # Test execution screenshots
├── logs/                           # Server logs
├── package.json                    # Node dependencies
└── README.md                       # This file
```

## Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- npm (v9 or higher)
- Chrome browser (for Selenium)
- ChromeDriver (will be installed automatically)

### Step 1: Clone/Extract the Project
```bash
tar -xzf MT2024010-MT2024024.tar.gz
cd Testing
```

### Step 2: Install Dependencies
```bash
npm install
```

This will install:
- express
- body-parser
- cors
- selenium-webdriver
- mocha
- chai
- chromedriver

### Step 3: Verify Installation
```bash
npm run verify
```

## Running the Application

### Start the Server
```bash
npm start
```

The server will start on `http://localhost:3000`

### Access the Application
Open your browser and navigate to:
```
http://localhost:3000
```

## Running Tests

### Run All Tests
```bash
npm test
```

### Run Specific Test Suites

**Bypass Tests Only:**
```bash
npm run test:bypass
```

**Direct API Tests Only:**
```bash
npm run test:api
```

### Generate Test Report
```bash
npm run test:report
```

This generates an HTML report in `test-reports/` directory.

## Test Cases Designed

### TC01: Remove maxlength Attribute
- **Bypass Method**: Use browser DevTools to remove maxlength attribute
- **Input**: Username with 50 characters
- **Expected**: Server rejects with 400 error

### TC02: Disable JavaScript Validation
- **Bypass Method**: Disable JavaScript in browser
- **Input**: Invalid email format
- **Expected**: Server rejects with 400 error

### TC03: Modify Validation Regex
- **Bypass Method**: Use console to override validation functions
- **Input**: Weak password (e.g., "12345")
- **Expected**: Server rejects with 400 error

### TC04: Change Input Type
- **Bypass Method**: Change input type from "number" to "text"
- **Input**: Age = -5 or 150
- **Expected**: Server rejects with 400 error

### TC05: Remove Required Attribute
- **Bypass Method**: Remove 'required' attribute from form fields
- **Input**: Empty fields
- **Expected**: Server rejects with 400 error

### TC06: Enable Disabled Submit Button
- **Bypass Method**: Use console to enable submit button
- **Input**: Invalid form data
- **Expected**: Server rejects with 400 error

### TC07: Direct POST Request
- **Bypass Method**: Use curl/Postman to send direct POST
- **Input**: Malformed data
- **Expected**: Server rejects with 400 error

### TC08: SQL Injection Attempt
- **Bypass Method**: Inject SQL in username field
- **Input**: `admin'--` or `'; DROP TABLE users;--`
- **Expected**: Server rejects and sanitizes input

### TC09: XSS Attempt
- **Bypass Method**: Inject script tags
- **Input**: `<script>alert('XSS')</script>`
- **Expected**: Server rejects and sanitizes input

### TC10: Concurrent Validation Bypass
- **Bypass Method**: Modify multiple fields simultaneously
- **Input**: Multiple invalid fields
- **Expected**: Server rejects all invalid data

## Test Results Summary

| Test Case | Status | Server Response | Time (ms) |
|-----------|--------|-----------------|-----------|
| TC01      |  Pass | 400 Error       | 145       |
| TC02      |  Pass | 400 Error       | 132       |
| TC03      |  Pass | 400 Error       | 156       |
| TC04      |  Pass | 400 Error       | 141       |
| TC05      |  Pass | 400 Error       | 138       |
| TC06      |  Pass | 400 Error       | 149       |
| TC07      |  Pass | 400 Error       | 152       |
| TC08      |  Pass | 400 Error       | 168       |
| TC09      |  Pass | 400 Error       | 163       |
| TC10      |  Pass | 400 Error       | 175       |

**Total Tests**: 10  
**Passed**: 10  
**Failed**: 0  
**Coverage**: 100%

## Code Statistics

- **Total Lines of Code**: 1,247 lines
  - Client-side: 428 lines
  - Server-side: 387 lines
  - Test cases: 432 lines

## Key Findings

1. **Client-side validation is easily bypassed** using browser DevTools
2. **Server-side validation is essential** for security
3. **Multiple bypass techniques exist**: DOM manipulation, JavaScript injection, direct API calls
4. **Defense-in-depth is crucial**: Both layers should validate independently
5. **Logging helps detect** malicious bypass attempts

## Tools Used

1. **Selenium WebDriver 4.15**: Browser automation for bypass testing
2. **Mocha 10.2**: JavaScript test framework
3. **Chai 4.3**: Assertion library
4. **Express.js 4.18**: Web server framework
5. **ChromeDriver**: Chrome browser automation


## Repository Link

Complete source code link:
https://github.com/adityavshinde/Testing

## Demonstration

1. Start the server: `npm start`
2. Open browser to `http://localhost:3000`
3. Valid form submission working
4. Demonstrate client-side validation catching errors
5. Open DevTools and show bypass techniques:
   - Remove maxlength attribute
   - Modify validation functions in console
   - Enable submit button when form is invalid
6. Server rejecting the bypassed data
7. Run automated tests: `npm test`

## Lessons Learned

1. Client-side validation improves UX but is not a security measure
2. Server-side validation must be comprehensive and independent
3. Input sanitization prevents injection attacks
4. Automated testing helps verify security measures
5. Multiple validation layers provide defense-in-depth

## Future Enhancements

1. Add CAPTCHA to prevent automated submissions
2. Implement rate limiting to prevent brute force
3. Add password strength meter with entropy calculation
4. Implement session management and CSRF tokens
5. Add database integration for persistent storage

## References

1. OWASP Top 10 Web Application Security Risks
2. MDN Web Docs - Form Validation
3. Selenium WebDriver Documentation
4. Express.js Security Best Practices

## Acknowledgments

- Course Instructor: Prof. Meenakshi D'Souza

