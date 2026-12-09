// ============================================================
        // PRODUCT DATA
        // ============================================================
        const products = {
            free: {
                name: 'Business Launch',
                icon: '🚀',
                description: 'Everything you need to legally launch your business and start building your audience.',
                price: '$0',
                priceDetail: 'Free forever',
                features: [
                    '10-Page Visual Starter Kit',
                    'License Finder (By Zip Code)',
                    'Business Name Generator',
                    'Free Creator Tools',
                    'Dashboard Preview'
                ],
                cta: 'Current Plan',
                ctaClass: 'free'
            },
            book: {
                name: 'Zero to Getting Paid in 30 Days',
                icon: '📚',
                description: 'The complete book — Zero to Getting Paid in 30 Days as a social media content creator — plus the Business Launch Package.',
                price: '$5.99',
                priceDetail: 'one-time payment',
                tokens: '50 tokens bonus',
                features: [
                    'Zero to Getting Paid in 30 Days (full book)',
                    'Business Launch Package',
                    '50 Free Tokens',
                    '30-Day Action Plan',
                    'Email Templates',
                    'Zero-Follower App Guide'
                ],
                cta: 'Buy Now →',
                ctaClass: 'primary'
            },
            growth: {
                name: 'Growth Plan',
                icon: '📈',
                description: 'AI-powered content creation with auto-repurpose and smart scheduling.',
                price: '$49',
                priceDetail: 'per month',
                tokens: '660 tokens included monthly',
                features: [
                    'AI Content Studio',
                    'Auto-Repurpose (1 → 5+ platforms)',
                    'Smart Scheduling',
                    'Basic Analytics',
                    '3 Platforms',
                    '660 Tokens/Month',
                    '20% Referral Commission'
                ],
                cta: 'Start Free Trial',
                ctaClass: 'primary'
            },
            scale: {
                name: 'Scale Plan',
                icon: '🚀',
                description: 'Full business automation with accounting suite and advanced tools.',
                price: '$97',
                priceDetail: 'per month',
                tokens: '1,340 tokens included monthly',
                features: [
                    'Everything in Growth',
                    'Accounting Suite (GL, AP, AR)',
                    'Estimating Engine',
                    'Proposal Builder',
                    '5 Platforms',
                    '1,340 Tokens/Month',
                    '25% Referral Commission'
                ],
                cta: 'Start Free Trial',
                ctaClass: 'primary'
            },
            pro: {
                name: 'Pro Plan',
                icon: '👑',
                description: 'Advanced automation and priority support for serious creators.',
                price: '$199',
                priceDetail: 'per month',
                tokens: '2,800 tokens included monthly',
                features: [
                    'Everything in Scale',
                    'High-volume posting',
                    'All Platforms (incl. X)',
                    '2,800 Tokens/Month',
                    'Priority Support',
                    'Advanced Analytics'
                ],
                cta: 'Start Free Trial',
                ctaClass: 'primary'
            },
            tokens: {
                name: 'Token Packs',
                icon: '🪙',
                description: 'Additional tokens for AI generation and platform uploads. No expiration.',
                price: '$10 – $200',
                priceDetail: 'various sizes',
                tokens: '100 – 2,600 tokens',
                features: [
                    '100 Tokens – $10',
                    '250 Tokens – $25',
                    '550 Tokens – $50',
                    '1,200 Tokens – $100',
                    '2,600 Tokens – $200',
                    'No expiration',
                    'Volume discounts'
                ],
                cta: 'Buy Tokens',
                ctaClass: 'outline'
            }
        };

        // ============================================================
        // OPEN / CLOSE MODAL
        // ============================================================
        function openModal(productKey) {
            const product = products[productKey];
            if (!product) return;

            const modal = document.getElementById('productModal');
            const body = document.getElementById('modalBody');

            const featuresHtml = product.features.map(f =>
                `<li><i class="fas fa-check"></i> ${f}</li>`
            ).join('');

            body.innerHTML = `
                <div class="icon">${product.icon}</div>
                <h2>${product.name}</h2>
                <p class="subtitle">${product.description}</p>
                <ul class="features-list">${featuresHtml}</ul>
                <div class="price-large">${product.price} <span>${product.priceDetail}</span></div>
                ${product.tokens ? `<div class="tokens-info">🪙 ${product.tokens}</div>` : ''}
                <button class="btn-purchase" onclick="handlePurchase('${productKey}')">
                    <i class="fas fa-rocket"></i> ${product.cta}
                </button>
                <p class="note">⚡ No credit card required to start. Cancel anytime.</p>
            `;

            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }

        function closeModal() {
            const modal = document.getElementById('productModal');
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }

        document.getElementById('modalClose').addEventListener('click', closeModal);

        document.getElementById('productModal').addEventListener('click', function(e) {
            if (e.target === this) closeModal();
        });

        // ============================================================
        // DEMO VIDEO MODAL
        // ============================================================
        function openDemo(e) {
            if (e) e.preventDefault();
            const modal = document.getElementById('demoModal');
            const video = document.getElementById('demoVideo');
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
            if (video) {
                // start from the beginning each time it is opened
                try { video.currentTime = 0; } catch (_) {}
                video.play().catch(() => {});   // autoplay may be blocked; controls remain
            }
        }

        function closeDemo() {
            const modal = document.getElementById('demoModal');
            const video = document.getElementById('demoVideo');
            modal.classList.remove('active');
            document.body.style.overflow = '';
            if (video) video.pause();          // never let audio keep playing behind the page
        }

        const watchDemoBtn = document.getElementById('watchDemoBtn');
        if (watchDemoBtn) watchDemoBtn.addEventListener('click', openDemo);

        const heroBookLink = document.getElementById('heroBookLink');
        if (heroBookLink) heroBookLink.addEventListener('click', openDemo);

        document.getElementById('demoClose').addEventListener('click', closeDemo);

        document.getElementById('demoModal').addEventListener('click', function(e) {
            if (e.target === this) closeDemo();
        });

        // ============================================================
        // HANDLE PURCHASE
        // ============================================================
        function handlePurchase(productKey) {
            // In production, this would redirect to Stripe checkout
            alert(`🚀 Redirecting to checkout for ${products[productKey].name}...`);

            // Simulate redirect
            // window.location.href = `/checkout?product=${productKey}`;
        }

        // ============================================================
        // MOBILE NAV TOGGLE
        // ============================================================
        document.getElementById('mobileToggle').addEventListener('click', function() {
            document.getElementById('navLinks').classList.toggle('open');
        });

        // ============================================================
        // NAVBAR SCROLL EFFECT
        // ============================================================
        window.addEventListener('scroll', function() {
            const navbar = document.getElementById('navbar');
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });

        // ============================================================
        // CLOSE NAV ON LINK CLICK (Mobile)
        // ============================================================
        document.querySelectorAll('.nav-links a').forEach(link => {
            link.addEventListener('click', () => {
                document.getElementById('navLinks').classList.remove('open');
            });
        });

        // ============================================================
        // PRODUCT CARD CLICK TO OPEN MODAL
        // ============================================================
        document.querySelectorAll('.product-card').forEach(card => {
            card.addEventListener('click', function(e) {
                // Don't trigger if clicking the button (button has its own handler)
                if (e.target.closest('.btn-product')) return;
                const product = this.dataset.product;
                if (product) openModal(product);
            });
        });

        // ============================================================
        // KEYBOARD SHORTCUTS
        // ============================================================
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') { closeModal(); closeDemo(); }
        });

        console.log('🚀 NIBVOK Landing Page loaded successfully!');
