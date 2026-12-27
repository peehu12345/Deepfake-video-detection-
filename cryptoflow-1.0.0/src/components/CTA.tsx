import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { isAuthenticated } from '../api';

const CTA = () => {
  const navigate = useNavigate();
  const authed = isAuthenticated();

  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-[#F8FAFC] border-t border-slate-200/80 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-4xl mx-auto rounded-3xl p-6 sm:p-10 md:p-12 text-center relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 border border-slate-800 shadow-2xl">
          <div className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl" />

          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold mb-4 text-white">
            Ready to Verify Your <span className="text-blue-300">Media Files?</span>
          </h2>
          <p className="text-slate-300 text-sm sm:text-lg mb-8 max-w-2xl mx-auto">
            Upload a video or portrait photo to get instant AI-backed authenticity scores, frame breakdowns, and exportable PDF forensic reports.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3.5">
            <Button
              size="lg"
              className="bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-400 hover:to-indigo-400 text-white font-semibold px-8 h-12 rounded-xl shadow-lg shadow-blue-500/25"
              onClick={() => navigate(authed ? '/upload' : '/register')}
            >
              {authed ? 'Open Forensic Studio' : 'Get Started Free'}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="border-white/20 bg-white/10 text-white hover:bg-white/15 h-12 px-8 rounded-xl"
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
