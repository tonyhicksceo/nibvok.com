/**
 * NIBVOK – Upload Manager
 * Handles video uploads to all platforms from the Creative Studio
 */

const UPLOAD_API = (window.NIBVOK_API_BASE || window.location.origin) + '/api/upload';

// ============================================================
// STATE
// ============================================================

let uploadState = {
    selectedPlatforms: ['tiktok', 'instagram', 'youtube', 'facebook', 'linkedin', 'twitter'],
    uploadQueue: [],
    isUploading: false,
    progress: {},
};

const PLATFORM_META = [
    { id: 'tiktok', name: 'TikTok', icon: 'fab fa-tiktok', color: '#010101' },
    { id: 'instagram', name: 'Instagram', icon: 'fab fa-instagram', color: '#E4405F' },
    { id: 'youtube', name: 'YouTube', icon: 'fab fa-youtube', color: '#FF0000' },
    { id: 'facebook', name: 'Facebook', icon: 'fab fa-facebook', color: '#1877F2' },
    { id: 'linkedin', name: 'LinkedIn', icon: 'fab fa-linkedin', color: '#0A66C2' },
    { id: 'twitter', name: 'X', icon: 'fab fa-twitter', color: '#000000' },
];

// ============================================================
// API HELPERS
// ============================================================

