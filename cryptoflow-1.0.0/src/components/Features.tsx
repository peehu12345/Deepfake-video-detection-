import { features } from '../data/featuresData';

const Features = () => {
  return (
    <section id="features" className="py-24 bg-[#070A13] border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <p className="text-xs font-mono uppercase tracking-widest text-cyan-300 mb-3">
            Capabilities
          </p>
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-4 text-white">
            Built for Fast, Verifiable <span className="text-gradient">Media Forensics</span>
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Everything you need to screen videos, images, and voice recordings in one unified verification workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className="glass-panel rounded-2xl p-6 hover:border-cyan-400/35 transition-all duration-300 group animate-on-scroll"
              style={{ animationDelay: `${index * 0.08}s` }}
            >
              <div className="bg-cyan-500/10 border border-cyan-400/25 rounded-xl w-11 h-11 flex items-center justify-center mb-5 text-cyan-300 group-hover:bg-cyan-500/20 transition-colors">
                {feature.icon}
              </div>
              <h3 className="font-display text-lg font-semibold mb-2.5 text-white">{feature.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
