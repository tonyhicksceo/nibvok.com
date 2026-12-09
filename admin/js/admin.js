window.SITE_URL = window.NIBVOK_SITE_URL || 'https://nibvok.com';
        const API_BASE = window.NIBVOK_API_BASE || window.location.origin;

        function authHeaders() {
            const key = localStorage.getItem('nibvok_admin_api_key') || '';
            return key ? { 'X-API-Key': key } : {};
        }

        // ============================================================
        // NAVIGATION
        // ============================================================
        const ADMIN_PAGES = {
            'dashboard': 'index.html',
            'testing': 'testing.html',
            'users': 'users.html',
            'creators': 'creators.html',
            'business': 'business.html',
            'products': 'products.html',
            'subscriptions': 'subscriptions.html',
            'tokens': 'tokens.html',
            'ai-usage': 'ai-usage.html',
            'social': 'social.html',
            'leads': 'leads.html',
            'crm': 'crm.html',
            'payments': 'payments.html',
            'analytics': 'analytics.html',
            'settings': 'settings.html'
        };

        function navigateTo(page) {
            document.querySelectorAll('.sidebar-nav li').forEach(el => el.classList.remove('active'));
            const navItem = document.querySelector(`.sidebar-nav li[data-page="${page}"]`);
            if (navItem) navItem.classList.add('active');

            const breadcrumb = document.querySelector('.breadcrumb .active');
            if (breadcrumb) {
                const pageNames = {
                    'dashboard': 'Dashboard',
                    'users': 'Users',
                    'creators': 'Creators',
                    'business': 'Business Accounts',
                    'products': 'Products',
                    'subscriptions': 'Subscriptions',
                    'tokens': 'Tokens',
                    'ai-usage': 'AI Usage',
                    'social': 'Social Connections',
                    'leads': 'Leads',
                    'crm': 'CRM',
                    'payments': 'Payments',
                    'analytics': 'Analytics',
                    'settings': 'Settings',
                    'testing': 'Testing Panel'
                };
                breadcrumb.textContent = pageNames[page] || page.charAt(0).toUpperCase() + page.slice(1);
            }

            document.getElementById('sidebar')?.classList.remove('open');

            const href = ADMIN_PAGES[page];
            if (!href) {
                showToast(`Unknown admin page: ${page}`, 'warning');
                return;
            }
            if (page === 'dashboard' && (location.pathname.endsWith('/index.html') || location.pathname.endsWith('/admin/') || location.pathname.endsWith('/admin'))) {
                return;
            }
            window.location.href = href;
        }

        function viewSite() {
            window.open(window.SITE_URL || 'https://nibvok.com', '_blank');
        }

        function navigateToSettings() {
            window.location.href = ADMIN_PAGES.settings;
        }

        function navigateToAnalytics() {
            window.location.href = ADMIN_PAGES.analytics;
        }

        function navigateToPayments() {
            window.location.href = ADMIN_PAGES.payments;
        }

        function viewAll(type) {
            const pages = {
                'activity': 'activity-log.html',
                'users': 'users.html',
                'creators': 'creators.html',
                'products': 'products.html',
                'subscriptions': 'subscriptions.html'
            };

            const page = pages[type];
            if (page) {
                window.location.href = page;
            } else {
                showToast('View all page coming soon!', 'info');
            }
        }

        // ============================================================
        // SIDEBAR NAV CLICKS
        // ============================================================
        document.querySelectorAll('.sidebar-nav li').forEach(item => {
            item.addEventListener('click', function() {
                const page = this.dataset.page;
                if (page) navigateTo(page);
            });
        });

        // ============================================================
        // MOBILE MENU TOGGLE
        // ============================================================
        document.getElementById('menuToggle').addEventListener('click', function() {
            document.getElementById('sidebar').classList.toggle('open');
        });

        // ============================================================
        // TOAST NOTIFICATION
        // ============================================================
        function showToast(message, type = 'info') {
            const existing = document.querySelector('.admin-toast');
            if (existing) existing.remove();

            const toast = document.createElement('div');
            toast.className = 'admin-toast';
            const colors = {
                success: 'var(--nv-success)',
                error: 'var(--nv-danger)',
                info: 'var(--nv-accent)',
                warning: 'var(--nv-warning)'
            };
            toast.style.cssText = `
                position: fixed;
                bottom: 30px;
                left: 50%;
                transform: translateX(-50%);
                background: var(--dark);
                color: var(--white);
                padding: 12px 24px;
                border-radius: 10px;
                font-family: 'Inter', sans-serif;
                font-size: 14px;
                font-weight: 500;
                box-shadow: 0 8px 30px rgba(0,0,0,0.2);
                z-index: 999;
                opacity: 0;
                transition: opacity 0.3s ease;
                max-width: 90%;
                text-align: center;
                border-left: 4px solid ${colors[type] || colors.info};
                pointer-events: none;
            `;
            toast.textContent = message;
            document.body.appendChild(toast);

            requestAnimationFrame(() => { toast.style.opacity = '1'; });
            setTimeout(() => {
                toast.style.opacity = '0';
                setTimeout(() => toast.remove(), 300);
            }, 3000);
        }

        // ============================================================
        // LOGOUT
        // ============================================================
        function confirmLogout() {
            if (confirm('Are you sure you want to logout?')) {
                fetch(`${API_BASE}/api/admin/logout`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', ...authHeaders() }
                })
                .then(response => response.json())
                .then(data => {
                    localStorage.removeItem('nibvok_admin_api_key');
                    if (data.success) {
                        showToast('👋 Logged out successfully', 'success');
                    }
                    setTimeout(() => {
                        window.location.href = '/login.html';
                    }, 1500);
                })
                .catch(error => {
                    console.error('Logout error:', error);
                    localStorage.removeItem('nibvok_admin_api_key');
                    window.location.href = '/login.html';
                });
            }
        }

        document.getElementById('logoutBtn')?.addEventListener('click', confirmLogout);

        // ============================================================
        // STATS ANIMATION
        // ============================================================
        function animateStats() {
            const statNumbers = document.querySelectorAll('.stat-number');
            statNumbers.forEach(el => {
                const text = el.textContent;
                const clean = text.replace(/[^0-9.]/g, '');
                if (clean) {
                    const target = parseFloat(clean);
                    let current = 0;
                    const increment = target / 30;
                    const interval = setInterval(() => {
                        current += increment;
                        if (current >= target) {
                            current = target;
                            clearInterval(interval);
                        }
                        if (text.includes('$')) {
                            el.textContent = '$' + Math.round(current).toLocaleString();
                        } else {
                            el.textContent = Math.round(current).toLocaleString();
                        }
                    }, 30);
                }
            });
        }

        // ============================================================
        // KEYBOARD SHORTCUTS
        // ============================================================
        document.addEventListener('keydown', function(e) {
            // Alt + D = Dashboard
            if (e.altKey && e.key === 'd') {
                e.preventDefault();
                navigateTo('dashboard');
            }
            // Alt + U = Users
            if (e.altKey && e.key === 'u') {
                e.preventDefault();
                navigateTo('users');
            }
            // Alt + P = Products
            if (e.altKey && e.key === 'p') {
                e.preventDefault();
                navigateTo('products');
            }
            // Alt + S = Settings
            if (e.altKey && e.key === 's') {
                e.preventDefault();
                navigateTo('settings');
            }
        });

        // ============================================================
        // SEARCH
        // ============================================================
        function performSearch(query) {
            if (!query || query.length < 2) {
                showToast('Please enter at least 2 characters', 'warning');
                return;
            }

            fetch(`${API_BASE}/api/admin/search?q=${encodeURIComponent(query)}`, { headers: authHeaders() })
                .then(response => response.json())
                .then(data => {
                    const results = data.results || [];
                    if (results.length > 0) {
                        showSearchResults(results);
                    } else {
                        showToast('No results found', 'info');
                    }
                })
                .catch(error => {
                    console.error('Search error:', error);
                    showToast('Search failed', 'error');
                });
        }

        let notifications = [];

        function loadNotifications() {
            fetch(`${API_BASE}/api/admin/notifications`, { headers: authHeaders() })
                .then(response => response.json())
                .then(data => {
                    notifications = data.notifications || [];
                    updateNotificationBadge();
                    renderNotifications();
                })
                .catch(error => console.error('Notification error:', error));
        }

        function renderNotifications() {
            const panel = document.querySelector('.notification-panel');
            if (!panel) return;

            if (notifications.length === 0) {
                panel.innerHTML = `
                    <div style="text-align:center; padding:20px; color:var(--gray);">
                        <i class="fas fa-check-circle" style="font-size:24px;"></i>
                        <p>All caught up! No new notifications.</p>
                    </div>
                `;
                return;
            }

            panel.innerHTML = notifications.map(n => `
                <div class="notification-item ${n.read ? 'read' : 'unread'}">
                    <div class="notif-icon">${n.icon || '🔔'}</div>
                    <div class="notif-content">
                        <div class="notif-title">${n.title || ''}</div>
                        <div class="notif-message">${n.message || ''}</div>
                        <div class="notif-time">${n.time || ''}</div>
                    </div>
                    <button type="button" onclick="markNotificationRead('${n.id}')">✓</button>
                </div>
            `).join('');
        }

        function updateNotificationBadge() {
            const unread = notifications.filter(n => !n.read).length;
            const badge = document.querySelector('.btn-notification .dot');
            if (badge) {
                badge.style.display = unread > 0 ? 'block' : 'none';
            }
        }

        function markNotificationRead(id) {
            fetch(`${API_BASE}/api/admin/notifications/${id}/read`, {
                method: 'POST',
                headers: authHeaders(),
            })
                .then(response => response.json())
                .then(() => {
                    notifications = notifications.map(n => n.id === String(id) ? { ...n, read: true } : n);
                    updateNotificationBadge();
                    renderNotifications();
                })
                .catch(error => console.error('Notification error:', error));
        }

        function toggleNotificationPanel() {
            const panel = document.querySelector('.notification-panel');
            if (!panel) return;
            panel.hidden = !panel.hidden;
            if (!panel.hidden) loadNotifications();
        }

        function showSearchResults(results) {
            document.querySelector('.search-modal')?.remove();
            const modal = document.createElement('div');
            modal.className = 'search-modal';
            modal.innerHTML = `
                <div class="search-results">
                    <button type="button" class="search-close" aria-label="Close">&times;</button>
                    <h3>Search Results (${results.length})</h3>
                    ${results.map(r => `
                        <div class="search-item">
                            <strong>${r.name || r.email || 'User'}</strong>
                            <span>${r.email || ''}</span>
                            <span class="status-badge ${r.status || ''}">${r.status || r.plan || ''}</span>
                        </div>
                    `).join('')}
                </div>
            `;
            modal.addEventListener('click', (event) => {
                if (event.target === modal || event.target.classList.contains('search-close')) {
                    modal.remove();
                }
            });
            document.body.appendChild(modal);
        }

        // ============================================================
        // INIT
        // ============================================================
        document.addEventListener('DOMContentLoaded', function() {
            animateStats();
            loadNotifications();
            document.getElementById('notificationBtn')?.addEventListener('click', toggleNotificationPanel);
            console.log('🛠️ NIBVOK Admin Dashboard loaded successfully!');
            console.log('📊 Total Users: 1,247');
            console.log('💰 Total Revenue: $47,234');
            console.log('📈 AI Videos Generated: 1,284');

            // Show welcome toast after a moment
            setTimeout(() => {
                showToast('👋 Welcome back, Alex! You have 12 new notifications.', 'info');
            }, 1000);
        });
