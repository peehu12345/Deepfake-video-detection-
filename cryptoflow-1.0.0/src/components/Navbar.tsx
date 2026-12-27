import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  CreditCard,
  Home,
  Image as ImageIcon,
  Info,
  LayoutDashboard,
  LogOut,
  Menu,
  Mic,
  ShieldCheck,
  Sparkles,
  Video,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getCurrentUser, isAuthenticated, logoutUser } from '../api';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const isLoggedIn = isAuthenticated();
  const user = getCurrentUser() || {};
  const isHome = location.pathname === '/';

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logoutUser();
    setIsMobileMenuOpen(false);
    navigate('/');
  };

  const scrollToSection = (id: string) => {
    setIsMobileMenuOpen(false);
    if (!isHome) {
      navigate('/');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const appLinks = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/upload', label: 'Video Scan', icon: Video },
    { to: '/imageupload', label: 'Image Scan', icon: ImageIcon },
    { to: '/audioanalysis', label: 'Audio Scan', icon: Mic },
    { to: '/dashboard', label: 'History', icon: LayoutDashboard },
  ];

  const isActive = (path: string) => location.pathname === path;
  const userInitial = (user?.name || user?.email || 'U').charAt(0).toUpperCase();

  return (
    <nav
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        isScrolled || !isHome
          ? 'bg-white/95 backdrop-blur-xl border-b border-slate-200/90 py-3 shadow-[0_8px_30px_rgba(15,23,42,0.06)]'
          : 'bg-white/85 backdrop-blur-md border-b border-slate-200/70 py-3.5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center gap-4">
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 p-0.5 shadow-md shadow-blue-600/20">
            <div className="h-full w-full rounded-[10px] bg-white flex items-center justify-center">
              <ShieldCheck className="h-5 w-5 text-blue-600" />
            </div>
          </div>
          <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900">
            DeepFake<span className="text-gradient">Detector</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden lg:flex items-center gap-1 bg-slate-100/80 border border-slate-200/80 rounded-full px-2 py-1.5">
          {appLinks.map(({ to, label, icon: Icon }) => {
            const active = isActive(to);
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs xl:text-sm font-medium transition-all whitespace-nowrap ${
                  active
                    ? 'bg-white text-blue-700 border border-blue-200 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
                }`}
              >
                <Icon size={14} className={active ? 'text-blue-600' : 'text-slate-500'} />
                {label}
              </Link>
            );
          })}
          <span className="h-4 w-px bg-slate-300 mx-1" />
          <button
            type="button"
            onClick={() => scrollToSection('about')}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs xl:text-sm font-medium text-slate-600 hover:text-blue-700 hover:bg-white/70 transition-all whitespace-nowrap"
          >
            <Info size={14} className="text-indigo-600" />
            About
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('human-vs-ai')}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs xl:text-sm font-medium text-slate-600 hover:text-blue-700 hover:bg-white/70 transition-all whitespace-nowrap"
          >
            <Sparkles size={14} className="text-blue-600" />
            Human vs AI
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('pricing')}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs xl:text-sm font-medium text-slate-600 hover:text-blue-700 hover:bg-white/70 transition-all whitespace-nowrap"
          >
            <CreditCard size={14} className="text-emerald-600" />
            Plans &amp; Pay
          </button>
        </div>

        {/* Auth actions */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          {isLoggedIn ? (
            <>
              <div className="flex items-center gap-2 bg-slate-100 border border-slate-200 rounded-full pl-1.5 pr-3 py-1">
                <span className="h-6 w-6 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-[11px] font-bold text-white flex items-center justify-center">
                  {userInitial}
                </span>
                <span className="text-xs font-medium text-slate-700 max-w-[110px] truncate">
                  {user?.name || user?.email}
                </span>
              </div>
              <Button
                onClick={handleLogout}
                variant="ghost"
                size="sm"
                className="text-slate-600 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 rounded-full px-3.5"
              >
                <LogOut size={14} className="mr-1.5" />
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm" className="text-slate-700 hover:text-slate-900 hover:bg-slate-100">
                <Link to="/login">Sign In</Link>
              </Button>
              <Button
                asChild
                size="sm"
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold rounded-full px-5 shadow-md shadow-blue-600/20"
              >
                <Link to="/register">Get Started</Link>
              </Button>
            </>
          )}
        </div>

        <button
          className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {isMobileMenuOpen && (
        <div className="lg:hidden bg-white/95 backdrop-blur-xl border-b border-slate-200 absolute top-full left-0 w-full py-4 shadow-xl">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-1.5">
            {appLinks.map(({ to, label, icon: Icon }) => {
              const active = isActive(to);
              return (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium ${
                    active
                      ? 'bg-blue-50 text-blue-700 border border-blue-200'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon size={17} />
                  {label}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={() => scrollToSection('about')}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 text-left"
            >
              <Info size={17} /> About Us
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('human-vs-ai')}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 text-left"
            >
              <Sparkles size={17} /> Human vs AI
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('pricing')}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 text-left"
            >
              <CreditCard size={17} /> Plans &amp; Payment
            </button>

            <div className="pt-3 mt-2 border-t border-slate-200 flex flex-col gap-2">
              {isLoggedIn ? (
                <Button
                  variant="ghost"
                  className="text-rose-600 hover:bg-rose-50 w-full justify-start"
                  onClick={handleLogout}
                >
                  <LogOut size={16} className="mr-2" />
                  Logout ({user?.name || user?.email})
                </Button>
              ) : (
                <>
                  <Button
                    variant="outline"
                    className="w-full border-slate-300 text-slate-800 hover:bg-slate-100"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      navigate('/login');
                    }}
                  >
                    Sign In
                  </Button>
                  <Button
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      navigate('/register');
                    }}
                  >
                    Get Started Free
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
