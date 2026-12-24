import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { steps } from "../data/howItWorks";
import { isAuthenticated } from "../api";

const HowItWorks = () => {
  const navigate = useNavigate();
  const authed = isAuthenticated();

  return (
    <section id="how-it-works" className="py-12 sm:py-16 lg:py-24 bg-[#0A0F1D] border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 sm:mb-12">
          <p className="text-xs font-mono uppercase tracking-widest text-cyan-300 mb-3">
            Workflow
          </p>
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold mb-3 text-white">
            How <span className="text-gradient">Verification Works</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto">
            Three clean steps from media upload to a downloadable frame-level forensic verdict.
          </p>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          <div className="hidden md:block absolute top-14 left-[18%] right-[18%] h-px bg-gradient-to-r from-cyan-500/30 via-indigo-400/30 to-cyan-500/30 pointer-events-none" />
          {steps.map((step, index) => (
            <div
              key={index}
              className="relative glass-panel rounded-2xl p-6 sm:p-7 animate-on-scroll"
              style={{ animationDelay: `${index * 0.12}s` }}
            >
              <div className="flex items-center justify-between mb-5">
                <div className="bg-indigo-500/15 border border-indigo-400/25 rounded-xl w-11 h-11 flex items-center justify-center text-indigo-300">
                  {step.icon}
                </div>
                <span className="inline-flex items-center justify-center font-mono text-xs font-bold px-2.5 py-1 rounded-md bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
                  STEP {step.number}
                </span>
              </div>
              <h3 className="font-display text-lg sm:text-xl font-semibold mb-2.5 text-white">{step.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 sm:mt-10 text-center">
          <Button
            size="lg"
            className="w-full sm:w-auto bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-semibold px-8 rounded-xl shadow-lg shadow-cyan-500/20"
            onClick={() => navigate(authed ? '/upload' : '/register')}
          >
            {authed ? 'Open Forensic Lab' : 'Create Free Account'}
          </Button>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
