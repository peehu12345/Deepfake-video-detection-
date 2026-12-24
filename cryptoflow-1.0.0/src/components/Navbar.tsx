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
          ? 'bg-[#070A13]/90 backdrop-blur-xl border-b border-white/10 py-3 shadow-[0_10px_40px_rgba(0,0,0,0.45)]'
          : 'bg-[#070A13]/50 backdrop-blur-md border-b border-white/5 py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center gap-4">
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-600 p-0.5 shadow-lg shadow-cyan-500/20">
            <div className="h-full w-full rounded-[10px] bg-[#070A13] flex items-center justify-center">
              <ShieldCheck className="h-5 w-5 text-cyan-300" />
            </div>
          </div>
          <span className="font-display text-xl font-bold tracking-tight text-white">
            DeepFake<span className="text-gradient">Detector</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden lg:flex items-center gap-1 bg-white/[0.04] border border-white/10 rounded-full px-2 py-1.5 backdrop-blur-md">
          {appLinks.map(({ to, label, icon: Icon }) => {
            const active = isActive(to);
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs xl:text-sm font-medium transition-all whitespace-nowrap ${
                  active
                    ? 'bg-gradient-to-r from-cyan-500/25 to-indigo-500/25 text-cyan-200 border border-cyan-400/35 shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon size={14} className={active ? 'text-cyan-300' : 'text-slate-400'} />
                {label}
              </Link>
            );
          })}
          <span className="h-4 w-px bg-white/10 mx-1" />
          <button
            type="button"
            onClick={() => scrollToSection('about')}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs xl:text-sm font-medium text-slate-300 hover:text-cyan-200 hover:bg-white/5 transition-all whitespace-nowrap"
          >
            <Info size={14} className="text-indigo-300" />
            About
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('human-vs-ai')}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs xl:text-sm font-medium text-slate-300 hover:text-cyan-200 hover:bg-white/5 transition-all whitespace-nowrap"
          >
            <Sparkles size={14} className="text-cyan-300" />
            Human vs AI
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('pricing')}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs xl:text-sm font-medium text-slate-300 hover:text-cyan-200 hover:bg-white/5 transition-all whitespace-nowrap"
          >
            <CreditCard size={14} className="text-emerald-300" />
            Plans &amp; Pay
          </button>
        </div>

        {/* Auth actions */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          {isLoggedIn ? (
            <>
              <div className="flex items-center gap-2 bg-white/[0.05] border border-white/10 rounded-full pl-1.5 pr-3 py-1">
                <span className="h-6 w-6 rounded-full bg-gradient-to-br from-cyan-400 to-indigo-500 text-[11px] font-bold text-slate-950 flex items-center justify-center">
                  {userInitial}
                </span>
                <span className="text-xs font-medium text-slate-200 max-w-[110px] truncate">
                  {user?.name || user?.email}
                </span>
              </div>
              <Button
                onClick={handleLogout}
                variant="ghost"
                size="sm"
                className="text-slate-300 hover:text-rose-300 hover:bg-rose-500/10 border border-white/10 rounded-full px-3.5"
              >
                <LogOut size={14} className="mr-1.5" />
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm" className="text-slate-300 hover:text-white">
                <Link to="/login">Sign In</Link>
              </Button>
              <Button
                asChild
                size="sm"
                className="bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-semibold rounded-full px-5 shadow-lg shadow-cyan-500/20"
              >
                <Link to="/register">Get Started</Link>
              </Button>
            </>
          )}
        </div>

        <button
          className="lg:hidden p-2 rounded-lg text-slate-200 hover:bg-white/10 transition-colors"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {isMobileMenuOpen && (
        <div className="lg:hidden bg-[#0A0E1B]/95 backdrop-blur-xl border-b border-white/10 absolute top-full left-0 w-full py-4 shadow-2xl">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-2">
            {appLinks.map(({ to, label, icon: Icon }) => {
              const active = isActive(to);
              return (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium ${
                    active
                      ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-400/25'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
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
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:bg-white/5 hover:text-white text-left"
            >
              <Info size={17} /> About Us
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('human-vs-ai')}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:bg-white/5 hover:text-white text-left"
            >
              <Sparkles size={17} /> Human vs AI
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('pricing')}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:bg-white/5 hover:text-white text-left"
            >
              <CreditCard size={17} /> Plans & Payment
            </button>

            <div className="pt-3 mt-2 border-t border-white/10 flex flex-col gap-2">
              {isLoggedIn ? (
                <Button
                  variant="ghost"
                  className="text-rose-300 hover:bg-rose-500/10 w-full justify-start"
                  onClick={handleLogout}
                >
                  <LogOut size={16} className="mr-2" />
                  Logout ({user?.name || user?.email})
                </Button>
              ) : (
                <>
                  <Button
                    variant="outline"
                    className="w-full border-white/15 text-white hover:bg-white/5"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      navigate('/login');
                    }}
                  >
                    Sign In
                  </Button>
                  <Button
                    className="w-full bg-gradient-to-r from-cyan-500 to-indigo-600 text-slate-950 font-semibold"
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
