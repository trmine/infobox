// ===== Messaging System =====
// Clean, organized, and error-free messaging system

// ===== Global Variables =====
let currentUser = null;
let allUsers = [];
let allMessages = [];
let currentChatUserId = null;
let messageRefreshInterval = null;

// ===== Initialize Messages =====
function initializeMessages() {
    try {
        // Check if user is logged in
        currentUser = checkUserSession();

        if (!currentUser) {
            console.log('User not logged in, redirecting to login page');
            window.location.href = 'login.html';
            return false;
        }

        // Load data from localStorage
        loadData();

        // Initialize UI
        setupEventListeners();
        displayConversations();
        updateMessageBadge();

        // Start real-time updates
        startMessageRefresh();

        console.log('Messages system initialized successfully');
        return true;

    } catch (error) {
        console.error('Error initializing messages:', error);
        return false;
    }
}

// ===== Load Data from localStorage =====
function loadData() {
    try {
        allUsers = JSON.parse(localStorage.getItem('robloxUsers') || '[]');
        allMessages = JSON.parse(localStorage.getItem('robloxMessages') || '[]');
    } catch (error) {
        console.error('Error loading data from localStorage:', error);
        allUsers = [];
        allMessages = [];
    }
}

// ===== Save Messages to localStorage =====
function saveMessages() {
    try {
        localStorage.setItem('robloxMessages', JSON.stringify(allMessages));
    } catch (error) {
        console.error('Error saving messages to localStorage:', error);
    }
}

// ===== Get User by ID =====
function getUserById(userId) {
    if (!userId) return null;
    return allUsers.find(user => user.id === parseInt(userId));
}

// ===== Get Conversations =====
function getConversations() {
    if (!currentUser) return [];

    try {
        const userMessageIds = new Set();

        // Find all users the current user has messaged with
        allMessages.forEach(message => {
            if (message.from === currentUser.id) {
                userMessageIds.add(message.to);
            } else if (message.to === currentUser.id) {
                userMessageIds.add(message.from);
            }
        });

        // Create conversation objects
        const conversations = Array.from(userMessageIds).map(userId => {
            const user = getUserById(userId);
            if (!user) return null;

            // Get messages between current user and this user
            const messages = allMessages.filter(msg =>
                (msg.from === currentUser.id && msg.to === parseInt(userId)) ||
                (msg.from === parseInt(userId) && msg.to === currentUser.id)
            );

            // Count unread messages
            const unreadCount = messages.filter(msg =>
                msg.to === currentUser.id && !msg.read
            ).length;

            // Get last message
            const lastMessage = messages.length > 0 ? messages[messages.length - 1] : null;

            return {
                userId: parseInt(userId),
                user: user,
                lastMessage: lastMessage,
                messageCount: messages.length,
                unreadCount: unreadCount,
                timestamp: lastMessage ? new Date(lastMessage.timestamp) : new Date(0)
            };
        }).filter(conv => conv !== null);

        // Sort by most recent first
        conversations.sort((a, b) => b.timestamp - a.timestamp);

        return conversations;

    } catch (error) {
        console.error('Error getting conversations:', error);
        return [];
    }
}

