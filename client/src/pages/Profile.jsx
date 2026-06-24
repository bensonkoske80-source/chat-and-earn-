import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import Navbar from '../components/Navbar';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import { User, Star, Award, CheckCircle, XCircle } from 'lucide-react';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    bio: user?.bio || '',
    location: user?.location || '',
    timezone: user?.timezone || '',
    phoneNumber: user?.phoneNumber || '',
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await API.put('/auth/profile', form);
      updateUser(data.user);
      setEditing(false);
    } catch (err) {
      console.error('Failed to update profile:', err);
    } finally {
      setSaving(false);
    }
  };

  const statCards = [
    { icon: Award, label: 'Tasks Completed', value: user?.tasksCompleted || 0, color: 'text-primary-600 bg-primary-100' },
    { icon: Star, label: 'Average Rating', value: user?.averageRating > 0 ? parseFloat(user.averageRating).toFixed(2) : 'N/A', color: 'text-yellow-600 bg-yellow-100' },
    { icon: CheckCircle, label: 'Quality Score', value: user?.qualityScore > 0 ? `${parseFloat(user.qualityScore).toFixed(0)}%` : '0%', color: 'text-green-600 bg-green-100' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 font-heading">My Profile</h1>
          <p className="text-gray-600 mt-1">Manage your account settings and information</p>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {statCards.map((stat) => (
            <Card key={stat.label}>
              <div className="text-center">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3 ${stat.color}`}>
                  <stat.icon className="w-8 h-8" />
                </div>
                <p className="text-sm text-gray-600">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
              </div>
            </Card>
          ))}
        </div>

        {/* Personal Info */}
        <Card className="mb-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900 font-heading">Personal Information</h2>
            {!editing && (
              <Button onClick={() => setEditing(true)} variant="outline">Edit Profile</Button>
            )}
          </div>

          {editing ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input label="Full Name" name="fullName" value={form.fullName} onChange={handleChange} required />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                <textarea
                  name="bio"
                  value={form.bio}
                  onChange={handleChange}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                  placeholder="Tell us about yourself..."
                />
              </div>
              <Input label="Location" name="location" value={form.location} onChange={handleChange} placeholder="e.g., Nairobi, Kenya" />
              <Input label="Timezone" name="timezone" value={form.timezone} onChange={handleChange} placeholder="e.g., Africa/Nairobi" />
              <Input label="Phone Number" name="phoneNumber" type="tel" value={form.phoneNumber} onChange={handleChange} placeholder="+254712345678" />
              <div className="flex gap-3">
                <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</Button>
                <Button type="button" variant="secondary" onClick={() => setEditing(false)}>Cancel</Button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600">Email</p>
                <p className="text-gray-900 font-medium">{user?.email}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Full Name</p>
                <p className="text-gray-900 font-medium">{user?.fullName}</p>
              </div>
              {user?.bio && (
                <div>
                  <p className="text-sm text-gray-600">Bio</p>
                  <p className="text-gray-900">{user.bio}</p>
                </div>
              )}
              {user?.location && (
                <div>
                  <p className="text-sm text-gray-600">Location</p>
                  <p className="text-gray-900">{user.location}</p>
                </div>
              )}
              {user?.timezone && (
                <div>
                  <p className="text-sm text-gray-600">Timezone</p>
                  <p className="text-gray-900">{user.timezone}</p>
                </div>
              )}
              {user?.phoneNumber && (
                <div>
                  <p className="text-sm text-gray-600">Phone Number</p>
                  <p className="text-gray-900">{user.phoneNumber}</p>
                </div>
              )}
            </div>
          )}
        </Card>

        {/* Account Status */}
        <Card>
          <h2 className="text-xl font-bold text-gray-900 mb-4 font-heading">Account Status</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-900">Account Verification</p>
                <p className="text-sm text-gray-600">
                  {user?.identityVerified
                    ? 'Your account is verified and active'
                    : 'Complete verification to start earning'
                  }
                </p>
                {user?.skills?.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {user.skills.slice(0, 3).map((skill, i) => (
                      <span key={i} className="px-2 py-1 bg-primary-100 text-primary-700 rounded text-xs">{skill}</span>
                    ))}
                    {user.skills.length > 3 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">+{user.skills.length - 3} more</span>
                    )}
                  </div>
                )}
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                user?.identityVerified ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
              }`}>
                {user?.identityVerified ? 'Verified' : 'Not Verified'}
              </span>
            </div>

            {!user?.identityVerified && (
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-blue-800 font-medium mb-2">Get Verified Now</p>
                <p className="text-blue-700 text-sm mb-3">
                  Complete verification to access all chats and start earning. Quick process with M-Pesa payment.
                </p>
                <a href="/verify-account">
                  <Button size="sm">Complete Verification</Button>
                </a>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
