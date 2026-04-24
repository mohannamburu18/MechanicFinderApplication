import { Link } from 'react-router-dom';
import { FiHome, FiTool } from 'react-icons/fi';

const NotFound = () => (
  <div className="min-h-[60vh] flex items-center justify-center px-4 animate-fade-in">
    <div className="text-center">
      <div className="inline-flex items-center justify-center w-20 h-20 bg-brand-100 dark:bg-brand-900/30 rounded-2xl text-brand-500 mb-4">
        <FiTool size={40} />
      </div>
      <h1 className="text-6xl font-bold mb-2">404</h1>
      <p className="text-xl text-gray-600 dark:text-gray-400 mb-6">
        This page seems to be in the shop.
      </p>
      <Link to="/" className="btn-primary">
        <FiHome /> Back to Home
      </Link>
    </div>
  </div>
);

export default NotFound;
