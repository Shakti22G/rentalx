const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Rental = require('../models/Rental');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

// @route   GET /api/users/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', protect, upload.single('profileImage'), async (req, res) => {
  try {
    const updateData = req.body;
    
    // Cloudinary returns full URL in file.path
    if (req.file) {
      updateData.profileImage = req.file.path;
    }

    // Parse address if it's a string
    if (typeof updateData.address === 'string') {
      updateData.address = JSON.parse(updateData.address);
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
        isVerified: user.isVerified,
        profileImage: user.profileImage,
        licenseNumber: user.licenseNumber,
        citizenshipNumber: user.citizenshipNumber,
        licenseImage: user.licenseImage,
        citizenshipImage: user.citizenshipImage
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/users/upload-documents
// @desc    Upload user documents (license, citizenship)
// @access  Private
router.post('/upload-documents', protect, upload.fields([
  { name: 'licenseImage', maxCount: 1 },
  { name: 'citizenshipImage', maxCount: 1 }
]), async (req, res) => {
  try {
    const updateData = {};

    const files = req.files || {};

    // Cloudinary returns full URL in file.path
    if (files.licenseImage && files.licenseImage[0]) {
      updateData.licenseImage = files.licenseImage[0].path;
    }
    if (files.citizenshipImage && files.citizenshipImage[0]) {
      updateData.citizenshipImage = files.citizenshipImage[0].path;
    }

    if (req.body.licenseNumber !== undefined) updateData.licenseNumber = req.body.licenseNumber;
    if (req.body.citizenshipNumber !== undefined) updateData.citizenshipNumber = req.body.citizenshipNumber;

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ message: 'No data provided to update' });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true }
    );

    res.json({
      success: true,
      message: 'Documents uploaded successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
        isVerified: user.isVerified,
        profileImage: user.profileImage,
        licenseNumber: user.licenseNumber,
        citizenshipNumber: user.citizenshipNumber,
        licenseImage: user.licenseImage,
        citizenshipImage: user.citizenshipImage
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/users/dashboard
// @desc    Get user dashboard data
// @access  Private
router.get('/dashboard', protect, async (req, res) => {
  try {
    const userId = req.user._id;

    // Get rental statistics
    const totalRentals = await Rental.countDocuments({ user: userId });
    const activeRentals = await Rental.countDocuments({ user: userId, status: 'active' });
    const completedRentals = await Rental.countDocuments({ user: userId, status: 'completed' });
    const pendingRentals = await Rental.countDocuments({ user: userId, status: 'pending' });

    // Get recent rentals
    const recentRentals = await Rental.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('bike', 'name type brand images');

    // Calculate total spent
    const spentResult = await Rental.aggregate([
      { $match: { user: userId, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$pricing.paidAmount' } } }
    ]);
    const totalSpent = spentResult.length > 0 ? spentResult[0].total : 0;

    res.json({
      success: true,
      dashboard: {
        stats: {
          totalRentals,
          activeRentals,
          completedRentals,
          pendingRentals,
          totalSpent
        },
        recentRentals
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
