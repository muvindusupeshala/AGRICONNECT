import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { Gavel, Trophy, TrendingUp, MapPin, Scale, ArrowUpRight, RefreshCw } from 'lucide-react';

export default function BuyerDashboard() {
  const { user } = useContext(AuthContext);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const currentUserId = user?.id || user?._id;

  const fetchBuyerAuctions = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/listings');
      setListings(res.data.data || []);
    } catch (err) {
      setError('Failed to load auction listings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBuyerAuctions();
  }, []);

  const isUserHighestBidder = (item) => {
    if (!currentUserId || !item.highestBidderId) return false;
    const bidderId =
      typeof item.highestBidderId === 'object'
        ? item.highestBidderId._id || item.highestBidderId.id
        : item.highestBidderId;
    return String(bidderId) === String(currentUserId);
  };

  const leadingActiveBids = listings.filter(
    (item) => item.status === 'ACTIVE' && isUserHighestBidder(item)
  );

  const wonAuctions = listings.filter(
    (item) => item.status === 'CLOSED' && isUserHighestBidder(item)
  );

  const activeOpportunities = listings.filter((item) => item.status === 'ACTIVE');

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="bg-agri-light border border-agri-border text-agri-dark text-xs font-bold px-3 py-1 rounded-full uppercase">
            Wholesale Buyer Portal
          </span>
          <h1 className="text-3xl font-black text-gray-900 mt-2">
            Buyer Dashboard
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Track your leading bids, won harvest lots, and active Sri Lankan farm auctions.
          </p>
        </div>

        <button
          onClick={fetchBuyerAuctions}
          className="inline-flex items-center gap-2 bg-white border border-agri-border hover:border-agri-green text-agri-dark font-bold text-sm px-4 py-2.5 rounded-2xl transition cursor-pointer self-start"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh Status
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-2xl text-sm">
          {error}
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white border border-agri-border/80 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Leading Active Bids
            </span>
            <TrendingUp size={18} className="text-agri-green" />
          </div>
          <p className="text-3xl font-black text-agri-dark">{leadingActiveBids.length}</p>
        </div>

        <div className="bg-white border border-agri-border/80 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Won Auctions
            </span>
            <Trophy size={18} className="text-amber-500" />
          </div>
          <p className="text-3xl font-black text-gray-900">{wonAuctions.length}</p>
        </div>

        <div className="bg-white border border-agri-border/80 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Live Auctions Open
            </span>
            <Gavel size={18} className="text-agri-green" />
          </div>
          <p className="text-3xl font-black text-gray-900">{activeOpportunities.length}</p>
        </div>
      </div>

      {/* Won Auctions Section */}
      <div className="bg-white border border-agri-border/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5">
          <Trophy className="text-amber-500" size={22} />
          <h2 className="text-xl font-extrabold text-gray-900">Won Harvest Lots</h2>
        </div>

        {loading ? (
          <p className="text-sm text-gray-400 py-6">Loading your won auctions...</p>
        ) : wonAuctions.length === 0 ? (
          <p className="text-sm text-gray-500 bg-gray-50 p-5 rounded-2xl border border-gray-100">
            No closed auctions won yet. Keep bidding on active farm listings below!
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {wonAuctions.map((lot) => (
              <div
                key={lot._id}
                className="border border-agri-border bg-agri-light/40 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-bold uppercase px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                      Won • Closed
                    </span>
                    <span className="text-xs font-semibold text-gray-500 flex items-center gap-1">
                      <Scale size={13} /> {lot.quantityKg} kg
                    </span>
                  </div>
                  <h3 className="text-lg font-black text-gray-900">{lot.cropName}</h3>
                  <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                    <MapPin size={13} className="text-agri-green" /> {lot.pickupLocation}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-agri-border/60">
                  <div>
                    <span className="text-[11px] font-bold uppercase text-gray-400 block">
                      Winning Bid
                    </span>
                    <span className="text-lg font-black text-agri-dark">
                      LKR {Number(lot.currentHighestBid || 0).toLocaleString()}
                    </span>
                  </div>
                  <Link
                    to={`/auction/${lot._id}`}
                    className="inline-flex items-center gap-1 text-xs font-bold bg-white border border-agri-border hover:border-agri-green text-agri-dark px-3.5 py-2 rounded-xl transition"
                  >
                    View Lot <ArrowUpRight size={14} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Active Auctions Directory */}
      <div className="bg-white border border-agri-border/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Gavel className="text-agri-green" size={22} />
            <h2 className="text-xl font-extrabold text-gray-900">Active Farm Auctions</h2>
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-gray-400 py-6">Loading active auctions...</p>
        ) : activeOpportunities.length === 0 ? (
          <p className="text-sm text-gray-500 bg-gray-50 p-5 rounded-2xl border border-gray-100">
            No active auctions right now. Check back shortly for fresh farmer harvests.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeOpportunities.map((lot) => {
              const leading = isUserHighestBidder(lot);
              return (
                <div
                  key={lot._id}
                  className="border border-agri-border/80 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-agri-green transition"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-agri-mint text-agri-dark">
                        Active
                      </span>
                      {leading && (
                        <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-green-600 text-white">
                          You're Leading
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-black text-gray-900">{lot.cropName}</h3>
                    <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                      <MapPin size={13} className="text-agri-green" /> {lot.pickupLocation} • {lot.quantityKg} kg
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <div>
                      <span className="text-[11px] font-bold uppercase text-gray-400 block">
                        Highest Bid
                      </span>
                      <span className="text-base font-black text-agri-dark">
                        LKR {Number(lot.currentHighestBid || lot.startingPrice || 0).toLocaleString()}
                      </span>
                    </div>
                    <Link
                      to={`/auction/${lot._id}`}
                      className="inline-flex items-center gap-1 text-xs font-bold bg-agri-green hover:bg-agri-dark text-white px-3.5 py-2 rounded-xl transition"
                    >
                      Bid Now <ArrowUpRight size={14} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}