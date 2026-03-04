// ===== Admin Panel Functionality =====

// ===== Get Author Name by ID =====
function getAuthorName(authorId) {
    if (!authorId) return null;
    const users = JSON.parse(localStorage.getItem('robloxUsers') || '[]');
    const user = users.find(u => u.id === authorId);
    return user ? user.username : null;
}

// ===== Update User Welcome Message =====
function updateAdminWelcome() {
    const currentUser = JSON.parse(localStorage.getItem('robloxCurrentUser'));
    const userWelcome = document.getElementById('userWelcome');
    const userProfilePic = document.getElementById('userProfilePic');
    
    if (currentUser && userWelcome) {
        userWelcome.textContent = `Welcome, ${currentUser.username}!`;
        
        // Update profile picture if element exists
        if (userProfilePic) {
            if (currentUser.profilePicture) {
                userProfilePic.style.backgroundImage = `url('${currentUser.profilePicture}')`;
                userProfilePic.textContent = '';
            } else {
                userProfilePic.textContent = '👤';
            }
        }
    }
}

// ===== Tab Switching =====
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const tabName = btn.getAttribute('data-tab');
        
        // Remove active class from all tabs
        tabBtns.forEach(b => b.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));
        
        // Add active class to clicked tab
        btn.classList.add('active');
        document.getElementById(tabName).classList.add('active');
    });
});

// ===== Initialize Local Storage =====
function initializeStorage() {
    if (!localStorage.getItem('robloxNews')) {
        localStorage.setItem('robloxNews', JSON.stringify(newsData));
    }
    if (!localStorage.getItem('robloxCodes')) {
        localStorage.setItem('robloxCodes', JSON.stringify(codesData));
    }
    if (!localStorage.getItem('robloxGames')) {
        localStorage.setItem('robloxGames', JSON.stringify(gamesData));
    }
    if (!localStorage.getItem('robloxItems')) {
        localStorage.setItem('robloxItems', JSON.stringify(trendingItemsData));
    }
}

// ===== News Form Handling =====
const newsForm = document.getElementById('newsForm');
if (newsForm) {
    newsForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const currentUser = JSON.parse(localStorage.getItem('robloxCurrentUser'));

        // require login
        if (!currentUser) {
            showNotification('You must be logged in first to post news.', 'error');
            return;
        }

        const formData = new FormData(newsForm);
        const titleVal = (formData.get('title') || '').trim();
        const contentVal = (formData.get('content') || '').trim();

        // basic validation
        if (!titleVal || !contentVal) {
            showNotification('Please enter both a title and content before publishing.', 'error');
            return;
        }

        const now = new Date();
        const newPost = {
            id: Date.now(),
            title: titleVal,
            category: formData.get('category'),
            date: now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
            time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            image: formData.get('image'),
            description: formData.get('description'),
            shortDescription: formData.get('description'),
            content: contentVal,
            fullContent: contentVal,
            authorId: currentUser.id
        };

        // Save to localStorage
        const news = JSON.parse(localStorage.getItem('robloxNews') || '[]');
        news.unshift(newPost);
        localStorage.setItem('robloxNews', JSON.stringify(news));

        // Clear form
        newsForm.reset();

        // Update displays
        displayAdminNews();

        // Show success message
        showNotification('✓ News post added successfully!', 'success');
    });
}

// ===== Display Admin News =====
function displayAdminNews() {
    const newsList = document.getElementById('newsList');
    if (!newsList) return;
    
    const currentUser = JSON.parse(localStorage.getItem('robloxCurrentUser'));
    const news = JSON.parse(localStorage.getItem('robloxNews') || '[]');
    
    newsList.innerHTML = news.map(item => {
        const canEdit = currentUser && (currentUser.id === item.authorId || currentUser.email === 'admin@robloxhub.com');
        const actionsHtml = canEdit ? `
            <div class="admin-item-actions">
                <button class="btn-edit" onclick="editNews(${item.id})">Edit</button>
                <button class="btn-delete" onclick="deleteNews(${item.id})">Delete</button>
            </div>
        ` : '';
        
        return `
            <div class="admin-item">
                <div class="admin-item-info">
                    <h3>${item.title}</h3>
                    <p>${item.category} • ${item.date} • By ${getAuthorName(item.authorId) || 'Unknown'}</p>
                </div>
                ${actionsHtml}
            </div>
        `;
    }).join('');
}

