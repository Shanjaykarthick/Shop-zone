import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
    FiMail,
    FiLock,
    FiUser,
    FiPhone,
    FiEye,
    FiEyeOff,
    FiLogOut,
    FiPackage,
    FiShoppingBag,
    FiTruck
} from 'react-icons/fi';
import { useAuth } from '../AuthContext';
import { useCart } from '../CartContext';
import API_BASE from '../config';
import './Login.css';

const Login = () => {
    const { user, token, isAuthenticated, login, register, logout } = useAuth();
    const { showToast } = useCart();
    const navigate = useNavigate();
    const location = useLocation();
    const redirectTo = location.state?.from || '';

    const [mode, setMode] = useState('login'); // 'login' | 'register'
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const [form, setForm] = useState({
        name: '',
        email: '',
        password: ''
    });

    const [orders, setOrders] = useState([]);
    const [ordersLoading, setOrdersLoading] = useState(false);

    useEffect(() => {
        if (!isAuthenticated || !token) return;
        setOrdersLoading(true);
        axios.get(`${API_BASE}/orders/my`, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => setOrders(res.data?.orders || []))
            .catch(() => setOrders([]))
            .finally(() => setOrdersLoading(false));
    }, [isAuthenticated, token]);

    const handleChange = (e) => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
        if (error) setError('');
    };

    const switchMode = (nextMode) => {
        setMode(nextMode);
        setError('');
    };

    const handleLogout = () => {
        logout();
        showToast('Signed out successfully', 'info');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const email = form.email.trim();
        if (!email || !form.password) {
            setError('Please enter your email and password.');
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setError('Please enter a valid email address.');
            return;
        }

        if (mode === 'register') {
            if (!form.name.trim()) {
                setError('Please enter your name.');
                return;
            }
            if (form.password.length < 6) {
                setError('Password must be at least 6 characters.');
                return;
            }
        }

        try {
            setSubmitting(true);
            if (mode === 'login') {
                await login(email, form.password);
                showToast('Welcome back! Logged in successfully.', 'success');
            } else {
                await register({
                    name: form.name.trim(),
                    email,
                    password: form.password
                });
                showToast('Account created successfully!', 'success');
            }

            if (redirectTo) {
                navigate(redirectTo, { replace: true });
            }
        } catch (err) {
            const msg =
                err.response?.data?.message ||
                (mode === 'login' ? 'Unable to sign in. Please try again.' : 'Unable to register. Please try again.');
            setError(msg);
            showToast(msg, 'error');
        } finally {
            setSubmitting(false);
        }
    };

    if (isAuthenticated && user) {
        return (
            <div className="account-page">
                <div className="account-header-card">
                    <div className="account-identity">
                        <div className="account-avatar">
                            {user.name.trim().charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h1>Welcome, {user.name}</h1>
                            <p className="account-meta">
                                <span><FiMail /> {user.email}</span>
                                {user.phone && <span><FiPhone /> {user.phone}</span>}
                            </p>
                        </div>
                    </div>

                    <button className="logout-btn" onClick={handleLogout}>
                        <FiLogOut /> Sign Out
                    </button>
                </div>

                <div className="account-quick-links">
                    <Link to="/shop" className="quick-link-card">
                        <FiShoppingBag />
                        <div>
                            <h3>Shop</h3>
                            <p>Browse products</p>
                        </div>
                    </Link>
                    <Link to="/cart" className="quick-link-card">
                        <FiPackage />
                        <div>
                            <h3>Cart</h3>
                            <p>View your bag</p>
                        </div>
                    </Link>
                    <Link to="/track-order" className="quick-link-card">
                        <FiTruck />
                        <div>
                            <h3>Track Order</h3>
                            <p>Check status</p>
                        </div>
                    </Link>
                </div>

                <section className="account-orders-section">
                    <div className="orders-header">
                        <h2>My Orders</h2>
                        <span className="orders-count">{orders.length} orders</span>
                    </div>

                    {ordersLoading ? (
                        <div className="orders-empty">Loading orders...</div>
                    ) : orders.length === 0 ? (
                        <div className="orders-empty">
                            <FiPackage className="orders-empty-icon" />
                            <h3>No orders yet</h3>
                            <p>Orders you place while signed in will appear here.</p>
                            <Link to="/shop" className="primary-cta-btn">Start Shopping</Link>
                        </div>
                    ) : (
                        <div className="orders-list">
                            {orders.map((order, index) => (
                                <div className="order-history-card" key={order.trackingId || order._id || index}>
                                    <div className="order-history-top">
                                        <div>
                                            <span className="order-id-label">Order ID</span>
                                            <h3>{order.trackingId}</h3>
                                        </div>
                                        <span className={`status-pill ${order.status === 'Delivered' ? 'is-delivered' : order.status === 'Cancelled' ? 'is-cancelled' : ''}`}>
                                            {order.status}
                                        </span>
                                    </div>

                                    <div className="order-history-items">
                                        {order.items.map((item, idx) => (
                                            <div className="order-history-item" key={idx}>
                                                <span>{item.productname} × {item.quantity}</span>
                                                <span>₹{Number(item.price) * Number(item.quantity)}</span>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="order-history-footer">
                                        <div className="order-history-meta">
                                            <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                                            <span>•</span>
                                            <span>{order.paymentMethod}</span>
                                            <span>•</span>
                                            <strong>₹{order.totalAmount}</strong>
                                        </div>
                                        <button
                                            type="button"
                                            className="track-mini-btn"
                                            onClick={() => navigate('/track-order', {
                                                state: { trackingId: order.trackingId }
                                            })}
                                        >
                                            <FiTruck /> Track
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        );
    }

    return (
        <div className="auth-page">
            <div className="auth-wrapper">
                <div className="auth-form-panel">
                    <div className="auth-brand-top">
                        <span className="auth-badge">Shopping Zone</span>
                        <h2>{mode === 'login' ? 'Welcome Back' : 'Create Account'}</h2>
                        <p className="auth-subtitle">
                            {mode === 'login'
                                ? 'Login to manage your orders and cart.'
                                : 'Register in seconds to get started.'}
                        </p>
                    </div>

                    <div className="auth-tabs" role="tablist">
                        <button
                            type="button"
                            role="tab"
                            aria-selected={mode === 'login'}
                            className={mode === 'login' ? 'active' : ''}
                            onClick={() => switchMode('login')}
                        >
                            Login
                        </button>
                        <button
                            type="button"
                            role="tab"
                            aria-selected={mode === 'register'}
                            className={mode === 'register' ? 'active' : ''}
                            onClick={() => switchMode('register')}
                        >
                            Register
                        </button>
                    </div>

                    {redirectTo && (
                        <div className="auth-info-banner">
                            Please login to continue to checkout.
                        </div>
                    )}

                    {error && <div className="auth-alert error">{error}</div>}

                    <form className="auth-form" onSubmit={handleSubmit} noValidate>
                        {mode === 'register' && (
                            <div className="input-group">
                                <label htmlFor="auth-name">Name</label>
                                <div className="input-with-icon">
                                    <FiUser className="field-icon" />
                                    <input
                                        id="auth-name"
                                        type="text"
                                        name="name"
                                        placeholder="Enter your name"
                                        value={form.name}
                                        onChange={handleChange}
                                        autoComplete="name"
                                    />
                                </div>
                            </div>
                        )}

                        <div className="input-group">
                            <label htmlFor="auth-email">Email</label>
                            <div className="input-with-icon">
                                <FiMail className="field-icon" />
                                <input
                                    id="auth-email"
                                    type="email"
                                    name="email"
                                    placeholder="you@example.com"
                                    value={form.email}
                                    onChange={handleChange}
                                    autoComplete="email"
                                />
                            </div>
                        </div>

                        <div className="input-group">
                            <label htmlFor="auth-password">Password</label>
                            <div className="input-with-icon">
                                <FiLock className="field-icon" />
                                <input
                                    id="auth-password"
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    placeholder={mode === 'login' ? 'Enter your password' : 'Min. 6 characters'}
                                    value={form.password}
                                    onChange={handleChange}
                                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                                />
                                <button
                                    type="button"
                                    className="toggle-password-btn"
                                    onClick={() => setShowPassword(prev => !prev)}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                >
                                    {showPassword ? <FiEyeOff /> : <FiEye />}
                                </button>
                            </div>
                        </div>

                        <button type="submit" className="auth-submit-btn" disabled={submitting}>
                            {submitting
                                ? (mode === 'login' ? 'Logging in...' : 'Registering...')
                                : (mode === 'login' ? 'Login' : 'Register')}
                        </button>
                    </form>

                    <p className="auth-switch-text">
                        {mode === 'login' ? (
                            <>
                                Don&apos;t have an account?{' '}
                                <button type="button" onClick={() => switchMode('register')}>
                                    Register
                                </button>
                            </>
                        ) : (
                            <>
                                Already have an account?{' '}
                                <button type="button" onClick={() => switchMode('login')}>
                                    Login
                                </button>
                            </>
                        )}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
