import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import Navbar from '../components/Navbar';
import Card from '../components/Card';
import Button from '../components/Button';
import { MessageCircle, DollarSign, CheckCircle, Clock, Star, TrendingUp } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    API.get('/chats/my-sessions')
      .then(({ data }) => setSessions(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const startChat = async () => {
    setCreating(true);
    try {
      const { data } = await API.post('/chats/sessions');
      navigate(`/chat/${data._id}`);
    } catch (err) {
      console.error('Failed to create session:', err);
    } finally {
      setCreating(false);
    }
  };

  const activeSessions = sessions.filter(s => s.status === 'active');
  const completedSessions = sessions.filter(s => s.status === 'completed');
  const totalEarned = completedSessions.reduce((acc, s) => acc + (s.earnings || 0), 0);

  const stats = [
    { icon: MessageCircle, label: 'Active Chats', value: activeSessions.length, color: 'text-primary-600 bg-primary-100' },
    { icon: CheckCircle, label: 'Completed', value: completedSessions.length, color: 'text-green-600 bg-green-100' },
    { icon: DollarSign, label: 'Total Earned', value: `$${totalEarned.toFixed(2)}`, color: 'text-yellow-600 bg-yellow-100' },
    { icon: Star, label: 'Quality Score', value: user?.qualityScore ? `${user.qualityScore}%` : '0%', color: 'text-purple-600 bg-purple-100' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 font-heading">Dashboard</h1>
            <p className="text-gray-600 mt-1">Welcome back, {user?.fullName}!</p>
          </div>
          {!user?.identityVerified ? (
            <Link to="/verify-account">
              <Button className="mt-4 md:mt-0">
                <ShieldIcon className="w-4 h-4 mr-2" />
                Get Verified to Start
              </Button>
            </Link>
          ) : (
            <Button onClick={startChat} disabled={creating} className="mt-4 md:mt-0">
              <MessageCircle className="w-4 h-4 mr-2" />
              {creating ? 'Connecting...' : 'Start New Chat'}
            </Button>
          )}
        </div>

        {/* Stats */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat) => (
            <Card key={stat.label}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Active Sessions */}
          <Card>
            <h2 className="text-xl font-bold text-gray-900 mb-4 font-heading">Active Chats</h2>
            {loading ? (
              <div className="animate-pulse space-y-3">
                {[1, 2, 3].map(i => <div key={i} className="h-12 bg-gray-100 rounded-lg" />)}
              </div>
            ) : activeSessions.length > 0 ? (
              <div className="space-y-3">
                {activeSessions.map((session) => (
                  <Link
                    key={session._id}
                    to={`/chat/${session._id}`}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-primary-50 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                        <MessageCircle className="w-5 h-5 text-primary-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{session.learnerName || `Learner #${session.learnerId?.slice(-4)}`}</p>
                        <p className="text-xs text-gray-500">Started {new Date(session.createdAt).toLocaleString()}</p>
                      </div>
                    </div>
                    <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">Active</span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 mb-4">No active chats</p>
                {user?.identityVerified && (
                  <Button onClick={startChat} size="sm">
                    Start Your First Chat
                  </Button>
                )}
              </div>
            )}
          </Card>

          {/* Recent Activity */}
          <Card>
            <h2 className="text-xl font-bold text-gray-900 mb-4 font-heading">Recent Activity</h2>
            {loading ? (
              <div className="animate-pulse space-y-3">
                {[1, 2, 3].map(i => <div key={i} className="h-12 bg-gray-100 rounded-lg" />)}
              </div>
            ) : sessions.length > 0 ? (
              <div className="space-y-3">
                {sessions.slice(0, 5).map((session) => (
                  <div key={session._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {session.learnerName || `Learner #${session.learnerId?.slice(-4)}`}
                      </p>
                      <p className="text-xs text-gray-500">{new Date(session.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-green-600">${(session.earnings || 0).toFixed(2)}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        session.status === 'completed' ? 'bg-green-100 text-green-700' :
                        session.status === 'active' ? 'bg-blue-100 text-blue-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {session.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Clock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No activity yet</p>
              </div>
            )}
          </Card>
        </div>

        {!user?.identityVerified && (
          <Card className="mt-6 bg-gradient-to-r from-primary-50 to-blue-50 border-primary-200">
            <div className="flex items-start">
              <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                <ShieldIcon className="w-5 h-5 text-primary-600" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 mb-1">Get Verified to Start Earning</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Complete verification to unlock all chat features and start earning money.
                </p>
                <Link to="/verify-account">
                  <Button size="sm">Complete Verification</Button>
                </Link>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}

function ShieldIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}
