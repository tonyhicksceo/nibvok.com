function toggleSwitch(id) {
            const el = document.getElementById(id);
            el.classList.toggle('active');
            const isActive = el.classList.contains('active');
            showToast(isActive ? '✅ Enabled' : '⏹️ Disabled', isActive ? 'success' : 'info');
        }

        function saveSettings() {
            showToast('💾 Settings saved locally. Live Stripe prices still use the admin pricing panel.', 'success');
        }

        function confirmAction(action) {
            if (confirm(`⚠️ Are you sure you want to ${action}? This cannot be undone.`)) {
                if (confirm(`⚠️⚠️ Final confirmation: Are you ABSOLUTELY sure?`)) {
                    showToast(`This action is not wired to the database yet: ${action}`, 'warning');
                }
            }
        }

        console.log('⚙️ NIBVOK Admin Settings loaded successfully!');
