import { features } from '../data/featuresData';

const Features = () => {
  return (
    <section id="features" className="py-12 sm:py-16 lg:py-20 bg-[#F8FAFC] border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 sm:mb-12">
          <p className="text-xs font-mono uppercase tracking-widest text-blue-600 font-semibold mb-2.5">
            Capabilities
          </p>
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold mb-3 text-slate-900">
            Built for Fast, Verifiable <span className="text-gradient">Media Forensics</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto">
            Everything you need to screen videos, images, and voice recordings in one unified verification workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className="glass-panel rounded-2xl p-5 sm:p-6 hover:border-blue-300 transition-all duration-300 group animate-on-scroll"
              style={{ animationDelay: `${index * 0.08}s` }}
            >
              <div className="bg-blue-50 border border-blue-200 rounded-xl w-11 h-11 flex items-center justify-center mb-4 text-blue-600 group-hover:bg-blue-100 transition-colors">
                {feature.icon}
              </div>
              <h3 className="font-display text-base sm:text-lg font-semibold mb-2 text-slate-900">{feature.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
