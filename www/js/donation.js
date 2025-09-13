const donationForm = document.getElementById('donationForm');
const typeSelect = document.getElementById('type');
const itemInput = document.getElementById('item');
const conditionInput = document.getElementById('condition');
const notesInput = document.getElementById('notes');
const fileInput = document.getElementById('fileInput');
const imagePreview = document.getElementById('imagePreview');
const previewImage = document.getElementById('previewImage');
const submitButton = document.getElementById('submitButton');
const submitText = document.getElementById('submitText');
const loadingSpinner = document.getElementById('loadingSpinner');

let selectedImage = null;
let isLoading = false;

let db, storage;

document.addEventListener('DOMContentLoaded', function() {
    console.log('Donation page loaded');
    console.log('Testing function accessibility:');
    console.log('pickImage:', typeof window.pickImage);
    console.log('openCamera:', typeof window.openCamera);
    console.log('handleFileSelect:', typeof window.handleFileSelect);
    
    initializeFirebase();
    checkAuthState();
    setupEventListeners();
    updateSubmitButton();
    checkPreselectedCategory();
});

function initializeFirebase() {
    try {
        db = firebase.firestore();
        storage = firebase.storage();
        console.log('Firebase services initialized');
    } catch (error) {
        console.error('Error initializing Firebase:', error);
        showError('Failed to initialize Firebase services');
    }
}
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
    typeSelect.addEventListener('change', updateSubmitButton);
    itemInput.addEventListener('input', updateSubmitButton);
    conditionInput.addEventListener('input', updateSubmitButton);
    fileInput.addEventListener('change', handleFileSelect);

    donationForm.addEventListener('submit', (e) => {
        e.preventDefault();
        handleSubmit();
    });
    const backButton = document.querySelector('.backButton');
    if (backButton) {
        backButton.addEventListener('click', goBack);
        console.log('Back button event listener added');
    } else {
        console.error('Back button not found!');
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            goBack();
        }
    });
    
    console.log('File input event listeners set up');
    console.log('File input element:', fileInput);
}
function updateSubmitButton() {
    const isFormValid = typeSelect.value && 
                       itemInput.value.trim() && 
                       conditionInput.value.trim() && 
                       selectedImage;
    
    submitButton.disabled = !isFormValid || isLoading;
    
    if (isFormValid && !isLoading) {
        submitButton.classList.remove('disabled');
    } else {
        submitButton.classList.add('disabled');
    }
}


function pickImage() {
    alert('pickImage function called!');
    console.log('Opening gallery...');

    const galleryButton = document.querySelector('.imageButton:first-child');
    galleryButton.style.transform = 'scale(0.95)';
    setTimeout(() => {
        galleryButton.style.transform = 'scale(1)';
    }, 150);
    fileInput.removeAttribute('capture');
    fileInput.click();
}
function openCamera() {
    alert('openCamera function called!');
    console.log('Opening camera...');
    
    const cameraButton = document.querySelector('.imageButton:last-child');
    cameraButton.style.transform = 'scale(0.95)';
    setTimeout(() => {
        cameraButton.style.transform = 'scale(1)';
    }, 150);
    
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        fileInput.setAttribute('capture', 'environment');
        fileInput.click();
        
        setTimeout(() => {
            fileInput.removeAttribute('capture');
        }, 100);
    } else {
        console.log('Camera not supported, using file picker instead');
        showError('Camera not supported in this browser. Please use the Gallery button to select an image.');
        fileInput.removeAttribute('capture');
        fileInput.click();
    }
}

function handleFileSelect(event) {
    const file = event.target.files[0];
    if (file) {
        console.log('File selected:', file.name, file.type, file.size);
        
        if (!file.type.startsWith('image/')) {
            showError('Please select an image file (JPEG, PNG, GIF, etc.)');
            fileInput.value = '';
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            showError('Image size should be less than 5MB. Please choose a smaller image.');
            fileInput.value = '';
            return;
        }
        if (file.size < 1024) {
            showError('Image file seems too small. Please select a valid image.');
            fileInput.value = '';
            return;
        }
        
        selectedImage = file;
        displayImagePreview(file);
        updateSubmitButton();
        showSuccess(`Image "${file.name}" selected successfully!`);
    } else {
        console.log('No file selected');
    }
}

function displayImagePreview(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        previewImage.src = e.target.result;
        imagePreview.style.display = 'block';
    };
    reader.readAsDataURL(file);
}

// Remove selected image
function removeImage() {
    selectedImage = null;
    imagePreview.style.display = 'none';
    previewImage.src = '';
    fileInput.value = '';
    updateSubmitButton();
}
async function uploadImageToStorage(imageFile) {
    try {
        const filename = `donations/${Date.now()}-${Math.random().toString(36).substring(2)}`;
        const imageRef = storage.ref().child(filename);
        
        // Upload the file
        const snapshot = await imageRef.put(imageFile);
        
        // Get download URL
        const downloadURL = await snapshot.ref.getDownloadURL();
        console.log('Image uploaded successfully:', downloadURL);
        return downloadURL;
    } catch (error) {
        console.error('Error uploading image:', error);
        throw new Error('Failed to upload image');
    }
}

