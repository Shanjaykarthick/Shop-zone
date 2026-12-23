import React, { createContext, useContext, useEffect, useState } from 'react';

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

    useEffect(() => {
        localStorage.setItem('cart', JSON.stringify(cart));
    }, [cart]);

    useEffect(() => {
        localStorage.setItem('favourites', JSON.stringify(favourites));
    }, [favourites]);

    const addToCart = (product) => {
        if (Number(product.stock) <= 0) return;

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
        alert(`${name} added to cart`);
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
    };

    const clearCart = () => setCart([]);

    const toggleFavourite = (product) => {
        const exists = favourites.some(item => item._id === product._id);
        setFavourites(prev =>
            exists
                ? prev.filter(item => item._id !== product._id)
                : [...prev, product]
        );
        alert(exists ? 'Removed from favourites' : 'Saved to favourites');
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
            isFavourite
        }}>
            {children}
        </CartContext.Provider>
    );
};