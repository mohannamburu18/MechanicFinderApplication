import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FiMapPin, FiPhone, FiClock, FiCheckCircle, FiHeart, FiCalendar, FiMessageCircle } from 'react-icons/fi';
import { toast } from 'react-toastify';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/StarRating';
import MapView from '../components/MapView';
import Loader from '../components/Loader';

const MechanicDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const [mechanic, setMechanic] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submitting, setSubmitting] = useState(false);

  const isFav = user?.favorites?.some((f) => (f._id || f) === id);

  const load = async () => {
    setLoading(true);
    try {
      const [m, r] = await Promise.all([
        API.get(`/mechanics/${id}`),
        API.get(`/reviews/${id}`),
      ]);
      setMechanic(m.data.mechanic);
      setReviews(r.data.reviews);
    } catch (err) {
      toast.error('Failed to load mechanic');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const toggleFavorite = async () => {
    if (!user) return navigate('/login');
    try {
      const { data } = await API.post(`/auth/favorites/${id}`);
      updateUser({ ...user, favorites: data.favorites });
      toast.success(isFav ? 'Removed from favorites' : 'Added to favorites');
    } catch {
      toast.error('Failed to update favorites');
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    setSubmitting(true);
    try {
      await API.post('/reviews', { mechanicId: id, ...reviewForm });
      toast.success('Review posted!');
      setReviewForm({ rating: 5, comment: '' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post review');
    } finally {
      setSubmitting(false);
    }
  };

  const deleteReview = async (rid) => {
    if (!confirm('Delete this review?')) return;
    try {
      await API.delete(`/reviews/${rid}`);
      toast.success('Review deleted');
      load();
    } catch {
      toast.error('Failed to delete');
    }
  };

  if (loading) return <Loader full />;
  if (!mechanic) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      {/* Hero */}
      <div className="card overflow-hidden mb-6">
        <div className="h-56 bg-gradient-to-br from-brand-500 to-orange-600 relative">
          <img
            src={
              mechanic.images?.[0]?.url ||
              `https://source.unsplash.com/1200x400/?garage,mechanic,${mechanic._id}`
            }
            alt={mechanic.shopName}
            className="w-full h-full object-cover"
            onError={(e) => (e.target.style.display = 'none')}
          />
        </div>
        <div className="p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2 flex-wrap">
                <h1 className="text-3xl font-bold">{mechanic.shopName}</h1>
                {mechanic.verified && (
                  <span className="badge bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                    <FiCheckCircle className="mr-1" /> Verified
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3 mb-3">
                <StarRating value={mechanic.rating} size="md" />
                <span className="text-gray-600 dark:text-gray-400">
                  {mechanic.rating?.toFixed(1)} · {mechanic.totalReviews} reviews
                </span>
              </div>
              <div className="flex flex-wrap gap-2 mb-3">
                {mechanic.specialization?.map((s) => (
                  <span
                    key={s}
                    className="badge bg-brand-50 text-brand-700 dark:bg-brand-900/20 dark:text-brand-300 capitalize"
                  >
                    {s}
                  </span>
                ))}
              </div>
              <p className="text-gray-600 dark:text-gray-400">{mechanic.description}</p>
            </div>

            <div className="flex flex-col gap-2 md:min-w-[200px]">
              <Link to={`/book/${mechanic._id}`} className="btn-primary">
                <FiCalendar /> Book Service
              </Link>
              <a href={`tel:${mechanic.phone}`} className="btn-outline">
                <FiPhone /> Call Now
              </a>
              <button
                onClick={toggleFavorite}
                className={`btn-outline ${isFav ? 'text-red-500 border-red-300' : ''}`}
              >
                <FiHeart className={isFav ? 'fill-current' : ''} />
                {isFav ? 'Saved' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Info */}
          <div className="card p-6">
            <h2 className="text-xl font-semibold mb-4">About</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <FiMapPin className="text-brand-500" />
                {mechanic.location?.address}
              </div>
              <div className="flex items-center gap-2">
                <FiPhone className="text-brand-500" />
                {mechanic.phone}
              </div>
              <div className="flex items-center gap-2">
                <FiClock className="text-brand-500" />
                {mechanic.workingHours?.open} - {mechanic.workingHours?.close}
              </div>
              <div className="flex items-center gap-2">
                <FiCheckCircle className="text-brand-500" />
                {mechanic.experience} years experience
              </div>
            </div>

            {mechanic.services?.length > 0 && (
              <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                <h3 className="font-semibold mb-2">Services Offered</h3>
                <div className="flex flex-wrap gap-2">
                  {mechanic.services.map((s) => (
                    <span
                      key={s}
                      className="badge bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Reviews */}
          <div className="card p-6">
            <h2 className="text-xl font-semibold mb-4">Reviews ({reviews.length})</h2>

            {user && user.role === 'user' && (
              <form onSubmit={submitReview} className="mb-6 pb-6 border-b border-gray-100 dark:border-gray-800">
                <label className="label">Your rating</label>
                <div className="mb-3">
                  <StarRating
                    value={reviewForm.rating}
                    onChange={(n) => setReviewForm({ ...reviewForm, rating: n })}
                    size="lg"
                    interactive
                  />
                </div>
                <textarea
                  className="input min-h-[80px] mb-3"
                  placeholder="Share your experience..."
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  required
                />
                <button type="submit" disabled={submitting} className="btn-primary">
                  {submitting ? 'Posting...' : 'Post Review'}
                </button>
              </form>
            )}

            {reviews.length === 0 ? (
              <p className="text-gray-500 text-sm">No reviews yet. Be the first!</p>
            ) : (
              <div className="space-y-4">
                {reviews.map((r) => (
                  <div key={r._id} className="border-b border-gray-100 dark:border-gray-800 pb-4 last:border-0">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-full bg-brand-500 text-white flex items-center justify-center font-semibold">
                          {r.userId?.name?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <div>
                          <div className="font-medium">{r.userId?.name || 'Anonymous'}</div>
                          <div className="flex items-center gap-2">
                            <StarRating value={r.rating} />
                            <span className="text-xs text-gray-500">
                              {new Date(r.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      {user?._id === r.userId?._id && (
                        <button
                          onClick={() => deleteReview(r._id)}
                          className="text-xs text-red-500 hover:underline"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 ml-13">{r.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-4">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <FiMapPin className="text-brand-500" /> Location
            </h3>
            <MapView
              singleMarker={{
                lat: mechanic.location.lat,
                lng: mechanic.location.lng,
                label: mechanic.shopName,
              }}
              height="300px"
            />
            <p className="text-xs text-gray-500 mt-2">{mechanic.location.address}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MechanicDetails;
