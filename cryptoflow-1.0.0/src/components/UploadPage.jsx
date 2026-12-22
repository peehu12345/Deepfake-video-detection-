import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Cpu,
  Download,
  FileVideo,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  UploadCloud,
  UserCheck,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { API_BASE_URL, getAuthHeaders, getMediaUrl, logoutUser } from "../api";
import WorkspaceShell from "./WorkspaceShell";

const ScanningAnimation = () => {
  const [stepIdx, setStepIdx] = useState(0);
  const steps = [
    "Extracting key video frames...",
    "Normalizing spatial face crops...",
    "Running Vision Transformer (ViT) forensics...",
    "Evaluating frame-by-frame probabilities...",
    "Compiling verification report...",
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setStepIdx((prev) => (prev + 1) % steps.length);
    }, 1100);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="glass-panel rounded-3xl p-10 max-w-lg w-full mx-auto text-center relative overflow-hidden">
      <div className="relative w-32 h-32 mx-auto mb-8">
        <div className="absolute inset-0 rounded-full border-2 border-cyan-500/20" />
        <div className="absolute inset-0 rounded-full border-t-2 border-l-2 border-cyan-400 animate-spin" style={{ animationDuration: '1.3s' }} />
        <div className="absolute inset-3 rounded-full border-b-2 border-r-2 border-indigo-500 animate-spin" style={{ animationDirection: 'reverse', animationDuration: '2s' }} />
        <div className="absolute inset-6 rounded-full bg-cyan-500/10 flex items-center justify-center">
          <Sparkles className="h-8 w-8 text-cyan-300 animate-pulse" />
        </div>
      </div>
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/25 text-cyan-300 text-xs font-mono uppercase tracking-widest mb-3">
        NEURAL ANALYSIS RUNNING
      </div>
      <p className="text-slate-200 font-medium text-lg min-h-[28px]">{steps[stepIdx]}</p>
      <div className="w-full bg-white/10 rounded-full h-1.5 mt-6 overflow-hidden">
        <div className="h-full bg-gradient-to-r from-cyan-400 via-indigo-500 to-cyan-400 w-2/3 animate-pulse rounded-full" />
      </div>
    </div>
  );
};

