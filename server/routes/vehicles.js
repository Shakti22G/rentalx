const express = require('express');
const router = express.Router();
const Vehicle = require('../models/Vehicle');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

// @route   GET /api/vehicles
// @desc    Get all vehicles with filters
// @access  Public
router.get('/', async (req, res) => {
  try {
    const {
      type,
      city,
      district,
      minPrice,
      maxPrice,
      availability,
      withDriver,
      transmission,
      fuelType,
      seatingCapacity,
      condition,
      search,
      sort,
      page = 1,
      limit = 12
    } = req.query;

    // Build query
    let query = { isActive: true };

    if (type) query.type = type;
    if (city) query['location.city'] = new RegExp(city, 'i');
    if (district) query['location.district'] = new RegExp(district, 'i');
    if (availability) query.availability = availability;
    if (withDriver === 'true') query.driverAvailable = true;
    if (transmission) query.transmission = transmission;
    if (fuelType) query.fuelType = fuelType;
    if (seatingCapacity) query.seatingCapacity = { $gte: parseInt(seatingCapacity) };
    if (condition) query.condition = condition;

    if (minPrice || maxPrice) {
      query.pricePerDay = {};
      if (minPrice) query.pricePerDay.$gte = parseInt(minPrice);
      if (maxPrice) query.pricePerDay.$lte = parseInt(maxPrice);
    }

    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { brand: new RegExp(search, 'i') },
        { model: new RegExp(search, 'i') }
      ];
    }

    // Sort options
    let sortOption = { createdAt: -1 };
    if (sort === 'price-low') sortOption = { pricePerDay: 1 };
    if (sort === 'price-high') sortOption = { pricePerDay: -1 };
    if (sort === 'rating') sortOption = { 'ratings.average': -1 };
    if (sort === 'popular') sortOption = { totalRentals: -1 };

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const vehicles = await Vehicle.find(query)
      .sort(sortOption)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('owner', 'name email phone')
      .populate('assignedDriver', 'name phone');

    const total = await Vehicle.countDocuments(query);

    res.json({
      success: true,
      count: vehicles.length,
      total,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      vehicles
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/vehicles/types
// @desc    Get vehicle types with counts
// @access  Public
router.get('/types', async (req, res) => {
  try {
    const types = await Vehicle.aggregate([
      { $match: { isActive: true, availability: 'available' } },
      { $group: { _id: '$type', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({ success: true, types });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/vehicles/locations
// @desc    Get available locations
// @access  Public
router.get('/locations', async (req, res) => {
  try {
    const locations = await Vehicle.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: { city: '$location.city', district: '$location.district' }, count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({ success: true, locations });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/vehicles/:id
// @desc    Get single vehicle
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id)
      .populate('owner', 'name email phone')
      .populate('assignedDriver', 'name phone profileImage');

    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    res.json({ success: true, vehicle });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/vehicles
// @desc    Create a new vehicle (Admin)
// @access  Private/Admin
router.post('/', protect, adminOnly, upload.array('vehicleImages', 10), async (req, res) => {
  try {
    const vehicleData = JSON.parse(req.body.vehicleData);

    // Add image paths - Cloudinary returns full URL in file.path
    if (req.files && req.files.length > 0) {
      vehicleData.images = req.files.map(file => file.path);
    }

    const vehicle = await Vehicle.create(vehicleData);

    res.status(201).json({
      success: true,
      message: 'Vehicle added successfully',
      vehicle
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/vehicles/:id
// @desc    Update a vehicle (Admin)
// @access  Private/Admin
router.put('/:id', protect, adminOnly, upload.array('vehicleImages', 10), async (req, res) => {
  try {
    let vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    const updateData = req.body.vehicleData ? JSON.parse(req.body.vehicleData) : req.body;

    // Add new images if uploaded - Cloudinary returns full URL in file.path
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(file => file.path);
      updateData.images = [...(vehicle.images || []), ...newImages];
    }

    vehicle = await Vehicle.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    });

    res.json({
      success: true,
      message: 'Vehicle updated successfully',
      vehicle
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/vehicles/:id
// @desc    Delete a vehicle (Admin)
// @access  Private/Admin
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    // Soft delete
    vehicle.isActive = false;
    await vehicle.save();

    res.json({
      success: true,
      message: 'Vehicle deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/vehicles/:id/availability
// @desc    Update vehicle availability (Admin)
// @access  Private/Admin
router.put('/:id/availability', protect, adminOnly, async (req, res) => {
  try {
    const { availability } = req.body;
    const vehicle = await Vehicle.findByIdAndUpdate(
      req.params.id,
      { availability },
      { new: true }
    );

    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    res.json({
      success: true,
      message: 'Availability updated',
      vehicle
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
