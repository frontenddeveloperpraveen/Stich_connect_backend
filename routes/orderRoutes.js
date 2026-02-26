const express = require('express');
const {
  addOrderItems,
  getOrderById,
  updateOrderStatus,
  getMyOrders,
  getTailorOrders,
  getTailorStats,
  addOrderReview,
  getTailorReviews,
} = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.post('/', protect, addOrderItems);
router.get('/myorders', protect, getMyOrders);
router.get('/tailororders', protect, getTailorOrders);
router.get('/:id', protect, getOrderById);
router.get('/tailor/:id/stats', protect, getTailorStats);
router.get('/tailor/:id/reviews', protect, getTailorReviews);
router.post('/:id/review', protect, addOrderReview);
router.put('/:id/status', protect, updateOrderStatus);

module.exports = router;
