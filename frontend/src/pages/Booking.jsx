import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { FiCalendar, FiTruck, FiFileText, FiCheckCircle } from 'react-icons/fi';
import API from '../utils/api';
import Loader from '../components/Loader';

const Booking = () => {
  const { mechanicId } = useParams();
  const navigate = useNavigate();
  const [mechanic, setMechanic] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get(`/mechanics/${mechanicId}`)
      .then((res) => setMechanic(res.data.mechanic))
      .catch(() => toast.error('Failed to load mechanic'))
      .finally(() => setLoading(false));
  }, [mechanicId]);

  const formik = useFormik({
    initialValues: {
      date: '',
      serviceType: '',
      vehicleType: 'car',
      notes: '',
    },
    validationSchema: Yup.object({
      date: Yup.date().min(new Date(), 'Date must be future').required('Required'),
      serviceType: Yup.string().required('Required'),
      vehicleType: Yup.string().required('Required'),
    }),
    onSubmit: async (values) => {
      try {
        await API.post('/bookings', { mechanicId, ...values });
        toast.success('Booking request sent!');
        navigate('/dashboard');
      } catch (err) {
        toast.error(err.response?.data?.message || 'Booking failed');
      }
    },
  });

  if (loading) return <Loader full />;
  if (!mechanic) return null;

  const minDate = new Date().toISOString().slice(0, 16);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <h1 className="text-3xl font-bold mb-2">Book a Service</h1>
      <p className="text-gray-500 mb-6">at {mechanic.shopName}</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <form onSubmit={formik.handleSubmit} className="card p-6 space-y-5">
            <div>
              <label className="label">
                <FiCalendar className="inline mr-1" /> Preferred Date & Time
              </label>
              <input
                type="datetime-local"
                name="date"
                min={minDate}
                className="input"
                {...formik.getFieldProps('date')}
              />
              {formik.touched.date && formik.errors.date && (
                <p className="text-red-500 text-xs mt-1">{formik.errors.date}</p>
              )}
            </div>

            <div>
              <label className="label">
                <FiTruck className="inline mr-1" /> Vehicle Type
              </label>
              <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
                {['bike', 'car', 'truck', 'bus', 'auto'].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => formik.setFieldValue('vehicleType', v)}
                    className={`py-2.5 rounded-lg border-2 text-sm capitalize transition ${
                      formik.values.vehicleType === v
                        ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-900/20'
                        : 'border-gray-200 dark:border-gray-700'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="label">Service Type</label>
              <select
                name="serviceType"
                className="input"
                {...formik.getFieldProps('serviceType')}
              >
                <option value="">Select a service</option>
                <option value="Oil Change">Oil Change</option>
                <option value="Brake Service">Brake Service</option>
                <option value="Engine Repair">Engine Repair</option>
                <option value="Tyre Replacement">Tyre Replacement</option>
                <option value="General Checkup">General Checkup</option>
                <option value="Battery Service">Battery Service</option>
                <option value="AC Service">AC Service</option>
                <option value="Other">Other</option>
              </select>
              {formik.touched.serviceType && formik.errors.serviceType && (
                <p className="text-red-500 text-xs mt-1">{formik.errors.serviceType}</p>
              )}
            </div>

            <div>
              <label className="label">
                <FiFileText className="inline mr-1" /> Additional Notes (optional)
              </label>
              <textarea
                name="notes"
                className="input min-h-[100px]"
                placeholder="Describe your issue or any special requirements..."
                {...formik.getFieldProps('notes')}
              />
            </div>

            <button
              type="submit"
              disabled={formik.isSubmitting}
              className="btn-primary w-full"
            >
              {formik.isSubmitting ? 'Submitting...' : 'Confirm Booking'}
            </button>
          </form>
        </div>

        <div className="space-y-4">
          <div className="card p-5">
            <h3 className="font-semibold mb-3">Booking Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Shop</span>
                <span className="font-medium">{mechanic.shopName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Rating</span>
                <span className="font-medium">⭐ {mechanic.rating?.toFixed(1)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Location</span>
                <span className="font-medium text-right text-xs max-w-[50%] truncate">
                  {mechanic.location?.address}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Hours</span>
                <span className="font-medium">
                  {mechanic.workingHours?.open} - {mechanic.workingHours?.close}
                </span>
              </div>
            </div>
          </div>

          <div className="card p-5 bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-900/30">
            <div className="flex items-start gap-2">
              <FiCheckCircle className="text-green-500 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-green-700 dark:text-green-300">
                Your booking request will be sent to the mechanic for confirmation. You'll be
                notified when they respond.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Booking;
