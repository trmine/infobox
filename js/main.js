// ===== Sample Data =====
// Note: All sample data has been removed. News and posts are now user-generated only.

const codesData = [
    {
        id: 1,
        code: "ROBLOX2026",
        reward: "50 Robux",
        expiry: "March 31, 2026",
        description: "Celebrate with us and claim your free Robux!"
    },
    {
        id: 2,
        code: "BUILDMORE",
        reward: "100 Robux",
        expiry: "April 15, 2026",
        description: "Build more, get more rewards!"
    },
    {
        id: 3,
        code: "SPRINGFEST",
        reward: "75 Robux",
        expiry: "April 30, 2026",
        description: "Special spring celebration code"
    }
];

const gamesData = [
    {
        id: 1,
        name: "Adopt Me!",
        description: "Adopt and raise virtual pets in this adorable game. Trade, decorate, and care for your collection.",
        genre: "Roleplay",
        rating: 4.8,
        image: "https://via.placeholder.com/300x200/cc0000/ffffff?text=Adopt+Me",
        link: "#"
    },
    {
        id: 2,
        name: "Bloxburg",
        description: "Build and design your dream house. Work, earn money, and create the perfect home.",
        genre: "Simulation",
        rating: 4.7,
        image: "https://via.placeholder.com/300x200/cc0000/ffffff?text=Bloxburg",
        link: "#"
    },
    {
        id: 3,
        name: "Tower of Hell",
        description: "Parkour through challenging towers. Test your skills and compete with other players.",
        genre: "Adventure",
        rating: 4.6,
        image: "https://via.placeholder.com/300x200/cc0000/ffffff?text=Tower+of+Hell",
        link: "#"
    },
    {
        id: 4,
        name: "Jailbreak",
        description: "Plan epic prison escapes or guard the jail. Team-based action and strategic gameplay.",
        genre: "Action",
        rating: 4.5,
        image: "https://via.placeholder.com/300x200/cc0000/ffffff?text=Jailbreak",
        link: "#"
    }
];

const trendingItemsData = [
    {
        id: 1,
        name: "Headless Horseman Head",
        category: "Avatar",
        price: 48500,
        image: "https://via.placeholder.com/200x200/cc0000/ffffff?text=Headless"
    },
    {
        id: 2,
        name: "Galaxy Wings",
        category: "Accessory",
        price: 8500,
        image: "https://via.placeholder.com/200x200/cc0000/ffffff?text=Wings"
    },
    {
        id: 3,
        name: "Classic Purple Fedora",
        category: "Hat",
        price: 5000,
        image: "https://via.placeholder.com/200x200/cc0000/ffffff?text=Fedora"
    },
    {
        id: 4,
        name: "Golden Dominus",
        category: "Avatar",
        price: 12000,
        image: "https://via.placeholder.com/200x200/cc0000/ffffff?text=Dominus"
    }
];

// ===== DOM Elements =====
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');
const navLinks = document.querySelectorAll('.nav-link');

// ===== Mobile Menu Toggle =====
if (hamburger) {
    hamburger.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        hamburger.classList.toggle('active');
    });

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            hamburger.classList.remove('active');
        });
    });
}

// ===== Get Author Name by ID =====
function getAuthorName(authorId) {
    if (!authorId) return null;
    const users = JSON.parse(localStorage.getItem('robloxUsers') || '[]');
    const user = users.find(u => u.id === authorId);
    return user ? user.username : null;
}

// ===== Populate News Grid (Home Page) =====
function populateNewsGrid() {
    const newsGrid = document.getElementById('newsGrid');
    if (!newsGrid) return;

    // Get news from localStorage only (no sample data)
    const storedNews = JSON.parse(localStorage.getItem('robloxNews') || '[]');

    if (storedNews.length === 0) {
        newsGrid.innerHTML = `
            <div class="no-news-message" style="grid-column: 1 / -1; text-align: center; padding: 3rem; color: var(--text-muted);">
                <div style="font-size: 3rem; margin-bottom: 1rem;">📰</div>
                <h3>No posts yet</h3>
                <p>Be the first to share something amazing!</p>
                <a href="create-post.html" class="btn-primary" style="margin-top: 1rem; display: inline-block;">Create Your First Post</a>
            </div>
        `;
        return;
    }

    newsGrid.innerHTML = storedNews.slice(0, 3).map(news => `
        <div class="news-card">
            <div class="news-card-image">
                <img src="${news.image}" alt="${news.title}">
                <span class="news-card-badge">${news.category || 'Post'}</span>
            </div>
            <div class="news-card-content">
                <h3 class="news-card-title">${news.title}</h3>
                <p class="news-card-date">${news.date}</p>
                <p class="news-card-description">${news.shortDescription || news.description || news.content?.substring(0, 100) + '...'}</p>
                <button class="btn-read-more" onclick="location.href='news.html'">Read More</button>
            </div>
        </div>
    `).join('');
}

