import React, { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import { FiSearch, FiCheck, FiPackage } from 'react-icons/fi';
import API_BASE from '../config';
import { useCart } from '../CartContext';
import './TrackOrder.css';

const STEPS = [
    'Order Placed',
    'Confirmed',
    'Shipped',
    'Out for Delivery',
    'Delivered'
];

const TrackOrder = () => {
    const location = useLocation();
    const { showToast } = useCart();
    const initialTrackingId = location.state?.trackingId || '';

    const [trackingId, setTrackingId] = useState(initialTrackingId);
    const [order, setOrder] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const fetchOrderStatus = useCallback(async (id) => {
        const cleanId = id.trim();
        if (!cleanId) {
            setError('Please enter your Order ID.');
            return;
        }

        try {
            setLoading(true);
            setError('');
            setOrder(null);

            const response = await axios.get(
                `${API_BASE}/orders/track/${encodeURIComponent(cleanId)}`
            );

            setOrder(response.data);
        } catch (err) {
            const msg = err.response?.data?.message || 'Unable to track order.';
            setError(msg);
            showToast(msg, 'error');
        } finally {
            setLoading(false);
        }
    }, [showToast]);

    useEffect(() => {
        if (initialTrackingId) {
            setTrackingId(initialTrackingId);
            fetchOrderStatus(initialTrackingId);
        }
    }, [initialTrackingId, fetchOrderStatus]);

    const handleSubmit = (e) => {
        e.preventDefault();
        fetchOrderStatus(trackingId);
    };

    const currentStep = order ? STEPS.indexOf(order.status) : -1;

    return (
        <div className="track-container">
            <div className="track-header">
                <span className="track-eyebrow">Order Status</span>
                <h1>Track Your Order</h1>
                <p>Enter your Order ID to check your delivery status.</p>
            </div>

            <form className="track-search" onSubmit={handleSubmit}>
                <div className="track-input-wrap">
                    <FiSearch />
                    <input
                        type="text"
                        placeholder="Enter Order ID (e.g. SZ1234ABCD)"
                        value={trackingId}
                        onChange={(e) => {
                            setTrackingId(e.target.value);
                            if (error) setError('');
                        }}
                    />
                </div>
                <button type="submit" disabled={loading}>
                    {loading ? 'Searching...' : 'Track'}
                </button>
            </form>

            {error && <div className="track-error">{error}</div>}

            {order && (
                <div className="order-result">
                    <div className="order-result-header">
                        <div className="order-result-title">
                            <FiPackage className="pkg-icon" />
                            <div>
                                <span className="meta-label">Order ID</span>
                                <h2>{order.trackingId}</h2>
                            </div>
                        </div>

                        <span className={`order-status-badge ${order.status === 'Delivered' ? 'delivered' : order.status === 'Cancelled' ? 'cancelled' : ''}`}>
                            {order.status}
                        </span>
                    </div>

                    <div className="order-meta-grid">
                        <div className="meta-box">
                            <span>Order Date</span>
                            <strong>{new Date(order.createdAt).toLocaleDateString()}</strong>
                        </div>
                        <div className="meta-box">
                            <span>Payment</span>
                            <strong>{order.paymentMethod}</strong>
                        </div>
                        <div className="meta-box">
                            <span>Total Amount</span>
                            <strong>₹{order.totalAmount}</strong>
                        </div>
                    </div>

                    <h3>Delivery Progress</h3>

                    {order.status === 'Cancelled' ? (
                        <p className="cancelled-status">
                            This order has been cancelled.
                        </p>
                    ) : (
                        <div className="tracking-steps">
                            {STEPS.map((step, index) => (
                                <div
                                    className={`tracking-step ${index <= currentStep ? 'active' : ''} ${index < currentStep ? 'done' : ''}`}
                                    key={step}
                                >
                                    <div className="step-circle">
                                        {index < currentStep ? <FiCheck /> : index + 1}
                                    </div>
                                    <p>{step}</p>
                                </div>
                            ))}
                        </div>
                    )}

                    <h3>Ordered Items</h3>
                    <div className="tracked-items-list">
                        {order.items.map((item, index) => (
                            <div className="tracked-item" key={index}>
                                <span className="item-name">{item.productname}</span>
                                <span className="item-qty">
                                    {item.quantity} × ₹{item.price}
                                </span>
                                <strong className="item-total">
                                    ₹{Number(item.quantity) * Number(item.price)}
                                </strong>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default TrackOrder;
