import { useState, useEffect } from 'react';
import API from '../../api/axios';
import Navbar from '../../components/Navbar';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { Settings, DollarSign, RefreshCw, MessageCircle, Wallet, FileText, CreditCard, CheckCircle, AlertCircle } from 'lucide-react';

export default function AdminSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Fee ranges
  const [minFee, setMinFee] = useState('2');
  const [maxFee, setMaxFee] = useState('5');
  const [exchangeRate, setExchangeRate] = useState('130');
  const [chatEarnings, setChatEarnings] = useState('2');
  const [minWithdrawal, setMinWithdrawal] = useState('1');
  const [pageTitle, setPageTitle] = useState('Available Chats');
  const [pageDesc, setPageDesc] = useState('Browse and claim chat sessions to start earning');
  const [paymentGateway, setPaymentGateway] = useState('intasend');
  const [intasendPubKey, setIntasendPubKey] = useState('');
  const [intasendSecKey, setIntasendSecKey] = useState('');

  useEffect(() => { fetchSettings(); }, []);

  const fetchSettings = async () => {
    try {
      const [feeRes, rateRes, earningsRes, minWdRes, pageRes, gatewayRes] = await Promise.all([
        API.get('/admin/settings/verification-fee'),
        API.get('/admin/settings/exchange-rate'),
        API.get('/admin/settings/chat-earnings'),
        API.get('/admin/settings/min-withdrawal'),
        API.get('/admin/settings/tasks-page'),
        API.get('/admin/settings/payment-gateway'),
      ]);

      const fee = feeRes.data.value;
      if (fee) {
        setMinFee(fee.min?.toString() || '2');
        setMaxFee(fee.max?.toString() || '5');
      }
      setExchangeRate(rateRes.data.value?.rate?.toString() || '130');
      setChatEarnings(earningsRes.data.value?.amount?.toString() || '2');
      setMinWithdrawal(minWdRes.data.value?.amount?.toString() || '1');
      setPageTitle(pageRes.data.value?.title || 'Available Chats');
      setPageDesc(pageRes.data.value?.description || 'Browse and claim chat sessions to start earning');
      setPaymentGateway(gatewayRes.data.value?.gateway || 'intasend');

      // IntaSend keys from env (not stored in DB)
      setIntasendPubKey(localStorage.getItem('intasend_pub_key') || '');
      setIntasendSecKey(localStorage.getItem('intasend_sec_key') || '');
    } catch (err) {
      console.error('Failed to fetch settings:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateSetting = async (key, value, successMsg) => {
    setSaving(true);
    setSuccess('');
    setError('');
    try {
      await API.put(`/admin/settings/${key}`, value);
      setSuccess(successMsg);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || `Failed to update ${key}`);
    } finally {
      setSaving(false);
    }
  };

  const saveFee = (e) => { e.preventDefault(); updateSetting('verification-fee', { min: parseFloat(minFee), max: parseFloat(maxFee) }, 'Verification fee updated!'); };
  const saveRate = (e) => { e.preventDefault(); updateSetting('exchange-rate', { rate: parseFloat(exchangeRate) }, 'Exchange rate updated!'); };
  const saveEarnings = (e) => { e.preventDefault(); updateSetting('chat-earnings', { amount: parseFloat(chatEarnings) }, 'Chat earnings updated!'); };
  const saveMinWd = (e) => { e.preventDefault(); updateSetting('min-withdrawal', { amount: parseFloat(minWithdrawal) }, 'Minimum withdrawal updated!'); };
  const savePage = (e) => { e.preventDefault(); updateSetting('tasks-page', { title: pageTitle, description: pageDesc }, 'Tasks page updated!'); };
  const saveGateway = (gateway) => { updateSetting('payment-gateway', { gateway }, `Switched to ${gateway === 'intasend' ? 'IntaSend' : 'Manual'}!`); };

  const saveIntaSendKeys = (e) => {
    e.preventDefault();
    localStorage.setItem('intasend_pub_key', intasendPubKey);
    localStorage.setItem('intasend_sec_key', intasendSecKey);
    setSuccess('IntaSend API keys saved!');
    setTimeout(() => setSuccess(''), 3000);
  };

  const kesPreview = (usd) => Math.round(parseFloat(usd || 0) * parseFloat(exchangeRate || 130));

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

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24">
        <div className="mb-8 flex items-center">
          <Settings className="w-8 h-8 text-primary-600 mr-3" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900 font-heading">System Settings</h1>
            <p className="text-gray-600 mt-1">Manage platform fees, rates, and API keys</p>
          </div>
        </div>

        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-lg flex items-center">
            <CheckCircle className="w-5 h-5 mr-2" />
            {success}
          </div>
        )}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg flex items-center">
            <AlertCircle className="w-5 h-5 mr-2" />
            {error}
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6">
          {/* Verification Fee */}
          <Card>
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mr-4">
                <DollarSign className="w-6 h-6 text-primary-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900 font-heading">Verification Fee</h2>
                <p className="text-sm text-gray-600">Account verification payment amount</p>
              </div>
            </div>
            <form onSubmit={saveFee}>
              <div className="grid grid-cols-2 gap-4">
                <Input label="Min Fee (USD)" type="number" placeholder="2.00" value={minFee} onChange={(e) => setMinFee(e.target.value)} step="0.01" min="0.01" required />
                <Input label="Max Fee (USD)" type="number" placeholder="5.00" value={maxFee} onChange={(e) => setMaxFee(e.target.value)} step="0.01" min="0.01" required />
              </div>
              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-gray-600">M-Pesa payment range</p>
                <p className="text-2xl font-bold text-gray-900">KES {kesPreview(minFee).toLocaleString()} - {kesPreview(maxFee).toLocaleString()}</p>
                <p className="text-xs text-gray-500 mt-1">Based on exchange rate: 1 USD = {exchangeRate} KES</p>
              </div>
              <Button type="submit" disabled={saving} className="mt-4 w-full">Update Fee</Button>
            </form>
          </Card>

          {/* Exchange Rate */}
          <Card>
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
                <RefreshCw className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900 font-heading">Exchange Rate</h2>
                <p className="text-sm text-gray-600">USD to KES conversion rate</p>
              </div>
            </div>
            <form onSubmit={saveRate}>
              <Input label="Exchange Rate (1 USD = ? KES)" type="number" placeholder="130" value={exchangeRate} onChange={(e) => setExchangeRate(e.target.value)} step="0.01" min="1" required />
              <div className="mt-4 p-4 bg-green-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-2">Conversion Examples:</p>
                <div className="space-y-1 text-sm">
                  {[1, 10, 100].map(usd => (
                    <div key={usd} className="flex justify-between">
                      <span className="text-gray-700">${usd} USD =</span>
                      <span className="font-semibold text-gray-900">KES {kesPreview(usd).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
              <Button type="submit" disabled={saving} className="mt-4 w-full">Update Exchange Rate</Button>
            </form>
          </Card>

          {/* Chat Earnings */}
          <Card>
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mr-4">
                <MessageCircle className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900 font-heading">Chat Earnings</h2>
                <p className="text-sm text-gray-600">Amount earned per chat session</p>
              </div>
            </div>
            <form onSubmit={saveEarnings}>
              <Input label="Earnings per Chat (USD)" type="number" placeholder="2.00" value={chatEarnings} onChange={(e) => setChatEarnings(e.target.value)} step="0.01" min="0.01" required />
              <div className="mt-4 p-4 bg-orange-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-2">Earnings Preview:</p>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between"><span className="text-gray-700">Per chat:</span><span className="font-semibold">${parseFloat(chatEarnings || 0).toFixed(2)} USD</span></div>
                  <div className="flex justify-between"><span className="text-gray-700">5 chats:</span><span className="font-semibold">${(parseFloat(chatEarnings || 0) * 5).toFixed(2)} USD</span></div>
                  <div className="flex justify-between"><span className="text-gray-700">10 chats:</span><span className="font-semibold">${(parseFloat(chatEarnings || 0) * 10).toFixed(2)} USD</span></div>
                  <div className="flex justify-between border-t border-orange-200 pt-2 mt-2"><span className="text-gray-700">In KES (per chat):</span><span className="font-bold text-orange-600">KES {(parseFloat(chatEarnings || 0) * parseFloat(exchangeRate || 130)).toFixed(2)}</span></div>
                </div>
              </div>
              <Button type="submit" disabled={saving} className="mt-4 w-full">Update Chat Earnings</Button>
            </form>
          </Card>

          {/* Minimum Withdrawal */}
          <Card>
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mr-4">
                <Wallet className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900 font-heading">Minimum Withdrawal</h2>
                <p className="text-sm text-gray-600">Minimum balance to withdraw</p>
              </div>
            </div>
            <form onSubmit={saveMinWd}>
              <Input label="Minimum Withdrawal (USD)" type="number" placeholder="1.00" value={minWithdrawal} onChange={(e) => setMinWithdrawal(e.target.value)} step="0.01" min="0.01" required />
              <div className="mt-4 p-4 bg-purple-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-2">Examples:</p>
                <div className="flex justify-between"><span className="text-gray-700">Minimum:</span><span className="font-semibold">${parseFloat(minWithdrawal || 0).toFixed(2)} USD</span></div>
                <div className="flex justify-between border-t border-purple-200 pt-2 mt-2"><span className="text-gray-700">In KES:</span><span className="font-bold text-purple-600">KES {(parseFloat(minWithdrawal || 0) * parseFloat(exchangeRate || 130)).toFixed(2)}</span></div>
              </div>
              <Button type="submit" disabled={saving} className="mt-4 w-full">Update Minimum Withdrawal</Button>
            </form>
          </Card>

          {/* IntaSend API Keys */}
          <Card>
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                <CreditCard className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900 font-heading">IntaSend API Keys</h2>
                <p className="text-sm text-gray-600">Payment processor configuration</p>
              </div>
            </div>
            <form onSubmit={saveIntaSendKeys} className="space-y-4">
              <Input
                label="Publishable Key"
                type="text"
                placeholder="ISPubKey_..."
                value={intasendPubKey}
                onChange={(e) => setIntasendPubKey(e.target.value)}
              />
              <Input
                label="Secret Key"
                type="password"
                placeholder="ISSecKey_..."
                value={intasendSecKey}
                onChange={(e) => setIntasendSecKey(e.target.value)}
              />
              <p className="text-xs text-gray-500">
                Get your API keys from the{' '}
                <a href="https://intasend.com" target="_blank" rel="noreferrer" className="text-primary-600 underline">
                  IntaSend dashboard
                </a>
              </p>
              <Button type="submit" disabled={saving} className="w-full">Save API Keys</Button>
            </form>
          </Card>

          {/* Payment Gateway Selection */}
          <Card>
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center mr-4">
                <CreditCard className="w-6 h-6 text-teal-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900 font-heading">Payment Gateway</h2>
                <p className="text-sm text-gray-600">Choose the active payment processor</p>
              </div>
            </div>
            <div className="space-y-4">
              {[
                { id: 'intasend', name: 'IntaSend', desc: 'M-Pesa STK Push integration for East Africa' },
                { id: 'manual', name: 'Manual', desc: 'Admin manually processes all payments' },
              ].map((g) => (
                <div
                  key={g.id}
                  className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${
                    paymentGateway === g.id ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => saveGateway(g.id)}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-bold text-gray-900">{g.name}</h3>
                      <p className="text-xs text-gray-600">{g.desc}</p>
                    </div>
                    {paymentGateway === g.id && (
                      <div className="w-6 h-6 bg-primary-500 rounded-full flex items-center justify-center">
                        <CheckCircle className="w-4 h-4 text-white" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
              <p className="text-xs text-gray-500 italic">* Switching gateways affects all new payment requests immediately.</p>
            </div>
          </Card>
        </div>

        {/* Platform Rates Summary */}
        <Card className="mt-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4 font-heading">Current Platform Rates</h2>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="p-4 bg-gradient-to-r from-primary-50 to-blue-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Verification Fee Range</p>
              <p className="text-2xl font-bold text-gray-900">${minFee} - ${maxFee} USD</p>
              <p className="text-sm text-gray-600 mt-1">KES {kesPreview(minFee).toLocaleString()} - {kesPreview(maxFee).toLocaleString()}</p>
            </div>
            <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Exchange Rate</p>
              <p className="text-2xl font-bold text-gray-900">1 USD = {exchangeRate} KES</p>
              <p className="text-sm text-gray-600 mt-1">For M-Pesa payments</p>
            </div>
            <div className="p-4 bg-gradient-to-r from-orange-50 to-amber-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Earnings per Chat</p>
              <p className="text-2xl font-bold text-gray-900">${parseFloat(chatEarnings || 0).toFixed(2)} USD</p>
              <p className="text-sm text-gray-600 mt-1">KES {(parseFloat(chatEarnings || 0) * parseFloat(exchangeRate || 130)).toFixed(2)}</p>
            </div>
            <div className="p-4 bg-gradient-to-r from-purple-50 to-violet-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Minimum Withdrawal</p>
              <p className="text-2xl font-bold text-gray-900">${parseFloat(minWithdrawal || 0).toFixed(2)} USD</p>
              <p className="text-sm text-gray-600 mt-1">KES {(parseFloat(minWithdrawal || 0) * parseFloat(exchangeRate || 130)).toLocaleString()}</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
