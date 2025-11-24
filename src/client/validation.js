const validationState = {
    username: false,
    email: false,
    password: false,
    confirmPassword: false,
    age: false,
    phone: false,
    country: false,
    gender: false,
    terms: false
};

const validationRules = {
    username: {
        minLength: 5,
        maxLength: 15,
        pattern: /^[a-zA-Z0-9]{5,15}$/,
        errorMessages: {
            empty: 'Username is required',
            length: 'Username must be 5-15 characters long',
            pattern: 'Username must contain only letters and numbers'
        }
    },
    email: {
        pattern: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        errorMessages: {
            empty: 'Email is required',
            invalid: 'Please enter a valid email address'
        }
    },
    password: {
        minLength: 8,
        patterns: {
            uppercase: /[A-Z]/,
            lowercase: /[a-z]/,
            number: /[0-9]/,
            special: /[!@#$%^&*(),.?":{}|<>]/
        },
        errorMessages: {
            empty: 'Password is required',
            length: 'Password must be at least 8 characters long',
            uppercase: 'Password must contain at least one uppercase letter',
            number: 'Password must contain at least one number',
            special: 'Password must contain at least one special character'
        }
    },
    age: {
        min: 18,
        max: 100,
        errorMessages: {
            empty: 'Age is required',
            range: 'Age must be between 18 and 100',
            invalid: 'Please enter a valid age'
        }
    },
    phone: {
        pattern: /^[0-9]{10}$/,
        errorMessages: {
            empty: 'Phone number is required',
            invalid: 'Phone number must be exactly 10 digits'
        }
    }
};

document.addEventListener('DOMContentLoaded', function() {
    initializeValidation();
    setupEventListeners();
    console.log('Client-side validation initialized');
});

function initializeValidation() {
    const form = document.getElementById('registrationForm');
    if (form) form.setAttribute('novalidate', 'true');
    updateSubmitButtonState();
    console.log('Client-side validation active');
}

function setupEventListeners() {
    const usernameInput = document.getElementById('username');
    if (usernameInput) {
        usernameInput.addEventListener('input', debounce(validateUsername, 300));
        usernameInput.addEventListener('blur', validateUsername);
    }

    const emailInput = document.getElementById('email');
    if (emailInput) {
        emailInput.addEventListener('input', debounce(validateEmail, 300));
        emailInput.addEventListener('blur', validateEmail);
    }

    const passwordInput = document.getElementById('password');
    if (passwordInput) {
        passwordInput.addEventListener('input', debounce(validatePassword, 300));
        passwordInput.addEventListener('blur', validatePassword);
    }

    const confirmPasswordInput = document.getElementById('confirmPassword');
    if (confirmPasswordInput) {
        confirmPasswordInput.addEventListener('input', debounce(validateConfirmPassword, 300));
        confirmPasswordInput.addEventListener('blur', validateConfirmPassword);
    }

    const ageInput = document.getElementById('age');
    if (ageInput) {
        ageInput.addEventListener('input', debounce(validateAge, 300));
        ageInput.addEventListener('blur', validateAge);
    }

    const phoneInput = document.getElementById('phone');
    if (phoneInput) {
        phoneInput.addEventListener('input', debounce(validatePhone, 300));
        phoneInput.addEventListener('blur', validatePhone);
        phoneInput.addEventListener('keypress', function(e) {
            if (!/[0-9]/.test(e.key)) e.preventDefault();
        });
    }

    const countrySelect = document.getElementById('country');
    if (countrySelect) countrySelect.addEventListener('change', validateCountry);

    const genderInputs = document.querySelectorAll('input[name="gender"]');
    genderInputs.forEach(input => input.addEventListener('change', validateGender));

    const termsCheckbox = document.getElementById('terms');
    if (termsCheckbox) termsCheckbox.addEventListener('change', validateTerms);

    const newsletterCheckbox = document.getElementById('newsletter');
    if (newsletterCheckbox) {
        newsletterCheckbox.addEventListener('change', function() {
            console.log('Newsletter subscription:', this.checked);
        });
    }
}

function debounce(func, wait) {
    let timeout;
    return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func(...args), wait);
    };
}

