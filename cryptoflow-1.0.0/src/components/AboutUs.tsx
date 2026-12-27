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
    { label: "Frontend", value: "React + TypeScript + Tailwind", icon: Globe2 },
    { label: "Backend API", value: "FastAPI + Python + JWT", icon: ShieldCheck },
    { label: "AI Runtime", value: "ONNX Vision Transformer v2", icon: Cpu },
    { label: "Media & Logs", value: "FFmpeg + SQLite + PDF", icon: FileCheck2 },
  ];

  return (
    <section id="about" className="py-12 sm:py-16 lg:py-20 bg-white border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-5 space-y-5">
            <span className="inline-block text-[11px] font-mono uppercase tracking-wider font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-3 py-1 rounded-md">
              ABOUT DEEPFAKE DETECTOR
            </span>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[-0.025em] text-slate-900 leading-tight">
              Built for Teams Verifying <span className="text-gradient">REAL vs SYNTHETIC</span> Media
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              DeepFakeDetector combines Vision Transformer image classification, YuNet face detection, FFmpeg frame sampling, and isolated user scan history into a fast platform ready for client teams.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                <Lock className="h-4.5 w-4.5 text-slate-700 mb-2" />
                <p className="font-semibold text-slate-900 text-sm">Isolated Workspaces</p>
                <p className="text-xs text-slate-600 mt-1">JWT auth + per-user SQLite scan logs.</p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                <FileCheck2 className="h-4.5 w-4.5 text-emerald-600 mb-2" />
                <p className="font-semibold text-slate-900 text-sm">Exportable Reports</p>
                <p className="text-xs text-slate-600 mt-1">Download chart &amp; frame PDF audits.</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            {useCases.map(({ icon: Icon, title, desc }, idx) => (
              <div
                key={idx}
                className="glass-panel rounded-2xl p-5 sm:p-6 hover:border-slate-300 transition-all"
              >
                <div className="h-10 w-10 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center mb-4">
                  <Icon className="h-5 w-5 text-slate-800" />
                </div>
                <h3 className="font-display text-base sm:text-lg font-semibold tracking-tight text-slate-900 mb-1.5">{title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Full-Stack Engineering Architecture Strip */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {highlights.map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
                <Icon className="h-4 w-4 text-blue-600" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-slate-500">{label}</p>
                <p className="text-xs sm:text-sm font-medium text-slate-900 truncate">{value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutUs;
