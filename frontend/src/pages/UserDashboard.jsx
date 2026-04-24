import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiCalendar, FiHeart, FiClock, FiX, FiTrash2 } from 'react-icons/fi';
import { toast } from 'react-toastify';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';
import MechanicCard from '../components/MechanicCard';

const statusColor = {
  pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  confirmed: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  completed: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

const UserDashboard = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState('bookings');
  const [bookings, setBookings] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [b, me] = await Promise.all([API.get('/bookings/user'), API.get('/auth/me')]);
      setBookings(b.data.bookings);
      setFavorites(me.data.user.favorites || []);
    } catch (err) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const cancelBooking = async (id) => {
    if (!confirm('Cancel this booking?')) return;
    try {
      await API.put(`/bookings/${id}`, { status: 'cancelled' });
      toast.success('Booking cancelled');
      load();
    } catch {
      toast.error('Failed to cancel');
    }
  };

  const deleteBooking = async (id) => {
    if (!confirm('Delete this booking permanently?')) return;
    try {
      await API.delete(`/bookings/${id}`);
      toast.success('Deleted');
      load();
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Hi, {user?.name?.split(' ')[0]} 👋</h1>
        <p className="text-gray-500 mt-1">Manage your bookings and favorites.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Bookings', value: bookings.length, icon: FiCalendar },
          { label: 'Pending', value: bookings.filter((b) => b.status === 'pending').length, icon: FiClock },
          { label: 'Completed', value: bookings.filter((b) => b.status === 'completed').length, icon: FiCalendar },
          { label: 'Favorites', value: favorites.length, icon: FiHeart },
        ].map((s, i) => (
          <div key={i} className="card p-5">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm text-gray-500">{s.label}</span>
              <s.icon className="text-brand-500" />
            </div>
            <div className="text-3xl font-bold">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="flex border-b border-gray-200 dark:border-gray-800 mb-6">
        {[
          { k: 'bookings', l: 'My Bookings' },
          { k: 'favorites', l: 'Favorites' },
        ].map((t) => (
          <button
            key={t.k}
            onClick={() => setTab(t.k)}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition ${
              tab === t.k
                ? 'border-brand-500 text-brand-500'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.l}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader />
      ) : tab === 'bookings' ? (
        bookings.length === 0 ? (
          <div className="card p-12 text-center">
            <FiCalendar size={48} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500 mb-4">No bookings yet</p>
            <Link to="/mechanics" className="btn-primary">Find a Mechanic</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {bookings.map((b) => (
              <div key={b._id} className="card p-5">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1 flex-wrap">
                      <h3 className="font-semibold">
                        {b.mechanicId?.shopName || 'Mechanic removed'}
                      </h3>
                      <span className={`badge ${statusColor[b.status]}`}>{b.status}</span>
                    </div>
                    <div className="text-sm text-gray-500 space-y-0.5">
                      <div>
                        {b.serviceType} · <span className="capitalize">{b.vehicleType}</span>
                      </div>
                      <div>{new Date(b.date).toLocaleString()}</div>
                      {b.notes && <div className="italic">"{b.notes}"</div>}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {b.status === 'pending' && (
                      <button
                        onClick={() => cancelBooking(b._id)}
                        className="btn-outline py-2 text-xs"
                      >
                        <FiX /> Cancel
                      </button>
                    )}
                    <button
                      onClick={() => deleteBooking(b._id)}
                      className="btn-outline py-2 text-xs text-red-500"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : favorites.length === 0 ? (
        <div className="card p-12 text-center">
          <FiHeart size={48} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">No favorites yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map((m) => (
            <MechanicCard key={m._id} mechanic={m} />
          ))}
        </div>
      )}
    </div>
  );
};

export default UserDashboard;
