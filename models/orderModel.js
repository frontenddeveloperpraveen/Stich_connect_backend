const mongoose = require('mongoose');

const orderSchema = mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    tailor: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
     service: {
      name: { type: String, required: true },
      price: { type: Number, required: true },
      type: { type: String, required: true }, 
      requirements: [
        {
          name: String,
          unit: String,
          value: String,
        }
      ]
    },
    designReferences: [
      {
        type: String, // URL/Path to uploaded image
      }
    ],
    measurementOption: {
      type: String,
      enum: ['manual', 'home_visit'],
      required: true,
    },
    measurements: {
      type: Map,
      of: String,
    },
    status: {
      type: String,
      required: true,
      enum: ['Pending', 'Accepted', 'Rejected', 'In Progress', 'Ready', 'Delivered'],
      default: 'Pending',
    },
    paymentStatus: {
      type: String,
      default: 'Cash on Delivery',
    },
    review: {
      rating: { type: Number },
      comment: { type: String },
    },
  },
  {
    timestamps: true,
  }
);

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;
