const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide vehicle name'],
    trim: true
  },
  type: {
    type: String,
    required: [true, 'Please specify vehicle type'],
    enum: ['cycle', 'scooter', 'motorcycle', 'car', 'suv', 'van', 'pickup', 'truck', 'bus', 'tempo']
  },
  brand: {
    type: String,
    required: [true, 'Please provide vehicle brand']
  },
  model: {
    type: String,
    required: [true, 'Please provide vehicle model']
  },
  year: {
    type: Number,
    required: [true, 'Please provide manufacturing year']
  },
  registrationNumber: {
    type: String,
    required: [true, 'Please provide registration number'],
    unique: true
  },
  color: {
    type: String,
    required: true
  },
  fuelType: {
    type: String,
    enum: ['petrol', 'diesel', 'electric', 'hybrid', 'none'],
    default: 'petrol'
  },
  transmission: {
    type: String,
    enum: ['manual', 'automatic', 'none'],
    default: 'manual'
  },
  seatingCapacity: {
    type: Number,
    required: true,
    min: 1
  },
  features: [{
    type: String
  }],
  images: [{
    type: String
  }],
  pricePerHour: {
    type: Number,
    required: [true, 'Please provide hourly rental price']
  },
  pricePerDay: {
    type: Number,
    required: [true, 'Please provide daily rental price']
  },
  priceWithDriver: {
    type: Number,
    default: 0
  },
  driverAvailable: {
    type: Boolean,
    default: false
  },
  condition: {
    type: String,
    enum: ['excellent', 'good', 'fair', 'needs-maintenance'],
    default: 'good'
  },
  conditionNotes: {
    type: String,
    default: ''
  },
  mileage: {
    type: Number,
    default: 0
  },
  lastServiceDate: {
    type: Date
  },
  insuranceExpiry: {
    type: Date
  },
  location: {
    city: {
      type: String,
      required: true
    },
    district: {
      type: String,
      required: true
    },
    address: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  availability: {
    type: String,
    enum: ['available', 'rented', 'maintenance', 'unavailable'],
    default: 'available'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  ratings: {
    average: {
      type: Number,
      default: 0
    },
    count: {
      type: Number,
      default: 0
    }
  },
  totalRentals: {
    type: Number,
    default: 0
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assignedDriver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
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
vehicleSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Index for searching
vehicleSchema.index({ name: 'text', brand: 'text', model: 'text', type: 'text' });

module.exports = mongoose.model('Vehicle', vehicleSchema);
