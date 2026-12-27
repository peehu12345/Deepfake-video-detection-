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
          ? 'bg-white/95 backdrop-blur-xl border-b border-slate-200 py-3 shadow-[0_4px_20px_rgba(15,23,42,0.04)]'
          : 'bg-white/85 backdrop-blur-md border-b border-slate-200/70 py-3.5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center gap-4">
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="h-8 w-8 rounded-lg bg-slate-900 flex items-center justify-center shadow-sm group-hover:bg-blue-600 transition-colors">
            <ShieldCheck className="h-4.5 w-4.5 text-white" />
          </div>
          <span className="font-display text-lg font-bold tracking-tight text-slate-900">
            DeepFake<span className="text-blue-600">Detector</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden lg:flex items-center gap-1 bg-slate-100/75 border border-slate-200/80 rounded-full px-1.5 py-1">
          {appLinks.map(({ to, label, icon: Icon }) => {
            const active = isActive(to);
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs xl:text-[13px] font-medium transition-all whitespace-nowrap ${
                  active
                    ? 'bg-white text-slate-900 border border-slate-200/90 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                <Icon size={14} className={active ? 'text-blue-600' : 'text-slate-500'} />
                {label}
              </Link>
            );
          })}
          <span className="h-4 w-px bg-slate-300/80 mx-1" />
          <button
            type="button"
            onClick={() => scrollToSection('about')}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs xl:text-[13px] font-medium text-slate-600 hover:text-slate-900 hover:bg-white/60 transition-all whitespace-nowrap"
          >
            <Info size={14} className="text-slate-500" />
            About
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('human-vs-ai')}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs xl:text-[13px] font-medium text-slate-600 hover:text-slate-900 hover:bg-white/60 transition-all whitespace-nowrap"
          >
            <Sparkles size={14} className="text-blue-600" />
            Human vs AI
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('pricing')}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs xl:text-[13px] font-medium text-slate-600 hover:text-slate-900 hover:bg-white/60 transition-all whitespace-nowrap"
          >
            <CreditCard size={14} className="text-slate-500" />
            Pricing
          </button>
        </div>

        {/* Auth actions */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          {isLoggedIn ? (
            <>
              <div className="flex items-center gap-2 bg-slate-100 border border-slate-200 rounded-full pl-1.5 pr-3 py-1">
                <span className="h-6 w-6 rounded-full bg-slate-900 text-[11px] font-semibold text-white flex items-center justify-center">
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
                className="text-slate-600 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 rounded-full px-3.5 text-xs"
              >
                <LogOut size={13} className="mr-1.5" />
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm" className="text-slate-600 hover:text-slate-900 hover:bg-slate-100 text-[13px] font-medium">
                <Link to="/login">Sign in</Link>
              </Button>
              <Button
                asChild
                size="sm"
                className="bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-lg px-4 text-[13px] shadow-sm"
              >
                <Link to="/register">Start scanning</Link>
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
        <div className="lg:hidden bg-white/98 backdrop-blur-xl border-b border-slate-200 absolute top-full left-0 w-full py-4 shadow-xl">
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
                      ? 'bg-slate-100 text-slate-900 border border-slate-200'
                      : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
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
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 text-left"
            >
              <Info size={17} /> About
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('human-vs-ai')}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 text-left"
            >
              <Sparkles size={17} /> Human vs AI
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('pricing')}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 text-left"
            >
              <CreditCard size={17} /> Pricing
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
                    className="w-full border-slate-300 text-slate-800 hover:bg-slate-50"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      navigate('/login');
                    }}
                  >
                    Sign in
                  </Button>
                  <Button
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      navigate('/register');
                    }}
                  >
                    Start scanning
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
