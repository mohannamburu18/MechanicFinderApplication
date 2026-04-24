import { Link } from 'react-router-dom';
import { FiMapPin, FiCheckCircle, FiClock } from 'react-icons/fi';
import StarRating from './StarRating';

const availabilityColor = {
  available: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  busy: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  offline: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
};

const MechanicCard = ({ mechanic }) => {
  const heroImg =
    mechanic.images?.[0]?.url ||
    `https://source.unsplash.com/600x400/?garage,mechanic,${mechanic._id}`;

  return (
    <Link
      to={`/mechanics/${mechanic._id}`}
      className="card overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group"
    >
      <div className="relative h-44 overflow-hidden bg-gradient-to-br from-brand-400 to-brand-600">
        <img
          src={heroImg}
          alt={mechanic.shopName}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => (e.target.style.display = 'none')}
        />
        <div className="absolute top-3 left-3 flex gap-2">
          <span className={`badge ${availabilityColor[mechanic.availability] || availabilityColor.offline}`}>
            ● {mechanic.availability}
          </span>
          {mechanic.verified && (
            <span className="badge bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
              <FiCheckCircle className="mr-1" /> Verified
            </span>
          )}
        </div>
        {mechanic.distance != null && (
          <div className="absolute bottom-3 right-3 bg-black/70 text-white text-xs px-2.5 py-1 rounded-full backdrop-blur">
            {mechanic.distance.toFixed(1)} km
          </div>
        )}
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-semibold text-lg leading-tight group-hover:text-brand-500 transition">
            {mechanic.shopName}
          </h3>
          <span className="text-brand-500 font-semibold text-sm">{mechanic.priceRange}</span>
        </div>

        <div className="flex items-center gap-2 mb-3">
          <StarRating value={mechanic.rating} />
          <span className="text-sm text-gray-500">
            {mechanic.rating?.toFixed(1)} ({mechanic.totalReviews})
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5 mb-3">
          {mechanic.specialization?.slice(0, 3).map((s) => (
            <span
              key={s}
              className="badge bg-brand-50 text-brand-700 dark:bg-brand-900/20 dark:text-brand-300 capitalize"
            >
              {s}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 mb-2">
          <FiMapPin size={14} className="flex-shrink-0" />
          <span className="truncate">{mechanic.location?.address}</span>
        </div>

        <div className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400">
          <FiClock size={14} />
          <span>{mechanic.experience} years experience</span>
        </div>
      </div>
    </Link>
  );
};

export default MechanicCard;
