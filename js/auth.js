/**
 * NIBVOK Auth – Signup Flow
 */

const AUTH_API = (window.NIBVOK_API_BASE || window.location.origin) + '/api/auth';

// ============================================================
// DOM REFS
// ============================================================

const form = document.getElementById('signupForm');
const firstName = document.getElementById('firstName');
const lastName = document.getElementById('lastName');
const email = document.getElementById('email');
const username = document.getElementById('username');
const password = document.getElementById('password');
const confirmPassword = document.getElementById('confirmPassword');
const referralCode = document.getElementById('referralCode');
const acceptTerms = document.getElementById('acceptTerms');
const acceptContentLicense = document.getElementById('acceptContentLicense');
const signupBtn = document.getElementById('signupBtn');
const successCard = document.getElementById('successCard');
const successEmail = document.getElementById('successEmail');

function setMsg(text, type) {
    const el = document.getElementById('authMsg');
    if (!el) return;
    el.className = 'auth-msg ' + (type || '');
    el.textContent = text;
}

function detailMessage(data) {
    const detail = data && (data.detail || data.error || data.message);
    if (!detail) return 'Request failed';
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail)) {
        return detail.map((item) => item.msg || item.message || JSON.stringify(item)).join(', ');
    }
    return JSON.stringify(detail);
}

async function postAuth(path, body) {
    const response = await fetch(`${AUTH_API}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        throw new Error(detailMessage(data));
    }
    return data;
}

// ============================================================
// VALIDATION
// ============================================================

function validatePassword(value) {
    const errors = [];
    if (value.length < 8) errors.push('At least 8 characters');
    if (!/[A-Z]/.test(value)) errors.push('At least one uppercase letter');
    if (!/[a-z]/.test(value)) errors.push('At least one lowercase letter');
    if (!/\d/.test(value)) errors.push('At least one number');
    return { valid: errors.length === 0, errors };
}

function validateEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validateUsername(value) {
    if (!value) return { valid: true };
    return {
        valid: /^[a-zA-Z0-9_]{3,20}$/.test(value),
        error: '3-20 characters (letters, numbers, underscore)',
    };
}

// ============================================================
// FORM SUBMISSION
// ============================================================

if (form) {
    form.addEventListener('submit', async function (e) {
        e.preventDefault();

        const errors = [];
        if (!firstName.value.trim()) errors.push('First name is required');
        if (!lastName.value.trim()) errors.push('Last name is required');
        if (!validateEmail(email.value)) errors.push('Please enter a valid email');

        const pwValidation = validatePassword(password.value);
        if (!pwValidation.valid) {
            errors.push(`Password: ${pwValidation.errors.join(', ')}`);
        }
        if (password.value !== confirmPassword.value) {
            errors.push('Passwords do not match');
        }

        const usernameValidation = validateUsername(username.value);
        if (!usernameValidation.valid && username.value) {
            errors.push(`Username: ${usernameValidation.error}`);
        }
        if (!acceptTerms.checked) {
            errors.push('You must accept the Terms of Service');
        }
        if (acceptContentLicense && !acceptContentLicense.checked) {
            errors.push('You must accept the Content Ownership and License Disclosure');
        }
        // The gallery feature licence is NOT collected at signup (owner decision
        // 2026-09-27): it was blocking every signup that did not tick the box, and
        // the server enforces it at feature time via gallery_consent.py instead.
        if (errors.length > 0) {
            showToast(errors[0], 'error');
            return;
        }

        signupBtn.disabled = true;
        signupBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating Account...';

        try {
            const response = await fetch(`${AUTH_API}/signup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: email.value.trim(),
                    password: password.value,
                    first_name: firstName.value.trim(),
                    last_name: lastName.value.trim(),
                    username: username.value.trim() || undefined,
                    referral_code: referralCode.value.trim() || undefined,
                    promo_code: (document.getElementById('promoCode')?.value || '').trim() || undefined,
                    account_type: document.getElementById('accountType')?.value || undefined,
                    accept_terms: acceptTerms.checked,
                    accept_content_license: !!(acceptContentLicense && acceptContentLicense.checked),
                }),
            });

            const data = await response.json().catch(() => ({}));

            if (response.ok && data.success) {
                if (successEmail) successEmail.textContent = email.value;
                form.style.display = 'none';
                if (successCard) {
                    successCard.hidden = false;
                    successCard.style.display = 'block';
                }
                // Only tell the user to check their inbox when an email was
                // actually sent. Signup now reports email_sent honestly.
                if (data.email_sent === false) {
                    showToast('⚠️ Account created, but we could not send the verification email.', 'error');
                    const note = document.getElementById('deliveryWarning');
                    if (note) { note.hidden = false; note.style.display = 'block'; }
                } else {
                    showToast('✅ Account created! Check your email for verification.', 'success');
                }
            } else {
                showToast(detailMessage(data) || 'Signup failed', 'error');
            }
        } catch (error) {
            console.error('Signup error:', error);
            showToast('❌ Something went wrong. Please try again.', 'error');
        } finally {
            signupBtn.disabled = false;
            signupBtn.innerHTML = '<i class="fas fa-rocket"></i> Create Account';
        }
    });
}

