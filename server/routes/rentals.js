const express = require('express');
const router = express.Router();
const Rental = require('../models/Rental');
const Vehicle = require('../models/Vehicle');
const { protect, adminOnly, verifiedOnly } = require('../middleware/auth');

// @route   GET /api/rentals
// @desc    Get user's rentals
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    let query = { user: req.user._id };
    if (status) query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const rentals = await Rental.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('vehicle', 'name type brand model images pricePerDay')
      .populate('driver', 'name phone profileImage');

    const total = await Rental.countDocuments(query);

    res.json({
      success: true,
      count: rentals.length,
      total,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      rentals
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/rentals/:id
// @desc    Get single rental
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const rental = await Rental.findById(req.params.id)
      .populate('vehicle')
      .populate('user', 'name email phone address')
      .populate('driver', 'name phone profileImage');

    if (!rental) {
      return res.status(404).json({ message: 'Rental not found' });
    }

    // Check ownership or admin
    if (rental.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json({ success: true, rental });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/rentals
// @desc    Create a new rental
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const {
      vehicleId,
      startDate,
      endDate,
      withDriver,
      pickupLocation,
      dropoffLocation,
      paymentMethod,
      notes
    } = req.body;

    // Check vehicle availability
    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    if (vehicle.availability !== 'available') {
      return res.status(400).json({ message: 'Vehicle is not available for rental' });
    }

    // Check if driver is requested but not available
    if (withDriver && !vehicle.driverAvailable) {
      return res.status(400).json({ message: 'Driver not available for this vehicle' });
    }

    // Calculate rental duration and pricing
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 1) {
      return res.status(400).json({ message: 'Minimum rental duration is 1 day' });
    }

    // Calculate pricing
    const basePrice = vehicle.pricePerDay * diffDays;
    const driverFee = withDriver ? (vehicle.priceWithDriver * diffDays) : 0;
    const insuranceFee = Math.round(basePrice * 0.05); // 5% insurance fee
    const tax = Math.round((basePrice + driverFee + insuranceFee) * 0.13); // 13% VAT Nepal
    const totalPrice = basePrice + driverFee + insuranceFee + tax;

    // Create rental
    const rental = await Rental.create({
      user: req.user._id,
      vehicle: vehicleId,
      driver: withDriver ? vehicle.assignedDriver : null,
      withDriver,
      startDate: start,
      endDate: end,
      pickupLocation: pickupLocation || {
        address: vehicle.location.address,
        city: vehicle.location.city,
        district: vehicle.location.district
      },
      dropoffLocation: dropoffLocation || {
        address: vehicle.location.address,
        city: vehicle.location.city,
        district: vehicle.location.district
      },
      pricing: {
        basePrice,
        driverFee,
        insuranceFee,
        tax,
        totalPrice,
        paidAmount: 0,
        dueAmount: totalPrice
      },
      payment: {
        method: paymentMethod || 'cash',
        status: 'pending'
      },
      notes
    });

    // Update vehicle availability
    vehicle.availability = 'rented';
    await vehicle.save();

    const populatedRental = await Rental.findById(rental._id)
      .populate('vehicle', 'name type brand model images')
      .populate('driver', 'name phone');

    res.status(201).json({
      success: true,
      message: 'Rental created successfully',
      rental: populatedRental
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/rentals/:id/cancel
// @desc    Cancel a rental
// @access  Private
router.put('/:id/cancel', protect, async (req, res) => {
  try {
    const rental = await Rental.findById(req.params.id);

    if (!rental) {
      return res.status(404).json({ message: 'Rental not found' });
    }

    // Check ownership
    if (rental.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Check if can be cancelled
    if (['completed', 'cancelled', 'active'].includes(rental.status)) {
      return res.status(400).json({ message: 'Cannot cancel this rental' });
    }

    rental.status = 'cancelled';
    rental.cancellationReason = req.body.reason || 'Cancelled by user';
    await rental.save();

    // Update vehicle availability
    await Vehicle.findByIdAndUpdate(rental.vehicle, { availability: 'available' });

    res.json({
      success: true,
      message: 'Rental cancelled successfully',
      rental
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/rentals/:id/review
// @desc    Add review to completed rental
// @access  Private
router.post('/:id/review', protect, async (req, res) => {
  try {
    const { score, review } = req.body;
    const rental = await Rental.findById(req.params.id);

    if (!rental) {
      return res.status(404).json({ message: 'Rental not found' });
    }

    if (rental.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (rental.status !== 'completed') {
      return res.status(400).json({ message: 'Can only review completed rentals' });
    }

    if (rental.rating && rental.rating.score) {
      return res.status(400).json({ message: 'Already reviewed' });
    }

    rental.rating = {
      score,
      review,
      createdAt: new Date()
    };
    await rental.save();

    // Update vehicle rating
    const vehicle = await Vehicle.findById(rental.vehicle);
    const newCount = vehicle.ratings.count + 1;
    const newAverage = ((vehicle.ratings.average * vehicle.ratings.count) + score) / newCount;
    
    vehicle.ratings.count = newCount;
    vehicle.ratings.average = Math.round(newAverage * 10) / 10;
    await vehicle.save();

    res.json({
      success: true,
      message: 'Review submitted successfully',
      rental
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/rentals/check-availability/:vehicleId
// @desc    Check vehicle availability for dates
// @access  Public
router.get('/check-availability/:vehicleId', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const vehicleId = req.params.vehicleId;

    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    // Find conflicting rentals
    const conflictingRentals = await Rental.find({
      vehicle: vehicleId,
      status: { $in: ['pending', 'confirmed', 'active'] },
      $or: [
        {
          startDate: { $lte: new Date(endDate) },
          endDate: { $gte: new Date(startDate) }
        }
      ]
    });

    res.json({
      success: true,
      available: conflictingRentals.length === 0,
      conflictingDates: conflictingRentals.map(r => ({
        startDate: r.startDate,
        endDate: r.endDate
      }))
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
