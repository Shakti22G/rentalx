const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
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
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  comment: {
    type: String,
    trim: true,
    maxlength: 1000
  }
}, { timestamps: true });

// One review per user per bike
reviewSchema.index({ user: 1, bike: 1 }, { unique: true });

// Recalculate bike avg rating after save / delete
reviewSchema.statics.recalcBikeRating = async function (bikeId) {
  const Bike = require('./Bike');
  const result = await this.aggregate([
    { $match: { bike: new mongoose.Types.ObjectId(bikeId) } },
    { $group: { _id: '$bike', average: { $avg: '$rating' }, count: { $sum: 1 } } }
  ]);
  const avg = result[0] ? parseFloat(result[0].average.toFixed(1)) : 0;
  const count = result[0] ? result[0].count : 0;
  await Bike.findByIdAndUpdate(bikeId, { 'ratings.average': avg, 'ratings.count': count });
};

reviewSchema.post('save', function () {
  this.constructor.recalcBikeRating(this.bike);
});

reviewSchema.post('findOneAndDelete', function (doc) {
  if (doc) doc.constructor.recalcBikeRating(doc.bike);
});

module.exports = mongoose.model('Review', reviewSchema);
