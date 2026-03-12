import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bikesAPI } from '../services/api';

const Home = () => {
  const [featuredBikes, setFeaturedBikes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    fetchFeaturedBikes();
  }, []);

  const fetchFeaturedBikes = async () => {
    try {
      const response = await bikesAPI.getAll({ limit: 6, status: 'available' });
      setFeaturedBikes(response.data.bikes || []);
    } catch (error) {
      console.error('Error fetching bikes:', error);
    } finally {
      setLoading(false);
    }
  };

  const bikeCategories = ['all', 'motorcycle', 'scooter', 'sports-bike', 'cruiser'];
  
  const filteredBikes = activeTab === 'all' 
    ? featuredBikes 
    : featuredBikes.filter(bike => bike.type === activeTab);

  return (
    <div className="font-['Roboto']">
      {/* Hero Section */}
      <header className="bg-gradient-to-b from-transparent to-purple-50/30">
        <div className="pt-8 grid lg:grid-cols-2 items-center">
          {/* Hero Image */}
          <div className="relative order-1 lg:order-2 overflow-hidden">
            <div className="absolute inset-0 left-20 bg-purple-400/20 rounded-tl-3xl -z-10"></div>
            <img 
              src="https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=800&auto=format&fit=crop&q=80" 
              alt="Motorcycle" 
              className="w-full h-[400px] lg:h-[500px] object-cover"
            />
          </div>
          
          {/* Hero Content */}
          <div className="order-2 lg:order-1 pb-12 lg:pb-20 pt-8 px-6 lg:px-16 text-center lg:text-left">
            <span className="inline-block px-6 py-2 bg-white text-purple-500 font-medium rounded-full shadow-sm mb-6">
              👍 100% Trusted Bike rental platform in Nepal
            </span>
            <h1 className="text-4xl lg:text-6xl font-extrabold text-gray-900 mb-6 leading-tight">
              FAST AND EASY WAY TO RENT A BIKE
            </h1>
            <p className="text-gray-600 text-lg mb-8 max-w-lg mx-auto lg:mx-0">
              Discover a seamless bike rental experience with us. Choose from a range of premium bikes to suit your style and needs, and hit the road with confidence.
            </p>
          </div>
        </div>
      </header>

      {/* Search Form */}
      <section className="px-4 -mt-8 relative z-10">
        <form className="max-w-4xl mx-auto bg-white p-6 rounded-2xl shadow-xl flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-[170px]">
            <label className="block text-sm font-semibold text-gray-800 mb-2">Pick up & Return location</label>
            <input 
              type="text" 
              placeholder="Birtamode, Jhapa" 
              className="w-full outline-none text-gray-500"
            />
          </div>
          <div className="flex-1 min-w-[170px]">
            <label className="block text-sm font-semibold text-gray-800 mb-2">Pick up date</label>
            <input 
              type="text" 
              placeholder="Select date & time" 
              className="w-full outline-none text-gray-500"
            />
          </div>
          <div className="flex-1 min-w-[170px]">
            <label className="block text-sm font-semibold text-gray-800 mb-2">Return date</label>
            <input 
              type="text" 
              placeholder="Select date & time" 
              className="w-full outline-none text-gray-500"
            />
          </div>
          <Link 
            to="/bikes"
            className="px-6 py-4 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition flex items-center gap-2"
          >
            Search <i className="ri-search-line"></i>
          </Link>
        </form>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4" id="about">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-4xl font-semibold text-gray-900 mb-4">How it works</h2>
          <p className="text-gray-600 max-w-2xl mx-auto mb-12">
            Renting a bike with us is simple! Choose your bike, pick your dates, and complete your booking. We'll handle the rest, ensuring a smooth start to your journey.
          </p>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center max-w-xs mx-auto">
              <span className="inline-flex items-center justify-center w-20 h-20 text-4xl mb-6 rounded-2xl shadow-md bg-purple-100 text-purple-500">
                <i className="ri-map-pin-2-fill"></i>
              </span>
              <h4 className="text-xl font-semibold text-gray-900 mb-3">Choose Location</h4>
              <p className="text-gray-600 leading-relaxed">
                Select from a variety of pick-up locations that best suit your needs, whether it's close to home, work, or airport.
              </p>
            </div>
            <div className="text-center max-w-xs mx-auto">
              <span className="inline-flex items-center justify-center w-20 h-20 text-4xl mb-6 rounded-2xl shadow-md bg-orange-100 text-orange-400">
                <i className="ri-calendar-event-fill"></i>
              </span>
              <h4 className="text-xl font-semibold text-gray-900 mb-3">Pick-up Date</h4>
              <p className="text-gray-600 leading-relaxed">
                Choose the exact date and time for your bike pick-up, ensuring that your bike is ready when you need it.
              </p>
            </div>
            <div className="text-center max-w-xs mx-auto">
              <span className="inline-flex items-center justify-center w-20 h-20 text-4xl mb-6 rounded-2xl shadow-md bg-red-100 text-red-400">
                <i className="ri-roadster-fill"></i>
              </span>
              <h4 className="text-xl font-semibold text-gray-900 mb-3">Book your Bike</h4>
              <p className="text-gray-600 leading-relaxed">
                Complete your booking with just a few clicks, and we'll prepare your bike to ensure a hassle-free pick-up.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Deals */}
      <section className="py-20 px-4 bg-gray-50" id="deals">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-4xl font-semibold text-gray-900 mb-4">Most popular bike rental deals</h2>
          <p className="text-gray-600 max-w-2xl mx-auto mb-8">
            Explore our top bike rental deals, handpicked to give you the best value and experience. Book now and ride your favorite bike at an incredible rate!
          </p>
          
          {/* Tabs */}
          <div className="flex flex-wrap justify-center gap-3 mb-8">
            {bikeCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveTab(cat)}
                className={`px-6 py-3 rounded-lg font-semibold transition capitalize ${
                  activeTab === cat 
                    ? 'bg-purple-500 text-white shadow-lg' 
                    : 'bg-white text-purple-600 hover:bg-purple-50'
                }`}
              >
                {cat === 'all' ? 'All' : cat.replace('-', ' ')}
              </button>
            ))}
          </div>

          {/* Bikes Grid */}
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredBikes.length > 0 ? filteredBikes.map((bike) => (
                <div key={bike._id} className="bg-white p-6 rounded-2xl shadow-lg text-left transition hover:shadow-xl">
                  <img 
                    src={bike.images?.[0] || 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=400&auto=format&fit=crop&q=80'} 
                    alt={bike.name}
                    className="w-full h-48 object-cover rounded-xl mb-4"
                  />
                  <div className="flex items-center gap-1 text-amber-400 mb-3">
                    <i className="ri-star-fill"></i>
                    <i className="ri-star-fill"></i>
                    <i className="ri-star-fill"></i>
                    <i className="ri-star-fill"></i>
                    <i className="ri-star-line"></i>
                    <span className="text-gray-400 ml-1">(4.0)</span>
                  </div>
                  <h4 className="text-xl font-semibold text-gray-900 mb-4">{bike.name}</h4>
                  <div className="grid grid-cols-2 gap-3 text-gray-500 mb-6">
                    <div className="flex items-center gap-2">
                      <i className="ri-speed-up-line text-lg"></i>
                      <span>{bike.engineCapacity || '150'}cc</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <i className="ri-steering-2-line text-lg"></i>
                      <span className="capitalize">{bike.transmission || 'Manual'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <i className="ri-gas-station-line text-lg"></i>
                      <span>{bike.mileage || '45'}km/l</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <i className="ri-roadster-fill text-lg"></i>
                      <span className="capitalize">{bike.type || 'Bike'}</span>
                    </div>
                  </div>
                  <hr className="mb-4" />
                  <div className="flex items-center justify-between">
                    <h3 className="text-2xl font-bold text-gray-900">
                      Rs. {bike.pricePerDay}<span className="text-sm font-normal text-gray-500">/Per Day</span>
                    </h3>
                    <Link to={`/bikes/${bike._id}`} className="text-purple-500 font-semibold hover:text-purple-700 flex items-center gap-1">
                      Rent Now <i className="ri-arrow-right-line"></i>
                    </Link>
                  </div>
                </div>
              )) : (
                <div className="col-span-3 py-12 text-gray-500">
                  No bikes available in this category
                </div>
              )}
            </div>
          )}

          <Link 
            to="/bikes" 
            className="inline-block mt-10 px-8 py-4 bg-purple-500 text-white font-semibold rounded-lg hover:bg-purple-600 transition"
          >
            View All Bikes
          </Link>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20" id="choose">
        <div className="grid lg:grid-cols-2 items-center">
          {/* Image */}
          <div className="relative h-[400px] lg:h-[600px]">
            <img 
              src="https://images.unsplash.com/photo-1609630875171-b1321377ee65?w=800&auto=format&fit=crop&q=80" 
              alt="Why choose us" 
              className="w-full h-full object-cover"
            />
          </div>
          
          {/* Content */}
          <div className="py-12 px-6 lg:px-16">
            <h2 className="text-4xl font-semibold text-gray-900 mb-4">Why choose us</h2>
            <p className="text-gray-600 mb-10 max-w-lg">
              Discover the difference with our bike rental service. We offer reliable bikes, exceptional customer service, and competitive pricing to ensure a seamless rental experience.
            </p>
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="flex gap-4">
                <span className="inline-flex items-center justify-center w-12 h-12 text-2xl bg-gray-100 text-purple-500 rounded-lg flex-shrink-0">
                  <i className="ri-customer-service-line"></i>
                </span>
                <div>
                  <h4 className="font-medium text-gray-900 mb-1">Customer Support</h4>
                  <p className="text-sm text-gray-600">Our dedicated support team is available 24/7.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <span className="inline-flex items-center justify-center w-12 h-12 text-2xl bg-gray-100 text-purple-500 rounded-lg flex-shrink-0">
                  <i className="ri-map-pin-line"></i>
                </span>
                <div>
                  <h4 className="font-medium text-gray-900 mb-1">Many Locations</h4>
                  <p className="text-sm text-gray-600">Convenient pick-up and drop-off points.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <span className="inline-flex items-center justify-center w-12 h-12 text-2xl bg-gray-100 text-purple-500 rounded-lg flex-shrink-0">
                  <i className="ri-wallet-line"></i>
                </span>
                <div>
                  <h4 className="font-medium text-gray-900 mb-1">Best Price</h4>
                  <p className="text-sm text-gray-600">Competitive rates and great value.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <span className="inline-flex items-center justify-center w-12 h-12 text-2xl bg-gray-100 text-purple-500 rounded-lg flex-shrink-0">
                  <i className="ri-user-star-line"></i>
                </span>
                <div>
                  <h4 className="font-medium text-gray-900 mb-1">Experienced Riders</h4>
                  <p className="text-sm text-gray-600">Reliable, professional riders available.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <span className="inline-flex items-center justify-center w-12 h-12 text-2xl bg-gray-100 text-purple-500 rounded-lg flex-shrink-0">
                  <i className="ri-verified-badge-line"></i>
                </span>
                <div>
                  <h4 className="font-medium text-gray-900 mb-1">Verified Bikes</h4>
                  <p className="text-sm text-gray-600">Well-maintained and trusted bikes.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <span className="inline-flex items-center justify-center w-12 h-12 text-2xl bg-gray-100 text-purple-500 rounded-lg flex-shrink-0">
                  <i className="ri-calendar-close-line"></i>
                </span>
                <div>
                  <h4 className="font-medium text-gray-900 mb-1">Free Cancellations</h4>
                  <p className="text-sm text-gray-600">Flexible bookings with free cancellation.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Subscribe Section */}
      <section className="relative bg-gray-100 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-12 bg-white"></div>
        <div className="absolute bottom-0 left-0 w-full h-12 bg-white"></div>
        <div className="grid lg:grid-cols-2 items-center">
          {/* Image */}
          <div className="order-2 lg:order-1 relative h-[300px] lg:h-[400px]">
            <img 
              src="https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=800&auto=format&fit=crop&q=80" 
              alt="Subscribe" 
              className="w-full h-full object-cover"
            />
          </div>
          
          {/* Content */}
          <div className="order-1 lg:order-2 py-12 lg:py-24 px-6 lg:px-16 text-center lg:text-left">
            <h2 className="text-3xl lg:text-4xl font-semibold text-gray-900 mb-4">
              Subscribe for the latest bike rental updates
            </h2>
            <p className="text-gray-600 mb-8 max-w-lg mx-auto lg:mx-0">
              Stay in the know! Subscribe to receive the latest bike rental deals, exclusive offers, and updates right to your inbox.
            </p>
            <form className="flex max-w-md mx-auto lg:mx-0 bg-white rounded-lg overflow-hidden">
              <input 
                type="email" 
                placeholder="Your Email" 
                className="flex-1 px-4 py-4 outline-none"
              />
              <button className="px-6 py-4 bg-purple-500 text-white font-medium hover:bg-purple-600 transition">
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4" id="client">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-4xl font-semibold text-gray-900 mb-4">What people say about us?</h2>
          <p className="text-gray-600 max-w-2xl mx-auto mb-12">
            Discover why our customers love renting bikes with us! Read real reviews and testimonials to see how we deliver exceptional service.
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            {/* Testimonial 1 */}
            <div className="bg-white p-6 rounded-2xl shadow-lg text-left hover:shadow-xl transition">
              <div className="flex items-center gap-4 mb-4">
                <img 
                  src="https://randomuser.me/api/portraits/men/32.jpg" 
                  alt="Customer" 
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <h4 className="font-semibold text-gray-900">Rajesh Kumar</h4>
                  <p className="text-sm text-gray-500">Birtamode, Jhapa</p>
                </div>
              </div>
              <div className="flex gap-1 text-amber-400 mb-3">
                <i className="ri-star-fill"></i>
                <i className="ri-star-fill"></i>
                <i className="ri-star-fill"></i>
                <i className="ri-star-fill"></i>
                <i className="ri-star-fill"></i>
              </div>
              <p className="text-gray-600 leading-relaxed">
                "Amazing service! The bike was in perfect condition and the pickup was super smooth. Highly recommend RentalX!"
              </p>
            </div>
            
            {/* Testimonial 2 */}
            <div className="bg-white p-6 rounded-2xl shadow-lg text-left hover:shadow-xl transition">
              <div className="flex items-center gap-4 mb-4">
                <img 
                  src="https://randomuser.me/api/portraits/women/44.jpg" 
                  alt="Customer" 
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <h4 className="font-semibold text-gray-900">Priya Sharma</h4>
                  <p className="text-sm text-gray-500">Damak, Jhapa</p>
                </div>
              </div>
              <div className="flex gap-1 text-amber-400 mb-3">
                <i className="ri-star-fill"></i>
                <i className="ri-star-fill"></i>
                <i className="ri-star-fill"></i>
                <i className="ri-star-fill"></i>
                <i className="ri-star-line"></i>
              </div>
              <p className="text-gray-600 leading-relaxed">
                "Great variety of bikes to choose from. The pricing is transparent and there are no hidden charges. Will use again!"
              </p>
            </div>
            
            {/* Testimonial 3 */}
            <div className="bg-white p-6 rounded-2xl shadow-lg text-left hover:shadow-xl transition">
              <div className="flex items-center gap-4 mb-4">
                <img 
                  src="https://randomuser.me/api/portraits/men/67.jpg" 
                  alt="Customer" 
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <h4 className="font-semibold text-gray-900">Suman Thapa</h4>
                  <p className="text-sm text-gray-500">Chitwan</p>
                </div>
              </div>
              <div className="flex gap-1 text-amber-400 mb-3">
                <i className="ri-star-fill"></i>
                <i className="ri-star-fill"></i>
                <i className="ri-star-fill"></i>
                <i className="ri-star-fill"></i>
                <i className="ri-star-fill"></i>
              </div>
              <p className="text-gray-600 leading-relaxed">
                "Best rental experience I've had! Customer support was helpful and the bike performed flawlessly on my trip."
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white">
        <div className="max-w-6xl mx-auto px-4 py-16 grid md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center text-xl">
                <i className="ri-motorbike-fill"></i>
              </div>
              <span className="text-xl font-bold italic">RENTAL X</span>
            </div>
            <p className="text-gray-400 mb-6 leading-relaxed">
              We're here to provide you with the best bikes and a seamless rental experience. Stay connected for updates, special offers, and more.
            </p>
            <div className="flex gap-3">
              <a href="#" className="w-9 h-9 bg-white text-gray-900 rounded-full flex items-center justify-center hover:bg-purple-500 hover:text-white transition">
                <i className="ri-facebook-fill"></i>
              </a>
              <a href="#" className="w-9 h-9 bg-white text-gray-900 rounded-full flex items-center justify-center hover:bg-purple-500 hover:text-white transition">
                <i className="ri-twitter-fill"></i>
              </a>
              <a href="#" className="w-9 h-9 bg-white text-gray-900 rounded-full flex items-center justify-center hover:bg-purple-500 hover:text-white transition">
                <i className="ri-instagram-line"></i>
              </a>
              <a href="#" className="w-9 h-9 bg-white text-gray-900 rounded-full flex items-center justify-center hover:bg-purple-500 hover:text-white transition">
                <i className="ri-youtube-fill"></i>
              </a>
            </div>
          </div>
          
          {/* Services */}
          <div>
            <h4 className="text-lg font-medium mb-6">Our Services</h4>
            <ul className="space-y-3">
              <li><Link to="/" className="text-gray-400 hover:text-purple-500 transition">Home</Link></li>
              <li><a href="#about" className="text-gray-400 hover:text-purple-500 transition">About</a></li>
              <li><a href="#deals" className="text-gray-400 hover:text-purple-500 transition">Rental Deals</a></li>
              <li><a href="#choose" className="text-gray-400 hover:text-purple-500 transition">Why Choose Us</a></li>
              <li><a href="#client" className="text-gray-400 hover:text-purple-500 transition">Testimonials</a></li>
            </ul>
          </div>
          
          {/* Bike Models */}
          <div>
            <h4 className="text-lg font-medium mb-6">Bike Types</h4>
            <ul className="space-y-3">
              <li><Link to="/bikes?type=motorcycle" className="text-gray-400 hover:text-purple-500 transition">Motorcycles</Link></li>
              <li><Link to="/bikes?type=scooter" className="text-gray-400 hover:text-purple-500 transition">Scooters</Link></li>
              <li><Link to="/bikes?type=sports-bike" className="text-gray-400 hover:text-purple-500 transition">Sports Bikes</Link></li>
              <li><Link to="/bikes?type=cruiser" className="text-gray-400 hover:text-purple-500 transition">Cruisers</Link></li>
              <li><Link to="/bikes?type=cycle" className="text-gray-400 hover:text-purple-500 transition">Cycles</Link></li>
            </ul>
          </div>
          
          {/* Contact */}
          <div>
            <h4 className="text-lg font-medium mb-6">Contact</h4>
            <ul className="space-y-4">
              <li>
                <a href="tel:+9779807903823" className="text-gray-400 hover:text-purple-500 transition flex items-center gap-3">
                  <span className="w-8 h-8 border border-gray-600 rounded-full flex items-center justify-center">
                    <i className="ri-phone-fill"></i>
                  </span>
                  +977 9807903823
                </a>
              </li>
              <li>
                <a href="https://maps.google.com/?q=Birtamode+Jhapa" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-purple-500 transition flex items-center gap-3">
                  <span className="w-8 h-8 border border-gray-600 rounded-full flex items-center justify-center">
                    <i className="ri-map-pin-fill"></i>
                  </span>
                  Birtamode-6, Jhapa, Nepal
                </a>
              </li>
              <li>
                <a href="mailto:shaktisinchuri@gmail.com" className="text-gray-400 hover:text-purple-500 transition flex items-center gap-3">
                  <span className="w-8 h-8 border border-gray-600 rounded-full flex items-center justify-center">
                    <i className="ri-mail-fill"></i>
                  </span>
                  shaktisinchuri@gmail.com
                </a>
              </li>
            </ul>
          </div>
        </div>
        
        {/* Copyright */}
        <div className="border-t border-gray-800 py-6 text-center text-gray-400">
          Copyright © 2024 RentalX. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default Home;
