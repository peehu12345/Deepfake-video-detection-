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
        <div className="max-w-4xl mx-auto rounded-2xl p-6 sm:p-10 md:p-12 text-center relative overflow-hidden bg-slate-900 border border-slate-800 shadow-xl">
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold tracking-[-0.025em] mb-4 text-white">
            Ready to inspect your media files?
          </h2>
          <p className="text-slate-300 text-sm sm:text-base mb-8 max-w-xl mx-auto">
            Upload any clip or portrait image to inspect frame-level predictions, authenticity confidence, and export PDF audit logs.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3.5">
            <Button
              size="lg"
              className="bg-white hover:bg-slate-100 text-slate-900 font-medium px-7 h-12 rounded-xl shadow-sm"
              onClick={() => navigate(authed ? '/upload' : '/register')}
            >
              {authed ? 'Open Forensic Studio' : 'Create free account'}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="border-slate-700 bg-slate-800/80 text-white hover:bg-slate-800 h-12 px-7 rounded-xl font-medium"
              onClick={() => navigate(authed ? '/dashboard' : '/login')}
            >
              {authed ? 'View scan history' : 'Sign in'}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTA;
