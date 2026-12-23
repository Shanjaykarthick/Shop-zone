import React from 'react';
import { useCart } from '../CartContext';
import './Favourite.css';

function Favourite() {

    const {
        favourites,
        toggleFavourite,
        addToCart
    } = useCart();

    return (

        <div className="favourite-page">

            <h1>My Favourite Products ❤️</h1>

            <p>Products you have saved for later.</p>

            {favourites.length === 0 ? (

                <div className="empty-favourite">
                    <h2>🤍</h2>
                    <h3>No Favourite Products</h3>
                    <p>Click the heart icon on a product to save it here.</p>
                </div>

            ) : (

                <div className="favourite-grid">

                    {favourites.map(item => (

                        <div
                            className="favourite-card"
                            key={item._id}
                        >

                            <div className="favourite-image">

                                <img
                                    src={item.image}
                                    alt={item.productname || item.name || 'Product'}
                                />

                                <button
                                    onClick={() => toggleFavourite(item)}
                                >
                                    ❤️
                                </button>

                            </div>

                            <div className="favourite-info">

                                <p>
                                    {item.category || item.Category}
                                </p>

                                <h3>
                                    {item.productname || item.name}
                                </h3>

                                <h3>
                                    ₹{item.pricediscounted || item.price || item.Price}
                                </h3>

                                <button
                                    className="favourite-cart"
                                    disabled={Number(item.stock) <= 0}
                                    onClick={() => addToCart(item)}
                                >
                                    {Number(item.stock) > 0
                                        ? 'Add to Cart'
                                        : 'Out of Stock'}
                                </button>

                            </div>

                        </div>

                    ))}

                </div>

            )}

        </div>

    );
}

export default Favourite;