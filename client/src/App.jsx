import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { useContext, useState, useEffect } from 'react';
import LiveAuctionRoom from './components/LiveAuctionRoom';
import BuyerDashboard from './components/BuyerDashboard';
import DriverDashboard from './components/DriverDashboard';
import AuthPage from './pages/AuthPage';
import FarmerDashboard from './pages/FarmerDashboard';
import api from './api/axios';
import {
  Sprout,
  Gavel,
  LogOut,
  TrendingUp,
  MapPin,
  ArrowRight,
  Scale,
  Leaf,
  LayoutDashboard,
  ShoppingBag,
  Truck,
} from 'lucide-react';

function Navbar() {
  const { user, logout } = useContext(AuthContext);

  return (
    <nav className="bg-white/95 backdrop-blur-md border-b border-agri-border/70 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="bg-agri-green text-white p-2 rounded-xl shadow-sm group-hover:bg-agri-dark transition">
            <Sprout size={24} />
          </div>
          <div>
            <span className="text-xl font-black text-agri-dark tracking-tight block leading-none">
              AgriConnect
            </span>
            <span className="text-[11px] font-semibold text-agri-green tracking-wider uppercase">
              Sri Lanka Wholesale
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-5">
          <Link
            to="/"
            className="text-sm font-semibold text-gray-600 hover:text-agri-green transition hidden sm:block"
          >
            Market & Auctions
          </Link>

          {user?.role === 'FARMER' && (
            <Link
              to="/farmer-dashboard"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-agri-dark bg-agri-light hover:bg-agri-mint/70 border border-agri-border px-4 py-2 rounded-xl transition"
            >
              <LayoutDashboard size={16} className="text-agri-green" />
              <span>Farmer Dashboard</span>
            </Link>
          )}

          {user?.role === 'BUYER' && (
            <Link
              to="/buyer-dashboard"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-agri-dark bg-agri-light hover:bg-agri-mint/70 border border-agri-border px-4 py-2 rounded-xl transition"
            >
              <ShoppingBag size={16} className="text-agri-green" />
              <span>Buyer Dashboard</span>
            </Link>
          )}

          {user?.role === 'DRIVER' && (
            <Link
              to="/driver-dashboard"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-agri-dark bg-agri-light hover:bg-agri-mint/70 border border-agri-border px-4 py-2 rounded-xl transition"
            >
              <Truck size={16} className="text-agri-green" />
              <span>Driver Dashboard</span>
            </Link>
          )}

          {user ? (
            <div className="flex items-center gap-3">
              <div className="bg-agri-light border border-agri-border px-4 py-2 rounded-2xl flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-agri-green text-white flex items-center justify-center text-xs font-bold">
                  {user.name?.charAt(0).toUpperCase()}
                </div>
                <div className="leading-tight">
                  <p className="text-sm font-bold text-agri-dark">{user.name}</p>
                  <p className="text-[10px] font-bold text-agri-green uppercase tracking-wider">
                    {user.role}
                  </p>
                </div>
              </div>
              <button
                onClick={logout}
                className="text-gray-400 hover:text-red-600 hover:bg-red-50 p-2.5 rounded-xl transition cursor-pointer"
                title="Logout"
              >
                <LogOut size={20} />
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              className="bg-agri-green hover:bg-agri-dark text-white text-sm font-bold px-6 py-2.5 rounded-2xl transition shadow-md shadow-green-600/15"
            >
              Sign In / Join
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

function Home() {
  const [listings, setListings] = useState([]);
  const [marketPrices, setMarketPrices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [listingsRes, pricesRes] = await Promise.all([
          api.get('/listings'),
          api.get('/market-prices'),
        ]);
        setListings(listingsRes.data.data || []);
        setMarketPrices(pricesRes.data.data || []);
      } catch (err) {
        console.error('Error fetching data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-14">
      {/* Hero Section */}
      <div className="bg-white rounded-3xl border border-agri-border p-8 sm:p-12 shadow-sm relative overflow-hidden">
        <div className="absolute -right-16 -top-16 w-72 h-72 bg-agri-mint/50 rounded-full blur-3xl pointer-events-none" />
        <div className="relative max-w-2xl space-y-5">
          <div className="inline-flex items-center gap-2 bg-agri-light border border-agri-border text-agri-dark text-xs font-bold px-3.5 py-1.5 rounded-full">
            <Leaf size={14} className="text-agri-green" />
            <span>Direct Farm-to-Market Platform • 2026</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-agri-dark leading-tight tracking-tight">
            Fresh Harvests, Fair Prices, <span className="text-agri-green">Live Bidding.</span>
          </h1>
          <p className="text-gray-600 text-base sm:text-lg leading-relaxed">
            Connecting Sri Lankan farmers from Nuwara Eliya, Dambulla, and Keppetipola directly with wholesale buyers through transparent real-time auctions.
          </p>
        </div>
      </div>

      {/* Economic Center Wholesale Benchmarks */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-xs font-bold text-agri-green uppercase tracking-widest">
              Economic Center Rates
            </span>
            <h2 className="text-2xl font-extrabold text-agri-dark flex items-center gap-2.5 mt-1">
              <TrendingUp className="text-agri-green" size={24} />
              Today&apos;s Wholesale Benchmarks
            </h2>
          </div>
          <span className="text-xs font-medium text-gray-400">Updated daily (LKR per 1 kg)</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {marketPrices.slice(0, 4).map((item) => (
            <div
              key={item._id}
              className="bg-white p-6 rounded-2xl border border-gray-100 hover:border-agri-border shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <span className="inline-block text-[11px] font-bold text-agri-green bg-agri-light px-3 py-1 rounded-full uppercase tracking-wider mb-3">
                  {item.marketLocation}
                </span>
                <h3 className="text-lg font-bold text-gray-900">{item.cropName}</h3>
              </div>

              <div className="mt-5 pt-4 border-t border-gray-100 flex items-baseline justify-between">
                <span className="text-xs font-semibold text-gray-400">Range</span>
                <p className="text-xl font-black text-agri-dark">
                  Rs. {item.minPrice} – {item.maxPrice}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Active Live Auctions */}
      <section className="space-y-6">
        <div>
          <span className="text-xs font-bold text-agri-green uppercase tracking-widest">
            Real-Time Bidding
          </span>
          <h2 className="text-2xl font-extrabold text-agri-dark flex items-center gap-2.5 mt-1">
            <Gavel className="text-agri-green" size={24} />
            Active Harvest Auctions
          </h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-64 bg-white rounded-3xl border border-gray-100 animate-pulse" />
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="bg-white p-12 rounded-3xl text-center border border-agri-border/70">
            <p className="text-gray-500 font-medium">
              No active auctions right now. Farmers can post new harvest lots from the Farmer Dashboard!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {listings.map((item) => (
              <div
                key={item._id}
                className="bg-white rounded-3xl border border-gray-100 hover:border-agri-green/40 shadow-sm hover:shadow-xl hover:shadow-green-900/5 transition-all p-7 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <span className="bg-agri-light text-agri-dark border border-agri-border text-xs font-bold px-3.5 py-1 rounded-full">
                      {item.category}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-agri-green bg-agri-mint/60 px-3 py-1 rounded-full">
                      <span className="w-2 h-2 rounded-full bg-agri-green animate-pulse" />
                      {item.status}
                    </span>
                  </div>

                  <h3 className="text-xl font-extrabold text-gray-900 mb-3">
                    {item.cropName}
                  </h3>

                  <div className="space-y-2 text-sm text-gray-500 mb-6">
                    <div className="flex items-center gap-2">
                      <MapPin size={16} className="text-agri-green shrink-0" />
                      <span>{item.pickupLocation}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Scale size={16} className="text-agri-green shrink-0" />
                      <span>Available Lot: <strong className="text-gray-700">{item.quantityKg} kg</strong></span>
                    </div>
                  </div>

                  <div className="bg-agri-light/80 border border-agri-border/80 p-4 rounded-2xl">
                    <span className="text-xs font-semibold text-agri-dark/70 uppercase tracking-wider block mb-1">
                      Current Highest Bid
                    </span>
                    <span className="text-2xl font-black text-agri-dark">
                      LKR {item.currentHighestBid.toLocaleString()}
                    </span>
                  </div>
                </div>

                <Link
                  to={`/auction/${item._id}`}
                  className="mt-6 w-full bg-agri-green hover:bg-agri-dark text-white font-bold py-3.5 px-5 rounded-2xl flex items-center justify-center gap-2 transition shadow-md shadow-green-600/15"
                >
                  <span>Enter Bidding Room</span>
                  <ArrowRight size={18} />
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/farmer-dashboard" element={<FarmerDashboard />} />
              <Route path="/buyer-dashboard" element={<BuyerDashboard />} />
              <Route path="/driver-dashboard" element={<DriverDashboard />} />
              <Route path="/auction/:id" element={<LiveAuctionRoom />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}