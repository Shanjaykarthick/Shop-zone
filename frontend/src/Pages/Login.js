import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiMail, FiLock, FiUser, FiPhone, FiEye, FiEyeOff, FiLogOut, FiPackage } from 'react-icons/fi';
import { useAuth } from '../AuthContext';
import './Login.css';

const API_BASE = 'http://localhost:5000';

const Login = () => {
    const { user, token, isAuthenticated, login, register, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const redirectTo = location.state?.from || '';

    const [mode, setMode] = useState('login'); // 'login' | 'register'
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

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
        setSuccess('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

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
                setError('Please enter your full name.');
                return;
            }
            if (form.password.length < 6) {
                setError('Password must be at least 6 characters long.');
                return;
            }
        }

        try {
            setSubmitting(true);
            if (mode === 'login') {
                await login(email, form.password);
                setSuccess('Welcome back! Signed in successfully.');
            } else {
                await register({
                    name: form.name.trim(),
                    email,
                    password: form.password
                });
                setSuccess('Account created successfully!');
            }

            if (redirectTo) {
                navigate(redirectTo, { replace: true });
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                (mode === 'login' ? 'Unable to sign in. Please try again.' : 'Unable to register. Please try again.')
            );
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
                            <h1>{user.name}</h1>
                            <p className="account-meta">
                                <span><FiMail /> {user.email}</span>
                                {user.phone && <span><FiPhone /> {user.phone}</span>}
                            </p>
                        </div>
                    </div>

                    <button className="logout-btn" onClick={logout}>
                        <FiLogOut /> Sign Out
                    </button>
                </div>

                <section className="account-orders-section">
                    <div className="orders-header">
                        <h2>My Orders</h2>
                        <span className="orders-count">{orders.length}</span>
                    </div>

                    {ordersLoading ? (
                        <div className="orders-empty">Loading orders...</div>
                    ) : orders.length === 0 ? (
                        <div className="orders-empty">
                            <FiPackage className="orders-empty-icon" />
                            <h3>No orders yet</h3>
                            <Link to="/shop" className="primary-cta-btn">Start Shopping</Link>
                        </div>
                    ) : (
                        <div className="orders-list">
                            {orders.map((order, index) => (
                                <div className="order-history-card" key={order._id || index}>
                                    <div className="order-history-top">
                                        <span className="order-date">
                                            {new Date(order.createdAt).toLocaleDateString()}
                                        </span>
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
                                            <span>{order.paymentMethod}</span>
                                            <span>•</span>
                                            <strong>₹{order.totalAmount}</strong>
                                        </div>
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

                    <h2>{mode === 'login' ? 'Login' : 'Register'}</h2>

                    {redirectTo && (
                        <div className="auth-info-banner">
                            Sign in to continue to your order checkout.
                        </div>
                    )}

                    {error && <div className="auth-alert error">{error}</div>}
                    {success && <div className="auth-alert success">{success}</div>}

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
