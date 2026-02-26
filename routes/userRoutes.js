const express = require('express');
const { 
    authUser, 
    registerUser, 
    getTailors, 
    updateUserProfile,
    addToWishlist,
    removeFromWishlist,
    getWishlist
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.post('/', registerUser);
router.post('/login', authUser);
router.get('/tailors', getTailors);
router.route('/profile').put(protect, updateUserProfile);
router.route('/wishlist').get(protect, getWishlist);
router.route('/wishlist/:id').post(protect, addToWishlist).delete(protect, removeFromWishlist);

module.exports = router;
