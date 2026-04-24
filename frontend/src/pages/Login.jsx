import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { FiMail, FiLock, FiTool } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);

  const from = location.state?.from || '/';

  const formik = useFormik({
    initialValues: { email: '', password: '' },
    validationSchema: Yup.object({
      email: Yup.string().email('Invalid email').required('Required'),
      password: Yup.string().min(6, 'Min 6 characters').required('Required'),
    }),
    onSubmit: async (values) => {
      setLoading(true);
      try {
        const user = await login(values.email, values.password);
        toast.success(`Welcome back, ${user.name}!`);
        const dash =
          user.role === 'admin'
            ? '/admin'
            : user.role === 'mechanic'
            ? '/mechanic-dashboard'
            : from;
        navigate(dash);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Login failed');
      } finally {
        setLoading(false);
      }
    },
  });

  const quickFill = (email, password) => {
    formik.setValues({ email, password });
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 animate-fade-in">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 font-bold text-2xl mb-2">
            <div className="w-10 h-10 bg-brand-500 rounded-lg flex items-center justify-center text-white">
              <FiTool />
            </div>
            Mecha<span className="text-brand-500">Find</span>
          </div>
          <h1 className="text-2xl font-bold">Welcome back</h1>
          <p className="text-gray-500 text-sm mt-1">Sign in to your account</p>
        </div>

        <form onSubmit={formik.handleSubmit} className="card p-8 space-y-5">
          <div>
            <label className="label">Email</label>
            <div className="relative">
              <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                name="email"
                className="input pl-10"
                placeholder="you@example.com"
                {...formik.getFieldProps('email')}
              />
            </div>
            {formik.touched.email && formik.errors.email && (
              <p className="text-red-500 text-xs mt-1">{formik.errors.email}</p>
            )}
          </div>

          <div>
            <label className="label">Password</label>
            <div className="relative">
              <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="password"
                name="password"
                className="input pl-10"
                placeholder="••••••••"
                {...formik.getFieldProps('password')}
              />
            </div>
            {formik.touched.password && formik.errors.password && (
              <p className="text-red-500 text-xs mt-1">{formik.errors.password}</p>
            )}
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>

          <p className="text-center text-sm text-gray-600 dark:text-gray-400">
            Don't have an account?{' '}
            <Link to="/register" className="text-brand-500 font-medium hover:underline">
              Create one
            </Link>
          </p>
        </form>

        <div className="card p-4 mt-4 text-xs">
          <p className="font-semibold text-center mb-2">Demo accounts (click to fill)</p>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => quickFill('admin@mechafind.com', 'admin123')}
              className="btn-outline py-2 text-xs"
            >
              Admin
            </button>
            <button
              onClick={() => quickFill('user@mechafind.com', 'user123')}
              className="btn-outline py-2 text-xs"
            >
              User
            </button>
            <button
              onClick={() => quickFill('ravi@mechafind.com', 'mech123')}
              className="btn-outline py-2 text-xs"
            >
              Mechanic
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
