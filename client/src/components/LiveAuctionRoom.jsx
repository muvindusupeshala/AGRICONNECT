import { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import socket from '../api/socket';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { Gavel, TrendingUp, Clock, MapPin, ShieldCheck } from 'lucide-react';

export default function LiveAuctionRoom() {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const [listing, setListing] = useState(null);
  const [bidAmount, setBidAmount] = useState('');
  const [bidsLog, setBidsLog] = useState([]);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    // Fetch listing details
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

    // Connect Socket & Join Room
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

    socket.on('auction_ended', (data) => {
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
      setError('Please login as a Buyer to place bids.');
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

  if (!listing) return <div className="p-10 text-center text-agri-dark font-semibold">Loading Live Auction Room...</div>;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-2 gap-8 p-8 border border-agri-light">
        
        {/* Left: Crop Details */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <span className="bg-agri-light text-agri-dark text-xs font-bold px-3 py-1 rounded-full uppercase">
              {listing.category}
            </span>
            <span className={`text-xs font-bold px-3 py-1 rounded-full ${listing.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {listing.status}
            </span>
          </div>

          <h1 className="text-3xl font-extrabold text-gray-900 mb-2">{listing.cropName}</h1>
          <p className="text-gray-600 flex items-center gap-1 mb-4">
            <MapPin size={18} className="text-agri-green" /> Pickup: {listing.pickupLocation} (Sri Lanka)
          </p>

          <div className="bg-gray-50 p-4 rounded-xl mb-6 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Quantity Available:</span>
              <span className="font-bold text-gray-800">{listing.quantityKg} kg</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Starting Price:</span>
              <span className="font-bold text-gray-800">LKR {listing.startingPrice.toLocaleString()}</span>
            </div>
          </div>

          <div className="border-t pt-4">
            <h3 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
              <ShieldCheck className="text-agri-green" /> Verified Sri Lankan Wholesale Produce
            </h3>
            <p className="text-xs text-gray-500">
              Prices benchmarked with Dambulla, Peliyagoda, and Keppetipola economic center wholesale rates.
            </p>
          </div>
        </div>

        {/* Right: Live Bidding Console */}
        <div className="bg-agri-light/40 p-6 rounded-2xl flex flex-col justify-between border border-agri-green/20">
          <div>
            <div className="text-center mb-6">
              <span className="text-sm font-medium text-gray-500 uppercase tracking-wider">Current Highest Bid</span>
              <div className="text-4xl font-black text-agri-dark mt-1">
                LKR {listing.currentHighestBid.toLocaleString()}
              </div>
            </div>

            {error && <div className="bg-red-100 text-red-700 p-3 rounded-lg text-sm mb-4">{error}</div>}
            {successMsg && <div className="bg-green-100 text-green-700 p-3 rounded-lg text-sm mb-4">{successMsg}</div>}

            {listing.status === 'ACTIVE' ? (
              <form onSubmit={handlePlaceBid} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Enter Your Bid (LKR)</label>
                  <input
                    type="number"
                    value={bidAmount}
                    onChange={(e) => setBidAmount(e.target.value)}
                    min={listing.currentHighestBid + 1}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-agri-green focus:outline-none font-bold text-lg"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-agri-green hover:bg-agri-dark text-white font-bold py-3 px-6 rounded-xl transition duration-200 flex items-center justify-center gap-2 shadow-lg"
                >
                  <Gavel size={20} /> Place Instant Bid
                </button>
              </form>
            ) : (
              <div className="text-center py-6 bg-red-50 rounded-xl text-red-600 font-bold">
                Auction Closed. Winning Bid Finalized.
              </div>
            )}
          </div>

          {/* Live Activity Log */}
          <div className="mt-6">
            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Live Bidding Activity</h4>
            <div className="bg-white rounded-xl p-3 h-36 overflow-y-auto space-y-2 border text-xs">
              {bidsLog.length === 0 ? (
                <p className="text-gray-400 text-center py-8">Waiting for bids in this room...</p>
              ) : (
                bidsLog.map((bid, idx) => (
                  <div key={idx} className="flex justify-between items-center border-b pb-1">
                    <span className="font-semibold text-agri-dark">New Bid Placed</span>
                    <span className="font-bold text-green-600">LKR {bid.bidAmount?.toLocaleString()}</span>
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