function UploadPage() {
  const navigate = useNavigate();
  const [videoFile, setVideoFile] = useState(null);
  const [videoPreview, setVideoPreview] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [results, setResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const fileInputRef = useRef(null);
  const reportRef = useRef(null);

  const handleDownloadPDF = async () => {
    if (!reportRef.current) return;
    try {
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#0B1020",
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Deepfake_Video_Report_${Date.now()}.pdf`);
    } catch (err) {
      setErrorMessage("Could not generate PDF: " + err.message);
    }
  };

  const applyFile = (file) => {
    if (!file) return;
    setVideoFile(file);
    setErrorMessage("");
    setVideoPreview(URL.createObjectURL(file));
  };

  const handleFileChange = (e) => applyFile(e.target.files?.[0]);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) applyFile(file);
  };

  const resetForm = () => {
    setResults(null);
    setVideoFile(null);
    setVideoPreview(null);
    setErrorMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!videoFile) {
      setErrorMessage("Please select a video file first.");
      return;
    }
    if (isLoading) return;

    setIsLoading(true);
    setErrorMessage("");

    const formData = new FormData();
    formData.append("file", videoFile);

    try {
      const response = await fetch(`${API_BASE_URL}/api/upload/`, {
        method: "POST",
        body: formData,
        headers: getAuthHeaders(),
      });

      const responseText = await response.text();
      let data = null;
      try {
        data = JSON.parse(responseText);
      } catch {
        setErrorMessage(`Upload failed (Status ${response.status}): Invalid response from server`);
        return;
      }

      if (response.status === 401) {
        logoutUser();
        navigate('/login');
        return;
      }

      if (response.ok && data?.average_confidence !== undefined) {
        setResults(data);
      } else {
        setErrorMessage(data?.detail || data?.error || "Upload failed");
      }
    } catch (error) {
      setErrorMessage("Error uploading video: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const isFake = results?.overall_prediction?.toLowerCase() === 'fake';

  return (
    <WorkspaceShell
      badge="VIDEO FORENSICS"
      title="Video Deepfake Detection"
      subtitle="Upload any video clip to extract frames and detect facial manipulation with Vision Transformer AI."
    >
      {errorMessage && (
        <div className="mb-6 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-rose-200 text-sm flex items-center gap-2.5">
          <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      {isLoading && <ScanningAnimation />}

      {!results && !isLoading && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form onSubmit={handleSubmit} className="lg:col-span-7 glass-panel rounded-3xl p-6 sm:p-8 w-full">
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*"
              onChange={handleFileChange}
              className="hidden"
              disabled={isLoading}
            />

            {!videoPreview ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`cursor-pointer rounded-2xl border-2 border-dashed p-12 text-center transition-all ${
                  isDragging
                    ? 'border-cyan-400 bg-cyan-500/10'
                    : 'border-white/15 bg-white/[0.02] hover:border-cyan-400/50 hover:bg-white/[0.04]'
                }`}
              >
                <div className="mx-auto h-16 w-16 rounded-2xl bg-cyan-500/10 border border-cyan-400/25 flex items-center justify-center mb-4">
                  <UploadCloud className="h-8 w-8 text-cyan-300" />
                </div>
                <p className="text-lg font-semibold text-white mb-1.5">
                  Drop your video here, or click to browse
                </p>
                <p className="text-sm text-slate-400">
                  Supports MP4, MOV, AVI, MKV, WEBM up to 100 MB
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileVideo className="h-4 w-4 text-cyan-300 shrink-0" />
                    <span className="text-sm font-medium text-slate-200 truncate">{videoFile?.name}</span>
                    <span className="text-xs font-mono text-slate-400 shrink-0">
                      ({(videoFile.size / (1024 * 1024)).toFixed(2)} MB)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="text-slate-400 hover:text-rose-300 p-1"
                    aria-label="Remove video"
                  >
                    <X size={16} />
                  </button>
                </div>
                <div className="bg-black/60 rounded-2xl overflow-hidden border border-white/10">
                  <video src={videoPreview} controls className="w-full max-h-96 object-contain" />
                </div>
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading || !videoFile}
              className="w-full h-12 mt-6 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-semibold text-base shadow-lg shadow-cyan-500/20 disabled:opacity-40"
            >
              Analyze Video
            </Button>
          </form>

          <aside className="lg:col-span-5 glass-panel rounded-3xl p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-cyan-500/10 border border-cyan-400/25 flex items-center justify-center">
                  <Cpu className="h-4 w-4 text-cyan-300" />
                </div>
                <div>
                  <p className="text-xs font-mono uppercase tracking-wider text-cyan-300">Active Pipeline</p>
                  <p className="text-sm font-semibold text-white">ViT Deepfake v2 (ONNX)</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/30 px-2.5 py-1 text-[11px] font-mono text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                9-Frame Sampling
              </span>
            </div>

            <div className="space-y-3">
              <div className="rounded-2xl border border-emerald-400/20 bg-emerald-500/[0.05] p-4">
                <div className="flex items-center gap-2 text-emerald-300 text-xs font-mono uppercase tracking-wider mb-2">
                  <UserCheck className="h-4 w-4" />
                  Genuine Human Signals
                </div>
                <ul className="text-xs text-slate-300 space-y-1.5 leading-relaxed">
                  <li>• Natural skin pores, eyelid blink timing & iris reflections</li>
                  <li>• Consistent inter-frame lighting and shadow geometry</li>
                </ul>
              </div>

              <div className="rounded-2xl border border-rose-400/20 bg-rose-500/[0.05] p-4">
                <div className="flex items-center gap-2 text-rose-300 text-xs font-mono uppercase tracking-wider mb-2">
                  <Bot className="h-4 w-4" />
                  AI Manipulation Markers
                </div>
                <ul className="text-xs text-slate-300 space-y-1.5 leading-relaxed">
                  <li>• Face-swap blending seams along jawline and hairline</li>
                  <li>• GAN/diffusion smoothing & temporal frame identity drift</li>
                </ul>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
              <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3">
                <p className="text-slate-400 font-mono text-[10px] uppercase">Export</p>
                <p className="text-white font-medium mt-0.5">Frame-Level PDF Report</p>
              </div>
              <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3">
                <p className="text-slate-400 font-mono text-[10px] uppercase">Privacy</p>
                <p className="text-white font-medium mt-0.5">User-Scoped History</p>
              </div>
            </div>
          </aside>
        </div>
      )}

      {results && (
        <div className="space-y-6">
          {results.is_simulation && (
            <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 px-4 py-3 text-amber-200 text-sm text-center">
              Demo Simulation Mode: Trained `.h5` weights are not loaded for this modality yet.
            </div>
          )}

          <div ref={reportRef} className="glass-panel rounded-3xl p-6 sm:p-8 space-y-8">
            {/* Verdict Banner */}
            <div
              className={`rounded-2xl p-6 sm:p-8 border flex flex-col md:flex-row items-center justify-between gap-6 ${
                isFake
                  ? 'bg-gradient-to-r from-rose-500/15 via-rose-500/5 to-transparent border-rose-500/35'
                  : 'bg-gradient-to-r from-emerald-500/15 via-emerald-500/5 to-transparent border-emerald-500/35'
              }`}
            >
              <div className="flex items-center gap-4">
                <div
                  className={`h-14 w-14 rounded-2xl flex items-center justify-center shrink-0 ${
                    isFake ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'
                  }`}
                >
                  {isFake ? <ShieldAlert className="h-8 w-8" /> : <CheckCircle2 className="h-8 w-8" />}
                </div>
                <div>
                  <p className="text-xs font-mono uppercase tracking-widest text-slate-400 mb-1">
                    Forensic Verdict
                  </p>
                  <h2 className={`font-display text-2xl sm:text-3xl font-bold ${isFake ? 'text-rose-300' : 'text-emerald-300'}`}>
                    {isFake ? 'DEEPFAKE DETECTED' : 'AUTHENTIC MEDIA'}
                  </h2>
                  <p className="text-sm text-slate-300 mt-1">
                    Analyzed {results.results.length} sampled frames from <span className="font-mono text-white">{videoFile?.name}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="text-center">
                  <p className="text-xs font-mono uppercase text-slate-400">Avg Confidence</p>
                  <p className="font-mono text-3xl font-bold text-white">
                    {(results.average_confidence * 100).toFixed(1)}%
                  </p>
                </div>
                {results.combined_fake_prob !== undefined && results.combined_fake_prob !== null && (
                  <div className="text-center pl-6 border-l border-white/10">
                    <p className="text-xs font-mono uppercase text-slate-400">Fake Probability</p>
                    <p className={`font-mono text-3xl font-bold ${isFake ? 'text-rose-300' : 'text-emerald-300'}`}>
                      {(results.combined_fake_prob * 100).toFixed(1)}%
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Frame Analysis Grid */}
            <div>
              <h3 className="font-display text-xl font-semibold text-white mb-4">
                Sampled Frame Analysis
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {results.results.map((frame, index) => {
                  const frameFake = frame.prediction.toLowerCase() === 'fake';
                  return (
                    <div
                      key={index}
                      className="bg-white/[0.03] border border-white/10 rounded-2xl p-3.5 hover:border-white/20 transition-all"
                    >
                      <div className="relative overflow-hidden rounded-xl mb-3 bg-black/40">
                        <img
                          src={getMediaUrl(`frames/${frame.filename}`)}
                          alt={`Frame ${index + 1}`}
                          className="w-full h-44 object-cover"
                          crossOrigin="anonymous"
                        />
                        <span
                          className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold uppercase ${
                            frameFake
                              ? 'bg-rose-500/90 text-white'
                              : 'bg-emerald-500/90 text-slate-950'
                          }`}
                        >
                          {frame.prediction}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-300 mb-1.5">
                        <span className="font-mono text-slate-400">Frame #{frame.frame_index ?? index + 1}</span>
                        <span className="font-mono font-semibold text-white">
                          {(frame.confidence * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${frameFake ? 'bg-rose-500' : 'bg-emerald-400'}`}
                          style={{ width: `${Math.min(100, frame.confidence * 100)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Confidence Chart */}
            <div className="bg-white/[0.03] rounded-2xl p-6 border border-white/10">
              <h3 className="font-display text-lg font-semibold text-white mb-4">
                Frame Confidence Distribution
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={results.results.map((f, i) => ({
                      name: `Fr ${i + 1}`,
                      Score: parseFloat((f.confidence * 100).toFixed(1)),
                    }))}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                    <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: '12px',
                        color: '#f8fafc',
                      }}
                      formatter={(val) => [`${val}%`, 'Confidence']}
                    />
                    <Bar dataKey="Score" radius={[6, 6, 0, 0]}>
                      {results.results.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.prediction.toLowerCase() === 'fake' ? '#f43f5e' : '#10b981'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 max-w-2xl mx-auto">
            <Button
              type="button"
              onClick={handleDownloadPDF}
              className="flex-1 h-12 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold"
            >
              <Download className="mr-2 h-4 w-4" />
              Download PDF Report
            </Button>
            <Button
              type="button"
              onClick={resetForm}
              className="flex-1 h-12 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-semibold"
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Scan Another Video
            </Button>
          </div>
        </div>
      )}
    </WorkspaceShell>
  );
}

export default UploadPage;