function validateUsername() {
    const input = document.getElementById('username');
    const value = input.value.trim();
    const rules = validationRules.username;

    if (value === '') return setFieldError('username', rules.errorMessages.empty);
    if (value.length < rules.minLength || value.length > rules.maxLength) return setFieldError('username', rules.errorMessages.length);
    if (!rules.pattern.test(value)) return setFieldError('username', rules.errorMessages.pattern);

    setFieldValid('username');
    return true;
}

function validateEmail() {
    const input = document.getElementById('email');
    const value = input.value.trim();
    const rules = validationRules.email;

    if (value === '') return setFieldError('email', rules.errorMessages.empty);
    if (!rules.pattern.test(value) || !isValidEmailFormat(value)) return setFieldError('email', rules.errorMessages.invalid);

    setFieldValid('email');
    return true;
}

function isValidEmailFormat(email) {
    if (email.includes('..')) return false;
    if (email.startsWith('.')) return false;
    if (email.endsWith('.')) return false;
    const parts = email.split('@');
    if (parts.length !== 2) return false;
    return parts[1].includes('.');
}

function validatePassword() {
    const input = document.getElementById('password');
    const value = input.value;
    const rules = validationRules.password;

    if (value === '') return setFieldError('password', rules.errorMessages.empty), updatePasswordStrength(0);
    if (value.length < rules.minLength) return setFieldError('password', rules.errorMessages.length), updatePasswordStrength(1);
    if (!rules.patterns.uppercase.test(value)) return setFieldError('password', rules.errorMessages.uppercase), updatePasswordStrength(2);
    if (!rules.patterns.number.test(value)) return setFieldError('password', rules.errorMessages.number), updatePasswordStrength(3);
    if (!rules.patterns.special.test(value)) return setFieldError('password', rules.errorMessages.special), updatePasswordStrength(4);

    setFieldValid('password');
    updatePasswordStrength(5);

    if (document.getElementById('confirmPassword').value !== '') validateConfirmPassword();

    return true;
}

function updatePasswordStrength(strength) {
    const strengthMeter = document.getElementById('strength-meter-fill');
    const strengthText = document.getElementById('strength-text');
    if (!strengthMeter || !strengthText) return;

    strengthMeter.classList.remove('weak', 'medium', 'strong');

    if (strength === 0) {
        strengthMeter.style.width = '0%';
        strengthText.textContent = 'Password strength: None';
    } else if (strength <= 2) {
        strengthMeter.classList.add('weak');
        strengthText.textContent = 'Password strength: Weak';
    } else if (strength <= 4) {
        strengthMeter.classList.add('medium');
        strengthText.textContent = 'Password strength: Medium';
    } else {
        strengthMeter.classList.add('strong');
        strengthText.textContent = 'Password strength: Strong';
    }
}

function validateConfirmPassword() {
    const passwordInput = document.getElementById('password');
    const confirmInput = document.getElementById('confirmPassword');
    const value = confirmInput.value;

    if (value === '') return setFieldError('confirmPassword', 'Please confirm your password');
    if (value !== passwordInput.value) return setFieldError('confirmPassword', 'Passwords do not match');

    setFieldValid('confirmPassword');
    return true;
}

function validateAge() {
    const input = document.getElementById('age');
    const value = input.value.trim();
    const rules = validationRules.age;

    if (value === '') return setFieldError('age', rules.errorMessages.empty);

    const age = parseInt(value, 10);
    if (isNaN(age)) return setFieldError('age', rules.errorMessages.invalid);
    if (age < rules.min || age > rules.max) return setFieldError('age', rules.errorMessages.range);

    setFieldValid('age');
    return true;
}

