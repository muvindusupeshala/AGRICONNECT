import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Sprout, Mail, Lock, User, Phone, MapPin, ShieldCheck } from 'lucide-react';

const SRI_LANKA_DISTRICTS = [
  'Ampara',
  'Anuradhapura',
  'Badulla',
  'Batticaloa',
  'Colombo',
  'Galle',
  'Gampaha',
  'Hambantota',
  'Jaffna',
  'Kalutara',
  'Kandy',
  'Kegalle',
  'Kilinochchi',
  'Kurunegala',
  'Mannar',
  'Matale',
  'Matara',
  'Monaragala',
  'Mullaitivu',
  'Nuwara Eliya',
  'Polonnaruwa',
  'Puttalam',
  'Ratnapura',
  'Trincomalee',
  'Vavuniya',
];

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'BUYER',
    phone: '',
    district: 'Gampaha',
  });
  const [error, setError] = useState('');
  const { login, register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isLogin) {
        await login(formData.email, formData.password);
      } else {
        await register(formData);
      }
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please verify your details.');
    }
  };

  return (
    <div className="min-h-[85vh] bg-gradient-to-b from-agri-light to-white flex items-center justify-center py-12 px-4 sm:px-6">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-xl shadow-green-900/5 border border-agri-border/70 p-8 sm:p-10">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-agri-mint text-agri-green rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
            <Sprout size={30} />
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-agri-dark tracking-tight">
            {isLogin ? 'Welcome Back' : 'Create Your Account'}
          </h2>
          <p className="text-sm text-gray-500 mt-2">
            {isLogin
              ? 'Sign in to access live Sri Lankan agricultural auctions'
              : 'Join AgriConnect as a Farmer, Wholesale Buyer, or Driver'}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 bg-agri-light p-1.5 rounded-2xl mb-8 border border-agri-border/50">
          <button
            type="button"
            onClick={() => { setIsLogin(true); setError(''); }}
            className={`py-2.5 text-sm font-bold rounded-xl transition-all cursor-pointer ${
              isLogin
                ? 'bg-white text-agri-dark shadow-sm'
                : 'text-gray-500 hover:text-agri-dark'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setIsLogin(false); setError(''); }}
            className={`py-2.5 text-sm font-bold rounded-xl transition-all cursor-pointer ${
              !isLogin
                ? 'bg-white text-agri-dark shadow-sm'
                : 'text-gray-500 hover:text-agri-dark'
            }`}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl text-sm mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {!isLogin && (
            <>
              <div>
                <label className="block text-xs font-bold text-agri-dark uppercase tracking-wider mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <User size={18} className="absolute left-4 top-3.5 text-agri-green/70" />
                  <input
                    type="text"
                    required
                    placeholder="e.g., Kamal Perera"
                    className="w-full pl-11 pr-4 py-3 bg-gray-50/70 border border-gray-200 rounded-2xl text-gray-800 placeholder-gray-400 focus:bg-white focus:border-agri-green focus:ring-4 focus:ring-agri-green/10 outline-none transition"
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-agri-dark uppercase tracking-wider mb-2">
                    Account Role
                  </label>
                  <select
                    className="w-full px-4 py-3 bg-gray-50/70 border border-gray-200 rounded-2xl text-gray-800 font-medium focus:bg-white focus:border-agri-green focus:ring-4 focus:ring-agri-green/10 outline-none transition cursor-pointer"
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  >
                    <option value="BUYER">Wholesale Buyer</option>
                    <option value="FARMER">Farmer</option>
                    <option value="DRIVER">Lorry Driver</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-agri-dark uppercase tracking-wider mb-2">
                    District (25)
                  </label>
                  <div className="relative">
                    <MapPin size={18} className="absolute left-3.5 top-3.5 text-agri-green/70 pointer-events-none" />
                    <select
                      required
                      value={formData.district}
                      onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 bg-gray-50/70 border border-gray-200 rounded-2xl text-gray-800 font-medium focus:bg-white focus:border-agri-green focus:ring-4 focus:ring-agri-green/10 outline-none transition cursor-pointer"
                    >
                      {SRI_LANKA_DISTRICTS.map((dist) => (
                        <option key={dist} value={dist}>
                          {dist}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-agri-dark uppercase tracking-wider mb-2">
                  Mobile Number
                </label>
                <div className="relative">
                  <Phone size={18} className="absolute left-4 top-3.5 text-agri-green/70" />
                  <input
                    type="text"
                    required
                    placeholder="077 123 4567"
                    className="w-full pl-11 pr-4 py-3 bg-gray-50/70 border border-gray-200 rounded-2xl text-gray-800 placeholder-gray-400 focus:bg-white focus:border-agri-green focus:ring-4 focus:ring-agri-green/10 outline-none transition"
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold text-agri-dark uppercase tracking-wider mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail size={18} className="absolute left-4 top-3.5 text-agri-green/70" />
              <input
                type="email"
                required
                placeholder="you@example.com"
                className="w-full pl-11 pr-4 py-3 bg-gray-50/70 border border-gray-200 rounded-2xl text-gray-800 placeholder-gray-400 focus:bg-white focus:border-agri-green focus:ring-4 focus:ring-agri-green/10 outline-none transition"
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-agri-dark uppercase tracking-wider mb-2">
              Password
            </label>
            <div className="relative">
              <Lock size={18} className="absolute left-4 top-3.5 text-agri-green/70" />
              <input
                type="password"
                required
                placeholder="••••••••"
                className="w-full pl-11 pr-4 py-3 bg-gray-50/70 border border-gray-200 rounded-2xl text-gray-800 placeholder-gray-400 focus:bg-white focus:border-agri-green focus:ring-4 focus:ring-agri-green/10 outline-none transition"
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-agri-green hover:bg-agri-dark text-white font-bold py-3.5 rounded-2xl transition-all shadow-lg shadow-green-600/20 mt-4 cursor-pointer"
          >
            {isLogin ? 'Sign In to AgriConnect' : 'Create Free Account'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-gray-100 flex items-center justify-center gap-2 text-xs text-gray-400">
          <ShieldCheck size={16} className="text-agri-green" />
          <span>Verified Sri Lankan Wholesale Agri-Network</span>
        </div>
      </div>
    </div>
  );
}