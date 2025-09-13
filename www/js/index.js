// DOM Elements
const loginForm = document.getElementById('loginForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const loginButton = document.getElementById('loginButton');
const buttonText = document.getElementById('buttonText');
const loadingSpinner = document.getElementById('loadingSpinner');

// State variables
let loading = false;

// Form submission handler
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    // Validation
    if (!email || !password) {
        showAlert('Error', 'Please enter email and password');
        return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showAlert('Error', 'Please enter a valid email address');
        return;
    }

    setLoading(true);

    try {
        // Firebase Authentication
        const userCredential = await auth.signInWithEmailAndPassword(email, password);
        console.log('Login successful:', userCredential.user.email);
        
        window.location.href = 'home.html';
        
    } catch (error) {
        console.error('Login error:', error);
        let errorMessage = 'Something went wrong';
        
        // Handle specific Firebase auth errors
        switch (error.code) {
            case 'auth/user-not-found':
                errorMessage = 'No account found with this email address';
                break;
            case 'auth/wrong-password':
                errorMessage = 'Incorrect password';
                break;
            case 'auth/invalid-email':
                errorMessage = 'Invalid email address';
                break;
            case 'auth/user-disabled':
                errorMessage = 'This account has been disabled';
                break;
            case 'auth/too-many-requests':
                errorMessage = 'Too many failed attempts. Please try again later';
                break;
            case 'auth/network-request-failed':
                errorMessage = 'Network error. Please check your connection';
                break;
            default:
                errorMessage = error.message || 'Login failed';
        }
        
        showAlert('Login Failed', errorMessage);
    } finally {
        setLoading(false);
    }
});

// Loading state management
function setLoading(isLoading) {
    loading = isLoading;
    
    if (isLoading) {
        loginButton.disabled = true;
        buttonText.style.display = 'none';
        loadingSpinner.style.display = 'block';
        emailInput.disabled = true;
        passwordInput.disabled = true;
    } else {
        loginButton.disabled = false;
        buttonText.style.display = 'block';
        loadingSpinner.style.display = 'none';
        emailInput.disabled = false;
        passwordInput.disabled = false;
    }
}

function showAlert(title, message) {
    alert(`${title}: ${message}`);
}
function createCustomAlert(title, message) {
    // Remove existing alert if present
    const existingAlert = document.querySelector('.custom-alert');
    if (existingAlert) {
        existingAlert.remove();
    }

    const alertOverlay = document.createElement('div');
    alertOverlay.className = 'custom-alert';
    alertOverlay.innerHTML = `
        <div class="alert-content">
            <h3>${title}</h3>
            <p>${message}</p>
            <button onclick="this.parentElement.parentElement.remove()">OK</button>
        </div>
    `;

    alertOverlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1000;
    `;

    const alertContent = alertOverlay.querySelector('.alert-content');
    alertContent.style.cssText = `
        background: white;
        padding: 20px;
        border-radius: 8px;
        max-width: 300px;
        text-align: center;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    `;

    const okButton = alertOverlay.querySelector('button');
    okButton.style.cssText = `
        background: #2E7D32;
        color: white;
        border: none;
        padding: 8px 16px;
        border-radius: 4px;
        cursor: pointer;
        margin-top: 10px;
    `;

    document.body.appendChild(alertOverlay);
}

// Input validation on blur
emailInput.addEventListener('blur', () => {
    const email = emailInput.value.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        emailInput.style.borderColor = '#f44336';
    } else {
        emailInput.style.borderColor = '#ccc';
    }
});

passwordInput.addEventListener('blur', () => {
    const password = passwordInput.value;
    if (password && password.length < 6) {
        passwordInput.style.borderColor = '#f44336';
    } else {
        passwordInput.style.borderColor = '#ccc';
    }
});

// Clear validation on input
emailInput.addEventListener('input', () => {
    emailInput.style.borderColor = '#ccc';
});

passwordInput.addEventListener('input', () => {
    passwordInput.style.borderColor = '#ccc';
});

// Prevent form submission on Enter key if loading
document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && loading) {
        e.preventDefault();
    }
});

// Check if user is already logged in
auth.onAuthStateChanged((user) => {
    if (user) {
        // User is signed in, redirect to home page
        console.log('User is already signed in:', user.email);
        window.location.href = 'home.html';
    }
}); 