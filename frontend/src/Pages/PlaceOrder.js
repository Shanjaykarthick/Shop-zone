import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiArrowLeft, FiCheckCircle, FiCopy, FiTruck, FiShield } from 'react-icons/fi';
import { useCart } from '../CartContext';
import { useAuth } from '../AuthContext';
import API_BASE from '../config';
import './PlaceOrder.css';

const PlaceOrder = () => {
    const { cart, total, mrpTotal, savings, itemCount, clearCart, showToast } = useCart();
    const { user, token } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: '',
        phone: '',
        address: ''
    });
    const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [placedOrder, setPlacedOrder] = useState(null);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (user) {
            setForm(prev => ({
                ...prev,
                name: prev.name || user.name || '',
                phone: prev.phone || user.phone || ''
            }));
        }
    }, [user]);

    const handleChange = (e) => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
        if (error) setError('');
    };

    const handleCopyOrderId = () => {
        if (!placedOrder?.orderId) return;
        navigator.clipboard?.writeText(placedOrder.orderId).then(() => {
            setCopied(true);
            showToast('Order ID copied!', 'info');
            setTimeout(() => setCopied(false), 2000);
        }).catch(() => {
            showToast('Unable to copy Order ID', 'error');
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (cart.length === 0) {
            setError('Your cart is empty.');
            return;
        }

        if (!form.name.trim() || !form.phone.trim() || !form.address.trim()) {
            setError('Please enter your name, mobile number, and delivery address.');
            return;
        }

        if (!/^[6-9]\d{9}$/.test(form.phone.trim())) {
            setError('Please enter a valid 10-digit mobile number.');
            return;
        }

        try {
            setLoading(true);
            const headers = token ? { Authorization: `Bearer ${token}` } : {};
            const response = await axios.post(
                `${API_BASE}/orders`,
                {
                    customer: {
                        name: form.name.trim(),
                        phone: form.phone.trim(),
                        address: form.address.trim()
                    },
                    paymentMethod,
                    items: cart.map(item => ({
                        productId: item._id,
                        productname: item.productname || item.name,
                        price: Number(item.pricediscounted || item.price || item.Price),
                        quantity: item.quantity
                    }))
                },
                { headers }
            );

            clearCart();
            setPlacedOrder({
                orderId: response.data.trackingId,
                totalAmount: response.data.order?.totalAmount ?? total,
                paymentMethod: response.data.order?.paymentMethod ?? paymentMethod
            });
            showToast('Order placed successfully!', 'success');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (err) {
            const msg = err.response?.data?.message || 'Unable to place order. Please try again.';
            setError(msg);
            showToast(msg, 'error');
        } finally {
            setLoading(false);
        }
    };

    if (placedOrder) {
        return (
            <div className="place-order-page">
                <div className="order-success-card">
                    <div className="success-icon-wrap">
                        <FiCheckCircle />
                    </div>
                    <h1>Order Placed Successfully!</h1>
                    <p className="success-subtitle">
                        Thank you for shopping with Shopping Zone. Save your Order ID to track your delivery.
                    </p>

                    <div className="order-id-box">
                        <span>Order ID</span>
                        <div className="order-id-row">
                            <strong>{placedOrder.orderId}</strong>
                            <button type="button" onClick={handleCopyOrderId}>
                                <FiCopy /> {copied ? 'Copied!' : 'Copy'}
                            </button>
                        </div>
                    </div>

                    <div className="success-summary">
                        <div className="success-summary-row">
                            <span>Payment</span>
                            <strong>{placedOrder.paymentMethod}</strong>
                        </div>
                        <div className="success-summary-row total-row">
                            <span>Total</span>
                            <strong>₹{placedOrder.totalAmount}</strong>
                        </div>
                    </div>

                    <div className="success-actions">
                        <button
                            type="button"
                            className="btn-primary"
                            onClick={() => navigate('/track-order', {
                                state: { trackingId: placedOrder.orderId }
                            })}
                        >
                            <FiTruck /> Track Order
                        </button>
                        <Link to="/shop" className="btn-secondary">
                            Continue Shopping
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    if (cart.length === 0) {
        return (
            <div className="place-order-page">
                <div className="order-success-card">
                    <h2>Your Cart is Empty</h2>
                    <p className="success-subtitle">
                        Add products to your cart before placing an order.
                    </p>
                    <Link to="/shop" className="btn-primary">
                        Go to Shop
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="place-order-page">
            <Link to="/cart" className="back-link">
                <FiArrowLeft /> Back to Cart
            </Link>
            <div className="checkout-heading">
                <h1>Place Order</h1>
                <p>Enter your delivery details below to complete your order.</p>
            </div>

            <div className="checkout-grid">
                <form className="checkout-form-card" onSubmit={handleSubmit} noValidate>
                    {error && <div className="checkout-error">{error}</div>}

                    <div className="form-field">
                        <label htmlFor="po-name">Full Name</label>
                        <input
                            id="po-name"
                            name="name"
                            placeholder="Enter your name"
                            value={form.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-field">
                        <label htmlFor="po-phone">Mobile Number</label>
                        <input
                            id="po-phone"
                            name="phone"
                            type="tel"
                            maxLength={10}
                            placeholder="10-digit mobile number"
                            value={form.phone}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-field">
                        <label htmlFor="po-address">Delivery Address</label>
                        <textarea
                            id="po-address"
                            name="address"
                            rows={3}
                            placeholder="Enter your full delivery address"
                            value={form.address}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-field">
                        <label htmlFor="po-payment">Payment Method</label>
                        <select
                            id="po-payment"
                            value={paymentMethod}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                        >
                            <option value="Cash on Delivery">Cash on Delivery</option>
                            <option value="UPI">UPI</option>
                            <option value="Credit / Debit Card">Credit / Debit Card</option>
                        </select>
                    </div>

                    <button type="submit" className="place-order-submit" disabled={loading}>
                        {loading ? 'Placing Order...' : `Place Order • ₹${total}`}
                    </button>
                </form>

                <aside className="order-summary-card">
                    <h2>Order Summary ({itemCount})</h2>

                    <div className="summary-items-list">
                        {cart.map(item => {
                            const price = Number(item.pricediscounted || item.price || item.Price);
                            return (
                                <div className="summary-item" key={item._id}>
                                    <img
                                        src={item.image}
                                        alt={item.productname || item.name}
                                    />
                                    <div className="summary-item-info">
                                        <h4>{item.productname || item.name}</h4>
                                        <span>Qty: {item.quantity} × ₹{price}</span>
                                    </div>
                                    <strong>₹{price * item.quantity}</strong>
                                </div>
                            );
                        })}
                    </div>

                    <div className="summary-breakdown">
                        <div className="breakdown-row">
                            <span>Subtotal</span>
                            <span>₹{mrpTotal}</span>
                        </div>
                        {savings > 0 && (
                            <div className="breakdown-row savings">
                                <span>Savings</span>
                                <span>−₹{savings}</span>
                            </div>
                        )}
                        <div className="breakdown-row">
                            <span>Shipping</span>
                            <span className="free-tag">FREE</span>
                        </div>
                        <div className="breakdown-row grand-total">
                            <span>Total</span>
                            <span>₹{total}</span>
                        </div>
                    </div>

                    <div className="checkout-trust-note">
                        <FiShield />
                        <span>Safe checkout • Easy 7-day exchange</span>
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default PlaceOrder;
