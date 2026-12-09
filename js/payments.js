// frontend/js/payments.js

const API_BASE = window.NIBVOK_API_BASE || window.location.origin;

async function handlePayment(productId, priceId, email) {
    try {
        const response = await fetch(`${API_BASE}/api/create-checkout`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                product_id: productId,
                price_key: productId,
                price_id: priceId || productId,
                customer_email: email || window.NIBVOK_EMAIL || '',
                email: email || window.NIBVOK_EMAIL || ''
            })
        });

        const data = await response.json();

        if (data.success && data.url) {
            window.location.href = data.url;
            return;
        }
        alert('Payment error: ' + (data.error || data.detail || 'checkout failed'));
    } catch (error) {
        console.error('Payment failed:', error);
        alert('Something went wrong. Please try again.');
    }
}

document.addEventListener('DOMContentLoaded', function () {
    const userEmail = window.NIBVOK_EMAIL || '';

    document.querySelector('.btn-buy-book')?.addEventListener('click', function () {
        handlePayment('full_book', 'full_book', userEmail);
    });

    document.querySelector('.btn-start-trial')?.addEventListener('click', function () {
        handlePayment('growth', 'growth', userEmail);
    });
});

document.addEventListener('click', function (event) {
    const button = event.target.closest('[data-nibvok-product]');
    if (!button) return;
    event.preventDefault();
    handlePayment(
        button.getAttribute('data-nibvok-product'),
        button.getAttribute('data-nibvok-product'),
        button.getAttribute('data-email') || window.NIBVOK_EMAIL || ''
    );
});
