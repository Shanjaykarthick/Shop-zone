import React, { useEffect, useState } from 'react';
import axios from 'axios';
import API_BASE from '../config';
import { useLocation } from 'react-router-dom';
import { useCart } from '../CartContext';
import './Shop.css';

const Shop = () => {

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    const [category, setCategory] = useState('');
    const [maxPrice, setMaxPrice] = useState(100000);
    const [sort, setSort] = useState('default');
    const [inStockOnly, setInStockOnly] = useState(false);

    const { addToCart, toggleFavourite, isFavourite } = useCart();
    const location = useLocation();

    const selectedCategory = new URLSearchParams(
        location.search
    ).get('category');

    useEffect(() => {
        axios.get(`${API_BASE}/products`)
            .then(res => setProducts(res.data))
            .catch(err => console.log('Product error:', err))
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        setCategory(selectedCategory || '');
    }, [selectedCategory]);

    const categories = [
        ...new Set(
            products
                .map(item => item.category || item.Category)
                .filter(Boolean)
        )
    ];

    const filteredProducts = products
        .filter(item => {
            const itemCategory = item.category || item.Category || '';
            const price = Number(
                item.pricediscounted || item.price || item.Price || 0
            );

            const categoryMatch = !category ||
                itemCategory.toLowerCase() === category.toLowerCase();

            const priceMatch = price <= maxPrice;

            const stockMatch = !inStockOnly ||
                Number(item.stock) > 0;

            return categoryMatch && priceMatch && stockMatch;
        })
        .sort((a, b) => {
            const priceA = Number(
                a.pricediscounted || a.price || a.Price || 0
            );
            const priceB = Number(
                b.pricediscounted || b.price || b.Price || 0
            );

            if (sort === 'low-high') return priceA - priceB;
            if (sort === 'high-low') return priceB - priceA;

            return 0;
        });

    if (loading) {
        return <h2 className="loading">Loading Products...</h2>;
    }

    return (
        <div className="shop-layout">

            {/* FILTER SIDEBAR */}
            <aside className="filter-sidebar">

                <h2>Filters</h2>

                <div className="filter-group">
                    <h3>Category</h3>

                    <label>
                        <input
                            type="radio"
                            name="category"
                            checked={category === ''}
                            onChange={() => setCategory('')}
                        />
                        All Categories
                    </label>

                    {categories.map(cat => (
                        <label key={cat}>
                            <input
                                type="radio"
                                name="category"
                                checked={category === cat}
                                onChange={() => setCategory(cat)}
                            />
                            {cat}
                        </label>
                    ))}
                </div>

                <div className="filter-group">
                    <h3>Maximum Price</h3>

                    <input
                        type="range"
                        min="0"
                        max="100000"
                        step="100"
                        value={maxPrice}
                        onChange={e => setMaxPrice(Number(e.target.value))}
                    />

                    <p>Up to ₹{maxPrice}</p>
                </div>

                <div className="filter-group">
                    <h3>Availability</h3>

                    <label>
                        <input
                            type="checkbox"
                            checked={inStockOnly}
                            onChange={e => setInStockOnly(e.target.checked)}
                        />
                        In Stock Only
                    </label>
                </div>

                <button
                    className="clear-filter"
                    onClick={() => {
                        setCategory('');
                        setMaxPrice(100000);
                        setSort('default');
                        setInStockOnly(false);
                    }}
                >
                    Clear Filters
                </button>

            </aside>

            {/* PRODUCTS SECTION */}
            <main className="shop-main">

                <div className="shop-top">

                    <div>
                        <h1>{category || 'All Products'}</h1>
                        <p>{filteredProducts.length} Products Found</p>
                    </div>

                    <select
                        value={sort}
                        onChange={e => setSort(e.target.value)}
                    >
                        <option value="default">Sort By</option>
                        <option value="low-high">Price: Low to High</option>
                        <option value="high-low">Price: High to Low</option>
                    </select>

                </div>

                {filteredProducts.length === 0 ? (

                    <h3 className="empty-message">
                        No products found.
                    </h3>

                ) : (

                    <div className="product-grid">

                        {filteredProducts.map(item => (

                            <div className="product-card" key={item._id}>

                                <div className="product-image">

                                    <img
                                        src={item.image}
                                        alt={item.productname || item.name || 'Product'}
                                    />

                                    <button
                                        className="favourite-button"
                                        onClick={() => toggleFavourite(item)}
                                        aria-label="Toggle favourite"
                                    >
                                        {isFavourite(item._id) ? '❤️' : '🤍'}
                                    </button>

                                </div>

                                <div className="product-details">

                                    <p className="product-category">
                                        {item.category || item.Category}
                                    </p>

                                    <h3>
                                        {item.productname || item.name}
                                    </h3>

                                    <div className="product-rating">
                                        ⭐ {item.Ratings || 0}
                                        <span>
                                            ({item.Ratingusers || 0} reviews)
                                        </span>
                                    </div>

                                    <div className="product-prices">

                                        <span className="discount-price">
                                            ₹{item.pricediscounted || item.price || item.Price}
                                        </span>

                                        {(item.price || item.Price) && (
                                            <span className="original-price">
                                                ₹{item.price || item.Price}
                                            </span>
                                        )}

                                    </div>

                                    <p className="stock">
                                        {Number(item.stock) > 0
                                            ? 'In Stock'
                                            : 'Out of Stock'}
                                    </p>

                                    <button
                                        className="add-cart"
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

            </main>

        </div>
    );
};

export default Shop;