// ===== Populate Following Feed =====
function populateFollowingFeed() {
    const followingFeedSection = document.getElementById('followingFeedSection');
    const followingFeed = document.getElementById('followingFeed');
    
    if (!followingFeedSection || !followingFeed) return;
    
    const currentUser = JSON.parse(localStorage.getItem('robloxCurrentUser'));
    if (!currentUser) {
        followingFeedSection.style.display = 'none';
        return;
    }
    
    // Get follow data
    const follows = JSON.parse(localStorage.getItem('robloxFollows') || '[]');
    const followingIds = follows.filter(f => f.followerId === currentUser.id).map(f => f.followingId);
    
    if (followingIds.length === 0) {
        followingFeedSection.style.display = 'none';
        return;
    }
    
    // Get news from followed users
    const storedNews = JSON.parse(localStorage.getItem('robloxNews') || '[]');
    const followingNews = storedNews.filter(news => followingIds.includes(news.authorId));
    
    if (followingNews.length === 0) {
        followingFeed.innerHTML = '<p style="text-align: center; color: var(--text-muted);">No posts from followed users yet.</p>';
        followingFeedSection.style.display = 'block';
        return;
    }
    
    // Sort by date (newest first)
    followingNews.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    followingFeed.innerHTML = followingNews.slice(0, 6).map(news => `
        <div class="news-card">
            <div class="news-card-image">
                <img src="${news.image}" alt="${news.title}">
                <span class="news-card-badge">${news.category}</span>
            </div>
            <div class="news-card-content">
                <h3 class="news-card-title">${news.title}</h3>
                <p class="news-card-date">${news.date}</p>
                <p class="news-card-description">${news.shortDescription || news.description}</p>
                <button class="btn-read-more" onclick="location.href='news.html'">Read More</button>
            </div>
        </div>
    `).join('');
    
    followingFeedSection.style.display = 'block';
}

// ===== Populate Promo Codes Grid (Home Page) =====
function populateCodesGrid() {
    const codesGrid = document.getElementById('codesGrid');
    if (!codesGrid) return;

    codesGrid.innerHTML = codesData.slice(0, 3).map(code => `
        <div class="code-card">
            <p class="code-reward">${code.reward}</p>
            <div class="code-value" onclick="copyToClipboard('${code.code}')">${code.code}</div>
            <p class="code-description">${code.description}</p>
            <p class="code-expiry">Expires: ${code.expiry}</p>
        </div>
    `).join('');
}

// ===== Populate Games Grid (Home Page) =====
function populateGamesGrid() {
    const gamesGrid = document.getElementById('gamesGrid');
    if (!gamesGrid) return;

    gamesGrid.innerHTML = gamesData.slice(0, 4).map(game => `
        <div class="game-card">
            <div class="game-card-image">
                <img src="${game.image}" alt="${game.name}">
                <span class="game-rating">⭐ ${game.rating}</span>
            </div>
            <div class="game-card-content">
                <h3 class="game-card-title">${game.name}</h3>
                <p class="game-card-genre">${game.genre}</p>
                <p class="game-card-description">${game.description}</p>
                <button class="btn-play" onclick="window.open('${game.link}', '_blank')">Play Now</button>
            </div>
        </div>
    `).join('');
}

// ===== Populate Trending Items (Home Page) =====
function populateTrendingItems() {
    const itemsCarousel = document.getElementById('itemsCarousel');
    if (!itemsCarousel) return;

    itemsCarousel.innerHTML = trendingItemsData.map(item => `
        <div class="item-card">
            <div class="item-image">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="item-content">
                <p class="item-category">${item.category}</p>
                <p class="item-name">${item.name}</p>
                <p class="item-price">R$ ${item.price.toLocaleString()}</p>
            </div>
        </div>
    `).join('');
}

