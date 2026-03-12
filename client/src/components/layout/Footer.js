import React from 'react';
import { Link } from 'react-router-dom';
import { Car, Phone, Mail, MapPin, Facebook, Instagram, Twitter } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <Car className="h-8 w-8 text-red-500" />
              <span className="text-2xl font-bold text-white">
                Rental<span className="text-red-500">X</span>
              </span>
            </div>
            <p className="text-gray-400 mb-4">
              Nepal's premier vehicle rental platform. Rent cycles, bikes, cars, trucks and more with or without driver.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-red-500 transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-red-500 transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-red-500 transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold text-lg mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/vehicles" className="text-gray-400 hover:text-red-500 transition-colors">
                  Browse Vehicles
                </Link>
              </li>
              <li>
                <Link to="/vehicles?type=car" className="text-gray-400 hover:text-red-500 transition-colors">
                  Rent a Car
                </Link>
              </li>
              <li>
                <Link to="/vehicles?type=motorcycle" className="text-gray-400 hover:text-red-500 transition-colors">
                  Rent a Bike
                </Link>
              </li>
              <li>
                <Link to="/vehicles?type=truck" className="text-gray-400 hover:text-red-500 transition-colors">
                  Rent a Truck
                </Link>
              </li>
              <li>
                <Link to="/vehicles?withDriver=true" className="text-gray-400 hover:text-red-500 transition-colors">
                  With Driver
                </Link>
              </li>
            </ul>
          </div>

          {/* Vehicle Types */}
          <div>
            <h3 className="text-white font-semibold text-lg mb-4">Vehicle Types</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/vehicles?type=cycle" className="text-gray-400 hover:text-red-500 transition-colors">
                  Cycles
                </Link>
              </li>
              <li>
                <Link to="/vehicles?type=scooter" className="text-gray-400 hover:text-red-500 transition-colors">
                  Scooters
                </Link>
              </li>
              <li>
                <Link to="/vehicles?type=suv" className="text-gray-400 hover:text-red-500 transition-colors">
                  SUVs
                </Link>
              </li>
              <li>
                <Link to="/vehicles?type=van" className="text-gray-400 hover:text-red-500 transition-colors">
                  Vans
                </Link>
              </li>
              <li>
                <Link to="/vehicles?type=pickup" className="text-gray-400 hover:text-red-500 transition-colors">
                  Pickups
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold text-lg mb-4">Contact Us</h3>
            <ul className="space-y-3">
              <li className="flex items-center space-x-3">
                <MapPin className="h-5 w-5 text-red-500" />
                <span>Birtamode-6, Jhapa, Nepal</span>
              </li>
              <li className="flex items-center space-x-3">
                <Phone className="h-5 w-5 text-red-500" />
                <span>+977 9807903823</span>
              </li>
              <li className="flex items-center space-x-3">
                <Mail className="h-5 w-5 text-red-500" />
                <span>shaktisinchuri@gmail.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-10 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">
              © {new Date().getFullYear()} RentalX. All rights reserved.
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a href="#" className="text-gray-400 hover:text-red-500 text-sm transition-colors">
                Privacy Policy
              </a>
              <a href="#" className="text-gray-400 hover:text-red-500 text-sm transition-colors">
                Terms of Service
              </a>
              <a href="#" className="text-gray-400 hover:text-red-500 text-sm transition-colors">
                FAQ
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
