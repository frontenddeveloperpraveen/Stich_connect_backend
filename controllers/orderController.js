const Order = require('../models/orderModel');

// @desc    Create new order
// @route   POST /api/orders
const addOrderItems = async (req, res) => {
  const { tailor, service, designReferences, measurementOption, measurements } = req.body;

  if (!tailor || !service) {
    res.status(400).json({ message: 'No order items' });
    return;
  } else {
    const order = new Order({
      customer: req.user._id,
      tailor,
      service,
      designReferences,
      measurementOption,
      measurements,
    });

    const createdOrder = await order.save();
    res.status(201).json(createdOrder);
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
const getOrderById = async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('customer', 'name email contact address')
    .populate('tailor', 'name email contact shopName shopAddress');

  if (order) {
    res.json(order);
  } else {
    res.status(404).json({ message: 'Order not found' });
  }
};

// @desc    Update order to accepted/delivered etc
// @route   PUT /api/orders/:id/status
const updateOrderStatus = async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (order) {
    order.status = req.body.status || order.status;
    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } else {
    res.status(404).json({ message: 'Order not found' });
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
const getMyOrders = async (req, res) => {
  const orders = await Order.find({ customer: req.user._id })
    .populate('tailor', 'name shopName contact email');
  res.json(orders);
};

// @desc    Get tailor orders
// @route   GET /api/orders/tailororders
const getTailorOrders = async (req, res) => {
  const orders = await Order.find({ tailor: req.user._id }).populate('customer', 'name address contact');
  res.json(orders);
};

// @desc    Get tailor stats (completed orders etc)
// @route   GET /api/orders/tailor/:id/stats
const getTailorStats = async (req, res) => {
  try {
    const completedOrders = await Order.countDocuments({ tailor: req.params.id, status: 'Delivered' });
    res.json({ completed: completedOrders });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const User = require('../models/userModel');

// @desc    Add review to order
// @route   POST /api/orders/:id/review
const addOrderReview = async (req, res) => {
  const { rating, comment } = req.body;
  const order = await Order.findById(req.params.id);

  if (order) {
    if (order.customer.toString() !== req.user._id.toString()) {
        res.status(401).json({ message: 'Not authorized to review this order' });
        return;
    }

    order.review = { rating: Number(rating), comment };
    const updatedOrder = await order.save();

    // Update Tailor rating
    const tailor = await User.findById(order.tailor);
    if (tailor) {
        const orders = await Order.find({ tailor: tailor._id, 'review.rating': { $exists: true } });
        tailor.numReviews = orders.length;
        tailor.rating = orders.reduce((acc, item) => item.review.rating + acc, 0) / orders.length;
        await tailor.save();
    }

    res.json(updatedOrder);
  } else {
    res.status(404).json({ message: 'Order not found' });
  }
};

// @desc    Get tailor reviews
// @route   GET /api/orders/tailor/:id/reviews
const getTailorReviews = async (req, res) => {
    try {
        const reviews = await Order.find({ tailor: req.params.id, 'review.rating': { $exists: true } })
            .populate('customer', 'name')
            .select('review customer createdAt');
        res.json(reviews);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = { 
    addOrderItems, 
    getOrderById, 
    updateOrderStatus, 
    getMyOrders, 
    getTailorOrders, 
    getTailorStats,
    addOrderReview,
    getTailorReviews
};
