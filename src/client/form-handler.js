const API_BASE_URL = 'http://localhost:3000';
const API_ENDPOINTS = {
    register: '/api/register',
    checkUsername: '/api/check-username',
    checkEmail: '/api/check-email'
};

document.addEventListener('DOMContentLoaded', function() {
    setupFormSubmission();
    setupModalHandlers();
    console.log('Form handler initialized');
});

function setupFormSubmission() {
    const form = document.getElementById('registrationForm');
    if (form) {
        form.addEventListener('submit', handleFormSubmit);
    }
}

async function handleFormSubmit(event) {
    event.preventDefault();
    console.log('Form submission initiated');

    if (!validateForm()) {
        console.log('Client-side validation failed');
        showFormStatus('Please correct the errors before submitting', 'error');
        return;
    }

    const formData = getFormData();
    console.log('Form data collected:', { ...formData, password: '***', confirmPassword: '***' });

    const submitBtn = document.getElementById('submitBtn');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.innerHTML = 'Submitting... <span class="loading"></span>';

    try {
        const response = await submitRegistration(formData);
        console.log('Server response:', response);

        if (response.success) {
            showSuccessModal();
            setTimeout(() => {
                resetForm();
            }, 2000);
        } else {
            showFormStatus(response.message || 'Registration failed. Please try again.', 'error');
        }
    } catch (error) {
        console.error('Form submission error:', error);

        if (error.message.includes('validation')) {
            showFormStatus('Server validation failed: ' + error.message, 'error');
        } else if (error.message.includes('network')) {
            showFormStatus('Network error. Please check if the server is running.', 'error');
        } else {
            showFormStatus('An unexpected error occurred. Please try again.', 'error');
        }
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
    }
}

async function submitRegistration(formData) {
    const url = API_BASE_URL + API_ENDPOINTS.register;
    console.log('Submitting to:', url);

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        console.log('Response status:', response.status);
        console.log('Response headers:', [...response.headers.entries()]);

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || `Server error: ${response.status}`);
        }

        return data;
    } catch (error) {
        if (error.name === 'TypeError' && error.message.includes('fetch')) {
            throw new Error('Network error: Unable to connect to server. Please ensure the server is running.');
        }
        throw error;
    }
}

function showFormStatus(message, type) {
    const statusDiv = document.getElementById('formStatus');
    if (!statusDiv) return;

    statusDiv.classList.remove('success', 'error');
    statusDiv.classList.add(type);
    statusDiv.textContent = message;
    statusDiv.style.display = 'block';

    setTimeout(() => {
        statusDiv.style.display = 'none';
    }, 5000);
}

function showSuccessModal() {
    const modal = document.getElementById('successModal');
    if (modal) {
        modal.classList.add('show');
        const modalContent = modal.querySelector('.modal-content');
        if (modalContent) {
            modalContent.style.animation = 'none';
            setTimeout(() => {
                modalContent.style.animation = 'scaleIn 0.3s ease';
            }, 10);
        }
    }
}

function closeModal() {
    const modal = document.getElementById('successModal');
    if (modal) {
        modal.classList.remove('show');
    }
}

function setupModalHandlers() {
    const termsLink = document.getElementById('termsLink');
    if (termsLink) {
        termsLink.addEventListener('click', function(e) {
            e.preventDefault();
            showTermsModal();
        });
    }

    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                modal.classList.remove('show');
            }
        });
    });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeAllModals();
        }
    });
}

function showTermsModal() {
    const modal = document.getElementById('termsModal');
    if (modal) {
        modal.classList.add('show');
    }
}

function closeTermsModal() {
    const modal = document.getElementById('termsModal');
    if (modal) {
        modal.classList.remove('show');
    }
}

function acceptTerms() {
    const termsCheckbox = document.getElementById('terms');
    if (termsCheckbox) {
        termsCheckbox.checked = true;
        validateTerms();
    }
    closeTermsModal();
}

function closeAllModals() {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.classList.remove('show');
    });
}

function resetForm() {
    const form = document.getElementById('registrationForm');
    if (!form) return;

    form.reset();

    const inputs = form.querySelectorAll('input, select');
    inputs.forEach(input => {
        input.classList.remove('valid', 'invalid');
    });

    const errorMessages = form.querySelectorAll('.error-message');
    errorMessages.forEach(span => {
        span.textContent = '';
        span.style.display = 'none';
    });

    const successIndicators = form.querySelectorAll('.success-indicator');
    successIndicators.forEach(indicator => {
        indicator.classList.remove('show');
    });

    Object.keys(validationState).forEach(key => {
        validationState[key] = false;
    });

    updatePasswordStrength(0);

    const submitBtn = document.getElementById('submitBtn');
    if (submitBtn) {
        submitBtn.disabled = true;
    }

    const statusDiv = document.getElementById('formStatus');
    if (statusDiv) {
        statusDiv.style.display = 'none';
    }

    console.log('Form reset to initial state');
}

async function checkUsernameAvailability(username) {
    const url = API_BASE_URL + API_ENDPOINTS.checkUsername;

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username })
        });

        const data = await response.json();
        return data.available;
    } catch (error) {
        console.error('Error checking username availability:', error);
        return true;
    }
}

async function checkEmailAvailability(email) {
    const url = API_BASE_URL + API_ENDPOINTS.checkEmail;

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email })
        });

        const data = await response.json();
        return data.available;
    } catch (error) {
        console.error('Error checking email availability:', error);
        return true;
    }
}

function sanitizeInput(input) {
    const div = document.createElement('div');
    div.textContent = input;
    return div.innerHTML;
}

function logFormInteraction(action, field, value) {
    console.log(`[Form Interaction] ${action} - Field: ${field}, Value: ${typeof value === 'string' ? sanitizeInput(value) : value}`);
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        API_BASE_URL,
        API_ENDPOINTS,
        submitRegistration,
        resetForm,
        sanitizeInput
    };
}

window.closeModal = closeModal;
window.closeTermsModal = closeTermsModal;
window.acceptTerms = acceptTerms;
