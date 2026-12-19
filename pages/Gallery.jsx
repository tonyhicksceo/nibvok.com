import React, { useState } from 'react';
import PhotoDownloadDisclaimer from '../components/PhotoDownloadDisclaimer';

const Gallery = () => {
    const [selectedPhoto, setSelectedPhoto] = useState(null);
    const [showDisclaimer, setShowDisclaimer] = useState(false);

    const photos = [
        {
            id: '1',
            url: '/images/photo1.jpg',
            photographer: 'Jane Doe',
            source: 'Unsplash',
            license: 'Unsplash License (Free for commercial use)',
            has_model_release: false,
            has_property_release: false
        },
        // ... more photos
    ];

    const handleDownloadClick = (photo) => {
        setSelectedPhoto(photo);
        setShowDisclaimer(true);
    };

    const handleConfirmDownload = () => {
        logConsent(selectedPhoto.id, 'downloaded');
        downloadPhoto(selectedPhoto.url);
        setShowDisclaimer(false);
        setSelectedPhoto(null);
    };

    const handleCancelDownload = () => {
        setShowDisclaimer(false);
        setSelectedPhoto(null);
    };

    const logConsent = (photoId, action) => {
        fetch('/api/photo-consent', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                photo_id: photoId,
                action: action,
                timestamp: new Date().toISOString()
            })
        });
    };

    const downloadPhoto = (url) => {
        const link = document.createElement('a');
        link.href = url;
        link.download = 'photo.jpg';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="gallery-container">
            <h2>📸 Stock Photo Gallery</h2>
            <div className="photo-grid">
                {photos.map((photo) => (
                    <div key={photo.id} className="photo-card">
                        <img src={photo.url} alt="Gallery" />
                        <div className="photo-info">
                            <span>📸 {photo.photographer}</span>
                            <button
                                className="download-btn"
                                onClick={() => handleDownloadClick(photo)}
                            >
                                <i className="fas fa-download" /> Download
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <PhotoDownloadDisclaimer
                photo={selectedPhoto || {}}
                isOpen={showDisclaimer}
                onConfirm={handleConfirmDownload}
                onCancel={handleCancelDownload}
            />
        </div>
    );
};

export default Gallery;
