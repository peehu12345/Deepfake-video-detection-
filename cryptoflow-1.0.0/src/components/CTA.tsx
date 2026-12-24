import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { isAuthenticated } from '../api';

const CTA = () => {
  const navigate = useNavigate();
  const authed = isAuthenticated();

  return (
    <section className="py-12 sm:py-16 lg:py-24 bg-[#0A0F1D] border-t border-white/5 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-4xl mx-auto glass-panel rounded-3xl p-6 sm:p-8 md:p-12 text-center relative overflow-hidden">
          <div className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 bg-cyan-500/15 rounded-full blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 bg-indigo-500/15 rounded-full blur-3xl" />

          <h2 className="font-display text-3xl md:text-4xl font-bold mb-4 text-white">
            Ready to Verify Your <span className="text-gradient">Media Files?</span>
          </h2>
          <p className="text-slate-300 text-base sm:text-lg mb-8 max-w-2xl mx-auto">
            Upload a video or portrait photo to get instant AI-backed authenticity scores, frame breakdowns, and exportable PDF forensic reports.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button
              size="lg"
              className="bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-semibold px-8 h-12 rounded-xl shadow-lg shadow-cyan-500/20"
              onClick={() => navigate(authed ? '/upload' : '/register')}
            >
              {authed ? 'Open Forensic Studio' : 'Get Started Free'}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="border-white/15 bg-white/[0.03] text-white hover:bg-white/[0.08] h-12 px-8 rounded-xl"
              onClick={() => navigate(authed ? '/dashboard' : '/login')}
            >
              {authed ? 'View Scan History' : 'Sign In'}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTA;
