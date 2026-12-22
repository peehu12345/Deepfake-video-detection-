import { Building2, FileCheck2, Globe2, Lock, Newspaper, Scale, ShieldCheck, UserCheck } from 'lucide-react';

const AboutUs = () => {
  const useCases = [
    {
      icon: Newspaper,
      title: "Journalism & Media Verification",
      desc: "Screen breaking footage and public statements before publication to stop synthetic misinformation.",
    },
    {
      icon: UserCheck,
      title: "KYC & Remote Identity Trust",
      desc: "Protect onboarding and video-interview workflows against real-time face-swap and spoof attacks.",
    },
    {
      icon: Scale,
      title: "Legal & Forensic Evidence",
      desc: "Export timestamped frame-by-frame confidence reports as clean PDF audit records.",
    },
    {
      icon: Building2,
      title: "Enterprise Brand Protection",
      desc: "Detect impersonation clips targeting executives, customers, and financial operations.",
    },
  ];

  return (
    <section id="about" className="py-24 bg-[#0A0F1D] border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-6">
            <p className="text-xs font-mono uppercase tracking-widest text-cyan-300">
              About DeepFake Detector
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white leading-tight">
              Restoring Digital Trust in an Era of <span className="text-gradient">Synthetic Media</span>
            </h2>
            <p className="text-slate-300 leading-relaxed">
              DeepFake Detector combines Vision Transformer deep learning, automated video frame extraction, and persistent audit history into a fast web platform built for real-world client teams.
            </p>
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-4">
                <Lock className="h-5 w-5 text-cyan-300 mb-2" />
                <p className="font-semibold text-white text-sm">Private Workspace</p>
                <p className="text-xs text-slate-400 mt-1">JWT auth + isolated per-user SQLite scan logs.</p>
              </div>
              <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-4">
                <FileCheck2 className="h-5 w-5 text-emerald-300 mb-2" />
                <p className="font-semibold text-white text-sm">Client-Ready Reports</p>
                <p className="text-xs text-slate-400 mt-1">One-click PDF export with chart & frame breakdown.</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-4 text-xs font-mono text-slate-400 pt-2">
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-cyan-300" /> FastAPI + ONNX Runtime</span>
              <span className="inline-flex items-center gap-1.5"><Globe2 className="h-4 w-4 text-indigo-300" /> Cloud Hosted 24/7</span>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {useCases.map(({ icon: Icon, title, desc }, idx) => (
              <div
                key={idx}
                className="glass-panel rounded-2xl p-6 hover:border-cyan-400/35 transition-all"
              >
                <div className="h-11 w-11 rounded-xl bg-indigo-500/15 border border-indigo-400/30 flex items-center justify-center mb-4">
                  <Icon className="h-5 w-5 text-cyan-300" />
                </div>
                <h3 className="font-display text-lg font-semibold text-white mb-2">{title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutUs;
