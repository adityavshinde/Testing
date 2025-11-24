const { Builder, By, until, Key } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const { expect } = require('chai');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:3000';
const SCREENSHOT_DIR = path.join(__dirname, '../screenshots');
const TEST_TIMEOUT = 10000;

const validUserData = {
    username: 'testuser123',
    email: 'test@example.com',
    password: 'Test@1234',
    confirmPassword: 'Test@1234',
    age: '25',
    phone: '9876543210',
    country: 'IN',
    gender: 'male'
};

const invalidUserData = {
    username: 'a',
    email: 'invalid-email',
    password: '123',
    confirmPassword: '456',
    age: '15',
    phone: '123',
    country: '',
    gender: ''
};

describe('Client-Side Bypass Testing', function() {
    this.timeout(TEST_TIMEOUT);
    
    let driver;
    let testCounter = 1;
    
    before(async function() {
        if (!fs.existsSync(SCREENSHOT_DIR)) {
            fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
        }
        
        const options = new chrome.Options();
        options.addArguments('--headless');
        options.addArguments('--disable-gpu');
        options.addArguments('--no-sandbox');
        options.addArguments('--disable-dev-shm-usage');
        options.addArguments('--window-size=1920,1080');
        
        driver = await new Builder()
            .forBrowser('chrome')
            .setChromeOptions(options)
            .build();
    });
    
    after(async function() {
        if (driver) {
            await driver.quit();
        }
    });
    
    async function takeScreenshot(testName) {
        try {
            const screenshot = await driver.takeScreenshot();
            const filename = `${String(testCounter).padStart(2, '0')}-${testName}.png`;
            const filepath = path.join(SCREENSHOT_DIR, filename);
            fs.writeFileSync(filepath, screenshot, 'base64');
            testCounter++;
        } catch {}
    }
    
    async function fillValidForm() {
        await driver.findElement(By.id('username')).sendKeys(validUserData.username);
        await driver.findElement(By.id('email')).sendKeys(validUserData.email);
        await driver.findElement(By.id('password')).sendKeys(validUserData.password);
        await driver.findElement(By.id('confirmPassword')).sendKeys(validUserData.confirmPassword);
        await driver.findElement(By.id('age')).sendKeys(validUserData.age);
        await driver.findElement(By.id('phone')).sendKeys(validUserData.phone);
        await driver.findElement(By.id('country')).sendKeys(validUserData.country);
        await driver.findElement(By.css(`input[name="gender"][value="${validUserData.gender}"]`)).click();
        await driver.findElement(By.id('terms')).click();
    }
    
    async function waitForElement(locator, timeout = 5000) {
        return await driver.wait(until.elementLocated(locator), timeout);
    }
    
    describe('TC00: Valid Form Submission (Baseline)', function() {
        it('should successfully submit with valid data', async function() {            
            await driver.get(BASE_URL);
            await driver.sleep(1000);
            
            await fillValidForm();
            await takeScreenshot('valid-form-filled');
            
            const submitBtn = await driver.findElement(By.id('submitBtn'));
            const isEnabled = await submitBtn.isEnabled();
            expect(isEnabled).to.be.true;
            
            await submitBtn.click();
            await driver.sleep(2000);
            
            await takeScreenshot('valid-submission-result');
            
            const modalPresent = await driver.findElements(By.id('successModal'));
            expect(modalPresent.length).to.be.greaterThan(0);
        });
    });
    
    describe('TC01: Bypass maxlength Attribute', function() {
        it('should be rejected by server when maxlength is removed', async function() {
            await driver.get(BASE_URL);
            await driver.sleep(1000);
            
            await fillValidForm();
            
            await driver.executeScript(`
                document.getElementById('username').removeAttribute('maxlength');
            `);
            
            const usernameField = await driver.findElement(By.id('username'));
            await usernameField.clear();
            await usernameField.sendKeys('a'.repeat(50));
            
            await takeScreenshot('maxlength-removed');
            
            await driver.executeScript(`document.getElementById('submitBtn').disabled = false;`);
            await driver.findElement(By.id('submitBtn')).click();
            await driver.sleep(2000);
            
            await takeScreenshot('maxlength-bypass-result');
            
            const formStatus = await driver.findElement(By.id('formStatus'));
            const statusText = await formStatus.getText();
            expect(statusText).to.include('validation');
        });
    });
    
    describe('TC02: Invalid Email', function() {
        it('should be rejected by server with invalid email', async function() {
            await driver.get(BASE_URL);
            await driver.sleep(1000);
            
            await fillValidForm();
            
            await driver.executeScript(`window.validateEmail = function() { return true; };`);
            
            const emailField = await driver.findElement(By.id('email'));
            await emailField.clear();
            await emailField.sendKeys('invalid-email-format');
            
            await takeScreenshot('invalid-email-entered');
            
            await driver.executeScript(`document.getElementById('submitBtn').disabled = false;`);
            await driver.findElement(By.id('submitBtn')).click();
            await driver.sleep(2000);
            
            await takeScreenshot('invalid-email-result');
            
            const formStatus = await driver.findElement(By.id('formStatus'));
            const statusText = await formStatus.getText();
            expect(statusText).to.include('validation');
        });
    });
    
    describe('TC03: Weak Password', function() {
        it('should be rejected by server with weak password', async function() {
            await driver.get(BASE_URL);
            await driver.sleep(1000);
            
            await fillValidForm();
            
            await driver.executeScript(`
                window.validatePassword = function() { return true; };
                window.validateConfirmPassword = function() { return true; };
            `);
            
            const passwordField = await driver.findElement(By.id('password'));
            await passwordField.clear();
            await passwordField.sendKeys('12345');
            
            const confirmField = await driver.findElement(By.id('confirmPassword'));
            await confirmField.clear();
            await confirmField.sendKeys('12345');
            
            await takeScreenshot('weak-password-entered');
            
            await driver.executeScript(`document.getElementById('submitBtn').disabled = false;`);
            await driver.findElement(By.id('submitBtn')).click();
            await driver.sleep(2000);
            
            await takeScreenshot('weak-password-result');
            
            const formStatus = await driver.findElement(By.id('formStatus'));
            const statusText = await formStatus.getText();
            expect(statusText).to.include('validation');
        });
    });
    
    describe('TC04: Invalid Age', function() {
        it('should be rejected by server with invalid age', async function() {
            await driver.get(BASE_URL);
            await driver.sleep(1000);
            
            await fillValidForm();
            
            await driver.executeScript(`document.getElementById('age').type = 'text';`);
            
            const ageField = await driver.findElement(By.id('age'));
            await ageField.clear();
            await ageField.sendKeys('-5');
            
            await takeScreenshot('invalid-age-entered');
            
            await driver.executeScript(`document.getElementById('submitBtn').disabled = false;`);
            await driver.findElement(By.id('submitBtn')).click();
            await driver.sleep(2000);
            
            await takeScreenshot('invalid-age-result');
            
            const formStatus = await driver.findElement(By.id('formStatus'));
            const statusText = await formStatus.getText();
            expect(statusText).to.include('validation');
        });
    });
    
    describe('TC05: Empty Required Fields', function() {
        it('should be rejected by server with empty fields', async function() {
            await driver.get(BASE_URL);
            await driver.sleep(1000);
            
            await driver.executeScript(`
                document.querySelectorAll('[required]').forEach(el => {
                    el.removeAttribute('required');
                });
            `);
            
            await driver.findElement(By.id('terms')).click();
            await takeScreenshot('required-removed');
            
            await driver.executeScript(`document.getElementById('submitBtn').disabled = false;`);
            await driver.findElement(By.id('submitBtn')).click();
            await driver.sleep(2000);
            
            await takeScreenshot('empty-fields-result');
            
            const formStatus = await driver.findElement(By.id('formStatus'));
            const statusText = await formStatus.getText();
            expect(statusText).to.include('validation');
        });
    });
    
    describe('TC06: SQL Injection Attempt', function() {
        it('should be detected and rejected by server', async function() {
            await driver.get(BASE_URL);
            await driver.sleep(1000);
            
            await fillValidForm();
            
            const usernameField = await driver.findElement(By.id('username'));
            await usernameField.clear();
            await usernameField.sendKeys("admin'--");
            
            await takeScreenshot('sql-injection-attempt');
            
            await driver.executeScript(`document.getElementById('submitBtn').disabled = false;`);
            await driver.findElement(By.id('submitBtn')).click();
            await driver.sleep(2000);
            
            await takeScreenshot('sql-injection-result');
            
            const formStatus = await driver.findElement(By.id('formStatus'));
            const statusText = await formStatus.getText();
            expect(statusText).to.include('validation');
        });
    });
    
    describe('TC07: XSS Injection Attempt', function() {
        it('should be detected and rejected by server', async function() {
            await driver.get(BASE_URL);
            await driver.sleep(1000);
            
            await fillValidForm();
            
            const usernameField = await driver.findElement(By.id('username'));
            await usernameField.clear();
            await usernameField.sendKeys("<script>alert('XSS')</script>");
            
            await takeScreenshot('xss-injection-attempt');
            
            await driver.executeScript(`document.getElementById('submitBtn').disabled = false;`);
            await driver.findElement(By.id('submitBtn')).click();
            await driver.sleep(2000);
            
            await takeScreenshot('xss-injection-result');
            
            const formStatus = await driver.findElement(By.id('formStatus'));
            const statusText = await formStatus.getText();
            expect(statusText).to.include('validation');
        });
    });
});

if (require.main === module) {
    console.log('Running bypass tests directly...');
}
