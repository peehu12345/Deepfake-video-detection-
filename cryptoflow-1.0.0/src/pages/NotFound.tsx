import { useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] forensic-grid px-4">
      <div className="glass-panel rounded-3xl p-8 sm:p-10 text-center max-w-md w-full">
        <h1 className="font-display text-5xl font-bold text-slate-900 mb-3">404</h1>
        <p className="text-lg text-slate-600 mb-6">Oops! Page not found</p>
        <a href="/" className="inline-flex items-center px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-sm hover:from-blue-700 hover:to-indigo-700">
          Return to Home
        </a>
      </div>
    </div>
  );
};

export default NotFound;
