import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { FiSearch, FiMapPin, FiStar, FiCalendar, FiShield, FiZap, FiArrowRight } from 'react-icons/fi';
import API from '../utils/api';
import MechanicCard from '../components/MechanicCard';

const Home = () => {
  const [featured, setFeatured] = useState([]);
  const [q, setQ] = useState('');

  useEffect(() => {
    API.get('/mechanics?limit=6&sortBy=rating')
      .then((res) => setFeatured(res.data.mechanics))
      .catch(() => {});
  }, []);

  const features = [
    { icon: FiMapPin, title: 'Find Nearby', desc: 'Discover trusted mechanics in your area with distance-based search.' },
    { icon: FiStar, title: 'Verified Reviews', desc: 'Read honest reviews and ratings from real customers.' },
    { icon: FiCalendar, title: 'Easy Booking', desc: 'Book service appointments in seconds, track status in real-time.' },
    { icon: FiShield, title: 'Verified Shops', desc: 'All mechanics are verified and rated for your peace of mind.' },
  ];

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-500 via-brand-600 to-orange-700 text-white">
        <div className="absolute inset-0 opacity-20 bg-[url('data:image/svg+xml,%3Csvg width=%2260%22 height=%2260%22 viewBox=%220 0 60 60%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cpath d=%22M30 30m-2 0a2 2 0 1 1 4 0a2 2 0 1 1 -4 0%22 fill=%22white%22/%3E%3C/svg%3E')]"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 rounded-full text-sm backdrop-blur mb-6">
              <FiZap /> Trusted by thousands of vehicle owners
            </span>
            <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-5">
              Find trusted mechanics <br />
              <span className="text-orange-200">near you</span>
            </h1>
            <p className="text-lg md:text-xl text-orange-100 mb-8 max-w-2xl">
              Book bike, car, or truck services from verified mechanics. Real reviews, live
              location, and instant booking — all in one app.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                window.location.href = `/mechanics?search=${encodeURIComponent(q)}`;
              }}
              className="bg-white rounded-2xl p-2 flex items-center gap-2 max-w-2xl shadow-xl"
            >
              <FiSearch className="text-gray-400 ml-3" size={20} />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search by shop name, service, or area..."
                className="flex-1 py-3 px-2 text-gray-900 focus:outline-none"
              />
              <button type="submit" className="btn-primary px-6 py-3">
                Search
              </button>
            </form>

            <div className="mt-6 flex items-center gap-6 text-sm">
              <div>
                <div className="font-bold text-2xl">500+</div>
                <div className="text-orange-200">Mechanics</div>
              </div>
              <div>
                <div className="font-bold text-2xl">10k+</div>
                <div className="text-orange-200">Happy Customers</div>
              </div>
              <div>
                <div className="font-bold text-2xl">4.8★</div>
                <div className="text-orange-200">Avg Rating</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-3">Why MechaFind?</h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Everything you need to keep your vehicle running smoothly, in one platform.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f, i) => (
            <div
              key={i}
              className="card p-6 hover:shadow-md transition-all hover:-translate-y-1"
            >
              <div className="w-12 h-12 bg-brand-100 dark:bg-brand-900/30 rounded-lg flex items-center justify-center text-brand-500 mb-4">
                <f.icon size={24} />
              </div>
              <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Mechanics */}
      {featured.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold mb-2">Top-rated mechanics</h2>
              <p className="text-gray-600 dark:text-gray-400">Handpicked by our community.</p>
            </div>
            <Link to="/mechanics" className="hidden md:flex items-center gap-1 text-brand-500 font-medium">
              View all <FiArrowRight />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((m) => (
              <MechanicCard key={m._id} mechanic={m} />
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="card p-10 md:p-14 bg-gradient-to-br from-gray-900 to-gray-800 text-white overflow-hidden relative">
          <div className="max-w-2xl relative z-10">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Are you a mechanic?</h2>
            <p className="text-gray-300 mb-6">
              Join MechaFind to grow your business. Get discovered by thousands of customers
              looking for trusted service providers in your area.
            </p>
            <Link to="/register" className="btn-primary">
              Register Your Shop <FiArrowRight />
            </Link>
          </div>
          <div className="absolute right-0 top-0 w-80 h-80 bg-brand-500/20 rounded-full blur-3xl"></div>
        </div>
      </section>
    </div>
  );
};

export default Home;
