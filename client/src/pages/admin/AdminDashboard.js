import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI, bikesAPI } from '../../services/api';
import toast from 'react-hot-toast';
import {
  Bike, Users, CheckCircle, AlertTriangle, Clock,
  TrendingUp, DollarSign, Plus, List
} from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentAllocations, setRecentAllocations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [dashboardRes, allocationsRes] = await Promise.all([
        adminAPI.getDashboard(),
        adminAPI.getAllocations()
      ]);
      setStats(dashboardRes.data);
      setRecentAllocations(allocationsRes.data.allocations?.slice(0, 5) || []);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
      </div>
    );
  }

  const dashboard = stats?.dashboard || {};
  const bikeStats = dashboard.bikes || { total: 0, available: 0, allocated: 0, maintenance: 0 };
  const userStats = dashboard.users || { total: 0, verified: 0 };
  const totalRevenue = dashboard.stats?.totalRevenue || 0;
  const paymentStats = dashboard.stats?.payments || {};
  const bikesByType = dashboard.bikes?.byType || [];

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-gray-500 mt-1">Manage your bike fleet</p>
            </div>
            <div className="flex gap-3">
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
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Total Bikes</p>
                <p className="text-3xl font-bold text-gray-900">{bikeStats.total}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Bike className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Available</p>
                <p className="text-3xl font-bold text-green-600">{bikeStats.available}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Allocated</p>
                <p className="text-3xl font-bold text-red-600">{bikeStats.allocated}</p>
              </div>
              <div className="p-3 bg-red-100 rounded-lg">
                <Clock className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Maintenance</p>
                <p className="text-3xl font-bold text-yellow-600">{bikeStats.maintenance}</p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
          </div>
          {/* Payment Stats */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Total Paid</p>
                <p className="text-3xl font-bold text-gray-900">रू {paymentStats.totalPaid?.toLocaleString() || 0}</p>
                <p className="text-gray-500 text-sm mt-2">This Month: <span className="font-semibold text-purple-600">रू {paymentStats.thisMonthPaid?.toLocaleString() || 0}</span></p>
                <p className="text-gray-500 text-sm">Last Month: <span className="font-semibold text-purple-600">रू {paymentStats.lastMonthPaid?.toLocaleString() || 0}</span></p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-purple-600" />
              </div>
            </div>
            {/* Payment Method Breakdown */}
            {paymentStats.paymentMethods && (
              <div className="mt-4">
                <p className="text-gray-500 text-sm mb-2">By Payment Method:</p>
                <ul className="space-y-1">
                  {Object.entries(paymentStats.paymentMethods).map(([method, amount]) => (
                    <li key={method} className="flex justify-between text-sm">
                      <span className="capitalize text-gray-700">{method}</span>
                      <span className="font-medium text-gray-900">रू {amount.toLocaleString()}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions & Recent Allocations */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quick Actions */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <Link
                to="/admin/bikes"
                className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Bike className="h-5 w-5 text-blue-600" />
                <span>Manage Bikes</span>
              </Link>
              <Link
                to="/admin/bikes/add"
                className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Plus className="h-5 w-5 text-green-600" />
                <span>Add New Bike</span>
              </Link>
              <Link
                to="/admin/allocations"
                className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <List className="h-5 w-5 text-purple-600" />
                <span>View All Allocations</span>
              </Link>
              <Link
                to="/admin/users"
                className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Users className="h-5 w-5 text-orange-600" />
                <span>Manage Users</span>
              </Link>
            </div>
          </div>

          {/* Current Allocations */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Current Allocations</h2>
              <Link to="/admin/allocations" className="text-red-600 hover:underline text-sm">
                View all
              </Link>
            </div>
            {recentAllocations.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-sm text-gray-500 border-b">
                      <th className="pb-3">Bike</th>
                      <th className="pb-3">User</th>
                      <th className="pb-3">Since</th>
                      <th className="pb-3">Fare/Day</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {recentAllocations.map((allocation) => (
                      <tr key={allocation._id} className="text-sm">
                        <td className="py-3">
                          <div className="font-medium">{allocation.brand} {allocation.name}</div>
                          <div className="text-gray-500">{allocation.registrationNumber}</div>
                        </td>
                        <td className="py-3">
                          <div>{allocation.currentAllocation?.user?.name}</div>
                          <div className="text-gray-500">{allocation.currentAllocation?.user?.phone}</div>
                        </td>
                        <td className="py-3 text-gray-500">
                          {new Date(allocation.currentAllocation?.allocatedAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 font-medium">
                          रू {allocation.currentAllocation?.fare?.baseAmount?.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Bike className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                <p>No current allocations</p>
              </div>
            )}
          </div>
        </div>

        {/* Bike Status Overview */}
        <div className="mt-8 bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Fleet Status Overview</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {bikesByType?.map((item) => (
              <div key={item._id} className="bg-gray-50 rounded-lg p-4">
                <p className="text-gray-500 text-sm capitalize">{item._id?.replace('-', ' ')}</p>
                <p className="text-2xl font-bold text-gray-900">{item.count}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
