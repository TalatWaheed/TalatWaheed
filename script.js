// Set current year in footer
document.getElementById('year').textContent = new Date().getFullYear();

// Theme Toggle Logic
const themeToggleBtn = document.getElementById('theme-toggle');
const body = document.body;

// Check for saved theme preference or system preference
const savedTheme = localStorage.getItem('portfolio-theme');
if (savedTheme === 'light') {
    body.classList.remove('dark-mode');
} else if (!savedTheme && window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
    // If no saved preference, but system prefers light
    body.classList.remove('dark-mode');
}

themeToggleBtn.addEventListener('click', () => {
    body.classList.toggle('dark-mode');
    
    // Save preference
    if (body.classList.contains('dark-mode')) {
        localStorage.setItem('portfolio-theme', 'dark');
    } else {
        localStorage.setItem('portfolio-theme', 'light');
    }
});

// Fetch YouTube and Medium Content using rss2json API
const channelId = 'UC94IvJi8qNjTGZZqUX4fIpg'; // Talat Waheed's Channel ID
const ytRssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`;
const ytApiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(ytRssUrl)}`;

const mediumRssUrl = `https://medium.com/feed/@talatwaheed`;
const mediumApiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(mediumRssUrl)}`;

const ytGrid = document.getElementById('youtube-grid');
const mediumGrid = document.getElementById('medium-grid');
const ytLoader = document.getElementById('yt-loader');
const mediumLoader = document.getElementById('medium-loader');

async function fetchContent() {
    try {
        const [ytResponse, mediumResponse] = await Promise.all([
            fetch(ytApiUrl).catch(() => null),
            fetch(mediumApiUrl).catch(() => null)
        ]);

        let ytItems = [];
        let mediumItems = [];

        // Handle YouTube
        if (ytResponse && ytResponse.ok) {
            const ytData = await ytResponse.json();
            if (ytData.status === 'ok') {
                ytItems = ytData.items.map(item => ({ ...item, type: 'youtube' }));
                ytLoader.style.display = 'none';
                ytItems.slice(0, 6).forEach((item, index) => {
                    const card = createContentCard(item, index);
                    ytGrid.appendChild(card);
                });
            }
        } else {
            ytLoader.style.display = 'none';
            ytGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center;">Unable to load YouTube videos.</p>';
        }

        // Handle Medium
        if (mediumResponse && mediumResponse.ok) {
            const mediumData = await mediumResponse.json();
            if (mediumData.status === 'ok') {
                mediumItems = mediumData.items.map(item => ({ ...item, type: 'medium' }));
                mediumLoader.style.display = 'none';
                mediumItems.slice(0, 6).forEach((item, index) => {
                    const card = createContentCard(item, index);
                    mediumGrid.appendChild(card);
                });
            }
        } else {
            mediumLoader.style.display = 'none';
            mediumGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center;">Unable to load Medium articles.</p>';
        }

        if (ytItems.length === 0 && mediumItems.length === 0) {
            throw new Error('No content found');
        }

    } catch (error) {
        console.error('Error fetching content:', error);
        ytLoader.style.display = 'none';
        mediumLoader.style.display = 'none';
    }
}

function extractMediumImage(item) {
    if (item.thumbnail) return item.thumbnail;
    // Attempt to extract from content
    const match = item.content.match(/<img[^>]+src="([^">]+)"/);
    if (match) return match[1];
    // Fallback image
    return 'https://miro.medium.com/v2/resize:fit:1200/1*jfdwtvU6V6g99q3G7gq7dQ.png';
}

function createContentCard(item, index) {
    const animationDelay = index * 0.1;
    
    const card = document.createElement('a');
    card.href = item.link;
    card.target = '_blank';
    card.rel = 'noopener noreferrer';
    card.className = 'video-card content-card';
    card.style.animationDelay = `${animationDelay}s`;
    
    const pubDate = new Date(item.pubDate);
    const formattedDate = pubDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
    
    if (item.type === 'youtube') {
        let thumbnailUrl = item.thumbnail;
        if (thumbnailUrl.includes('hqdefault')) {
            thumbnailUrl = thumbnailUrl.replace('hqdefault', 'maxresdefault');
        }
        card.innerHTML = `
            <div class="video-thumbnail">
                <img src="${thumbnailUrl}" alt="${item.title}" onerror="this.src='${item.thumbnail}'">
                <div class="play-overlay">
                    <div class="play-btn">
                        <i class="fa-brands fa-youtube"></i>
                    </div>
                </div>
            </div>
            <div class="video-info">
                <h3 class="video-title">${item.title}</h3>
                <div class="video-meta">
                    <i class="fa-regular fa-calendar"></i>
                    <span>${formattedDate} • Video</span>
                </div>
            </div>
        `;
    } else if (item.type === 'medium') {
        const thumbnailUrl = extractMediumImage(item);
        card.innerHTML = `
            <div class="video-thumbnail">
                <img src="${thumbnailUrl}" alt="${item.title}">
                <div class="play-overlay" style="background: rgba(0,0,0,0.6);">
                    <div class="play-btn" style="background: #fff; color: #000;">
                        <i class="fa-brands fa-medium"></i>
                    </div>
                </div>
            </div>
            <div class="video-info">
                <h3 class="video-title">${item.title}</h3>
                <div class="video-meta">
                    <i class="fa-regular fa-calendar"></i>
                    <span>${formattedDate} • Article</span>
                </div>
            </div>
        `;
    }
    
    return card;
}

// Initialize fetching
document.addEventListener('DOMContentLoaded', fetchContent);
