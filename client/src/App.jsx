import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { useContext } from 'react';
import LiveAuctionRoom from './components/LiveAuctionRoom';
import { Sprout, Gavel, User, LogOut } from 'lucide-react';

function Navbar() {
  const { user, logout } = useContext(AuthContext);

  return (
    <nav className="bg-white shadow-md border-b border-agri-light">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        <Link to="/" className="flex items-center gap-2 text-2xl font-black text-agri-dark">
          <Sprout className="text-agri-green" size={32} /> AgriConnect <span className="text-xs bg-agri-light text-agri-green px-2 py-0.5 rounded-full">Sri Lanka 2026</span>
        </Link>
        
        <div className="flex items-center gap-6">
          <Link to="/" className="text-gray-600 hover:text-agri-green font-medium">Market Prices</Link>
          <Link to="/auctions" className="text-gray-600 hover:text-agri-green font-medium flex items-center gap-1">
            <Gavel size={18} /> Live Auctions
          </Link>
          
          {user ? (
            <div className="flex items-center gap-4">
              <span className="text-sm font-bold text-agri-dark bg-agri-light px-3 py-1.5 rounded-xl flex items-center gap-1">
                <User size={16} /> {user.name} ({user.role})
              </span>
              <button
                onClick={logout}
                className="text-red-600 hover:text-red-700 p-2 rounded-lg transition"
                title="Logout"
              >
                <LogOut size={20} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500 font-medium">Test Bidding ID: Dambulla Carrot Auction</span>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

function Home() {
  return (
    <div className="max-w-7xl mx-auto p-8 text-center">
      <div className="bg-gradient-to-r from-agri-dark to-agri-green text-white rounded-3xl p-12 shadow-xl mb-12">
        <h1 className="text-4xl font-extrabold mb-4">Sri Lanka's Next-Gen AgriTech & Wholesale Auction Platform</h1>
        <p className="text-lg opacity-90 max-w-2xl mx-auto mb-8">
          Connecting farmers in Nuwara Eliya, Dambulla, and Keppetipola directly with wholesale buyers in Peliyagoda with real-time bidding & automated logistics.
        </p>
        <Link
          to="/auction/675b2a3b4c5d6e7f8a9b0c1d"
          className="bg-white text-agri-dark font-bold py-3 px-8 rounded-full shadow-lg hover:bg-agri-light transition duration-200 inline-block"
        >
          🚀 Join Sample Live Auction Room (Dambulla Carrots)
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50 font-sans">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/auction/:id" element={<LiveAuctionRoom />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}