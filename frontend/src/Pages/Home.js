import React, { useEffect, useState } from 'react';
import axios from 'axios';
import API_BASE from '../config';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../CartContext';
import './Home.css';

function Home() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const { addToCart } = useCart();
    const navigate = useNavigate();

    useEffect(() => {
        axios.get(`${API_BASE}/products`)
            .then(res => setProducts(res.data))
            .catch(err => console.log('Product error:', err))
            .finally(() => setLoading(false));
    }, []);

    const categories = [
        ...new Set(products.map(item => item.category).filter(Boolean))
    ];

    const getCategoryImage = (category) => {
        const product = products.find(item => item.category === category);
        return product?.image;
    };

    return (
        <div className="home-page">

            <section className="hero">
                <h1>Welcome to Shopping Zone</h1>
                <p>Discover amazing products at the best prices.</p>
                <Link to="/shop" className="shop-now">Shop Now</Link>
            </section>

            <section className="home-section">
                <div className="section-heading">
                    <h2>Shop by Category</h2>
                    <Link to="/category">View All</Link>
                </div>

                <div className="home-category-grid">
                    {categories.map(category => (
                        <div
                            className="home-category-card"
                            key={category}
                            onClick={() => navigate(
                                `/shop?category=${encodeURIComponent(category)}`
                            )}
                        >
                            {getCategoryImage(category) ? (
                                <img src={getCategoryImage(category)} alt={category} />
                            ) : (
                                <div className="category-placeholder">🛍️</div>
                            )}
                            <h3>{category}</h3>
                        </div>
                    ))}
                </div>
            </section>

            <section className="home-section">
                <div className="section-heading">
                    <h2>Featured Products</h2>
                    <Link to="/shop">View All</Link>
                </div>

                {loading ? (
                    <p>Loading products...</p>
                ) : products.length === 0 ? (
                    <p>No products available. Please add products.</p>
                ) : (
                    <div className="home-product-grid">
                        {products.slice(0, 8).map(item => (
                            <div className="home-product-card" key={item._id}>
                                <img src={item.image} alt={item.productname} />

                                <div className="home-product-info">
                                    <p className="product-category">{item.category}</p>
                                    <h3>{item.productname}</h3>

                                    <p className="home-price">
                                        ₹{item.pricediscounted || item.price}
                                        {item.pricediscounted && Number(item.price) > Number(item.pricediscounted) && (
                                            <del> ₹{item.price}</del>
                                        )}
                                    </p>

                                    <button
                                        disabled={Number(item.stock) <= 0}
                                        onClick={() => addToCart(item)}
                                    >
                                        {Number(item.stock) > 0 ? 'Add to Cart' : 'Out of Stock'}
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

export default Home;