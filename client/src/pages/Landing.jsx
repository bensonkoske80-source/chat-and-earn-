import { Link } from 'react-router-dom';
import { MessageCircle, DollarSign, Shield, CheckCircle, Users, Star, Clock, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Button from '../components/Button';

const faqs = [
  { q: 'How much can I earn?', a: 'You can earn between $1,500 and $3,000+ per hour depending on your performance and quality score. Top earners make even more!' },
  { q: 'How do I get paid?', a: 'We pay weekly via M-Pesa, PayPal, or Bitcoin. Simply request a withdrawal from your earnings dashboard.' },
  { q: 'Do I need experience?', a: 'No experience needed! If you can chat in English, you can start earning. We provide all the training you need.' },
  { q: 'Is it really free to join?', a: 'Yes, registration is free. There\'s a small one-time verification fee to ensure quality, but you\'ll start earning immediately after.' },
  { q: 'How much time do I need?', a: 'You can chat as little or as much as you want. Most users earn $20-50 per day with just 1-2 hours of chatting.' },
  { q: 'Who can join?', a: 'Anyone in Kenya, Tanzania, Uganda, and other East African countries can join. We\'re expanding to more regions soon!' },
];

const steps = [
  { icon: User, title: 'Create Account', desc: 'Sign up for free in under 2 minutes. No experience needed.' },
  { icon: Shield, title: 'Get Verified', desc: 'Complete a quick verification to unlock all features.' },
  { icon: MessageCircle, title: 'Start Chatting', desc: 'Join conversations with learners from around the world.' },
  { icon: DollarSign, title: 'Earn & Withdraw', desc: 'Get paid weekly via M-Pesa, PayPal, or Bitcoin.' },
];

export default function Landing() {
  const [openFaq, setOpenFaq] = useState(null);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Hero */}
      <section className="pt-24 pb-16 md:pt-32 md:pb-24 bg-gradient-to-br from-primary-600 via-primary-700 to-blue-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center bg-primary-500/30 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            <Star className="w-4 h-4 mr-1.5 text-yellow-400" />
            Trusted by 10,000+ users in East Africa
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight font-heading">
            Make Money <br />
            <span className="text-yellow-400">Chatting Online</span>
          </h1>
          <p className="text-xl md:text-2xl text-primary-100 mb-8 max-w-3xl mx-auto">
            Earn up to <strong className="text-yellow-400">$3,000/hour</strong> by having conversations.
            Get paid weekly via M-Pesa. No experience required.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link to="/register">
              <Button size="lg" className="bg-yellow-400 text-gray-900 hover:bg-yellow-300 text-lg px-8">
                Start Earning Now — It's Free
              </Button>
            </Link>
            <Link to="/login">
              <Button size="lg" variant="secondary" className="bg-white/10 text-white hover:bg-white/20 text-lg px-8">
                Sign In
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {[
              { icon: Users, label: 'Active Users', value: '10,000+' },
              { icon: DollarSign, label: 'Paid Out', value: '$2.5M+' },
              { icon: Clock, label: 'Avg. Hourly Rate', value: '$1,500+' },
              { icon: CheckCircle, label: 'Satisfaction', value: '98%' },
            ].map((stat) => (
              <div key={stat.label} className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                <stat.icon className="w-6 h-6 text-yellow-400 mx-auto mb-2" />
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-sm text-primary-200">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4 font-heading">How It Works</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Start earning in 4 simple steps
            </p>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            {steps.map((step, i) => (
              <div key={step.title} className="text-center">
                <div className="w-16 h-16 bg-primary-100 rounded-2xl flex items-center justify-center mx-auto mb-4 relative">
                  <step.icon className="w-8 h-8 text-primary-600" />
                  <span className="absolute -top-2 -right-2 w-6 h-6 bg-primary-600 text-white text-xs rounded-full flex items-center justify-center font-bold">
                    {i + 1}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{step.title}</h3>
                <p className="text-gray-600 text-sm">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4 font-heading">Why Choose Chat & Earn $?</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: DollarSign, title: 'Best Pay in East Africa', desc: 'Earn $1,500-3,000/hour — the highest rates in the region for online chat work.' },
              { icon: Shield, title: 'Secure Payments', desc: 'Get paid weekly via M-Pesa, PayPal, or Bitcoin. Your earnings are always safe.' },
              { icon: MessageCircle, title: 'Flexible Hours', desc: 'Work when you want, from anywhere. No schedules, no minimum hours required.' },
              { icon: Users, title: 'Growing Community', desc: 'Join thousands of happy earners across Kenya, Tanzania, and Uganda.' },
              { icon: Star, title: 'Quality Bonus', desc: 'Earn extra bonuses for high-quality conversations and top ratings.' },
              { icon: Clock, title: 'Instant Payouts', desc: 'M-Pesa withdrawals processed within 24 hours. PayPal and Bitcoin within 48 hours.' },
            ].map((feature) => (
              <div key={feature.title} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-primary-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600 text-sm">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Payment Methods */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 font-heading">Get Paid Your Way</h2>
          <div className="flex flex-wrap justify-center gap-6">
            {[
              { name: 'M-Pesa', color: 'bg-green-100 text-green-700' },
              { name: 'PayPal', color: 'bg-blue-100 text-blue-700' },
              { name: 'Bitcoin', color: 'bg-orange-100 text-orange-700' },
            ].map((method) => (
              <div key={method.name} className={`px-6 py-3 rounded-full font-bold text-lg ${method.color}`}>
                {method.name}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-primary-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 font-heading">What Our Users Say</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { name: 'Grace M.', location: 'Nairobi, Kenya', text: 'I never thought I could make this much just by chatting! I earn about $2,000/hour and the payments via M-Pesa are always on time.' },
              { name: 'James K.', location: 'Dar es Salaam, Tanzania', text: 'This platform changed my life. I quit my part-time job and now chat full-time. Made $5,000 in my first month!' },
              { name: 'Sarah O.', location: 'Kampala, Uganda', text: 'Perfect for students! I chat for 2 hours a day after class and earn enough to cover my tuition and expenses.' },
            ].map((t) => (
              <div key={t.name} className="bg-primary-500/30 backdrop-blur-sm rounded-xl p-6">
                <div className="flex text-yellow-400 mb-4">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-current" />)}
                </div>
                <p className="text-primary-100 mb-4">{t.text}</p>
                <div>
                  <p className="font-bold">{t.name}</p>
                  <p className="text-sm text-primary-200">{t.location}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4 font-heading">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-3">
            {faqs.map((faq) => (
              <div key={faq.q} className="border border-gray-200 rounded-xl overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === faq.q ? null : faq.q)}
                  className="w-full flex items-center justify-between p-4 text-left font-medium text-gray-900 hover:bg-gray-50 transition-colors"
                >
                  {faq.q}
                  <ChevronDown className={`w-5 h-5 text-gray-500 transition-transform ${openFaq === faq.q ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === faq.q && (
                  <div className="p-4 pt-0 text-gray-600 text-sm">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-blue-700 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-4 font-heading">Ready to Start Earning?</h2>
          <p className="text-xl text-primary-100 mb-8">
            Join thousands of East Africans making money from home. Sign up free today!
          </p>
          <Link to="/register">
            <Button size="lg" className="bg-yellow-400 text-gray-900 hover:bg-yellow-300 text-lg px-10">
              Create Your Free Account
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
