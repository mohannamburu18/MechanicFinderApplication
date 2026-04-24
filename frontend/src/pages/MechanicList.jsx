import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiSearch, FiFilter, FiMap, FiList, FiMapPin, FiX } from 'react-icons/fi';
import API from '../utils/api';
import MechanicCard from '../components/MechanicCard';
import MapView from '../components/MapView';
import Loader from '../components/Loader';

const MechanicList = () => {
  const [params, setParams] = useSearchParams();
  const [mechanics, setMechanics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('list');
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [coords, setCoords] = useState(null);

  const [filters, setFilters] = useState({
    search: params.get('search') || '',
    specialization: '',
    minRating: '',
    availability: '',
    sortBy: 'rating',
    maxDistance: '',
  });

  const fetchMechanics = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams({ ...filters, page, limit: 12 });
      if (coords) {
        query.set('lat', coords.lat);
        query.set('lng', coords.lng);
      }
      // Strip empty values
      for (const [k, v] of Array.from(query.entries())) {
        if (!v) query.delete(k);
      }
      const { data } = await API.get(`/mechanics?${query.toString()}`);
      setMechanics(data.mechanics);
      setPages(data.pages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMechanics();
    // eslint-disable-next-line
  }, [page, coords, filters.sortBy, filters.maxDistance]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchMechanics();
  };

  const locateMe = () => {
    if (!navigator.geolocation) return alert('Geolocation not supported');
    navigator.geolocation.getCurrentPosition(
      (pos) => setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => alert('Could not get your location')
    );
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      specialization: '',
      minRating: '',
      availability: '',
      sortBy: 'rating',
      maxDistance: '',
    });
    setCoords(null);
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold">Find Mechanics</h1>
          <p className="text-gray-500 mt-1">
            {loading ? 'Searching...' : `${mechanics.length} mechanics found`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={locateMe}
            className={`btn-outline ${coords ? 'bg-brand-50 border-brand-500 text-brand-700' : ''}`}
          >
            <FiMapPin /> {coords ? 'Near Me ✓' : 'Near Me'}
          </button>
          <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
            <button
              onClick={() => setView('list')}
              className={`px-3 py-1.5 rounded-md text-sm flex items-center gap-1 ${
                view === 'list' ? 'bg-white dark:bg-gray-900 shadow' : ''
              }`}
            >
              <FiList /> List
            </button>
            <button
              onClick={() => setView('map')}
              className={`px-3 py-1.5 rounded-md text-sm flex items-center gap-1 ${
                view === 'map' ? 'bg-white dark:bg-gray-900 shadow' : ''
              }`}
            >
              <FiMap /> Map
            </button>
          </div>
        </div>
      </div>

      <form onSubmit={handleSearch} className="card p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by shop, service, area..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="input pl-10"
            />
          </div>
          <button type="submit" className="btn-primary">Search</button>
          <button
            type="button"
            onClick={() => setShowFilters((s) => !s)}
            className="btn-outline"
          >
            <FiFilter /> Filters
          </button>
        </div>

        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 grid grid-cols-2 md:grid-cols-4 gap-3 animate-fade-in">
            <div>
              <label className="label text-xs">Vehicle Type</label>
              <select
                value={filters.specialization}
                onChange={(e) => setFilters({ ...filters, specialization: e.target.value })}
                className="input py-2"
              >
                <option value="">All</option>
                <option value="bike">Bike</option>
                <option value="car">Car</option>
                <option value="truck">Truck</option>
                <option value="bus">Bus</option>
                <option value="auto">Auto</option>
              </select>
            </div>
            <div>
              <label className="label text-xs">Min Rating</label>
              <select
                value={filters.minRating}
                onChange={(e) => setFilters({ ...filters, minRating: e.target.value })}
                className="input py-2"
              >
                <option value="">Any</option>
                <option value="3">3+ ⭐</option>
                <option value="4">4+ ⭐</option>
                <option value="4.5">4.5+ ⭐</option>
              </select>
            </div>
            <div>
              <label className="label text-xs">Availability</label>
              <select
                value={filters.availability}
                onChange={(e) => setFilters({ ...filters, availability: e.target.value })}
                className="input py-2"
              >
                <option value="">Any</option>
                <option value="available">Available</option>
                <option value="busy">Busy</option>
              </select>
            </div>
            <div>
              <label className="label text-xs">Sort By</label>
              <select
                value={filters.sortBy}
                onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
                className="input py-2"
              >
                <option value="rating">Top Rated</option>
                <option value="experience">Experience</option>
                <option value="newest">Newest</option>
              </select>
            </div>
            {coords && (
              <div>
                <label className="label text-xs">Max Distance (km)</label>
                <select
                  value={filters.maxDistance}
                  onChange={(e) => setFilters({ ...filters, maxDistance: e.target.value })}
                  className="input py-2"
                >
                  <option value="">Any</option>
                  <option value="5">5 km</option>
                  <option value="10">10 km</option>
                  <option value="25">25 km</option>
                  <option value="50">50 km</option>
                </select>
              </div>
            )}
            <div className="flex items-end">
              <button type="button" onClick={resetFilters} className="btn-outline py-2 text-sm">
                <FiX /> Reset
              </button>
            </div>
          </div>
        )}
      </form>

      {loading ? (
        <Loader />
      ) : mechanics.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-gray-500">No mechanics found matching your filters.</p>
          <button onClick={resetFilters} className="btn-primary mt-4">
            Reset Filters
          </button>
        </div>
      ) : view === 'map' ? (
        <div className="card overflow-hidden">
          <MapView
            mechanics={mechanics}
            center={coords || (mechanics[0]?.location && { lat: mechanics[0].location.lat, lng: mechanics[0].location.lng })}
            height="600px"
          />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {mechanics.map((m) => (
              <MechanicCard key={m._id} mechanic={m} />
            ))}
          </div>

          {pages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="btn-outline py-2 disabled:opacity-50"
              >
                Previous
              </button>
              <span className="px-4 py-2 text-sm">
                Page {page} of {pages}
              </span>
              <button
                disabled={page === pages}
                onClick={() => setPage((p) => p + 1)}
                className="btn-outline py-2 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default MechanicList;
