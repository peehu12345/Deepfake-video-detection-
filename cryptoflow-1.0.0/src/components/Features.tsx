import { features } from '../data/featuresData';

const Features = () => {
  return (
    <section id="features" className="py-12 sm:py-16 lg:py-20 bg-[#F8FAFC] border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
          <span className="inline-block text-[11px] font-mono uppercase tracking-wider font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-3 py-1 rounded-md mb-3">
            PLATFORM CAPABILITIES
          </span>
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold tracking-[-0.025em] mb-3 text-slate-900">
            Built for Verifiable <span className="text-gradient">MEDIA FORENSICS</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            Screen video streams, portraits, and voice clips inside a single FastAPI + ONNX inspection workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className="glass-panel rounded-2xl p-5 sm:p-6 hover:border-slate-300 transition-all duration-300 group animate-on-scroll"
              style={{ animationDelay: `${index * 0.08}s` }}
            >
              <div className="bg-slate-100 border border-slate-200 rounded-xl w-10 h-10 flex items-center justify-center mb-4 text-slate-800 group-hover:bg-blue-50 group-hover:text-blue-600 group-hover:border-blue-200 transition-colors">
                {feature.icon}
              </div>
              <h3 className="font-display text-base sm:text-lg font-semibold tracking-tight mb-2 text-slate-900">{feature.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
