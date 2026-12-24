import { Button } from "@/components/ui/button";
import { ArrowRight, Bot, Cpu, Image as ImageIcon, ShieldCheck, UserCheck, Video } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { isAuthenticated } from "../api";

const Hero = () => {
  const navigate = useNavigate();
  const authed = isAuthenticated();

  return (
    <section className="relative flex items-center overflow-hidden bg-gradient-hero forensic-grid hero-glow pt-24 pb-12 sm:pt-28 sm:pb-16 lg:min-h-screen">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-12 w-80 h-80 bg-cyan-500/10 rounded-full filter blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-1/4 right-12 w-96 h-96 bg-indigo-500/15 rounded-full filter blur-3xl animate-pulse-slow" style={{ animationDelay: '1.2s' }} />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-10 xl:gap-14">
          {/* Left Copy */}
          <div className="lg:col-span-6 animate-fade-in-left">
            <div className="inline-flex items-center gap-2 bg-cyan-500/10 border border-cyan-400/25 rounded-full px-3.5 py-1.5 mb-5">
              <UserCheck className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
              <span className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-cyan-200">
                Human vs AI Forensics
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl xl:text-6xl font-bold mb-5 leading-[1.1] tracking-tight text-white">
              Separate <span className="text-emerald-300">Human Truth</span> from{' '}
              <span className="text-gradient">AI Deepfakes</span>
            </h1>

            <p className="text-sm sm:text-lg text-slate-300 mb-7 max-w-xl leading-relaxed">
              Verify whether faces, videos, and voices are genuinely human or synthetically manipulated by AI. Built with Vision Transformer forensics, per-frame analytics, and exportable client audit reports.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                onClick={() => navigate(authed ? '/upload' : '/login')}
                size="lg"
                className="w-full sm:w-auto bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-semibold px-7 h-12 rounded-xl shadow-lg shadow-cyan-500/20"
              >
                <Video className="mr-2 h-4 w-4" />
                Start Video Scan
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button
                onClick={() => navigate(authed ? '/imageupload' : '/register')}
                variant="outline"
                size="lg"
                className="w-full sm:w-auto border-white/15 bg-white/[0.04] text-white hover:bg-white/[0.09] h-12 px-7 rounded-xl"
              >
                <ImageIcon className="mr-2 h-4 w-4 text-cyan-300" />
                Analyze Image
              </Button>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-3 sm:gap-5 max-w-lg pt-5 border-t border-white/10">
              <div>
                <p className="font-mono text-lg sm:text-2xl font-bold text-emerald-300">Human</p>
                <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">Biometric Integrity</p>
              </div>
              <div>
                <p className="font-mono text-lg sm:text-2xl font-bold text-cyan-300">96%+</p>
                <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">ViT Face Benchmark</p>
              </div>
              <div>
                <p className="font-mono text-lg sm:text-2xl font-bold text-rose-300">AI Trap</p>
                <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">GAN &amp; Swap Detection</p>
              </div>
            </div>
          </div>

          {/* Right Side: Prominent 3D Video Preview + Human vs AI Live Overlay */}
          <div className="lg:col-span-6 animate-fade-in-right">
            <div className="glass-panel rounded-3xl p-3.5 sm:p-5 relative overflow-hidden">
              <div className="flex items-center justify-between gap-2 mb-3 px-1">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400 shrink-0" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400 shrink-0" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shrink-0" />
                  <span className="ml-1.5 text-xs font-mono text-slate-300 truncate">live-neural-scanner.mp4</span>
                </div>
                <span className="shrink-0 text-[10px] sm:text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
                  REAL-TIME
                </span>
              </div>

              <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-black aspect-video">
                <video
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                  src="/A_cinematic_3d_202509101317.mp4"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070A13]/80 via-transparent to-transparent pointer-events-none" />
                <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-90 animate-scanline pointer-events-none" />

                <div className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 flex items-center gap-1.5 bg-[#070A13]/80 backdrop-blur-md border border-white/15 rounded-full px-2.5 sm:px-3 py-1">
                  <Cpu className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
                  <span className="text-[10px] sm:text-[11px] font-mono text-slate-200">ViT-v2 ONNX Active</span>
                </div>

                {/* Desktop overlay on video */}
                <div className="hidden sm:grid absolute bottom-3 left-3 right-3 grid-cols-2 gap-2.5">
                  <div className="bg-[#070A13]/85 backdrop-blur-md border border-emerald-500/35 rounded-xl px-3.5 py-2.5 flex items-center gap-2.5">
                    <UserCheck className="h-5 w-5 text-emerald-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-mono uppercase text-slate-400">Human Signal</p>
                      <p className="text-xs sm:text-sm font-semibold text-emerald-300 truncate">Natural Micro-Texture</p>
                    </div>
                  </div>
                  <div className="bg-[#070A13]/85 backdrop-blur-md border border-rose-500/35 rounded-xl px-3.5 py-2.5 flex items-center gap-2.5">
                    <Bot className="h-5 w-5 text-rose-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-mono uppercase text-slate-400">AI Anomaly</p>
                      <p className="text-xs sm:text-sm font-semibold text-rose-300 truncate">Synthetic Synthesis</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mobile clean stacked badges below video (zero cramping over footage) */}
              <div className="grid sm:hidden grid-cols-2 gap-2.5 mt-3">
                <div className="bg-emerald-500/[0.07] border border-emerald-500/30 rounded-xl px-3 py-2.5 flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[10px] font-mono uppercase text-slate-400">Human Signal</p>
                    <p className="text-xs font-semibold text-emerald-300 truncate">Natural Texture</p>
                  </div>
                </div>
                <div className="bg-rose-500/[0.07] border border-rose-500/30 rounded-xl px-3 py-2.5 flex items-center gap-2">
                  <Bot className="h-4 w-4 text-rose-400 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[10px] font-mono uppercase text-slate-400">AI Anomaly</p>
                    <p className="text-xs font-semibold text-rose-300 truncate">Synthetic Swap</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 mt-3 sm:mt-4">
                <div className="bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2.5 flex items-center gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-cyan-300 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[10px] font-mono uppercase text-slate-400">Security</p>
                    <p className="text-xs font-semibold text-white truncate">JWT Auth</p>
                  </div>
                </div>
                <div className="bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2.5">
                  <p className="text-[10px] font-mono uppercase text-slate-400">Video Scan</p>
                  <p className="text-xs font-semibold text-emerald-300">9 Sampled Frames</p>
                </div>
                <div className="bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2.5">
                  <p className="text-[10px] font-mono uppercase text-slate-400">Audit Export</p>
                  <p className="text-xs font-semibold text-white">Instant PDF</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
