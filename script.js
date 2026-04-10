class BrowserHistory {
    constructor() {
        this.backStack = [];
        this.forwardStack = [];
        this.currentUrl = null;
        this.totalVisits = 0;
        this.bookmarks = [];
    }

    visit(url) {
        if (this.currentUrl) {
            this.backStack.push(this.currentUrl);
        }
        this.currentUrl = url;
        this.forwardStack = [];
        this.totalVisits++;
        this.updateUI();
    }

    goBack() {
        if (this.backStack.length > 0) {
            this.forwardStack.push(this.currentUrl);
            this.currentUrl = this.backStack.pop();
            this.updateUI();
        }
    }

    goForward() {
        if (this.forwardStack.length > 0) {
            this.backStack.push(this.currentUrl);
            this.currentUrl = this.forwardStack.pop();
            this.updateUI();
        }
    }

    peek() {
        return this.currentUrl;
    }
    
    reload() {
        if (this.currentUrl) {
            this.updateUI(true); // force re-render visual
        }
    }

    clear() {
        this.backStack = [];
        this.forwardStack = [];
        this.currentUrl = null;
        this.totalVisits = 0;
        this.updateUI();
    }

    toggleBookmark() {
        if (!this.currentUrl) return;
        
        const index = this.bookmarks.indexOf(this.currentUrl);
        if (index > -1) {
            this.bookmarks.splice(index, 1);
        } else {
            this.bookmarks.push(this.currentUrl);
        }
        this.updateUI();
    }
    
    isBookmarked() {
        return this.currentUrl && this.bookmarks.includes(this.currentUrl);
    }

    updateUI(isReload = false) {
        // UI Elements
        const viewport = document.getElementById('viewport-content');
        const urlInput = document.getElementById('url-input');
        const btnBack = document.getElementById('btn-back');
        const btnForward = document.getElementById('btn-forward');
        const btnReload = document.getElementById('btn-reload');
        const btnBookmark = document.getElementById('btn-bookmark-add');
        const stackContainer = document.getElementById('stack-container');
        
        // Stats
        const statTotal = document.getElementById('stat-total');
        const statDepth = document.getElementById('stat-depth');
        const statOps = document.getElementById('stat-ops');
        
        // Bookmarks
        const bookmarksList = document.getElementById('bookmarks-list');

        // Update Viewport
        if (this.currentUrl) {
            let status = isReload ? 'Reloading...' : 'Encrypted Handshake Complete.';
            if (isReload) {
                setTimeout(() => {
                    viewport.innerHTML = `<i class="fa-solid fa-server" style="font-size: 3rem; color: #27c93f; margin-bottom:1rem;"></i><h3>${this.currentUrl}</h3><p style="color:#27c93f; font-family:monospace;">Data Refreshed.</p>`;
                }, 300);
            }
            viewport.innerHTML = `<i class="fa-solid fa-server" style="font-size: 3rem; color: var(--primary); margin-bottom:1rem;"></i><h3>${this.currentUrl}</h3><p style="color:var(--text-muted); font-family:monospace;">${status}</p>`;
            urlInput.value = this.currentUrl;
            btnReload.disabled = false;
            btnBookmark.disabled = false;
        } else {
            viewport.innerHTML = `<i class="fa-brands fa-wpexplorer" style="font-size: 4rem; color: var(--primary); margin-bottom:1rem;"></i><h3>Environment Ready</h3><p>Enter a URL address and execute to initialize.</p>`;
            urlInput.value = '';
            btnReload.disabled = true;
            btnBookmark.disabled = true;
        }

        // Update Buttons
        btnBack.disabled = this.backStack.length === 0;
        btnForward.disabled = this.forwardStack.length === 0;
        
        // Bookmark icon state
        if (this.isBookmarked()) {
            btnBookmark.innerHTML = '<i class="fa-solid fa-star"></i>';
            btnBookmark.classList.add('active');
        } else {
            btnBookmark.innerHTML = '<i class="fa-regular fa-star"></i>';
            btnBookmark.classList.remove('active');
        }

        // Render Stack
        stackContainer.innerHTML = '';
        if (this.currentUrl) {
            for (let i = 0; i < this.backStack.length; i++) {
                const div = document.createElement('div');
                div.className = 'stack-item';
                div.textContent = `${this.backStack[i]}`;
                stackContainer.appendChild(div);
            }

            const currentDiv = document.createElement('div');
            currentDiv.className = 'stack-item top';
            currentDiv.innerHTML = `${this.currentUrl} <span style="margin-left:auto; font-size:0.8rem; color:var(--bg-color); background:var(--primary); padding:2px 6px; border-radius:10px;">TOP</span>`;
            stackContainer.appendChild(currentDiv);
        } else {
            stackContainer.innerHTML = '<div style="text-align:center; color: var(--text-muted); margin-top:20px; font-size:0.9rem;">[Stack Empty]</div>';
        }
        
        // Update Dashboards
        statTotal.textContent = this.totalVisits;
        statDepth.textContent = this.currentUrl ? this.backStack.length + 1 : 0;
        statOps.textContent = this.currentUrl ? "O(1)" : "Idle";
        
        // Render Bookmarks
        bookmarksList.innerHTML = '';
        if (this.bookmarks.length > 0) {
            this.bookmarks.forEach(bm => {
                const li = document.createElement('li');
                li.className = 'bookmark-item';
                li.innerHTML = `<i class="fa-solid fa-star"></i> ${bm}`;
                li.onclick = () => this.visit(bm);
                bookmarksList.appendChild(li);
            });
        } else {
            bookmarksList.innerHTML = '<li class="empty-msg">No entries mapped.</li>';
        }
    }
}

const historySystem = new BrowserHistory();

document.addEventListener('DOMContentLoaded', () => {
    const btnVisit = document.getElementById('btn-visit');
    const inputUrl = document.getElementById('url-input');
    const btnBack = document.getElementById('btn-back');
    const btnForward = document.getElementById('btn-forward');
    const btnReload = document.getElementById('btn-reload');
    const btnBookmark = document.getElementById('btn-bookmark-add');
    const btnClear = document.getElementById('btn-clear');

    const executeVisit = () => {
        let url = inputUrl.value.trim();
        if (url) {
            if(!url.startsWith('http')) url = 'https://' + url;
            historySystem.visit(url);
        }
    };

    btnVisit.addEventListener('click', executeVisit);

    inputUrl.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            executeVisit();
        }
    });

    btnBack.addEventListener('click', () => historySystem.goBack());
    btnForward.addEventListener('click', () => historySystem.goForward());
    btnReload.addEventListener('click', () => historySystem.reload());
    btnBookmark.addEventListener('click', () => historySystem.toggleBookmark());
    btnClear.addEventListener('click', () => historySystem.clear());
});
