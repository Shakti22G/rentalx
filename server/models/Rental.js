const mongoose = require('mongoose');

const rentalSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  bike: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Bike',
    required: true
  },
  driver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  withDriver: {
    type: Boolean,
    default: false
  },
  startDate: {
    type: Date,
    required: [true, 'Please provide rental start date']
  },
  endDate: {
    type: Date,
    required: [true, 'Please provide rental end date']
  },
  actualReturnDate: {
    type: Date
  },
  pickupLocation: {
    address: String,
    city: String,
    district: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  dropoffLocation: {
    address: String,
    city: String,
    district: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  pricing: {
    basePrice: {
      type: Number,
      required: true
    },
    driverFee: {
      type: Number,
      default: 0
    },
    insuranceFee: {
      type: Number,
      default: 0
    },
    tax: {
      type: Number,
      default: 0
    },
    discount: {
      type: Number,
      default: 0
    },
    totalPrice: {
      type: Number,
      required: true
    },
    paidAmount: {
      type: Number,
      default: 0
    },
    dueAmount: {
      type: Number,
      default: 0
    }
  },
  payment: {
    method: {
      type: String,
      enum: ['cash', 'esewa', 'khalti', 'bank-transfer', 'card'],
      default: 'cash'
    },
    status: {
      type: String,
      enum: ['pending', 'partial', 'completed', 'refunded'],
      default: 'pending'
    },
    transactionId: String
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'active', 'completed', 'cancelled'],
    default: 'pending'
  },
  vehicleConditionAtPickup: {
    condition: String,
    mileage: Number,
    fuelLevel: String,
    notes: String,
    images: [String]
  },
  vehicleConditionAtReturn: {
    condition: String,
    mileage: Number,
    fuelLevel: String,
    notes: String,
    images: [String],
    damages: String
  },
  additionalCharges: [{
    description: String,
    amount: Number,
    date: Date
  }],
  documents: {
    agreementSigned: {
      type: Boolean,
      default: false
    },
    idVerified: {
      type: Boolean,
      default: false
    },
    licenseVerified: {
      type: Boolean,
      default: false
    }
  },
  rating: {
    score: {
      type: Number,
      min: 1,
      max: 5
    },
    review: String,
    createdAt: Date
  },
  notes: {
    type: String,
    default: ''
  },
  cancellationReason: {
    type: String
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

// Calculate due amount before save
rentalSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  this.pricing.dueAmount = this.pricing.totalPrice - this.pricing.paidAmount;
  next();
});

module.exports = mongoose.model('Rental', rentalSchema);
