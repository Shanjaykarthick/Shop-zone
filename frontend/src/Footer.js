import React from 'react';
import { Link } from 'react-router-dom';
import { FiMail, FiPhone, FiMapPin, FiTruck, FiRefreshCw, FiShield, FiInstagram, FiFacebook, FiTwitter } from 'react-icons/fi';
import './Footer.css';
const Footer = () => {
    const year = new Date().getFullYear();

    return (
        <footer className="site-footer">
            <div className="footer-trust-strip">
                <div className="footer-inner trust-grid">
                    <div className="trust-item">
                        <FiTruck />
                        <div>
                            <strong>Free Shipping</strong>
                            <span>On all orders across India</span>
                        </div>
                    </div>
                    <div className="trust-item">
                        <FiRefreshCw />
                        <div>
                            <strong>Easy Exchange</strong>
                            <span>Hassle-free 7-day returns</span>
                        </div>
                    </div>
                    <div className="trust-item">
                        <FiShield />
                        <div>
                            <strong>Secure Checkout</strong>
                            <span>COD, UPI &amp; Card payments</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="footer-main">
                <div className="footer-inner footer-grid">
                    <div className="footer-brand">
                        <Link to="/" className="footer-logo">
                            <img
                                src="https://cdn.cartpe.in/images/store_logo_sm/69906fd20664a.jpeg"
                                alt="Shopping Zone Logo"
                            />
                            <span>Shopping Zone</span>
                        </Link>
                        <p>
                            Your one-stop destination for quality electronics, fashion, footwear,
                            travel essentials, and everyday lifestyle products at unbeatable prices.
                        </p>
                        <div className="footer-socials" aria-label="Social media">
                            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
                                <FiInstagram />
                            </a>
                            <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
                                <FiFacebook />
                            </a>
                            <a href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="Twitter">
                                <FiTwitter />
                            </a>
                        </div>
                    </div>

                    <div className="footer-col">
                        <h3>Shop</h3>
                        <ul>
                            <li><Link to="/">Home</Link></li>
                            <li><Link to="/shop">All Products</Link></li>
                            <li><Link to="/category">Categories</Link></li>
                            <li><Link to="/search">Search</Link></li>
                            <li><Link to="/favourite">Favourites</Link></li>
                        </ul>
                    </div>

                    <div className="footer-col">
                        <h3>Customer Service</h3>
                        <ul>
                            <li><Link to="/track-order">Track Order</Link></li>
                            <li><Link to="/cart">Shopping Cart</Link></li>
                            <li><Link to="/place-order">Checkout</Link></li>
                            <li><Link to="/login">My Account</Link></li>
                            <li><Link to="/add-product">Add Product</Link></li>
                        </ul>
                    </div>

                    <div className="footer-col">
                        <h3>Contact Us</h3>
                        <ul className="footer-contact">
                            <li>
                                <FiMapPin />
                                <span>India — Fast Nationwide Delivery</span>
                            </li>
                            <li>
                                <FiMail />
                                <a href="mailto:support@shoppingzone.in">support@shoppingzone.in</a>
                            </li>
                            <li>
                                <FiPhone />
                                <a href="tel:+91 7708340607">+91 7708340607</a>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            <div className="footer-bottom">
                <div className="footer-inner footer-bottom-row">
                    <p>© {year} Shopping Zone. All rights reserved.</p>
                    <div className="footer-payments">
                        <span>Cash on Delivery</span>
                        <span>UPI</span>
                        <span>Cards</span>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
