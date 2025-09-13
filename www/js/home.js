const tipText = document.getElementById('tipText');
const userName = document.getElementById('userName');

// Tips array (same as React Native)
const tips = [
    "Donate light summer clothes — breathable fabrics are most needed.",
    "Help kids stay dry! Old school raincoats or gumboots are welcome.",
    "Flood-affected areas need towels, mats, and waterproof bags — check your storeroom!",
    "Water bottles and storage containers are highly useful during monsoon.",
    "Old sandals or slippers? Give them a new home before they gather dust."
];

let currentTipIndex = 0;
let tipInterval;

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    initializeTips();
    checkAuthState();
    setupEventListeners();
});

// Initialize rotating tips
function initializeTips() {
    // Show first tip immediately
    updateTip();
    
    // Start rotating tips every 5 seconds
    tipInterval = setInterval(() => {
        currentTipIndex = (currentTipIndex + 1) % tips.length;
        updateTip();
    }, 5000);
}

// Update tip text with animation
function updateTip() {
    tipText.style.opacity = '0';
    tipText.style.transform = 'translateY(10px)';
    
    setTimeout(() => {
        tipText.textContent = tips[currentTipIndex];
        tipText.style.opacity = '1';
        tipText.style.transform = 'translateY(0)';
    }, 200);
}
function checkAuthState() {
    auth.onAuthStateChanged((user) => {
        if (user) {
            console.log('User is signed in:', user.email);
            updateUserName(user);
        } else {
            console.log('User is signed out, redirecting to login');
            window.location.href = 'index.html';
        }
    });
}

// Update user name in header
function updateUserName(user) {
    if (user.displayName) {
        userName.textContent = user.displayName;
    } else {
        const email = user.email;
        const name = email.split('@')[0];
        userName.textContent = name.charAt(0).toUpperCase() + name.slice(1);
    }
}
function setupEventListeners() {
    // Category item click handlers
    const catItems = document.querySelectorAll('.catItem');
    catItems.forEach((item, index) => {
        item.addEventListener('click', () => {
            handleCategoryClick(index);
        });
    });

    const navItems = document.querySelectorAll('.navItem');
    navItems.forEach((item, index) => {
        item.addEventListener('click', () => {
            handleNavClick(index);
        });
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            // Close any modals or return to previous page
            console.log('Escape key pressed');
        }
    });
}
function handleCategoryClick(categoryIndex) {
    const categories = ['Clothing', 'Toys', 'Electronics', 'Households'];
    const category = categories[categoryIndex];
    
    console.log(`Category clicked: ${category}`);
    
    const catItem = document.querySelectorAll('.catItem')[categoryIndex];
    catItem.style.transform = 'scale(0.95)';
    setTimeout(() => {
        catItem.style.transform = 'scale(1)';
    }, 150);
    sessionStorage.setItem('selectedCategory', category);
    window.location.href = 'donation.html';
}
function handleNavClick(navIndex) {
    document.querySelectorAll('.navItem').forEach(item => {
        item.classList.remove('active');
    });

    document.querySelectorAll('.navItem')[navIndex].classList.add('active');
    
    switch(navIndex) {
        case 0: // Home
            break;
        case 1: // Donate
            navigateToDonation();
            break;
        case 2: // About
            navigateToAbout();
            break;
        case 3: // Logout
            logout();
            break;
    }
}

// Navigation functions
function navigateToDonation() {
    console.log('Navigating to donation page');
    window.location.href = 'donation.html';
}

function navigateToAbout() {
    console.log('Navigating to about page');
    window.location.href = 'about.html';
}

// Logout function
function logout() {
    console.log('Logging out...');
    
    // Show confirmation dialog
    if (confirm('Are you sure you want to sign out?')) {
        auth.signOut().then(() => {
            // Sign-out successful, redirect to login
            console.log('Sign out successful');
            window.location.href = 'index.html';
        }).catch((error) => {
            console.error('Logout error:', error);
            alert('Error signing out. Please try again.');
        });
    }
}

// Utility functions
function showLoading() {
    // You can implement a loading overlay here
    console.log('Loading...');
}

function hideLoading() {
    // Hide loading overlay
    console.log('Loading complete');
}

// Error handling
function showError(message) {
    console.error('Error:', message);
    alert(`Error: ${message}`);
}

// Success handling
function showSuccess(message) {
    console.log('Success:', message);
    // You can implement a toast notification here
}

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (tipInterval) {
        clearInterval(tipInterval);
    }
});

// Handle page visibility changes (pause tips when tab is not visible)
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // Page is hidden, pause tip rotation
        if (tipInterval) {
            clearInterval(tipInterval);
            tipInterval = null;
        }
    } else {
        // Page is visible, resume tip rotation
        if (!tipInterval) {
            tipInterval = setInterval(() => {
                currentTipIndex = (currentTipIndex + 1) % tips.length;
                updateTip();
            }, 5000);
        }
    }
});

// Add some interactive features
function addHoverEffects() {
    // Add hover effects to category items
    const catItems = document.querySelectorAll('.catItem');
    catItems.forEach(item => {
        item.addEventListener('mouseenter', () => {
            item.style.transform = 'translateY(-2px)';
        });
        
        item.addEventListener('mouseleave', () => {
            item.style.transform = 'translateY(0)';
        });
    });
}

// Initialize hover effects
document.addEventListener('DOMContentLoaded', addHoverEffects);

// Export functions for global access
window.navigateToDonation = navigateToDonation;
window.navigateToAbout = navigateToAbout;
window.logout = logout; 