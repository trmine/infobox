// ===== Authentication System =====

// ===== Initialize Default Admin Account =====
function initializeDefaultAccount() {
    const users = JSON.parse(localStorage.getItem('robloxUsers') || '[]');
    
    // Check if admin account exists
    const adminExists = users.some(u => u.email === 'admin@robloxhub.com');
    
    if (!adminExists) {
        users.push({
            id: Date.now(),
            username: 'Admin',
            email: 'admin@robloxhub.com',
            password: 'Admin@123', // In production, this would be hashed
            profilePicture: null,
            createdAt: new Date().toISOString()
        });
        localStorage.setItem('robloxUsers', JSON.stringify(users));
    }
}

// ===== Check User Session =====
function checkUserSession() {
    const currentUser = JSON.parse(localStorage.getItem('robloxCurrentUser'));
    return currentUser;
}

// ===== Redirect Non-Logged Users =====
function requireLogin() {
    const currentUser = checkUserSession();
    if (!currentUser && !window.location.pathname.includes('login') && !window.location.pathname.includes('register')) {
        // Only redirect on admin page
        if (window.location.pathname.includes('admin.html')) {
            window.location.href = 'login.html';
        }
    }
}

// ===== Update UI with User Info =====
function updateUserUI() {
    const currentUser = checkUserSession();
    const adminLink = document.querySelector('.admin-link');
    
    if (currentUser && adminLink) {
        // Mark user as online
        updateUserOnlineStatus(currentUser.id, true);
        
        // Create a user menu with profile picture
        const userMenu = document.createElement('div');
        userMenu.className = 'user-menu';
        
        const profilePicStyle = currentUser.profilePicture ? 
            `background-image: url('${currentUser.profilePicture}')` : '';
        
        userMenu.innerHTML = `
            <a href="profile.html" style="text-decoration: none; display: flex; align-items: center; gap: 0.5rem;">
                <div class="navbar-profile-pic" style="${profilePicStyle}">
                    ${currentUser.profilePicture ? '' : '👤'}
                </div>
                <span class="user-welcome">${currentUser.username}</span>
            </a>
            <div class="nav-notifications" style="position: relative;">
                <button class="notification-btn" onclick="toggleNotifications()" style="background: none; border: none; color: var(--text-light); font-size: 1.2rem; cursor: pointer; padding: 0.5rem; position: relative;">
                    🔔
                    <span id="notificationBadge" class="notification-badge" style="display: none;">0</span>
                </button>
                <div id="notificationsDropdown" class="notifications-dropdown" style="display: none;">
                    <div class="notifications-header">
                        <h4>Notifications</h4>
                        <button onclick="markAllAsRead()" style="background: none; border: none; color: var(--primary-color); cursor: pointer;">Mark all read</button>
                    </div>
                    <div id="notificationsList" class="notifications-list">
                        <!-- Notifications will be populated here -->
                    </div>
                </div>
            </div>
            <a href="messages.html" class="nav-link" style="margin: 0; padding: 0.5rem 1rem; position: relative;">
                💬 Messages
                <span id="messageNotificationBadge" class="message-badge" style="display: none;">0</span>
            </a>
            <button class="btn-logout-nav" onclick="logoutUser()">Logout</button>
        `;
        adminLink.replaceWith(userMenu);
        
        // Update message badge and setup refresh
        updateMessageNotificationBadge();
        updateNotificationBadge();
        setInterval(updateMessageNotificationBadge, 2000);
        setInterval(updateNotificationBadge, 2000);
    }
}

// ===== Update User Online Status =====
function updateUserOnlineStatus(userId, isOnline) {
    const users = JSON.parse(localStorage.getItem('robloxUsers') || '[]');
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex !== -1) {
        users[userIndex].isOnline = isOnline;
        users[userIndex].lastSeen = new Date().toISOString();
        localStorage.setItem('robloxUsers', JSON.stringify(users));
    }
}