// ===== Display Conversations =====
function displayConversations(conversationsToShow = null) {
    const conversationsList = document.getElementById('conversationsList');
    if (!conversationsList) return;

    try {
        const conversations = conversationsToShow || getConversations();

        if (conversations.length === 0) {
            conversationsList.innerHTML = `
                <li class="empty-state">
                    <div>📨 No conversations yet</div>
                    <p>Start a new conversation to get messaging!</p>
                </li>
            `;
            return;
        }

        conversationsList.innerHTML = conversations.map(conv => {
            const isActive = currentChatUserId === conv.userId;
            const lastMessageText = conv.lastMessage ?
                (conv.lastMessage.from === currentUser.id ? 'You: ' : '') +
                conv.lastMessage.content.substring(0, 30) +
                (conv.lastMessage.content.length > 30 ? '...' : '') :
                'No messages yet';

            const unreadBadge = conv.unreadCount > 0 ?
                `<span class="unread-badge">${conv.unreadCount}</span>` : '';

            return `
                <li class="conversation-item ${isActive ? 'active' : ''} ${conv.unreadCount > 0 ? 'has-unread' : ''}"
                    onclick="openConversation(${conv.userId})">
                    <div class="conversation-avatar"
                         style="background-image: url('${conv.user.profilePicture || ''}')">
                        ${conv.user.profilePicture ? '' : '👤'}
                    </div>
                    <div class="conversation-info">
                        <div class="conversation-name">${escapeHtml(conv.user.username)}</div>
                        <div class="conversation-preview">${escapeHtml(lastMessageText)}</div>
                    </div>
                    ${unreadBadge}
                </li>
            `;
        }).join('');

    } catch (error) {
        console.error('Error displaying conversations:', error);
        conversationsList.innerHTML = '<li class="empty-state"><div>❌ Error loading conversations</div></li>';
    }
}

// ===== Open Conversation =====
function openConversation(userId) {
    if (!currentUser) return;

    try {
        const user = getUserById(userId);
        if (!user) {
            console.error('User not found:', userId);
            return;
        }

        currentChatUserId = userId;

        // Mark messages as read
        allMessages = allMessages.map(msg => {
            if (msg.to === currentUser.id && msg.from === parseInt(userId) && !msg.read) {
                return { ...msg, read: true };
            }
            return msg;
        });
        saveMessages();

        // Update UI
        document.getElementById('noChatSelected').style.display = 'none';
        document.getElementById('chatWindow').style.display = 'flex';

        // Update chat header
        const chatUserAvatar = document.getElementById('chatUserAvatar');
        const chatUsername = document.getElementById('chatUsername');

        if (chatUserAvatar) {
            if (user.profilePicture) {
                chatUserAvatar.style.backgroundImage = `url(${user.profilePicture})`;
                chatUserAvatar.textContent = '';
            } else {
                chatUserAvatar.style.backgroundImage = '';
                chatUserAvatar.textContent = '👤';
            }
        }

        if (chatUsername) {
            chatUsername.textContent = user.username;
        }

        // Display messages
        displayMessages(userId);

        // Update conversations list
        displayConversations();
        updateMessageBadge();

        // Focus input
        const messageInput = document.getElementById('messageInput');
        if (messageInput) {
            messageInput.focus();
        }

    } catch (error) {
        console.error('Error opening conversation:', error);
    }
}

// ===== Display Messages =====
function displayMessages(userId) {
    const messagesArea = document.getElementById('messagesArea');
    if (!messagesArea) return;

    try {
        const messages = allMessages.filter(msg =>
            (msg.from === currentUser.id && msg.to === parseInt(userId)) ||
            (msg.from === parseInt(userId) && msg.to === currentUser.id)
        ).sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

        if (messages.length === 0) {
            messagesArea.innerHTML = `
                <div class="no-messages">
                    <div>💬 No messages yet</div>
                    <p>Start the conversation!</p>
                </div>
            `;
            return;
        }

        messagesArea.innerHTML = messages.map(msg => {
            const isSent = msg.from === currentUser.id;
            const time = new Date(msg.timestamp).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit'
            });

            return `
                <div class="message ${isSent ? 'sent' : 'received'}">
                    <div class="message-content">
                        <div class="message-bubble">${escapeHtml(msg.content)}</div>
                        <div class="message-time">${time}</div>
                    </div>
                </div>
            `;
        }).join('');

        // Scroll to bottom
        messagesArea.scrollTop = messagesArea.scrollHeight;

    } catch (error) {
        console.error('Error displaying messages:', error);
        messagesArea.innerHTML = '<div class="error-message">❌ Error loading messages</div>';
    }
}

