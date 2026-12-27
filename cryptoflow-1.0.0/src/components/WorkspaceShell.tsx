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
    <div className="min-h-screen bg-gradient-hero forensic-grid text-slate-900 relative overflow-x-hidden">
      <div className="pointer-events-none absolute -top-24 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 right-1/5 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />

      <Navbar />

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-12 sm:pb-16">
        <div className="text-center max-w-2xl mx-auto mb-7 sm:mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-mono font-semibold tracking-wider uppercase mb-3.5">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-pulse" />
            {badge}
          </div>
          <h1 className="font-display text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight text-slate-900 mb-2.5">
            {title}
          </h1>
          <p className="text-slate-600 text-sm sm:text-lg">{subtitle}</p>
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
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-md shadow-blue-600/20'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 shadow-sm'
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