// ===== Update Message Notification Badge =====
function updateMessageNotificationBadge() {
    const currentUser = checkUserSession();
    if (!currentUser) return;
    
    const allMessages = JSON.parse(localStorage.getItem('robloxMessages') || '[]');
    const unreadCount = allMessages.filter(m => m.to === currentUser.id && !m.read).length;
    const badge = document.getElementById('messageNotificationBadge');
    
    if (badge) {
        if (unreadCount > 0) {
            badge.textContent = unreadCount;
            badge.style.display = 'flex';
        } else {
            badge.style.display = 'none';
        }
    }
}

// ===== Update Notification Badge =====
function updateNotificationBadge() {
    const currentUser = checkUserSession();
    if (!currentUser) return;
    
    const notifications = JSON.parse(localStorage.getItem('robloxNotifications') || '[]');
    const unreadCount = notifications.filter(n => n.userId === currentUser.id && !n.read).length;
    const badge = document.getElementById('notificationBadge');
    
    if (badge) {
        if (unreadCount > 0) {
            badge.textContent = unreadCount;
            badge.style.display = 'flex';
        } else {
            badge.style.display = 'none';
        }
    }
}

// ===== Toggle Notifications Dropdown =====
function toggleNotifications() {
    const dropdown = document.getElementById('notificationsDropdown');
    if (dropdown) {
        const isVisible = dropdown.style.display === 'block';
        dropdown.style.display = isVisible ? 'none' : 'block';
        if (!isVisible) {
            displayNotifications();
        }
    }
}

// ===== Display Notifications =====
function displayNotifications() {
    const notificationsList = document.getElementById('notificationsList');
    if (!notificationsList) return;
    
    const currentUser = checkUserSession();
    if (!currentUser) return;
    
    const notifications = JSON.parse(localStorage.getItem('robloxNotifications') || '[]');
    const userNotifications = notifications.filter(n => n.userId === currentUser.id);
    
    if (userNotifications.length === 0) {
        notificationsList.innerHTML = '<div style="padding: 1rem; text-align: center; color: var(--text-muted);">No notifications yet</div>';
        return;
    }
    
    // Sort by timestamp (newest first)
    userNotifications.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    notificationsList.innerHTML = userNotifications.slice(0, 10).map(notification => `
        <div class="notification-item ${!notification.read ? 'unread' : ''}" onclick="markAsRead(${notification.id})">
            <div class="notification-content">
                <p>${notification.message}</p>
                <span class="notification-time">${new Date(notification.timestamp).toLocaleDateString()}</span>
            </div>
            ${!notification.read ? '<div class="notification-dot"></div>' : ''}
        </div>
    `).join('');
}

// ===== Mark Notification as Read =====
function markAsRead(notificationId) {
    const notifications = JSON.parse(localStorage.getItem('robloxNotifications') || '[]');
    const notification = notifications.find(n => n.id === notificationId);
    
    if (notification) {
        notification.read = true;
        localStorage.setItem('robloxNotifications', JSON.stringify(notifications));
        updateNotificationBadge();
        displayNotifications();
    }
}

// ===== Mark All Notifications as Read =====
function markAllAsRead() {
    const currentUser = checkUserSession();
    if (!currentUser) return;
    
    const notifications = JSON.parse(localStorage.getItem('robloxNotifications') || '[]');
    notifications.forEach(n => {
        if (n.userId === currentUser.id) {
            n.read = true;
        }
    });
    
    localStorage.setItem('robloxNotifications', JSON.stringify(notifications));
    updateNotificationBadge();
    displayNotifications();
}

// ===== Convert File to Base64 =====
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// ===== Log Activity =====
function logActivity(userId, action) {
    let allActivity = JSON.parse(localStorage.getItem('robloxActivity') || '[]');
    
    allActivity.push({
        userId: userId,
        action: action,
        timestamp: new Date().toISOString()
    });
    
    localStorage.setItem('robloxActivity', JSON.stringify(allActivity));
}

// ===== Toggle Password Visibility =====
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    if (input) {
        input.type = input.type === 'password' ? 'text' : 'password';
    }
}

