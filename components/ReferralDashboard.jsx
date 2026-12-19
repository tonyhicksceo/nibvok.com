/**
 * Referral Dashboard – Professional Tier Only
 */

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaCopy, FaShare, FaUsers, FaDollarSign, FaCheckCircle, FaClock } from 'react-icons/fa';
import './ReferralDashboard.css';

const ReferralDashboard = ({ userId, apiBase = '/api' }) => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [copySuccess, setCopySuccess] = useState('');

    useEffect(() => {
        fetchReferralData();
    }, [userId]);

    const fetchReferralData = async () => {
        try {
            const response = await axios.get(`${apiBase}/referral/dashboard/${userId}`);
            setData(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching referral data:', error);
            setLoading(false);
        }
    };

    const handleCopyCode = () => {
        if (data?.referral_code) {
            navigator.clipboard.writeText(data.referral_code);
            setCopySuccess('Copied!');
            setTimeout(() => setCopySuccess(''), 2000);
        }
    };

    const handleCopyLink = () => {
        if (data?.share_url) {
            navigator.clipboard.writeText(data.share_url);
            setCopySuccess('Link copied!');
            setTimeout(() => setCopySuccess(''), 2000);
        }
    };

    const handlePayout = async () => {
        try {
            await axios.post(`${apiBase}/referral/payout/${userId}`);
            await fetchReferralData();
        } catch (error) {
            console.error('Error processing payout:', error);
        }
    };

    if (loading) {
        return <div className="referral-loading">Loading referral data...</div>;
    }

    if (!data) {
        return <div className="referral-error">No referral data available. Upgrade to Professional tier.</div>;
    }

    return (
        <div className="referral-dashboard">
            <h2 className="referral-title">Refer & Earn</h2>
            <p className="referral-subtitle">
                Earn 20% commission on all purchases from creators you refer!
            </p>

            <div className="referral-code-section">
                <div className="code-display">
                    <span className="code-label">Your Referral Code:</span>
                    <span className="code-value">{data.referral_code}</span>
                    <button className="copy-btn" onClick={handleCopyCode}>
                        <FaCopy /> Copy
                    </button>
                    {copySuccess && <span className="copy-success">{copySuccess}</span>}
                </div>
                <div className="link-display">
                    <span className="link-label">Share Link:</span>
                    <span className="link-value">{data.share_url}</span>
                    <button className="copy-btn" onClick={handleCopyLink}>
                        <FaShare /> Copy
                    </button>
                </div>
            </div>

            <div className="referral-stats">
                <div className="stat-card">
                    <FaUsers className="stat-icon" />
                    <div className="stat-info">
                        <span className="stat-value">{data.total_referrals}</span>
                        <span className="stat-label">Total Referrals</span>
                    </div>
                </div>
                <div className="stat-card">
                    <FaCheckCircle className="stat-icon active" />
                    <div className="stat-info">
                        <span className="stat-value">{data.active_referrals}</span>
                        <span className="stat-label">Active</span>
                    </div>
                </div>
                <div className="stat-card">
                    <FaDollarSign className="stat-icon" />
                    <div className="stat-info">
                        <span className="stat-value">${Number(data.total_commission_earned || 0).toFixed(2)}</span>
                        <span className="stat-label">Total Earned</span>
                    </div>
                </div>
                <div className="stat-card">
                    <FaClock className="stat-icon" />
                    <div className="stat-info">
                        <span className="stat-value">${Number(data.pending_commission || 0).toFixed(2)}</span>
                        <span className="stat-label">Pending</span>
                    </div>
                </div>
            </div>

            {data.pending_commission > 0 && (
                <button className="payout-btn" onClick={handlePayout}>
                    <FaDollarSign /> Request Payout (${Number(data.pending_commission).toFixed(2)})
                </button>
            )}

            <div className="referrals-list">
                <h3>Your Referrals</h3>
                {data.referrals.length === 0 ? (
                    <p className="empty-state">No referrals yet. Share your code to start earning!</p>
                ) : (
                    <table className="referrals-table">
                        <thead>
                            <tr>
                                <th>User</th>
                                <th>Status</th>
                                <th>Joined</th>
                                <th>Spent</th>
                                <th>Commission</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.referrals.map((ref, index) => (
                                <tr key={index}>
                                    <td>User #{ref.referred_user_id}</td>
                                    <td>
                                        <span className={`status-badge ${ref.status}`}>
                                            {ref.status}
                                        </span>
                                    </td>
                                    <td>{new Date(ref.signup_date).toLocaleDateString()}</td>
                                    <td>${Number(ref.total_spent || 0).toFixed(2)}</td>
                                    <td>${Number(ref.total_commission || 0).toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            <div className="commissions-list">
                <h3>Recent Commissions</h3>
                {data.commissions.length === 0 ? (
                    <p className="empty-state">No commissions yet.</p>
                ) : (
                    <table className="commissions-table">
                        <thead>
                            <tr>
                                <th>Source</th>
                                <th>Amount</th>
                                <th>Status</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.commissions.map((comm, index) => (
                                <tr key={index}>
                                    <td>{String(comm.source || '').replace('_', ' ').toUpperCase()}</td>
                                    <td>${Number(comm.amount || 0).toFixed(2)}</td>
                                    <td>
                                        <span className={`status-badge ${comm.status}`}>
                                            {comm.status}
                                        </span>
                                    </td>
                                    <td>{new Date(comm.created_at).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            <div className="payouts-list">
                <h3>Payout History</h3>
                {data.payouts.length === 0 ? (
                    <p className="empty-state">No payouts yet.</p>
                ) : (
                    <table className="payouts-table">
                        <thead>
                            <tr>
                                <th>Amount</th>
                                <th>Status</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.payouts.map((payout, index) => (
                                <tr key={index}>
                                    <td>${Number(payout.amount || 0).toFixed(2)}</td>
                                    <td>
                                        <span className={`status-badge ${payout.status}`}>
                                            {payout.status}
                                        </span>
                                    </td>
                                    <td>{new Date(payout.created_at).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            <div className="commission-info">
                <h4>How It Works</h4>
                <ul>
                    <li>
                        <strong>20% Commission</strong> on every purchase made by your referrals
                    </li>
                    <li>
                        <strong>Recurring Revenue:</strong> Earn 20% monthly on subscriptions
                    </li>
                    <li>
                        <strong>One-Time Bonuses:</strong> Earn on book and token purchases
                    </li>
                    <li>
                        <strong>Lifetime Earnings:</strong> Keep earning as long as they stay active
                    </li>
                    <li>
                        <strong>Payouts:</strong> Request payout anytime from your pending balance
                    </li>
                </ul>
            </div>
        </div>
    );
};

export default ReferralDashboard;
