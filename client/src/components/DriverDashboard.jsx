import { useState, useEffect } from 'react';
import api from '../api/axios';
import {
  Truck,
  PackageCheck,
  MapPin,
  Scale,
  Phone,
  RefreshCw,
  CheckCircle2,
  Navigation,
} from 'lucide-react';

const STATUS_FLOW = ['ASSIGNED', 'PICKED_UP', 'IN_TRANSIT', 'DELIVERED'];

export default function DriverDashboard() {
  const [availableJobs, setAvailableJobs] = useState([]);
  const [myJobs, setMyJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchDeliveries = async () => {
    setLoading(true);
    setError('');
    try {
      const [availRes, myRes] = await Promise.all([
        api.get('/deliveries/available'),
        api.get('/deliveries/my-jobs'),
      ]);
      setAvailableJobs(availRes.data.data || []);
      setMyJobs(myRes.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load delivery jobs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeliveries();
  }, []);

  const handleAcceptJob = async (deliveryId) => {
    setActionLoadingId(deliveryId);
    setMessage('');
    setError('');
    try {
      const res = await api.put(`/deliveries/accept/${deliveryId}`);
      setMessage(res.data.message || 'Delivery job accepted!');
      await fetchDeliveries();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not accept this delivery job.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleStatusChange = async (deliveryId, newStatus) => {
    setActionLoadingId(deliveryId);
    setMessage('');
    setError('');
    try {
      await api.put(`/deliveries/status/${deliveryId}`, { status: newStatus });
      setMessage(`Delivery status updated to ${newStatus}.`);
      await fetchDeliveries();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const getCropLabel = (job) => {
    if (job.listingId && typeof job.listingId === 'object') {
      return `${job.listingId.cropName || 'Harvest Lot'}`;
    }
    return 'Harvest Lot';
  };

  const getFarmerInfo = (job) => {
    const farmer = job.listingId?.farmerId;
    if (!farmer || typeof farmer !== 'object') return null;
    return farmer;
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="bg-agri-light border border-agri-border text-agri-dark text-xs font-bold px-3 py-1 rounded-full uppercase">
            Logistics & Transport Portal
          </span>
          <h1 className="text-3xl font-black text-gray-900 mt-2">
            Driver Dashboard
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Accept available wholesale harvest pickups and update live transit statuses.
          </p>
        </div>

        <button
          onClick={fetchDeliveries}
          className="inline-flex items-center gap-2 bg-white border border-agri-border hover:border-agri-green text-agri-dark font-bold text-sm px-4 py-2.5 rounded-2xl transition cursor-pointer self-start"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh Jobs
        </button>
      </div>

      {message && (
        <div className="bg-agri-light border border-agri-green/40 text-agri-dark p-4 rounded-2xl text-sm font-semibold">
          {message}
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-2xl text-sm font-semibold">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="bg-white border border-agri-border/80 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Available Pickups
            </span>
            <PackageCheck size={18} className="text-agri-green" />
          </div>
          <p className="text-3xl font-black text-agri-dark">{availableJobs.length}</p>
        </div>

        <div className="bg-white border border-agri-border/80 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
              My Assigned Jobs
            </span>
            <Truck size={18} className="text-agri-green" />
          </div>
          <p className="text-3xl font-black text-gray-900">{myJobs.length}</p>
        </div>
      </div>

      {/* My Assigned Deliveries */}
      <div className="bg-white border border-agri-border/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5">
          <Navigation className="text-agri-green" size={22} />
          <h2 className="text-xl font-extrabold text-gray-900">My Assigned Deliveries</h2>
        </div>

        {loading ? (
          <p className="text-sm text-gray-400 py-6">Loading your delivery jobs...</p>
        ) : myJobs.length === 0 ? (
          <p className="text-sm text-gray-500 bg-gray-50 p-5 rounded-2xl border border-gray-100">
            You haven&apos;t accepted any delivery jobs yet. Pick one from Available Jobs below!
          </p>
        ) : (
          <div className="space-y-4">
            {myJobs.map((job) => {
              const farmer = getFarmerInfo(job);
              return (
                <div
                  key={job._id}
                  className="border border-agri-border/80 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-lg font-black text-gray-900">
                        {getCropLabel(job)}
                      </span>
                      <span className="text-xs font-bold uppercase px-2.5 py-0.5 rounded-full bg-agri-mint text-agri-dark">
                        {job.status}
                      </span>
                      {job.cargoWeightKg && (
                        <span className="text-xs font-semibold text-gray-500 inline-flex items-center gap-1">
                          <Scale size={13} /> {job.cargoWeightKg} kg
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-gray-500 flex items-center gap-1.5">
                      <MapPin size={13} className="text-agri-green" />
                      Pickup: <strong>{job.pickupLocation || job.listingId?.pickupLocation || 'Farm'}</strong>
                      {job.dropLocation && (
                        <>
                          {' '}→ Drop: <strong>{job.dropLocation}</strong>
                        </>
                      )}
                    </p>

                    {farmer && (
                      <p className="text-xs text-gray-500 flex items-center gap-1.5">
                        <Phone size={13} className="text-agri-green" />
                        Farmer: <strong>{farmer.name}</strong> {farmer.phone ? `(${farmer.phone})` : ''}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="text-xs font-bold text-gray-500">Update Status:</label>
                    <select
                      value={job.status}
                      disabled={actionLoadingId === job._id}
                      onChange={(e) => handleStatusChange(job._id, e.target.value)}
                      className="border border-agri-border rounded-xl px-3 py-2 text-xs font-bold text-agri-dark bg-white focus:outline-none focus:border-agri-green cursor-pointer"
                    >
                      {STATUS_FLOW.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Available Delivery Jobs */}
      <div className="bg-white border border-agri-border/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5">
          <PackageCheck className="text-agri-green" size={22} />
          <h2 className="text-xl font-extrabold text-gray-900">Available Delivery Jobs</h2>
        </div>

        {loading ? (
          <p className="text-sm text-gray-400 py-6">Loading available jobs...</p>
        ) : availableJobs.length === 0 ? (
          <p className="text-sm text-gray-500 bg-gray-50 p-5 rounded-2xl border border-gray-100">
            No pending delivery jobs right now. Closed auctions will generate new jobs automatically.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {availableJobs.map((job) => {
              const farmer = getFarmerInfo(job);
              return (
                <div
                  key={job._id}
                  className="border border-agri-border/80 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-agri-green transition"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                        {job.status}
                      </span>
                      {job.cargoWeightKg && (
                        <span className="text-xs font-bold text-gray-600 flex items-center gap-1">
                          <Scale size={13} className="text-agri-green" /> {job.cargoWeightKg} kg
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg font-black text-gray-900">{getCropLabel(job)}</h3>

                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <MapPin size={13} className="text-agri-green" />
                      {job.pickupLocation || job.listingId?.pickupLocation || 'Pickup location'}
                      {job.dropLocation ? ` → ${job.dropLocation}` : ''}
                    </p>

                    {farmer && (
                      <p className="text-xs text-gray-500 flex items-center gap-1">
                        <Phone size={13} className="text-agri-green" />
                        {farmer.name} {farmer.phone ? `• ${farmer.phone}` : ''}
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => handleAcceptJob(job._id)}
                    disabled={actionLoadingId === job._id}
                    className="w-full bg-agri-green hover:bg-agri-dark disabled:opacity-60 text-white font-bold py-2.5 px-4 rounded-xl text-xs inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <CheckCircle2 size={15} />
                    <span>{actionLoadingId === job._id ? 'Accepting...' : 'Accept Delivery Job'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}