// ===== Validate Email =====
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// ===== Validate Password Strength =====
function validatePasswordStrength(password) {
    const strength = {
        weak: false,
        medium: false,
        strong: false
    };
    
    if (password.length >= 6) strength.weak = true;
    if (password.length >= 8 && /[A-Z]/.test(password) && /[0-9]/.test(password)) strength.medium = true;
    if (password.length >= 10 && /[A-Z]/.test(password) && /[0-9]/.test(password) && /[!@#$%^&*]/.test(password)) strength.strong = true;
    
    return strength;
}

// ===== Update Password Strength Bar =====
function updatePasswordStrength(password) {
    const strengthBar = document.getElementById('passwordStrength');
    if (!strengthBar) return;
    
    const strength = validatePasswordStrength(password);
    strengthBar.innerHTML = '';
    
    if (!password) return;
    
    const bar = document.createElement('div');
    bar.className = 'password-strength-bar';
    
    if (strength.strong) {
        bar.classList.add('password-strength-strong');
    } else if (strength.medium) {
        bar.classList.add('password-strength-medium');
    } else if (strength.weak) {
        bar.classList.add('password-strength-weak');
    }
    
    strengthBar.appendChild(bar);
}

// ===== Clear Error Messages =====
function clearErrors() {
    document.querySelectorAll('.error-message').forEach(el => {
        el.textContent = '';
    });
    
    const errorDiv = document.getElementById('loginError') || document.getElementById('registerError');
    if (errorDiv) {
        errorDiv.textContent = '';
        errorDiv.classList.remove('show');
    }
}

// ===== Show Error =====
function showError(fieldId, message) {
    const errorEl = document.getElementById(fieldId);
    if (errorEl) {
        errorEl.textContent = message;
    }
}

// ===== Show Form Error =====
function showFormError(message) {
    const errorDiv = document.getElementById('loginError') || document.getElementById('registerError');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.classList.add('show');
    }
}

// ===== LOGIN PAGE HANDLER =====
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    // Check if already logged in
    if (checkUserSession()) {
        window.location.href = 'admin.html';
    }

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        clearErrors();
        
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('remember').checked;
        
        // Validation
        if (!email) {
            showError('emailError', 'Email is required');
            return;
        }
        
        if (!validateEmail(email)) {
            showError('emailError', 'Please enter a valid email');
            return;
        }
        
        if (!password) {
            showError('passwordError', 'Password is required');
            return;
        }
        
        if (password.length < 6) {
            showError('passwordError', 'Password must be at least 6 characters');
            return;
        }
        
        // Check user credentials
        const users = JSON.parse(localStorage.getItem('robloxUsers') || '[]');
        const user = users.find(u => u.email === email && u.password === password);
        
        if (!user) {
            showFormError('Invalid email or password');
            return;
        }
        
        // Create session
        const sessionUser = {
            id: user.id,
            username: user.username,
            email: user.email,
            profilePicture: user.profilePicture || null,
            loginTime: new Date().toISOString()
        };
        
        localStorage.setItem('robloxCurrentUser', JSON.stringify(sessionUser));
        
        // Log activity
        logActivity(user.id, `LOGIN: User ${user.username} logged in`);
        
        // Redirect to admin
        window.location.href = 'admin.html';
    });
}

