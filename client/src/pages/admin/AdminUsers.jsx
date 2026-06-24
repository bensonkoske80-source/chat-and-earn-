import { useState, useEffect } from 'react';
import API from '../../api/axios';
import Navbar from '../../components/Navbar';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { Search, CheckCircle, XCircle, Star } from 'lucide-react';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    try {
      const { data } = await API.get('/admin/users');
      setUsers(data);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (id) => {
    if (!window.confirm('Are you sure you want to verify this user?')) return;
    try {
      await API.put(`/admin/users/${id}/verify`);
      alert('User verified successfully!');
      fetchUsers();
    } catch (err) {
      alert('Failed to verify user');
    }
  };

  const filtered = users.filter((u) => {
    const matchesSearch = u.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' ||
      (filter === 'verified' && u.identityVerified) ||
      (filter === 'unverified' && !u.identityVerified);
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 font-heading">Manage Users</h1>
            <p className="text-gray-600 mt-1">View and verify user accounts</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search users..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none w-full"
              />
            </div>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white outline-none"
            >
              <option value="all">All Users</option>
              <option value="verified">Verified Only</option>
              <option value="unverified">Unverified Only</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
          </div>
        ) : (
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">User</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Email</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Role</th>
                    <th className="px-4 py-3 text-center text-sm font-semibold text-gray-900">Tasks</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Earnings</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Rating</th>
                    <th className="px-4 py-3 text-center text-sm font-semibold text-gray-900">Verified</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filtered.map((u) => (
                    <tr key={u._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 text-sm text-gray-900 font-medium">{u.fullName}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{u.email}</td>
                      <td className="px-4 py-3 text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 text-center">{u.tasksCompleted || 0}</td>
                      <td className="px-4 py-3 text-sm font-semibold text-gray-900">${parseFloat(u.totalEarnings || 0).toFixed(2)}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {u.averageRating > 0 ? (
                          <span className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-yellow-500" />
                            {parseFloat(u.averageRating).toFixed(2)}
                          </span>
                        ) : 'N/A'}
                      </td>
                      <td className="px-4 py-3 text-sm text-center">
                        {u.identityVerified ? (
                          <span className="flex items-center justify-center text-green-600 gap-1">
                            <CheckCircle className="w-5 h-5" />
                            <span className="hidden sm:inline">Yes</span>
                          </span>
                        ) : (
                          <span className="flex items-center justify-center text-gray-400 gap-1">
                            <XCircle className="w-5 h-5" />
                            <span className="hidden sm:inline">No</span>
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {!u.identityVerified && (
                          <Button size="sm" onClick={() => handleVerify(u._id)} className="bg-green-600 hover:bg-green-700">
                            Verify
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan="8" className="px-4 py-8 text-center text-gray-500">
                        No users found matching your criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
