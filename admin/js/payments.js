document.querySelectorAll('.btn-action.refund').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.stopPropagation();
                const row = this.closest('tr');
                const id = row.querySelector('td:first-child').textContent.trim();
                if (confirm(`Are you sure you want to refund ${id}? This is a UI-only action until Stripe refunds are wired.`)) {
                    showToast(`🔄 Refund requested for ${id}`, 'success');
                    this.textContent = 'Refunded';
                    this.disabled = true;
                    this.style.opacity = '0.5';
                }
            });
        });

        document.querySelectorAll('.btn-action:not(.refund)').forEach(btn => {
            if (btn.textContent.trim() === 'Retry') {
                btn.addEventListener('click', function(e) {
                    e.stopPropagation();
                    const row = this.closest('tr');
                    const id = row.querySelector('td:first-child').textContent.trim();
                    showToast(`🔄 Retrying payment for ${id}...`, 'info');
                    setTimeout(() => {
                        showToast(`Retry is UI-only until Stripe retries are wired (${id})`, 'warning');
                    }, 1500);
                });
            }
        });

        (function loadLivePayments() {
            const tbody = document.querySelector('table tbody');
            if (!tbody) return;
            const API_BASE = window.NIBVOK_API_BASE || window.location.origin;
            const key = localStorage.getItem('nibvok_admin_api_key') || '';
            fetch(`${API_BASE}/api/admin/payments`, { headers: key ? { 'X-API-Key': key } : {} })
                .then(r => r.json())
                .then(data => {
                    const rows = data.payments || [];
                    if (!rows.length) return;
                    tbody.innerHTML = rows.map(p => `
                        <tr>
                            <td><span style="font-family:monospace; font-size:12px;">${p.stripe_session_id || p.id || ''}</span></td>
                            <td><strong>${p.email || ''}</strong></td>
                            <td>${p.price_key || ''}</td>
                            <td>${p.tokens || 0} tokens</td>
                            <td>${p.created_at || ''}</td>
                            <td><span class="status-badge ${p.status === 'paid' || p.status === 'success' ? 'success' : 'pending'}">${p.status || ''}</span></td>
                            <td><button class="btn-action">View</button></td>
                        </tr>
                    `).join('');
                })
                .catch(() => {});
        })();

        console.log('💳 NIBVOK Admin Payments loaded successfully!');
