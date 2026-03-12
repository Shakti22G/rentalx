import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { usersAPI, authAPI } from '../services/api';
import toast from 'react-hot-toast';
import {
  User, Mail, Phone, MapPin, Shield, Upload, Lock, Save,
  CheckCircle, AlertCircle, Eye, EyeOff
} from 'lucide-react';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    address: {
      street: '',
      city: '',
      district: '',
      province: ''
    }
  });

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPasswords, setShowPasswords] = useState(false);

  const [documents, setDocuments] = useState({
    licenseNumber: '',
    citizenshipNumber: '',
    licenseImage: null,
    citizenshipImage: null,
    licensePreview: null,
    citizenshipPreview: null
  });

  // Fetch fresh profile data from server on mount
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await authAPI.getProfile();
        const u = res.data.user;
        updateUser(u);
        seedState(u);
      } catch {
        // fall back to cached user from context
        if (user) seedState(user);
      }
    };
    loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const seedState = (u) => {
    setProfile({
      name: u.name || '',
      email: u.email || '',
      phone: u.phone || '',
      address: u.address || { street: '', city: '', district: '', province: '' }
    });
    setDocuments(prev => ({
      ...prev,
      licenseNumber: u.licenseNumber || '',
      citizenshipNumber: u.citizenshipNumber || '',
      licensePreview: prev.licenseImage ? prev.licensePreview : (u.licenseImage || null),
      citizenshipPreview: prev.citizenshipImage ? prev.citizenshipPreview : (u.citizenshipImage || null)
    }));
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('address.')) {
      const field = name.split('.')[1];
      setProfile(prev => ({
        ...prev,
        address: { ...prev.address, [field]: value }
      }));
    } else {
      setProfile(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await usersAPI.updateProfile(profile);
      updateUser(response.data.user);
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (passwords.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    
    try {
      await authAPI.updatePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword
      });
      toast.success('Password updated successfully');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  const handleDocumentSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const formData = new FormData();
      if (documents.licenseNumber) formData.append('licenseNumber', documents.licenseNumber);
      if (documents.citizenshipNumber) formData.append('citizenshipNumber', documents.citizenshipNumber);
      if (documents.licenseImage) formData.append('licenseImage', documents.licenseImage);
      if (documents.citizenshipImage) formData.append('citizenshipImage', documents.citizenshipImage);
      
      const response = await usersAPI.uploadDocuments(formData);
      const saved = response.data.user;
      updateUser(saved);
      // Update preview state from the returned Cloudinary URLs
      setDocuments(prev => ({
        ...prev,
        licenseImage: null,
        citizenshipImage: null,
        licensePreview: saved.licenseImage || prev.licensePreview,
        citizenshipPreview: saved.citizenshipImage || prev.citizenshipPreview
      }));
      toast.success('Documents uploaded successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to upload documents');
    } finally {
      setLoading(false);
    }
  };

  const provinces = [
    'Province 1', 'Madhesh Province', 'Bagmati Province', 'Gandaki Province',
    'Lumbini Province', 'Karnali Province', 'Sudurpashchim Province'
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
          <p className="text-gray-600 mt-1">Manage your account settings</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b">
          {[
            { id: 'profile', label: 'Profile', icon: User },
            { id: 'password', label: 'Password', icon: Lock },
            { id: 'documents', label: 'Documents', icon: Shield }
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 font-medium transition-colors ${
                activeTab === id
                  ? 'border-red-600 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Icon className="h-5 w-5" />
              {label}
            </button>
          ))}
        </div>

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="bg-white rounded-xl shadow p-6">
            <form onSubmit={handleProfileSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type="text"
                    name="name"
                    value={profile.name}
                    onChange={handleProfileChange}
                    className="input-field pl-10"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type="email"
                    name="email"
                    value={profile.email}
                    onChange={handleProfileChange}
                    className="input-field pl-10"
                    required
                    disabled
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type="tel"
                    name="phone"
                    value={profile.phone}
                    onChange={handleProfileChange}
                    className="input-field pl-10"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <MapPin className="h-4 w-4 inline mr-1" />
                  Address
                </label>
                <div className="space-y-3">
                  <input
                    type="text"
                    name="address.street"
                    value={profile.address.street}
                    onChange={handleProfileChange}
                    className="input-field"
                    placeholder="Street Address"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      name="address.city"
                      value={profile.address.city}
                      onChange={handleProfileChange}
                      className="input-field"
                      placeholder="City"
                    />
                    <input
                      type="text"
                      name="address.district"
                      value={profile.address.district}
                      onChange={handleProfileChange}
                      className="input-field"
                      placeholder="District"
                    />
                  </div>
                  <select
                    name="address.province"
                    value={profile.address.province}
                    onChange={handleProfileChange}
                    className="input-field"
                  >
                    <option value="">Select Province</option>
                    {provinces.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
                <Save className="h-5 w-5" />
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        )}

        {/* Password Tab */}
        {activeTab === 'password' && (
          <div className="bg-white rounded-xl shadow p-6">
            <form onSubmit={handlePasswordSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type={showPasswords ? 'text' : 'password'}
                    value={passwords.currentPassword}
                    onChange={(e) => setPasswords(prev => ({ ...prev, currentPassword: e.target.value }))}
                    className="input-field pl-10 pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswords(!showPasswords)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  >
                    {showPasswords ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type={showPasswords ? 'text' : 'password'}
                    value={passwords.newPassword}
                    onChange={(e) => setPasswords(prev => ({ ...prev, newPassword: e.target.value }))}
                    className="input-field pl-10"
                    required
                    minLength={6}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type={showPasswords ? 'text' : 'password'}
                    value={passwords.confirmPassword}
                    onChange={(e) => setPasswords(prev => ({ ...prev, confirmPassword: e.target.value }))}
                    className="input-field pl-10"
                    required
                  />
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
                <Lock className="h-5 w-5" />
                {loading ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>
        )}

        {/* Documents Tab */}
        {activeTab === 'documents' && (
          <div className="bg-white rounded-xl shadow p-6">
            {/* Verification Status */}
            <div className={`p-4 rounded-lg mb-6 ${user?.isVerified ? 'bg-green-50' : 'bg-yellow-50'}`}>
              <div className="flex items-center gap-2">
                {user?.isVerified ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-yellow-500" />
                )}
                <span className="font-medium">
                  {user?.isVerified ? 'Account Verified' : 'Verification Pending'}
                </span>
              </div>
              <p className="text-sm mt-1 text-gray-600">
                {user?.isVerified 
                  ? 'Your documents have been verified.'
                  : 'Upload your documents below for verification.'}
              </p>
            </div>

            <form onSubmit={handleDocumentSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">License Number</label>
                <input
                  type="text"
                  value={documents.licenseNumber}
                  onChange={(e) => setDocuments(prev => ({ ...prev, licenseNumber: e.target.value }))}
                  className="input-field"
                  placeholder="Enter your driving license number"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">License Image</label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                  {documents.licensePreview && (
                    <img
                      src={documents.licensePreview}
                      alt="License preview"
                      className="mx-auto mb-3 max-h-40 rounded-lg object-contain"
                    />
                  )}
                  <Upload className="h-6 w-6 text-gray-400 mx-auto mb-1" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (!file) return;
                      setDocuments(prev => ({
                        ...prev,
                        licenseImage: file,
                        licensePreview: URL.createObjectURL(file)
                      }));
                    }}
                    className="hidden"
                    id="licenseImage"
                  />
                  <label htmlFor="licenseImage" className="cursor-pointer text-red-600 hover:text-red-700 font-medium text-sm">
                    {documents.licenseImage ? documents.licenseImage.name : (documents.licensePreview ? 'Change Image' : 'Upload License Image')}
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Citizenship Number</label>
                <input
                  type="text"
                  value={documents.citizenshipNumber}
                  onChange={(e) => setDocuments(prev => ({ ...prev, citizenshipNumber: e.target.value }))}
                  className="input-field"
                  placeholder="Enter your citizenship number"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Citizenship Image</label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                  {documents.citizenshipPreview && (
                    <img
                      src={documents.citizenshipPreview}
                      alt="Citizenship preview"
                      className="mx-auto mb-3 max-h-40 rounded-lg object-contain"
                    />
                  )}
                  <Upload className="h-6 w-6 text-gray-400 mx-auto mb-1" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (!file) return;
                      setDocuments(prev => ({
                        ...prev,
                        citizenshipImage: file,
                        citizenshipPreview: URL.createObjectURL(file)
                      }));
                    }}
                    className="hidden"
                    id="citizenshipImage"
                  />
                  <label htmlFor="citizenshipImage" className="cursor-pointer text-red-600 hover:text-red-700 font-medium text-sm">
                    {documents.citizenshipImage ? documents.citizenshipImage.name : (documents.citizenshipPreview ? 'Change Image' : 'Upload Citizenship Image')}
                  </label>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
                <Upload className="h-5 w-5" />
                {loading ? 'Uploading...' : 'Upload Documents'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
