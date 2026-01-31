document.addEventListener('DOMContentLoaded', async () => {
    // 1. Load Components (Wait for them to ensure elements exist)
    if (window.loadNavbar) loadNavbar();
    if (window.loadSidebar) loadSidebar();

    // 2. Initialize i18n (Sync translation after components load)
    const savedLang = localStorage.getItem('HRFA_LANG') || 'ar';
    if (typeof initI18n === 'function') {
        // Small delay to ensure DOM injection is picked up by observer/query
        setTimeout(() => initI18n(savedLang), 50);
    }

    // Register PWA Service Worker
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/sw.js')
                .then(reg => console.log('SW Registered'))
                .catch(err => console.log('SW Registration Failed:', err));
        });
    }

    console.log('hrfa.ma project initialised with dynamic components');

    // 3. Login Redirect Logic
    const artisanForm = document.getElementById('artisan-login-form');
    if (artisanForm) {
        artisanForm.addEventListener('submit', (e) => {
            e.preventDefault();
            window.location.href = 'artisan-dashboard.html';
        });
    }

    const clientForm = document.getElementById('client-login-form');
    if (clientForm) {
        clientForm.addEventListener('submit', (e) => {
            e.preventDefault();
            window.location.href = 'client-dashboard.html';
        });
    }

    // 4. Registration Logic
    const artisanRegForm = document.getElementById('artisan-register-form');
    if (artisanRegForm) {
        artisanRegForm.addEventListener('submit', (e) => {
            e.preventDefault();
            alert('Account created! Please login.');
            window.location.href = 'artisan-login.html';
        });
    }

    const clientRegForm = document.getElementById('client-register-form');
    if (clientRegForm) {
        clientRegForm.addEventListener('submit', (e) => {
            e.preventDefault();
            alert('Account created! Please login.');
            window.location.href = 'client-login.html';
        });
    }

    // 5. Sidebar Toggle Logic
    const menuToggle = document.getElementById('menu-toggle');
    const sidebar = document.querySelector('.sidebar');

    if (menuToggle && sidebar) {
        const toggleSidebar = () => {
            sidebar.classList.toggle('active');
            const overlay = document.getElementById('sidebar-overlay');
            if (overlay) overlay.classList.toggle('active');
        };

        menuToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleSidebar();
        });

        // Close when clicking overlay or outside
        document.addEventListener('click', (e) => {
            const currentSidebar = document.querySelector('.sidebar');
            const currentOverlay = document.getElementById('sidebar-overlay');
            if (currentSidebar && currentSidebar.classList.contains('active')) {
                if (e.target === currentOverlay || (!currentSidebar.contains(e.target) && e.target !== menuToggle)) {
                    toggleSidebar();
                }
            }
        });
    }

    // 6. Password Visibility Toggle
    document.querySelectorAll('.password-toggle').forEach(btn => {
        btn.addEventListener('click', function () {
            const input = this.parentElement.querySelector('input');
            const icon = this.querySelector('i');

            if (input.type === 'password') {
                input.type = 'text';
                icon.classList.replace('fa-eye-slash', 'fa-eye');
            } else {
                input.type = 'password';
                icon.classList.replace('fa-eye', 'fa-eye-slash');
            }
        });
    });

    // 7. Toast Notification System
    window.showToast = function (message, type = 'success') {
        const container = document.getElementById('toast-container') || createToastContainer();
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;

        const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';
        toast.innerHTML = `
            <i class="fas ${icon}"></i>
            <span>${message}</span>
        `;

        container.appendChild(toast);

        // Auto remove
        setTimeout(() => {
            toast.classList.add('removing');
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    };

    function createToastContainer() {
        const container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container';
        document.body.appendChild(container);
        return container;
    }

    // 8. API Communication Logic
    async function apiRequest(endpoint, method = 'GET', body = null) {
        const headers = { 'Content-Type': 'application/json' };
        const token = localStorage.getItem('HRFA_TOKEN');
        if (token) headers['Authorization'] = `Bearer ${token}`;

        const options = { method, headers };
        if (body) options.body = JSON.stringify(body);

        try {
            const response = await fetch(endpoint, options);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Operation failed');
            return data;
        } catch (error) {
            showToast(error.message, 'error');
            throw error;
        }
    }

    // 9. Strong Form Validation
    function validateForm(form) {
        const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
        let isValid = true;

        inputs.forEach(input => {
            if (!input.value.trim()) {
                input.style.borderColor = 'var(--color-danger)';
                isValid = false;
            } else {
                input.style.borderColor = '';
            }
        });

        if (!isValid) {
            showToast(document.documentElement.lang === 'ar' ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill all required fields', 'error');
            return false;
        }

        const password = form.querySelector('input[type="password"]');
        const phoneInput = form.querySelector('input[type="tel"]');
        const confirmPass = form.querySelector('[data-i18n="confirm_pass"]')?.parentElement.querySelector('input');

        if (phoneInput) {
            const phoneVal = phoneInput.value.trim();
            const phoneRegex = /^0[67]\d{8}$/;
            if (!phoneRegex.test(phoneVal)) {
                showToast(document.documentElement.lang === 'ar' ? 'رقم الهاتف غير صالح (يجب أن يبدأ بـ 06 أو 07 ويتكون من 10 أرقام)' : 'Invalid phone number (Must start with 06 or 07 and have 10 digits)', 'error');
                return false;
            }
        }

        if (password && password.value.length < 8) {
            showToast(document.documentElement.lang === 'ar' ? 'كلمة المرور يجب أن تتكون من 8 أحرف على الأقل' : 'Password must be at least 8 characters long', 'error');
            return false;
        }

        if (confirmPass && password.value !== confirmPass.value) {
            showToast(document.documentElement.lang === 'ar' ? 'كلمات المرور غير متطابقة' : 'Passwords do not match', 'error');
            return false;
        }

        return true;
    }

    // Update form listeners to use API
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', async function (e) {
            e.preventDefault();
            if (!validateForm(this)) return;

            const formData = new FormData(this);
            const data = Object.fromEntries(formData.entries());
            const isRegister = window.location.href.includes('register');
            const role = window.location.href.includes('artisan') ? 'artisan' : 'client';

            const endpoint = isRegister ? '/api/auth/signup' : '/api/auth/login';

            try {
                const payload = isRegister ? { ...data, role } : data;
                const result = await apiRequest(endpoint, 'POST', payload);

                if (result.token) localStorage.setItem('HRFA_TOKEN', result.token);
                if (result.user) localStorage.setItem('HRFA_USER', JSON.stringify(result.user.profile || result.user));

                showToast(document.documentElement.lang === 'ar' ? 'تمت العملية بنجاح!' : 'Operation successful!', 'success');

                setTimeout(() => {
                    window.location.href = isRegister ?
                        window.location.href.replace('register.html', 'login.html') :
                        `${role}-dashboard.html`;
                }, 1500);
            } catch (error) {
                // Error handled in apiRequest
            }
        });
    });

    // 10. REAL API Search Logic
    const searchInput = document.getElementById('artisan-search');
    if (searchInput) {
        let timeout = null;
        searchInput.addEventListener('input', function () {
            clearTimeout(timeout);
            timeout = setTimeout(async () => {
                const term = this.value.toLowerCase();
                try {
                    const artisans = await apiRequest(`/api/artisans?query=${term}`);
                    renderArtisans(artisans);
                } catch (error) {
                    console.error('Search failed', error);
                }
            }, 500); // Debounce
        });
    }

    // 11. Dashboard Welcome
    const userDisplay = document.getElementById('user-welcome-name');
    if (userDisplay) {
        const userData = JSON.parse(localStorage.getItem('HRFA_USER') || '{}');
        const lang = document.documentElement.lang || 'ar';
        const displayName = userData.full_name || userData.name || (lang === 'ar' ? 'مستخدم' : 'User');

        // Use translation key with placeholder replacement
        let welcomeText = translations[lang]['welcome_user'] || (lang === 'ar' ? 'مرحباً بك، {name}' : 'Welcome back, {name}');
        welcomeText = welcomeText.replace('{name}', displayName);

        userDisplay.textContent = welcomeText;
    }
});

