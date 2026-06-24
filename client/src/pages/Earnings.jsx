import { useState, useEffect } from 'react';
import API from '../api/axios';
import Navbar from '../components/Navbar';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import { DollarSign, Wallet, Clock, CheckCircle, XCircle, AlertCircle, ArrowUpRight, Gift } from 'lucide-react';

export default function Earnings() {
  const [balance, setBalance] = useState({ availableBalance: 0, totalEarnings: 0, pendingWithdrawals: 0 });
  const [earningsHistory, setEarningsHistory] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [success, setSuccess] = useState('');

  const [withdrawForm, setWithdrawForm] = useState({
    amount: '',
    withdrawalMethod: 'mpesa',
    withdrawalDetails: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [balanceData, sessionsData, withdrawalsData] = await Promise.all([
        API.get('/withdrawals/balance'),
        API.get('/chats/my-sessions'),
        API.get('/withdrawals/my-withdrawals'),
      ]);

      setBalance(balanceData.data);
      const completed = (sessionsData.data || []).filter(s => s.status === 'completed' && s.isPaid);
      setEarningsHistory(completed);
      setWithdrawals(withdrawalsData.data || []);
    } catch (err) {
      console.error('Failed to fetch earnings data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async (e) => {
    e.preventDefault();
    try {
      await API.post('/withdrawals/request', {
        amount: parseFloat(withdrawForm.amount),
        withdrawalMethod: withdrawForm.withdrawalMethod,
        withdrawalDetails: withdrawForm.withdrawalDetails,
      });
      setSuccess('Withdrawal request submitted successfully!');
      setShowWithdraw(false);
      setWithdrawForm({ amount: '', withdrawalMethod: 'mpesa', withdrawalDetails: '' });
      fetchData();
      setTimeout(() => setSuccess(''), 5000);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit withdrawal');
    }
  };

  const summaryCards = [
    { icon: DollarSign, label: 'Available Balance', value: `$${balance.availableBalance.toFixed(2)}`, color: 'text-green-600 bg-green-100' },
    { icon: Wallet, label: 'Total Earnings', value: `$${balance.totalEarnings.toFixed(2)}`, color: 'text-blue-600 bg-blue-100' },
    { icon: Clock, label: 'Pending Withdrawals', value: `$${balance.pendingWithdrawals.toFixed(2)}`, color: 'text-yellow-600 bg-yellow-100' },
    { icon: CheckCircle, label: 'Tasks Completed', value: earningsHistory.length, color: 'text-primary-600 bg-primary-100' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 font-heading">My Earnings</h1>
          <p className="text-gray-600 mt-1">Track your payments and earnings</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
          </div>
        ) : (
          <>
            {success && (
              <div className="mb-6 bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-lg flex items-center">
                <CheckCircle className="w-5 h-5 mr-2" />
                {success}
              </div>
            )}

            {/* Balance Card */}
            <Card className="mb-6 bg-gradient-to-r from-primary-600 to-blue-600 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/80 text-sm mb-1">Available Balance</p>
                  <p className="text-4xl font-bold">${balance.availableBalance.toFixed(2)} USD</p>
                  {balance.pendingWithdrawals > 0 && (
                    <p className="text-white/80 text-sm mt-2">${balance.pendingWithdrawals.toFixed(2)} pending withdrawal</p>
                  )}
                </div>
                <Button
                  variant="secondary"
                  onClick={() => setShowWithdraw(true)}
                  disabled={balance.availableBalance < 1}
                  className="flex items-center"
                >
                  <ArrowUpRight className="w-5 h-5 mr-2" />
                  Request Withdrawal
                </Button>
              </div>
              {balance.availableBalance < 1 && (
                <p className="text-white/70 text-sm mt-4">Minimum withdrawal amount is $1 USD</p>
              )}
            </Card>

            {/* Summary Grid */}
            <div className="grid md:grid-cols-4 gap-6 mb-8">
              {summaryCards.map((card) => (
                <Card key={card.label}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">{card.label}</p>
                      <p className="text-3xl font-bold text-gray-900 mt-2">{card.value}</p>
                    </div>
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${card.color}`}>
                      <card.icon className="w-6 h-6" />
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {/* Withdrawal History */}
            {withdrawals.length > 0 && (
              <Card className="mb-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6 font-heading">Withdrawal History</h2>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Date</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Amount</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Method</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Details</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {withdrawals.map((w) => (
                        <tr key={w._id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-900">{new Date(w.createdAt).toLocaleDateString()}</td>
                          <td className="px-4 py-3 text-sm">
                            <p className="font-semibold text-gray-900">${parseFloat(w.amount).toFixed(2)}</p>
                            {w.metadata?.amountKES && (
                              <p className="text-xs text-gray-500">KES {w.metadata.amountKES.toLocaleString()}</p>
                            )}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600 capitalize">{w.withdrawalMethod}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{w.withdrawalDetails}</td>
                          <td className="px-4 py-3 text-sm">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              w.status === 'completed' ? 'bg-green-100 text-green-700' :
                              w.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                              w.status === 'approved' ? 'bg-blue-100 text-blue-700' :
                              w.status === 'rejected' ? 'bg-red-100 text-red-700' :
                              'bg-gray-100 text-gray-700'
                            }`}>
                              {w.status.charAt(0).toUpperCase() + w.status.slice(1)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}

            {/* Earnings History */}
            <Card>
              <h2 className="text-xl font-bold text-gray-900 mb-6 font-heading">Earnings History</h2>
              {earningsHistory.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Date</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Learner</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Duration</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Earnings</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {earningsHistory.map((s) => (
                        <tr key={s._id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-900">{new Date(s.endedAt || s.createdAt).toLocaleDateString()}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{s.learnerName || `Learner #${s.learnerId?.slice(-4)}`}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{s.duration ? `${s.duration} min` : '-'}</td>
                          <td className="px-4 py-3 text-sm font-semibold text-green-600">${parseFloat(s.earnings || 0).toFixed(2)}</td>
                          <td className="px-4 py-3 text-sm">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${s.isPaid ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                              {s.isPaid ? 'Paid' : 'Pending'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-center text-gray-500 py-8">No earnings yet</p>
              )}
            </Card>

            {/* Withdrawal Info */}
            <Card className="mt-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4 font-heading">Withdrawal Information</h2>
              <div className="space-y-3">
                {[
                  { icon: '📱', name: 'M-Pesa', time: 'Processed within 24 hours' },
                  { icon: '💳', name: 'PayPal', time: 'Processed within 24-48 hours' },
                  { icon: '₿', name: 'Bitcoin', time: 'Processed within 24-48 hours' },
                ].map((m) => (
                  <div key={m.name} className="flex items-start">
                    <div className="w-8 h-8 bg-gray-100 rounded flex items-center justify-center mr-3 flex-shrink-0 text-lg">
                      {m.icon}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{m.name}</p>
                      <p className="text-sm text-gray-600">{m.time}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
                <p className="text-blue-800 font-medium mb-1 flex items-center">
                  <Gift className="w-4 h-4 mr-1" /> Pro Tip
                </p>
                <p className="text-blue-700 text-sm">
                  Complete high-quality tasks to earn bonus payments and improve your quality score for access to premium tasks!
                </p>
              </div>
            </Card>
          </>
        )}
      </div>

      {/* Withdrawal Modal */}
      {showWithdraw && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-md w-full">
            <h2 className="text-xl font-bold text-gray-900 mb-6 font-heading">Request Withdrawal</h2>
            <form onSubmit={handleWithdraw} className="space-y-4">
              <Input
                label="Amount (USD)"
                type="number"
                placeholder="Enter amount"
                value={withdrawForm.amount}
                onChange={(e) => setWithdrawForm({ ...withdrawForm, amount: e.target.value })}
                min="1"
                step="0.01"
                required
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Withdrawal Method</label>
                <select
                  value={withdrawForm.withdrawalMethod}
                  onChange={(e) => setWithdrawForm({ ...withdrawForm, withdrawalMethod: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  required
                >
                  <option value="mpesa">M-Pesa</option>
                  <option value="paypal">PayPal</option>
                  <option value="bitcoin">Bitcoin</option>
                </select>
              </div>

              {withdrawForm.withdrawalMethod === 'mpesa' && (
                <Input
                  label="M-Pesa Phone Number"
                  type="tel"
                  placeholder="0712345678 or 254712345678"
                  value={withdrawForm.withdrawalDetails}
                  onChange={(e) => setWithdrawForm({ ...withdrawForm, withdrawalDetails: e.target.value })}
                  required
                />
              )}
              {withdrawForm.withdrawalMethod === 'paypal' && (
                <Input
                  label="PayPal Email Address"
                  type="email"
                  placeholder="your-email@example.com"
                  value={withdrawForm.withdrawalDetails}
                  onChange={(e) => setWithdrawForm({ ...withdrawForm, withdrawalDetails: e.target.value })}
                  required
                />
              )}
              {withdrawForm.withdrawalMethod === 'bitcoin' && (
                <>
                  <Input
                    label="Bitcoin Wallet Address"
                    placeholder="bc1q..."
                    value={withdrawForm.withdrawalDetails}
                    onChange={(e) => setWithdrawForm({ ...withdrawForm, withdrawalDetails: e.target.value })}
                    required
                  />
                  <p className="text-xs text-gray-500">Make sure your Bitcoin address is correct. Transactions cannot be reversed.</p>
                </>
              )}

              <div className="p-2 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-xs text-yellow-800">
                  <strong>Note:</strong> Your withdrawal will be reviewed by our admin team. You'll receive a notification once it's processed.
                </p>
              </div>

              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => setShowWithdraw(false)} className="flex-1">
                  Cancel
                </Button>
                <Button type="submit" className="flex-1">
                  Submit Request
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
