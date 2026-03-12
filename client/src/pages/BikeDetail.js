import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { bikesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  ArrowLeft, MapPin, Fuel, Settings, Calendar, Star,
  Shield, Clock, CheckCircle, Phone, Trash2
} from 'lucide-react';

const BikeDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [bike, setBike] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);

  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [reviewRating, setReviewRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchBike = useCallback(async () => {
    try {
      const response = await bikesAPI.getById(id);
      setBike(response.data.bike);
    } catch (error) {
      toast.error('Failed to load bike details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  const fetchReviews = useCallback(async () => {
    try {
      const res = await bikesAPI.getReviews(id);
      setReviews(res.data.reviews);
    } catch {
      // non-critical, silently fail
    }
  }, [id]);

  useEffect(() => {
    fetchBike();
    fetchReviews();
  }, [fetchBike, fetchReviews]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewRating) {
      toast.error('Please select a star rating');
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await bikesAPI.addReview(id, { rating: reviewRating, comment: reviewComment });
      setReviews(prev => [res.data.review, ...prev]);
      setReviewRating(0);
      setReviewComment('');
      fetchBike(); // refresh average
      toast.success('Review submitted!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await bikesAPI.deleteReview(id, reviewId);
      setReviews(prev => prev.filter(r => r._id !== reviewId));
      fetchBike(); // refresh average
      toast.success('Review deleted');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete review');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      available: 'bg-green-100 text-green-700 border-green-200',
      allocated: 'bg-red-100 text-red-700 border-red-200',
      maintenance: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      reserved: 'bg-blue-100 text-blue-700 border-blue-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  const getConditionColor = (condition) => {
    const colors = {
      excellent: 'text-green-600',
      good: 'text-blue-600',
      fair: 'text-yellow-600',
      poor: 'text-red-600'
    };
    return colors[condition] || 'text-gray-600';
  };

  const getTypeIcon = (type) => {
    const icons = {
      cycle: '🚲',
      'electric-cycle': '⚡',
      scooter: '🛵',
      motorcycle: '🏍️',
      'sports-bike': '🏎️',
      cruiser: '🛣️'
    };
    return icons[type] || '🏍️';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
      </div>
    );
  }

  if (!bike) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-700">Bike not found</h2>
          <Link to="/bikes" className="text-red-600 hover:underline mt-4 inline-block">
            Browse all bikes
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link to="/bikes" className="flex items-center text-gray-600 hover:text-red-600">
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to all bikes
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Images */}
          <div>
            <div className="bg-white rounded-xl overflow-hidden shadow-sm mb-4">
              {bike.images && bike.images.length > 0 ? (
                <img
                  src={bike.images[selectedImage]}
                  alt={bike.name}
                  className="w-full h-96 object-cover"
                />
              ) : (
                <div className="w-full h-96 bg-gray-200 flex items-center justify-center text-8xl">
                  {getTypeIcon(bike.type)}
                </div>
              )}
            </div>
            {bike.images && bike.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {bike.images.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 ${
                      selectedImage === index ? 'border-red-600' : 'border-transparent'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
              {/* Status Badge */}
              <div className="flex items-center justify-between mb-4">
                <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(bike.status)}`}>
                  {bike.status === 'available' ? '✓ Available for Rent' : bike.status}
                </span>
                <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm capitalize">
                  {bike.type?.replace('-', ' ')}
                </span>
              </div>

              {/* Title */}
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {bike.brand} {bike.name}
              </h1>
              <p className="text-gray-500 mb-4">{bike.model} • {bike.year}</p>

              {/* Price */}
              <div className="bg-red-50 rounded-lg p-4 mb-6">
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold text-red-600">
                    रू {bike.pricePerDay?.toLocaleString()}
                  </span>
                  <span className="text-gray-500">/day</span>
                </div>
                <p className="text-gray-600 mt-1">
                  Hourly: रू {bike.pricePerHour?.toLocaleString()}/hr
                </p>
                {bike.securityDeposit > 0 && (
                  <p className="text-sm text-gray-500 mt-2">
                    Security deposit: रू {bike.securityDeposit?.toLocaleString()}
                  </p>
                )}
              </div>

              {/* Quick Specs */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                {bike.engineCC > 0 && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <Settings className="h-5 w-5 text-gray-400" />
                    <span>{bike.engineCC}cc Engine</span>
                  </div>
                )}
                {bike.fuelType !== 'none' && (
                  <div className="flex items-center gap-2 text-gray-600 capitalize">
                    <Fuel className="h-5 w-5 text-gray-400" />
                    <span>{bike.fuelType}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin className="h-5 w-5 text-gray-400" />
                  <span>{bike.location?.city}</span>
                </div>
                <div className={`flex items-center gap-2 ${getConditionColor(bike.condition)}`}>
                  <CheckCircle className="h-5 w-5" />
                  <span className="capitalize">{bike.condition} Condition</span>
                </div>
              </div>

              {/* Mileage */}
              {bike.mileage && (
                <p className="text-gray-600 mb-4">
                  <strong>Mileage:</strong> {bike.mileage}
                </p>
              )}

              {/* Description */}
              {bike.description && (
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-900 mb-2">About this bike</h3>
                  <p className="text-gray-600">{bike.description}</p>
                </div>
              )}

              {/* Features */}
              {bike.features && bike.features.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-900 mb-2">Features</h3>
                  <div className="flex flex-wrap gap-2">
                    {bike.features.map((feature, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                      >
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Location */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-2">Pickup Location</h3>
                <div className="flex items-start gap-2 text-gray-600">
                  <MapPin className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <p>{bike.location?.area}</p>
                    <p className="text-sm text-gray-500">{bike.location?.fullAddress}</p>
                    <p className="text-sm text-gray-500">{bike.location?.city}</p>
                  </div>
                </div>
              </div>

              {/* CTA */}
              {bike.status === 'available' ? (
                <div className="space-y-3">
                  {user ? (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <p className="text-green-800 font-medium mb-2">
                        Interested in this bike?
                      </p>
                      <p className="text-green-700 text-sm">
                        Contact our office or visit us to rent this bike. Bring your valid ID and license.
                      </p>
                      <a
                        href="tel:9807903823"
                        className="mt-3 inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                      >
                        <Phone className="h-5 w-5" />
                        Call: 9807903823
                      </a>
                    </div>
                  ) : (
                    <div>
                      <Link
                        to="/login"
                        className="block w-full text-center px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium"
                      >
                        Login to Rent
                      </Link>
                      <p className="text-center text-gray-500 text-sm mt-2">
                        Don't have an account?{' '}
                        <Link to="/register" className="text-red-600 hover:underline">Sign up</Link>
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-gray-100 rounded-lg p-4 text-center">
                  <p className="text-gray-600">
                    This bike is currently {bike.status}. Check back later or browse other bikes.
                  </p>
                  <Link to="/bikes" className="text-red-600 hover:underline mt-2 inline-block">
                    View available bikes
                  </Link>
                </div>
              )}
            </div>

            {/* Additional Info */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Rental Information</h3>
              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-green-500" />
                  <span>Insurance included</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-blue-500" />
                  <span>Flexible rental duration</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-purple-500" />
                  <span>24hr fuel assistance</span>
                </div>
              </div>
              
              {bike.totalAllocations > 0 && (
                <div className="mt-4 pt-4 border-t">
                  <p className="text-gray-500 text-sm">
                    Rented {bike.totalAllocations} times
                  </p>
                </div>
              )}

              {bike.ratings?.count > 0 && (
                <div className="mt-4 pt-4 border-t flex items-center gap-2">
                  <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                  <span className="font-semibold">{bike.ratings.average.toFixed(1)}</span>
                  <span className="text-gray-500">({bike.ratings.count} reviews)</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Reviews Section ── */}
        <div className="mt-10">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Reviews
            {bike.ratings?.count > 0 && (
              <span className="ml-3 text-base font-normal text-gray-500 flex-inline items-center gap-1">
                <span className="inline-flex items-center gap-1">
                  <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                  {bike.ratings.average.toFixed(1)} · {bike.ratings.count} review{bike.ratings.count !== 1 ? 's' : ''}
                </span>
              </span>
            )}
          </h2>

          {/* Write a Review */}
          {user ? (
            <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
              <h3 className="font-semibold text-gray-900 mb-4">Write a Review</h3>
              <form onSubmit={handleSubmitReview}>
                {/* Star picker */}
                <div className="flex items-center gap-1 mb-4">
                  {[1,2,3,4,5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="focus:outline-none"
                    >
                      <Star
                        className={`h-8 w-8 transition-colors ${
                          star <= (hoverRating || reviewRating)
                            ? 'text-yellow-400 fill-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                  {reviewRating > 0 && (
                    <span className="ml-2 text-sm text-gray-500">
                      {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][reviewRating]}
                    </span>
                  )}
                </div>

                <textarea
                  value={reviewComment}
                  onChange={e => setReviewComment(e.target.value)}
                  placeholder="Share your experience (optional)"
                  rows={3}
                  maxLength={1000}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
                />

                <button
                  type="submit"
                  disabled={submittingReview || !reviewRating}
                  className="mt-3 px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium text-sm"
                >
                  {submittingReview ? 'Submitting…' : 'Submit Review'}
                </button>
              </form>
            </div>
          ) : (
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-5 mb-8 text-center text-sm text-gray-600">
              <Link to="/login" className="text-red-600 hover:underline font-medium">Log in</Link> to leave a review.
            </div>
          )}

          {/* Reviews List */}
          {reviews.length === 0 ? (
            <p className="text-gray-400 text-sm">No reviews yet. Be the first!</p>
          ) : (
            <div className="space-y-4">
              {reviews.map(review => (
                <div key={review._id} className="bg-white rounded-xl shadow-sm p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-red-100 text-red-600 font-bold flex items-center justify-center text-sm uppercase">
                        {review.user?.name?.charAt(0) || '?'}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">{review.user?.name || 'User'}</p>
                        <p className="text-xs text-gray-400">
                          {new Date(review.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-0.5">
                        {[1,2,3,4,5].map(s => (
                          <Star
                            key={s}
                            className={`h-4 w-4 ${s <= review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`}
                          />
                        ))}
                      </div>
                      {(user?.role === 'admin' || user?._id === review.user?._id || user?.id === review.user?._id) && (
                        <button
                          onClick={() => handleDeleteReview(review._id)}
                          className="ml-2 text-gray-400 hover:text-red-500 transition-colors"
                          title="Delete review"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                  {review.comment && (
                    <p className="mt-3 text-gray-700 text-sm leading-relaxed">{review.comment}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BikeDetail;
