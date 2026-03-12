const express = require('express');
const router = express.Router();
const Bike = require('../models/Bike');
const User = require('../models/User');
const Review = require('../models/Review');
const Rental = require('../models/Rental');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

// @route   GET /api/bikes
// @desc    Get all bikes with filters
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { type, status, city, minPrice, maxPrice, search, page = 1, limit = 12 } = req.query;

    let query = { isActive: true };

    if (type) query.type = type;
    if (status) query.status = status;
    if (city) query['location.city'] = new RegExp(city, 'i');
    
    if (minPrice || maxPrice) {
      query.pricePerDay = {};
      if (minPrice) query.pricePerDay.$gte = Number(minPrice);
      if (maxPrice) query.pricePerDay.$lte = Number(maxPrice);
    }

    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { brand: new RegExp(search, 'i') },
        { model: new RegExp(search, 'i') }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const bikes = await Bike.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('currentAllocation.user', 'name phone');

    const total = await Bike.countDocuments(query);

    res.json({
      success: true,
      count: bikes.length,
      total,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      bikes
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/bikes/:id
// @desc    Get single bike details
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const bike = await Bike.findById(req.params.id)
      .populate('currentAllocation.user', 'name email phone')
      .populate('allocationHistory.user', 'name phone');

    if (!bike) {
      return res.status(404).json({ message: 'Bike not found' });
    }

    res.json({ success: true, bike });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/bikes
// @desc    Add new bike (Admin)
// @access  Private/Admin
router.post('/', protect, adminOnly, upload.array('images', 5), async (req, res) => {
  try {
    const bikeData = { ...req.body };

    // Parse nested objects
    if (req.body.location) {
      bikeData.location = typeof req.body.location === 'string' 
        ? JSON.parse(req.body.location) 
        : req.body.location;
    }

    if (req.body.features) {
      bikeData.features = typeof req.body.features === 'string'
        ? JSON.parse(req.body.features)
        : req.body.features;
    }

    // Always derive images from uploaded files — never trust req.body.images
    // (req.body.images can be a corrupted/stringified value)
    bikeData.images = (req.files && req.files.length > 0)
      ? req.files.map(file => file.path)
      : [];

    const bike = await Bike.create(bikeData);

    res.status(201).json({
      success: true,
      message: 'Bike added successfully',
      bike
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/bikes/:id
// @desc    Update bike (Admin)
// @access  Private/Admin
router.put('/:id', protect, adminOnly, upload.array('images', 5), async (req, res) => {
  try {
    const bike = await Bike.findById(req.params.id);
    if (!bike) {
      return res.status(404).json({ message: 'Bike not found' });
    }

    const updateData = { ...req.body };

    // Parse nested objects
    if (req.body.location) {
      updateData.location = typeof req.body.location === 'string'
        ? JSON.parse(req.body.location)
        : req.body.location;
    }

    if (req.body.features) {
      updateData.features = typeof req.body.features === 'string'
        ? JSON.parse(req.body.features)
        : req.body.features;
    }

    // Handle images - Cloudinary returns full URL in file.path
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(file => file.path);
      const existingImages = req.body.existingImages 
        ? JSON.parse(req.body.existingImages) 
        : bike.images;
      updateData.images = [...existingImages, ...newImages];
    }

    const updatedBike = await Bike.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Bike updated successfully',
      bike: updatedBike
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/bikes/:id
// @desc    Delete bike (soft delete)
// @access  Private/Admin
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const bike = await Bike.findById(req.params.id);
    if (!bike) {
      return res.status(404).json({ message: 'Bike not found' });
    }

    if (bike.status === 'allocated') {
      return res.status(400).json({ message: 'Cannot delete an allocated bike. Deallocate first.' });
    }

    bike.isActive = false;
    await bike.save();

    res.json({ success: true, message: 'Bike deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/bikes/:id/allocate
// @desc    Allocate bike to a user
// @access  Private/Admin
router.post('/:id/allocate', protect, adminOnly, async (req, res) => {
  try {
    const { userId, expectedReturn, fare, notes } = req.body;

    const bike = await Bike.findById(req.params.id);
    if (!bike) {
      return res.status(404).json({ message: 'Bike not found' });
    }

    if (bike.status === 'allocated') {
      return res.status(400).json({ message: 'Bike is already allocated' });
    }

    if (bike.status === 'maintenance') {
      return res.status(400).json({ message: 'Bike is under maintenance' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Set current allocation
    bike.currentAllocation = {
      user: userId,
      allocatedAt: new Date(),
      expectedReturn: expectedReturn ? new Date(expectedReturn) : null,
      fare: {
        baseAmount: fare?.baseAmount || bike.pricePerDay,
        advancePaid: fare?.advancePaid || 0
      },
      notes
    };
    bike.status = 'allocated';

    await bike.save();

    // Create a Rental document
    await Rental.create({
      user: userId,
      bike: bike._id,
      startDate: new Date(),
      endDate: expectedReturn ? new Date(expectedReturn) : new Date(Date.now() + 24 * 60 * 60 * 1000),
      pricing: {
        basePrice: fare?.baseAmount || bike.pricePerDay,
        totalPrice: fare?.baseAmount || bike.pricePerDay,
        paidAmount: fare?.advancePaid || 0,
        dueAmount: (fare?.baseAmount || bike.pricePerDay) - (fare?.advancePaid || 0)
      },
      status: 'active',
      notes: notes || ''
    });

    const populatedBike = await Bike.findById(bike._id)
      .populate('currentAllocation.user', 'name email phone');

    res.json({
      success: true,
      message: `Bike allocated to ${user.name}`,
      bike: populatedBike
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/bikes/:id/deallocate
// @desc    Deallocate bike from user
// @access  Private/Admin
router.post('/:id/deallocate', protect, adminOnly, async (req, res) => {
  try {
    const { 
      conditionAtReturn, 
      extraCharges = 0, 
      notes, 
      meterReadingEnd,
      paymentMethod,
      isPaid = false 
    } = req.body;

    const bike = await Bike.findById(req.params.id);
    if (!bike) {
      return res.status(404).json({ message: 'Bike not found' });
    }

    if (bike.status !== 'allocated' || !bike.currentAllocation?.user) {
      return res.status(400).json({ message: 'Bike is not currently allocated' });
    }

    // Calculate fare
    const allocatedAt = new Date(bike.currentAllocation.allocatedAt);
    const deallocatedAt = new Date();
    const hoursUsed = Math.ceil((deallocatedAt - allocatedAt) / (1000 * 60 * 60));
    const daysUsed = Math.ceil(hoursUsed / 24);
    
    const baseAmount = daysUsed * bike.pricePerDay;
    const totalAmount = baseAmount + extraCharges;
    const advancePaid = bike.currentAllocation.fare?.advancePaid || 0;
    const balanceDue = totalAmount - advancePaid;

    // Create allocation history entry
    const historyEntry = {
      user: bike.currentAllocation.user,
      allocatedAt: bike.currentAllocation.allocatedAt,
      deallocatedAt,
      fare: {
        baseAmount,
        extraCharges,
        totalAmount,
        isPaid,
        paidAt: isPaid ? new Date() : null,
        paymentMethod
      },
      conditionAtAllocation: bike.condition,
      conditionAtReturn: conditionAtReturn || bike.condition,
      notes: notes || bike.currentAllocation.notes,
      meterReadingStart: bike.odometerReading,
      meterReadingEnd: meterReadingEnd || bike.odometerReading
    };

    // Update bike
    bike.allocationHistory.push(historyEntry);
    bike.currentAllocation = undefined;
    bike.status = 'available';
    bike.condition = conditionAtReturn || bike.condition;
    bike.totalAllocations += 1;
    bike.totalEarnings += (isPaid ? totalAmount : advancePaid);
    if (meterReadingEnd) bike.odometerReading = meterReadingEnd;

    await bike.save();

    // Update the matching active Rental document
    await Rental.findOneAndUpdate(
      { bike: bike._id, user: historyEntry.user, status: 'active' },
      {
        status: 'completed',
        actualReturnDate: deallocatedAt,
        'pricing.totalPrice': totalAmount,
        'pricing.paidAmount': isPaid ? totalAmount : advancePaid,
        'pricing.dueAmount': isPaid ? 0 : balanceDue,
        'payment.method': paymentMethod || 'cash',
        'payment.status': isPaid ? 'completed' : (advancePaid > 0 ? 'partial' : 'pending'),
        'vehicleConditionAtReturn.condition': conditionAtReturn || bike.condition,
        'vehicleConditionAtReturn.mileage': meterReadingEnd || bike.odometerReading,
        updatedAt: new Date()
      }
    );

    res.json({
      success: true,
      message: 'Bike deallocated successfully',
      summary: {
        hoursUsed,
        daysUsed,
        baseAmount,
        extraCharges,
        totalAmount,
        advancePaid,
        balanceDue,
        isPaid
      },
      bike
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/bikes/:id/status
// @desc    Update bike status
// @access  Private/Admin
router.put('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status, conditionNotes } = req.body;

    const bike = await Bike.findById(req.params.id);
    if (!bike) {
      return res.status(404).json({ message: 'Bike not found' });
    }

    if (bike.status === 'allocated' && status !== 'allocated') {
      return res.status(400).json({ message: 'Deallocate the bike first before changing status' });
    }

    bike.status = status;
    if (conditionNotes) bike.conditionNotes = conditionNotes;

    await bike.save();

    res.json({
      success: true,
      message: 'Status updated',
      bike
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/bikes/:id/history
// @desc    Get bike allocation history
// @access  Private/Admin
router.get('/:id/history', protect, adminOnly, async (req, res) => {
  try {
    const bike = await Bike.findById(req.params.id)
      .populate('allocationHistory.user', 'name phone email')
      .select('name registrationNumber allocationHistory totalAllocations totalEarnings');

    if (!bike) {
      return res.status(404).json({ message: 'Bike not found' });
    }

    res.json({
      success: true,
      history: bike.allocationHistory.reverse(),
      stats: {
        totalAllocations: bike.totalAllocations,
        totalEarnings: bike.totalEarnings
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/bikes/stats/overview
// @desc    Get bikes overview stats
// @access  Private/Admin
router.get('/stats/overview', protect, adminOnly, async (req, res) => {
  try {
    const totalBikes = await Bike.countDocuments({ isActive: true });
    const available = await Bike.countDocuments({ isActive: true, status: 'available' });
    const allocated = await Bike.countDocuments({ isActive: true, status: 'allocated' });
    const maintenance = await Bike.countDocuments({ isActive: true, status: 'maintenance' });

    const byType = await Bike.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);

    const totalEarnings = await Bike.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: null, total: { $sum: '$totalEarnings' } } }
    ]);

    const currentAllocations = await Bike.find({ status: 'allocated' })
      .populate('currentAllocation.user', 'name phone')
      .select('name registrationNumber currentAllocation type');

    res.json({
      success: true,
      stats: {
        total: totalBikes,
        available,
        allocated,
        maintenance,
        byType,
        totalEarnings: totalEarnings[0]?.total || 0
      },
      currentAllocations
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/bikes/:id/reviews
// @desc    Get all reviews for a bike
// @access  Public
router.get('/:id/reviews', async (req, res) => {
  try {
    const reviews = await Review.find({ bike: req.params.id })
      .populate('user', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, reviews });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/bikes/:id/reviews
// @desc    Add a review for a bike
// @access  Private
router.post('/:id/reviews', protect, async (req, res) => {
  try {
    const { rating, comment } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    const bike = await Bike.findById(req.params.id);
    if (!bike) {
      return res.status(404).json({ message: 'Bike not found' });
    }

    const existing = await Review.findOne({ user: req.user._id, bike: req.params.id });
    if (existing) {
      return res.status(400).json({ message: 'You have already reviewed this bike' });
    }

    const review = await Review.create({
      user: req.user._id,
      bike: req.params.id,
      rating,
      comment
    });

    await review.populate('user', 'name');

    res.status(201).json({ success: true, review });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/bikes/:id/reviews/:reviewId
// @desc    Delete a review (owner or admin)
// @access  Private
router.delete('/:id/reviews/:reviewId', protect, async (req, res) => {
  try {
    const review = await Review.findById(req.params.reviewId);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    const isOwner = review.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Not authorised to delete this review' });
    }

    await Review.findOneAndDelete({ _id: req.params.reviewId });

    res.json({ success: true, message: 'Review deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
