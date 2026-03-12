const mongoose = require('mongoose');

const allocationHistorySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  allocatedAt: {
    type: Date,
    required: true
  },
  deallocatedAt: {
    type: Date
  },
  fare: {
    baseAmount: Number,
    extraCharges: Number,
    totalAmount: Number,
    isPaid: { type: Boolean, default: false },
    paidAt: Date,
    paymentMethod: String
  },
  conditionAtAllocation: {
    type: String,
    enum: ['excellent', 'good', 'fair', 'poor']
  },
  conditionAtReturn: {
    type: String,
    enum: ['excellent', 'good', 'fair', 'poor']
  },
  notes: String,
  meterReadingStart: Number,
  meterReadingEnd: Number
});

const bikeSchema = new mongoose.Schema({
  // Basic Info
  name: {
    type: String,
    required: [true, 'Please provide bike name'],
    trim: true
  },
  type: {
    type: String,
    required: [true, 'Please specify bike type'],
    enum: ['cycle', 'electric-cycle', 'scooter', 'motorcycle', 'sports-bike', 'cruiser']
  },
  brand: {
    type: String,
    required: [true, 'Please provide bike brand']
  },
  model: {
    type: String,
    required: [true, 'Please provide bike model']
  },
  year: {
    type: Number,
    required: [true, 'Please provide manufacturing year']
  },
  registrationNumber: {
    type: String,
    required: [true, 'Please provide registration/ID number'],
    unique: true
  },
  color: {
    type: String,
    required: true
  },

  // Specifications
  engineCC: {
    type: Number,
    default: 0 // 0 for cycles
  },
  fuelType: {
    type: String,
    enum: ['petrol', 'electric', 'none'],
    default: 'petrol'
  },
  transmission: {
    type: String,
    enum: ['manual', 'automatic', 'none'],
    default: 'manual'
  },
  mileage: {
    type: String, // e.g., "45 km/l" or "N/A for cycles"
    default: ''
  },

  // Images & Description
  images: [{
    type: String
  }],
  description: {
    type: String,
    default: ''
  },
  features: [{
    type: String
  }],

  // Pricing
  pricePerHour: {
    type: Number,
    required: [true, 'Please provide hourly rental price']
  },
  pricePerDay: {
    type: Number,
    required: [true, 'Please provide daily rental price']
  },
  securityDeposit: {
    type: Number,
    default: 0
  },

  // Current Status
  status: {
    type: String,
    enum: ['available', 'allocated', 'maintenance', 'reserved'],
    default: 'available'
  },
  condition: {
    type: String,
    enum: ['excellent', 'good', 'fair', 'poor', 'needs-repair'],
    default: 'good'
  },
  conditionNotes: {
    type: String,
    default: ''
  },

  // Current Allocation
  currentAllocation: {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    allocatedAt: Date,
    expectedReturn: Date,
    fare: {
      baseAmount: Number,
      advancePaid: { type: Number, default: 0 }
    },
    notes: String
  },

  // Allocation History
  allocationHistory: [allocationHistorySchema],

  // Location
  location: {
    area: {
      type: String,
      required: true
    },
    city: {
      type: String,
      required: true
    },
    fullAddress: String
  },

  // Maintenance
  lastServiceDate: Date,
  nextServiceDue: Date,
  odometerReading: {
    type: Number,
    default: 0
  },

  // Stats
  totalAllocations: {
    type: Number,
    default: 0
  },
  totalEarnings: {
    type: Number,
    default: 0
  },
  ratings: {
    average: { type: Number, default: 0 },
    count: { type: Number, default: 0 }
  },

  // Meta
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update timestamp on save
bikeSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Indexes
bikeSchema.index({ status: 1, type: 1 });
bikeSchema.index({ 'location.city': 1 });
bikeSchema.index({ registrationNumber: 1 });

module.exports = mongoose.model('Bike', bikeSchema);
