import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiShoppingBag, FiTrash2, FiArrowRight, FiShield, FiTruck, FiMinus, FiPlus } from 'react-icons/fi';
import { useCart } from './CartContext';
import './Cart.css';

const Cart = () => {
    const {
        cart,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
        total,
        mrpTotal,
        savings,
        itemCount
    } = useCart();

    const navigate = useNavigate();

    return (
        <div className="cart-container">
            <div className="cart-header">
                <h1>Shopping Cart</h1>
                {cart.length > 0 && (
                    <span className="cart-count-pill">{itemCount} {itemCount === 1 ? 'item' : 'items'}</span>
                )}
            </div>

            {cart.length === 0 ? (
                <div className="empty-cart">
                    <div className="empty-cart-icon">
                        <FiShoppingBag />
                    </div>
                    <h2>Your Cart is Empty</h2>
                    <p>Looks like you haven&apos;t added anything to your cart yet.</p>
                    <button onClick={() => navigate('/shop')}>
                        Continue Shopping
                    </button>
                </div>
            ) : (
                <div className="cart-layout">
                    <div className="cart-products">
                        {cart.map(item => {
                            const price = Number(item.pricediscounted || item.price || item.Price);
                            const mrp = Number(item.price || item.Price || 0);
                            const hasDiscount = item.pricediscounted && mrp > price;

                            return (
                                <div className="cart-item" key={item._id}>
                                    <div className="cart-item-img-wrap">
                                        <img src={item.image} alt={item.productname || item.name} />
                                    </div>

                                    <div className="cart-info">
                                        {(item.category || item.Category) && (
                                            <span className="cart-item-category">{item.category || item.Category}</span>
                                        )}
                                        <h3>{item.productname || item.name}</h3>

                                        <div className="cart-item-price">
                                            <span className="current">₹{price}</span>
                                            {hasDiscount && <del>₹{mrp}</del>}
                                        </div>

                                        <div className="cart-item-actions">
                                            <div className="quantity">
                                                <button
                                                    type="button"
                                                    aria-label="Decrease quantity"
                                                    onClick={() => decreaseQuantity(item._id)}
                                                >
                                                    <FiMinus />
                                                </button>
                                                <span>{item.quantity}</span>
                                                <button
                                                    type="button"
                                                    aria-label="Increase quantity"
                                                    disabled={item.quantity >= Number(item.stock)}
                                                    onClick={() => increaseQuantity(item._id)}
                                                >
                                                    <FiPlus />
                                                </button>
                                            </div>

                                            <button
                                                type="button"
                                                className="remove-btn"
                                                onClick={() => removeFromCart(item._id)}
                                            >
                                                <FiTrash2 /> Remove
                                            </button>
                                        </div>
                                    </div>

                                    <div className="cart-item-subtotal">
                                        <span>Subtotal</span>
                                        <strong>₹{price * item.quantity}</strong>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <aside className="checkout-box">
                        <h2>Order Summary</h2>

                        <div className="summary-row">
                            <span>Items ({itemCount})</span>
                            <span>₹{mrpTotal}</span>
                        </div>

                        {savings > 0 && (
                            <div className="summary-row savings-row">
                                <span>Discount</span>
                                <span>−₹{savings}</span>
                            </div>
                        )}

                        <div className="summary-row">
                            <span>Shipping</span>
                            <span className="shipping-free">FREE</span>
                        </div>

                        <div className="summary-divider" />

                        <div className="summary-row summary-total">
                            <span>Total</span>
                            <strong>₹{total}</strong>
                        </div>

                        {savings > 0 && (
                            <p className="savings-note">
                                You are saving <strong>₹{savings}</strong> on this order!
                            </p>
                        )}

                        <button
                            type="button"
                            className="checkout-btn"
                            onClick={() => navigate('/place-order')}
                        >
                            Proceed to Place Order <FiArrowRight />
                        </button>

                        <button
                            type="button"
                            className="continue-shopping-btn"
                            onClick={() => navigate('/shop')}
                        >
                            Continue Shopping
                        </button>

                        <div className="cart-trust-list">
                            <span><FiTruck /> Free Delivery &amp; Easy Exchange</span>
                            <span><FiShield /> Cash on Delivery / UPI / Card</span>
                        </div>
                    </aside>
                </div>
            )}
        </div>
    );
};

export default Cart;