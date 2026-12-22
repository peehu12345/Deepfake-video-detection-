import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2, Image as ImageIcon, ShieldCheck, Sparkles, Video } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { isAuthenticated } from "../api";

const Hero = () => {
  const navigate = useNavigate();
  const authed = isAuthenticated();

  return (
    <section className="relative min-h-screen flex flex-col justify-center overflow-hidden bg-gradient-hero forensic-grid hero-glow pt-24 pb-16">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-12 w-80 h-80 bg-cyan-500/10 rounded-full filter blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-1/4 right-12 w-96 h-96 bg-indigo-500/15 rounded-full filter blur-3xl animate-pulse-slow" style={{ animationDelay: '1.2s' }} />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
          <div className="lg:w-1/2 animate-fade-in-left">
            <div className="inline-flex items-center gap-2 bg-cyan-500/10 border border-cyan-400/25 rounded-full px-4 py-1.5 mb-6">
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
              <span className="text-xs font-mono uppercase tracking-wider text-cyan-200">
                Vision Transformer AI · Live Media Forensics
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-[1.1] tracking-tight text-white">
              Verify Media Authenticity with{' '}
              <span className="text-gradient">AI Precision</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 mb-8 max-w-xl leading-relaxed">
              Detect manipulated faces in videos and images in seconds. Powered by Vision Transformer forensics with frame-by-frame confidence charts and downloadable PDF audit reports.
            </p>

            <div className="flex flex-col sm:flex-row gap-3.5">
              <Button
                onClick={() => navigate(authed ? '/upload' : '/login')}
                size="lg"
                className="bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-semibold px-7 h-12 rounded-xl shadow-lg shadow-cyan-500/20"
              >
                <Video className="mr-2 h-4 w-4" />
                Start Video Scan
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button
                onClick={() => navigate(authed ? '/imageupload' : '/register')}
                variant="outline"
                size="lg"
                className="border-white/15 bg-white/[0.03] text-white hover:bg-white/[0.08] h-12 px-7 rounded-xl"
              >
                <ImageIcon className="mr-2 h-4 w-4 text-cyan-300" />
                Analyze Image
              </Button>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 max-w-md pt-6 border-t border-white/10">
              <div>
                <p className="font-mono text-2xl font-bold text-white">ViT-v2</p>
                <p className="text-xs text-slate-400 mt-0.5">Transformer Core</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-bold text-cyan-300">96%+</p>
                <p className="text-xs text-slate-400 mt-0.5">Face Benchmark</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-bold text-white">PDF</p>
                <p className="text-xs text-slate-400 mt-0.5">Audit Reports</p>
              </div>
            </div>
          </div>

          {/* Interactive Forensic Showcase Card */}
          <div className="lg:w-1/2 w-full max-w-lg animate-fade-in-right">
            <div className="glass-panel rounded-3xl p-5 sm:p-6 relative overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  <span className="ml-2 text-xs font-mono text-slate-400">forensic-engine · vit_deepfake_v2</span>
                </div>
                <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  LIVE MODEL
                </span>
              </div>

              <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-black/50 mb-5">
                <img
                  src="/deepfake.png"
                  alt="AI Forensic Verification Preview"
                  className="w-full h-56 object-cover opacity-90"
                />
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-80 animate-scanline" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between bg-[#070A13]/85 backdrop-blur-md border border-white/15 rounded-xl px-4 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    <div>
                      <p className="text-[11px] font-mono uppercase text-slate-400">Sample Telemetry</p>
                      <p className="text-sm font-semibold text-white">Real vs Deepfake Classifier</p>
                    </div>
                  </div>
                  <span className="font-mono text-sm font-bold text-cyan-300">ONNX CPU</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white/[0.04] border border-white/10 rounded-xl p-3.5">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                    <span className="font-mono">AUTHENTIC SCORE</span>
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  </div>
                  <p className="font-mono text-xl font-bold text-emerald-300">81.6%</p>
                  <div className="w-full h-1.5 bg-white/10 rounded-full mt-2 overflow-hidden">
                    <div className="h-full bg-emerald-400 w-[82%] rounded-full" />
                  </div>
                </div>
                <div className="bg-white/[0.04] border border-white/10 rounded-xl p-3.5">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                    <span className="font-mono">FRAME SAMPLING</span>
                    <Video className="h-4 w-4 text-cyan-300" />
                  </div>
                  <p className="font-mono text-xl font-bold text-white">9 Frames</p>
                  <div className="w-full h-1.5 bg-white/10 rounded-full mt-2 overflow-hidden">
                    <div className="h-full bg-cyan-400 w-full rounded-full" />
                  </div>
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