// ===== Send Message =====
function sendMessage(event) {
    event.preventDefault();

    if (!currentUser || !currentChatUserId) {
        console.error('Cannot send message: user not logged in or no conversation selected');
        return;
    }

    const messageInput = document.getElementById('messageInput');
    if (!messageInput) return;

    const content = messageInput.value.trim();

    // Prevent sending empty messages
    if (!content) {
        console.log('Cannot send empty message');
        return;
    }

    try {
        // Create message object
        const newMessage = {
            id: Date.now(),
            from: currentUser.id,
            to: currentChatUserId,
            content: content,
            timestamp: new Date().toISOString(),
            read: false
        };

        // Add to messages array
        allMessages.push(newMessage);
        saveMessages();

        // Log activity
        logActivity(currentUser.id, `MESSAGE_SENT: Message sent to ${getUserById(currentChatUserId)?.username || 'Unknown'}`);

        // Create notification for recipient
        createMessageNotification(currentChatUserId, currentUser.id);

        // Update UI immediately
        messageInput.value = '';
        displayMessages(currentChatUserId);
        displayConversations();
        updateMessageBadge();

        console.log('Message sent successfully');

    } catch (error) {
        console.error('Error sending message:', error);
    }
}

// ===== Close Chat =====
function closeChat() {
    currentChatUserId = null;

    const noChatSelected = document.getElementById('noChatSelected');
    const chatWindow = document.getElementById('chatWindow');
    const messageInput = document.getElementById('messageInput');

    if (noChatSelected) noChatSelected.style.display = 'flex';
    if (chatWindow) chatWindow.style.display = 'none';
    if (messageInput) messageInput.value = '';

    displayConversations();
}

// ===== New Conversation Modal =====
function openNewConversationModal() {
    const modal = document.getElementById('newConversationModal');
    if (modal) {
        modal.style.display = 'flex';
        const userSearchInput = document.getElementById('userSearchInput');
        if (userSearchInput) {
            userSearchInput.focus();
        }
    }
}

function closeNewConversationModal() {
    const modal = document.getElementById('newConversationModal');
    const userSearchInput = document.getElementById('userSearchInput');
    const userSearchResults = document.getElementById('userSearchResults');

    if (modal) modal.style.display = 'none';
    if (userSearchInput) userSearchInput.value = '';
    if (userSearchResults) userSearchResults.innerHTML = '';
}

// ===== Search Users =====
function searchUsersForConversation(query) {
    const resultsContainer = document.getElementById('userSearchResults');
    if (!resultsContainer) return;

    if (!query.trim()) {
        resultsContainer.innerHTML = '';
        return;
    }

    try {
        const matches = allUsers.filter(user =>
            user.id !== currentUser.id &&
            user.username.toLowerCase().includes(query.toLowerCase())
        );

        if (matches.length === 0) {
            resultsContainer.innerHTML = '<div class="no-results">No users found</div>';
            return;
        }

        resultsContainer.innerHTML = matches.map(user => `
            <div class="user-search-result" onclick="startConversationWith(${user.id})">
                <div class="user-search-result-avatar"
                     style="background-image: url('${user.profilePicture || ''}')">
                    ${user.profilePicture ? '' : '👤'}
                </div>
                <div class="user-search-result-name">${escapeHtml(user.username)}</div>
            </div>
        `).join('');

    } catch (error) {
        console.error('Error searching users:', error);
        resultsContainer.innerHTML = '<div class="error-message">❌ Error searching users</div>';
    }
}

// ===== Start Conversation With User =====
function startConversationWith(userId) {
    closeNewConversationModal();
    openConversation(userId);
}

// ===== Search Conversations =====
function searchConversations(query) {
    if (!query.trim()) {
        displayConversations();
        return;
    }

    try {
        const conversations = getConversations();
        const filtered = conversations.filter(conv =>
            conv.user.username.toLowerCase().includes(query.toLowerCase())
        );

        displayConversations(filtered);

    } catch (error) {
        console.error('Error searching conversations:', error);
    }
}

// ===== Message Badge Functions =====
function getUnreadMessageCount() {
    if (!currentUser) return 0;

    return allMessages.filter(msg =>
        msg.to === currentUser.id && !msg.read
    ).length;
}

