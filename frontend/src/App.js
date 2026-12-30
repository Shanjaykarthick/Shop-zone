import React from 'react';
import { Routes, Route } from 'react-router-dom';

import Header from './Header';
import Footer from './Footer';
import Shop from './Pages/Shop';
import Home from './Pages/Home';
import Category from './Pages/Category';
import Cart from './Cart';
import AddProduct from './AddProduct';
import TrackOrder from './Pages/TrackOrder';
import Search from './Pages/Search';
import Favourite from './Pages/Favourite';
import Login from './Pages/Login';
import PlaceOrder from './Pages/PlaceOrder';
import { CartProvider } from './CartContext';
import { AuthProvider } from './AuthContext';
import './App.css';

const App = () => {
  return (
    <div className="app-shell">
      <AuthProvider>
        <CartProvider>
          <Header />
          <main className="app-main">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/category" element={<Category />} />
              <Route path="/add-product" element={<AddProduct />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/place-order" element={<PlaceOrder />} />
              <Route path="/track-order" element={<TrackOrder />} />
              <Route path="/search" element={<Search />} />
              <Route path="/favourite" element={<Favourite />} />
              <Route path="/login" element={<Login />} />
            </Routes>
          </main>
          <Footer />
        </CartProvider>
      </AuthProvider>
    </div>
  );
};

export default App;