// Save donation to Firestore
async function saveDonationToFirestore(donationData) {
    try {
        const docRef = await db.collection('donations').add({
            ...donationData,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            status: 'pending',
            userId: auth.currentUser.uid,
            userEmail: auth.currentUser.email
        });
        
        console.log('Donation saved with ID:', docRef.id);
        return docRef.id;
    } catch (error) {
        console.error('Error saving donation:', error);
        throw new Error('Failed to save donation');
    }
}

// Handle form submission
async function handleSubmit() {
    // Validate form
    if (!typeSelect.value || !itemInput.value.trim() || !conditionInput.value.trim() || !selectedImage) {
        showError('Please fill in all required fields marked with *');
        return;
    }

    setLoading(true);

    try {
        // Show upload progress
        showUploadProgress();
        
        // 1. Upload image to Firebase Storage
        const imageUrl = await uploadImageToStorage(selectedImage);
        
        // 2. Prepare donation data
        const donationData = {
            type: typeSelect.value,
            item: itemInput.value.trim(),
            condition: conditionInput.value.trim(),
            notes: notesInput.value.trim(),
            imageUrl: imageUrl,
        };
        
        // 3. Save to Firestore
        await saveDonationToFirestore(donationData);
        
        // 4. Show success message and reset form
        showSuccess('Thank you! Your donation has been submitted successfully.');
        
        // Reset form
        resetForm();
        
        // Navigate back to home after a short delay
        setTimeout(() => {
            navigateToHome();
        }, 2000);
        
    } catch (error) {
        console.error('Error submitting donation:', error);
        showError('Failed to submit donation. Please try again.');
    } finally {
        setLoading(false);
        hideUploadProgress();
    }
}

// Set loading state
function setLoading(loading) {
    isLoading = loading;
    
    if (loading) {
        submitButton.disabled = true;
        submitText.style.display = 'none';
        loadingSpinner.style.display = 'block';
        
        // Disable form inputs
        typeSelect.disabled = true;
        itemInput.disabled = true;
        conditionInput.disabled = true;
        notesInput.disabled = true;
        
        // Disable image buttons
        document.querySelectorAll('.imageButton').forEach(btn => {
            btn.disabled = true;
        });
    } else {
        submitButton.disabled = false;
        submitText.style.display = 'block';
        loadingSpinner.style.display = 'none';
        
        // Enable form inputs
        typeSelect.disabled = false;
        itemInput.disabled = false;
        conditionInput.disabled = false;
        notesInput.disabled = false;
        
        // Enable image buttons
        document.querySelectorAll('.imageButton').forEach(btn => {
            btn.disabled = false;
        });
        
        updateSubmitButton();
    }
}

// Reset form
function resetForm() {
    typeSelect.value = '';
    itemInput.value = '';
    conditionInput.value = '';
    notesInput.value = '';
    removeImage();
    updateSubmitButton();
}

// Show upload progress
function showUploadProgress() {
    // You can implement a progress bar here
    console.log('Upload started...');
}

// Hide upload progress
function hideUploadProgress() {
    console.log('Upload completed');
}

// Navigation functions
function navigateToHome() {
    console.log('Navigating to home page');
    window.location.href = 'home.html';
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
            showError('Error signing out. Please try again.');
        });
    }
}

// Utility functions
function showError(message) {
    console.error('Error:', message);
    
    // Create error notification
    createNotification(message, 'error');
}

function showSuccess(message) {
    console.log('Success:', message);
    
    // Create success notification
    createNotification(message, 'success');
}

// Create notification
function createNotification(message, type) {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());

    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-message">${message}</span>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
    `;

    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'error' ? '#f44336' : '#4caf50'};
        color: white;
        padding: 12px 16px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 2000;
        max-width: 300px;
        animation: slideIn 0.3s ease-out;
    `;

    const notificationContent = notification.querySelector('.notification-content');
    notificationContent.style.cssText = `
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
    `;

    const closeButton = notification.querySelector('.notification-close');
    closeButton.style.cssText = `
        background: none;
        border: none;
        color: white;
        font-size: 18px;
        cursor: pointer;
        padding: 0;
        width: 20px;
        height: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
    `;

    document.body.appendChild(notification);

    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// Add slide-in animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);

// Check for pre-selected category from home page
function checkPreselectedCategory() {
    const selectedCategory = sessionStorage.getItem('selectedCategory');
    if (selectedCategory) {
        // Map category names to select options
        const categoryMap = {
            'Clothing': 'clothing',
            'Toys': 'toys',
            'Electronics': 'electronics',
            'Households': 'households'
        };
        
        const optionValue = categoryMap[selectedCategory];
        if (optionValue) {
            typeSelect.value = optionValue;
            updateSubmitButton();
            console.log(`Pre-selected category: ${selectedCategory}`);
        }
        
        // Clear the session storage
        sessionStorage.removeItem('selectedCategory');
    }
}

// Export functions for global access - moved to end of file
console.log('Exporting functions to window...');
window.pickImage = pickImage;
window.openCamera = openCamera;
window.removeImage = removeImage;
window.handleFileSelect = handleFileSelect;
window.updateSubmitButton = updateSubmitButton;
window.handleSubmit = handleSubmit;
window.firebaseHandleSubmit = handleSubmit;
window.navigateToHome = navigateToHome;
window.navigateToAbout = navigateToAbout;
window.logout = logout;

console.log('Functions exported. Testing accessibility:');
console.log('window.pickImage:', typeof window.pickImage);
console.log('window.openCamera:', typeof window.openCamera);
console.log('window.handleFileSelect:', typeof window.handleFileSelect); 