import { Button } from "@/components/ui/button";
import { ArrowRight, Bot, Cpu, Image as ImageIcon, ShieldCheck, UserCheck, Video } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { isAuthenticated } from "../api";

const Hero = () => {
  const navigate = useNavigate();
  const authed = isAuthenticated();

  return (
    <section className="relative overflow-hidden bg-gradient-hero forensic-grid pt-20 pb-12 sm:pt-24 sm:pb-16 lg:pt-28 lg:pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12">
          {/* Left Copy */}
          <div className="lg:col-span-6 animate-fade-in-left">
            <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-full px-3.5 py-1 mb-5">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span className="text-[11px] font-mono uppercase tracking-wider font-semibold text-blue-700">
                VIT ONNX INFERENCE ENGINE · LIVE
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl xl:text-[3.35rem] font-extrabold mb-5 leading-[1.08] tracking-[-0.03em] text-slate-900">
              Verify <span className="text-emerald-600">HUMAN TRUTH</span>. Catch{' '}
              <span className="text-gradient">AI DEEPFAKES</span> Fast.
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-slate-600 mb-7 max-w-xl leading-relaxed font-normal">
              Screen video clips and portrait images for synthetic manipulation using Vision Transformer inference, face-cropped analysis, FFmpeg frame sampling, and downloadable PDF audit reports.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                onClick={() => navigate(authed ? '/upload' : '/login')}
                size="lg"
                className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-white font-semibold px-6 h-12 rounded-xl shadow-sm uppercase tracking-wide text-xs sm:text-sm"
              >
                <Video className="mr-2 h-4 w-4 text-blue-400" />
                START VIDEO SCAN
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button
                onClick={() => navigate(authed ? '/imageupload' : '/register')}
                variant="outline"
                size="lg"
                className="w-full sm:w-auto border-slate-300 bg-white text-slate-900 hover:bg-slate-50 h-12 px-6 rounded-xl font-semibold uppercase tracking-wide text-xs sm:text-sm"
              >
                <ImageIcon className="mr-2 h-4 w-4 text-blue-600" />
                INSPECT IMAGE
              </Button>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-4 max-w-lg pt-6 border-t border-slate-200">
              <div>
                <p className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900">HUMAN</p>
                <p className="text-xs text-slate-500 mt-0.5">Biometric Integrity</p>
              </div>
              <div>
                <p className="font-display text-lg sm:text-xl font-bold tracking-tight text-blue-600">FACE + 9X</p>
                <p className="text-xs text-slate-500 mt-0.5">Cropped Frame Scan</p>
              </div>
              <div>
                <p className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900">PDF AUDIT</p>
                <p className="text-xs text-slate-500 mt-0.5">Client-Ready Export</p>
              </div>
            </div>
          </div>

          {/* Right Side: Developer Inference Inspector Console + Side 3D Video */}
          <div className="lg:col-span-6 animate-fade-in-right">
            <div className="glass-panel rounded-2xl p-3 sm:p-4 relative overflow-hidden">
              <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100 px-1">
                <div className="flex items-center gap-2 min-w-0">
                  <Cpu className="h-4 w-4 text-blue-600 shrink-0" />
                  <span className="text-xs font-mono uppercase tracking-wider font-medium text-slate-700 truncate">ONNX/VIT-DEEPFAKE-V2</span>
                </div>
                <span className="shrink-0 inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider font-semibold px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  INFERENCE ACTIVE
                </span>
              </div>

              <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-[#0B1120] aspect-video">
                <video
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                  src="/A_cinematic_3d_202509101317.mp4"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1120]/70 via-transparent to-transparent pointer-events-none" />
                <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-blue-400 to-transparent opacity-80 animate-scanline pointer-events-none" />

                <div className="hidden sm:grid absolute bottom-3 left-3 right-3 grid-cols-2 gap-2.5">
                  <div className="bg-[#0B1120]/85 backdrop-blur-md border border-emerald-400/35 rounded-lg px-3 py-2 flex items-center gap-2.5">
                    <UserCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-mono uppercase tracking-wider text-emerald-300">HUMAN SIGNAL</p>
                      <p className="text-xs font-semibold text-white truncate">Natural Skin &amp; Blink</p>
                    </div>
                  </div>
                  <div className="bg-[#0B1120]/85 backdrop-blur-md border border-rose-400/35 rounded-lg px-3 py-2 flex items-center gap-2.5">
                    <Bot className="h-4 w-4 text-rose-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-mono uppercase tracking-wider text-rose-300">AI ANOMALY</p>
                      <p className="text-xs font-semibold text-white truncate">GAN &amp; Warp Artifacts</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mobile clean stacked readout below video */}
              <div className="grid sm:hidden grid-cols-2 gap-2 mt-3">
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[10px] font-mono uppercase tracking-wider text-emerald-700 font-semibold">HUMAN SIGNAL</p>
                    <p className="text-xs font-semibold text-slate-900 truncate">Natural Texture</p>
                  </div>
                </div>
                <div className="bg-rose-50 border border-rose-200 rounded-lg px-3 py-2 flex items-center gap-2">
                  <Bot className="h-4 w-4 text-rose-600 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[10px] font-mono uppercase tracking-wider text-rose-700 font-semibold">AI ANOMALY</p>
                    <p className="text-xs font-semibold text-slate-900 truncate">Synthetic Warp</p>
                  </div>
                </div>
              </div>

              {/* Engineering telemetry bar */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-3">
                <div className="bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-2 flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-blue-600 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[10px] font-mono uppercase text-slate-500">AUTH LAYER</p>
                    <p className="text-xs font-semibold text-slate-900 truncate">JWT Token Session</p>
                  </div>
                </div>
                <div className="bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-2">
                  <p className="text-[10px] font-mono uppercase text-slate-500">FACE DETECTOR</p>
                  <p className="text-xs font-semibold text-slate-900">YuNet + 9-Frame</p>
                </div>
                <div className="bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-2">
                  <p className="text-[10px] font-mono uppercase text-slate-500">STORAGE</p>
                  <p className="text-xs font-semibold text-slate-900">SQLite Audit Log</p>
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
