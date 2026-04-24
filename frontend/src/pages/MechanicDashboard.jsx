import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { FiCalendar, FiCheck, FiX, FiSave, FiPlus } from 'react-icons/fi';
import API from '../utils/api';
import Loader from '../components/Loader';

const statusColor = {
  pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  confirmed: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  completed: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

const MechanicDashboard = () => {
  const [tab, setTab] = useState('bookings');
  const [profile, setProfile] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    shopName: '',
    specialization: ['car'],
    experience: 0,
    description: '',
    phone: '',
    location: { address: '', lat: 17.385, lng: 78.4867 },
    availability: 'available',
    services: '',
    priceRange: '₹₹',
  });

  const load = async () => {
    setLoading(true);
    try {
      const [p, b] = await Promise.all([
        API.get('/mechanics/me/profile'),
        API.get('/bookings/mechanic').catch(() => ({ data: { bookings: [] } })),
      ]);
      setProfile(p.data.mechanic);
      if (p.data.mechanic) {
        setForm({
          ...p.data.mechanic,
          services: p.data.mechanic.services?.join(', ') || '',
        });
      }
      setBookings(b.data.bookings);
    } catch (err) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        services: typeof form.services === 'string'
          ? form.services.split(',').map((s) => s.trim()).filter(Boolean)
          : form.services,
        experience: Number(form.experience),
      };
      if (profile) {
        await API.put(`/mechanics/${profile._id}`, payload);
        toast.success('Profile updated');
      } else {
        await API.post('/mechanics', payload);
        toast.success('Profile created');
      }
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const updateBookingStatus = async (id, status) => {
    try {
      await API.put(`/bookings/${id}`, { status });
      toast.success(`Booking ${status}`);
      load();
    } catch {
      toast.error('Failed to update');
    }
  };

  const toggleSpec = (s) => {
    const arr = form.specialization || [];
    setForm({
      ...form,
      specialization: arr.includes(s) ? arr.filter((x) => x !== s) : [...arr, s],
    });
  };

  if (loading) return <Loader full />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <h1 className="text-3xl font-bold mb-2">Mechanic Dashboard</h1>
      <p className="text-gray-500 mb-6">
        {profile ? profile.shopName : 'Set up your shop profile to get started'}
      </p>

      {profile && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="card p-5">
            <div className="text-sm text-gray-500">Rating</div>
            <div className="text-3xl font-bold">⭐ {profile.rating?.toFixed(1) || '0.0'}</div>
          </div>
          <div className="card p-5">
            <div className="text-sm text-gray-500">Reviews</div>
            <div className="text-3xl font-bold">{profile.totalReviews || 0}</div>
          </div>
          <div className="card p-5">
            <div className="text-sm text-gray-500">Bookings</div>
            <div className="text-3xl font-bold">{bookings.length}</div>
          </div>
          <div className="card p-5">
            <div className="text-sm text-gray-500">Pending</div>
            <div className="text-3xl font-bold">
              {bookings.filter((b) => b.status === 'pending').length}
            </div>
          </div>
        </div>
      )}

      <div className="flex border-b border-gray-200 dark:border-gray-800 mb-6">
        {[
          { k: 'bookings', l: 'Bookings' },
          { k: 'profile', l: profile ? 'Edit Profile' : 'Create Profile' },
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

      {tab === 'bookings' ? (
        !profile ? (
          <div className="card p-12 text-center">
            <p className="text-gray-500 mb-4">Create your profile first to start receiving bookings.</p>
            <button onClick={() => setTab('profile')} className="btn-primary">
              <FiPlus /> Create Profile
            </button>
          </div>
        ) : bookings.length === 0 ? (
          <div className="card p-12 text-center">
            <FiCalendar size={48} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500">No bookings yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {bookings.map((b) => (
              <div key={b._id} className="card p-5">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1 flex-wrap">
                      <h3 className="font-semibold">{b.userId?.name}</h3>
                      <span className={`badge ${statusColor[b.status]}`}>{b.status}</span>
                    </div>
                    <div className="text-sm text-gray-500 space-y-0.5">
                      <div>
                        {b.serviceType} · <span className="capitalize">{b.vehicleType}</span>
                      </div>
                      <div>📅 {new Date(b.date).toLocaleString()}</div>
                      <div>📞 {b.userId?.phone} · ✉ {b.userId?.email}</div>
                      {b.notes && <div className="italic">"{b.notes}"</div>}
                    </div>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {b.status === 'pending' && (
                      <>
                        <button
                          onClick={() => updateBookingStatus(b._id, 'confirmed')}
                          className="btn-primary py-2 text-xs"
                        >
                          <FiCheck /> Confirm
                        </button>
                        <button
                          onClick={() => updateBookingStatus(b._id, 'cancelled')}
                          className="btn-outline py-2 text-xs"
                        >
                          <FiX /> Decline
                        </button>
                      </>
                    )}
                    {b.status === 'confirmed' && (
                      <button
                        onClick={() => updateBookingStatus(b._id, 'completed')}
                        className="btn-primary py-2 text-xs"
                      >
                        <FiCheck /> Mark Complete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <form onSubmit={saveProfile} className="card p-6 max-w-3xl space-y-5">
          <div>
            <label className="label">Shop Name</label>
            <input
              type="text"
              required
              className="input"
              value={form.shopName}
              onChange={(e) => setForm({ ...form, shopName: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Experience (years)</label>
              <input
                type="number"
                min="0"
                className="input"
                value={form.experience}
                onChange={(e) => setForm({ ...form, experience: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Phone</label>
              <input
                type="tel"
                required
                className="input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="label">Specializations</label>
            <div className="flex flex-wrap gap-2">
              {['bike', 'car', 'truck', 'bus', 'auto'].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleSpec(s)}
                  className={`px-4 py-1.5 rounded-full border-2 text-sm capitalize transition ${
                    form.specialization?.includes(s)
                      ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-900/20'
                      : 'border-gray-200 dark:border-gray-700'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Description</label>
            <textarea
              className="input min-h-[80px]"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div>
            <label className="label">Services (comma separated)</label>
            <input
              type="text"
              className="input"
              placeholder="Oil Change, Brake Service, Engine Repair"
              value={form.services}
              onChange={(e) => setForm({ ...form, services: e.target.value })}
            />
          </div>

          <div>
            <label className="label">Shop Address</label>
            <input
              type="text"
              required
              className="input mb-2"
              placeholder="Full address"
              value={form.location?.address || ''}
              onChange={(e) =>
                setForm({ ...form, location: { ...form.location, address: e.target.value } })
              }
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                step="any"
                required
                className="input"
                placeholder="Latitude"
                value={form.location?.lat || ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    location: { ...form.location, lat: Number(e.target.value) },
                  })
                }
              />
              <input
                type="number"
                step="any"
                required
                className="input"
                placeholder="Longitude"
                value={form.location?.lng || ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    location: { ...form.location, lng: Number(e.target.value) },
                  })
                }
              />
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.geolocation?.getCurrentPosition((pos) =>
                  setForm({
                    ...form,
                    location: {
                      ...form.location,
                      lat: pos.coords.latitude,
                      lng: pos.coords.longitude,
                    },
                  })
                );
              }}
              className="text-xs text-brand-500 mt-1 hover:underline"
            >
              📍 Use my current location
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Availability</label>
              <select
                className="input"
                value={form.availability}
                onChange={(e) => setForm({ ...form, availability: e.target.value })}
              >
                <option value="available">Available</option>
                <option value="busy">Busy</option>
                <option value="offline">Offline</option>
              </select>
            </div>
            <div>
              <label className="label">Price Range</label>
              <select
                className="input"
                value={form.priceRange}
                onChange={(e) => setForm({ ...form, priceRange: e.target.value })}
              >
                <option value="₹">₹ Budget</option>
                <option value="₹₹">₹₹ Moderate</option>
                <option value="₹₹₹">₹₹₹ Premium</option>
              </select>
            </div>
          </div>

          <button type="submit" disabled={saving} className="btn-primary">
            <FiSave /> {saving ? 'Saving...' : profile ? 'Update Profile' : 'Create Profile'}
          </button>
        </form>
      )}
    </div>
  );
};

export default MechanicDashboard;
