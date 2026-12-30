const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const dns = require('dns');
const crypto = require('crypto');

const Order = require('./models/Order');
const User = require('./models/User');

dotenv.config();

if (!process.env.RENDER) {
    try {
        dns.setServers(['8.8.8.8', '1.1.1.1']);
    } catch (err) {
        console.warn('Could not set custom DNS servers:', err.message);
    }
}

const app = express();

app.use(cors());
app.use(express.json());

// Set AUTH_SECRET in backend/.env for production deployments
const AUTH_SECRET = process.env.AUTH_SECRET || process.env.JWT_SECRET || 'shopping-zone-dev-secret';
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const hashPassword = (password) => {
    const salt = crypto.randomBytes(16).toString('hex');
    const derived = crypto.scryptSync(password, salt, 64).toString('hex');
    return `${salt}:${derived}`;
};

const verifyPassword = (password, storedHash) => {
    if (!storedHash || !storedHash.includes(':')) return false;
    const [salt, keyHex] = storedHash.split(':');
    const keyBuf = Buffer.from(keyHex, 'hex');
    const derivedBuf = crypto.scryptSync(password, salt, 64);
    if (keyBuf.length !== derivedBuf.length) return false;
    return crypto.timingSafeEqual(keyBuf, derivedBuf);
};

const createToken = (user) => {
    const payload = Buffer.from(JSON.stringify({
        sub: user._id.toString(),
        email: user.email,
        exp: Date.now() + TOKEN_TTL_MS
    })).toString('base64url');
    const sig = crypto
        .createHmac('sha256', AUTH_SECRET)
        .update(payload)
        .digest('base64url');
    return `${payload}.${sig}`;
};

const verifyToken = (token) => {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [payload, sig] = parts;
    const expectedSig = crypto
        .createHmac('sha256', AUTH_SECRET)
        .update(payload)
        .digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
        return null;
    }
    try {
        const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
        if (!data.exp || Date.now() > data.exp) return null;
        return data;
    } catch {
        return null;
    }
};

const getAuthUserId = (req) => {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) return null;
    const data = verifyToken(authHeader.slice(7).trim());
    return data?.sub || null;
};

const sanitizeUser = (user) => ({
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    createdAt: user.createdAt
});

if (!process.env.MONGO_URI) {
    console.error('MONGO_URI is not set in environment variables');
} else {
    mongoose.connect(process.env.MONGO_URI)
        .then(() => {
            console.log('Connected to MongoDB');
        })
        .catch(err => {
            console.log('MongoDB Error:', err);
        });
}


const ProductSchema = new mongoose.Schema({
    productname: String,
    category: String,
    price: Number,
    pricediscounted: Number,
    offerpercentage: Number,
    Ratings: Number,
    Ratingusers: Number,
    image: String,
    description: String,
    stock: Number,

    // Support older product records
    name: String,
    Category: String,
    Price: Number
});

const Product = mongoose.model('Product', ProductSchema);

app.get('/', (req, res) => {
    res.send('API is running');
});

// ================= AUTH ROUTES =================

app.post('/auth/register', async (req, res) => {
    try {
        const { name, email, phone, password } = req.body;

        if (!name?.trim() || !email?.trim() || !password) {
            return res.status(400).json({
                message: 'Name, email, and password are required'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({
                message: 'Please enter a valid email address'
            });
        }

        if (String(password).length < 6) {
            return res.status(400).json({
                message: 'Password must be at least 6 characters'
            });
        }

        const existing = await User.findOne({ email: normalizedEmail });
        if (existing) {
            return res.status(409).json({
                message: 'An account with this email already exists'
            });
        }

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            phone: phone ? String(phone).trim() : '',
            passwordHash: hashPassword(String(password))
        });

        const token = createToken(user);

        res.status(201).json({
            message: 'Account created successfully',
            token,
            user: sanitizeUser(user)
        });
    } catch (error) {
        console.log('Register error:', error);
        res.status(500).json({
            message: 'Unable to create account'
        });
    }
});

app.post('/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email?.trim() || !password) {
            return res.status(400).json({
                message: 'Email and password are required'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const user = await User.findOne({ email: normalizedEmail });

        if (!user || !verifyPassword(String(password), user.passwordHash)) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        const token = createToken(user);

        res.json({
            message: 'Login successful',
            token,
            user: sanitizeUser(user)
        });
    } catch (error) {
        console.log('Login error:', error);
        res.status(500).json({
            message: 'Unable to sign in'
        });
    }
});

