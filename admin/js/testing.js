window.SITE_URL = window.NIBVOK_SITE_URL || 'https://nibvok.com';
        const API_BASE = window.NIBVOK_API_BASE || window.location.origin;
        let notifications = [];

        function authHeaders() {
            const key = localStorage.getItem('nibvok_admin_api_key') || '';
            return key ? { 'X-API-Key': key } : {};
        }

        // ============================================================
        // STATE
        // ============================================================
        let testingMode = false;
        let testTokens = 500;
        let testStats = {
            videos: 0,
            tokensUsed: 0,
            uploads: 0,
            aiGenerations: 0
        };

        const artifacts = [
            { id: 1, name: 'Test Video 1', desc: 'AI-generated test video', icon: '🎬', status: 'ready' },
            { id: 2, name: 'Test Script 1', desc: 'Sample script for testing', icon: '📝', status: 'draft' },
            { id: 3, name: 'Test Thumbnail', desc: 'Generated thumbnail', icon: '🖼️', status: 'testing' },
            { id: 4, name: 'Test Reel', desc: 'Short-form video test', icon: '📱', status: 'ready' },
            { id: 5, name: 'Test Carousel', desc: 'Multi-image carousel', icon: '🔄', status: 'draft' },
        ];

        // ============================================================
        // TOGGLE TESTING MODE
        // ============================================================
        function toggleTestingMode() {
            testingMode = !testingMode;
            const panel = document.getElementById('testingPanel');
            const btn = document.getElementById('toggleTestingBtn');
            const status = document.getElementById('testingStatus');

            if (testingMode) {
                panel.classList.add('active');
                btn.innerHTML = '<i class="fas fa-stop"></i> Stop Testing';
                btn.classList.add('active');
                status.textContent = '▶️ Active';
                status.className = 'status-badge active';
                addLog('✅ Testing mode activated', 'success');
                addLog('🪙 You have ' + testTokens + ' test tokens available', 'info');
            } else {
                panel.classList.remove('active');
                btn.innerHTML = '<i class="fas fa-play"></i> Start Testing';
                btn.classList.remove('active');
                status.textContent = '⏹️ Inactive';
                status.className = 'status-badge inactive';
                addLog('⏹️ Testing mode deactivated', 'warning');
            }
        }

        // ============================================================
        // TEST ACTIONS
        // ============================================================
        function generateTestContent() {
            if (!testingMode) {
                alert('Please activate Testing Mode first!');
                return;
            }

            const types = ['video', 'script', 'image', 'caption'];
            const type = types[Math.floor(Math.random() * types.length)];
            const names = [
                'AI Video Demo', 'Test Script 1', 'Sample Image', 'Caption Test',
                'TikTok Test', 'Reel Sample', 'Thumbnail Test'
            ];
            const name = names[Math.floor(Math.random() * names.length)];

            // Deduct tokens
            const cost = 2;
            if (testTokens < cost) {
                addLog('❌ Insufficient test tokens! Please reset.', 'error');
                return;
            }
            testTokens -= cost;
            testStats.tokensUsed += cost;
            testStats.videos += 1;

            // Add artifact
            artifacts.unshift({
                id: Date.now(),
                name: name + ' (' + type + ')',
                desc: 'Generated test content via admin panel',
                icon: type === 'video' ? '🎬' : type === 'script' ? '📝' : '🖼️',
                status: 'testing'
            });

            updateDisplay();
            addLog('✅ Generated: ' + name + ' (' + type + ') - Cost: ' + cost + ' tokens', 'success');
            addLog('🪙 Tokens remaining: ' + testTokens, 'info');
            renderArtifacts();
        }

        function testUpload() {
            if (!testingMode) {
                alert('Please activate Testing Mode first!');
                return;
            }

            const platforms = ['TikTok', 'Instagram', 'YouTube', 'LinkedIn'];
            const platform = platforms[Math.floor(Math.random() * platforms.length)];

            const cost = 1;
            if (testTokens < cost) {
                addLog('❌ Insufficient test tokens!', 'error');
                return;
            }
            testTokens -= cost;
            testStats.tokensUsed += cost;
            testStats.uploads += 1;

            updateDisplay();
            addLog('📤 Test upload to ' + platform + ' successful!', 'success');
            addLog('🪙 Tokens remaining: ' + testTokens, 'info');
        }

        function testAIGeneration() {
            if (!testingMode) {
                alert('Please activate Testing Mode first!');
                return;
            }

            const models = ['LTX Video', 'Kling 2.1', 'Veo 3.1', 'Sora 2'];
            const model = models[Math.floor(Math.random() * models.length)];

            const cost = 3;
            if (testTokens < cost) {
                addLog('❌ Insufficient test tokens!', 'error');
                return;
            }
            testTokens -= cost;
            testStats.tokensUsed += cost;
            testStats.aiGenerations += 1;

            updateDisplay();
            addLog('🤖 AI generation with ' + model + ' completed!', 'success');
            addLog('🪙 Tokens remaining: ' + testTokens, 'info');
        }

        function testTokens() {
            if (!testingMode) {
                alert('Please activate Testing Mode first!');
                return;
            }

            const actions = [
                { name: 'Buy 100 tokens', cost: -10 },
                { name: 'Buy 500 tokens', cost: -35 },
                { name: 'Use 10 tokens', cost: 10 },
                { name: 'Use 25 tokens', cost: 25 },
            ];
            const action = actions[Math.floor(Math.random() * actions.length)];

            if (action.cost > 0 && testTokens < action.cost) {
                addLog('❌ Not enough tokens for ' + action.name, 'error');
                return;
            }

            testTokens -= action.cost;
            testStats.tokensUsed += Math.max(0, action.cost);

            updateDisplay();
            addLog('🪙 ' + action.name + ' - Tokens: ' + testTokens, 'info');
        }

        function testEmail() {
            if (!testingMode) {
                alert('Please activate Testing Mode first!');
                return;
            }

            addLog('📧 Test email sent to admin@nibvok.com', 'success');
            addLog('📬 Check your inbox (simulated)', 'info');
        }

        function resetTestTokens() {
            testTokens = 500;
            updateDisplay();
            addLog('🪙 Test tokens reset to 500', 'success');
        }

        function resetTestData() {
            if (!confirm('Are you sure you want to reset all test data?')) return;

            testTokens = 500;
            testStats = { videos: 0, tokensUsed: 0, uploads: 0, aiGenerations: 0 };
            const log = document.getElementById('testLog');
            log.innerHTML = '<div style="color:var(--gray);">⏳ Ready for tests...</div>';
            document.getElementById('testResults').style.display = 'none';

            updateDisplay();
            addLog('🔄 All test data has been reset', 'success');
        }

        // ============================================================
        // RESULTS LOG
        // ============================================================
        function addLog(message, type = 'info') {
            const results = document.getElementById('testResults');
            results.style.display = 'block';

            const log = document.getElementById('testLog');
            const colors = {
                success: 'var(--nv-success)',
                error: 'var(--nv-danger)',
                warning: 'var(--nv-warning)',
                info: 'var(--nv-accent)'
            };

            const time = new Date().toLocaleTimeString();
            const entry = document.createElement('div');
            entry.style.color = colors[type] || colors.info;
            entry.textContent = '[' + time + '] ' + message;
            log.appendChild(entry);

            // Auto-scroll
            log.scrollTop = log.scrollHeight;

            // Keep only last 50 entries
            while (log.children.length > 50) {
                log.removeChild(log.firstChild);
            }
        }

        function clearResults() {
            document.getElementById('testResults').style.display = 'none';
            document.getElementById('testLog').innerHTML = '<div style="color:var(--gray);">⏳ Ready for tests...</div>';
        }

        // ============================================================
        // DISPLAY UPDATES
        // ============================================================
        function updateDisplay() {
            document.getElementById('testTokens').textContent = testTokens;
            document.getElementById('testVideoCount').textContent = testStats.videos;
            document.getElementById('testTokensUsed').textContent = testStats.tokensUsed;
            document.getElementById('testUploadCount').textContent = testStats.uploads;
            document.getElementById('testAICount').textContent = testStats.aiGenerations;
        }

        // ============================================================
        // ARTIFACTS
        // ============================================================
        function renderArtifacts() {
            const grid = document.getElementById('artifactGrid');

            if (artifacts.length === 0) {
                grid.innerHTML = `
                    <div style="text-align:center; padding:40px; grid-column:1/-1; color:var(--gray);">
                        <i class="fas fa-cube" style="font-size:32px; opacity:0.3;"></i>
                        <p style="margin-top:8px;">No artifacts yet. Generate test content!</p>
                    </div>
                `;
                return;
            }
            grid.innerHTML = artifacts.map(a => `
                <div class="artifact-card" style="background:var(--white); border:1px solid var(--gray-light); border-radius:var(--radius); padding:16px; cursor:pointer;" onclick="viewArtifact(${a.id})">
                    <div style="font-size:28px; margin-bottom:8px;">${a.icon}</div>
                    <div style="font-weight:700; font-size:14px;">${a.name}</div>
                    <div style="font-size:12px; color:var(--gray); margin:4px 0 8px;">${a.desc}</div>
                    <span style="font-size:11px; font-weight:700; padding:2px 8px; border-radius:10px; background:var(--primary-bg); color:var(--primary);">${a.status}</span>
                </div>
            `).join('');
        }

        function showToast(message, type = 'info') {
            addLog(message, type);
        }

        function viewArtifact(id) {
            const artifact = artifacts.find(a => a.id === id);
            if (!artifact) {
                showToast('Artifact not found', 'error');
                return;
            }
            openArtifactModal(artifact);
        }

        function openArtifactModal(artifact) {
            document.querySelector('.artifact-modal')?.remove();
            const modal = document.createElement('div');
            modal.className = 'artifact-modal';
            modal.innerHTML = `
                <div class="modal-content">
                    <button class="modal-close" onclick="this.closest('.artifact-modal').remove()">✕</button>
                    <div class="artifact-icon-large">${artifact.icon}</div>
                    <h2>${artifact.name}</h2>
                    <p>${artifact.desc}</p>
                    <div class="artifact-meta">
                        <span>Status: <span class="status-badge ${artifact.status}">${artifact.status}</span></span>
                        <span>ID: #${artifact.id}</span>
                    </div>
                    <div class="artifact-actions">
                        <button onclick="editArtifact(${artifact.id})">✏️ Edit</button>
                        <button onclick="duplicateArtifact(${artifact.id})">📋 Duplicate</button>
                        <button onclick="deleteArtifact(${artifact.id})" style="color:var(--danger);">🗑️ Delete</button>
                    </div>
                </div>
            `;
            modal.addEventListener('click', (event) => {
                if (event.target === modal) modal.remove();
            });
            document.body.appendChild(modal);
        }

        function editArtifact(id) {
            const artifact = artifacts.find(a => a.id === id);
            if (!artifact) return;
            const name = prompt('Edit artifact name', artifact.name);
            if (!name) return;
            artifact.name = name;
            document.querySelector('.artifact-modal')?.remove();
            renderArtifacts();
            showToast('Not wired to the database yet - renamed on this page only; a reload discards it.', 'warning');
        }

        function duplicateArtifact(id) {
            const artifact = artifacts.find(a => a.id === id);
            if (!artifact) return;
            artifacts.unshift({ ...artifact, id: Date.now(), name: artifact.name + ' copy', status: 'draft' });
            document.querySelector('.artifact-modal')?.remove();
            renderArtifacts();
            showToast('Not wired to the database yet - duplicated on this page only; a reload discards it.', 'warning');
        }

        function deleteArtifact(id) {
            if (!confirm('Delete this artifact?')) return;
            const index = artifacts.findIndex(a => a.id === id);
            if (index === -1) return;
            artifacts.splice(index, 1);
            document.querySelector('.artifact-modal')?.remove();
            renderArtifacts();
            showToast('Not wired to the database yet - removed from this page only; a reload restores it.', 'warning');
        }

        function refreshArtifacts() {
            renderArtifacts();
            addLog('🔄 Artifacts refreshed', 'info');
        }

        function viewSite() {
            window.open(window.SITE_URL || window.NIBVOK_SITE_URL || 'https://nibvok.com', '_blank');
        }

        function navigateToSettings() {
            window.location.href = 'settings.html';
        }

        function navigateToAnalytics() {
            window.location.href = 'analytics.html';
        }

        function navigateToPayments() {
            window.location.href = 'payments.html';
        }

        function performSearch(query) {
            if (!query || query.length < 2) {
                showToast('Please enter at least 2 characters', 'warning');
                return;
            }
            const searchTerm = query.toLowerCase();
            const items = document.querySelectorAll('.artifact-card, .testing-card, .activity-item');
            let found = 0;
            items.forEach(item => {
                const text = item.textContent.toLowerCase();
                if (text.includes(searchTerm)) {
                    item.style.display = '';
                    found++;
                } else {
                    item.style.display = 'none';
                }
            });
            fetch(`${API_BASE}/api/admin/search?q=${encodeURIComponent(query)}`, { headers: authHeaders() })
                .then(response => response.json())
                .then(data => {
                    const results = data.results || [];
                    if (results.length) {
                        showToast(`Found ${results.length} user${results.length === 1 ? '' : 's'}`, 'success');
                    } else if (found) {
                        showToast(`Found ${found} on this page`, 'success');
                    } else {
                        showToast('No results found', 'info');
                    }
                })
                .catch(() => {
                    if (found) showToast(`Found ${found} on this page`, 'success');
                    else showToast('Search failed', 'error');
                });
        }

        function toggleNotifications() {
            const panel = document.getElementById('notificationPanel');
            if (!panel) return;
            const open = panel.style.display === 'none' || !panel.style.display;
            panel.style.display = open ? 'block' : 'none';
            if (open) loadNotifications();
        }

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
            const list = document.getElementById('notificationList');
            if (!list) return;
            if (!notifications.length) {
                list.innerHTML = `
                    <div style="text-align:center; padding:20px; color:var(--gray);">
                        <i class="fas fa-check-circle" style="font-size:24px;"></i>
                        <p>All caught up! No new notifications.</p>
                    </div>
                `;
                return;
            }
            list.innerHTML = notifications.map(n => `
                <div class="notification-item ${n.read ? 'read' : 'unread'}" style="display:flex; gap:10px; padding:12px 20px; border-bottom:1px solid var(--gray-light); ${n.read ? '' : 'background:var(--primary-bg);'}">
                    <div>${n.icon || '🔔'}</div>
                    <div style="flex:1;">
                        <div style="font-weight:700;">${n.title || ''}</div>
                        <div style="font-size:13px; color:var(--gray);">${n.message || ''}</div>
                        <div style="font-size:12px; color:var(--gray);">${n.time || ''}</div>
                    </div>
                    ${n.read ? '' : `<button type="button" onclick="markNotificationRead('${n.id}')" style="border:none; background:none; cursor:pointer; color:var(--success);">✓</button>`}
                </div>
            `).join('');
        }

        function updateNotificationBadge() {
            const unread = notifications.filter(n => !n.read).length;
            const dot = document.getElementById('notificationDot');
            const count = document.getElementById('notificationCount');
            if (dot) dot.style.display = unread > 0 ? 'block' : 'none';
            if (count) {
                count.textContent = unread;
                count.style.display = unread > 0 ? 'inline-block' : 'none';
            }
        }

        function markNotificationRead(id) {
            fetch(`${API_BASE}/api/admin/notifications/${id}/read`, {
                method: 'POST',
                headers: authHeaders(),
            })
                .then(() => {
                    notifications = notifications.map(n => n.id === String(id) ? { ...n, read: true } : n);
                    updateNotificationBadge();
                    renderNotifications();
                })
                .catch(error => console.error('Notification error:', error));
        }

        function markAllRead() {
            notifications.filter(n => !n.read).forEach(n => markNotificationRead(n.id));
        }

        function navigateTo(page) {
            if (page === 'dashboard') {
                window.location.href = 'index.html';
                return;
            }
            addLog('📄 Navigating to ' + page + ' (simulated)', 'info');
        }

        function launchStudio() {
            addLog('🎬 Studio launch is simulated in testing mode', 'info');
        }

        function launchCreatorDashboard() {
            addLog('📊 Creator dashboard launch is simulated', 'info');
        }

        function confirmLogout() {
            if (confirm('Are you sure you want to logout?')) {
                const apiBase = window.NIBVOK_API_BASE || window.location.origin;
                const key = localStorage.getItem('nibvok_admin_api_key') || '';
                fetch(`${apiBase}/api/admin/logout`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', ...(key ? { 'X-API-Key': key } : {}) }
                })
                .then(() => {
                    localStorage.removeItem('nibvok_admin_api_key');
                    window.location.href = '/login.html';
                })
                .catch(() => {
                    localStorage.removeItem('nibvok_admin_api_key');
                    window.location.href = '/login.html';
                });
            }
        }

        document.addEventListener('DOMContentLoaded', function() {
            renderArtifacts();
            updateDisplay();
            loadNotifications();
            console.log('🧪 NIBVOK Admin Testing Panel loaded');
        });