// ===== Delete News =====
function deleteNews(id) {
    if (confirm('Are you sure you want to delete this news post?')) {
        let news = JSON.parse(localStorage.getItem('robloxNews') || '[]');
        news = news.filter(item => item.id !== id);
        localStorage.setItem('robloxNews', JSON.stringify(news));
        displayAdminNews();
        showNotification('✓ News post deleted!', 'success');
    }
}

// ===== Edit News =====
function editNews(id) {
    const news = JSON.parse(localStorage.getItem('robloxNews') || '[]');
    const item = news.find(n => n.id === id);
    
    if (item) {
        document.getElementById('newsTitle').value = item.title;
        document.getElementById('newsDescription').value = item.shortDescription;
        document.getElementById('newsContent').value = item.fullContent;
        document.getElementById('newsImage').value = item.image;
        document.getElementById('newsCategory').value = item.category;
        
        // Remove old item
        deleteNews(id);
    }
}

// ===== Codes Form Handling =====
const codesForm = document.getElementById('codesForm');
if (codesForm) {
    codesForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const formData = new FormData(codesForm);
        const newCode = {
            id: Date.now(),
            code: formData.get('code').toUpperCase(),
            reward: formData.get('reward'),
            expiry: formData.get('expiry'),
            description: formData.get('description')
        };
        
        // Save to localStorage
        const codes = JSON.parse(localStorage.getItem('robloxCodes') || '[]');
        codes.unshift(newCode);
        localStorage.setItem('robloxCodes', JSON.stringify(codes));
        
        // Clear form
        codesForm.reset();
        
        // Update displays
        displayAdminCodes();
        
        // Show success message
        showNotification('✓ Promo code added successfully!', 'success');
    });
}

// ===== Display Admin Codes =====
function displayAdminCodes() {
    const codesList = document.getElementById('codesList');
    if (!codesList) return;
    
    const codes = JSON.parse(localStorage.getItem('robloxCodes') || '[]');
    
    codesList.innerHTML = codes.map(item => `
        <div class="admin-item">
            <div class="admin-item-info">
                <h3>${item.code}</h3>
                <p>${item.reward} • Expires: ${item.expiry}</p>
            </div>
            <div class="admin-item-actions">
                <button class="btn-edit" onclick="editCode(${item.id})">Edit</button>
                <button class="btn-delete" onclick="deleteCode(${item.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

// ===== Delete Code =====
function deleteCode(id) {
    if (confirm('Are you sure you want to delete this promo code?')) {
        let codes = JSON.parse(localStorage.getItem('robloxCodes') || '[]');
        codes = codes.filter(item => item.id !== id);
        localStorage.setItem('robloxCodes', JSON.stringify(codes));
        displayAdminCodes();
        showNotification('✓ Promo code deleted!', 'success');
    }
}

// ===== Edit Code =====
function editCode(id) {
    const codes = JSON.parse(localStorage.getItem('robloxCodes') || '[]');
    const item = codes.find(c => c.id === id);
    
    if (item) {
        document.getElementById('codeValue').value = item.code;
        document.getElementById('codeReward').value = item.reward;
        document.getElementById('codeExpiry').value = item.expiry;
        document.getElementById('codeDescription').value = item.description;
        
        // Remove old item
        deleteCode(id);
    }
}

// ===== Games Form Handling =====
const gamesForm = document.getElementById('gamesForm');
if (gamesForm) {
    gamesForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const formData = new FormData(gamesForm);
        const newGame = {
            id: Date.now(),
            name: formData.get('name'),
            description: formData.get('description'),
            genre: formData.get('genre'),
            rating: parseFloat(formData.get('rating')),
            image: formData.get('image'),
            link: formData.get('link')
        };
        
        // Save to localStorage
        const games = JSON.parse(localStorage.getItem('robloxGames') || '[]');
        games.unshift(newGame);
        localStorage.setItem('robloxGames', JSON.stringify(games));
        
        // Clear form
        gamesForm.reset();
        
        // Update displays
        displayAdminGames();
        
        // Show success message
        showNotification('✓ Game added successfully!', 'success');
    });
}

// ===== Display Admin Games =====
function displayAdminGames() {
    const gamesList = document.getElementById('gamesList');
    if (!gamesList) return;
    
    const games = JSON.parse(localStorage.getItem('robloxGames') || '[]');
    
    gamesList.innerHTML = games.map(item => `
        <div class="admin-item">
            <div class="admin-item-info">
                <h3>${item.name}</h3>
                <p>${item.genre} • Rating: ⭐ ${item.rating}</p>
            </div>
            <div class="admin-item-actions">
                <button class="btn-edit" onclick="editGame(${item.id})">Edit</button>
                <button class="btn-delete" onclick="deleteGame(${item.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

// ===== Delete Game =====
function deleteGame(id) {
    if (confirm('Are you sure you want to delete this game?')) {
        let games = JSON.parse(localStorage.getItem('robloxGames') || '[]');
        games = games.filter(item => item.id !== id);
        localStorage.setItem('robloxGames', JSON.stringify(games));
        displayAdminGames();
        showNotification('✓ Game deleted!', 'success');
    }
}

// ===== Edit Game =====
function editGame(id) {
    const games = JSON.parse(localStorage.getItem('robloxGames') || '[]');
    const item = games.find(g => g.id === id);
    
    if (item) {
        document.getElementById('gameName').value = item.name;
        document.getElementById('gameDescription').value = item.description;
        document.getElementById('gameImage').value = item.image;
        document.getElementById('gameGenre').value = item.genre;
        document.getElementById('gameRating').value = item.rating;
        document.getElementById('gameLink').value = item.link;
        
        // Remove old item
        deleteGame(id);
    }
}

// ===== Items Form Handling =====
const itemsForm = document.getElementById('itemsForm');
if (itemsForm) {
    itemsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const formData = new FormData(itemsForm);
        const newItem = {
            id: Date.now(),
            name: formData.get('name'),
            category: formData.get('category'),
            price: parseInt(formData.get('price')),
            image: formData.get('image'),
            description: formData.get('description')
        };
        
        // Save to localStorage
        const items = JSON.parse(localStorage.getItem('robloxItems') || '[]');
        items.unshift(newItem);
        localStorage.setItem('robloxItems', JSON.stringify(items));
        
        // Clear form
        itemsForm.reset();
        
        // Update displays
        displayAdminItems();
        
        // Show success message
        showNotification('✓ Item added successfully!', 'success');
    });
}

