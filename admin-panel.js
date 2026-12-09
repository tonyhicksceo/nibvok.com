// ============================================================
        // API BASE
        // ============================================================
        const API_BASE = window.NIBVOK_API_BASE || window.location.origin;
        const KEY_STORAGE = 'nibvok_admin_api_key';
        let products = [];

        function authHeaders() {
            const key = (document.getElementById('adminApiKey')?.value || localStorage.getItem(KEY_STORAGE) || '').trim();
            return key ? { 'X-API-Key': key } : {};
        }

        // ============================================================
        // FETCH PRODUCTS
        // ============================================================
        async function fetchProducts() {
            const grid = document.getElementById('productGrid');
            grid.innerHTML = `
                <div style="text-align:center; padding:40px; color:var(--gray); grid-column:1/-1;">
                    <i class="fas fa-spinner fa-spin" style="font-size:32px;"></i>
                    <p>Loading products...</p>
                </div>
            `;

            try {
                const response = await fetch(`${API_BASE}/api/admin/stripe/products`, { headers: authHeaders() });
                const data = await response.json();

                if (data.products) {
                    products = data.products;
                    renderProducts(products);
                    updateStatus(products);
                } else {
                    renderError('No products found. Create your first product!');
                }
            } catch (error) {
                console.error('Error fetching products:', error);
                renderError('Failed to load products. Is the backend running?');
            }
        }

        function renderProducts(products) {
            const grid = document.getElementById('productGrid');

            if (!products || products.length === 0) {
                grid.innerHTML = `
                    <div style="text-align:center; padding:60px 20px; grid-column:1/-1; background:var(--white); border-radius:var(--radius); border:2px dashed var(--gray-light);">
                        <i class="fas fa-box-open" style="font-size:48px; opacity:0.3;"></i>
                        <h3 style="margin-top:12px;">No Products Yet</h3>
                        <p style="color:var(--gray);">Create your first product or click "Create All Products" to set up default pricing.</p>
                        <button class="btn-primary" onclick="document.getElementById('createAllBtn').click()" style="margin-top:12px;">
                            <i class="fas fa-magic"></i> Create All Products
                        </button>
                    </div>
                `;
                return;
            }

            grid.innerHTML = products.map(p => {
                const primaryPrice = p.prices && p.prices.length > 0 ? p.prices[0] : null;
                const priceDisplay = primaryPrice ? `$${primaryPrice.amount.toFixed(2)}` : 'No price';
                const interval = primaryPrice?.recurring?.interval || '';

                const isSubscription = p.metadata?.product_type === 'subscription' || interval;

                // Get badge color
                let badgeClass = 'one_time';
                let badgeText = 'One-Time';
                if (p.metadata?.product_type === 'subscription') {
                    badgeClass = 'subscription';
                    badgeText = 'Subscription';
                } else if (p.metadata?.product_type === 'token') {
                    badgeClass = 'token';
                    badgeText = 'Token Pack';
                } else if (p.metadata?.product_type === 'add_on') {
                    badgeClass = 'add_on';
                    badgeText = 'Add-On';
                }

                // Extract features from metadata
                const tokens = p.metadata?.tokens_included || p.metadata?.tokens || 0;
                const platforms = p.metadata?.platforms || 0;
                const posts = p.metadata?.posts_per_month || 0;

                return `
                    <div class="product-card">
                        <span class="badge ${badgeClass}">${badgeText}</span>
                        <h3>${p.name}</h3>
                        <p class="desc">${p.description || 'No description'}</p>
                        <div class="price-display">
                            ${priceDisplay}
                            <span>/${interval || 'one-time'}</span>
                        </div>
                        <div class="price-id">ID: ${p.id}</div>
                        ${tokens > 0 ? `<div style="font-size:13px; color:var(--gray);"><i class="fas fa-coins"></i> ${tokens} tokens</div>` : ''}
                        ${platforms > 0 ? `<div style="font-size:13px; color:var(--gray);"><i class="fas fa-globe"></i> ${platforms} platforms</div>` : ''}
                        ${posts > 0 ? `<div style="font-size:13px; color:var(--gray);"><i class="fas fa-newspaper"></i> ${posts} posts/month</div>` : ''}
                        <div style="margin-top:8px;">
                            <span class="status-badge ${p.active ? 'active' : 'inactive'}">${p.active ? '✓ Active' : '✗ Inactive'}</span>
                        </div>
                        <div class="actions">
                            <button class="primary" onclick="editProduct('${p.id}')"><i class="fas fa-pen"></i> Edit</button>
                            <button onclick="copyPriceId('${p.id}')"><i class="fas fa-copy"></i> Copy ID</button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        function renderError(message) {
            const grid = document.getElementById('productGrid');
            grid.innerHTML = `
                <div style="text-align:center; padding:40px; grid-column:1/-1; background:var(--white); border-radius:var(--radius); border:1px solid #FEE2E2;">
                    <i class="fas fa-exclamation-triangle" style="font-size:32px; color:#EF4444;"></i>
                    <p style="color:#EF4444; margin-top:8px;">${message}</p>
                </div>
            `;
        }

        function updateStatus(products) {
            document.getElementById('productCount').textContent = products.length;

            const totalRevenue = products.reduce((sum, p) => {
                const price = p.prices && p.prices.length > 0 ? p.prices[0]?.amount || 0 : 0;
                return sum + price;
            }, 0);
            document.getElementById('totalRevenue').textContent = `$${totalRevenue.toFixed(2)}`;

            // Check Stripe status
            fetch(`${API_BASE}/api/admin/stripe/status`, { headers: authHeaders() })
                .then(r => r.json())
                .then(data => {
                    document.getElementById('stripeStatus').textContent = data.status === 'connected' ? '✅ Connected' : '❌ Disconnected';
                    document.getElementById('stripeStatus').style.color = data.status === 'connected' ? 'var(--nv-success)' : 'var(--nv-danger)';
                })
                .catch(() => {
                    document.getElementById('stripeStatus').textContent = '❌ Error';
                    document.getElementById('stripeStatus').style.color = 'var(--nv-danger)';
                });
        }

        // ============================================================
        // ACTIONS
        // ============================================================

        function showToast(message, type) {
            const toast = document.getElementById('toast');
            if (!toast) {
                alert(message);
                return;
            }
            toast.textContent = message;
            toast.className = 'toast ' + (type || 'success');
            toast.classList.add('show');
            setTimeout(() => toast.classList.remove('show'), 2800);
        }

        function copyPriceId(productId) {
            navigator.clipboard.writeText(productId);
            showToast('✅ Product ID copied to clipboard!', 'success');
        }

        async function createAllProducts() {
            if (!confirm('Create all default NIBVOK products in Stripe?')) return;

            const btn = document.getElementById('createAllBtn');
            btn.disabled = true;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating...';

            try {
                const response = await fetch(`${API_BASE}/api/admin/stripe/products/create-all`, {
                    method: 'POST',
                    headers: authHeaders()
                });
                const data = await response.json();

                if (data.success) {
                    showToast('✅ All products created successfully!', 'success');

                    // Show env variables
                    if (data.env_variables) {
                        console.log('Add these to your .env file:');
                        console.log(Object.entries(data.env_variables).map(([k, v]) => `${k}=${v}`).join('\n'));

                        alert('✅ Products created!\n\nAdd these to your .env file:\n\n' +
                            Object.entries(data.env_variables).map(([k, v]) => `${k}=${v}`).join('\n'));
                    }

                    await fetchProducts();
                } else {
                    showToast('❌ Failed to create products', 'error');
                }
            } catch (error) {
                console.error('Error:', error);
                showToast('❌ Error creating products', 'error');
            }

            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-magic"></i> Create All Products';
        }

        function editProduct(productId) {
            const product = products.find(p => p.id === productId);
            if (!product) {
                showToast('❌ Product not found', 'error');
                return;
            }

            // Open modal with product data
            document.getElementById('prodName').value = product.name;
            document.getElementById('prodDesc').value = product.description || '';
            document.getElementById('prodType').value = product.metadata?.product_type || 'subscription';

            const price = product.prices && product.prices.length > 0 ? product.prices[0]?.amount || 0 : 0;
            document.getElementById('prodPrice').value = price;

            // Store product ID for update
            document.getElementById('productForm').dataset.productId = productId;

            document.getElementById('productModal').classList.add('active');
        }

        // ============================================================
        // MODAL
        // ============================================================

        document.getElementById('closeModalBtn').addEventListener('click', () => {
            document.getElementById('productModal').classList.remove('active');
        });

        document.getElementById('productModal').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) {
                document.getElementById('productModal').classList.remove('active');
            }
        });

        document.getElementById('productForm').addEventListener('submit', async function(e) {
            e.preventDefault();

            const data = {
                name: document.getElementById('prodName').value,
                description: document.getElementById('prodDesc').value,
                type: document.getElementById('prodType').value,
                price: parseFloat(document.getElementById('prodPrice').value),
                interval: document.getElementById('prodInterval').value,
                tokens_included: parseInt(document.getElementById('prodTokens').value) || 0,
                platforms: 0,
                posts_per_month: 0,
                features: []
            };

            const btn = this.querySelector('.btn-save');
            btn.disabled = true;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';

            try {
                const productId = this.dataset.productId;
                let response;
                if (productId) {
                    response = await fetch(`${API_BASE}/api/admin/stripe/products/price`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json', ...authHeaders() },
                        body: JSON.stringify({
                            product_id: productId,
                            new_price: data.price,
                            interval: data.interval
                        })
                    });
                } else {
                    response = await fetch(`${API_BASE}/api/admin/stripe/products`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', ...authHeaders() },
                        body: JSON.stringify(data)
                    });
                }
                const result = await response.json();
                if (!response.ok || result.success === false) {
                    throw new Error(result.detail || result.error || 'Save failed');
                }
                document.getElementById('productModal').classList.remove('active');
                delete this.dataset.productId;
                this.reset();
                fetchProducts();
            } catch (error) {
                alert(error.message || 'Save failed');
            } finally {
                btn.disabled = false;
                btn.innerHTML = '<i class="fas fa-save"></i> Save Product';
            }
        });

        document.getElementById('createAllBtn')?.addEventListener('click', createAllProducts);
        document.getElementById('refreshBtn')?.addEventListener('click', fetchProducts);
        document.getElementById('newProductBtn')?.addEventListener('click', () => {
            const form = document.getElementById('productForm');
            form.reset();
            delete form.dataset.productId;
            document.getElementById('productModal').classList.add('active');
        });

        document.getElementById('saveAdminKey')?.addEventListener('click', function() {
            const key = (document.getElementById('adminApiKey')?.value || '').trim();
            if (key) localStorage.setItem(KEY_STORAGE, key);
            fetchProducts();
        });
        const saved = localStorage.getItem(KEY_STORAGE);
        if (saved && document.getElementById('adminApiKey')) document.getElementById('adminApiKey').value = saved;

        fetchProducts();