/**
 * Renders artisan cards into the grid
 * Exposed globally for other pages (like search results) to use
 */
function renderArtisans(artisans) {
    const grid = document.getElementById('artisan-grid-container') || document.querySelector('.artisan-grid');
    if (!grid) return;

    if (artisans.length === 0) {
        grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 60px; color: var(--color-silver);">
            <i class="fas fa-search" style="font-size: 3rem; margin-bottom: 20px; opacity: 0.3;"></i>
            <p>${document.documentElement.lang === 'ar' ? 'ماعندناش تاحرفي بهاد المواصفات حاليا.' : 'No artisans found matching these criteria.'}</p>
        </div>`;
        return;
    }

    grid.innerHTML = artisans.map(artisan => {
        const initials = artisan.full_name ? artisan.full_name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : 'A';
        const color = artisan.color || '00D1B2';

        return `
        <div class="artisan-card glass-card" style="position: relative;">
            <div class="artisan-header" style="justify-content: space-between; align-items: center;">
                <div class="artisan-info" style="text-align: right;">
                    <h3 style="font-size: 1.3rem; margin-bottom: 5px;">${artisan.full_name}</h3>
                    <p style="color: var(--color-silver); font-size: 0.9rem;">
                        <i class="fas fa-map-marker-alt" style="margin-inline-start: 5px; color: var(--color-accent);"></i> ${artisan.city}
                    </p>
                    <div style="display: flex; align-items: center; gap: 5px; margin-top: 8px;">
                        <span style="font-weight: 700; font-size: 0.9rem;">${artisan.rating || 'N/A'}</span>
                        <i class="fas fa-star" style="color: #ffb300; font-size: 0.8rem;"></i>
                    </div>
                </div>
                <div class="artisan-avatar" style="width: 70px; height: 70px; border-radius: 50%; background: #${color}; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 1.4rem; color: white; border: 3px solid rgba(255,255,255,0.1); box-shadow: 0 5px 15px rgba(0,0,0,0.3);">
                    ${initials}
                </div>
            </div>
            <div style="display: flex; gap: 12px; margin-top: 30px;">
                <button class="btn btn-whatsapp" style="flex: 1.2; padding: 10px; font-size: 0.9rem;">
                    <i class="fab fa-whatsapp" style="font-size: 1.1rem;"></i> اتصال سريع
                </button>
                <button class="btn btn-outline" style="flex: 0.8; padding: 10px; font-size: 0.9rem; border-color: rgba(255,255,255,0.1); background: rgba(255,255,255,0.02);" onclick="window.location.href='profile.html?id=${artisan.id}'">
                    عرض الملف
                </button>
            </div>
        </div>
    `}).join('');

    const countDisplay = document.getElementById('artisan-count');
    if (countDisplay) countDisplay.textContent = artisans.length;
}

document.addEventListener('DOMContentLoaded', () => {
    // 12. Intersection Observer for Animations (AOS replacement)
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const animationObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('aos-animate');
            }
        });
    }, observerOptions);

    document.querySelectorAll('[data-aos]').forEach(el => {
        animationObserver.observe(el);
    });
});

window.renderArtisans = renderArtisans;