// ===== Populate Full News List =====
function populateNewsList() {
    const newsList = document.getElementById('newsList');
    if (!newsList) return;

    // Get news from localStorage only (no sample data)
    const storedNews = JSON.parse(localStorage.getItem('robloxNews') || '[]');

    if (storedNews.length === 0) {
        newsList.innerHTML = `
            <div class="no-news-message" style="text-align: center; padding: 3rem; color: var(--text-muted);">
                <div style="font-size: 4rem; margin-bottom: 1rem;">📰</div>
                <h3>No news posts yet</h3>
                <p>The latest Roblox updates and announcements will appear here.</p>
            </div>
        `;
        return;
    }

    newsList.innerHTML = storedNews.map(news => `
        <div class="news-item">
            ${news.image ? `
            <div class="news-item-image">
                <img src="${news.image}" alt="${news.title}">
            </div>
            ` : ''}
            <div class="news-item-content">
                <div class="news-item-header">
                    <span class="news-item-category">${news.category}</span>
                    <h2 class="news-item-title">${news.title}</h2>
                    <p class="news-item-date">${news.date}${news.time ? ' at ' + news.time : ''}</p>
                </div>
                <p class="news-item-description">${news.fullContent || news.content}</p>
                <div class="news-item-footer">
                    <p class="news-item-author">From: ${getAuthorName(news.authorId) || 'RobloxHub Team'}${news.time ? ' - ' + news.time : ''}</p>
                    <button class="btn-read-full">Read Full Article</button>
                </div>
            </div>
        </div>
    `).join('');
}

// ===== Show Notification (copied from admin) =====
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

// ===== News modal/form logic =====
function initializeNewsPageForm() {
    const openBtn = document.getElementById('openNewsForm');
    const modal = document.getElementById('newsModal');
    const closeBtn = document.getElementById('closeNewsModal');
    const form = document.getElementById('newsPageForm');
    const authorInput = document.getElementById('pageNewsAuthor');
    const imageInput = document.getElementById('pageNewsImage');
    const previewContainer = document.getElementById('pageImagePreview');
    let selectedImageData = '';

    function openModal() {
        const currentUser = JSON.parse(localStorage.getItem('robloxCurrentUser'));
        if (!currentUser) {
            showNotification('You must be logged in first to post news.', 'error');
            return;
        }
        if (authorInput) {
            authorInput.value = currentUser.username;
        }
        if (modal) modal.classList.add('show');
    }

    function closeModal() {
        if (modal) modal.classList.remove('show');
        if (form) form.reset();
        selectedImageData = '';
        if (previewContainer) {
            previewContainer.style.display = 'none';
            previewContainer.innerHTML = '';
        }
    }

    function handleImageChange() {
        const file = imageInput.files[0];
        if (!file) {
            selectedImageData = '';
            if (previewContainer) previewContainer.style.display = 'none';
            return;
        }
        const reader = new FileReader();
        reader.onload = function(e) {
            selectedImageData = e.target.result;
            if (previewContainer) {
                previewContainer.style.display = 'block';
                previewContainer.innerHTML = `<img src="${selectedImageData}" alt="Preview">`;
            }
        };
        reader.readAsDataURL(file);
    }

    if (imageInput) {
        imageInput.addEventListener('change', handleImageChange);
    }

    if (openBtn) openBtn.addEventListener('click', openModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });
    }

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const currentUser = JSON.parse(localStorage.getItem('robloxCurrentUser'));
            if (!currentUser) {
                showNotification('You must be logged in first to post news.', 'error');
                return;
            }
            const fd = new FormData(form);
            const title = (fd.get('title') || '').trim();
            const desc = (fd.get('description') || '').trim();
            if (!title || !desc) {
                showNotification('Please enter both a title and description.', 'error');
                return;
            }
            const now = new Date();
            const newPost = {
                id: Date.now(),
                title: title,
                category: 'General',
                date: now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
                time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                image: selectedImageData
            };
            const news = JSON.parse(localStorage.getItem('robloxNews') || '[]');
            news.unshift(newPost);
            localStorage.setItem('robloxNews', JSON.stringify(news));
            populateNewsList();
            showNotification('✓ News post added successfully!', 'success');
            closeModal();
        });
    }
}


