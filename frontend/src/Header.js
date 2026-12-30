import React from 'react';
import { FiSearch, FiUser, FiHeart, FiShoppingBag, FiPlus } from 'react-icons/fi';
import { Link, NavLink } from 'react-router-dom';
import { useCart } from './CartContext';
import { useAuth } from './AuthContext';
import './Header.css';

const Header = () => {
    const { favourites, itemCount } = useCart();
    const { user, isAuthenticated } = useAuth();

    return (
        <>
            <div className="announcement-bar" aria-label="Store announcements">
                <div className="announcement-track">
                    <span>Free Shipping on All Orders</span>
                    <span className="dot">•</span>
                    <span>Easy Exchange Available</span>
                    <span className="dot">•</span>
                    <span>₹200 Advance Required For Order Confirmation</span>
                    <span className="dot">•</span>
                    <span>Free Shipping on All Orders</span>
                    <span className="dot">•</span>
                    <span>Easy Exchange Available</span>
                    <span className="dot">•</span>
                    <span>₹200 Advance Required For Order Confirmation</span>
                </div>
            </div>

            <header className="header-container">
                <Link to="/" className="logo" aria-label="Shopping Zone Home">
                    <img
                        src="https://cdn.cartpe.in/images/store_logo_sm/69906fd20664a.jpeg"
                        alt="Shopping Zone Logo"
                    />
                    <span className="logo-text">Shopping Zone</span>
                </Link>

                <nav className="menu" aria-label="Main navigation">
                    <NavLink to="/" end className={({ isActive }) => isActive ? 'active' : ''}>
                        Home
                    </NavLink>
                    <NavLink to="/shop" className={({ isActive }) => isActive ? 'active' : ''}>
                        Shop
                    </NavLink>
                    <NavLink to="/category" className={({ isActive }) => isActive ? 'active' : ''}>
                        Category
                    </NavLink>
                    <NavLink to="/track-order" className={({ isActive }) => isActive ? 'active' : ''}>
                        Track Order
                    </NavLink>
                </nav>

                <div className="icons">
                    <Link to="/search" className="icon-btn" title="Search products" aria-label="Search">
                        <FiSearch />
                    </Link>

                    <Link
                        to="/login"
                        className={`icon-btn ${isAuthenticated ? 'is-logged-in' : ''}`}
                        title={isAuthenticated ? `Account (${user.name})` : 'Sign in / Register'}
                        aria-label={isAuthenticated ? `Account (${user.name})` : 'Login'}
                    >
                        {isAuthenticated ? (
                            <span className="user-initial">
                                {user.name.trim().charAt(0).toUpperCase()}
                            </span>
                        ) : (
                            <FiUser />
                        )}
                    </Link>

                    <Link to="/favourite" className="icon-btn" title="Favourites" aria-label="Favourites">
                        <FiHeart />
                        {favourites.length > 0 && (
                            <span className="icon-badge">{favourites.length}</span>
                        )}
                    </Link>

                    <Link to="/cart" className="icon-btn" title="Shopping Cart" aria-label="Shopping Cart">
                        <FiShoppingBag />
                        {itemCount > 0 && (
                            <span className="icon-badge">{itemCount}</span>
                        )}
                    </Link>

                    <Link to="/add-product" className="icon-btn add-product-link" title="Add Product" aria-label="Add Product">
                        <FiPlus />
                    </Link>
                </div>
            </header>
        </>
    );
};

export default Header;