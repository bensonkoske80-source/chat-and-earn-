import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios';
import Navbar from '../../components/Navbar';
import Card from '../../components/Card';
import { Users, FileText, Clock, DollarSign, CheckCircle, Settings } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/admin/stats')
      .then(({ data }) => setStats(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex justify-center py-24">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
        </div>
      </div>
    );
  }

  const statCards = [
    { icon: Users, label: 'Total Users', value: stats.totalUsers, sub: `${stats.verifiedUsers} Verified`, color: 'text-blue-600 bg-blue-100' },
    { icon: FileText, label: 'Total Tasks', value: stats.totalTasks, sub: `${stats.activeTasks} Active`, color: 'text-primary-600 bg-primary-100' },
    { icon: Clock, label: 'Pending Reviews', value: stats.pendingSubmissions, sub: `${stats.totalSubmissions} Total`, color: 'text-yellow-600 bg-yellow-100' },
    { icon: DollarSign, label: 'Total Paid Out', value: `$${parseFloat(stats.totalPayments || 0).toFixed(2)}`, sub: `$${parseFloat(stats.verificationRevenue || 0).toFixed(2)} Revenue`, color: 'text-green-600 bg-green-100' },
  ];

  const quickActions = [
    { to: '/admin/users', icon: Users, label: 'Manage Users', desc: 'Verify accounts', color: 'text-blue-600' },
    { to: '/admin/settings', icon: Settings, label: 'Platform Settings', desc: 'Fees & rates', color: 'text-purple-600' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 font-heading">Admin Dashboard</h1>
          <p className="text-gray-600 mt-1">Platform overview and management</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((card) => (
            <Card key={card.label}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">{card.label}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{card.value}</p>
                  <p className="text-xs font-medium mt-1" style={{ color: card.color.split(' ')[0].replace('text-', '') }}>{card.sub}</p>
                </div>
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${card.color}`}>
                  <card.icon className="w-6 h-6" />
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <h2 className="text-xl font-bold text-gray-900 mb-6 font-heading">Quick Actions</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {quickActions.map((action) => (
                <Link
                  key={action.to}
                  to={action.to}
                  className="block p-4 border border-gray-200 rounded-lg hover:border-primary-500 transition-colors"
                >
                  <div className="flex items-center">
                    <action.icon className={`w-5 h-5 ${action.color} mr-3`} />
                    <div>
                      <h3 className="font-semibold text-gray-900 text-sm">{action.label}</h3>
                      <p className="text-xs text-gray-600">{action.desc}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </Card>

          <Card>
            <h2 className="text-xl font-bold text-gray-900 mb-6 font-heading">Platform Performance</h2>
            <div className="space-y-4">
              {[
                { label: 'Total Submissions', value: stats.totalSubmissions },
                { label: 'Pending Reviews', value: stats.pendingSubmissions, highlight: true },
                { label: 'Pending Verifications', value: stats.pendingVerifications, highlight: true },
                { label: 'Verification Revenue', value: `$${parseFloat(stats.verificationRevenue || 0).toFixed(2)}` },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-700">{item.label}</span>
                  <span className={`font-bold ${item.highlight ? 'text-yellow-600' : 'text-gray-900'}`}>
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          {/* Recent Users */}
          {stats.recentUsers?.length > 0 && (
            <Card>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900 font-heading">Recent Users</h2>
                <Link to="/admin/users" className="text-primary-600 text-sm font-medium hover:underline">View All</Link>
              </div>
              <div className="space-y-4">
                {stats.recentUsers.map((u) => (
                  <div key={u._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{u.fullName}</p>
                      <p className="text-xs text-gray-500">{u.email}</p>
                    </div>
                    <div className="text-right">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${u.identityVerified ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                        {u.identityVerified ? 'Verified' : 'Unverified'}
                      </span>
                      <p className="text-xs text-gray-400 mt-1">{new Date(u.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Recent Submissions */}
          {stats.recentSubmissions?.length > 0 && (
            <Card>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900 font-heading">Recent Submissions</h2>
              </div>
              <div className="space-y-4">
                {stats.recentSubmissions.map((s) => (
                  <div key={s._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-gray-900">Submission #{s._id?.slice(-6)}</p>
                      <p className="text-xs text-gray-500">Task ID: {s.taskId}</p>
                    </div>
                    <div className="text-right">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${
                        s.status === 'approved' ? 'bg-green-100 text-green-700' :
                        s.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {s.status}
                      </span>
                      <p className="text-sm font-bold text-gray-900 mt-1">${parseFloat(s.paymentAmount || 0).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
