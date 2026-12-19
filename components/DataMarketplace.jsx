/**
 * Data Marketplace – Professional Tier Only
 */

import React, { useState, useEffect } from 'react';
import { FaSearch, FaDollarSign, FaDownload, FaShoppingCart } from 'react-icons/fa';
import './DataMarketplace.css';

const DataMarketplace = ({ userId, apiBase = '/api/data-marketplace' }) => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [myProducts, setMyProducts] = useState([]);
    const [myPurchases, setMyPurchases] = useState([]);

    useEffect(() => {
        fetchProducts();
        fetchMyProducts();
        fetchMyPurchases();
    }, [userId]);

    const fetchProducts = async () => {
        try {
            const response = await fetch(`${apiBase}/products`);
            const data = await response.json();
            setProducts(data.products || []);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching products:', error);
            setLoading(false);
        }
    };

    const fetchMyProducts = async () => {
        try {
            const response = await fetch(`${apiBase}/my-products?user_id=${userId}`);
            const data = await response.json();
            setMyProducts(data.products || []);
        } catch (error) {
            console.error('Error fetching my products:', error);
        }
    };

    const fetchMyPurchases = async () => {
        try {
            const response = await fetch(`${apiBase}/my-purchases?user_id=${userId}`);
            const data = await response.json();
            setMyPurchases(data.purchases || []);
        } catch (error) {
            console.error('Error fetching purchases:', error);
        }
    };

    const handlePurchase = async (productId) => {
        try {
            const response = await fetch(`${apiBase}/purchase/${productId}?user_id=${userId}`, {
                method: 'POST'
            });
            const data = await response.json();
            if (data.success) {
                alert(`✅ Purchase successful! Download your data: ${data.download_url}`);
                fetchMyPurchases();
            } else {
                alert(`❌ Purchase failed: ${data.error || data.detail}`);
            }
        } catch (error) {
            console.error('Error purchasing:', error);
            alert('❌ Purchase failed. Please try again.');
        }
    };

    const filteredProducts = products.filter(product => {
        if (selectedCategory !== 'all' && product.category !== selectedCategory) return false;
        if (searchTerm && !product.title.toLowerCase().includes(searchTerm.toLowerCase())) return false;
        return true;
    });

    if (loading) {
        return <div>Loading marketplace...</div>;
    }

    return (
        <div className="data-marketplace">
            <h2>📊 Data Marketplace</h2>
            <p className="subtitle">Buy and sell audience intelligence, lead lists, and content insights</p>

            <div className="marketplace-controls">
                <div className="search-bar">
                    <FaSearch />
                    <input
                        type="text"
                        placeholder="Search data products..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="category-filters">
                    {['all', 'leads', 'analytics', 'trends', 'competitor'].map((cat) => (
                        <button
                            key={cat}
                            className={selectedCategory === cat ? 'active' : ''}
                            onClick={() => setSelectedCategory(cat)}
                        >
                            {cat === 'all' ? 'All' : cat.charAt(0).toUpperCase() + cat.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            <div className="product-grid">
                {filteredProducts.map((product) => (
                    <div key={product.id} className="product-card">
                        <div className="product-header">
                            <span className="product-category">{product.category}</span>
                            <span className="product-source">{product.data_source}</span>
                        </div>
                        <h3>{product.title}</h3>
                        <p>{product.description}</p>
                        <div className="product-meta">
                            <span>📊 {product.data_size || 0} records</span>
                            <span>⭐ {product.rating || 0}/5</span>
                            <span>📥 {product.downloads || 0} downloads</span>
                        </div>
                        <div className="product-price">
                            <span><FaDollarSign /> {product.price}</span>
                            <button
                                className="btn-purchase"
                                onClick={() => handlePurchase(product.id)}
                            >
                                <FaShoppingCart /> Buy
                            </button>
                        </div>
                        <div className="product-seller">
                            By: {product.seller_name || 'Anonymous'}
                        </div>
                    </div>
                ))}
            </div>

            <div className="my-listings">
                <h3>📦 My Data Products</h3>
                {myProducts.length === 0 ? (
                    <p>You haven't listed any data products yet.</p>
                ) : (
                    <div className="listing-grid">
                        {myProducts.map((product) => (
                            <div key={product.id} className="listing-card">
                                <h4>{product.title}</h4>
                                <p>{product.description}</p>
                                <span>💰 ${product.price}</span>
                                <span>📥 {product.downloads} downloads</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="my-purchases">
                <h3>🛒 My Purchases</h3>
                {myPurchases.length === 0 ? (
                    <p>You haven't purchased any data products yet.</p>
                ) : (
                    <div className="purchase-grid">
                        {myPurchases.map((purchase) => (
                            <div key={purchase.id} className="purchase-card">
                                <h4>{purchase.title}</h4>
                                <span>💰 ${purchase.amount}</span>
                                <span>📅 {new Date(purchase.purchase_date).toLocaleDateString()}</span>
                                {purchase.download_url && (
                                    <a href={purchase.download_url} className="btn-download">
                                        <FaDownload /> Download
                                    </a>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default DataMarketplace;