// ===== Populate Codes List =====
function populateCodesList() {
    const codesList = document.getElementById('codesList');
    if (!codesList) return;

    codesList.innerHTML = codesData.map(code => `
        <div class="code-card">
            <p class="code-reward">${code.reward}</p>
            <div class="code-value" onclick="copyToClipboard('${code.code}')">${code.code}</div>
            <p class="code-description">${code.description}</p>
            <p class="code-expiry">Expires: ${code.expiry}</p>
        </div>
    `).join('');
}

// ===== Populate Games List =====
function populateGamesList() {
    const gamesList = document.getElementById('gamesList');
    if (!gamesList) return;

    gamesList.innerHTML = gamesData.map(game => `
        <div class="game-card">
            <div class="game-card-image">
                <img src="${game.image}" alt="${game.name}">
                <span class="game-rating">⭐ ${game.rating}</span>
            </div>
            <div class="game-card-content">
                <h3 class="game-card-title">${game.name}</h3>
                <p class="game-card-genre">${game.genre}</p>
                <p class="game-card-description">${game.description}</p>
                <button class="btn-play" onclick="window.open('${game.link}', '_blank')">Play Now</button>
            </div>
        </div>
    `).join('');
}

// ===== Copy to Clipboard =====
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        alert('Code copied to clipboard: ' + text);
    }).catch(err => {
        console.error('Failed to copy:', err);
    });
}

// ===== Contact Form Handling =====
const contactForm = document.getElementById('contactForm');
if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const formData = new FormData(contactForm);
        const data = Object.fromEntries(formData);
        
        // Validate form
        if (data.name && data.email && data.subject && data.message) {
            const messageEl = document.getElementById('formMessage');
            messageEl.textContent = '✓ Thank you for your message! We will respond within 24 hours.';
            messageEl.style.display = 'block';
            messageEl.style.color = '#4ade80';
            
            contactForm.reset();
            
            setTimeout(() => {
                messageEl.style.display = 'none';
            }, 5000);
        }
    });
}

// ===== Loading Screen =====
function showLoadingScreen() {
    const loadingScreen = document.createElement('div');
    loadingScreen.id = 'loadingScreen';
    loadingScreen.innerHTML = `
        <div class="loading-content">
            <div class="loading-logo">
                <span class="logo-icon">◆</span>
                <h1>RobloxHub</h1>
            </div>
            <div class="loading-spinner"></div>
            <p>Loading gaming paradise...</p>
        </div>
    `;
    loadingScreen.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: linear-gradient(135deg, var(--bg-darker), var(--secondary-color));
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9999;
        animation: fadeIn 0.3s ease-out;
    `;
    document.body.appendChild(loadingScreen);
    
    // Hide loading screen after content loads
    setTimeout(() => {
        loadingScreen.style.animation = 'fadeOut 0.5s ease-out';
        setTimeout(() => {
            loadingScreen.remove();
        }, 500);
    }, 1500);
}

// ===== Initialize Page =====
document.addEventListener('DOMContentLoaded', () => {
    showLoadingScreen();
    
    // Delay content population for smooth loading effect
    setTimeout(() => {
        populateNewsGrid();
        populateFollowingFeed();
        populateCodesGrid();
        populateGamesGrid();
        populateTrendingItems();
        populateNewsList();
        populateCodesList();
        populateGamesList();
        initScrollAnimations();
        // set up news form modal if present
        if (typeof initializeNewsPageForm === 'function') {
            initializeNewsPageForm();
        }
    }, 800);
});

// ===== Smooth Scroll Enhancement =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// ===== Scroll-Triggered Animations =====
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animationDelay = '0s';
                entry.target.style.animationPlayState = 'running';
            }
        });
    }, observerOptions);

    // Observe elements that should animate on scroll
    document.querySelectorAll('.news-card, .code-card, .game-card, .profile-section, .footer-section').forEach(el => {
        el.style.animationPlayState = 'paused';
        observer.observe(el);
    });
}

// ===== Add Active State to Nav Links =====
window.addEventListener('scroll', () => {
    let current = '';
    const sections = document.querySelectorAll('section');
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        if (pageYOffset >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (current && link.getAttribute('href').includes(current)) {
            link.classList.add('active');
        }
    });
});

// ===== Initialize Scroll Animations =====
document.addEventListener('DOMContentLoaded', () => {
    // ... existing code ...
    initScrollAnimations();
});

// ===== Intersection Observer for Animations =====
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

document.querySelectorAll('.news-card, .code-card, .game-card, .item-card').forEach(el => {
    observer.observe(el);
});