function validatePhone() {
    const input = document.getElementById('phone');
    const value = input.value.trim();
    const rules = validationRules.phone;

    if (value === '') return setFieldError('phone', rules.errorMessages.empty);
    if (!rules.pattern.test(value)) return setFieldError('phone', rules.errorMessages.invalid);

    setFieldValid('phone');
    return true;
}

function validateCountry() {
    const select = document.getElementById('country');
    const value = select.value;

    if (value === '') return setFieldError('country', 'Please select your country');

    setFieldValid('country');
    return true;
}

function validateGender() {
    const selectedGender = document.querySelector('input[name="gender"]:checked');

    if (!selectedGender) {
        setFieldError('gender', 'Please select your gender');
        return false;
    }

    clearFieldError('gender');
    validationState.gender = true;
    updateSubmitButtonState();
    return true;
}

function validateTerms() {
    const checkbox = document.getElementById('terms');

    if (!checkbox.checked) {
        setFieldError('terms', 'You must agree to the terms and conditions');
        return false;
    }

    clearFieldError('terms');
    validationState.terms = true;
    updateSubmitButtonState();
    return true;
}

function setFieldError(fieldName, message) {
    const input = document.getElementById(fieldName);
    const errorSpan = document.getElementById(`${fieldName}-error`);
    const successIndicator = document.getElementById(`${fieldName}-success`);

    if (input) {
        input.classList.remove('valid');
        input.classList.add('invalid');
    }

    if (errorSpan) {
        errorSpan.textContent = message;
        errorSpan.style.display = 'block';
    }

    if (successIndicator) successIndicator.classList.remove('show');

    validationState[fieldName] = false;
    updateSubmitButtonState();
}

function setFieldValid(fieldName) {
    const input = document.getElementById(fieldName);
    const errorSpan = document.getElementById(`${fieldName}-error`);
    const successIndicator = document.getElementById(`${fieldName}-success`);

    if (input) {
        input.classList.remove('invalid');
        input.classList.add('valid');
    }

    if (errorSpan) {
        errorSpan.textContent = '';
        errorSpan.style.display = 'none';
    }

    if (successIndicator) successIndicator.classList.add('show');

    validationState[fieldName] = true;
    updateSubmitButtonState();
}

function clearFieldError(fieldName) {
    const errorSpan = document.getElementById(`${fieldName}-error`);
    if (errorSpan) {
        errorSpan.textContent = '';
        errorSpan.style.display = 'none';
    }
}

function updateSubmitButtonState() {
    const submitBtn = document.getElementById('submitBtn');
    if (!submitBtn) return;

    const isFormValid = Object.values(validationState).every(value => value === true);

    submitBtn.disabled = !isFormValid;
    submitBtn.style.cursor = isFormValid ? 'pointer' : 'not-allowed';
}

function validateForm() {
    let isValid = true;

    if (!validateUsername()) isValid = false;
    if (!validateEmail()) isValid = false;
    if (!validatePassword()) isValid = false;
    if (!validateConfirmPassword()) isValid = false;
    if (!validateAge()) isValid = false;
    if (!validatePhone()) isValid = false;
    if (!validateCountry()) isValid = false;
    if (!validateGender()) isValid = false;
    if (!validateTerms()) isValid = false;

    return isValid;
}

function getFormData() {
    return {
        username: document.getElementById('username').value.trim(),
        email: document.getElementById('email').value.trim(),
        password: document.getElementById('password').value,
        confirmPassword: document.getElementById('confirmPassword').value,
        age: parseInt(document.getElementById('age').value, 10),
        phone: document.getElementById('phone').value.trim(),
        country: document.getElementById('country').value,
        gender: document.querySelector('input[name="gender"]:checked')?.value || '',
        terms: document.getElementById('terms').checked,
        newsletter: document.getElementById('newsletter').checked
    };
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        validateForm,
        getFormData,
        validationState,
        validationRules
    };
}
