import { useState, useEffect, useContext } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../api/axios';
import {
  Sprout,
  PlusCircle,
  Scale,
  MapPin,
  Clock,
  Tag,
  DollarSign,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Package,
} from 'lucide-react';

const CATEGORIES = [
  'Vegetables (Upcountry)',
  'Vegetables (Lowcountry)',
  'Fruits',
  'Grains & Rice',
  'Spices',
  'Root Crops',
];

export default function FarmerDashboard() {
  const { user } = useContext(AuthContext);

  const [myListings, setMyListings] = useState([]);
  const [loadingListings, setLoadingListings] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [formData, setFormData] = useState({
    cropName: '',
    category: 'Vegetables (Upcountry)',
    quantityKg: '',
    startingPrice: '',
    pickupLocation: user?.district ? `${user.district} Economic Center / Farm` : '',
    auctionHours: '24',
    imageUrl: '',
  });

  // Farmer කෙනෙක් නෙවෙයි නම් home page එකට යවන්න
  if (!user || user.role !== 'FARMER') {
    return <Navigate to="/auth" replace />;
  }

  const fetchMyListings = async () => {
    try {
      const res = await api.get('/listings');
      const allListings = res.data.data || [];
      const userId = user.id || user._id;
      const filtered = allListings.filter(
        (item) => (item.farmerId?._id || item.farmerId) === userId
      );
      setMyListings(filtered);
    } catch (err) {
      console.error('Error fetching farmer listings:', err);
    } finally {
      setLoadingListings(false);
    }
  };

  useEffect(() => {
    fetchMyListings();
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      const payload = {
        cropName: formData.cropName.trim(),
        category: formData.category,
        quantityKg: Number(formData.quantityKg),
        startingPrice: Number(formData.startingPrice),
        pickupLocation: formData.pickupLocation.trim(),
        auctionHours: Number(formData.auctionHours),
        imageUrl: formData.imageUrl.trim() || undefined,
      };

      const res = await api.post('/listings', payload);
      if (res.data.success) {
        setSuccessMsg('Harvest listing published to Live Auctions!');
        setFormData({
          cropName: '',
          category: 'Vegetables (Upcountry)',
          quantityKg: '',
          startingPrice: '',
          pickupLocation: user?.district ? `${user.district} Economic Center / Farm` : '',
          auctionHours: '24',
          imageUrl: '',
        });
        fetchMyListings();
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to create listing. Please check all fields.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-12">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl border border-agri-border p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 bg-agri-light border border-agri-border text-agri-dark text-xs font-bold px-3.5 py-1.5 rounded-full">
            <Sprout size={14} className="text-agri-green" />
            <span>Farmer Seller Portal • {user.district}</span>
          </div>
          <h1 className="text-3xl font-black text-agri-dark tracking-tight">
            Welcome back, {user.name}
          </h1>
          <p className="text-gray-600 text-sm sm:text-base">
            List your fresh harvest for wholesale buyers across Sri Lanka and track live bids in real time.
          </p>
        </div>

        <div className="bg-agri-light border border-agri-border px-6 py-4 rounded-2xl text-center shrink-0">
          <span className="text-xs font-bold text-agri-green uppercase tracking-wider block">
            Active Auctions
          </span>
          <span className="text-3xl font-black text-agri-dark">{myListings.length}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Create New Harvest Listing Form */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-agri-border p-7 sm:p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-agri-green text-white p-2.5 rounded-xl">
              <PlusCircle size={22} />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-agri-dark">Post New Harvest</h2>
              <p className="text-xs text-gray-500">Start a live wholesale auction</p>
            </div>
          </div>

          {error && (
            <div className="mb-5 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2.5">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-5 p-4 rounded-2xl bg-green-50 border border-green-200 text-agri-dark text-sm flex items-start gap-2.5">
              <CheckCircle2 size={18} className="text-agri-green shrink-0 mt-0.5" />
              <span className="font-semibold">{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                Crop Name
              </label>
              <div className="relative">
                <Sprout size={17} className="absolute left-3.5 top-3.5 text-agri-green" />
                <input
                  type="text"
                  name="cropName"
                  required
                  placeholder="e.g., Nuwara Eliya Carrots / Red Onions"
                  value={formData.cropName}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border border-gray-200 focus:border-agri-green focus:ring-2 focus:ring-agri-green/20 outline-none text-sm font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                Category
              </label>
              <div className="relative">
                <Tag size={17} className="absolute left-3.5 top-3.5 text-agri-green" />
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border border-gray-200 focus:border-agri-green focus:ring-2 focus:ring-agri-green/20 outline-none text-sm font-medium bg-white"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                  Quantity (kg)
                </label>
                <div className="relative">
                  <Scale size={17} className="absolute left-3.5 top-3.5 text-agri-green" />
                  <input
                    type="number"
                    name="quantityKg"
                    min="1"
                    required
                    placeholder="500"
                    value={formData.quantityKg}
                    onChange={handleChange}
                    className="w-full pl-10 pr-3 py-3 rounded-2xl border border-gray-200 focus:border-agri-green focus:ring-2 focus:ring-agri-green/20 outline-none text-sm font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                  Starting Bid (LKR)
                </label>
                <div className="relative">
                  <DollarSign size={17} className="absolute left-3.5 top-3.5 text-agri-green" />
                  <input
                    type="number"
                    name="startingPrice"
                    min="1"
                    required
                    placeholder="45000"
                    value={formData.startingPrice}
                    onChange={handleChange}
                    className="w-full pl-10 pr-3 py-3 rounded-2xl border border-gray-200 focus:border-agri-green focus:ring-2 focus:ring-agri-green/20 outline-none text-sm font-medium"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                Pickup Location
              </label>
              <div className="relative">
                <MapPin size={17} className="absolute left-3.5 top-3.5 text-agri-green" />
                <input
                  type="text"
                  name="pickupLocation"
                  required
                  placeholder="e.g., Dambulla Dedicated Economic Center"
                  value={formData.pickupLocation}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border border-gray-200 focus:border-agri-green focus:ring-2 focus:ring-agri-green/20 outline-none text-sm font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                Auction Duration
              </label>
              <div className="relative">
                <Clock size={17} className="absolute left-3.5 top-3.5 text-agri-green" />
                <select
                  name="auctionHours"
                  value={formData.auctionHours}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border border-gray-200 focus:border-agri-green focus:ring-2 focus:ring-agri-green/20 outline-none text-sm font-medium bg-white"
                >
                  <option value="6">6 Hours (Express Auction)</option>
                  <option value="12">12 Hours</option>
                  <option value="24">24 Hours (Standard)</option>
                  <option value="48">48 Hours (2 Days)</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 bg-agri-green hover:bg-agri-dark disabled:opacity-60 text-white font-bold py-3.5 px-6 rounded-2xl transition shadow-md shadow-green-600/15 cursor-pointer"
            >
              {submitting ? 'Publishing Harvest...' : 'Publish Live Auction'}
            </button>
          </form>
        </div>

        {/* Right Column: Farmer's Active Listings */}
        <div className="lg:col-span-7 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-agri-dark flex items-center gap-2">
              <Package className="text-agri-green" size={22} />
              My Harvest Auctions
            </h2>
          </div>

          {loadingListings ? (
            <div className="space-y-4">
              {[1, 2].map((n) => (
                <div key={n} className="h-36 bg-white rounded-3xl border border-gray-100 animate-pulse" />
              ))}
            </div>
          ) : myListings.length === 0 ? (
            <div className="bg-white rounded-3xl border border-agri-border/70 p-12 text-center space-y-2">
              <p className="text-agri-dark font-bold text-lg">No active listings yet</p>
              <p className="text-gray-500 text-sm">
                Use the form on the left to post your first harvest lot for wholesale buyers.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {myListings.map((item) => (
                <div
                  key={item._id}
                  className="bg-white rounded-3xl border border-gray-100 hover:border-agri-green/40 p-6 shadow-sm transition flex flex-col sm:flex-row sm:items-center justify-between gap-5"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2.5">
                      <span className="bg-agri-light text-agri-dark border border-agri-border text-xs font-bold px-3 py-0.5 rounded-full">
                        {item.category}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-agri-green bg-agri-mint/60 px-3 py-0.5 rounded-full">
                        <span className="w-1.5 h-1.5 rounded-full bg-agri-green animate-pulse" />
                        {item.status}
                      </span>
                    </div>

                    <h3 className="text-lg font-extrabold text-gray-900">{item.cropName}</h3>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Scale size={14} className="text-agri-green" />
                        {item.quantityKg} kg
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin size={14} className="text-agri-green" />
                        {item.pickupLocation}
                      </span>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 border-t sm:border-t-0 pt-4 sm:pt-0 border-gray-100">
                    <div className="sm:text-right">
                      <span className="text-[11px] font-bold text-gray-400 uppercase block">
                        Highest Bid
                      </span>
                      <span className="text-xl font-black text-agri-dark">
                        LKR {item.currentHighestBid.toLocaleString()}
                      </span>
                    </div>

                    <Link
                      to={`/auction/${item._id}`}
                      className="inline-flex items-center gap-1.5 bg-agri-light hover:bg-agri-green text-agri-dark hover:text-white border border-agri-border text-xs font-bold px-4 py-2.5 rounded-xl transition"
                    >
                      <span>View Room</span>
                      <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}