const express = require('express');
const router = express.Router();
const { createGig, getGigs, getMyGigs, updateGig, deleteGig } = require('../controllers/gigController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').post(protect, createGig).get(getGigs);
router.route('/mygigs').get(protect, getMyGigs);
router.route('/:id').put(protect, updateGig).delete(protect, deleteGig);

module.exports = router;
