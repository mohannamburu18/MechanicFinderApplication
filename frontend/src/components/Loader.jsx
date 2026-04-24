const Loader = ({ full = false, text = 'Loading...' }) => (
  <div className={`flex flex-col items-center justify-center gap-3 ${full ? 'min-h-[60vh]' : 'py-12'}`}>
    <div className="animate-spin rounded-full h-12 w-12 border-[3px] border-gray-200 border-t-brand-500"></div>
    <span className="text-sm text-gray-500">{text}</span>
  </div>
);

export default Loader;
