const backButton = document.querySelector('.backButton');
const navItems = document.querySelectorAll('.navItem');

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    checkAuthState();
    setupEventListeners();
    setupPartnerInteractions();
});
function checkAuthState() {
    auth.onAuthStateChanged((user) => {
        if (user) {
            console.log('User is signed in:', user.email);
        } else {
            console.log('User is signed out, redirecting to login');
            window.location.href = 'index.html';
        }
    });
}

function setupEventListeners() {
    navItems.forEach((item, index) => {
        item.addEventListener('click', () => {
            handleNavClick(index);
        });
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            goBack();
        }
    });

    backButton.addEventListener('click', goBack);
}

function setupPartnerInteractions() {
    const partnerItems = document.querySelectorAll('.partnerItem');
    
    partnerItems.forEach((item, index) => {
        item.addEventListener('click', () => {
            handlePartnerClick(index);
        });
        
        item.addEventListener('mouseenter', () => {
            item.style.transform = 'translateY(-2px)';
        });
        
        item.addEventListener('mouseleave', () => {
            item.style.transform = 'translateY(0)';
        });
    });
}
function handlePartnerClick(partnerIndex) {
    const partners = [
        'Maiti Nepal',
        'Child Reach Nepal', 
        'amakomaya'
    ];
    
    const partner = partners[partnerIndex];
    console.log(`Partner clicked: ${partner}`);

    const partnerItem = document.querySelectorAll('.partnerItem')[partnerIndex];
    partnerItem.style.transform = 'scale(0.95)';
    setTimeout(() => {
        partnerItem.style.transform = 'scale(1)';
    }, 150);
    
    showPartnerInfo(partner);
}
function showPartnerInfo(partner) {
    const partnerInfo = {
        'Maiti Nepal': 'Maiti Nepal is dedicated to preventing trafficking of girls and women for sexual exploitation.',
        'Child Reach Nepal': 'Child Reach Nepal works to improve the lives of children through education and healthcare.',
        'amakomaya': 'amakomaya focuses on maternal and child health care in rural Nepal.'
    };
    
    const info = partnerInfo[partner] || 'Information about this partner will be available soon.';

    alert(`${partner}\n\n${info}`);
    
}

function handleNavClick(navIndex) {
    navItems.forEach(item => {
        item.classList.remove('active');
    });
    
    navItems[navIndex].classList.add('active');
    
    switch(navIndex) {
        case 0: // Home
            navigateToHome();
            break;
        case 1: // Donate
            navigateToDonation();
            break;
        case 2: // About
            break;
        case 3: // Logout
            logout();
            break;
    }
}

// Navigation functions
function goBack() {
    console.log('Going back...');
    
    if (document.referrer && document.referrer.includes(window.location.origin)) {
        window.history.back();
    } else {
        // Default to home page
        navigateToHome();
    }
}

function navigateToHome() {
    console.log('Navigating to home page');
    window.location.href = 'home.html';
}

function navigateToDonation() {
    console.log('Navigating to donation page');
    alert('Donation page will be implemented soon!');
}
function logout() {
    console.log('Logging out...');
    
    if (confirm('Are you sure you want to sign out?')) {
        auth.signOut().then(() => {
            console.log('Sign out successful');
            window.location.href = 'index.html';
        }).catch((error) => {
            console.error('Logout error:', error);
            alert('Error signing out. Please try again.');
        });
    }
}

function createPartnerModal(partner, info) {
    const existingModal = document.querySelector('.partner-modal');
    if (existingModal) {
        existingModal.remove();
    }

    const modalOverlay = document.createElement('div');
    modalOverlay.className = 'partner-modal';
    modalOverlay.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>${partner}</h3>
                <button class="close-button" onclick="this.parentElement.parentElement.parentElement.remove()">×</button>
            </div>
            <div class="modal-body">
                <p>${info}</p>
            </div>
            <div class="modal-footer">
                <button onclick="this.parentElement.parentElement.parentElement.remove()">Close</button>
            </div>
        </div>
    `;

    // Add styles for the modal
    modalOverlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 2000;
    `;

    const modalContent = modalOverlay.querySelector('.modal-content');
    modalContent.style.cssText = `
        background: white;
        border-radius: 12px;
        max-width: 400px;
        width: 90%;
        max-height: 80vh;
        overflow-y: auto;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
    `;

    const modalHeader = modalOverlay.querySelector('.modal-header');
    modalHeader.style.cssText = `
        padding: 20px 20px 10px 20px;
        border-bottom: 1px solid #eee;
        display: flex;
        justify-content: space-between;
        align-items: center;
    `;

    const closeButton = modalOverlay.querySelector('.close-button');
    closeButton.style.cssText = `
        background: none;
        border: none;
        font-size: 24px;
        cursor: pointer;
        color: #666;
        padding: 0;
        width: 30px;
        height: 30px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        transition: background-color 0.3s ease;
    `;

    const modalBody = modalOverlay.querySelector('.modal-body');
    modalBody.style.cssText = `
        padding: 20px;
        line-height: 1.6;
        color: #333;
    `;

    const modalFooter = modalOverlay.querySelector('.modal-footer');
    modalFooter.style.cssText = `
        padding: 10px 20px 20px 20px;
        border-top: 1px solid #eee;
        text-align: right;
    `;

    const footerButton = modalOverlay.querySelector('.modal-footer button');
    footerButton.style.cssText = `
        background: #4CAF50;
        color: white;
        border: none;
        padding: 8px 16px;
        border-radius: 6px;
        cursor: pointer;
        font-size: 14px;
        transition: background-color 0.3s ease;
    `;

    document.body.appendChild(modalOverlay);

    // Add event listeners for modal interactions
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) {
            modalOverlay.remove();
        }
    });

    closeButton.addEventListener('mouseenter', () => {
        closeButton.style.backgroundColor = '#f5f5f5';
    });

    closeButton.addEventListener('mouseleave', () => {
        closeButton.style.backgroundColor = 'transparent';
    });

    footerButton.addEventListener('mouseenter', () => {
        footerButton.style.backgroundColor = '#45a049';
    });

    footerButton.addEventListener('mouseleave', () => {
        footerButton.style.backgroundColor = '#4CAF50';
    });
}

// Utility functions
function showLoading() {
    console.log('Loading...');
}

function hideLoading() {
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
}

// Add smooth scrolling for better UX
function smoothScrollTo(element) {
    element.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

// Handle partner section visibility
function handlePartnerSectionVisibility() {
    const partnerSection = document.querySelector('.partnerSection');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1 });

    if (partnerSection) {
        partnerSection.style.opacity = '0';
        partnerSection.style.transform = 'translateY(20px)';
        partnerSection.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(partnerSection);
    }
}

// Initialize partner section animation
document.addEventListener('DOMContentLoaded', handlePartnerSectionVisibility);

// Export functions for global access
window.goBack = goBack;
window.navigateToHome = navigateToHome;
window.navigateToDonation = navigateToDonation;
window.logout = logout; 