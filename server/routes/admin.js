const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Bike = require('../models/Bike');
const { protect, adminOnly } = require('../middleware/auth');

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard data
// @access  Private/Admin
router.get('/dashboard', protect, adminOnly, async (req, res) => {
  try {
    // User statistics
    const totalUsers = await User.countDocuments({ role: 'user' });
    const verifiedUsers = await User.countDocuments({ role: 'user', isVerified: true });

    // Bike statistics
    const totalBikes = await Bike.countDocuments({});
    const availableBikes = await Bike.countDocuments({ status: 'available' });
    const allocatedBikes = await Bike.countDocuments({ status: 'allocated' });
    const maintenanceBikes = await Bike.countDocuments({ status: 'maintenance' });

    // Bike type breakdown
    const bikesByType = await Bike.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Revenue calculation
    const revenueResult = await Bike.aggregate([
      { $group: { _id: null, total: { $sum: '$totalEarnings' } } }
    ]);
    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

    // Payment stats from allocationHistory
    const now = new Date();
    const firstDayThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const firstDayLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastDayLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    // Flatten all allocationHistory
    const allHistoryDocs = await Bike.find({}, 'allocationHistory');
    let allHistory = [];
    allHistoryDocs.forEach(bike => {
      bike.allocationHistory.forEach(h => {
        if (h.fare && h.fare.totalAmount) {
          allHistory.push(h);
        }
      });
    });

    // Total paid revenue
    const paidHistory = allHistory.filter(h => h.fare.isPaid);
    const totalPaid = paidHistory.reduce((sum, h) => sum + (h.fare.totalAmount || 0), 0);

    // This month
    const thisMonthPaid = paidHistory.filter(h => h.fare.paidAt && new Date(h.fare.paidAt) >= firstDayThisMonth)
      .reduce((sum, h) => sum + (h.fare.totalAmount || 0), 0);

    // Last month
    const lastMonthPaid = paidHistory.filter(h => h.fare.paidAt && new Date(h.fare.paidAt) >= firstDayLastMonth && new Date(h.fare.paidAt) <= lastDayLastMonth)
      .reduce((sum, h) => sum + (h.fare.totalAmount || 0), 0);

    // Payment method breakdown
    const paymentMethods = {};
    paidHistory.forEach(h => {
      const method = h.fare.paymentMethod || 'other';
      paymentMethods[method] = (paymentMethods[method] || 0) + (h.fare.totalAmount || 0);
    });

    // Total allocations
    const totalAllocations = await Bike.aggregate([
      { $group: { _id: null, total: { $sum: '$totalAllocations' } } }
    ]);

    // Currently allocated bikes
    const currentAllocations = await Bike.find({ status: 'allocated' })
      .populate('currentAllocation.user', 'name phone email')
      .select('name registrationNumber type currentAllocation pricePerDay')
      .sort({ 'currentAllocation.allocatedAt': -1 });

    // Recent allocation history (last 10)
    const bikesWithHistory = await Bike.find({ 'allocationHistory.0': { $exists: true } })
      .populate('allocationHistory.user', 'name phone')
      .select('name allocationHistory')
      .limit(5);

    let recentHistory = [];
    bikesWithHistory.forEach(bike => {
      bike.allocationHistory.slice(-3).forEach(h => {
        recentHistory.push({
          bikeName: bike.name,
          bikeId: bike._id,
          ...h.toObject()
        });
      });
    });
    recentHistory = recentHistory
      .sort((a, b) => new Date(b.deallocatedAt || b.allocatedAt) - new Date(a.deallocatedAt || a.allocatedAt))
      .slice(0, 10);

    // Recent users
    const recentUsers = await User.find({ role: 'user' })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name email phone createdAt isVerified');

    res.json({
      success: true,
      dashboard: {
        users: {
          total: totalUsers,
          verified: verifiedUsers
        },
        bikes: {
          total: totalBikes,
          available: availableBikes,
          allocated: allocatedBikes,
          maintenance: maintenanceBikes,
          byType: bikesByType
        },
        stats: {
          totalAllocations: totalAllocations[0]?.total || 0,
          totalRevenue,
          payments: {
            totalPaid,
            thisMonthPaid,
            lastMonthPaid,
            paymentMethods
          }
        },
        currentAllocations,
        recentHistory,
        recentUsers
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/admin/users
// @desc    Get all users
// @access  Private/Admin
router.get('/users', protect, adminOnly, async (req, res) => {
  try {
    const { search, page = 1, limit = 20, isVerified } = req.query;

    let query = { role: 'user' };
    if (isVerified !== undefined) query.isVerified = isVerified === 'true';
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
        { phone: new RegExp(search, 'i') }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      count: users.length,
      total,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      users
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PATCH /api/admin/users/:id
// @desc    Update user verification or active status
// @access  Private/Admin
router.patch('/users/:id', protect, adminOnly, async (req, res) => {
  try {
    const { isVerified, isActive, role } = req.body;

    const updateData = {};
    if (isVerified !== undefined) updateData.isVerified = isVerified;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (role !== undefined) {
      const allowedRoles = ['user', 'admin', 'driver'];
      if (!allowedRoles.includes(role)) {
        return res.status(400).json({ message: 'Invalid role' });
      }
      updateData.role = role;
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      success: true,
      message: 'User updated successfully',
      user
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/admin/allocations
// @desc    Get all current allocations
// @access  Private/Admin
router.get('/allocations', protect, adminOnly, async (req, res) => {
  try {
    const allocations = await Bike.find({ status: 'allocated' })
      .populate('currentAllocation.user', 'name email phone')
      .select('name registrationNumber type currentAllocation pricePerDay location')
      .sort({ 'currentAllocation.allocatedAt': -1 });

    res.json({
      success: true,
      count: allocations.length,
      allocations
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/admin/history
// @desc    Get all allocation history
// @access  Private/Admin
router.get('/history', protect, adminOnly, async (req, res) => {
  try {
    const { page = 1, limit = 20, isPaid, bikeId } = req.query;

    let matchQuery = { 'allocationHistory.0': { $exists: true } };
    if (bikeId) matchQuery._id = bikeId;

    const bikes = await Bike.find(matchQuery)
      .populate('allocationHistory.user', 'name phone email')
      .select('name registrationNumber allocationHistory');

    let allHistory = [];
    bikes.forEach(bike => {
      bike.allocationHistory.forEach(h => {
        if (isPaid !== undefined && h.fare?.isPaid !== (isPaid === 'true')) return;

        allHistory.push({
          bikeId: bike._id,
          bikeName: bike.name,
          registrationNumber: bike.registrationNumber,
          ...h.toObject()
        });
      });
    });

    // Sort by most recent
    allHistory.sort((a, b) => new Date(b.deallocatedAt || b.allocatedAt) - new Date(a.deallocatedAt || a.allocatedAt));

    // Paginate
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const paginated = allHistory.slice(skip, skip + parseInt(limit));

    res.json({
      success: true,
      total: allHistory.length,
      totalPages: Math.ceil(allHistory.length / parseInt(limit)),
      currentPage: parseInt(page),
      history: paginated
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/admin/seed
// @desc    Seed initial data
// @access  Public (first time setup)
router.post('/seed', async (req, res) => {
  try {
    // Check if admin exists
    const existingAdmin = await User.findOne({ role: 'admin' });
    if (existingAdmin) {
      return res.status(400).json({ message: 'Admin already exists. Seeding not allowed.' });
    }

    // Create admin user
    const admin = await User.create({
      name: 'RentalX Admin',
      email: 'admin@rentalx.com',
      password: 'admin123',
      phone: '9841234567',
      role: 'admin',
      isVerified: true,
      address: {
        street: 'Putalisadak',
        city: 'Kathmandu',
        district: 'Kathmandu',
        province: 'Bagmati'
      }
    });

    // Create sample bikes
    const sampleBikes = [
      {
        name: 'Hero Splendor Plus',
        type: 'motorcycle',
        brand: 'Hero',
        model: 'Splendor Plus',
        year: 2023,
        registrationNumber: 'BA 1 PA 2023',
        color: 'Black',
        engineCC: 100,
        fuelType: 'petrol',
        transmission: 'manual',
        mileage: '65 km/l',
        features: ['Self Start', 'Alloy Wheels', 'LED Headlight', 'USB Charging'],
        description: 'Most trusted and fuel-efficient motorcycle in Nepal. Perfect for daily commute.',
        pricePerHour: 100,
        pricePerDay: 800,
        securityDeposit: 2000,
        condition: 'excellent',
        location: { area: 'New Baneshwor', city: 'Kathmandu', fullAddress: 'Near Baneshwor Chowk' }
      },
      {
        name: 'Honda Dio',
        type: 'scooter',
        brand: 'Honda',
        model: 'Dio Sports',
        year: 2023,
        registrationNumber: 'BA 2 PA 3456',
        color: 'Red',
        engineCC: 110,
        fuelType: 'petrol',
        transmission: 'automatic',
        mileage: '45 km/l',
        features: ['Self Start', 'Mobile Charging', 'Boot Space', 'Tubeless Tires'],
        description: 'Sporty and stylish scooter. Great for city rides with excellent pickup.',
        pricePerHour: 120,
        pricePerDay: 900,
        securityDeposit: 2500,
        condition: 'excellent',
        location: { area: 'Thamel', city: 'Kathmandu', fullAddress: 'Near Thamel Chowk' }
      },
      {
        name: 'Bajaj Pulsar NS200',
        type: 'sports-bike',
        brand: 'Bajaj',
        model: 'Pulsar NS200',
        year: 2022,
        registrationNumber: 'BA 3 PA 7890',
        color: 'Blue',
        engineCC: 200,
        fuelType: 'petrol',
        transmission: 'manual',
        mileage: '35 km/l',
        features: ['ABS', 'Digital Console', 'Projector Headlight', 'Perimeter Frame'],
        description: 'Powerful sports bike with aggressive styling. Perfect for adventure lovers.',
        pricePerHour: 200,
        pricePerDay: 1500,
        securityDeposit: 5000,
        condition: 'good',
        location: { area: 'Lazimpat', city: 'Kathmandu', fullAddress: 'Near British Embassy' }
      },
      {
        name: 'Royal Enfield Classic 350',
        type: 'cruiser',
        brand: 'Royal Enfield',
        model: 'Classic 350',
        year: 2023,
        registrationNumber: 'BA 4 PA 1111',
        color: 'Chrome',
        engineCC: 350,
        fuelType: 'petrol',
        transmission: 'manual',
        mileage: '30 km/l',
        features: ['Retro Design', 'Comfortable Seat', 'Single Channel ABS', 'Long Range'],
        description: 'Classic bullet bike with thumping sound. Ideal for long rides and touring.',
        pricePerHour: 300,
        pricePerDay: 2000,
        securityDeposit: 10000,
        condition: 'excellent',
        location: { area: 'Lakeside', city: 'Pokhara', fullAddress: 'Near Fewa Lake' }
      },
      {
        name: 'Hero Sprint Pro',
        type: 'cycle',
        brand: 'Hero',
        model: 'Sprint Pro 26T',
        year: 2024,
        registrationNumber: 'CYCLE-001',
        color: 'Blue',
        engineCC: 0,
        fuelType: 'none',
        transmission: 'none',
        mileage: 'N/A',
        features: ['21 Speed Gears', 'Front Suspension', 'Disc Brake', 'Alloy Rims'],
        description: 'Perfect mountain bike for exercise and short trips around the city.',
        pricePerHour: 50,
        pricePerDay: 300,
        securityDeposit: 1000,
        condition: 'excellent',
        location: { area: 'Baluwatar', city: 'Kathmandu', fullAddress: 'Near Baluwatar Park' }
      },
      {
        name: 'Honda Activa 6G',
        type: 'scooter',
        brand: 'Honda',
        model: 'Activa 6G',
        year: 2023,
        registrationNumber: 'BA 5 PA 2222',
        color: 'White',
        engineCC: 110,
        fuelType: 'petrol',
        transmission: 'automatic',
        mileage: '50 km/l',
        features: ['Silent Start', 'LED Headlight', 'External Fuel Lid', 'Integrated Headlight'],
        description: 'Most popular scooter in Nepal. Reliable and comfortable for family use.',
        pricePerHour: 100,
        pricePerDay: 800,
        securityDeposit: 2000,
        condition: 'good',
        location: { area: 'Durbarmarg', city: 'Kathmandu', fullAddress: 'Near Narayanhiti' }
      },
      {
        name: 'TVS Apache RTR 160',
        type: 'motorcycle',
        brand: 'TVS',
        model: 'Apache RTR 160 4V',
        year: 2023,
        registrationNumber: 'BA 6 PA 3333',
        color: 'Black',
        engineCC: 160,
        fuelType: 'petrol',
        transmission: 'manual',
        mileage: '45 km/l',
        features: ['Dual Channel ABS', 'SmartXonnect', 'LED Tail Light', 'Radial Tires'],
        description: 'Racing-inspired motorcycle with excellent performance and smart features.',
        pricePerHour: 150,
        pricePerDay: 1200,
        securityDeposit: 3500,
        condition: 'excellent',
        location: { area: 'Bhaktapur Durbar', city: 'Bhaktapur', fullAddress: 'Near Nyatapola Temple' }
      },
      {
        name: 'Yadea G5',
        type: 'electric-cycle',
        brand: 'Yadea',
        model: 'G5 Electric',
        year: 2024,
        registrationNumber: 'E-BIKE-001',
        color: 'Green',
        engineCC: 0,
        fuelType: 'electric',
        transmission: 'automatic',
        mileage: '60 km/charge',
        features: ['Lithium Battery', 'Regenerative Braking', 'LED Display', 'USB Charger'],
        description: 'Eco-friendly electric bike. No fuel cost, perfect for daily commute.',
        pricePerHour: 80,
        pricePerDay: 500,
        securityDeposit: 3000,
        condition: 'excellent',
        location: { area: 'Patan', city: 'Lalitpur', fullAddress: 'Near Patan Durbar Square' }
      }
    ];

    await Bike.insertMany(sampleBikes);

    res.status(201).json({
      success: true,
      message: 'Seed data created successfully',
      admin: {
        email: admin.email,
        password: 'admin123'
      },
      bikesAdded: sampleBikes.length
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;