async function quoteUpload(platforms, extras) {
    const response = await fetch(`${UPLOAD_API}/quote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platforms, ...(extras || {}) }),
    });
    return response.json();
}

async function publishUpload(payload) {
    const response = await fetch(`${UPLOAD_API}/publish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
    return response.json();
}

async function listUploadPlatforms() {
    const response = await fetch(`${UPLOAD_API}/platforms`);
    return response.json();
}

async function uploadStatus() {
    const response = await fetch(`${UPLOAD_API}/status`);
    return response.json();
}

// ============================================================
// INITIALIZE
// ============================================================

document.addEventListener('DOMContentLoaded', function () {
    console.log('📤 Upload Manager initialized');
    renderPlatformButtons();
    refreshStudioUploadQuote();
});

function renderPlatformButtons() {
    const container = document.querySelector('.platform-buttons');
    if (!container) return;

    container.innerHTML = PLATFORM_META.map((p) => `
        <button class="platform-btn ${uploadState.selectedPlatforms.includes(p.id) ? 'selected' : ''}"
                data-platform="${p.id}"
                onclick="togglePlatform('${p.id}')"
                style="border-color: ${uploadState.selectedPlatforms.includes(p.id) ? p.color : 'var(--gray-light)'};
                       background: ${uploadState.selectedPlatforms.includes(p.id) ? p.color + '20' : 'transparent'};">
            <i class="${p.icon}" style="color: ${p.color};"></i>
            ${p.name}
            ${uploadState.selectedPlatforms.includes(p.id) ? '<i class="fas fa-check" style="color: #2ECC71; font-size: 12px;"></i>' : ''}
        </button>
    `).join('');
}

function togglePlatform(platformId) {
    const index = uploadState.selectedPlatforms.indexOf(platformId);
    if (index > -1) {
        uploadState.selectedPlatforms.splice(index, 1);
    } else {
        uploadState.selectedPlatforms.push(platformId);
    }
    renderPlatformButtons();
    refreshStudioUploadQuote();
}

async function refreshStudioUploadQuote() {
    const label = document.getElementById('uploadCostLabel');
    if (!label || !uploadState.selectedPlatforms.length) {
        if (label && !uploadState.selectedPlatforms.length) label.textContent = 'Select a platform';
        return;
    }
    try {
        const data = await quoteUpload(uploadState.selectedPlatforms);
        label.textContent = `${data.tokens_needed} token${data.tokens_needed === 1 ? '' : 's'} ($${Number(data.final_price).toFixed(2)})`;
        uploadState.progress.tokens_needed = data.tokens_needed;
        uploadState.progress.final_price = data.final_price;
    } catch (error) {
        console.error('Upload quote failed', error);
    }
}

// ============================================================
// UPLOAD VIDEO
// ============================================================

async function uploadVideo(videoPath, title, description) {
    if (uploadState.isUploading) {
        showToast('⚠️ Upload already in progress', 'warning');
        return;
    }

    if (uploadState.selectedPlatforms.length === 0) {
        showToast('Please select at least one platform', 'error');
        return;
    }

    let quote;
    try {
        quote = await quoteUpload(uploadState.selectedPlatforms);
    } catch (error) {
        showToast('Could not quote upload cost', 'error');
        return;
    }

    const requiredTokens = Number(quote.tokens_needed) || 1;
    const tokens = getTokenBalance();
    if (tokens < requiredTokens) {
        showToast(`Need ${requiredTokens} tokens for this upload`, 'error');
        return;
    }

    uploadState.isUploading = true;
    showUploadProgress('Preparing upload...', 0);

    try {
        showUploadProgress('Uploading to platforms...', 20);

        const results = {};
        const totalPlatforms = uploadState.selectedPlatforms.length;

        for (let i = 0; i < totalPlatforms; i++) {
            const platform = uploadState.selectedPlatforms[i];
            const progress = 20 + ((i + 1) / totalPlatforms) * 70;
            showUploadProgress(`Uploading to ${platform} (${i + 1}/${totalPlatforms})...`, progress);

            const result = await uploadToPlatform(platform, videoPath, title, description);
            results[platform] = result;
        }

        showUploadProgress('✅ Upload complete!', 100);

        const successCount = Object.values(results).filter((r) => r.success).length;
        const failCount = Object.values(results).filter((r) => !r.success).length;

        if (successCount > 0) {
            deductTokens(requiredTokens);
        }

        if (failCount > 0) {
            showToast(`⚠️ Uploaded to ${successCount}/${totalPlatforms} platforms. ${failCount} failed.`, 'warning');
        } else {
            showToast(`✅ Successfully uploaded to all ${totalPlatforms} platforms!`, 'success');
        }

        console.log('📤 Upload results:', results);
        return results;
    } catch (error) {
        console.error('Upload error:', error);
        showToast('❌ Upload failed: ' + error.message, 'error');
        return { success: false, error: error.message };
    } finally {
        uploadState.isUploading = false;
        hideUploadProgress();
    }
}

async function uploadToPlatform(platform, videoPath, title, description) {
    try {
        const response = await fetch(`${UPLOAD_API}/${platform}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                platform: platform,
                video_path: videoPath,
                title: title,
                description: description,
            }),
        });

        const data = await response.json();
        if (!response.ok) {
            const detail = data.detail || data.error || data.message || `Failed to upload to ${platform}`;
            throw new Error(typeof detail === 'string' ? detail : JSON.stringify(detail));
        }
        return data;
    } catch (error) {
        console.error(`Error uploading to ${platform}:`, error);
        return {
            success: false,
            platform: platform,
            error: error.message,
        };
    }
}

// ============================================================
// UI HELPERS
// ============================================================

function showUploadProgress(message, progress) {
    let container = document.querySelector('.upload-progress');
    if (!container) {
        container = document.createElement('div');
        container.className = 'upload-progress';
        container.style.cssText = `
            position: fixed;
            bottom: 100px;
            left: 50%;
            transform: translateX(-50%);
            background: var(--dark, #1a1a2e);
            color: var(--white, #ffffff);
            padding: 16px 24px;
            border-radius: 12px;
            font-family: 'Inter', sans-serif;
            font-size: 14px;
            box-shadow: 0 8px 30px rgba(0,0,0,0.3);
            z-index: 1000;
            min-width: 300px;
            text-align: center;
        `;
        document.body.appendChild(container);
    }

    container.innerHTML = `
        <div style="margin-bottom: 8px; font-weight: 600;">${message}</div>
        <div style="height: 4px; background: rgba(255,255,255,0.1); border-radius: 2px; overflow: hidden;">
            <div style="height: 100%; width: ${Math.min(progress, 100)}%; background: linear-gradient(90deg, var(--primary, #6C63FF), var(--success, #2ECC71)); transition: width 0.3s ease; border-radius: 2px;"></div>
        </div>
        <div style="margin-top: 4px; font-size: 12px; opacity: 0.6;">${Math.min(progress, 100)}%</div>
    `;
}

function hideUploadProgress() {
    const container = document.querySelector('.upload-progress');
    if (container) container.remove();
}

function getTokenBalance() {
    if (typeof window.getTokenBalance === 'function' && window.getTokenBalance !== getTokenBalance) {
        return window.getTokenBalance();
    }
    const tokenDisplay = document.getElementById('tokenBalance') ||
        document.querySelector('.token-display .token-count') ||
        document.querySelector('.token-count');
    if (tokenDisplay) {
        return parseInt(tokenDisplay.textContent, 10) || 0;
    }
    return 0;
}

function deductTokens(amount) {
    const tokenDisplay = document.getElementById('tokenBalance') ||
        document.querySelector('.token-display .token-count') ||
        document.querySelector('.token-count');
    if (tokenDisplay) {
        const current = parseInt(tokenDisplay.textContent, 10) || 0;
        tokenDisplay.textContent = Math.max(0, current - amount);
    }
}

function showToast(message, type = 'info') {
    if (typeof window.showToast === 'function' && window.showToast !== showToast) {
        window.showToast(message, type);
        return;
    }

    const existing = document.querySelector('.studio-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'studio-toast';
    const colors = {
        success: 'var(--nv-success)',
        error: 'var(--nv-danger)',
        info: 'var(--nv-accent)',
        warning: 'var(--nv-warning)',
    };
    toast.style.cssText = `
        position: fixed;
        bottom: 80px;
        left: 50%;
        transform: translateX(-50%);
        background: var(--dark, #1a1a2e);
        color: var(--white, #ffffff);
        padding: 10px 20px;
        border-radius: 10px;
        font-family: 'Inter', sans-serif;
        font-size: 14px;
        font-weight: 500;
        box-shadow: 0 8px 30px rgba(0,0,0,0.2);
        z-index: 1000;
        opacity: 0;
        transition: opacity 0.3s ease;
        max-width: 90%;
        pointer-events: none;
        text-align: center;
        border-left: 4px solid ${colors[type] || colors.info};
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
// EXPOSE TO GLOBAL SCOPE
// ============================================================

window.NIBVOKUpload = {
    quoteUpload,
    publishUpload,
    listUploadPlatforms,
    uploadStatus,
    uploadVideo,
    togglePlatform,
    uploadState,
    renderPlatformButtons,
};

window.uploadManager = {
    uploadVideo,
    togglePlatform,
    uploadState,
    renderPlatformButtons,
};

window.upload_manager = window.NIBVOKUpload;
window.togglePlatform = togglePlatform;
window.uploadVideo = uploadVideo;

console.log('📤 NIBVOK Upload Manager loaded successfully!');
