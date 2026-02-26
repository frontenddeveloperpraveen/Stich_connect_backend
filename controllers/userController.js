const User = require('../models/userModel');
const generateToken = require('../config/generateToken');

// @desc    Auth user & get token
// @route   POST /api/users/login
const authUser = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (user && (await user.matchPassword(password))) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      contact: user.contact,
      address: user.address,
      shopName: user.shopName,
      shopAddress: user.shopAddress,
      gstNo: user.gstNo,
      token: generateToken(user._id),
    });
  } else {
    res.status(401).json({ message: 'Invalid email or password' });
  }
};

// @desc    Register a new user
// @route   POST /api/users
const registerUser = async (req, res) => {
  try {
    const { name, email, password, role, shopName, shopAddress, address, contact, gstNo } = req.body;
    console.log('Register Request Body:', req.body);

    const userExists = await User.findOne({ email });

    if (userExists) {
      res.status(400).json({ message: 'User already exists' });
      return;
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
      shopName,
      shopAddress,
      address,
      contact,
      gstNo
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        contact: user.contact,
        address: user.address,
        shopName: user.shopName,
        shopAddress: user.shopAddress,
        gstNo: user.gstNo,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    console.error('Register User Error:', error);
    res.status(400).json({ message: error.message || 'Registration failed' });
  }
};

// @desc    Get all tailors
// @route   GET /api/users/tailors
const getTailors = async (req, res) => {
  const tailors = await User.find({ role: 'tailor' }).select('-password');
  res.json(tailors);
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user) {
    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;
    user.contact = req.body.contact || user.contact;
    user.address = req.body.address || user.address;
    
    if (user.role === 'tailor') {
      user.shopName = req.body.shopName || user.shopName;
      user.shopAddress = req.body.shopAddress || user.shopAddress;
      user.gstNo = req.body.gstNo || user.gstNo;
    }

    if (req.body.password) {
      user.password = req.body.password;
    }

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      contact: updatedUser.contact,
      address: updatedUser.address,
      shopName: updatedUser.shopName,
      shopAddress: updatedUser.shopAddress,
      gstNo: updatedUser.gstNo,
      token: generateToken(updatedUser._id),
    });
  } else {
    res.status(404).json({ message: 'User not found' });
  }
};

// @desc    Add to wishlist
// @route   POST /api/users/wishlist/:id
const addToWishlist = async (req, res) => {
  const user = await User.findById(req.user._id);
  if (user) {
    if (user.wishlist.includes(req.params.id)) {
        res.status(400).json({ message: 'Gig already in wishlist' });
        return;
    }
    user.wishlist.push(req.params.id);
    await user.save();
    res.json({ message: 'Added to wishlist' });
  } else {
    res.status(404).json({ message: 'User not found' });
  }
};

// @desc    Remove from wishlist
// @route   DELETE /api/users/wishlist/:id
const removeFromWishlist = async (req, res) => {
  const user = await User.findById(req.user._id);
  if (user) {
    user.wishlist = user.wishlist.filter(id => id.toString() !== req.params.id);
    await user.save();
    res.json({ message: 'Removed from wishlist' });
  } else {
    res.status(404).json({ message: 'User not found' });
  }
};

// @desc    Get user wishlist
// @route   GET /api/users/wishlist
const getWishlist = async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'wishlist',
    populate: { path: 'tailor', select: 'name shopName rating' }
  });
  if (user) {
    res.json(user.wishlist);
  } else {
    res.status(404).json({ message: 'User not found' });
  }
};

module.exports = { authUser, registerUser, getTailors, updateUserProfile, addToWishlist, removeFromWishlist, getWishlist };
