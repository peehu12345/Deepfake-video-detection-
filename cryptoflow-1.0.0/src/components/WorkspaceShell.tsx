import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Image as ImageIcon, LayoutDashboard, Mic, Video } from 'lucide-react';
import Navbar from './Navbar';

interface WorkspaceShellProps {
  badge?: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
  showModeTabs?: boolean;
}

const MODES = [
  { to: '/upload', label: 'Video Scan', icon: Video },
  { to: '/imageupload', label: 'Image Scan', icon: ImageIcon },
  { to: '/audioanalysis', label: 'Audio Scan', icon: Mic },
  { to: '/dashboard', label: 'History', icon: LayoutDashboard },
];

const WorkspaceShell: React.FC<WorkspaceShellProps> = ({
  badge = 'AI FORENSIC LAB',
  title,
  subtitle,
  children,
  showModeTabs = true,
}) => {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-gradient-hero forensic-grid text-slate-100 relative overflow-x-hidden">
      <div className="pointer-events-none absolute -top-24 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 right-1/5 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />

      <Navbar />

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-12 sm:pb-16">
        <div className="text-center max-w-2xl mx-auto mb-7 sm:mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/25 text-cyan-300 text-xs font-mono tracking-wider uppercase mb-3.5">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
            {badge}
          </div>
          <h1 className="font-display text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white mb-2.5">
            {title}
          </h1>
          <p className="text-slate-400 text-sm sm:text-lg">{subtitle}</p>
        </div>

        {showModeTabs && (
          <div className="flex flex-wrap justify-center gap-2 mb-7 sm:mb-10">
            {MODES.map(({ to, label, icon: Icon }) => {
              const active = location.pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    active
                      ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-slate-950 font-semibold shadow-lg shadow-cyan-500/20'
                      : 'bg-white/[0.04] border border-white/10 text-slate-300 hover:bg-white/[0.08] hover:text-white'
                  }`}
                >
                  <Icon size={16} />
                  {label}
                </Link>
              );
            })}
          </div>
        )}

        {children}
      </main>
    </div>
  );
};

export default WorkspaceShell;