app.get('/auth/me', async (req, res) => {
    try {
        const userId = getAuthUserId(req);
        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const user = await User.findById(userId).select('-passwordHash');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({ user: sanitizeUser(user) });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ================= PRODUCT ROUTES =================

app.post('/products', async (req, res) => {
    try {
        const newProduct = new Product(req.body);
        await newProduct.save();

        res.status(201).json({
            message: "Product added successfully",
            product: newProduct
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.get('/products', async (req, res) => {
    try {
        const products = await Product.find();
        res.json(products);
    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
});

// ================= ORDER ROUTES =================

const ALLOWED_PAYMENT_METHODS = ['Cash on Delivery', 'UPI', 'Credit / Debit Card'];

// Place Order
app.post('/orders', async (req, res) => {
    const decrementedItems = [];
    try {
        const { customer, items, paymentMethod } = req.body;

        if (!customer?.name?.trim() || !customer?.phone?.trim() ||
            !customer?.address?.trim() || !Array.isArray(items) ||
            items.length === 0) {
            return res.status(400).json({
                message: 'Invalid order details'
            });
        }

        const safePaymentMethod = ALLOWED_PAYMENT_METHODS.includes(paymentMethod)
            ? paymentMethod
            : 'Cash on Delivery';

        let totalAmount = 0;
        const verifiedItems = [];

        for (const item of items) {
            if (!mongoose.Types.ObjectId.isValid(item.productId)) {
                return res.status(400).json({
                    message: 'Invalid product ID'
                });
            }

            const product = await Product.findById(item.productId);

            if (!product) {
                return res.status(404).json({
                    message: 'Product not found'
                });
            }

            const quantity = Number(item.quantity);
            const stock = Number(product.stock);
            const displayName = product.productname || product.name || 'Product';

            if (!Number.isInteger(quantity) ||
                quantity < 1 || quantity > stock) {
                return res.status(400).json({
                    message: `Insufficient stock for ${displayName}`
                });
            }

            const price = Number(
                product.pricediscounted || product.price || product.Price
            );

            if (!Number.isFinite(price) || price < 0) {
                return res.status(400).json({
                    message: 'Invalid product price'
                });
            }

            totalAmount += price * quantity;

            verifiedItems.push({
                productId: product._id.toString(),
                productname: displayName,
                price,
                quantity
            });
        }

        // Reduce stock atomically with rollback if any item fails
        for (const item of verifiedItems) {
            const updated = await Product.updateOne(
                {
                    _id: item.productId,
                    stock: { $gte: item.quantity }
                },
                {
                    $inc: { stock: -item.quantity }
                }
            );

            if (updated.modifiedCount !== 1) {
                for (const prev of decrementedItems) {
                    await Product.updateOne(
                        { _id: prev.productId },
                        { $inc: { stock: prev.quantity } }
                    );
                }
                return res.status(409).json({
                    message: 'Stock changed. Please try again.'
                });
            }
            decrementedItems.push(item);
        }

        const trackingId = 'SZ' + crypto.randomBytes(5).toString('hex').toUpperCase();
        const userId = getAuthUserId(req);

        const order = await Order.create({
            trackingId,
            userId: userId || null,
            customer: {
                name: customer.name.trim(),
                phone: customer.phone.trim(),
                email: customer.email ? String(customer.email).trim() : '',
                address: customer.address.trim()
            },
            items: verifiedItems,
            totalAmount,
            paymentMethod: safePaymentMethod
        });

        res.status(201).json({
            message: 'Order placed successfully',
            trackingId: order.trackingId,
            order: {
                trackingId: order.trackingId,
                totalAmount: order.totalAmount,
                paymentMethod: order.paymentMethod,
                status: order.status,
                items: order.items,
                createdAt: order.createdAt
            }
        });

    } catch (error) {
        for (const prev of decrementedItems) {
            await Product.updateOne(
                { _id: prev.productId },
                { $inc: { stock: prev.quantity } }
            ).catch(() => { });
        }
        console.log(error);
        res.status(500).json({
            message: 'Unable to place order'
        });
    }
});

app.get('/orders/my', async (req, res) => {
    try {
        const userId = getAuthUserId(req);
        if (!userId) {
            return res.status(401).json({ message: 'Please sign in to view your orders' });
        }

        const orders = await Order.find({ userId })
            .sort({ createdAt: -1 })
            .select('-customer.phone -customer.address');

        res.json({ orders });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Track Order
app.get('/orders/track/:trackingId', async (req, res) => {
    try {
        const order = await Order.findOne({
            trackingId: req.params.trackingId.trim().toUpperCase()
        }).select('-customer.phone -customer.address');

        if (!order) {
            return res.status(404).json({
                message: 'Order not found'
            });
        }

        res.json(order);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});