// ===== REGISTER PAGE HANDLER =====
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    // Check if already logged in
    if (checkUserSession()) {
        window.location.href = 'admin.html';
    }

    // Handle profile picture preview
    const profilePictureInput = document.getElementById('profilePicture');
    if (profilePictureInput) {
        profilePictureInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            const preview = document.getElementById('profilePreview');
            const profileError = document.getElementById('profileError');
            
            if (file) {
                // Validate file size (max 2MB)
                if (file.size > 2 * 1024 * 1024) {
                    profileError.textContent = 'File size must be less than 2MB';
                    profilePictureInput.value = '';
                    preview.innerHTML = '';
                    return;
                }
                
                // Validate file type
                if (!file.type.startsWith('image/')) {
                    profileError.textContent = 'Please select an image file';
                    profilePictureInput.value = '';
                    preview.innerHTML = '';
                    return;
                }
                
                // Show preview
                const reader = new FileReader();
                reader.onload = (event) => {
                    preview.style.backgroundImage = `url(${event.target.result})`;
                    profileError.textContent = '';
                };
                reader.readAsDataURL(file);
            } else {
                preview.innerHTML = '';
            }
        });
    }

    // Password strength indicator
    const passwordInput = document.getElementById('regPassword');
    if (passwordInput) {
        passwordInput.addEventListener('input', (e) => {
            updatePasswordStrength(e.target.value);
        });
    }

    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearErrors();
        
        const username = document.getElementById('username').value.trim();
        const email = document.getElementById('regEmail').value.trim();
        const password = document.getElementById('regPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const terms = document.getElementById('terms').checked;
        const profilePictureInput = document.getElementById('profilePicture');
        
        // Validation
        if (!username) {
            showError('usernameError', 'Username is required');
            return;
        }
        
        if (username.length < 3) {
            showError('usernameError', 'Username must be at least 3 characters');
            return;
        }
        
        if (!email) {
            showError('emailError', 'Email is required');
            return;
        }
        
        if (!validateEmail(email)) {
            showError('emailError', 'Please enter a valid email');
            return;
        }
        
        if (!password) {
            showError('passwordError', 'Password is required');
            return;
        }
        
        if (password.length < 6) {
            showError('passwordError', 'Password must be at least 6 characters');
            return;
        }
        
        if (password !== confirmPassword) {
            showError('confirmError', 'Passwords do not match');
            return;
        }
        
        if (!terms) {
            showError('termsError', 'You must agree to the terms');
            return;
        }
        
        // Check if email already exists
        const users = JSON.parse(localStorage.getItem('robloxUsers') || '[]');
        if (users.some(u => u.email === email)) {
            showFormError('Email already registered. Please login or use a different email.');
            return;
        }
        
        // Convert profile picture to base64 if provided
        let profilePictureBase64 = null;
        if (profilePictureInput.files.length > 0) {
            try {
                profilePictureBase64 = await fileToBase64(profilePictureInput.files[0]);
            } catch (error) {
                showError('profileError', 'Error processing image. Please try again.');
                return;
            }
        }
        
        // Create new user
        const newUser = {
            id: Date.now(),
            username: username,
            email: email,
            password: password, // In production, this would be hashed
            profilePicture: profilePictureBase64,
            createdAt: new Date().toISOString()
        };
        
        users.push(newUser);
        localStorage.setItem('robloxUsers', JSON.stringify(users));
        
        // Auto login
        const sessionUser = {
            id: newUser.id,
            username: newUser.username,
            email: newUser.email,
            profilePicture: profilePictureBase64,
            loginTime: new Date().toISOString()
        };
        
        localStorage.setItem('robloxCurrentUser', JSON.stringify(sessionUser));
        
        // Log activity
        logActivity(newUser.id, `REGISTERED: New user ${username} registered`);
        logActivity(newUser.id, `LOGIN: User ${username} logged in`);
        
        // Show success message
        const successDiv = document.createElement('div');
        successDiv.className = 'success-message';
        successDiv.textContent = '✓ Account created successfully! Redirecting...';
        registerForm.parentNode.insertBefore(successDiv, registerForm);
        
        // Redirect after delay
        setTimeout(() => {
            window.location.href = 'admin.html';
        }, 1500);
    });
}

// ===== LOGOUT USER =====
// ===== LOGOUT USER =====
function logoutUser() {
    if (confirm('Are you sure you want to logout?')) {
        const currentUser = checkUserSession();
        if (currentUser) {
            updateUserOnlineStatus(currentUser.id, false);
            logActivity(currentUser.id, `LOGOUT: User ${currentUser.username} logged out`);
        }
        localStorage.removeItem('robloxCurrentUser');
        window.location.href = 'login.html';
    }
}

// ===== Initialize on Page Load =====
document.addEventListener('DOMContentLoaded', () => {
    initializeDefaultAccount();
    requireLogin();
    updateUserUI();
});

// ===== Protect Admin Routes =====
if (window.location.pathname.includes('admin.html')) {
    const currentUser = checkUserSession();
    if (!currentUser) {
        window.location.href = 'login.html';
    }
}
