import React from 'react';
import { Routes, Route } from 'react-router-dom';

// Layout
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

// Pages
import Home from './pages/Home';
import Bikes from './pages/Bikes';
import BikeDetail from './pages/BikeDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminBikes from './pages/admin/AdminBikes';
import AdminAllocations from './pages/admin/AdminAllocations';
import AdminUsers from './pages/admin/AdminUsers';
import AddBike from './pages/admin/AddBike';
import EditBike from './pages/admin/EditBike';

// Protected Route
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';

function App() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-grow">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/bikes" element={<Bikes />} />
          <Route path="/bikes/:id" element={<BikeDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected User Routes */}
          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />

          {/* Admin Routes */}
          <Route path="/admin" element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          } />
          <Route path="/admin/bikes" element={
            <AdminRoute>
              <AdminBikes />
            </AdminRoute>
          } />
          <Route path="/admin/bikes/add" element={
            <AdminRoute>
              <AddBike />
            </AdminRoute>
          } />
          <Route path="/admin/bikes/edit/:id" element={
            <AdminRoute>
              <EditBike />
            </AdminRoute>
          } />
          <Route path="/admin/allocations" element={
            <AdminRoute>
              <AdminAllocations />
            </AdminRoute>
          } />
          <Route path="/admin/users" element={
            <AdminRoute>
              <AdminUsers />
            </AdminRoute>
          } />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
