import { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import socket from '../api/socket';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { Gavel, MapPin, ShieldCheck, ArrowLeft, Scale, Tag } from 'lucide-react';

export default function LiveAuctionRoom() {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const [listing, setListing] = useState(null);
  const [bidAmount, setBidAmount] = useState('');
  const [bidsLog, setBidsLog] = useState([]);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    const fetchListing = async () => {
      try {
        const res = await api.get(`/listings/${id}`);
        setListing(res.data.data);
        setBidAmount(res.data.data.currentHighestBid + 1000);
      } catch (err) {
        setError('Failed to load auction details');
      }
    };
    fetchListing();

    socket.connect();
    socket.emit('join_auction', id);

    socket.on('bid_update', (data) => {
      setListing((prev) => ({
        ...prev,
        currentHighestBid: data.currentHighestBid,
        highestBidderId: data.highestBidderId,
      }));
      setBidsLog((prev) => [data, ...prev]);
    });

    socket.on('bid_error', (err) => {
      setError(err.message);
    });

    socket.on('auction_ended', () => {
      setListing((prev) => ({ ...prev, status: 'CLOSED' }));
      setSuccessMsg('Auction has concluded!');
    });

    return () => {
      socket.off('bid_update');
      socket.off('bid_error');
      socket.off('auction_ended');
      socket.disconnect();
    };
  }, [id]);

  const handlePlaceBid = (e) => {
    e.preventDefault();
    setError('');
    if (!user) {
      setError('Please sign in as a Wholesale Buyer to place bids.');
      return;
    }
    if (user.role !== 'BUYER' && user.role !== 'ADMIN') {
      setError('Only registered Buyers can participate in live auctions.');
      return;
    }

    socket.emit('place_bid', {
      listingId: id,
      buyerId: user.id || user._id,
      bidAmount: Number(bidAmount),
    });
  };

  if (!listing) {
    return (
      <div className="max-w-5xl mx-auto p-12 text-center text-agri-dark font-semibold">
        Loading Live Auction Room...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-agri-green transition"
      >
        <ArrowLeft size={16} /> Back to All Auctions
      </Link>

      <div className="bg-white rounded-3xl shadow-sm border border-agri-border/80 grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-10">
        
        {/* Left Column: Produce Details */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-8">
          <div>
            <div className="flex flex-wrap items-center gap-3 mb-5">
              <span className="bg-agri-light border border-agri-border text-agri-dark text-xs font-bold px-3.5 py-1 rounded-full uppercase">
                {listing.category}
              </span>
              <span
                className={`text-xs font-bold px-3.5 py-1 rounded-full ${
                  listing.status === 'ACTIVE'
                    ? 'bg-agri-mint text-agri-dark'
                    : 'bg-red-100 text-red-700'
                }`}
              >
                {listing.status}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black text-gray-900 mb-3">
              {listing.cropName}
            </h1>

            <p className="text-gray-500 flex items-center gap-2 text-base mb-8">
              <MapPin size={18} className="text-agri-green" />
              <span>Pickup Location: <strong className="text-gray-800">{listing.pickupLocation}</strong></span>
            </p>

            {/* Clean Info Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-gray-50 border border-gray-100 p-5 rounded-2xl">
                <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                  <Scale size={15} className="text-agri-green" />
                  <span>Total Quantity</span>
                </div>
                <p className="text-xl font-extrabold text-gray-900">{listing.quantityKg} kg</p>
              </div>

              <div className="bg-gray-50 border border-gray-100 p-5 rounded-2xl">
                <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                  <Tag size={15} className="text-agri-green" />
                  <span>Starting Base Price</span>
                </div>
                <p className="text-xl font-extrabold text-gray-900">
                  LKR {listing.startingPrice.toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-agri-light/60 border border-agri-border/60 p-5 rounded-2xl flex items-start gap-3.5">
            <ShieldCheck className="text-agri-green shrink-0 mt-0.5" size={22} />
            <div>
              <h3 className="text-sm font-bold text-agri-dark">
                Verified Sri Lankan Wholesale Produce
              </h3>
              <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                Benchmarked against Dambulla, Peliyagoda, and Keppetipola daily economic center wholesale rates.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Live Bidding Panel */}
        <div className="lg:col-span-5 bg-agri-light border border-agri-border rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div>
            <div className="bg-white rounded-2xl p-6 text-center shadow-sm border border-agri-border/60 mb-6">
              <span className="text-xs font-bold text-agri-green uppercase tracking-widest block mb-1">
                Current Highest Bid
              </span>
              <div className="text-3xl sm:text-4xl font-black text-agri-dark">
                LKR {listing.currentHighestBid.toLocaleString()}
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 p-3.5 rounded-2xl text-sm mb-5">
                {error}
              </div>
            )}
            {successMsg && (
              <div className="bg-green-100 text-green-800 p-3.5 rounded-2xl text-sm mb-5 font-medium">
                {successMsg}
              </div>
            )}

            {listing.status === 'ACTIVE' ? (
              <form onSubmit={handlePlaceBid} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-agri-dark uppercase tracking-wider mb-2">
                    Your Bid Offer (LKR)
                  </label>
                  <input
                    type="number"
                    value={bidAmount}
                    onChange={(e) => setBidAmount(e.target.value)}
                    min={listing.currentHighestBid + 1}
                    className="w-full px-4 py-3.5 bg-white rounded-2xl border border-agri-border focus:border-agri-green focus:ring-4 focus:ring-agri-green/15 outline-none font-extrabold text-lg text-gray-900"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-agri-green hover:bg-agri-dark text-white font-bold py-3.5 px-6 rounded-2xl transition flex items-center justify-center gap-2 shadow-lg shadow-green-600/20 cursor-pointer"
                >
                  <Gavel size={20} /> Place Instant Bid
                </button>
              </form>
            ) : (
              <div className="text-center py-6 bg-white border border-red-200 rounded-2xl text-red-600 font-bold text-sm">
                Auction Closed. Winning Bid Finalized.
              </div>
            )}
          </div>

          {/* Activity Feed */}
          <div>
            <h4 className="text-xs font-bold text-agri-dark uppercase tracking-wider mb-2.5">
              Live Bidding Feed
            </h4>
            <div className="bg-white rounded-2xl p-4 h-40 overflow-y-auto space-y-2.5 border border-agri-border/60 text-xs">
              {bidsLog.length === 0 ? (
                <p className="text-gray-400 text-center py-10">
                  No new bids yet. Be the first to bid!
                </p>
              ) : (
                bidsLog.map((bid, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between items-center bg-agri-light/60 px-3 py-2 rounded-xl"
                  >
                    <span className="font-semibold text-agri-dark">Bid Placed</span>
                    <span className="font-black text-agri-green">
                      LKR {bid.bidAmount?.toLocaleString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}