// ============================================================
// RESEND VERIFICATION
// ============================================================

async function resendVerification() {
    const btn = document.getElementById('resendBtn');
    if (!btn || !email) return;
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

    try {
        const response = await fetch(`${AUTH_API}/resend-verification`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: email.value }),
        });
        const data = await response.json().catch(() => ({}));
        if (response.ok && data.success) {
            const note = document.getElementById('resendMessage');
            if (note) {
                note.hidden = false;
                note.style.display = 'block';
            }
            showToast('✅ Verification email sent again!', 'success');
        } else {
            showToast(detailMessage(data) || 'Failed to resend', 'error');
        }
    } catch (error) {
        console.error('Resend error:', error);
        showToast('❌ Failed to resend. Please try again.', 'error');
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-envelope"></i> Resend Email';
    }
}

async function handleLogin(event) {
    event.preventDefault();
    const loginEmail = document.getElementById('email')?.value.trim();
    const loginPassword = document.getElementById('password')?.value || '';
    const button = event.target.querySelector('button');
    button.disabled = true;
    setMsg('Signing in…');
    try {
        const data = await postAuth('/login', { email: loginEmail, password: loginPassword });
        if (data.token) localStorage.setItem('nibvok_token', data.token);
        setMsg('Signed in.', 'success');
        // Straight to the app. Landing is the public marketing page and its nav
        // shows a "Login" button, so landing there after signing in looked like
        // being bounced back to the login screen.
        window.location.href = 'pages/dashboard.html';
    } catch (error) {
        setMsg(error.message, 'error');
        showToast(error.message, 'error');
    } finally {
        button.disabled = false;
    }
}

async function handleVerify() {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token') || '';
    if (!token) {
        setMsg('Missing verification token.', 'error');
        return;
    }
    setMsg('Verifying…');
    try {
        const data = await postAuth('/verify', { token });
        setMsg(data.message || 'Email verified. You can sign in.', 'success');
    } catch (error) {
        setMsg(error.message, 'error');
    }
}

// ============================================================
// PASSWORD RESET
// ============================================================

function resetToken() {
    return new URLSearchParams(window.location.search).get('token') || '';
}

function showPane(pane) {
    ['requestPane', 'resetPane', 'deadPane', 'donePane'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.hidden = id !== pane;
    });
}

async function handleForgotPassword(event) {
    event.preventDefault();
    const input = document.getElementById('resetEmail');
    const button = event.target.querySelector('button');
    button.disabled = true;
    setMsg('Sending…');
    try {
        const data = await postAuth('/forgot-password', { email: input.value.trim() });
        // The API is deliberately generic here so the page cannot be used to
        // test whether an address has an account.
        setMsg(data.message || 'If that account exists, a reset email is on the way.', 'success');
    } catch (error) {
        setMsg(error.message, 'error');
    } finally {
        button.disabled = false;
    }
}

async function handleResetPassword(event) {
    event.preventDefault();
    const password = document.getElementById('newPassword');
    const confirm = document.getElementById('confirmNewPassword');
    const button = event.target.querySelector('button');

    const check = validatePassword(password.value);
    if (!check.valid) {
        setMsg(`Password: ${check.errors.join(', ')}`, 'error');
        return;
    }
    if (password.value !== confirm.value) {
        setMsg('Passwords do not match', 'error');
        return;
    }

    button.disabled = true;
    setMsg('Saving…');
    try {
        const data = await postAuth('/reset-password', {
            token: resetToken(),
            password: password.value,
        });
        setMsg(data.message || 'Password updated. You can sign in now.', 'success');
        showPane('donePane');
    } catch (error) {
        setMsg(error.message, 'error');
        // A used, expired or unknown token is terminal: offer a fresh link
        // rather than letting the user retry against a dead token forever.
        if (/link|token/i.test(error.message)) showPane('deadPane');
    } finally {
        button.disabled = false;
    }
}

function initResetPage() {
    const token = resetToken();
    if (token) {
        showPane('resetPane');
        document.getElementById('resetForm')?.addEventListener('submit', handleResetPassword);
        return;
    }
    showPane('requestPane');
    document.getElementById('requestForm')?.addEventListener('submit', handleForgotPassword);
}

// ============================================================
// TOAST
// ============================================================

function showToast(message, type = 'info') {
    const existing = document.querySelector('.auth-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'auth-toast';
    toast.textContent = message;

    if (type === 'error') {
        toast.style.borderLeft = '4px solid var(--nv-danger)';
    } else if (type === 'success') {
        toast.style.borderLeft = '4px solid var(--nv-success)';
    } else {
        toast.style.borderLeft = '4px solid var(--nv-accent)';
    }

    document.body.appendChild(toast);
    requestAnimationFrame(() => {
        toast.classList.add('show');
    });
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('loginForm')?.addEventListener('submit', handleLogin);
    if (document.body.dataset.page === 'verify') handleVerify();
    if (document.body.dataset.page === 'reset') initResetPage();
});

window.resendVerification = resendVerification;
window.showToast = showToast;
