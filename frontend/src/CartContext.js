import React, { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react';
import { FiCheckCircle, FiAlertCircle, FiInfo, FiX } from 'react-icons/fi';

const CartContext = createContext(null);

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
    const [cart, setCart] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('cart')) || [];
        } catch {
            return [];
        }
    });

    const [favourites, setFavourites] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('favourites')) || [];
        } catch {
            return [];
        }
    });

    const [toast, setToast] = useState(null);
    const toastTimerRef = useRef(null);

    const dismissToast = useCallback(() => {
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        setToast(null);
    }, []);

    const showToast = useCallback((message, type = 'success') => {
        setToast({ message, type, id: Date.now() });
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        toastTimerRef.current = setTimeout(() => {
            setToast(null);
        }, 2800);
    }, []);

    useEffect(() => {
        return () => {
            if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        };
    }, []);

    useEffect(() => {
        localStorage.setItem('cart', JSON.stringify(cart));
    }, [cart]);

    useEffect(() => {
        localStorage.setItem('favourites', JSON.stringify(favourites));
    }, [favourites]);

    const addToCart = (product) => {
        if (Number(product.stock) <= 0) {
            showToast('This product is out of stock', 'error');
            return;
        }

        setCart(prevCart => {
            const existing = prevCart.find(item => item._id === product._id);

            if (existing) {
                return prevCart.map(item =>
                    item._id === product._id
                        ? {
                            ...item,
                            quantity: Math.min(item.quantity + 1, Number(item.stock))
                        }
                        : item
                );
            }

            return [...prevCart, { ...product, quantity: 1 }];
        });

        const name = product.productname || product.name || 'Item';
        showToast(`${name} added to cart`, 'success');
    };

    const increaseQuantity = (id) => {
        setCart(prevCart =>
            prevCart.map(item =>
                item._id === id
                    ? {
                        ...item,
                        quantity: Math.min(item.quantity + 1, Number(item.stock))
                    }
                    : item
            )
        );
    };

    const decreaseQuantity = (id) => {
        setCart(prevCart =>
            prevCart.map(item =>
                item._id === id
                    ? { ...item, quantity: item.quantity - 1 }
                    : item
            ).filter(item => item.quantity > 0)
        );
    };

    const removeFromCart = (id) => {
        setCart(prevCart => prevCart.filter(item => item._id !== id));
        showToast('Item removed from cart', 'info');
    };

    const clearCart = () => setCart([]);

    const toggleFavourite = (product) => {
        const exists = favourites.some(item => item._id === product._id);
        setFavourites(prev =>
            exists
                ? prev.filter(item => item._id !== product._id)
                : [...prev, product]
        );
        showToast(
            exists ? 'Removed from favourites' : 'Saved to favourites',
            exists ? 'info' : 'success'
        );
    };

    const isFavourite = (id) => {
        return favourites.some(item => item._id === id);
    };

    const total = cart.reduce(
        (sum, item) =>
            sum + Number(item.pricediscounted || item.price || item.Price || 0) * item.quantity,
        0
    );

    const mrpTotal = cart.reduce(
        (sum, item) =>
            sum + Number(item.price || item.Price || item.pricediscounted || 0) * item.quantity,
        0
    );

    const savings = Math.max(0, mrpTotal - total);
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

    const ToastIcon =
        toast?.type === 'error'
            ? FiAlertCircle
            : toast?.type === 'info'
                ? FiInfo
                : FiCheckCircle;

    return (
        <CartContext.Provider value={{
            cart,
            addToCart,
            increaseQuantity,
            decreaseQuantity,
            removeFromCart,
            clearCart,
            total,
            mrpTotal,
            savings,
            itemCount,
            favourites,
            toggleFavourite,
            isFavourite,
            showToast
        }}>
            {children}
            {toast && (
                <div
                    key={toast.id}
                    className={`toast-banner ${toast.type}`}
                    role="status"
                    aria-live="polite"
                >
                    <span className="toast-icon"><ToastIcon /></span>
                    <span className="toast-message">{toast.message}</span>
                    <button
                        type="button"
                        className="toast-close"
                        onClick={dismissToast}
                        aria-label="Dismiss notification"
                    >
                        <FiX />
                    </button>
                </div>
            )}
        </CartContext.Provider>
    );
};
