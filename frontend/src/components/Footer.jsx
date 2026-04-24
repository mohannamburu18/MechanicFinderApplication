import { FiTool, FiGithub, FiTwitter, FiMail } from 'react-icons/fi';

const Footer = () => (
  <footer className="bg-white dark:bg-gray-950 border-t border-gray-100 dark:border-gray-800 mt-16">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2 font-bold text-xl mb-3">
            <div className="w-9 h-9 bg-brand-500 rounded-lg flex items-center justify-center text-white">
              <FiTool />
            </div>
            Mecha<span className="text-brand-500">Find</span>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 max-w-md">
            Find trusted mechanics near you. Book services, read reviews, and keep your vehicle
            running smoothly — all in one place.
          </p>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Platform</h4>
          <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
            <li>Find Mechanics</li>
            <li>Book a Service</li>
            <li>Become a Mechanic</li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Connect</h4>
          <div className="flex gap-3 text-gray-600 dark:text-gray-400">
            <FiGithub className="hover:text-brand-500 cursor-pointer" />
            <FiTwitter className="hover:text-brand-500 cursor-pointer" />
            <FiMail className="hover:text-brand-500 cursor-pointer" />
          </div>
        </div>
      </div>
      <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} MechaFind. Built with MERN stack.
      </div>
    </div>
  </footer>
);

export default Footer;
