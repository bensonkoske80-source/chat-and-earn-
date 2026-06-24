import { Link } from 'react-router-dom';
import { MessageCircle, DollarSign, Shield, Mail } from 'lucide-react';

export default function Footer() {
  const links = {
    Platform: [
      { label: 'Home', to: '/' },
      { label: 'How It Works', to: '/#how-it-works' },
      { label: 'FAQ', to: '/#faq' },
    ],
    Support: [
      { label: 'Contact Us', to: 'mailto:support@chatandearn.com' },
      { label: 'Privacy Policy', to: '/privacy' },
      { label: 'Terms of Service', to: '/terms' },
    ],
    Payments: [
      { label: 'M-Pesa', to: '#' },
      { label: 'PayPal', to: '#' },
      { label: 'Bitcoin', to: '#' },
    ],
  };

  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <MessageCircle className="w-8 h-8 text-primary-400" />
              <span className="text-xl font-bold text-white">Chat & Earn $</span>
            </div>
            <p className="text-sm text-gray-400">
              Make money by chatting. Earn real cash for conversations on our platform.
            </p>
          </div>
          {Object.entries(links).map(([title, items]) => (
            <div key={title}>
              <h4 className="text-white font-semibold mb-4">{title}</h4>
              <ul className="space-y-2">
                {items.map((item) => (
                  <li key={item.label}>
                    <Link to={item.to} className="text-sm hover:text-white transition-colors">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-500">
          &copy; {new Date().getFullYear()} Chat & Earn $. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
