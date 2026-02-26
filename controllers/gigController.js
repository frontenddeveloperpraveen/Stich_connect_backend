const Gig = require('../models/gigModel');

// @desc    Create a new gig
// @route   POST /api/gigs
// @access  Private/Tailor
const createGig = async (req, res) => {
  try {
    const { title, description, price, category, image, requirements } = req.body;

    const gig = new Gig({
      tailor: req.user._id,
      title,
      description,
      price: Number(price),
      category,
      image,
      requirements,
    });

    const createdGig = await gig.save();
    res.status(201).json(createdGig);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all gigs
// @route   GET /api/gigs
// @access  Public
const getGigs = async (req, res) => {
  try {
    const gigs = await Gig.find({}).populate('tailor', 'name shopName shopAddress rating');
    res.json(gigs);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get tailor's own gigs
// @route   GET /api/gigs/mygigs
// @access  Private/Tailor
const getMyGigs = async (req, res) => {
  try {
    const gigs = await Gig.find({ tailor: req.user._id });
    res.json(gigs);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update a gig
// @route   PUT /api/gigs/:id
// @access  Private/Tailor
const updateGig = async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.id);

    if (gig) {
      if (gig.tailor.toString() !== req.user._id.toString()) {
        res.status(401).json({ message: 'User not authorized' });
        return;
      }

      gig.title = req.body.title || gig.title;
      gig.description = req.body.description || gig.description;
      gig.price = req.body.price ? Number(req.body.price) : gig.price;
      gig.category = req.body.category || gig.category;
      gig.image = req.body.image || gig.image;
      gig.requirements = req.body.requirements || gig.requirements;

      const updatedGig = await gig.save();
      res.json(updatedGig);
    } else {
      res.status(404).json({ message: 'Gig not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a gig
// @route   DELETE /api/gigs/:id
// @access  Private/Tailor
const deleteGig = async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.id);

    if (gig) {
      if (gig.tailor.toString() !== req.user._id.toString()) {
        res.status(401).json({ message: 'User not authorized' });
        return;
      }

      await gig.deleteOne();
      res.json({ message: 'Gig removed' });
    } else {
      res.status(404).json({ message: 'Gig not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = { createGig, getGigs, getMyGigs, updateGig, deleteGig };
