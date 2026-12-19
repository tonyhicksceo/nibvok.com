import React, { useState, useEffect } from 'react';
import { FaExclamationTriangle, FaCheck, FaTimes, FaInfoCircle } from 'react-icons/fa';
import './PhotoDownloadDisclaimer.css';

const PhotoDownloadDisclaimer = ({
    photo,
    onConfirm,
    onCancel,
    isOpen
}) => {
    const [agreed, setAgreed] = useState(false);
    const [acknowledged, setAcknowledged] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setAgreed(false);
            setAcknowledged(false);
        }
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="disclaimer-overlay" onClick={onCancel}>
            <div className="disclaimer-modal" onClick={(e) => e.stopPropagation()}>
                <div className="disclaimer-header">
                    <FaExclamationTriangle className="warning-icon" />
                    <h2>⚠️ IMPORTANT: Photo Usage Disclaimer</h2>
                    <button className="close-btn" onClick={onCancel} type="button">
                        <FaTimes />
                    </button>
                </div>

                <div className="disclaimer-body">
                    <div className="disclaimer-section">
                        <h3><FaInfoCircle /> License Information</h3>
                        <p>
                            This photo is provided under the <strong>{photo.license || 'Royalty-Free'}</strong> license.
                            You are responsible for ensuring your intended use complies with the license terms.
                        </p>
                    </div>

                    <div className="disclaimer-section warning-section">
                        <h3><FaExclamationTriangle /> Important Legal Notice</h3>
                        <ul>
                            <li>
                                <strong>No Model Release:</strong> This photo may contain recognizable
                                individuals. You are responsible for obtaining proper model releases
                                before using this image for commercial purposes.
                            </li>
                            <li>
                                <strong>No Property Release:</strong> This photo may contain trademarks,
                                logos, or copyrighted designs. You are responsible for obtaining proper
                                property releases before commercial use.
                            </li>
                            <li>
                                <strong>Commercial Use:</strong> While this image is free for commercial
                                use, you cannot claim it as your own work or sell it as a standalone asset.
                            </li>
                            <li>
                                <strong>Liability:</strong> NIBVOK assumes no liability for how you use
                                this image. You use it at your own risk.
                            </li>
                        </ul>
                    </div>

                    <div className="disclaimer-section">
                        <h3>📋 Photo Details</h3>
                        <table className="photo-details">
                            <tbody>
                                <tr>
                                    <td><strong>Photo ID:</strong></td>
                                    <td>{photo.id || 'N/A'}</td>
                                </tr>
                                <tr>
                                    <td><strong>Photographer:</strong></td>
                                    <td>{photo.photographer || 'Unknown'}</td>
                                </tr>
                                <tr>
                                    <td><strong>Source:</strong></td>
                                    <td>{photo.source || 'Unsplash'}</td>
                                </tr>
                                <tr>
                                    <td><strong>License:</strong></td>
                                    <td>{photo.license || 'Standard'}</td>
                                </tr>
                                <tr>
                                    <td><strong>Model Release:</strong></td>
                                    <td>
                                        <span className={`release-status ${photo.has_model_release ? 'yes' : 'no'}`}>
                                            {photo.has_model_release ? '✅ Yes' : '❌ No'}
                                        </span>
                                    </td>
                                </tr>
                                <tr>
                                    <td><strong>Property Release:</strong></td>
                                    <td>
                                        <span className={`release-status ${photo.has_property_release ? 'yes' : 'no'}`}>
                                            {photo.has_property_release ? '✅ Yes' : '❌ No'}
                                        </span>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div className="disclaimer-checkboxes">
                        <label className="checkbox-label">
                            <input
                                type="checkbox"
                                checked={agreed}
                                onChange={(e) => setAgreed(e.target.checked)}
                            />
                            <span>
                                I understand that NIBVOK does not provide model or property releases
                                for this image. I am solely responsible for ensuring my use is legal
                                and compliant.
                            </span>
                        </label>
                        <label className="checkbox-label">
                            <input
                                type="checkbox"
                                checked={acknowledged}
                                onChange={(e) => setAcknowledged(e.target.checked)}
                            />
                            <span>
                                I acknowledge that NIBVOK assumes no liability for how I use this image.
                                I use it at my own risk.
                            </span>
                        </label>
                    </div>
                </div>

                <div className="disclaimer-footer">
                    <button className="btn-cancel" onClick={onCancel} type="button">
                        Cancel
                    </button>
                    <button
                        className="btn-download"
                        onClick={onConfirm}
                        disabled={!agreed || !acknowledged}
                        type="button"
                    >
                        <FaCheck /> I Accept & Download
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PhotoDownloadDisclaimer;
