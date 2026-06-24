import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import { Shield, CheckCircle, AlertCircle, Smartphone } from 'lucide-react';

export default function VerifyAccount() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // IntaSend STK Push would be initiated here
      // const intasend = new IntaSend(process.env.INTASEND_PUBLISHABLE_KEY, ...);
      // await intasend.sendStkPush({ ... });

      // For now, simulate verification
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Update user as verified
      updateUser({ ...user, identityVerified: true });
      setStep(2);
    } catch (err) {
      setError('Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (user?.identityVerified) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-md mx-auto px-4 py-24">
          <Card className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2 font-heading">Already Verified!</h2>
            <p className="text-gray-600 mb-6">Your account is verified. You can start earning now.</p>
            <Button onClick={() => navigate('/dashboard')}>Go to Dashboard</Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-md mx-auto px-4 py-24">
        <Card>
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-primary-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 font-heading">Verify Your Account</h2>
            <p className="text-gray-600 mt-1">Complete a one-time verification to start earning</p>
          </div>

          {step === 1 && (
            <>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <p className="text-blue-800 text-sm font-medium mb-1">Verification Fee: $2 - $5 USD</p>
                <p className="text-blue-700 text-xs">
                  Pay via M-Pesa (KES 260 - KES 650). This is a one-time fee to ensure quality on our platform.
                </p>
              </div>

              {error && (
                <div className="mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm flex items-center">
                  <AlertCircle className="w-4 h-4 mr-2" />
                  {error}
                </div>
              )}

              <form onSubmit={handleVerify} className="space-y-4">
                <Input
                  label="M-Pesa Phone Number"
                  type="tel"
                  placeholder="0712345678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
                <p className="text-xs text-gray-500">
                  We'll send an M-Pesa STK Push to your phone. Enter the M-Pesa PIN to complete payment.
                </p>
                <Button type="submit" disabled={loading} className="w-full">
                  {loading ? (
                    <span className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      Processing...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center">
                      <Smartphone className="w-5 h-5 mr-2" />
                      Pay with M-Pesa
                    </span>
                  )}
                </Button>
              </form>
            </>
          )}

          {step === 2 && (
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2 font-heading">Verification Submitted!</h3>
              <p className="text-gray-600 text-sm mb-6">
                Your verification is pending admin approval. You'll be able to start chatting once approved.
              </p>
              <Button onClick={() => navigate('/dashboard')}>Back to Dashboard</Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
