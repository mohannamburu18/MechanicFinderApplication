import { useEffect, useState } from 'react';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { FiUsers, FiTool, FiCalendar, FiStar, FiTrash2, FiCheck } from 'react-icons/fi';
import { toast } from 'react-toastify';
import API from '../utils/api';
import Loader from '../components/Loader';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const monthName = (m) =>
  ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1];

const AdminDashboard = () => {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [s, u, b] = await Promise.all([
        API.get('/admin/stats'),
        API.get('/admin/users'),
        API.get('/admin/bookings'),
      ]);
      setStats(s.data.stats);
      setUsers(u.data.users);
      setBookings(b.data.bookings);
    } catch (err) {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const deleteUser = async (id) => {
    if (!confirm('Delete this user?')) return;
    try {
      await API.delete(`/admin/users/${id}`);
      toast.success('User deleted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const verifyMechanic = async (mechId, verified) => {
    try {
      await API.put(`/admin/mechanics/${mechId}/verify`, { verified });
      toast.success(verified ? 'Verified' : 'Unverified');
      load();
    } catch {
      toast.error('Failed');
    }
  };

  if (loading || !stats) return <Loader full />;

  const bookingsByMonthData = {
    labels: stats.bookingsByMonth.map((b) => `${monthName(b._id.m)} ${String(b._id.y).slice(2)}`),
    datasets: [
      {
        label: 'Bookings',
        data: stats.bookingsByMonth.map((b) => b.count),
        backgroundColor: 'rgba(249, 115, 22, 0.15)',
        borderColor: '#f97316',
        borderWidth: 2,
        fill: true,
        tension: 0.35,
        pointBackgroundColor: '#f97316',
      },
    ],
  };

  const statusData = {
    labels: stats.bookingsByStatus.map((s) => s._id),
    datasets: [
      {
        data: stats.bookingsByStatus.map((s) => s.count),
        backgroundColor: ['#fbbf24', '#3b82f6', '#22c55e', '#ef4444'],
        borderWidth: 0,
      },
    ],
  };

  const rolesData = {
    labels: stats.usersByRole.map((u) => u._id),
    datasets: [
      {
        label: 'Users',
        data: stats.usersByRole.map((u) => u.count),
        backgroundColor: ['#f97316', '#3b82f6', '#8b5cf6'],
        borderRadius: 8,
      },
    ],
  };

  const cardStats = [
    { label: 'Users', value: stats.users, icon: FiUsers, color: 'from-blue-500 to-blue-600' },
    { label: 'Mechanics', value: stats.mechanics, icon: FiTool, color: 'from-orange-500 to-red-500' },
    { label: 'Bookings', value: stats.bookings, icon: FiCalendar, color: 'from-purple-500 to-pink-500' },
    { label: 'Reviews', value: stats.reviews, icon: FiStar, color: 'from-yellow-500 to-amber-500' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
      <p className="text-gray-500 mb-6">Platform overview and management.</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {cardStats.map((s, i) => (
          <div key={i} className={`rounded-xl p-5 text-white bg-gradient-to-br ${s.color} shadow`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm opacity-90">{s.label}</span>
              <s.icon size={20} />
            </div>
            <div className="text-3xl font-bold">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="flex border-b border-gray-200 dark:border-gray-800 mb-6 overflow-x-auto">
        {[
          { k: 'overview', l: 'Overview' },
          { k: 'users', l: 'Users' },
          { k: 'bookings', l: 'All Bookings' },
          { k: 'mechanics', l: 'Top Mechanics' },
        ].map((t) => (
          <button
            key={t.k}
            onClick={() => setTab(t.k)}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition whitespace-nowrap ${
              tab === t.k
                ? 'border-brand-500 text-brand-500'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.l}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="card p-6 lg:col-span-2">
            <h3 className="font-semibold mb-4">Bookings Over Time</h3>
            <Line data={bookingsByMonthData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
          </div>
          <div className="card p-6">
            <h3 className="font-semibold mb-4">Booking Status</h3>
            <Doughnut data={statusData} options={{ responsive: true }} />
          </div>
          <div className="card p-6 lg:col-span-3">
            <h3 className="font-semibold mb-4">Users by Role</h3>
            <Bar
              data={rolesData}
              options={{ responsive: true, plugins: { legend: { display: false } } }}
            />
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-900 text-left">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="border-t border-gray-100 dark:border-gray-800">
                    <td className="px-4 py-3 font-medium">{u.name}</td>
                    <td className="px-4 py-3 text-gray-500">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className="badge bg-gray-100 dark:bg-gray-800 capitalize">{u.role}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      {u.role !== 'admin' && (
                        <button
                          onClick={() => deleteUser(u._id)}
                          className="text-red-500 hover:underline text-xs flex items-center gap-1"
                        >
                          <FiTrash2 /> Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'bookings' && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-900 text-left">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Mechanic</th>
                  <th className="px-4 py-3">Service</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b._id} className="border-t border-gray-100 dark:border-gray-800">
                    <td className="px-4 py-3 font-medium">{b.userId?.name}</td>
                    <td className="px-4 py-3">{b.mechanicId?.shopName}</td>
                    <td className="px-4 py-3">{b.serviceType}</td>
                    <td className="px-4 py-3 text-gray-500">
                      {new Date(b.date).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <span className="badge bg-gray-100 dark:bg-gray-800 capitalize">
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'mechanics' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {stats.topMechanics.map((m) => (
            <div key={m._id} className="card p-5 flex items-center justify-between">
              <div>
                <div className="font-semibold">{m.shopName}</div>
                <div className="text-sm text-gray-500">{m.userId?.name}</div>
                <div className="text-sm mt-1">
                  ⭐ {m.rating?.toFixed(1)} · {m.totalReviews} reviews
                </div>
              </div>
              <button
                onClick={() => verifyMechanic(m._id, !m.verified)}
                className={m.verified ? 'btn-outline py-2 text-xs' : 'btn-primary py-2 text-xs'}
              >
                <FiCheck /> {m.verified ? 'Verified' : 'Verify'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
