import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import MechanicList from './pages/MechanicList';
import MechanicDetails from './pages/MechanicDetails';
import Booking from './pages/Booking';
import UserDashboard from './pages/UserDashboard';
import MechanicDashboard from './pages/MechanicDashboard';
import AdminDashboard from './pages/AdminDashboard';
import NotFound from './pages/NotFound';

const App = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          {/* Public */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/mechanics" element={<MechanicList />} />
          <Route path="/mechanics/:id" element={<MechanicDetails />} />

          {/* Protected - user */}
          <Route
            path="/book/:mechanicId"
            element={
              <ProtectedRoute>
                <Booking />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <UserDashboard />
              </ProtectedRoute>
            }
          />

          {/* Protected - mechanic */}
          <Route
            path="/mechanic-dashboard"
            element={
              <ProtectedRoute roles={['mechanic', 'user']}>
                <MechanicDashboard />
              </ProtectedRoute>
            }
          />

          {/* Protected - admin */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
};

export default App;
