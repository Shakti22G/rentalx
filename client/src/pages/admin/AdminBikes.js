import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bikesAPI, usersAPI } from '../../services/api';
import toast from 'react-hot-toast';
import {
  Plus, Search, Edit, Trash2, User, X, CheckCircle,
  Clock, AlertTriangle, Bike, Filter
} from 'lucide-react';

const AdminBikes = () => {
  const [bikes, setBikes] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');
  
  // Allocation Modal
  const [showAllocateModal, setShowAllocateModal] = useState(false);
  const [selectedBike, setSelectedBike] = useState(null);
  const [allocationData, setAllocationData] = useState({
    userId: '',
    farePerDay: '',
    advancePayment: '',
    expectedReturnDate: '',
    odometerReading: '',
    conditionAtAllocation: 'good',
    notes: ''
  });
  
  // Deallocate Modal
  const [showDeallocateModal, setShowDeallocateModal] = useState(false);
  const [deallocateData, setDeallocateData] = useState({
    odometerReading: '',
    conditionAtReturn: 'good',
    extraCharges: 0,
    notes: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [bikesRes, usersRes] = await Promise.all([
        bikesAPI.getAll(),
        usersAPI.getAll()
      ]);
      setBikes(bikesRes.data.bikes || []);
      setUsers(usersRes.data.users || []);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleAllocate = (bike) => {
    setSelectedBike(bike);
    setAllocationData({
      userId: '',
      farePerDay: bike.pricePerDay,
      advancePayment: '',
      expectedReturnDate: '',
      odometerReading: '',
      conditionAtAllocation: 'good',
      notes: ''
    });
    setShowAllocateModal(true);
  };

  const handleDeallocate = (bike) => {
    setSelectedBike(bike);
    setDeallocateData({
      odometerReading: '',
      conditionAtReturn: 'good',
      extraCharges: 0,
      notes: ''
    });
    setShowDeallocateModal(true);
  };

  const submitAllocation = async (e) => {
    e.preventDefault();
    try {
      await bikesAPI.allocate(selectedBike._id, {
        userId: allocationData.userId,
        farePerDay: Number(allocationData.farePerDay),
        advancePayment: Number(allocationData.advancePayment) || 0,
        expectedReturnDate: allocationData.expectedReturnDate || undefined,
        odometerReading: Number(allocationData.odometerReading) || 0,
        conditionAtAllocation: allocationData.conditionAtAllocation,
        notes: allocationData.notes
      });
      toast.success('Bike allocated successfully!');
      setShowAllocateModal(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to allocate bike');
    }
  };

  const submitDeallocation = async (e) => {
    e.preventDefault();
    try {
      await bikesAPI.deallocate(selectedBike._id, {
        odometerReading: Number(deallocateData.odometerReading) || 0,
        conditionAtReturn: deallocateData.conditionAtReturn,
        extraCharges: Number(deallocateData.extraCharges) || 0,
        notes: deallocateData.notes
      });
      toast.success('Bike deallocated successfully!');
      setShowDeallocateModal(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to deallocate bike');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this bike?')) return;
    try {
      await bikesAPI.delete(id);
      toast.success('Bike deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete bike');
    }
  };

  const handleStatusChange = async (bikeId, newStatus) => {
    try {
      await bikesAPI.updateStatus(bikeId, { status: newStatus });
      toast.success('Status updated');
      fetchData();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const getStatusIcon = (status) => {
    const icons = {
      available: <CheckCircle className="h-4 w-4 text-green-600" />,
      allocated: <User className="h-4 w-4 text-red-600" />,
      maintenance: <AlertTriangle className="h-4 w-4 text-yellow-600" />,
      reserved: <Clock className="h-4 w-4 text-blue-600" />
    };
    return icons[status] || null;
  };

  const getStatusColor = (status) => {
    const colors = {
      available: 'bg-green-100 text-green-700',
      allocated: 'bg-red-100 text-red-700',
      maintenance: 'bg-yellow-100 text-yellow-700',
      reserved: 'bg-blue-100 text-blue-700'
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  const filteredBikes = bikes.filter(bike => {
    const matchesSearch = bike.name.toLowerCase().includes(search.toLowerCase()) ||
                          bike.brand.toLowerCase().includes(search.toLowerCase()) ||
                          bike.registrationNumber?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = !filterStatus || bike.status === filterStatus;
    const matchesType = !filterType || bike.type === filterType;
    return matchesSearch && matchesStatus && matchesType;
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Manage Bikes</h1>
              <p className="text-gray-500 mt-1">{bikes.length} bikes in fleet</p>
            </div>
            <Link
              to="/admin/bikes/add"
              className="inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              <Plus className="h-5 w-5 mr-2" />
              Add Bike
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search bikes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              <option value="">All Status</option>
              <option value="available">Available</option>
              <option value="allocated">Allocated</option>
              <option value="maintenance">Maintenance</option>
              <option value="reserved">Reserved</option>
            </select>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              <option value="">All Types</option>
              <option value="cycle">Cycle</option>
              <option value="electric-cycle">Electric Cycle</option>
              <option value="scooter">Scooter</option>
              <option value="motorcycle">Motorcycle</option>
              <option value="sports-bike">Sports Bike</option>
              <option value="cruiser">Cruiser</option>
            </select>
          </div>
        </div>

        {/* Bikes Table */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bike</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price/Day</th>
                  <th className="px-6017 py-3 text-left text-xs font-medium text-gray-500 uppercase">Allocated To</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredBikes.map((bike) => (
                  <tr key={bike._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                          {bike.images?.[0] ? (
                            <img src={bike.images[0]} alt="" className="w-full h-full object-cover rounded-lg" />
                          ) : (
                            <Bike className="h-6 w-6 text-gray-400" />
                          )}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{bike.brand} {bike.name}</div>
                          <div className="text-sm text-gray-500">{bike.registrationNumber}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 capitalize text-gray-600">
                      {bike.type?.replace('-', ' ')}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(bike.status)}`}>
                        {getStatusIcon(bike.status)}
                        {bike.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-900">
                      रू {bike.pricePerDay?.toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      {bike.currentAllocation?.user ? (
                        <div>
                          <div className="font-medium">{bike.currentAllocation.user.name}</div>
                          <div className="text-sm text-gray-500">{bike.currentAllocation.user.phone}</div>
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {bike.status === 'available' ? (
                          <button
                            onClick={() => handleAllocate(bike)}
                            className="px-3 py-1 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700"
                          >
                            Allocate
                          </button>
                        ) : bike.status === 'allocated' ? (
                          <button
                            onClick={() => handleDeallocate(bike)}
                            className="px-3 py-1 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700"
                          >
                            Deallocate
                          </button>
                        ) : (
                          <button
                            onClick={() => handleStatusChange(bike._id, 'available')}
                            className="px-3 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
                          >
                            Set Available
                          </button>
                        )}
                        <Link
                          to={`/admin/bikes/edit/${bike._id}`}
                          className="p-2 text-gray-500 hover:text-blue-600"
                        >
                          <Edit className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(bike._id)}
                          className="p-2 text-gray-500 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredBikes.length === 0 && (
            <div className="text-center py-12">
              <Bike className="h-12 w-12 mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500">No bikes found</p>
            </div>
          )}
        </div>
      </div>

      {/* Allocate Modal */}
      {showAllocateModal && selectedBike && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">
                  Allocate: {selectedBike.brand} {selectedBike.name}
                </h2>
                <button onClick={() => setShowAllocateModal(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>
            <form onSubmit={submitAllocation} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Select User *</label>
                <select
                  required
                  value={allocationData.userId}
                  onChange={(e) => setAllocationData({ ...allocationData, userId: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option value="">Choose a user</option>
                  {users.filter(u => u.role !== 'admin').map(user => (
                    <option key={user._id} value={user._id}>
                      {user.name} - {user.phone}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fare Per Day (रू) *</label>
                  <input
                    type="number"
                    required
                    value={allocationData.farePerDay}
                    onChange={(e) => setAllocationData({ ...allocationData, farePerDay: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Advance Payment (रू)</label>
                  <input
                    type="number"
                    value={allocationData.advancePayment}
                    onChange={(e) => setAllocationData({ ...allocationData, advancePayment: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Expected Return Date</label>
                  <input
                    type="date"
                    value={allocationData.expectedReturnDate}
                    onChange={(e) => setAllocationData({ ...allocationData, expectedReturnDate: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Odometer Reading</label>
                  <input
                    type="number"
                    value={allocationData.odometerReading}
                    onChange={(e) => setAllocationData({ ...allocationData, odometerReading: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Condition at Allocation</label>
                <select
                  value={allocationData.conditionAtAllocation}
                  onChange={(e) => setAllocationData({ ...allocationData, conditionAtAllocation: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option value="excellent">Excellent</option>
                  <option value="good">Good</option>
                  <option value="fair">Fair</option>
                  <option value="poor">Poor</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  value={allocationData.notes}
                  onChange={(e) => setAllocationData({ ...allocationData, notes: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  rows={3}
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAllocateModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  Allocate Bike
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Deallocate Modal */}
      {showDeallocateModal && selectedBike && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl max-w-lg w-full mx-4">
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">
                  Deallocate: {selectedBike.brand} {selectedBike.name}
                </h2>
                <button onClick={() => setShowDeallocateModal(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="h-6 w-6" />
                </button>
              </div>
              <p className="text-gray-500 mt-2">
                Currently allocated to: {selectedBike.currentAllocation?.user?.name}
              </p>
            </div>
            <form onSubmit={submitDeallocation} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Odometer Reading</label>
                  <input
                    type="number"
                    value={deallocateData.odometerReading}
                    onChange={(e) => setDeallocateData({ ...deallocateData, odometerReading: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Extra Charges (रू)</label>
                  <input
                    type="number"
                    value={deallocateData.extraCharges}
                    onChange={(e) => setDeallocateData({ ...deallocateData, extraCharges: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Condition at Return</label>
                <select
                  value={deallocateData.conditionAtReturn}
                  onChange={(e) => setDeallocateData({ ...deallocateData, conditionAtReturn: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option value="excellent">Excellent</option>
                  <option value="good">Good</option>
                  <option value="fair">Fair</option>
                  <option value="poor">Poor</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  value={deallocateData.notes}
                  onChange={(e) => setDeallocateData({ ...deallocateData, notes: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  rows={3}
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowDeallocateModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  Deallocate Bike
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBikes;
