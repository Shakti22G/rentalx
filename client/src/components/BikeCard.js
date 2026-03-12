import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Fuel, Settings } from 'lucide-react';

const BikeCard = ({ bike }) => {
  const getStatusColor = (status) => {
    const colors = {
      available: 'bg-green-100 text-green-700',
      allocated: 'bg-red-100 text-red-700',
      maintenance: 'bg-yellow-100 text-yellow-700',
      reserved: 'bg-blue-100 text-blue-700'
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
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

  return (
    <Link to={`/bikes/${bike._id}`} className="group">
      <div className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-shadow overflow-hidden">
        {/* Image */}
        <div className="relative h-48 bg-gray-200">
          {bike.images && bike.images.length > 0 ? (
            <img
              src={bike.images[0]}
              alt={bike.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-6xl">
              {getTypeIcon(bike.type)}
            </div>
          )}
          <span className={`absolute top-3 right-3 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(bike.status)}`}>
            {bike.status}
          </span>
          <span className="absolute top-3 left-3 px-2 py-1 bg-black/60 text-white rounded-full text-xs font-medium capitalize">
            {bike.type?.replace('-', ' ')}
          </span>
        </div>

        {/* Content */}
        <div className="p-4">
          <div className="flex justify-between items-start mb-2">
            <div>
              <h3 className="font-semibold text-lg text-gray-900 group-hover:text-red-600">
                {bike.brand} {bike.name}
              </h3>
              <p className="text-sm text-gray-500">{bike.model} • {bike.year}</p>
            </div>
          </div>

          {/* Specs */}
          <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
            {bike.engineCC > 0 && (
              <span className="flex items-center gap-1">
                <Settings className="h-4 w-4" />
                {bike.engineCC}cc
              </span>
            )}
            {bike.fuelType !== 'none' && (
              <span className="flex items-center gap-1 capitalize">
                <Fuel className="h-4 w-4" />
                {bike.fuelType}
              </span>
            )}
            <span className="flex items-center gap-1">
              <MapPin className="h-4 w-4" />
              {bike.location?.city}
            </span>
          </div>

          {/* Features */}
          {bike.features && bike.features.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3">
              {bike.features.slice(0, 3).map((feature, index) => (
                <span key={index} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded">
                  {feature}
                </span>
              ))}
              {bike.features.length > 3 && (
                <span className="px-2 py-0.5 text-gray-400 text-xs">
                  +{bike.features.length - 3} more
                </span>
              )}
            </div>
          )}

          {/* Price */}
          <div className="flex justify-between items-center pt-3 border-t">
            <div>
              <span className="text-2xl font-bold text-red-600">रू {bike.pricePerDay?.toLocaleString()}</span>
              <span className="text-gray-500 text-sm">/day</span>
            </div>
            <div className="text-right text-sm text-gray-500">
              <span>रू {bike.pricePerHour?.toLocaleString()}/hr</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default BikeCard;
