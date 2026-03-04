// ===== Moderation System Logic =====

let currentUser = null;
let allUsers = [];
let allMessages = [];
let allActivity = [];

// ===== Initialize Moderation =====
function initializeModeration() {
    currentUser = checkUserSession();
    
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }
    
    // Check if user is admin
    if (currentUser.email !== 'admin@robloxhub.com') {
        alert('You do not have permission to access this page.');
        window.location.href = 'admin.html';
        return;
    }
    
    allUsers = JSON.parse(localStorage.getItem('robloxUsers') || '[]');
    allMessages = JSON.parse(localStorage.getItem('robloxMessages') || '[]');
    allActivity = JSON.parse(localStorage.getItem('robloxActivity') || '[]');
}

// ===== Display Users =====
function displayUsers(usersToShow = null) {
    const usersList = document.getElementById('usersList');
    const users = usersToShow || allUsers;
    
    if (users.length === 0) {
        usersList.innerHTML = '<div style="text-align: center; color: var(--text-muted); padding: 2rem;">No users found</div>';
        return;
    }
    
    usersList.innerHTML = users.map(user => {
        const lastSeen = new Date(user.lastSeen || user.createdAt).toLocaleString();
        const onlineStatus = user.isOnline ? 'online' : 'offline';
        
        return `
            <div class="moderation-item">
                <div class="moderation-item-info">
                    <h3>${user.username}</h3>
                    <p>Email: ${user.email}</p>
                    <p>Joined: ${new Date(user.createdAt).toLocaleDateString()}</p>
                    <p>Last Seen: ${lastSeen}</p>
                    <span class="online-status-badge ${onlineStatus}">${onlineStatus.toUpperCase()}</span>
                </div>
                <div class="moderation-actions">
                    <button class="btn-warn" onclick="warnUser(${user.id})">⚠️ Warn</button>
                    <button class="btn-ban" onclick="banUser(${user.id})">🚫 Ban</button>
                    <button class="btn-delete" onclick="deleteUser(${user.id})">🗑️ Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

// ===== Search and Filter Users =====
function searchUsers() {
    const query = document.getElementById('userSearchInput').value.toLowerCase();
    const statusFilter = document.getElementById('userStatusFilter').value;
    
    let filtered = allUsers;
    
    if (query) {
        filtered = filtered.filter(u => u.username.toLowerCase().includes(query));
    }
    
    if (statusFilter) {
        filtered = filtered.filter(u => {
            if (statusFilter === 'online') return u.isOnline;
            if (statusFilter === 'offline') return !u.isOnline;
            return true;
        });
    }
    
    displayUsers(filtered);
}

// ===== Display Messages =====
function displayMessages(messagesToShow = null) {
    const messagesList = document.getElementById('messagesList');
    const messages = messagesToShow || allMessages;
    
    if (messages.length === 0) {
        messagesList.innerHTML = '<div style="text-align: center; color: var(--text-muted); padding: 2rem;">No messages found</div>';
        return;
    }
    
    messagesList.innerHTML = messages.map((msg, index) => {
        const sender = allUsers.find(u => u.id === msg.from);
        const recipient = allUsers.find(u => u.id === msg.to);
        const timestamp = new Date(msg.timestamp).toLocaleString();
        const isFlagged = msg.flagged || false;
        
        return `
            <div class="moderation-item ${isFlagged ? 'flagged' : ''}">
                <div class="moderation-item-info">
                    <h3>From: ${sender?.username || 'Unknown'} → ${recipient?.username || 'Unknown'}</h3>
                    <p>"${msg.content.substring(0, 100)}${msg.content.length > 100 ? '...' : ''}"</p>
                    <p>${timestamp} ${isFlagged ? '🚩 FLAGGED' : ''}</p>
                </div>
                <div class="moderation-actions">
                    <button class="btn-approve" onclick="approveMessage(${index})">✓ Keep</button>
                    <button class="btn-warn" onclick="flagMessage(${index})">🚩 Flag</button>
                    <button class="btn-delete" onclick="deleteMessage(${index})">🗑️ Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

// ===== Search Messages =====
function searchMessages() {
    const query = document.getElementById('messageSearchInput').value.toLowerCase();
    
    let filtered = allMessages;
    
    if (query) {
        filtered = filtered.filter(m => m.content.toLowerCase().includes(query));
    }
    
    displayMessages(filtered);
}

// ===== Filter Flagged Messages =====
function filterFlaggedMessages() {
    const filtered = allMessages.filter(m => m.flagged);
    displayMessages(filtered);
}

// ===== Display Activity Log =====
function displayActivityLog(activityToShow = null) {
    const activityList = document.getElementById('activityList');
    const activity = activityToShow || allActivity;
    
    if (activity.length === 0) {
        activityList.innerHTML = '<div style="text-align: center; color: var(--text-muted); padding: 2rem;">No activity found</div>';
        return;
    }
    
    activityList.innerHTML = activity
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, 100)
        .map(act => {
            const user = allUsers.find(u => u.id === act.userId);
            const timestamp = new Date(act.timestamp).toLocaleString();
            
            return `
                <div class="activity-item">
                    <strong>${user?.username || 'Unknown'}</strong> - ${act.action}
                    <div class="activity-time">${timestamp}</div>
                </div>
            `;
        }).join('');
}

// ===== Filter Activity =====
function filterActivity() {
    const typeFilter = document.getElementById('activityTypeFilter').value;
    
    let filtered = allActivity;
    
    if (typeFilter) {
        filtered = filtered.filter(a => a.type === typeFilter);
    }
    
    displayActivityLog(filtered);
}

// ===== Moderation Actions =====
function warnUser(userId) {
    if (confirm('Send a warning to this user?')) {
        const user = allUsers.find(u => u.id === userId);
        if (user) {
            logActivity(userId, `WARNING: User warned for violation`);
            alert(`Warning sent to ${user.username}`);
        }
    }
}

function banUser(userId) {
    if (confirm('Are you sure you want to ban this user?')) {
        const user = allUsers.find(u => u.id === userId);
        if (user) {
            user.banned = true;
            localStorage.setItem('robloxUsers', JSON.stringify(allUsers));
            logActivity(userId, `BANNED: User banned from platform`);
            displayUsers();
            alert(`${user.username} has been banned.`);
        }
    }
}

function deleteUser(userId) {
    if (confirm('Are you sure you want to delete this user permanently?')) {
        const userIndex = allUsers.findIndex(u => u.id === userId);
        if (userIndex !== -1) {
            const user = allUsers[userIndex];
            allUsers.splice(userIndex, 1);
            localStorage.setItem('robloxUsers', JSON.stringify(allUsers));
            logActivity(userId, `DELETED: User account permanently deleted`);
            displayUsers();
            alert(`${user.username} has been deleted.`);
        }
    }
}

function flagMessage(index) {
    allMessages[index].flagged = true;
    localStorage.setItem('robloxMessages', JSON.stringify(allMessages));
    logActivity(allMessages[index].from, `MESSAGE_FLAGGED: Message flagged for review`);
    displayMessages();
    alert('Message flagged for review.');
}

function approveMessage(index) {
    allMessages[index].flagged = false;
    localStorage.setItem('robloxMessages', JSON.stringify(allMessages));
    displayMessages();
}

function deleteMessage(index) {
    if (confirm('Delete this message permanently?')) {
        allMessages.splice(index, 1);
        localStorage.setItem('robloxMessages', JSON.stringify(allMessages));
        logActivity(null, `MESSAGE_DELETED: Message removed from system`);
        displayMessages();
        alert('Message deleted.');
    }
}

// ===== Log Activity =====
function logActivity(userId, action) {
    if (!allActivity) allActivity = [];
    
    allActivity.push({
        userId: userId,
        action: action,
        timestamp: new Date().toISOString()
    });
    
    localStorage.setItem('robloxActivity', JSON.stringify(allActivity));
}

// ===== Tab Switching =====
document.addEventListener('DOMContentLoaded', () => {
    initializeModeration();
    
    // Display initial content
    displayUsers();
    displayMessages();
    displayActivityLog();
    
    // Tab switching
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabName = btn.getAttribute('data-tab');
            
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            btn.classList.add('active');
            document.getElementById(tabName).classList.add('active');
        });
    });
    
    // Setup search and filter listeners
    document.getElementById('userSearchInput').addEventListener('input', searchUsers);
    document.getElementById('userStatusFilter').addEventListener('change', searchUsers);
    document.getElementById('messageSearchInput').addEventListener('input', searchMessages);
    document.getElementById('activityTypeFilter').addEventListener('change', filterActivity);
    
    // Refresh data every 5 seconds
    setInterval(() => {
        allUsers = JSON.parse(localStorage.getItem('robloxUsers') || '[]');
        allMessages = JSON.parse(localStorage.getItem('robloxMessages') || '[]');
        allActivity = JSON.parse(localStorage.getItem('robloxActivity') || '[]');
        
        // Refresh current tab view
        const activeTab = document.querySelector('.tab-content.active');
        if (activeTab?.id === 'users-tab') searchUsers();
        if (activeTab?.id === 'messages-tab') searchMessages();
        if (activeTab?.id === 'activity-tab') filterActivity();
    }, 5000);
});
