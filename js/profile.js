// ===== User Profile Page Logic =====

let allUsers = [];
let profileUser = null;

// ===== Load Users from Storage =====
function loadUsers() {
    allUsers = JSON.parse(localStorage.getItem('robloxUsers') || '[]');
}

// ===== Get User by ID =====
function getUserById(userId) {
    return allUsers.find(u => u.id == userId);
}

// ===== Get User by Username =====
function getUserByUsername(username) {
    return allUsers.find(u => u.username.toLowerCase() === username.toLowerCase());
}

// ===== Display User Profile =====
function displayUserProfile(user) {
    profileUser = user;
    
    // Display profile picture
    const profilePictureEl = document.getElementById('profilePicture');
    if (user.profilePicture) {
        profilePictureEl.style.backgroundImage = `url(${user.profilePicture})`;
    } else {
        profilePictureEl.textContent = '👤';
    }
    
    // Add online indicator to profile picture
    const onlineStatus = user.isOnline ? 'active' : 'offline';
    const onlineIndicator = document.createElement('div');
    onlineIndicator.className = `online-indicator ${onlineStatus}`;
    profilePictureEl.appendChild(onlineIndicator);
    
    // Display user info
    document.getElementById('profileUsername').textContent = user.username;
    document.getElementById('profileEmail').textContent = user.email;
    
    // Display join date
    const joinDate = new Date(user.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    document.getElementById('joinDate').textContent = `Joined ${joinDate}`;
    document.getElementById('memberSince').textContent = joinDate;
    
    // Show message button and follow button only if user is logged in and viewing someone else's profile
    const currentUser = checkUserSession();
    const messageBtn = document.getElementById('messageBtn');
    const followBtn = document.getElementById('followBtn');
    
    if (currentUser && currentUser.id !== user.id) {
        messageBtn.style.display = 'inline-block';
        messageBtn.onclick = () => {
            window.location.href = `messages.html?user=${user.id}`;
        };
        
        // Setup follow button
        followBtn.style.display = 'inline-block';
        updateFollowButton(user.id, currentUser.id);
        followBtn.onclick = () => toggleFollow(user.id, currentUser.id);
    }
    
    // Display follower/following counts
    updateFollowCounts(user.id);
    
    // Display user posts
    displayUserPosts(user);
}

// ===== Display User Posts =====
function displayUserPosts(user) {
    const newsData = JSON.parse(localStorage.getItem('robloxNews') || '[]');
    
    // Filter posts by user ID
    const userPosts = newsData.filter(post => post.authorId === user.id);
    
    const postsContainer = document.getElementById('userPosts');
    const postsCount = document.getElementById('postsCount');
    const totalPostsEl = document.getElementById('totalPosts');
    
    postsCount.textContent = userPosts.length;
    totalPostsEl.textContent = userPosts.length;
    
    if (userPosts.length === 0) {
        postsContainer.innerHTML = '<div class="no-posts">This user hasn\'t posted any news yet.</div>';
        return;
    }
    
    postsContainer.innerHTML = '';
    
    userPosts.forEach(post => {
        const postCard = document.createElement('div');
        postCard.className = 'user-post-card';
        postCard.onclick = () => {
            window.location.href = `news.html#post-${post.id}`;
        };
        
        postCard.innerHTML = `
            <div class="user-post-image" style="background-image: url('${post.image || 'https://via.placeholder.com/400x200?text=No+Image'}')"></div>
            <div class="user-post-body">
                <span class="user-post-category">${post.category || 'News'}</span>
                <h3 class="user-post-title">${post.title}</h3>
                <p class="user-post-description">${post.description}</p>
                <div class="user-post-meta">
                    Published ${new Date(post.date).toLocaleDateString()}
                </div>
            </div>
        `;
        
        postsContainer.appendChild(postCard);
    });
}

// ===== Follow System Functions =====

// ===== Get Follow Data =====
function getFollowData() {
    return JSON.parse(localStorage.getItem('robloxFollows') || '[]');
}

// ===== Check if User is Following =====
function isFollowing(followerId, followingId) {
    const follows = getFollowData();
    return follows.some(f => f.followerId === followerId && f.followingId === followingId);
}

// ===== Toggle Follow =====
function toggleFollow(followingId, followerId) {
    const follows = getFollowData();
    const existingIndex = follows.findIndex(f => f.followerId === followerId && f.followingId === followingId);
    
    if (existingIndex !== -1) {
        // Unfollow
        follows.splice(existingIndex, 1);
    } else {
        // Follow
        follows.push({
            id: Date.now(),
            followerId: followerId,
            followingId: followingId,
            timestamp: new Date().toISOString()
        });
        
        // Create notification
        createNotification(followingId, 'follow', followerId);
    }
    
    localStorage.setItem('robloxFollows', JSON.stringify(follows));
    updateFollowButton(followingId, followerId);
    updateFollowCounts(followingId);
    
    // Refresh page data if needed
    if (profileUser && profileUser.id === followingId) {
        updateFollowCounts(followingId);
    }
}

// ===== Update Follow Button =====
function updateFollowButton(profileUserId, currentUserId) {
    const followBtn = document.getElementById('followBtn');
    if (!followBtn) return;
    
    const isFollowingUser = isFollowing(currentUserId, profileUserId);
    followBtn.textContent = isFollowingUser ? 'Following' : 'Follow';
    followBtn.classList.toggle('following', isFollowingUser);
}

// ===== Update Follow Counts =====
function updateFollowCounts(userId) {
    const follows = getFollowData();
    
    const followersCount = follows.filter(f => f.followingId === userId).length;
    const followingCount = follows.filter(f => f.followerId === userId).length;
    
    const followersEl = document.getElementById('followersCount');
    const followingEl = document.getElementById('followingCount');
    
    if (followersEl) followersEl.textContent = followersCount;
    if (followingEl) followingEl.textContent = followingCount;
}

// ===== Create Notification =====
function createNotification(userId, type, fromUserId) {
    const notifications = JSON.parse(localStorage.getItem('robloxNotifications') || '[]');
    
    let message = '';
    const fromUser = getUserById(fromUserId);
    
    if (type === 'follow') {
        message = `${fromUser ? fromUser.username : 'Someone'} started following you`;
    } else if (type === 'message') {
        message = `${fromUser ? fromUser.username : 'Someone'} sent you a message`;
    }
    
    notifications.push({
        id: Date.now(),
        userId: userId,
        type: type,
        message: message,
        fromUserId: fromUserId,
        timestamp: new Date().toISOString(),
        read: false
    });
    
    localStorage.setItem('robloxNotifications', JSON.stringify(notifications));
}

// ===== Search Users =====
function searchUsers(query) {
    const resultsContainer = document.getElementById('searchResults');
    
    if (!query.trim()) {
        resultsContainer.classList.remove('show');
        return;
    }
    
    const matches = allUsers.filter(user => 
        user.username.toLowerCase().includes(query.toLowerCase())
    );
    
    if (matches.length === 0) {
        resultsContainer.innerHTML = '<div class="no-results">No users found</div>';
        resultsContainer.classList.add('show');
        return;
    }
    
    resultsContainer.innerHTML = matches.map(user => `
        <div class="search-result-item" onclick="window.location.href='profile.html?user=${user.id}'">
            <div class="search-result-avatar" style="background-image: url('${user.profilePicture || ''}')">
                ${user.profilePicture ? '' : '👤'}
            </div>
            <div class="search-result-username">${user.username}</div>
        </div>
    `).join('');
    
    resultsContainer.classList.add('show');
}

// ===== Initialize Profile Page =====
document.addEventListener('DOMContentLoaded', () => {
    loadUsers();
    
    // Get user from URL params
    const params = new URLSearchParams(window.location.search);
    const userId = params.get('user');
    
    if (!userId) {
        // Show current user's profile if logged in
        const currentUser = checkUserSession();
        if (currentUser) {
            const fullUser = getUserById(currentUser.id);
            if (fullUser) {
                displayUserProfile(fullUser);
            }
        } else {
            window.location.href = 'login.html';
        }
    } else {
        // Show requested user's profile
        const user = getUserById(userId);
        if (user) {
            displayUserProfile(user);
        } else {
            document.querySelector('.profile-page').innerHTML = '<div style="text-align: center; color: var(--text-muted); padding: 3rem;">User not found</div>';
        }
    }
    
    // Setup search functionality
    const searchInput = document.getElementById('userSearch');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchUsers(e.target.value);
        });
        
        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (e.target !== searchInput) {
                document.getElementById('searchResults').classList.remove('show');
            }
        });
    }
});
