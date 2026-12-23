import React, { useEffect, useState } from 'react';
import axios from 'axios';
import API_BASE from '../config';
import { useNavigate } from 'react-router-dom';
import './Category.css';

function Category() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    const navigate = useNavigate();


    const getCategory = (item) => {
        return (item.category || item.Category || '').trim();
    };

    // Fetch products from MongoDB
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await axios.get(
                    `${API_BASE}/products`
                );

                setProducts(response.data);

                console.log('Products:', response.data);

            } catch (error) {
                console.log('Category error:', error);

            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    // Get all unique categories
    const categories = [
        ...new Set(
            products
                .map(item => getCategory(item))
                .filter(Boolean)
        )
    ];

    // Open selected category
    const openCategory = (category) => {
        navigate(
            `/shop?category=${encodeURIComponent(category)}`
        );
    };

    return (
        <div className="category-page">

            <h1>All Categories</h1>

            <p>Explore our collection by category.</p>

            {loading ? (

                <h3>Loading Categories...</h3>

            ) : categories.length === 0 ? (

                <div>
                    <h3>No categories found.</h3>
                    <p>
                        Please add products with a category name.
                    </p>
                </div>

            ) : (

                <div className="category-grid">

                    {categories.map(category => {

                        const categoryProducts = products.filter(
                            item =>
                                getCategory(item).toLowerCase() ===
                                category.toLowerCase()
                        );

                        const product = categoryProducts[0];

                        return (

                            <div
                                className="category-card"
                                key={category}
                                onClick={() => openCategory(category)}
                            >

                                {product?.image ? (

                                    <img
                                        src={product.image}
                                        alt={category}
                                    />

                                ) : (

                                    <div className="category-placeholder">
                                        🛍️
                                    </div>

                                )}

                                <h2>{category}</h2>

                                <p>
                                    {categoryProducts.length} Products
                                </p>

                                <button
                                    onClick={() => openCategory(category)}
                                >
                                    Explore Category
                                </button>

                            </div>

                        );
                    })}

                </div>

            )}

        </div>
    );
}

export default Category;