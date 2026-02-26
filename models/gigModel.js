const mongoose = require('mongoose');

const gigSchema = mongoose.Schema(
  {
    tailor: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    image: {
      type: String, // Store image URL or base64
    },
    requirements: [
      {
        name: String,
        unit: { type: String, default: 'inches' },
      }
    ],
  },
  {
    timestamps: true,
  }
);

const Gig = mongoose.model('Gig', gigSchema);

module.exports = Gig;
