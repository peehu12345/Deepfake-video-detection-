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
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
          <span className="inline-block text-[11px] font-mono uppercase tracking-wider font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-3 py-1 rounded-md mb-3">
            PIPELINE WORKFLOW
          </span>
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold tracking-[-0.025em] mb-3 text-slate-900">
            How <span className="text-gradient">MEDIA VERIFICATION</span> Works
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            Three clean steps from file upload to a downloadable frame-level forensic verdict.
          </p>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          <div className="hidden md:block absolute top-14 left-[18%] right-[18%] h-px bg-slate-200 pointer-events-none" />
          {steps.map((step, index) => (
            <div
              key={index}
              className="relative glass-panel rounded-2xl p-6 sm:p-7 animate-on-scroll"
              style={{ animationDelay: `${index * 0.12}s` }}
            >
              <div className="flex items-center justify-between mb-5">
                <div className="bg-slate-100 border border-slate-200 rounded-xl w-10 h-10 flex items-center justify-center text-slate-800">
                  {step.icon}
                </div>
                <span className="inline-flex items-center justify-center font-mono text-xs font-medium px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                  {step.number}
                </span>
              </div>
              <h3 className="font-display text-lg font-semibold tracking-tight mb-2 text-slate-900">{step.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 sm:mt-10 text-center">
          <Button
            size="lg"
            className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-white font-semibold px-7 rounded-xl shadow-sm uppercase tracking-wide text-xs sm:text-sm"
            onClick={() => navigate(authed ? '/upload' : '/register')}
          >
            {authed ? 'OPEN FORENSIC LAB' : 'CREATE FREE ACCOUNT'}
          </Button>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