// ===== Display Admin Items =====
function displayAdminItems() {
    const itemsList = document.getElementById('itemsList');
    if (!itemsList) return;
    
    const items = JSON.parse(localStorage.getItem('robloxItems') || '[]');
    
    itemsList.innerHTML = items.map(item => `
        <div class="admin-item">
            <div class="admin-item-info">
                <h3>${item.name}</h3>
                <p>${item.category} • R$ ${item.price.toLocaleString()}</p>
            </div>
            <div class="admin-item-actions">
                <button class="btn-edit" onclick="editItem(${item.id})">Edit</button>
                <button class="btn-delete" onclick="deleteItem(${item.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

// ===== Delete Item =====
function deleteItem(id) {
    if (confirm('Are you sure you want to delete this item?')) {
        let items = JSON.parse(localStorage.getItem('robloxItems') || '[]');
        items = items.filter(item => item.id !== id);
        localStorage.setItem('robloxItems', JSON.stringify(items));
        displayAdminItems();
        showNotification('✓ Item deleted!', 'success');
    }
}

// ===== Edit Item =====
function editItem(id) {
    const items = JSON.parse(localStorage.getItem('robloxItems') || '[]');
    const item = items.find(i => i.id === id);
    
    if (item) {
        document.getElementById('itemName').value = item.name;
        document.getElementById('itemCategory').value = item.category;
        document.getElementById('itemPrice').value = item.price;
        document.getElementById('itemImage').value = item.image;
        document.getElementById('itemDescription').value = item.description;
        
        // Remove old item
        deleteItem(id);
    }
}

// ===== Show Notification =====
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${type === 'success' ? 'linear-gradient(135deg, #22c55e, #16a34a)' : 'linear-gradient(135deg, #cc0000, #ff3333)'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
        font-weight: bold;
        max-width: 300px;
    `;
    
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ===== Initialize Admin Panel =====
document.addEventListener('DOMContentLoaded', () => {
    initializeStorage();
    updateAdminWelcome();
    displayAdminNews();
    displayAdminCodes();
    displayAdminGames();
    displayAdminItems();
});

// ===== Add CSS for Notifications =====
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
