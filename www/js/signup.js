const signupForm = document.getElementById('signupForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const confirmPasswordInput = document.getElementById('confirmPassword');
const signupButton = document.getElementById('signupButton');
const buttonText = document.getElementById('buttonText');
const loadingSpinner = document.getElementById('loadingSpinner');

// State variables
let loading = false;

// Form submission handler
signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    // Validation
    if (!email || !password || !confirmPassword) {
        showAlert('Error', 'Please fill in all fields');
        return;
    }
    
    if (password !== confirmPassword) {
        showAlert('Error', 'Passwords do not match');
        return;
    }

    if (password.length < 6) {
        showAlert('Error', 'Password must be at least 6 characters');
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
        const userCredential = await auth.createUserWithEmailAndPassword(email, password);
        console.log('Signup successful:', userCredential.user.email);
        
        window.location.href = 'home.html';
        
    } catch (error) {
        console.error('Signup error:', error);
        let errorMessage = 'Something went wrong';
        
        switch (error.code) {
            case 'auth/email-already-in-use':
                errorMessage = 'An account with this email already exists';
                break;
            case 'auth/invalid-email':
                errorMessage = 'Invalid email address';
                break;
            case 'auth/operation-not-allowed':
                errorMessage = 'Email/password accounts are not enabled. Please contact support';
                break;
            case 'auth/weak-password':
                errorMessage = 'Password is too weak. Please choose a stronger password';
                break;
            case 'auth/network-request-failed':
                errorMessage = 'Network error. Please check your connection';
                break;
            default:
                errorMessage = error.message || 'Signup failed';
        }
        
        showAlert('Signup Failed', errorMessage);
    } finally {
        setLoading(false);
    }
});

function setLoading(isLoading) {
    loading = isLoading;
    
    if (isLoading) {
        signupButton.disabled = true;
        buttonText.style.display = 'none';
        loadingSpinner.style.display = 'block';
        emailInput.disabled = true;
        passwordInput.disabled = true;
        confirmPasswordInput.disabled = true;
    } else {
        signupButton.disabled = false;
        buttonText.style.display = 'block';
        loadingSpinner.style.display = 'none';
        emailInput.disabled = false;
        passwordInput.disabled = false;
        confirmPasswordInput.disabled = false;
    }
}
function showAlert(title, message) {
    alert(`${title}: ${message}`);
    
}

function createCustomAlert(title, message) {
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

// Real-time password confirmation validation
confirmPasswordInput.addEventListener('input', () => {
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;
    
    if (confirmPassword && password !== confirmPassword) {
        confirmPasswordInput.style.borderColor = '#f44336';
    } else {
        confirmPasswordInput.style.borderColor = '#ccc';
    }
});

passwordInput.addEventListener('input', () => {
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;
    
    // Clear password validation
    if (password.length >= 6) {
        passwordInput.style.borderColor = '#ccc';
    }
    
    // Check confirm password match
    if (confirmPassword && password !== confirmPassword) {
        confirmPasswordInput.style.borderColor = '#f44336';
    } else if (confirmPassword) {
        confirmPasswordInput.style.borderColor = '#ccc';
    }
});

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

confirmPasswordInput.addEventListener('blur', () => {
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;
    if (confirmPassword && password !== confirmPassword) {
        confirmPasswordInput.style.borderColor = '#f44336';
    } else {
        confirmPasswordInput.style.borderColor = '#ccc';
    }
});

// Clear validation on input
emailInput.addEventListener('input', () => {
    emailInput.style.borderColor = '#ccc';
});

// Prevent form submission on Enter key if loading
document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && loading) {
        e.preventDefault();
    }
});

// Password strength indicator (optional enhancement)
passwordInput.addEventListener('input', () => {
    const password = passwordInput.value;
    let strength = 0;
    
    if (password.length >= 6) strength++;
    if (password.match(/[a-z]/)) strength++;
    if (password.match(/[A-Z]/)) strength++;
    if (password.match(/[0-9]/)) strength++;
    if (password.match(/[^a-zA-Z0-9]/)) strength++;
    
    // You can add visual feedback for password strength here
    // For example, change border color based on strength
    if (password.length > 0) {
        if (strength < 2) {
            passwordInput.style.borderColor = '#f44336';
        } else if (strength < 4) {
            passwordInput.style.borderColor = '#ff9800';
        } else {
            passwordInput.style.borderColor = '#4caf50';
        }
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