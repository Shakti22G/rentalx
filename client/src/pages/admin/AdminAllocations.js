import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { ArrowLeft, Clock, CheckCircle, DollarSign, Calendar, Bike, User, Filter } from 'lucide-react';

const AdminAllocations = () => {
  const [allocations, setAllocations] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('current');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [allocationsRes, historyRes] = await Promise.all([
        adminAPI.getAllocations(),
        adminAPI.getAllocationHistory()
      ]);
      setAllocations(allocationsRes.data.allocations || []);
      setHistory(historyRes.data.history || []);
    } catch (error) {
      toast.error('Failed to load allocations');
    } finally {
      setLoading(false);
    }
  };

  const calculateDays = (start, end) => {
    const startDate = new Date(start);
    const endDate = end ? new Date(end) : new Date();
    const diffTime = Math.abs(endDate - startDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays || 1;
  };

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
          <Link to="/admin" className="flex items-center text-gray-600 hover:text-red-600 mb-2">
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Allocation Management</h1>
          <p className="text-gray-500">Track all bike allocations and returns</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-red-100 rounded-lg">
                <Clock className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <p className="text-gray-500 text-sm">Currently Allocated</p>
                <p className="text-2xl font-bold text-gray-900">{allocations.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-gray-500 text-sm">Total Completed</p>
                <p className="text-2xl font-bold text-gray-900">{history.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-purple-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-gray-500 text-sm">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">
                  रू {history.reduce((sum, h) => sum + (h.totalAmount || 0), 0).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Calendar className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-gray-500 text-sm">Avg Rental Days</p>
                <p className="text-2xl font-bold text-gray-900">
                  {history.length > 0 
                    ? Math.round(history.reduce((sum, h) => sum + calculateDays(h.allocatedAt, h.deallocatedAt), 0) / history.length)
                    : 0
                  }
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="border-b">
            <div className="flex">
              <button
                onClick={() => setActiveTab('current')}
                className={`px-6 py-4 font-medium ${
                  activeTab === 'current' 
                    ? 'text-red-600 border-b-2 border-red-600' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Current Allocations ({allocations.length})
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`px-6 py-4 font-medium ${
                  activeTab === 'history' 
                    ? 'text-red-600 border-b-2 border-red-600' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Allocation History ({history.length})
              </button>
            </div>
          </div>

          {/* Current Allocations */}
          {activeTab === 'current' && (
            <div className="p-6">
              {allocations.length > 0 ? (
                <div className="space-y-4">
                  {allocations.map((bike) => (
                    <div key={bike._id} className="border rounded-lg p-4 hover:bg-gray-50">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                            {bike.images?.[0] ? (
                              <img src={bike.images[0]} alt="" className="w-full h-full object-cover rounded-lg" />
                            ) : (
                              <Bike className="h-8 w-8 text-gray-400" />
                            )}
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900">{bike.brand} {bike.name}</h3>
                            <p className="text-sm text-gray-500">{bike.registrationNumber}</p>
                            <p className="text-sm text-gray-500 capitalize">{bike.type?.replace('-', ' ')}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">
                            <Clock className="h-3 w-3" />
                            {calculateDays(bike.currentAllocation?.allocatedAt, null)} days
                          </span>
                        </div>
                      </div>
                      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t">
                        <div>
                          <p className="text-xs text-gray-500">Allocated To</p>
                          <div className="flex items-center gap-2 mt-1">
                            <User className="h-4 w-4 text-gray-400" />
                            <span className="font-medium">{bike.currentAllocation?.user?.name}</span>
                          </div>
                          <p className="text-sm text-gray-500">{bike.currentAllocation?.user?.phone}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Allocated On</p>
                          <p className="font-medium">
                            {new Date(bike.currentAllocation?.allocatedAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Fare/Day</p>
                          <p className="font-medium">रू {bike.currentAllocation?.fare?.baseAmount?.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Advance Paid</p>
                          <p className="font-medium text-green-600">
                            रू {bike.currentAllocation?.fare?.advancePayment?.toLocaleString() || 0}
                          </p>
                        </div>
                      </div>
                      {bike.currentAllocation?.expectedReturnDate && (
                        <div className="mt-2 text-sm">
                          <span className="text-gray-500">Expected Return: </span>
                          <span className="font-medium">
                            {new Date(bike.currentAllocation.expectedReturnDate).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                      <div className="mt-4">
                        <Link
                          to="/admin/bikes"
                          className="text-red-600 hover:underline text-sm"
                        >
                          Manage in Bikes →
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Bike className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                  <p className="text-gray-500">No bikes currently allocated</p>
                  <Link to="/admin/bikes" className="text-red-600 hover:underline mt-2 inline-block">
                    Allocate a bike
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Allocation History */}
          {activeTab === 'history' && (
            <div className="overflow-x-auto">
              {history.length > 0 ? (
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bike</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Duration</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fare</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Condition</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {history.map((item, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900">{item.bikeName}</div>
                          <div className="text-sm text-gray-500">{item.bikeRegistration}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div>{item.userName}</div>
                          <div className="text-sm text-gray-500">{item.userPhone}</div>
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <div>{new Date(item.allocatedAt).toLocaleDateString()}</div>
                          <div className="text-gray-500">to {new Date(item.deallocatedAt).toLocaleDateString()}</div>
                          <div className="text-xs text-gray-400">{calculateDays(item.allocatedAt, item.deallocatedAt)} days</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900">रू {item.totalAmount?.toLocaleString()}</div>
                          {item.extraCharges > 0 && (
                            <div className="text-xs text-orange-600">+रू {item.extraCharges} extra</div>
                          )}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <div className="capitalize">{item.conditionAtAllocation} → {item.conditionAtReturn}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                            item.isPaid ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                          }`}>
                            {item.isPaid ? (
                              <>
                                <CheckCircle className="h-3 w-3" />
                                Paid
                              </>
                            ) : (
                              <>
                                <Clock className="h-3 w-3" />
                                Pending
                              </>
                            )}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="text-center py-12">
                  <Calendar className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                  <p className="text-gray-500">No allocation history yet</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminAllocations;