function updateMessageBadge() {
    const unreadCount = getUnreadMessageCount();
    const badge = document.getElementById('messageNotificationBadge');

    if (!badge) return;

    if (unreadCount > 0) {
        badge.textContent = unreadCount > 99 ? '99+' : unreadCount;
        badge.style.display = 'flex';
    } else {
        badge.style.display = 'none';
    }
}

// ===== Real-time Updates =====
function startMessageRefresh() {
    // Clear existing interval
    if (messageRefreshInterval) {
        clearInterval(messageRefreshInterval);
    }

    // Refresh every 5 seconds
    messageRefreshInterval = setInterval(() => {
        if (currentUser) {
            // Reload messages from localStorage
            allMessages = JSON.parse(localStorage.getItem('robloxMessages') || '[]');

            // Update UI
            if (currentChatUserId) {
                displayMessages(currentChatUserId);
            }
            displayConversations();
            updateMessageBadge();
        }
    }, 5000);
}

function stopMessageRefresh() {
    if (messageRefreshInterval) {
        clearInterval(messageRefreshInterval);
        messageRefreshInterval = null;
    }
}

// ===== Utility Functions =====
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ===== Check URL Parameters =====
function checkUrlParams() {
    try {
        const params = new URLSearchParams(window.location.search);
        const userId = params.get('user');

        if (userId) {
            openConversation(parseInt(userId));
            // Clear URL
            window.history.replaceState({}, document.title, 'messages.html');
        }
    } catch (error) {
        console.error('Error checking URL parameters:', error);
    }
}

// ===== Setup Event Listeners =====
function setupEventListeners() {
    // New conversation button
    const newConversationBtn = document.getElementById('newConversationBtn');
    if (newConversationBtn) {
        newConversationBtn.addEventListener('click', openNewConversationModal);
    }

    // Close chat button
    const closeChatBtn = document.getElementById('closeChat');
    if (closeChatBtn) {
        closeChatBtn.addEventListener('click', closeChat);
    }

    // User search input
    const userSearchInput = document.getElementById('userSearchInput');
    if (userSearchInput) {
        userSearchInput.addEventListener('input', (e) => {
            searchUsersForConversation(e.target.value);
        });
    }

    // Conversation search input
    const conversationSearch = document.getElementById('conversationSearch');
    if (conversationSearch) {
        conversationSearch.addEventListener('input', (e) => {
            searchConversations(e.target.value);
        });
    }

    // Modal close events
    const modal = document.getElementById('newConversationModal');
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target.id === 'newConversationModal') {
                closeNewConversationModal();
            }
        });
    }

    // Enter key support for message input
    const messageInput = document.getElementById('messageInput');
    if (messageInput) {
        messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                const form = document.getElementById('messageForm');
                if (form) form.dispatchEvent(new Event('submit'));
            }
        });
    }
}

// ===== Initialize on Page Load =====
document.addEventListener('DOMContentLoaded', () => {
    if (initializeMessages()) {
        checkUrlParams();
    }
});

// ===== Handle Page Visibility =====
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        stopMessageRefresh();
    } else {
        startMessageRefresh();
    }
});

// ===== Handle Escape Key =====
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeNewConversationModal();
    }
});

// ===== Cleanup on Page Unload =====
window.addEventListener('beforeunload', () => {
    stopMessageRefresh();
});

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

// ===== Create Message Notification =====
function createMessageNotification(recipientId, senderId) {
    const notifications = JSON.parse(localStorage.getItem('robloxNotifications') || '[]');

    const sender = allUsers.find(u => u.id === senderId);
    const message = `${sender ? sender.username : 'Someone'} sent you a message`;

    notifications.push({
        id: Date.now(),
        userId: recipientId,
        type: 'message',
        message: message,
        fromUserId: senderId,
        timestamp: new Date().toISOString(),
        read: false
    });

    localStorage.setItem('robloxNotifications', JSON.stringify(notifications));
}
