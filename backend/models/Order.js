const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({

    trackingId: {
        type: String,
        unique: true,
        required: true
    },

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },

    customer: {
        name: { type: String, required: true },
        phone: { type: String, required: true },
        email: { type: String, default: '' },
        address: { type: String, required: true }
    },

    items: [{
        productId: String,
        productname: String,
        price: Number,
        quantity: Number
    }],

    totalAmount: {
        type: Number,
        required: true
    },

    paymentMethod: {
        type: String,
        default: 'Cash on Delivery'
    },

    status: {
        type: String,
        enum: [
            'Order Placed',
            'Confirmed',
            'Shipped',
            'Out for Delivery',
            'Delivered',
            'Cancelled'
        ],
        default: 'Order Placed'
    }

}, { timestamps: true });

module.exports = mongoose.model('Order', OrderSchema);