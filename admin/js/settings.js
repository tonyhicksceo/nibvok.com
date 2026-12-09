function toggleSwitch(id) {
            const el = document.getElementById(id);
            el.classList.toggle('active');
            const isActive = el.classList.contains('active');
            showToast(isActive ? '✅ Enabled' : '⏹️ Disabled', isActive ? 'success' : 'info');
        }

        function saveSettings() {
            showToast('Not wired to the database yet - nothing was saved. Live Stripe prices use the admin pricing panel.', 'warning');
        }

        function confirmAction(action) {
            if (confirm(`⚠️ Are you sure you want to ${action}? This cannot be undone.`)) {
                if (confirm(`⚠️⚠️ Final confirmation: Are you ABSOLUTELY sure?`)) {
                    showToast(`This action is not wired to the database yet: ${action}`, 'warning');
                }
            }
        }

        console.log('⚙️ NIBVOK Admin Settings loaded successfully!');
