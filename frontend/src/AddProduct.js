import React, { useState } from 'react';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import axios from 'axios';
import API_BASE from './config';
import { useCart } from './CartContext';
import './AddProduct.css';
const AddProduct = () => {
    const { showToast } = useCart();

    const [Product, setProduct] = useState({
        productname: sessionStorage.getItem("productname") || "",
        category: sessionStorage.getItem("category") || "",
        price: sessionStorage.getItem("price") || "",
        pricediscounted: sessionStorage.getItem("pricediscounted") || "",
        offerpercentage: sessionStorage.getItem("offerpercentage") || "",
        Ratings: sessionStorage.getItem("Ratings") || "",
        Ratingusers: sessionStorage.getItem("Ratingusers") || "",
        image: sessionStorage.getItem("image") || "",
        description: sessionStorage.getItem("description") || "",
        stock: sessionStorage.getItem("stock") || ""
    });

    const handleChange = (e) => {
        const { name, value } = e.target;

        setProduct({ ...Product, [name]: value });

        sessionStorage.setItem(name, value);
    };

    const handleSubmit = async () => {
        try {
            const response = await axios.post(
                `${API_BASE}/products`,
                Product
            );

            showToast("Product added successfully!", "success");

            console.log(response.data);

            setProduct({
                productname: "",
                category: "",
                price: "",
                pricediscounted: "",
                offerpercentage: "",
                Ratings: "",
                Ratingusers: "",
                image: "",
                description: "",
                stock: ""
            });

            sessionStorage.clear();

        } catch (error) {
            console.log(error);
            showToast(error.response?.data?.message || "Error adding product", "error");
        }
    };

    return (
        <>
            <div className="product-container">
                <h2>Add New Product</h2>

                <div className='text'>
                    <TextField onChange={handleChange} label="Productname" name='productname' value={Product.productname} />
                    <TextField onChange={handleChange} label="Category" name='category' value={Product.category} />
                    <TextField onChange={handleChange} label="Price" name='price' value={Product.price} />
                    <TextField onChange={handleChange} label="Pricediscounted" name='pricediscounted' value={Product.pricediscounted} />
                    <TextField onChange={handleChange} label="Offerpercentage" name='offerpercentage' value={Product.offerpercentage} />
                </div>

                <div className='text'>
                    <TextField onChange={handleChange} label="Ratings" name='Ratings' value={Product.Ratings} />
                    <TextField onChange={handleChange} label="Ratingusers" name='Ratingusers' value={Product.Ratingusers} />
                    <TextField onChange={handleChange} label="Image" name='image' value={Product.image} />
                    <TextField onChange={handleChange} label="Description" name='description' value={Product.description} />
                    <TextField onChange={handleChange} label="Stock" name='stock' value={Product.stock} />
                </div>
                <div className="product-submit">
                    <Button
                        variant="contained"
                        onClick={handleSubmit}>
                        Add Product
                    </Button>
                </div>
            </div>
        </>
    );
};

export default AddProduct;