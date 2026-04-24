import { FaStar, FaRegStar, FaStarHalfAlt } from 'react-icons/fa';

export const StarRating = ({ value = 0, onChange, size = 'sm', interactive = false }) => {
  const sizes = { sm: 14, md: 18, lg: 24 };
  const s = sizes[size] || 14;
  const stars = [1, 2, 3, 4, 5];

  return (
    <div className="flex items-center gap-0.5">
      {stars.map((n) => {
        const filled = value >= n;
        const half = !filled && value >= n - 0.5;
        const Icon = filled ? FaStar : half ? FaStarHalfAlt : FaRegStar;
        return (
          <button
            key={n}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onChange?.(n)}
            className={`${interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'} transition`}
          >
            <Icon size={s} className="text-yellow-400" />
          </button>
        );
      })}
    </div>
  );
};

export default StarRating;
