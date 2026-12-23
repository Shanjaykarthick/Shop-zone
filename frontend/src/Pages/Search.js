import React, { useEffect, useState } from 'react';
import axios from 'axios';
import API_BASE from '../config';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../CartContext';
import './Search.css';

function Search() {

    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);

    const location = useLocation();
    const navigate = useNavigate();
    const { addToCart, toggleFavourite, isFavourite } = useCart();

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        setSearch(params.get('q') || '');
    }, [location.search]);

    useEffect(() => {
        axios.get(`${API_BASE}/products`)
            .then(res => setProducts(res.data))
            .catch(err => console.log('Search error:', err))
            .finally(() => setLoading(false));
    }, []);

    const searchProducts = products.filter(item => {
        const name = item.productname || item.name || '';
        const category = item.category || item.Category || '';

        return (
            name.toLowerCase().includes(search.toLowerCase()) ||
            category.toLowerCase().includes(search.toLowerCase())
        );
    });

    const handleSearch = (e) => {
        e.preventDefault();
        navigate(`/search?q=${encodeURIComponent(search.trim())}`);
    };

    return (
        <div className="search-page">

            <h1>Search Products</h1>

            <form className="search-form" onSubmit={handleSearch}>
                <input
                    type="text"
                    placeholder="Search products or categories..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />

                <button type="submit">
                    Search
                </button>
            </form>

            {loading ? (

                <h3>Loading Products...</h3>

            ) : (

                <>
                    <h2>
                        {search
                            ? `Search results for "${search}"`
                            : 'All Products'}
                    </h2>

                    {searchProducts.length === 0 ? (

                        <p className="no-results">
                            No matching products found.
                        </p>

                    ) : (

                        <div className="search-product-grid">

                            {searchProducts.map(item => (

                                <div
                                    className="search-product-card"
                                    key={item._id}
                                >

                                    <div className="search-image">
                                        <img
                                            src={item.image}
                                            alt={item.productname || item.name || 'Product'}
                                        />

                                        <button
                                            className="search-heart"
                                            onClick={() => toggleFavourite(item)}
                                        >
                                            {isFavourite(item._id) ? '❤️' : '🤍'}
                                        </button>
                                    </div>

                                    <div className="search-info">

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
                </>

            )}

        </div>
    );
}

export default Search;