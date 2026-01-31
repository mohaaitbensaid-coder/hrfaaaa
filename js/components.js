function loadNavbar() {
    const placeholder = document.getElementById('navbar-placeholder');
    if (!placeholder) return;

    // Use absolute paths from site root for more stability
    // Assuming the site is served from root in local and production
    const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

    // For local testing without a proper server, we use relative path detection
    // but root-relative (starting with /) is preferred if a dev server is running.
    // However, for flat file support or simple servers, we'll keep the relative logic but make it robust.
    const isSubPage = window.location.pathname.includes('/pages/');
    const basePath = isSubPage ? '../' : './';
    const pagesPath = isSubPage ? '' : 'pages/';

    placeholder.innerHTML = `
        <nav class="navbar">
            <div class="navbar-brand-group">
                <a href="${basePath}index.html" class="logo">HRFA.<span class="logo-accent">MA</span></a>
            </div>
            <div class="navbar-actions">
                <div class="lang-selector">
                    <button class="lang-btn" onclick="switchLanguage('ar')">العربية</button>
                    <span class="lang-divider"></span>
                    <button class="lang-btn" onclick="switchLanguage('en')">EN</button>
                </div>
            </div>
        </nav>
    `;

    // Simplified Navbar - no toggle logic needed
}

function loadSidebar() {
    // Sidebar logic removed as it's no longer accessible via navbar toggle
}

window.loadNavbar = loadNavbar;
window.loadSidebar = loadSidebar;
