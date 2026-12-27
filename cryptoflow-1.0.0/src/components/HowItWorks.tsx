import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { steps } from "../data/howItWorks";
import { isAuthenticated } from "../api";

const HowItWorks = () => {
  const navigate = useNavigate();
  const authed = isAuthenticated();

  return (
    <section id="how-it-works" className="py-12 sm:py-16 lg:py-20 bg-white border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 sm:mb-12">
          <p className="text-xs font-mono uppercase tracking-widest text-blue-600 font-semibold mb-2.5">
            Workflow
          </p>
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold mb-3 text-slate-900">
            How <span className="text-gradient">Verification Works</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto">
            Three clean steps from media upload to a downloadable frame-level forensic verdict.
          </p>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          <div className="hidden md:block absolute top-14 left-[18%] right-[18%] h-px bg-gradient-to-r from-blue-200 via-indigo-300 to-blue-200 pointer-events-none" />
          {steps.map((step, index) => (
            <div
              key={index}
              className="relative glass-panel rounded-2xl p-6 sm:p-7 animate-on-scroll"
              style={{ animationDelay: `${index * 0.12}s` }}
            >
              <div className="flex items-center justify-between mb-5">
                <div className="bg-indigo-50 border border-indigo-200 rounded-xl w-11 h-11 flex items-center justify-center text-indigo-600">
                  {step.icon}
                </div>
                <span className="inline-flex items-center justify-center font-mono text-xs font-bold px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 border border-blue-200">
                  STEP {step.number}
                </span>
              </div>
              <h3 className="font-display text-lg sm:text-xl font-semibold mb-2.5 text-slate-900">{step.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 sm:mt-10 text-center">
          <Button
            size="lg"
            className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold px-8 rounded-xl shadow-lg shadow-blue-600/20"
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
