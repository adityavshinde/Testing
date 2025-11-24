const VALIDATION_PATTERNS = {
    username: /^[a-zA-Z0-9]{5,15}$/,
    email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    phone: /^[0-9]{10}$/,
    password: {
        minLength: 8,
        uppercase: /[A-Z]/,
        lowercase: /[a-z]/,
        number: /[0-9]/,
        special: /[!@#$%^&*(),.?":{}|<>]/
    }
};

const VALIDATION_CONSTANTS = {
    username: {
        minLength: 5,
        maxLength: 15
    },
    password: {
        minLength: 8,
        maxLength: 128
    },
    age: {
        min: 18,
        max: 100
    },
    phone: {
        length: 10
    }
};

const VALID_COUNTRIES = ['IN', 'US', 'UK', 'CA', 'AU', 'DE', 'FR', 'JP', 'CN', 'BR'];
const VALID_GENDERS = ['male', 'female', 'other'];

function validateRegistrationData(data) {
    const errors = [];

    const usernameError = validateUsername(data.username);
    if (usernameError) errors.push({ field: 'username', message: usernameError });

    const emailError = validateEmail(data.email);
    if (emailError) errors.push({ field: 'email', message: emailError });

    const passwordError = validatePassword(data.password);
    if (passwordError) errors.push({ field: 'password', message: passwordError });

    const confirmPasswordError = validateConfirmPassword(data.password, data.confirmPassword);
    if (confirmPasswordError) errors.push({ field: 'confirmPassword', message: confirmPasswordError });

    const ageError = validateAge(data.age);
    if (ageError) errors.push({ field: 'age', message: ageError });

    const phoneError = validatePhone(data.phone);
    if (phoneError) errors.push({ field: 'phone', message: phoneError });

    const countryError = validateCountry(data.country);
    if (countryError) errors.push({ field: 'country', message: countryError });

    const genderError = validateGender(data.gender);
    if (genderError) errors.push({ field: 'gender', message: genderError });

    const termsError = validateTerms(data.terms);
    if (termsError) errors.push({ field: 'terms', message: termsError });

    checkForSecurityThreats(data, errors);

    return {
        valid: errors.length === 0,
        errors: errors
    };
}

function validateUsername(username) {
    if (!username || typeof username !== 'string') return 'Username is required';
    const trimmed = username.trim();
    if (trimmed.length < VALIDATION_CONSTANTS.username.minLength) return `Username must be at least ${VALIDATION_CONSTANTS.username.minLength} characters`;
    if (trimmed.length > VALIDATION_CONSTANTS.username.maxLength) return `Username must not exceed ${VALIDATION_CONSTANTS.username.maxLength} characters`;
    if (!VALIDATION_PATTERNS.username.test(trimmed)) return 'Username must contain only letters and numbers';
    return null;
}

function validateEmail(email) {
    if (!email || typeof email !== 'string') return 'Email is required';
    const trimmed = email.trim();
    if (!VALIDATION_PATTERNS.email.test(trimmed)) return 'Invalid email format';
    if (trimmed.includes('..') || trimmed.startsWith('.') || trimmed.endsWith('.')) return 'Invalid email format';
    const parts = trimmed.split('@');
    if (parts.length !== 2 || !parts[1].includes('.')) return 'Invalid email domain';
    return null;
}

function validatePassword(password) {
    if (!password || typeof password !== 'string') return 'Password is required';
    if (password.length < VALIDATION_PATTERNS.password.minLength) return `Password must be at least ${VALIDATION_PATTERNS.password.minLength} characters`;
    if (password.length > VALIDATION_CONSTANTS.password.maxLength) return `Password must not exceed ${VALIDATION_CONSTANTS.password.maxLength} characters`;
    if (!VALIDATION_PATTERNS.password.uppercase.test(password)) return 'Password must contain at least one uppercase letter';
    if (!VALIDATION_PATTERNS.password.lowercase.test(password)) return 'Password must contain at least one lowercase letter';
    if (!VALIDATION_PATTERNS.password.number.test(password)) return 'Password must contain at least one number';
    if (!VALIDATION_PATTERNS.password.special.test(password)) return 'Password must contain at least one special character';
    return null;
}

function validateConfirmPassword(password, confirmPassword) {
    if (!confirmPassword || typeof confirmPassword !== 'string') return 'Please confirm your password';
    if (password !== confirmPassword) return 'Passwords do not match';
    return null;
}

function validateAge(age) {
    if (age === undefined || age === null) return 'Age is required';
    const ageNum = Number(age);
    if (isNaN(ageNum) || !Number.isInteger(ageNum)) return 'Age must be a valid number';
    if (ageNum < VALIDATION_CONSTANTS.age.min || ageNum > VALIDATION_CONSTANTS.age.max) return `Age must be between ${VALIDATION_CONSTANTS.age.min} and ${VALIDATION_CONSTANTS.age.max}`;
    return null;
}

function validatePhone(phone) {
    if (!phone || typeof phone !== 'string') return 'Phone number is required';
    if (!VALIDATION_PATTERNS.phone.test(phone.trim())) return 'Phone number must be exactly 10 digits';
    return null;
}

function validateCountry(country) {
    if (!country || typeof country !== 'string') return 'Country is required';
    if (!VALID_COUNTRIES.includes(country)) return 'Invalid country selection';
    return null;
}

function validateGender(gender) {
    if (!gender || typeof gender !== 'string') return 'Gender is required';
    if (!VALID_GENDERS.includes(gender.toLowerCase())) return 'Invalid gender selection';
    return null;
}

function validateTerms(terms) {
    if (terms !== true && terms !== 'true') return 'You must accept the terms and conditions';
    return null;
}

function checkForSecurityThreats(data, errors) {
    const sqlPatterns = [
        /(\bor\b|\band\b).*=.*['"]|['"].*\bor\b.*=/i,
        /union.*select/i,
        /insert.*into/i,
        /delete.*from/i,
        /drop.*table/i,
        /--|;|\/\*/
    ];

    const xssPatterns = [
        /<script[^>]*>.*?<\/script>/i,
        /javascript:/i,
        /on\w+\s*=/i,
        /<iframe/i,
        /<object/i,
        /<embed/i
    ];

    const fieldsToCheck = ['username', 'email', 'phone'];

    for (const field of fieldsToCheck) {
        const value = data[field];
        if (typeof value === 'string') {
            for (const pattern of sqlPatterns) {
                if (pattern.test(value)) {
                    errors.push({ field, message: 'Invalid characters detected - possible SQL injection attempt', security: true });
                    break;
                }
            }

            for (const pattern of xssPatterns) {
                if (pattern.test(value)) {
                    errors.push({ field, message: 'Invalid characters detected - possible XSS attempt', security: true });
                    break;
                }
            }
        }
    }
}

function sanitizeInput(input) {
    if (typeof input !== 'string') return input;
    return input
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;')
        .replace(/\//g, '&#x2F;');
}

function sanitizeUserData(data) {
    return {
        username: sanitizeInput(data.username),
        email: sanitizeInput(data.email),
        password: data.password,
        age: data.age,
        phone: sanitizeInput(data.phone),
        country: data.country,
        gender: data.gender,
        terms: data.terms,
        newsletter: data.newsletter
    };
}

module.exports = {
    validateRegistrationData,
    validateUsername,
    validateEmail,
    validatePassword,
    validateAge,
    validatePhone,
    validateCountry,
    validateGender,
    validateTerms,
    sanitizeInput,
    sanitizeUserData,
    VALIDATION_PATTERNS,
    VALIDATION_CONSTANTS
};
