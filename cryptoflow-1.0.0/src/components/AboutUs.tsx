import { Building2, Cpu, FileCheck2, Globe2, Lock, Newspaper, Scale, ShieldCheck, Sparkles, UserCheck } from 'lucide-react';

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

  const highlights = [
    { label: "Core AI Engine", value: "ViT-v2 ONNX", icon: Cpu },
    { label: "Video Pipeline", value: "9-Frame Analysis", icon: Sparkles },
    { label: "Audit Records", value: "1-Click PDF", icon: FileCheck2 },
    { label: "Access Security", value: "JWT + SQLite", icon: ShieldCheck },
  ];

  return (
    <section id="about" className="py-12 sm:py-16 lg:py-20 bg-white border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-mono uppercase tracking-widest text-blue-600 font-semibold">
              About DeepFake Detector
            </p>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 leading-tight">
              Restoring Digital Trust in an Era of <span className="text-gradient">Synthetic Media</span>
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              DeepFake Detector combines Vision Transformer deep learning, automated video frame extraction, and persistent audit history into a fast web platform built for real-world client teams.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                <Lock className="h-5 w-5 text-blue-600 mb-2" />
                <p className="font-semibold text-slate-900 text-sm">Private Workspace</p>
                <p className="text-xs text-slate-600 mt-1">JWT auth + isolated per-user SQLite scan logs.</p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                <FileCheck2 className="h-5 w-5 text-emerald-600 mb-2" />
                <p className="font-semibold text-slate-900 text-sm">Client-Ready Reports</p>
                <p className="text-xs text-slate-600 mt-1">One-click PDF export with chart &amp; frame breakdown.</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-4 text-xs font-mono text-slate-500 pt-1">
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-blue-600" /> FastAPI + ONNX Runtime</span>
              <span className="inline-flex items-center gap-1.5"><Globe2 className="h-4 w-4 text-indigo-600" /> Cloud Hosted 24/7</span>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            {useCases.map(({ icon: Icon, title, desc }, idx) => (
              <div
                key={idx}
                className="glass-panel rounded-2xl p-5 sm:p-6 hover:border-blue-300 transition-all"
              >
                <div className="h-11 w-11 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center mb-4">
                  <Icon className="h-5 w-5 text-blue-600" />
                </div>
                <h3 className="font-display text-base sm:text-lg font-semibold text-slate-900 mb-2">{title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Platform Architecture Strip */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {highlights.map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-center shrink-0">
                <Icon className="h-5 w-5 text-blue-600" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-mono uppercase tracking-wider text-slate-500 truncate">{label}</p>
                <p className="text-sm font-semibold text-slate-900 truncate">{value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutUs;
