import { ShieldCheck, Video, Image as ImageIcon, Mic, LayoutDashboard } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#06080F] border-t border-white/10 pt-12 pb-20 sm:pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 pb-8 sm:pb-10">
          <div className="sm:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5 mb-4">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-cyan-400 to-indigo-600 p-0.5">
                <div className="h-full w-full rounded-[6px] bg-[#06080F] flex items-center justify-center">
                  <ShieldCheck className="h-4 w-4 text-cyan-300" />
                </div>
              </div>
              <span className="font-display text-xl font-bold text-white">
                DeepFake<span className="text-gradient">Detector</span>
              </span>
            </Link>
            <p className="text-slate-400 text-sm max-w-sm leading-relaxed">
              AI-powered deepfake detection platform for video, image, and audio integrity verification with persistent audit history.
            </p>
          </div>

          <div>
            <h3 className="text-white font-semibold text-sm mb-3.5">Tools</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/upload" className="text-slate-400 hover:text-cyan-300 transition-colors inline-flex items-center gap-2">
                  <Video size={14} /> Video Verification
                </Link>
              </li>
              <li>
                <Link to="/imageupload" className="text-slate-400 hover:text-cyan-300 transition-colors inline-flex items-center gap-2">
                  <ImageIcon size={14} /> Image Detection
                </Link>
              </li>
              <li>
                <Link to="/audioanalysis" className="text-slate-400 hover:text-cyan-300 transition-colors inline-flex items-center gap-2">
                  <Mic size={14} /> Audio Analysis
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="text-slate-400 hover:text-cyan-300 transition-colors inline-flex items-center gap-2">
                  <LayoutDashboard size={14} /> Scan History
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold text-sm mb-3.5">Platform</h3>
            <ul className="space-y-2.5 text-sm">
              <li><a href="#about" className="text-slate-400 hover:text-cyan-300 transition-colors">About Platform</a></li>
              <li><a href="#human-vs-ai" className="text-slate-400 hover:text-cyan-300 transition-colors">Human vs AI</a></li>
              <li><a href="#how-it-works" className="text-slate-400 hover:text-cyan-300 transition-colors">How It Works</a></li>
              <li><a href="#pricing" className="text-slate-400 hover:text-cyan-300 transition-colors">Plans &amp; Billing</a></li>
              <li><a href="#faq" className="text-slate-400 hover:text-cyan-300 transition-colors">FAQ</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row justify-between items-center text-center sm:text-left gap-2.5 text-xs text-slate-500">
          <p>© {currentYear} DeepFake Detector. All rights reserved.</p>
          <p className="font-mono">Vision Transformer ONNX Forensic Engine</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
